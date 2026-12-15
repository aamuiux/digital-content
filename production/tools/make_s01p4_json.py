# -*- coding: utf-8 -*-
# S01 শেষ পর্ব — ভয়েসওভার JSON (অ্যাপ্রুভড গল্পের লেখা হুবহু) + মাপ + Dryness Check।
# লেখা সরাসরি অ্যাপ্রুভড গল্পের ফাইল থেকে পড়া হয় (নিয়ম ১১: লেখা বদলানো হয়নি)। এখানে শুধু ট্যাগ, নির্দেশ আর বিরতি।
# চালান: python3 production/tools/make_s01p4_json.py          → JSON লেখে + মাপ ছাপে
#        python3 production/tools/make_s01p4_json.py --dry    → Dryness Check (dryness.py + dryness_score.py)
import os, sys, json, re
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
from story_stats import parse, words

STORY = os.path.join(ROOT, 'stories/series/S01-brihoshpotibarer-daba--APPROVED.md')
CODE = {'কথক': 'NAR', 'মেঘলা': 'MEGHLA', 'শুভ': 'SHUVO', 'বাবা': 'BABA'}

# (id, ElevenLabs ট্যাগ, অভিনয়ের নির্দেশ, পরের বিরতি সে.)
D = [
 ('P4-01', '[tense, low, urgent]', 'হুক। চাপা, টানটান, শান্ত নয়। "বৃহস্পতিবার রাত।" আলাদা, তারপর আধা সেকেন্ডের থামা। "কোনোদিন জানুক"-এ জোর। পর্ব ৩-এর শেষ "কেন?"-র সঙ্গে এডিটে কোনো ফাঁক রাখবে না।', 0.15),
 ('P4-01b', '[hushed, tense]', 'ফিসফিসের কাছাকাছি। "কারণটা" ঝুলিয়ে। এখান থেকে দর্শক মেঘলার সঙ্গে দরজার আড়ালে।', 0.3),
 ('P4-02', '[surprised, warm, a little puzzled]', 'পাশের ঘর থেকে (মেঘলার কানে), একটু দূরের শব্দ। অবাক, সরল। "খুশিই হবে" এ হাসি-হাসি।', 0.3),
 ('P4-03', '[slow, thoughtful, each word weighed]', 'ধীর, প্রতিটা কথা ভেবে। এটাই সিরিজের থিম, তাই তাড়াহুড়ো নয়। "খুশি হবে।" ছোট, তারপর থামা। "দায় হতে চাই না শুভ"-তে সবচেয়ে ভারী। "কর্তব্য করতে নয়।" নরম, প্রায় নিজের মনে। পাশের ঘর থেকে দূরের শব্দ।', 0.5),
 ('P4-04', '[soft, gentle]', 'নরম, প্রায় সহমর্মী, একটানা এক বাক্যে। "বাবা?" শেষে নরম প্রশ্নের সুর।', 0.4),
 ('P4-05', '[grave, then a sudden dry joke]', 'প্রথম বাক্য গম্ভীর, "বাজে খেলোয়াড়"-এ হঠাৎ রসিকতা। "চলে যাবে।" ছোট হাসি মিশিয়ে।', 0.3),
 ('P4-06', '[warm, then tender]', 'দুজনের হাসির উষ্ণতা, তারপর "ফিসফিস করে বলল," এ নেমে আসা। কথকের ঝোঁক নিচু, পরের লাইনের জন্য জায়গা।', 0.15),
 ('P4-06b', '[whisper, eyes wet, but firm]', 'ফিসফিস, চোখে জল, কিন্তু দৃঢ়। "আমি আসিনি মা।" আলাদা, তারপর থামা। চিৎকার বা কান্না নয়।', 0.5),
 ('P4-07', '[thoughtful, the plan forming]', 'ভাবনায়। "মেঘলা জানত," ছোট থামা। "চুপ থাকলে…" ক্রমে সংকল্পে। শেষ বাক্য ধীরে, প্রায় গোপন কথার মতো।', 0.4),
 ('P4-08', '[quick, then freezing]', 'দ্রুত শুরু, "থমকে গেল।" তারপর থামা। "কালো ঘোড়া।" "কান ভাঙা।" আলাদা আলাদা, প্রতিটা ঘণ্টার মতো।', 0.3),
 ('P4-09', '[stammering, caught off guard]', 'থতমত, প্রতিটা টুকরোর পর ছোট থামা, শেষে বাক্য ঝুলে থাকে (মেঘলা থামিয়ে দেয়)। মজার, অপরাধী-অপরাধী।', 0.3),
 ('P4-10', '[calm, firm, ending with a mischievous smile]', 'শান্ত, দৃঢ়। "চুপ।" ছোট, ধারালো। শেষে "বসো।" দুষ্টু হাসি। "বোর হয়ে যাবেন" ঠাট্টার সুরে।', 0.3),
 ('P4-11', '[light, playful]', 'হালকা, মজার, গতি একটু বেশি।', 0.15),
 ('P4-11b', '[stern teacher, suppressing a laugh]', 'রাগী মাস্টার, হাসি চেপে। "আবার!" পর্ব ৩-এ বাবার ঠিক একই লাইন, তাই বাবার ছন্দ নকল করবে (আদর করে, রাগ নয়)।', 0.2),
 ('P4-11c', '[light, setting up]', 'হালকা, ছোট পূর্বাভাসের সুর। "প্রথম দশ চালের সেই ফাঁদ।" একটু টান দিয়ে।', 0.4),
 ('P4-12', '[tense, building]', 'টানটান। "পরের বৃহস্পতিবার।" আলাদা, দম নিয়ে। "আড়াই ঘর" স্পষ্ট, "ঘোড়ার মুখে" শেষে ধীরে।', 0.5),
 ('P4-13', '[slow, held breath]', 'দম আটকানো, ধীর। "আস্তে চশমাটা খুললেন।" সবচেয়ে ধীরে।', 0.6),
 ('P4-14', '[very quiet, shaken]', 'খুব আস্তে, প্রায় নিজের কাছে। "শুভ," ডাকটা নরম, তারপর প্রশ্নটা কাঁপা।', 0.5),
 ('P4-15', '[hushed, tender]', 'ফিসফিসের কাছাকাছি। "শুভ কিছু বলল না।" পর থামা। "ভাঙা কানে আঙুল বোলালেন।" ধীরে, প্রতিটা শব্দ।', 0.4),
 ('P4-16', '[voice breaking, laughing and crying together]', 'গলা ভেঙে, হাসি আর জল একসঙ্গে। "মেঘলার কাঁটা।" আলাদা, কাঁপা। "আমার মেয়ে ছাড়া কেউ জানে না।" হাসিতে ভেজা।', 0.6),
 ('P4-17', '[soft, warm, a quiet turn]', 'নরম, উষ্ণ। "বাবা।" আলাদা, থেমে। "নিজে থেকে।" শেষে জোর, কিন্তু নরম।', 0.3),
 ('P4-18', '[clearing throat, pretending to joke, voice on the phone]', 'ফোনের ভেতরের গলা (এডিটে হালকা পাতলা)। গলা পরিষ্কার করে, রসিকতার ভান, ভেতরে কাঁপুনি। "একা আর সামলাতে পারছি না।" ভান ভেঙে আসল কথা বেরিয়ে আসে।', 0.4),
 ('P4-19', '[warm, a smile through tears]', 'চোখে জল নিয়ে হাসি। "বাবা ডেকেছেন।" আলাদা। "দায়ে নয়, মন চেয়েছে বলে।" শেষ কথা, উপদেশের সুরে নয়, ফিসফিসে, ধীরে।', 0.4),
 ('P4-20', '[light, a beat before the payoff]', 'হালকা, দরজায় দাঁড়ানোর ছবি। "জিজ্ঞেস করলেন," শেষে সামান্য ঝুলিয়ে, পরের লাইনের জন্য।', 0.2),
 ('P4-21', '[casual, as if nothing happened]', 'স্বাভাবিক, যেন কিছুই হয়নি, রোজকার অভ্যাসের সুর। মুখ না তুলে। "সাদা না কালো?" হালকা, প্রশ্নের চেয়ে নিয়মের মতো।', 0.4),
 ('P4-22', '[smiling, warm]', 'হাসি, একটু ভেজা। "কালো, বাবা।" নরম, তারপর ছোট থামা। "আমি তো বরাবর কালোই নিই।" দুষ্টু-আদুরে হাসিতে।', 0.6),
 ('P4-23', '[slow, warm, final image]', 'শেষ ছবি। ধীরে, উষ্ণ। "তিনটে চেয়ার" ধীর। "ইচ্ছে করে কিনা, কে জানে।" ছোট হাসি। শেষ বাক্য সবচেয়ে ধীরে, "যেখানে ওর জায়গা।" নেমে থামবে। এর পর ২ সেকেন্ডের নীরবতা, তারপর "সমাপ্ত" কার্ড।', 0.0),
]

