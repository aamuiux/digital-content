import json,re
from plan import S,TL,FPS
# হাইলাইট শব্দ (গাঢ় লাল): শুধু মূল শব্দ, কানে ধরার জন্য
HL={'P2-01':['তিন ঘণ্টা','মেঘলার আঁচলে'],'P2-03':['বৃহস্পতিবারের আগে'],'P2-04a':['বৃহস্পতিবার'],'P2-04b':['করল না','নিজেই খুঁজবে'],
'P2-05':['শনিবার বিকেলে','চায়ের কাপ'],'P2-06':['বৃহস্পতিবারের মিটিংটা'],'P2-07':['শ্বশুর','ভাবি প্লিজ'],
'P2-08a':['শুধু মেঘলা জানে না'],'P2-08b':['দুটো বাড়ির'],'P2-09a':['খারাপ খবরই','খেলা ছেড়ে'],'P2-09b':['শরীর খারাপ'],
'P2-09c':['প্রেশারের ওষুধের পাতা'],'P2-10':['মা সত্যি বলবেন'],'P2-11':['সত্যি বলবে'],'P2-12':['হঠাৎ এ কথা'],
'P2-13a':['কে কী বলেছে'],'P2-13b':['জেগে রইল'],'P2-14':['বুধবার দুপুরে','ভাইপোর বিয়ের'],'P2-15':['কুকারে সিটি'],'P2-16':['কী দেখবে']}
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
CAMS={'hookRoom':TWO,'teaTwo':TWO,'teaWide':(1.0,1.05,0,0,-10,-20),
 'fearThink':cam(420,1740,2.1),'bagNight':cam(420,1740,2.15),'windowAlone':cam(420,1740,1.95),
 'maCall':cam(540,2060,3.3),'kitchenMa':cam(500,2060,3.3),'nightAwake':cam(560,1740,2.15),
 'auntyCall':cam(540,2060,3.3),'cliff':cam(600,1740,2.1)}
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
ANCH={'P2-00':(790,1740,1.95),'P2-02':(330,1740,1.95),'P2-03':(790,1740,1.95),'P2-06':(330,1740,1.95),'P2-07':(790,1740,1.95),
 'P2-09b':(420,1740,2.1),'P2-11':(540,2060,3.3),'P2-12':(500,2060,3.3),'P2-13a':(560,1740,2.15),'P2-15':(768,2060,3.3)}  # কাকিমার বাবল ফোনের দিকে (২০২৬-১২-১৪)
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
CHIPS=[('hookRoom','place','শুক্রবার'),('hookRoom','name:peach','মেঘলা'),('teaWide','place','শনিবার বিকেল'),('teaWide','name:grey','রাশেদ'),
('bagNight','place','রবিবার রাত'),('bagNight','name:peach','মেঘলা'),('maCall','place','সোমবার সকাল'),('kitchenMa','place','রান্নাঘরে'),('kitchenMa','name:lav','মা'),
('auntyCall','place','বুধবার দুপুর'),('auntyCall','name:aunty','রেখা কাকিমা')]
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
