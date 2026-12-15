# -*- coding: utf-8 -*-
# অ্যাপ্রুভড S01–S03-এ Dryness Check (dryness.py)। চালান: python3 production/tools/check_series.py [S01|S02|S03]
# উৎস: S01 পর্ব ১-২ = ভয়েসওভার স্ক্রিপ্ট + মাপা অডিও (ffprobe), পর্ব ৩ = ভয়েসওভার স্ক্রিপ্ট (আনুমানিক),
#       শেষ পর্ব = গল্পের ফাইল; S02 = make_s02_v3.py; S03 = make_s03_v3.py।
# বিটের সংকেত: M মোড়, A আবেগ, Q প্রশ্ন, U উত্তর, H হাসি, S সূত্র, T তথ্য, P পরিচয়, J যোগসূত্র।
import os, sys, json, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE); sys.argv_saved = sys.argv; _a = sys.argv; sys.argv = ['x']
from dryness import audit
from story_stats import parse
import make_s02_v3 as S2, make_s03_v3 as S3
sys.argv = _a
C = dict(M='মোড়', A='আবেগ', Q='প্রশ্ন', U='উত্তর', H='হাসি', S='সূত্র', T='তথ্য', P='পরিচয়', J='যোগসূত্র')
SPK = dict(NAR='কথক', MEGHLA='মেঘলা', SHUVO='শুভ', MA='মা', BABA='বাবা', RASHED='রাশেদ', AUNTY='রেখা কাকিমা')

def B(d): return {k: [C[c] for c in v] for k, v in d.items()}

S01_BEATS = B({
 'P1-01':'QM','P1-02':'TS','P1-03a':'J','P1-03b':'A','P1-03c':'J','P1-04':'AS','P1-05a':'TS','P1-05b':'Q','P1-06':'ST',
 'P1-07':'S','P1-08a':'J','P1-08b':'S','P1-08c':'T','P1-08d':'AQ','P1-08e':'M','P1-09':'ST','P1-10':'Q','P1-11':'SH',
 'P1-12a':'M','P1-12b':'S','P1-13a':'UM','P1-13b':'Q','P1-13c':'J','P1-13d':'J','P1-14':'HS','P1-15':'Q',
 'P2-01':'QH','P2-02':'H','P2-03':'SH','P2-04a':'HS','P2-04b':'T','P2-05':'TJ','P2-06':'Q','P2-07':'MHS','P2-08a':'UA',
 'P2-08b':'A','P2-09a':'MQ','P2-09b':'A','P2-09c':'SM','P2-10':'J','P2-11':'Q','P2-12':'S','P2-13a':'A','P2-13b':'T',
 'P2-14':'T','P2-15':'MH','P2-16':'Q',
 'P3-01':'MQ','P3-02':'T','P3-03':'S','P3-04':'AS','P3-05':'A','P3-06':'TS','P3-07':'MH','P3-08':'UA','P3-09':'H',
 'P3-10':'AS','P3-11':'AM','P3-12':'M','P3-13':'U','P3-14':'UA','P3-15':'A','P3-16':'UH','P3-17':'AQ','P3-18':'Q',
 'P3-19':'MA','P3-20':'QA',
 'P4-01':'Q','P4-02':'Q','P4-03':'UA','P4-04':'A','P4-05':'HA','P4-06':'MA','P4-07':'A','P4-08':'M','P4-09':'H',
 'P4-10':'MH','P4-11':'HT','P4-12':'M','P4-13':'A','P4-14':'Q','P4-15':'A','P4-16':'UA','P4-17':'MA','P4-18':'HA',
 'P4-19':'A','P4-20':'J','P4-21':'H','P4-22':'A','P4-23':'A'})
S01_LOOPS = [
 [('ঘোড়া পকেটে কেন','P1-01','P1-13a'),('বৃহস্পতিবার শুভ কোথায়','P1-06','P1-13a'),('অন্য কোনো ভয়','P1-08d','P1-08e'),
  ('বাবা কার সঙ্গে হাসছেন','P1-10','P1-13a'),('দাবা-ছাড়া বাবা আর দাবা-না-জানা বর','P1-13b',None)],
 [('শুভ ঘোড়া খুঁজছে','P2-01',None),('বৃহস্পতিবার কী হয়','P2-06',None),('বাবার শরীর খারাপ?','P2-09a',None),
  ('মা কী লুকোচ্ছেন','P2-13a',None),('বাবা বৃহস্পতিবার রাত হলেই কী','P2-15',None)],
 [('বৃহস্পতিবার কী হয়','P3-01','P3-08'),('মেঘলা কি ধরা পড়বে','P3-06','P3-12'),('শুরু হলো কীভাবে','P3-12','P3-16'),
  ('কেউ বলল না কেন','P3-17','P3-19'),('বাবা কেন চান না মেঘলা জানুক','P3-19',None)],
 [('বাবা কেন চান না','P4-01','P4-03'),('মেঘলা কী করবে','P4-06','P4-10'),('ফাঁদ কাজ করবে?','P4-11','P4-16'),
  ('বাবা কি ডাকবেন','P4-16','P4-18'),('মেঘলা কি খেলায় ফিরবে','P4-18','P4-22')],
]
S02_BEATS = B({
 'P1-01':'QM','P1-02':'A','P1-03':'TS','P1-04':'T','P1-04b':'HS','P1-05':'SA','P1-06':'MS','P1-07':'J','P1-08':'H',
 'P1-09':'AH','P1-10':'S','P1-11':'J','P1-12':'T','P1-13':'A','P1-14':'AQ','P1-15':'H','P1-16':'SQ','P1-17':'HS',
 'P1-18':'QA','P1-19':'MQ','P1-20':'M',
 'P2-01':'QM','P2-02':'US','P2-03':'T','P2-04':'J','P2-05':'MS','P2-06':'Q','P2-07':'MH','P2-08':'QA','P2-09':'J',
 'P2-10':'MS','P2-11':'TQ','P2-12':'M','P2-13':'A','P2-14':'AS','P2-15':'A','P2-16':'Q','P2-17':'T','P2-18':'MA',
 'P2-19':'AS','P2-20':'Q',
 'P3-01':'QM','P3-02':'AM','P3-03':'Q','P3-04':'A','P3-05':'UA','P3-06':'UA','P3-07':'UA','P3-08':'UH','P3-09':'MQ',
 'P3-10':'U','P3-11':'AU','P3-12':'A','P3-13':'AU','P3-14':'T','P3-15':'HA','P3-16':'H','P3-17':'A'})