def load():
    ep = parse(STORY)[3]
    assert ep['title'].startswith('শেষ পর্ব'), ep['title']
    story = {i: (sp, t) for i, sp, t in ep['lines']}
    miss = [d[0] for d in D if d[0] not in story]; extra = [i for i in story if i not in {d[0] for d in D}]
    assert not miss and not extra, (miss, extra)
    return ep, story

def est(sp, w, nar_rate=2.1):
    return max(1.0, round(w / (nar_rate if sp == 'NAR' else 2.3), 1))

def build():
    ep, story = load()
    out = []
    for id_, tag, dirn, pause in D:
        spn, text = story[id_]; sp = CODE[spn]; w = words(text)
        out.append(dict(id=id_, speaker=sp, tags=tag, text=text, direction=dirn, pause_after=pause, words=w,
                        file=f"S01{id_}_{sp}.wav", est_seconds=est(sp, w)))
    return ep, out

def timeline(out, nar_rate=2.1):
    t = 0.0; rows = []
    for o in out:
        d = est(o['speaker'], o['words'], nar_rate); rows.append((o['id'], o['speaker'], t, d)); t += d + o['pause_after']
    return rows, t

if __name__ == '__main__':
    ep, out = build()
    if '--dry' in sys.argv:
        from dryness import audit
        from dryness_score import score
        import check_series as CS
        NM = {'NAR': 'কথক', 'MEGHLA': 'মেঘলা', 'SHUVO': 'শুভ', 'BABA': 'বাবা'}
        L = [(o['id'], NM[o['speaker']], o['text']) for o in out]
        durs = {o['id']: (est(o['speaker'], o['words']), o['pause_after']) for o in out}
        rep = audit('S01 · শেষ পর্ব (ভয়েসওভার স্ক্রিপ্টের বিরতিসহ)', L, CS.S01_BEATS, CS.S01_LOOPS[3], durs=durs)
        print('Dryness নম্বর:', score(rep, final=True, tl_ids=[o['id'] for o in out]))
        sys.exit()
    d = dict(series="S01", episode=4, title="বৃহস্পতিবারের দাবা — শেষ পর্ব (মেঘলার কাঁটা) · ভয়েসওভার স্ক্রিপ্ট",
             note="One line = one ElevenLabs generation (eleven_v4, generations_count 1). Paste tags+text. Text is verbatim from the approved story file (after the approved Dryness proposals: hook P4-01/01b, P4-06b, P4-11b). est_seconds is an estimate (NAR 2.1 w/s, others 2.3); replace with measured seconds after audio. STATUS: approved v2 (2026-12-15); audio pending.",
             lines=out)
    json.dump(d, open(os.path.join(ROOT, 'production/S01P4-script.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    tv = sum(o['est_seconds'] for o in out); tp = sum(o['pause_after'] for o in out)
    W = sum(o['words'] for o in out)
    from collections import Counter
    print(f"লাইন {len(out)}, শব্দ {W}, কণ্ঠ ~{tv:.1f}s + বিরতি {tp:.1f}s = ~{tv+tp:.1f}s ({int((tv+tp)//60)}:{(tv+tp)%60:04.1f})")
    print('কণ্ঠ:', dict(Counter(o['speaker'] for o in out)))
    nar = sum(o['words'] for o in out if o['speaker'] == 'NAR')
    for r in (2.1, 2.0, 1.9):
        _, T = timeline(out, r); print(f'  কথক {r} শব্দ/সে. ধরলে মোট {int(T//60)}:{T%60:04.1f}')
    print('কথকের শব্দ', nar, f'({100*nar/W:.0f}%)')
    short = [(o['id'], o['words']) for o in out if o['words'] < 6]; print('৬ শব্দের কম:', short)
    # টানা একই কণ্ঠ
    cur = None; runs = []
    for o in out:
        if cur and cur[0] == o['speaker']: cur[1] += o['est_seconds'] + o['pause_after']; cur[2].append(o['id'])
        else:
            if cur: runs.append(cur)
            cur = [o['speaker'], o['est_seconds'] + o['pause_after'], [o['id']]]
    runs.append(cur)
    print('টানা (≥12 সে.):', [(s, round(t, 1), ids) for s, t, ids in runs if t >= 12])
    # ১৫ লাইনের নিচে এক কণ্ঠের একচেটিয়া?
    print('সময়রেখা:')
    rows, T = timeline(out)
    for i, sp, t, dd in rows: print(f"  {int(t//60)}:{t%60:04.1f} {i} {sp} {dd}s")
