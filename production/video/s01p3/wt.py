# শব্দের সময় (পর্ব ৩): ElevenLabs-এর শব্দ-অ্যালাইনমেন্ট (audio/S01P3/words.json) থেকে, অক্ষর গুনে নয়।
# আসল টেকের সময় → ভিডিওর সময়: লাইনের প্রথম শব্দ থেকে শেষ শব্দের অনুপাতে লাইনের দৈর্ঘ্যে বসানো,
# এডিটে কাটা অংশ (CUTS) বাদ, হুকের বাড়তি থামা (P3-01) যোগ।
import json,re
W=json.load(open('../../../audio/S01P3/words.json'))
TL=json.load(open('timeline.json'));L={l['id']:l for l in TL['lines']}
CUTS={'P3-13':(2.552,4.640)}   # আসল টেকের সেকেন্ড (বিকল্প খ, ২০২৬-১২-১৭)
def _st(w): return re.sub(r'[।?!,\.…]','',w)
def _words(lid):
    ws=[w for w in W[lid]['words'] if not w['text'].isascii()]
    if lid in CUTS:
        a,b=CUTS[lid];ws=[dict(w,start=w['start']-(b-a) if w['start']>=b else w['start']) for w in ws if not (a<=w['start']<b)]
    return ws
def word_time(lid,anchor,nth=0):
    l=L[lid];ws=_words(lid);sw=[_st(w['text']) for w in ws]
    idx=[i for i,s in enumerate(sw) if s==anchor];assert idx,(lid,anchor,sw);i=idx[nth]
    w0=ws[0]['start'];w1=ws[-1]['end'];gap_at=l.get('hook_gap_at');
    dur=l['dur']
    f=(ws[i]['start']-w0)/max(0.01,(w1-w0))
    if gap_at:
        # বাড়তি থামা = vox দৈর্ঘ্য − মূল প্রক্রিয়াজাত দৈর্ঘ্য
        import subprocess
        base=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0','../../../audio/S01P3/'+l['file']],capture_output=True,text=True).stdout)
        extra=dur-base;t=f*base
        return l['start']+t+(extra if t>=gap_at else 0.0)
    return l['start']+f*dur