S02_LOOPS = [
 [('খাতায় কী, কাকে দেখাবে','P1-01',None),('বারবার মোচা কেন','P1-06',None),('ফাঁকা টিফিন কেন','P1-16',None),('ধরা পড়ল, এবার?','P1-20',None)],
 [('খাতায় আসলে কী','P2-01','P2-18'),('সোমবার কী আনান','P2-05','P2-07'),('লুকিয়ে কেন রাঁধেন','P2-08',None),
  ('শুভ জানে না কেন','P2-10',None),('মোচা না আনলে কী হবে','P2-11','P2-14'),('কোন মা','P2-20',None)],
 [('কোন মা','P3-01','P3-05'),('খুঁত কেন ধরতেন','P3-05','P3-07'),('কেন হচ্ছে না','P3-07','P3-11'),('এবার হবে?','P3-11','P3-13'),
  ('সবার সামনে কী বলবেন','P3-14','P3-16')],
]
S03_BEATS = B({
 'P1-01':'Q','P1-02':'TS','P1-03':'H','P1-04':'AS','P1-05':'Q','P1-06':'ST','P1-07':'M','P1-08':'MS','P1-09':'A',
 'P1-10':'A','P1-11':'A','P1-12':'MSQ','P1-13':'A','P1-14':'MA','P1-15':'QA','P1-16':'Q',
 'P2-01':'Q','P2-02':'A','P2-03':'T','P2-04':'M','P2-05':'Q','P2-06':'T','P2-07':'M','P2-08':'MU','P2-09':'HU',
 'P2-10':'AM','P2-11':'QA','P2-12':'J','P2-13':'AS','P2-14':'A','P2-15':'AM','P2-16':'A','P2-17':'MA','P2-18':'Q',
 'P3-01':'QA','P3-02':'Q','P3-03':'UA','P3-04':'A','P3-05':'UA','P3-06':'AU','P3-07':'U','P3-08':'M','P3-09':'A',
 'P3-10':'A','P3-11':'A','P3-12':'A','P3-13':'AM','P3-14':'A','P3-15':'MA','P3-16':'HA','P3-17':'AU','P3-18':'J',
 'P3-19':'A','P3-20':'A'})
S03_LOOPS = [
 [('কে আঁকে','P1-01',None),('কেউ রাতে দেখে?','P1-09',None),('কার আলো নিভল','P1-15',None)],
 [('কে আঁকে','P2-01','P2-08'),('মহিলা কে','P2-04','P2-08'),('ওরা কেন তাকায়','P2-11',None),('বাবার মতো?','P2-17',None),('আজ রাতে আলো?','P2-18',None)],
 [('বাবা কোথায়','P3-01','P3-03'),('আলো কেন এত জরুরি','P3-03','P3-06'),('ছবি কেন','P3-06','P3-07'),('মিমি কি সাড়া দেবে','P3-11','P3-15'),('এরপর কী','P3-15','P3-19')],
]

def ffdur(path):
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True)
    return float(r.stdout.strip())

def s01_eps():
    eps = []
    for n in (1, 2, 3):
        d = json.load(open(os.path.join(ROOT, f'production/S01P{n}-script.json'), encoding='utf-8'))
        L = [(l['id'], SPK[l['speaker']], l['text']) for l in d['lines']]
        durs = None
        if n in (1, 2):  # অডিও আছে: মাপা সময়
            durs = {l['id']: (ffdur(os.path.join(ROOT, f'audio/S01P{n}', l['file'])), l.get('pause_after', 0.35)) for l in d['lines']}
        eps.append((d['title'], L, durs))
    fin = parse(os.path.join(ROOT, 'stories/series/S01-brihoshpotibarer-daba--APPROVED.md'))[3]
    eps.append((fin['title'], fin['lines'], None))
    return eps

def run(code, quiet=False):
    if code == 'S01':
        eps, beats, loops = s01_eps(), S01_BEATS, S01_LOOPS
    else:
        M, beats, loops = (S2, S02_BEATS, S02_LOOPS) if code == 'S02' else (S3, S03_BEATS, S03_LOOPS)
        eps = [(t, [(i, M.NM[s], x) for i, s, _, x in L], None) for t, yt, L, card in M.EPS]
    out = []
    for (title, L, durs), lp in zip(eps, loops):
        miss = [i for i, _, _ in L if i not in beats]
        assert not miss, (code, title, miss)
        out.append(audit(f'{code} · {title}' + (' [মাপা অডিও]' if durs else ''), L, beats, lp, quiet=quiet, durs=durs))
    return out

if __name__ == '__main__':
    for c in (sys.argv[1:] or ['S01', 'S02', 'S03']): run(c)
