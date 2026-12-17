# -*- coding: utf-8 -*-
# সিরিজের ভয়েসওভার স্ক্রিপ্ট (নিয়ম ৯): অ্যাপ্রুভড গল্পের ফাইল থেকে হুবহু লেখা + প্রতি লাইনের নির্দেশ আর বিরতি
# (production/tools/vo_sXX.py) → production/SxxPy-script.json আর production/SxxPy-voiceover-script.md।
# চালান: python3 production/tools/make_vo.py S02          → তিন পর্বের JSON আর MD লেখে, মাপ ছাপে
#        python3 production/tools/make_vo.py S02 --check  → শুধু মাপ আর Dryness (ফাইল লেখে না)
# লেখা বদলায় না (নিয়ম ১১): লেখা আর ট্যাগ গল্পের ফাইল থেকে। এখানে শুধু নির্দেশ, বিরতি, কাস্টিং, পরীক্ষা।
import os, sys, json, io, contextlib, importlib
from collections import Counter
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
from vo_parse import parse, story_path
from story_stats import words
from dryness import audit
from dryness_score import score

CODE = {'কথক': 'NAR', 'মেঘলা': 'MEGHLA', 'শুভ': 'SHUVO', 'মা': 'MA', 'বাবা': 'BABA', 'শাশুড়ি': 'MIL', 'শ্বশুর': 'FIL',
        'মালতী মাসি': 'MALTI', 'নুসরাত ভাবি': 'NUSRAT', 'রাফি': 'RAFI', 'মিমি': 'MIMI', 'অয়ন': 'AYON', 'দিদা': 'DIDA',
        'রাশেদ': 'RASHED', 'ডাক্তার': 'DOCTOR', 'রেখা কাকিমা': 'AUNTY', 'ক্রেতা': 'BUYER', 'ক্রেতার স্ত্রী': 'BUYER_W'}
BN = {v: k for k, v in CODE.items()}
# চূড়ান্ত/চলতি কণ্ঠ (S01-এ ব্যবহৃত)। নতুনগুলো সিরিজের ডেটা ফাইলে প্রস্তাব হিসেবে।
FIXED = {'NAR': 'Antorjoyi (Literary Bangla Narrator)', 'MEGHLA': 'Swati S (Young Sweet Bengali female)',
         'SHUVO': 'Mehedi (Calm Bangla Narrator)', 'MA': 'Sharmin (Soft and Easygoing)', 'BABA': 'Habib (Mellow and Grounded)',
         'RASHED': 'Mahtab Sayem (S01 পর্ব ২-এ ব্যবহৃত)'}
RATE = {'NAR': 2.1}; OTHER = 2.3

def beats_loops(code):
    if code in ('S02', 'S03'):
        a = sys.argv; sys.argv = ['x']; import check_series as CS; sys.argv = a
        return (CS.S02_BEATS, CS.S02_LOOPS) if code == 'S02' else (CS.S03_BEATS, CS.S03_LOOPS)
    m = importlib.import_module('make_' + code.lower() if code.startswith('M') else {'S04': 'make_s04', 'S05': 'make_s05', 'S06': 'make_s06', 'S07': 'make_s07'}[code])
    return m.BEATS, m.LOOPS

def est(sp, w, nar=2.1, oth=OTHER):
    return max(1.0, round(w / (nar if sp == 'NAR' else oth), 1))

import re
_D = str.maketrans('0123456789', '০১২৩৪৫৬৭৮৯')
def bn_digits(text):
    """MD-তে সংখ্যা বাংলায়; `কোড`, লাইনের id (P1-14), সিরিজ কোড (S02), ফাইলের নাম আর ইংরেজি শব্দের ভেতরের সংখ্যা বাদ।"""
    parts = text.split('`')
    for k in range(0, len(parts), 2):
        parts[k] = re.sub(r'(?<![A-Za-z_\-\d.])(\d+(?:\.\d+)?)(?![A-Za-z_\d])', lambda m: m.group(1).translate(_D), parts[k])
    return '`'.join(parts)

def m_s(t): return f"{int(t//60)}:{t%60:04.1f}"

