import numpy as np,json,wave
SR=48000;TOT=json.load(open('timeline.json'))['total']
tl=json.load(open('timeline.json'))
N=int(TOT*SR);t=np.arange(N)/SR
rng=np.random.default_rng(7)
def note(f,dur,h=7,att=2.5,rel=3.0,det=0.0025):
    n=int(dur*SR);tt=np.arange(n)/SR;y=np.zeros(n)
    for k in range(1,h+1):
        a=1/k**1.6
        for d in(-det,det):
            y+=a*np.sin(2*np.pi*f*k*(1+d)*tt+rng.uniform(0,6.28))
    e=np.minimum(1,tt/att)*np.minimum(1,(dur-tt)/rel);e=np.clip(e,0,1)**1.5
    return y*e
# slow Bb-F centred progression (not copied from the reference: own voicing)
Bb,D,F,G,Eb,C,A=233.08,293.66,349.23,196.0,311.13,261.63,220.0
chords=[(Bb/2,D,F),(G/2,Bb,D),(Eb/2,G,Bb),(F/2,A,C)]
mus=np.zeros(N);CH=8.0;i=0;pos=0.0
while pos<TOT:
    c=chords[i%4];dur=CH+3.0;s=int(pos*SR)
    for f in c:
        y=note(f,dur);e=min(len(y),N-s);mus[s:s+e]+=y[:e]*(0.6 if f==c[0] else 0.5)
    pos+=CH;i+=1
# constant drone on Bb1 (58.3 Hz) with soft tremolo
dr=sum(np.sin(2*np.pi*58.27*k*t)/k**1.3 for k in range(1,7))*(0.7+0.3*np.sin(2*np.pi*0.11*t))
mus+=0.9*dr
# sparse soft bell notes (pentatonic on Bb), very quiet
pent=[Bb*2,D*2,F*2,G*2,C*2]
tb=14.0
while tb<TOT-8:
    f=pent[rng.integers(len(pent))];n=int(3.5*SR);tt=np.arange(n)/SR
    y=(np.sin(2*np.pi*f*tt)+0.3*np.sin(2*np.pi*f*2*tt)+0.1*np.sin(2*np.pi*f*3.01*tt))*np.exp(-tt*1.3)*np.minimum(1,tt/0.01)
    s=int(tb*SR);e=min(n,N-s);mus[s:s+e]+=0.22*y[:e];tb+=rng.uniform(6,10)
# gentle lowpass (~2.4k) one-pole twice
def lp(x,fc):
    a=np.exp(-2*np.pi*fc/SR);y=np.empty_like(x);p=0.0
    for i in range(len(x)):
        p=(1-a)*x[i]+a*p;y[i]=p
    return y
from scipy.signal import butter,sosfilt
mus=sosfilt(butter(2,2400,'low',fs=SR,output='sos'),mus)
mus=sosfilt(butter(2,35,'high',fs=SR,output='sos'),mus)
# section gain
def ramp(x,pts):return np.interp(x,[p[0] for p in pts],[p[1] for p in pts])
VE=tl['voice_end'];g=ramp(t,[(0,0),(5,1),(VE-0.5,1),(VE+1.5,0.5),(TOT-1,0.5),(TOT,0)])
# duck 3.5 dB under voice
vo=np.zeros(N)
for l in tl['lines']:vo[int(l['start']*SR):int((l['start']+l['dur'])*SR) if 'dur' in l else int(l['end']*SR)]=1
k=int(0.25*SR);vo=np.convolve(vo,np.ones(k)/k,'same')
duck=10**(-3.5*vo/20)
out=mus*g*duck
open('music_raw.f','wb').write(out.astype('float32').tobytes())
import subprocess
subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','music_raw.f','music_bed.wav'])
