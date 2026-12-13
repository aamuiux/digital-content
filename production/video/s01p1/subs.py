import json,re
from plan import *
def chunks(text):
    parts=re.findall(r'[^।?!,]+[।?!,]?\s*',text)
    parts=[p.strip() for p in parts if p.strip()]
    out=[];cur=''
    for p in parts:
        if cur and len(cur)+1+len(p)>62: out.append(cur);cur=p
        else: cur=(cur+' '+p).strip()
    if cur:out.append(cur)
    res=[]
    for c in out:
        if len(c)>90:
            w=c.split();h=len(w)//2;res+= [' '.join(w[:h]),' '.join(w[h:])]
        else: res.append(c)
    return res
subs=[]
for l in TL['lines']:
    cs=chunks(l['text']);tot=sum(len(c) for c in cs);t=l['start']
    for c in cs:
        d=l['dur']*len(c)/tot
        subs.append(dict(start=round(t,3),end=round(t+d,3),text=c));t+=d
    subs[-1]['end']=l['end']+0.05
for i,s in enumerate(subs): s['file']=f'subs/s{i:03d}.png'
json.dump(subs,open('subs.json','w'),ensure_ascii=False,indent=1);print(len(subs),max(len(s['text']) for s in subs))