def build(code):
    data = importlib.import_module('vo_' + code.lower())
    eps = parse(code); B, LP = beats_loops(code)
    out = []
    for k, (ep, D) in enumerate(zip(eps, data.EPS)):
        ids = [x[0] for x in ep['lines']]
        miss = [i for i in ids if i not in D['dir']]; extra = [i for i in D['dir'] if i not in ids]
        assert not miss and not extra, (code, k + 1, miss, extra)
        lines = []
        for i, spn, tag, text in ep['lines']:
            sp = CODE[spn]; w = words(text); dirn, pause = D['dir'][i]
            lines.append(dict(id=i, speaker=sp, tags=tag, text=text, direction=dirn, pause_after=pause, words=w,
                              file=f"{code}{i}_{sp}.wav", est_seconds=est(sp, w)))
        out.append((ep, D, lines, B, LP[k]))
    return data, out

def total(lines, nar=2.1, oth=OTHER):
    return sum(est(l['speaker'], l['words'], nar, oth) + l['pause_after'] for l in lines)

def runs(lines):
    cur = None; rs = []
    for l in lines:
        d = l['est_seconds'] + l['pause_after']
        if cur and cur[0] == l['speaker']: cur[1] += d; cur[2].append(l['id'])
        else:
            if cur: rs.append(cur)
            cur = [l['speaker'], d, [l['id']]]
    rs.append(cur); return rs

def dry(title, lines, B, lp, final, slow=False):
    L = [(l['id'], BN[l['speaker']], l['text']) for l in lines]
    nar, oth = (1.9, 2.1) if slow else (2.1, OTHER)
    durs = {l['id']: (est(l['speaker'], l['words'], nar, oth), l['pause_after']) for l in lines}
    with contextlib.redirect_stdout(io.StringIO()):
        r = audit(title, L, B, lp, durs=durs)
    return r, score(r, final, [l['id'] for l in lines])

