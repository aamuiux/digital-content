import json,re
from plan import S,TL,FPS
HL={'P1-01':['নিজের দাঁতের দাগ'],'P1-02':['কাঠের ঘোড়ার কানে','ডান কানটা ভাঙা','প্রতি বৃহস্পতিবার','কালো','কান কামড়াত'],
'P1-03a':['বৃহস্পতিবার'],'P1-03b':['মন খারাপ'],'P1-03c':['হেসে'],'P1-04':['ছেড়ে দিয়েছি'],'P1-05a':['নিজে থেকে','মা'],'P1-05b':['ঘোড়া','পকেটে'],
'P1-06':['চার বৃহস্পতিবার','সাড়ে নটায়','মুখ না তুলে'],'P1-07':['অফিসে মিটিং'],'P1-08b':['খেয়ে এসেছি'],'P1-08c':['জিজ্ঞেস করেনি','চার মাসে'],
'P1-08d':['ভয়'],'P1-08e':['ভয়টা চলে গেল','অদ্ভুত প্রশ্ন'],'P1-09':['দেরি করেছিল','বাবার হাসি'],'P1-10':['কার সঙ্গে'],'P1-11':['টিভি'],'P1-12a':['টিভি দেখেন না'],
'P1-12b':['চেনা গন্ধ','মুসুর ডাল','মায়ের হাতের ডাল'],'P1-13a':['বৃহস্পতিবার','বাবার হাসি','মায়ের ডাল','বাবার ঘোড়া','লুকিয়ে'],'P1-13b':['একটা জিনিস'],
'P1-13c':['দাবা'],'P1-13d':['হেসে'],'P1-14':['আড়াই ঘর','বুঝিনি'],'P1-15':['দাবা ছেড়ে দিয়েছেন','দাবা খেলতেই জানে না','প্রতি বৃহস্পতিবার']}
def strip(w): return re.sub(r'[।?!,\.]','',w)
def split_chunks(text):
    parts=[p.strip() for p in re.findall(r'[^।?!,]+[।?!,]?\s*',text) if p.strip()]
    # merge tiny
    out=[]
    for p in parts:
        if out and len(p.split())<3: out[-1]+=' '+p
        else: out.append(p)
    if len(out)>1 and len(out[0].split())<3: out[1]=out[0]+' '+out[1]; out=out[1:]
    res=[]
    for c in out:
        w=c.split()
        if len(w)>11:
            h=len(w)//2; res+= [' '.join(w[:h]),' '.join(w[h:])]
        else: res.append(c)
    return res
def mark(words,phr):
    flags=[False]*len(words);sw=[strip(w) for w in words]
    for ph in phr:
        pt=ph.split()
        for i in range(len(sw)-len(pt)+1):
            if sw[i:i+len(pt)]==pt:
                for k in range(len(pt)):flags[i+k]=True
    return flags
# cams: (z0,z1,px,py,..) computed from head anchor
def cam(x,feet,sc,z0=1.25,z1=1.3,tgt=560):
    head=feet-450*sc;zm=(z0+z1)/2;top=head-tgt/zm;cy=top+960/zm;py=cy-960;px=x-540
    return (z0,z1,px,py,px,py-12)
CAMS={'bedKnight':cam(600,1700,2.0),'flashTable':(1.1,1.15,0,-49,0,-60),'meghlaPhone':cam(540,2060,3.3),'babaPhone':cam(540,2060,3.3),'meghlaThink':cam(600,1740,2.1),
'hallShuvo':cam(600,1740,2.05),'meghlaNight':cam(560,1740,2.15),'nightCall':cam(540,2060,3.3),'kitchenMa':cam(500,2060,3.3),
'dalSmell':(1.12,1.17,0,250,0,230),'flashCouple':(1.12,1.17,0,250,0,230),'duel':(1.12,1.17,0,250,0,230)}
for s in S:
    if s['n'] in CAMS:s['cam']=CAMS[s['n']]
def shot_idx_at(t):
    for i,s in enumerate(S):
        if s['t']<=t<s['te']:return i
    return len(S)-1
def proj(t,x,y):
    si=shot_idx_at(t);s=S[si];z0,z1,x0,y0,x1,y1=s['cam'];u=min(max((t-s['t'])/max(.01,s['te']-s['t']),0),1);u=u*u*(3-2*u)
    z=z0+(z1-z0)*u;px=x0+(x1-x0)*u;py=y0+(y1-y0)*u
    w=1080/z;h=1920/z;l=min(max(540+px-w/2,0),1080-w);tp=min(max(960+py-h/2,0),1920-h)
    return (x-l)*z,(y-tp)*z
ANCH={'P1-03b':(540,2060,3.3),'P1-04':(540,2060,3.3),'P1-07':(600,1740,2.05),'P1-08b':(600,1740,2.05),'P1-10':(540,2060,3.3),'P1-11':(500,2060,3.3),'P1-13c':(300,1700,2.0),'P1-14':(790,1700,2.0)}
items=[]
for l in TL['lines']:
    sp=l['speaker'];ls,le=l['start'],l['end'];dur=le-ls
    ch=split_chunks(l['text']) if (sp=='NAR' or len(l['text'].split())>12) else [l['text']];tot=sum(len(c)+1 for c in ch);acc=0
    for ci,c in enumerate(ch):
        a=ls+dur*acc/tot;acc+=len(c)+1;b=ls+dur*acc/tot if ci<len(ch)-1 else le+0.3
        ws=c.split();fl=mark(ws,HL.get(l['id'],[]));cc=sum(len(w)+1 for w in ws);k=0;times=[]
        for w in ws:times.append(round(a+0.72*(b-a)*k/cc,3));k+=len(w)+1
        it=dict(id=f"{l['id']}_{ci}",kind='narr' if sp=='NAR' else 'bub',who=sp,words=ws,hl=fl,times=times,start=round(a,3),end=round(b,3))
        if sp!='NAR':
            x,f,sc=ANCH[l['id']];tm=(a+b)/2;fx,hy=proj(tm,x,f-450*sc);it['fx']=round(fx);it['bot']=round(hy-62)
        items.append(it)
CHIPS=[('bedKnight','place','বসার ঘর'),('bedKnight','name:peach','মেঘলা'),('flashTable','place','ছোটবেলা'),('flashTable','name:blue','বাবা'),('meghlaPhone','place','ফোনে'),
('babaPhone','place','ফোনে'),('babaPhone','name:blue','বাবা'),('hallShuvo','place','রাত সাড়ে নটা'),('hallShuvo','name:olive','শুভ'),('nightCall','place','ফোনে'),
('kitchenMa','place','রান্নাঘরে'),('kitchenMa','name:lav','মা')]
chips=[]
for sh,kind,txt in CHIPS:
    s=[x for x in S if x['n']==sh][0];chips.append(dict(kind=kind,text=txt,start=round(s['t'],3),end=round(min(s['t']+3.0,s['te']),3)))
import os
if os.environ.get('NARR_MODE')=='kw':   # কথকের লেখা শুধু মূল শব্দে (kw.py, পরীক্ষামূলক v20)
    import kw
    items=sorted([i for i in items if i['kind']!='narr']+kw.items(TL),key=lambda i:i['start'])
json.dump(dict(items=items,chips=chips),open('ov/spec.json','w'),ensure_ascii=False,indent=1)
print(len(items),'items',sum(len(i['words']) for i in items),'words')
for i in items:
    if i['kind']=='bub':print(i['id'],i['fx'],i['bot'],' '.join(i['words']))
print([ (i['id'],len(i['words'])) for i in items if len(i['words'])>11])
