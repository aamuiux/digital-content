import os
import json,re
from plan import S,TL,FPS
# হাইলাইট শব্দ (গাঢ় লাল): শুধু মূল শব্দ, কানে ধরার জন্য
HL={}
def strip(w): return re.sub(r'[।?!,\.…]','',w)
def split_chunks(text):
    parts=[p.strip() for p in re.findall(r'[^।?!,]+[।?!,]?\s*',text) if p.strip()]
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
def cam(x,feet,sc,z0=1.25,z1=1.3,tgt=560):
    head=feet-450*sc;zm=(z0+z1)/2;top=head-tgt/zm;cy=top+960/zm;py=cy-960;px=x-540
    return (z0,z1,px,py,px,py-12)
TWO=(1.12,1.17,0,250,0,230)
CAMS={'hookDoor':TWO,'morningLie':TWO,'shopClose':cam(360,1740,1.95),'babaBoast':cam(500,1740,2.0),'wallKnot':cam(420,1740,2.1),'maTea':TWO,'kitchenTalk':TWO,'kitchenTalk2':TWO,'flashAlbum':TWO}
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
# বাবলের অ্যাঙ্কর: (x, পা, স্কেল) — যে চরিত্র কথা বলছে তার মাথার ওপরে
ANCH={'P3-02':(330,1740,1.95),'P3-03':(790,1740,1.95),'P3-05b':(360,1740,1.95),
 'P3-07':(225,1520,1.9),   # পর্দার বাইরে বাবা: আধখোলা দরজার ওপরে
 'P3-09':(780,1580,1.6),'P3-10':(500,1740,2.0),'P3-12':(800,1740,1.95),'P3-14':(790,1740,1.95),'P3-16':(790,1740,1.95),'P3-17':(330,1740,1.95),
 'P3-19':(830,1700,2.1)}   # পাশের ঘর থেকে বাবা: ডান দিকে
items=[]
LIMIT=float(os.environ.get('LIMIT','1e9'))
for l in TL['lines']:
    if l['start']>=LIMIT: continue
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
CHIPS=[('hookDoor','place','বৃহস্পতিবার সন্ধে'),('hookDoor','name:peach','মেঘলা'),('morningLie','place','সেদিন সকালে'),('morningLie','name:olive','শুভ'),
('shopWide','place','গলির মোড়'),('flashLozenge','place','ছোটবেলা'),
('doorShoes','place','বাপের বাড়ি'),('chessPeek','name:blue','বাবা'),('maTea','name:lav','মা'),('kitchenTalk','place','রান্নাঘরে'),
('flashEmptyChair','place','প্রতি বৃহস্পতিবার রাতে'),('flashAlbum','place','মাস খানেক আগে')]
chips=[]
for sh,kind,txt in CHIPS:
    s=[x for x in S if x['n']==sh][0];chips.append(dict(kind=kind,text=txt,start=round(s['t'],3),end=round(min(s['t']+3.0,s['te']),3)))
import os
if os.environ.get('NARR_MODE')=='kw':   # কথকের লেখা শুধু মূল শব্দে (kw.py), ২০২৬-১২-১৬ থেকে স্টাইল
    import kw
    items=sorted([i for i in items if i['kind']!='narr']+kw.items(TL),key=lambda i:i['start'])
json.dump(dict(items=items,chips=chips),open('ov/spec.json','w'),ensure_ascii=False,indent=1)
print(len(items),'items',sum(len(i['words']) for i in items),'words')
for i in items:
    if i['kind']=='bub':print(i['id'],i['fx'],i['bot'],' '.join(i['words']))
print([(i['id'],len(i['words'])) for i in items if len(i['words'])>11])