def report(code, data, item, n, write=True):
    ep, D, lines, B, lp = item
    final = ep['title'].startswith('শেষ')
    W = sum(l['words'] for l in lines); T = total(lines); T2 = total(lines, 2.0); T19 = total(lines, 1.9, 2.1)
    cnt = Counter(l['speaker'] for l in lines); wsp = Counter()
    for l in lines: wsp[l['speaker']] += l['words']
    nar_share = 100 * sum(est(l['speaker'], l['words']) for l in lines if l['speaker'] == 'NAR') / sum(l['est_seconds'] for l in lines)
    short = [l['id'] for l in lines if l['words'] < 6]
    rs = runs(lines); nrun = max([r[1] for r in rs if r[0] == 'NAR'], default=0)
    longest = sorted(rs, key=lambda r: -r[1])[0]
    r1, s1 = dry(ep['title'], lines, B, lp, final); r2, s2 = dry(ep['title'], lines, B, lp, final, slow=True)
    limit = '≤৩:০০' if final else '২:১৫–২:৪৫'
    ok = (T19 <= 180) if final else (135 <= T and T19 <= 165)
    stats = dict(W=W, T=T, T2=T2, T19=T19, cnt=cnt, nar=nar_share, short=short, nrun=nrun, longest=longest,
                 dry=(s1[0], s2[0]), why=(s1[1], s2[1]), gap=(r1['gap'][0], r2['gap'][0]), zero=r1['zero'], ok=ok)
    if not write: return stats
    hook = lines[0]
    voices = sorted(cnt, key=lambda s: -cnt[s])
    md = []
    md += [f"# {code} {ep['title']}: ভয়েসওভার স্ক্রিপ্ট · সংস্করণ ১", "",
           f"> **অবস্থা: " + getattr(data, "STATUS", "✅ অ্যাপ্রুভড (২০২৬-১২-১৬, ব্যবহারকারী: “S2 থেকে S07 এর অডিও স্ক্রিপ্ট অ্যাপ্রুভড”)।** সংস্করণ ১-এর ওপর ১১টা প্রস্তাব বসানো (decision-log #৭৯)। ৭টা নতুন কণ্ঠ ✅ চূড়ান্ত (২০২৬-১২-১৬, ব্যবহারকারী নমুনা শুনে, `audio/voice-tests/`); শুধু রাফি আর মিমির শিশু কণ্ঠ (Voice Design) বাকি।") + f" লেখা অ্যাপ্রুভড গল্পের ফাইল (`{os.path.relpath(story_path(code), ROOT)}`) থেকে হুবহু, ট্যাগও সেখান থেকে; এখানে শুধু অভিনয়ের নির্দেশ, বিরতি, কাস্টিং আর পরীক্ষা (নিয়ম ৯, ১১)। অডিও বানানো হয়নি।",
           f"> - উৎস আর JSON: `production/tools/make_vo.py {code}` + নির্দেশ `production/tools/vo_{code.lower()}.py` → `production/{code}P{n}-script.json`।",
           f"> - ElevenLabs `eleven_v4`, প্রতি লাইন **১ টেক** (`generations_count: 1`), রিট্রাই নয়, আগে `estimate_only`। ফাইল `audio/{code}P{n}/{code}P{n}-xx_SPEAKER.wav`।",
           "> - হার: কথক ২.১ শব্দ/সে., বাকিরা ২.৩ (S01 পর্ব ১-২-এর মাপা অডিও থেকে)। ধীর হিসাব: কথক ১.৯, বাকিরা ২.১। অডিও হলে মাপা সেকেন্ড বসবে।", "", "---", "",
           "## ১. এক নজরে (মাপা)", "", "| মাপ | সংখ্যা |", "|---|---|",
           f"| লাইন / শব্দ | **{len(lines)} / {W}** |",
           f"| কণ্ঠ ভাগ (লাইন) | " + ", ".join(f"{BN[s]} {cnt[s]}" for s in voices) + f"; কথকের সময়ের ভাগ **{nar_share:.0f}%** |",
           f"| আনুমানিক দৈর্ঘ্য (কণ্ঠ + বিরতি) | **~{m_s(T)}** (কথক ২.০ হলে ~{m_s(T2)}, ধীর হিসাবে ~{m_s(T19)}); সীমা {limit} {'✅' if ok else '⚠️'} |",
           f"| হুক | \"{hook['text']}\" **{hook['words']} শব্দ, ~{hook['est_seconds']} সে.** |",
           f"| ৬ শব্দের কম লাইন | {'**০টা** ✅' if not short else '**' + ', '.join(short) + '** ⚠️ (নিচে §৪)'} |",
           f"| কথকের সবচেয়ে লম্বা টানা অংশ | ~{nrun:.1f} সে. (সীমা ২০) {'✅' if nrun < 20 else '⚠️'} |",
           f"| একজনের সবচেয়ে লম্বা টানা অংশ | {BN[longest[0]]} ~{longest[1]:.1f} সে. ({', '.join(longest[2])}) |",
           f"| শেষ কার্ড | {D.get('card', ep['card'])} |", "", "---", "",
           "## ২. কণ্ঠ আর কাস্টিং", "", "| কণ্ঠ | কে | অবস্থা |", "|---|---|---|"]
    for s in voices:
        st = FIXED.get(s) or data.CAST.get(s, 'বাছাই বাকি')
        md.append(f"| {BN[s]} (`{s}`) | {cnt[s]} লাইন | {st} |")
    md += ["", data.CAST_NOTE, "", "---", "",
           "## ৩. Dryness Check (ভয়েসওভারের বিরতিসহ, নিয়ম ২০)", "",
           "| মাপকাঠি | সীমা | স্বাভাবিক হার | ধীর হার |", "|---|---|---|---|",
           f"| শুকনো ১৫ সে.-এর জানলা | ০ | {len(r1['dry'])} | {len(r2['dry'])} |",
           f"| জোরালো মুহূর্তের সবচেয়ে বড় ফাঁক | ≤২০ সে. | {r1['gap'][0]:.1f} সে. | {r2['gap'][0]:.1f} সে. |",
           f"| মাঝপথে খোলা প্রশ্ন শূন্য | কখনো না | {', '.join(r1['zero']) or 'কখনো না ✅'} | {', '.join(r2['zero']) or 'কখনো না ✅'} |",
           f"| কথক টানা ≥২০ সে. | নেই | {'নেই ✅' if not r1['longrun'] else 'আছে ⚠️'} | {'নেই ✅' if not r2['longrun'] else 'আছে ⚠️'} |",
           f"| **Dryness নম্বর** (`dryness_score.py`) | | **{s1[0]}** {('(' + '; '.join(s1[1]) + ')') if s1[1] else ''} | **{s2[0]}** {('(' + '; '.join(s2[1]) + ')') if s2[1] else ''} |",
           "", "বিট আর খোলা প্রশ্নের ট্যাগ অ্যাপ্রুভড গল্পের টুল থেকে (একই ট্যাগ, একই সূত্র)। শুধু বিরতিগুলো এখানের।", "", "---", "",
           "## ৪. কড়া রিভিউ: কী খুঁজলাম, কী পেলাম", ""]
    md += [f"- {x}" for x in D['review']]
    md += ["", "---", "", "## ৫. কানে শোনার পরীক্ষা", ""] + [f"- {x}" for x in D['ear']]
    md += ["", "---", "", "## ৬. শট নোট আর ধারাবাহিকতা (দৃশ্যে যা দেখাতে হবে)", "",
           f"গল্পের ফাইলের \"নির্দেশকের নোট\" অংশ বহাল। ভয়েসওভারের সঙ্গে যা মেলাতে হবে:", ""] + [f"- {x}" for x in D['shots']]
    md += ["", "---", "", "## ৭. ElevenLabs আর এডিট", "",
           f"- **খরচ:** {len(lines)} জেনারেশন, প্রতিটা ১ টেক। আগে `estimate_only`।"] + [f"- {x}" for x in D['edit']]
    md += ["", "---", "", "## ৮. আমার নিজের নম্বর (সৎ)", "", "| বিচার | নম্বর | কেন |", "|---|---|---|"]
    for a, b, c in D['score']: md.append(f"| {a} | {b} | {c} |")
    avg = sum(float(b) for _, b, _ in D['score']) / len(D['score'])
    md += [f"| **সামগ্রিক** | **~{avg:.1f}** | |", "", "---", "",
           "## ৯. শোনার তালিকা (অডিও হলে আপনার কান লাগবে; আমি শুনতে পাই না)", ""]
    md += [f"{k+1}. {x}" for k, x in enumerate(D['listen'])]
    md += ["", "---", "", f"## ১০. লাইন তালিকা (লেখা `production/{code}P{n}-script.json` আর গল্পের ফাইলে হুবহু এক)", "",
           "| # | লাইন | কণ্ঠ | ট্যাগ | লেখা | শব্দ | ~সে. | পরের বিরতি | অভিনয়ের নির্দেশ |", "|---|---|---|---|---|---|---|---|---|"]
    for k, l in enumerate(lines):
        md.append(f"| {k+1} | {l['id']} | {BN[l['speaker']]} | `{l['tags']}` | {l['text']} | {l['words']} | {l['est_seconds']} | {l['pause_after']} | {l['direction']} |")
    md.append("")
    open(os.path.join(ROOT, f'production/{code}P{n}-voiceover-script.md'), 'w', encoding='utf-8').write(bn_digits("\n".join(md)))
    js = dict(series=code, episode=n, title=f"{ep['title']} · ভয়েসওভার স্ক্রিপ্ট", youtube_title=ep['yt'], end_card=D.get('card', ep['card']),
              note="One line = one ElevenLabs generation (eleven_v4, generations_count 1, no retries; estimate_only first). Text and tags verbatim from the approved story file. est_seconds is an estimate (NAR 2.1 w/s, others 2.3); replace with measured seconds after audio. STATUS: " + getattr(data, "STATUS_EN", "v1, awaiting approval (2026-12-16); audio pending."),
              voices={s: (FIXED.get(s) or data.CAST.get(s, 'TBD')) for s in voices}, lines=lines)
    json.dump(js, open(os.path.join(ROOT, f'production/{code}P{n}-script.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    return stats

if __name__ == '__main__':
    code = sys.argv[1]; data, items = build(code)
    for n, it in enumerate(items, 1):
        st = report(code, data, it, n, write='--check' not in sys.argv)
        print(f"{code}P{n} {it[0]['title'][:18]}: {len(it[2])} লাইন {st['W']} শব্দ ~{m_s(st['T'])} (ধীর ~{m_s(st['T19'])}) {'OK' if st['ok'] else 'LIMIT!'} | "
              f"কথক {st['nar']:.0f}% টানা {st['nrun']:.1f}s | ছোট {st['short']} | Dryness {st['dry']} ফাঁক {st['gap'][0]:.1f}/{st['gap'][1]:.1f} {st['why']}")
