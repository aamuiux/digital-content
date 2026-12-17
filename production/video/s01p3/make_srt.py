# পুরো লেখার সাবটাইটেল (CC হিসেবে আপলোডের জন্য): প্রতিটা লাইন বাক্যে ভাগ, সময় ElevenLabs-এর শব্দ-অ্যালাইনমেন্ট থেকে (wt.py)
import json,re,wt
TL=json.load(open('timeline.json'))
def ts(t):
    h=int(t//3600);m=int(t%3600//60);s=t%60;return f"{h:02d}:{m:02d}:{int(s):02d},{int(round((s-int(s))*1000))%1000:03d}"
cues=[]
for l in TL['lines']:
    parts=[p.strip() for p in re.findall(r'[^।?!]+[।?!]?',l['text']) if p.strip()]
    # খুব ছোট বাক্য আগেরটার সঙ্গে
    m=[]
    for p in parts:
        if m and len(p.split())<3: m[-1]+=' '+p
        else: m.append(p)
    starts=[]
    for p in m:
        w=re.sub(r'[।?!,\.…]','',p.split()[0])
        try: starts.append(wt.word_time(l['id'],w))
        except AssertionError: starts.append(None)
    starts[0]=l['start']
    for i,p in enumerate(m):
        a=starts[i] if starts[i] is not None else l['start']
        b=starts[i+1] if i+1<len(m) and starts[i+1] is not None else l['end']
        nm={'MEGHLA':'মেঘলা','SHUVO':'শুভ','BABA':'বাবা','MA':'মা'}.get(l['speaker'])
        cues.append((max(a,cues[-1][1] if cues else 0),max(b,a+0.6),(nm+': '+p) if (nm and i==0) else p))
with open('../../../deliverables/S01-P3.srt','w') as f:
    for i,(a,b,p) in enumerate(cues,1): f.write(f"{i}\n{ts(a)} --> {ts(b)}\n{p}\n\n")
print(len(cues),'cues')
