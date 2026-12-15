import json,re,wave,numpy as np,os
TL=json.load(open('timeline.json'));L={l['id']:l for l in TL['lines']}
FPS=60
SPK={'MEGHLA':'meghla','SHUVO':'shuvo','BABA':'baba','MA':'ma'}
def T(line,text=None):
    l=L[line]
    if text is None: return l['start']
    i=l['text'].find(text); assert i>=0,(line,text)
    return l['start']+l['dur']*i/len(l['text'])
# name, start, flash, xf frames, chars, camera(z0,z1,px0,py0,px1,py1), sub, k-triggers
S=[
 dict(n='hook',t=0.0,flash=False,xf=0,ch=[],cam=(1.0,1.06,0,0,-30,40),sub='top',ks=[(T('P1-01','দাঁতের'),1)]),
 dict(n='bedKnight',t=T('P1-02'),flash=False,xf=14,ch=['meghla'],cam=(1.0,1.05,0,0,20,-30),sub='bottom',ks=[(T('P1-02','এই ঘোড়া মেঘলা চেনে'),1)]),
 dict(n='flashTable',t=T('P1-02','ক্লাস থ্রি'),flash=True,xf=30,ch=['baba','girl'],cam=(1.0,1.05,0,0,-20,-20),sub='bottom',ks=[(T('P1-02','ও সবসময়'),1)]),
 dict(n='knightBite',t=T('P1-02','আর চাল ভাবতে'),flash=True,xf=10,ch=[],cam=(1.0,1.07,0,0,0,-40),sub='top',ks=[(T('P1-02','এই ঘোড়াটার'),1)]),
 dict(n='meghlaPhone',t=T('P1-03a'),flash=False,xf=30,ch=['meghla'],cam=(1.0,1.045,0,0,10,-30),sub='bottom',ks=[]),
 dict(n='babaPhone',t=T('P1-03c'),flash=False,xf=10,ch=['baba'],cam=(1.0,1.045,0,0,-10,-30),sub='bottom',ks=[]),
 dict(n='meghlaThink',t=T('P1-05a'),flash=False,xf=14,ch=['meghla'],cam=(1.0,1.06,0,0,0,-40),sub='bottom',ks=[(T('P1-05b'),1)]),
 dict(n='calendar',t=T('P1-06'),flash=False,xf=14,ch=[],cam=(1.0,1.05,0,0,0,30),sub='bottom',ks=[(T('P1-06','পর পর'),1),(T('P1-06','চার'),2),(T('P1-06','বৃহস্পতিবার শুভ'),3),(T('P1-06','সাড়ে'),4)]),
 dict(n='hallShuvo',t=T('P1-06','জিজ্ঞেস করলে'),flash=False,xf=10,ch=['shuvo'],cam=(1.0,1.05,0,0,-20,-20),sub='bottom',ks=[]),
 dict(n='meghlaNight',t=T('P1-08c'),flash=False,xf=16,ch=['meghla'],cam=(1.0,1.05,0,0,0,-30),sub='bottom',ks=[]),
 dict(n='meghlaNight2',t=T('P1-08d'),flash=False,xf=12,ch=['meghla'],cam=(1.7,1.85,20,-90,20,-100),sub='bottom',ks=[]),
 dict(n='meghlaNight',t=T('P1-08e'),flash=False,xf=12,ch=['meghla'],cam=(1.05,1.12,0,-30,0,-60),sub='bottom',ks=[(T('P1-08e','এল একটা'),1)]),
 dict(n='nightCall',t=T('P1-09'),flash=False,xf=14,ch=['meghla'],cam=(1.0,1.045,0,0,10,-30),sub='bottom',ks=[(T('P1-09','বাবার হাসি'),1)]),
 dict(n='kitchenMa',t=T('P1-11'),flash=False,xf=6,ch=['ma'],cam=(1.0,1.04,0,0,-10,-20),sub='bottom',ks=[]),
 dict(n='tvOff',t=T('P1-12a'),flash=False,xf=10,ch=[],cam=(1.0,1.06,0,0,0,10),sub='bottom',ks=[]),
 dict(n='dalSmell',t=T('P1-12b'),flash=False,xf=12,ch=['meghla','shuvo'],cam=(1.0,1.05,0,0,0,-20),sub='bottom',ks=[(T('P1-12b','কালোজিরে'),1)]),
 dict(n='fist',t=T('P1-12b','এখন হাতের'),flash=False,xf=10,ch=[],cam=(1.0,1.07,0,0,0,-30),sub='top',ks=[]),
 dict(n='montage',t=T('P1-13a'),flash=False,xf=10,ch=[],cam=(1.0,1.03,0,0,0,0),sub='top',ks=[(T('P1-13a'),1),(T('P1-13a','বাবার হাসি'),2),(T('P1-13a','মায়ের ডাল'),3),(T('P1-13a','বাবার ঘোড়া'),4),(T('P1-13a','শুভ প্রতি'),5)]),
 dict(n='flashCouple',t=T('P1-13b'),flash=True,xf=30,ch=['meghla','shuvo'],cam=(1.0,1.05,0,0,0,-30),sub='bottom',ks=[(T('P1-13c'),1),(T('P1-14'),2)]),
 dict(n='duel',t=T('P1-15'),flash=False,xf=30,ch=['baba','shuvo'],cam=(1.0,1.07,0,0,0,-30),sub='bottom',ks=[(T('P1-15','তারা দুজন'),1)]),
 dict(n='card',t=TL['voice_end']+0.9,flash=False,xf=18,ch=[],cam=(1.0,1.0,0,0,0,0),sub=None,ks=[]),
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
    w=wave.open('../../../audio/S01P1/'+L[lid]['file']);n=w.getnframes();x=np.frombuffer(w.readframes(n),dtype=np.int16).astype(float)/32768;sr=w.getframerate()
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
# মাথার নড়া (২০২৬-১২-১৫, পর্ব ২-এর পদ্ধতি): শটে কোন চরিত্রের মাথা কোথায় (চরিত্র, x, পা, স্কেল, উল্টো কিনা)। scenes.js-এর at() ডাকের সঙ্গে হুবহু মেলে
HEADS={'bedKnight':[('meghla',600,1700,2.0,False)],
 'flashTable':[('baba',270,1580,1.75,False),('girl',810,1600,2.5,True)],
 'meghlaPhone':[('meghla',540,2060,3.3,False)],'babaPhone':[('baba',540,2060,3.3,False)],
 'meghlaThink':[('meghla',600,1740,2.1,False)],'hallShuvo':[('shuvo',600,1740,2.05,False)],
 'meghlaNight':[('meghla',560,1740,2.15,False)],'meghlaNight2':[('meghla',560,1740,2.15,False)],
 'nightCall':[('meghla',540,2060,3.3,False)],'kitchenMa':[('ma',500,2060,3.3,False)],
 'dalSmell':[('meghla',300,1740,1.95,False),('shuvo',790,1740,1.95,True)],
 'flashCouple':[('meghla',300,1700,2.0,False),('shuvo',790,1700,2.0,True)],
 'duel':[('baba',230,1580,1.6,False),('shuvo',850,1580,1.6,True)]}
# ফোনের শট: তৃতীয় ছবি __C (ফোন/তোলা হাত ম্যাজেন্টায়), মাথার স্তরের ওপরে রাখার মাস্ক
FRONT={'meghlaPhone','babaPhone','nightCall','kitchenMa'}
def state(si,t):
    s=S[si];k=kat(s,t);tk=talker(t)
    if tk not in s['ch']:tk=None
    bl=bool(bool(s['ch']) and tk is None and blink(t,si))
    return (k,tk,bl)
def key(si,st):return f"st/{S[si]['n']}__k{st[0]}_{st[1] or 'x'}_{int(st[2])}.png"
if __name__=='__main__':
    N=int(TL['total']*FPS);need={}
    for f in range(N):
        t=f/FPS
        for si in {shot_at(t),max(0,shot_at(t)-1)}:
            st=state(si,t);need[key(si,st)]=(S[si]['n'],st,S[si]['flash'])
    # also states for xf-overlap of prev shot beyond its end are covered by max(...)
    os.makedirs('st',exist_ok=True)
    jobs=[]
    for f,v in need.items():
        for hc,suf in (('out','__A'),('in','__B'))+((('key','__C'),) if v[0] in FRONT else ()):
            jobs.append(dict(file=f.replace('.png',suf+'.png'),shot=v[0],st=dict(k=v[1][0],talk=v[1][1],blink=v[1][2],hc=hc),flash=v[2]))
    json.dump(jobs,open('jobs.json','w'));print(len(jobs),'states;',N,'frames')
    for s in S:print(f"{s['n']:12s} {s['t']:7.2f}-{s['te']:7.2f}")
