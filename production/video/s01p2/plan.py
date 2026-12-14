import json,re,wave,numpy as np,os
TL=json.load(open('timeline.json'));L={l['id']:l for l in TL['lines']}
FPS=60
SPK={'MEGHLA':'meghla','SHUVO':'shuvo','BABA':'baba','MA':'ma','RASHED':'rashed','AUNTY':'aunty'}
def T(line,text=None):
    l=L[line]
    if text is None: return l['start']
    i=l['text'].find(text); assert i>=0,(line,text)
    return l['start']+l['dur']*i/len(l['text'])
# name, start, flash, xf frames, chars, camera(z0,z1,px0,py0,px1,py1), sub, k-triggers
S=[
 dict(n='teaser',t=T('P2-00'),flash=False,xf=0,ch=['meghla','rashed'],cam=(1.12,1.17,0,250,0,230),sub='bottom',ks=[]),
 dict(n='hookRoom',t=T('P2-01'),flash=False,xf=16,ch=['meghla','shuvo'],cam=(1.12,1.17,0,250,0,230),sub='top',ks=[(T('P2-01','আঁচলে'),1)]),
 dict(n='calendar',t=T('P2-04a'),flash=False,xf=14,ch=[],cam=(1.0,1.05,0,0,0,30),sub='bottom',ks=[(T('P2-04a','বৃহস্পতিবার'),1),(T('P2-04b','জিজ্ঞেস করলেই'),2),(T('P2-04b','নিজেই খুঁজবে'),4)]),
 dict(n='teaWide',t=T('P2-05'),flash=False,xf=14,ch=['meghla','rashed'],cam=(1.0,1.05,0,0,-10,-20),sub='bottom',ks=[(T('P2-05','জিজ্ঞেস করল'),1)]),
 dict(n='teaTwo',t=T('P2-06'),flash=False,xf=10,ch=['meghla','rashed'],cam=(1.12,1.17,0,250,0,230),sub='bottom',ks=[]),
 dict(n='fourFaces',t=T('P2-08a'),flash=False,xf=14,ch=[],cam=(1.0,1.04,0,0,0,0),sub='top',ks=[(T('P2-08a','শুভ জানে'),1),(T('P2-08a','মা জানে'),2),(T('P2-08a','বাবা জানে'),3),(T('P2-08a','রাশেদও জানে'),4),(T('P2-08a','শুধু মেঘলা'),5)]),
 dict(n='windowAlone',t=T('P2-08b'),flash=False,xf=12,ch=['meghla'],cam=(1.0,1.05,0,0,0,-30),sub='bottom',ks=[]),
 dict(n='fearThink',t=T('P2-09a'),flash=False,xf=14,ch=['meghla'],cam=(1.0,1.06,0,0,0,-30),sub='bottom',ks=[(T('P2-09a','খেলা ছেড়ে'),1)]),
 dict(n='bagNight',t=T('P2-09c'),flash=False,xf=14,ch=['meghla'],cam=(1.0,1.06,0,0,0,-30),sub='bottom',ks=[]),
 dict(n='pillClose',t=T('P2-09c','ভেতরে'),flash=False,xf=12,ch=[],cam=(1.05,1.12,0,0,0,-40),sub='bottom',ks=[(T('P2-09c','প্রেশারের'),1)]),
 dict(n='maCall',t=T('P2-10'),flash=False,xf=14,ch=['meghla'],cam=(1.0,1.045,0,0,10,-30),sub='bottom',ks=[]),
 dict(n='kitchenMa',t=T('P2-12'),flash=False,xf=8,ch=['ma'],cam=(1.0,1.04,0,0,-10,-20),sub='bottom',ks=[]),
 dict(n='nightAwake',t=T('P2-13a'),flash=False,xf=12,ch=['meghla'],cam=(1.0,1.05,0,0,0,-30),sub='bottom',ks=[]),
 dict(n='auntyCall',t=T('P2-14'),flash=False,xf=14,ch=['meghla'],cam=(1.0,1.045,0,0,10,-30),sub='bottom',ks=[(T('P2-15','কুকারে'),1)]),
 dict(n='cliff',t=T('P2-16'),flash=False,xf=14,ch=['meghla'],cam=(1.0,1.05,0,0,0,-30),sub='bottom',ks=[]),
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
    w=wave.open('../../../audio/S01P2/'+L[lid]['file']);n=w.getnframes();x=np.frombuffer(w.readframes(n),dtype=np.int16).astype(float)/32768;sr=w.getframerate()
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
HEADS={'teaser':[('meghla',330,1740,1.95,False),('rashed',790,1740,1.95,True)],'hookRoom':[('meghla',330,1740,1.95,False),('shuvo',790,1740,1.95,True)],
 'teaWide':[('meghla',330,1740,1.95,False),('rashed',790,1740,1.95,True)],
 'teaTwo':[('meghla',330,1740,1.95,False),('rashed',790,1740,1.95,True)],
 'windowAlone':[('meghla',420,1740,1.95,False)],'fearThink':[('meghla',420,1740,2.1,False)],
 'bagNight':[('meghla',420,1740,2.15,False)],'maCall':[('meghla',540,2060,3.3,False)],
 'kitchenMa':[('ma',500,2060,3.3,False)],'nightAwake':[('meghla',560,1740,2.15,False)],
 'auntyCall':[('meghla',540,2060,3.3,False)],'cliff':[('meghla',600,1740,2.1,False)]}
FRONT={'maCall','auntyCall','kitchenMa','fearThink','cliff'}
def state(si,t):
    s=S[si];k=kat(s,t);tk=talker(t)
    if tk not in s['ch']:tk=None
    bl=bool(bool(s['ch']) and tk is None and blink(t,si))
    return (k,tk,bl)
def key(si,st):
    return f"st/{S[si]['n']}__k{st[0]}_{st[1] or 'x'}_{int(st[2])}.png"
if __name__=='__main__':
    N=int(TL['total']*FPS);need={}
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
