import json,subprocess,re,os
from plan import S,T,TL,L
TOT=TL['total']
def sh(c): return subprocess.run(c,capture_output=True,text=True)
def meas(f):
    r=sh(['ffmpeg','-hide_banner','-nostats','-i',f,'-af','ebur128=peak=true','-f','null','-']).stderr
    I=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',r)[-1]);pk=float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS',r)[-1]);return I,pk
os.makedirs('sfxp',exist_ok=True)
def prep(name,src,mode,target,trim=None,fade=0.02):
    out=f'sfxp/{name}.wav';af=[]
    if trim: af.append(f'atrim=0:{trim}')
    af.append('aformat=sample_rates=48000:channel_layouts=mono')
    sh(['ffmpeg','-y','-v','error','-i',src,'-af',','.join(af),out])
    I,pk=meas(out)
    g=(target-pk) if mode=='peak' else (target-I)
    d=float(sh(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',out]).stdout)
    af2=f'volume={g:.2f}dB,afade=t=in:d={fade},afade=t=out:st={max(0,d-0.08):.3f}:d=0.08'
    out2=f'sfxp/{name}_n.wav'
    sh(['ffmpeg','-y','-v','error','-i',out,'-af',af2,out2])
    return out2,d,g
SPOT={'knight_tap':('sfx/knight_tap.mp3',-17,None),'whoosh':('sfx/whoosh.mp3',-19,None),'chess_clack':('sfx/chess_clack_v2.mp3',-18,None),'phone_ring':('sfx/phone_ring.mp3',-20,None),
 'call_end':('sfx/call_end.mp3',-20,None),'pen':('sfx/pen.mp3',-18,1.2),'door_shoes':('sfx/door_shoes_v2.mp3',-18,None),
 'sniff':('sfx/sniff.mp3',-18,1.0),'pop':('sfx/pop.mp3',-20,0.5),'heartbeat':('sfx/heartbeat.mp3',-18,None),'sting':('sfx/sting_v2.mp3',-20,None),'thud':('sfx/thud.mp3',-18,None),
 'cooker':('sfx/cooker.mp3',-20,None)}
P={k:prep(k,v[0],'peak',v[1],v[2]) for k,v in SPOT.items()}
AMB={'amb_day':'sfx/amb_day_v2.mp3','amb_night':'sfx/amb_night_v2.mp3','amb_kitchen':'sfx/amb_kitchen_v2.mp3'}
AP={}
for k,f in AMB.items():
    o=f'sfxp/{k}.wav';sh(['ffmpeg','-y','-v','error','-i',f,'-ar','48000','-ac','1',o]);I,pk=meas(o);AP[k]=(o,-47-I);print(k,'gain',round(-47-I,1))
def shot(n,i=0): return [s for s in S if s['n']==n][i]
ev=[]
ev.append(('knight_tap',T('P2-01','ঘোড়াটা')))
for s in S:
    if S.index(s)>0 and s['flash']!=S[S.index(s)-1]['flash']: ev.append(('whoosh',max(0,s['t']-0.25)))
ev.append(('pop',shot('hookRoom')['t']+0.2))
ev.append(('phone_ring',shot('maCall')['t']+0.15))
ev.append(('call_end',L['P2-11']['end']+0.08))
for tt,k in shot('calendar')['ks']: ev.append(('pen',tt))
ev.append(('door_shoes',T('P2-05','নিচে নামতেই')))
for tt,k in shot('fourFaces')['ks']: ev.append(('pop',tt))
ev.append(('chess_clack',T('P2-09a','খেলা ছেড়ে')))
ev.append(('heartbeat',shot('bagNight')['t']+0.3))
ev.append(('phone_ring',shot('auntyCall')['t']+0.15))
ev.append(('cooker',T('P2-15','কুকারে সিটি')))
ev.append(('call_end',L['P2-15']['end']+0.08))
ev.append(('sting',shot('cliff')['t']+0.2));ev.append(('thud',shot('card')['t']+0.05))
amb=[('amb_day',0,shot('bagNight')['t']),
 ('amb_night',shot('bagNight')['t'],shot('maCall')['t']),
 ('amb_day',shot('maCall')['t'],shot('kitchenMa')['t']-0.3),
 ('amb_kitchen',shot('kitchenMa')['t']-0.3,shot('kitchenMa')['te']+0.2),
 ('amb_night',shot('nightAwake')['t'],shot('nightAwake')['te']+0.2),
 ('amb_day',shot('auntyCall')['t'],TL['card_start']+1.0)]
json.dump(dict(events=sorted(ev,key=lambda x:x[1]),amb=amb),open('sfx_events.json','w'),indent=1)
ins=[];fc=[];lab=[];n=0
for l in TL['lines']:
    ins+=['-i','../../../audio/S01P2/'+l['file']];ms=int(l['start']*1000)
    fc.append(f'[{n}:a]adelay={ms}|{ms}[v{n}]');lab.append(f'[v{n}]');n+=1
for name,t in sorted(ev,key=lambda x:x[1]):
    ins+=['-i',P[name][0]];ms=int(t*1000);fc.append(f'[{n}:a]adelay={ms}|{ms}[e{n}]');lab.append(f'[e{n}]');n+=1
for name,a,b in amb:
    o,g=AP[name];dur=b-a;ins+=['-stream_loop','-1','-i',o];ms=int(a*1000)
    fc.append(f'[{n}:a]atrim=0:{dur:.3f},asetpts=PTS-STARTPTS,volume={g:.2f}dB,afade=t=in:d=1.2,afade=t=out:st={max(0,dur-1.2):.3f}:d=1.2,adelay={ms}|{ms}[a{n}]');lab.append(f'[a{n}]');n+=1
Im,pkm=meas('music_bed.wav');ins+=['-i','music_bed.wav'];fc.append(f'[{n}:a]volume={-40-Im:.2f}dB[mu]');lab.append('[mu]');print('music gain',round(-40-Im,1),'from',Im);n+=1
fc.append(''.join(lab)+f'amix=inputs={len(lab)}:normalize=0:dropout_transition=0,aformat=channel_layouts=mono,apad=whole_dur={TOT},atrim=0:{TOT},afade=t=in:d=0.3,afade=t=out:st={TOT-0.6}:d=0.6[m]')
cmd=['ffmpeg','-y','-v','error']+ins+['-filter_complex',';'.join(fc),'-map','[m]','-ar','48000','mix_sfx_raw.wav']
r=sh(cmd);print(r.stderr[:600] or 'mixed');print(len(lab),'inputs')
I,pk=meas('mix_sfx_raw.wav');print('raw',I,pk)
g=-14-I
if pk+g>-1.5: g=-1.5-pk
sh(['ffmpeg','-y','-v','error','-i','mix_sfx_raw.wav','-af',f'volume={g:.2f}dB,alimiter=limit=0.84:level=false','-ac','2','mix_sfx.wav']);print('gain',round(g,2),meas('mix_sfx.wav'))
