import json,re,wave,numpy as np,os
TL=json.load(open('timeline.json'));L={l['id']:l for l in TL['lines']}
FPS=60
SPK={'MEGHLA':'meghla','SHUVO':'shuvo','BABA':'baba','MA':'ma'}
import wt
def T(line,text=None,nth=0):
    if text is None: return L[line]['start']
    return wt.word_time(line,text,nth)
# name, start, flash, xf frames, chars, camera(z0,z1,px0,py0,px1,py1), sub, k-triggers
S=[
 dict(n='hookDoor',t=0.0,flash=False,xf=0,ch=['meghla'],cam=(1.12,1.17,0,250,0,230),sub='top',ks=[(T('P3-01','চোরের'),1)]),
 dict(n='morningLie',t=T('P3-01','সকালে')-0.15,flash=False,xf=16,ch=['meghla','shuvo'],cam=(1.12,1.17,0,250,0,230),sub='top',ks=[(T('P3-04','প্রথম'),1),(T('P3-04','যে'),2)]),
 dict(n='shopWide',t=T('P3-05'),flash=False,xf=16,ch=['meghla'],cam=(1.0,1.05,0,0,0,-20),sub='top',ks=[]),
 dict(n='flashLozenge',t=T('P3-05','প্রতি')-0.1,flash=True,xf=30,ch=['baba','girl'],cam=(1.0,1.05,0,0,0,-20),sub='top',ks=[(T('P3-05','দুটো'),1)]),
 dict(n='shopClose',t=T('P3-05b')-0.1,flash=False,xf=30,ch=['meghla'],cam=(1.25,1.3,0,0,0,0),sub='top',ks=[]),
 dict(n='doorShoes',t=T('P3-06'),flash=False,xf=24,ch=['meghla'],cam=(1.0,1.05,0,0,0,-20),sub='top',ks=[(T('P3-06','দরজায়'),1),(T('P3-06','বাবার'),2),(T('P3-06','পুরোনো'),3)]),
 dict(n='corridorVoice',t=T('P3-07')-0.25,flash=False,xf=20,ch=['meghla'],cam=(1.0,1.05,0,0,0,-20),sub='top',ks=[(T('P3-07')+0.4,1)]),
 dict(n='chessPeek',t=T('P3-08'),flash=False,xf=20,ch=['baba','shuvo'],cam=(1.0,1.05,0,0,0,-20),sub='top',ks=[(T('P3-08','মেঘলার'),1),(T('P3-08','হাসছেন'),2)]),
 dict(n='babaBoast',t=T('P3-10'),flash=False,xf=12,ch=['baba'],cam=(1.0,1.05,0,0,0,-20),sub='top',ks=[(T('P3-10','আট'),1)]),
 dict(n='maTea',t=T('P3-11'),flash=False,xf=20,ch=['meghla','ma'],cam=(1.12,1.17,0,250,0,230),sub='top',ks=[(T('P3-11','মা'),1),(T('P3-11','কেঁপে'),2)]),
 dict(n='kitchenTalk',t=T('P3-13'),flash=False,xf=20,ch=['meghla','ma'],cam=(1.12,1.17,0,250,0,230),sub='top',ks=[]),
 dict(n='flashEmptyChair',t=T('P3-13','বিয়ের'),flash=True,xf=30,ch=['baba'],cam=(1.0,1.05,0,0,0,-20),sub='top',ks=[(T('P3-13','দশটা'),1)]),
 dict(n='kitchenTalk2',t=T('P3-14')-0.15,flash=False,xf=30,ch=['meghla','ma'],cam=(1.12,1.17,0,250,0,230),sub='top',ks=[]),
 dict(n='flashAlbum',t=T('P3-15'),flash=True,xf=30,ch=['meghla','shuvo'],cam=(1.12,1.17,0,250,0,230),sub='top',ks=[]),
 dict(n='flashChairSeen',t=T('P3-15','না'),flash=True,xf=14,ch=['shuvo'],cam=(1.0,1.05,0,0,0,-20),sub='top',ks=[]),
 dict(n='kitchenTalk2',t=T('P3-16')-0.15,flash=False,xf=30,ch=['meghla','ma'],cam=(1.12,1.17,0,250,0,230),sub='top',ks=[]),
 dict(n='wallKnot',t=T('P3-18'),flash=False,xf=16,ch=['meghla'],cam=(1.0,1.05,0,0,0,-20),sub='top',ks=[(T('P3-19'),1)]),
 dict(n='knotClose',t=T('P3-20','আঁচলে')-0.1,flash=False,xf=20,ch=[],cam=(1.0,1.06,0,0,0,-20),sub='top',ks=[(T('P3-20','কেন'),1)]),
 dict(n='card',t=TL['card_start'],flash=False,xf=18,ch=[],cam=(1.0,1.0,0,0,0,0),sub=None,ks=[]),
]
for i,s in enumerate(S): s['te']=S[i+1]['t'] if i+1<len(S) else TL['total']
def kat(s,t):
    k=0
    for tt,v in s['ks']:
        if t>=tt-1e-6:k=v
    return k
# lip envelope
ENV={}
def env(lid):
    if lid in ENV: return ENV[lid]
    w=wave.open('vox/'+L[lid]['file']);n=w.getnframes();x=np.frombuffer(w.readframes(n),dtype=np.int16).astype(float)/32768;sr=w.getframerate()
    hop=sr//FPS;m=len(x)//hop;r=np.array([np.sqrt(np.mean(x[i*hop:(i+1)*hop+hop//2]**2)) for i in range(m)])
    th=0.22*np.percentile(r,95);op=(r>th).astype(int)
    # min run 3 frames
    o=op.copy()
    for i in range(1,len(o)-1):
        if o[i-1]==o[i+1]!=o[i]: o[i]=o[i-1]
    ENV[lid]=o;return o
def talker(t):
    for l in TL['lines']:
        if l['speaker'] in SPK and l['start']<=t<l['end']:
            fr=int((t-l['start'])*FPS);o=env(l['id'])
            return SPK[l['speaker']] if fr<len(o) and o[fr] else None
    return None
def blink(t,si):
    p=3.9+0.7*np.sin(si*2.3);ph=(t+si*0.9)%p
    return ph<5/FPS
def shot_at(t):
    for i,s in enumerate(S):
        if s['t']<=t<s['te']:return i
    return len(S)-1
# মাথার নড়া: শটে কোন চরিত্রের মাথা কোথায় (চরিত্র, x, পা, স্কেল, উল্টো কিনা)। ঘাড়ের বিন্দু = (x∓sc, পা-320·sc)
HEADS={'hookDoor':[('meghla',360,1740,1.95,False)],'morningLie':[('meghla',330,1740,1.95,False),('shuvo',790,1740,1.95,True)],
 'shopWide':[('meghla',250,1740,1.9,False)],'flashLozenge':[('baba',330,1620,1.8,False),('girl',790,1640,2.5,True)],'shopClose':[('meghla',360,1740,1.95,False)],
 'doorShoes':[('meghla',300,1740,1.95,False)],'corridorVoice':[('meghla',700,1740,1.95,True)],
 'chessPeek':[('baba',300,1580,1.6,False),('shuvo',780,1580,1.6,True)],'babaBoast':[('baba',500,1740,2.0,False)],
 'maTea':[('meghla',330,1740,1.95,False),('ma',800,1740,1.95,True)],
 'kitchenTalk':[('meghla',330,1740,1.95,False),('ma',790,1740,1.95,True)],'kitchenTalk2':[('meghla',330,1740,1.95,False),('ma',790,1740,1.95,True)],
 'flashEmptyChair':[('baba',300,1580,1.6,False)],'flashAlbum':[('meghla',330,1740,1.95,False),('shuvo',790,1740,1.95,True)],
 'flashChairSeen':[('shuvo',250,1740,1.95,False)],'wallKnot':[('meghla',420,1740,2.1,False)]}
FRONT=set()
def state(si,t):
    s=S[si];k=kat(s,t);tk=talker(t)
    if tk not in s['ch']:tk=None
    bl=bool(bool(s['ch']) and tk is None and blink(t,si))
    return (k,tk,bl)
def key(si,st):
    return f"st/{S[si]['n']}__k{st[0]}_{st[1] or 'x'}_{int(st[2])}.png"
if __name__=='__main__':
    N=int(min(TL['total'],float(os.environ.get('LIMIT','1e9')))*FPS);need={}
    for f in range(N):
        t=f/FPS
        for si in {shot_at(t),max(0,shot_at(t)-1)}:
            st=state(si,t)
            need[key(si,st)]=(S[si]['n'],st,S[si]['flash'])
    os.makedirs('st',exist_ok=True)
    jobs=[]
    for f,v in need.items():
        # FRONT শটে তৃতীয় ছবি __C: ফোন/তোলা হাত ম্যাজেন্টায়, মাথার স্তরের ওপরে রাখার মাস্ক (২০২৬-১২-১৪)
        for hc,suf in (('out','__A'),('in','__B'))+((('key','__C'),) if v[0] in FRONT else ()):
            jobs.append(dict(file=f.replace('.png',suf+'.png'),shot=v[0],st=dict(k=v[1][0],talk=v[1][1],blink=v[1][2],hc=hc),flash=v[2]))
    json.dump(jobs,open('jobs.json','w'));print(len(jobs),'states;',N,'frames')
    for s in S:print(f"{s['n']:12s} {s['t']:7.2f}-{s['te']:7.2f}")
