# Standard (2026-12-16, decision #113): music audible in the pauses (~14 dB under the voice), ~7 dB ducking while anyone speaks
# (~21 dB under the voice), voice band carved out of the music (-2 dB @600 Hz, -6 dB @2 kHz). BELOW is set before the EQ.
# Same mix as mix.py, but the background music is the user's own track (audio/music/River_of_Memory.mp3),
# low under the voices, EQ-carved for speech clarity and ducked while anyone speaks. Usage: python3 mix_bgm.py [music_db_below_voice]
import json,subprocess,re,os,sys
BELOW=float(sys.argv[1]) if len(sys.argv)>1 else 9.0
MUSIC=sys.argv[2] if len(sys.argv)>2 else '../../../audio/music/Faded_Memories.mp3'
# tracks shorter than the episode: one seamless jump back at a spot where the music repeats itself
# (found by spectral similarity; A_lingering_memory: 32.85 s sounds like 4.50 s, a 28.35 s phrase)
SEAM={'A_lingering_memory.mp3':(32.85,4.50)}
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
# spot sfx: (file,peak target dBFS,trim)
SPOT={'knight_tap':('sfx/knight_tap.mp3',-17,None),'whoosh':('sfx/whoosh.mp3',-19,None),'chess_clack':('sfx/chess_clack_v2.mp3',-18,None),'phone_ring':('sfx/phone_ring.mp3',-20,None),
 'call_end':('sfx/call_end.mp3',-20,None),'pen':('sfx/pen.mp3',-18,1.2),'door_shoes':('sfx/door_shoes_v2.mp3',-18,None),'laugh':('sfx/laugh.mp3',-22,3.6),
 'sniff':('sfx/sniff.mp3',-18,1.0),'pop':('sfx/pop.mp3',-20,0.5),'heartbeat':('sfx/heartbeat.mp3',-18,None),'sting':('sfx/sting_v2.mp3',-20,None),'thud':('sfx/thud.mp3',-18,None)}
P={k:prep(k,v[0],'peak',v[1],v[2]) for k,v in SPOT.items()}
AMB={'amb_day':'sfx/amb_day_v2.mp3','amb_night':'sfx/amb_night_v2.mp3','amb_kitchen':'sfx/amb_kitchen_v2.mp3'}
AP={}
for k,f in AMB.items():
    o=f'sfxp/{k}.wav';sh(['ffmpeg','-y','-v','error','-i',f,'-ar','48000','-ac','1',o]);I,pk=meas(o);AP[k]=(o,-47-I);print(k,'gain',round(-47-I,1))
sh_={s['n']:s for s in S}
def shot(n,i=0): return [s for s in S if s['n']==n][i]
ev=[]  # (name,time)
ev.append(('knight_tap',0.55));ev.append(('pop',T('P1-01','দাঁতের')))
for s in S:
    if S.index(s)>0 and s['flash']!=S[S.index(s)-1]['flash']: ev.append(('whoosh',max(0,s['t']-0.25)))
ev.append(('chess_clack',shot('flashTable')['t']+0.8))
ev.append(('knight_tap',shot('knightBite')['t']+0.3));ev.append(('pop',T('P1-02','এই ঘোড়াটার')))
ev.append(('phone_ring',shot('meghlaPhone')['t']+0.15))
ev.append(('call_end',L['P1-04']['end']+0.08));ev.append(('call_end',L['P1-11']['end']+0.08))
for tt,k in shot('calendar')['ks']: ev.append(('pen',tt))
ev.append(('door_shoes',shot('hallShuvo')['t']+0.1))
ev.append(('laugh',T('P1-09','বাবার হাসি')+0.1))
ev.append(('sniff',T('P1-12b','একটা চেনা')));ev.append(('heartbeat',shot('fist')['t']+0.3))
for tt,k in shot('montage')['ks']: ev.append(('pop',tt))
ev.append(('sting',shot('duel')['t']+0.2));ev.append(('thud',shot('card')['t']+0.05))
# ambience segments: (name,start,end)
amb=[('amb_day',0,shot('knightBite')['te']+0.0),('amb_day',shot('meghlaPhone')['t'],shot('calendar')['t']),
 ('amb_night',shot('calendar')['t'],shot('kitchenMa')['t']),('amb_kitchen',shot('kitchenMa')['t']-0.3,shot('tvOff')['t']+0.2),
 ('amb_night',shot('tvOff')['t'],shot('flashCouple')['t']),('amb_day',shot('flashCouple')['t'],shot('duel')['t']),('amb_night',shot('duel')['t'],shot('card')['t']+1.0)]
json.dump(dict(events=sorted(ev,key=lambda x:x[1]),amb=amb),open('sfx_events.json','w'),indent=1)
# build ffmpeg
ins=[];fc=[];lab=[];n=0
for l in TL['lines']:
    ins+=['-i','../../../audio/S01P1/'+l['file']];ms=int(l['start']*1000)
    fc.append(f'[{n}:a]adelay={ms}|{ms}[v{n}]');lab.append(f'[v{n}]');n+=1
vn=n
for name,t in sorted(ev,key=lambda x:x[1]):
    ins+=['-i',P[name][0]];ms=int(t*1000);fc.append(f'[{n}:a]adelay={ms}|{ms}[e{n}]');lab.append(f'[e{n}]');n+=1
for name,a,b in amb:
    o,g=AP[name];dur=b-a;ins+=['-stream_loop','-1','-i',o];ms=int(a*1000)
    fc.append(f'[{n}:a]atrim=0:{dur:.3f},asetpts=PTS-STARTPTS,volume={g:.2f}dB,afade=t=in:d=1.2,afade=t=out:st={max(0,dur-1.2):.3f}:d=1.2,adelay={ms}|{ms}[a{n}]');lab.append(f'[a{n}]');n+=1
# voice reference level: loudness of the voice-only bus
vl=lab[:vn]
sh(['ffmpeg','-y','-v','error']+ins[:2*vn]+['-filter_complex',';'.join(fc[:vn])+';'+''.join(vl)+f'amix=inputs={vn}:normalize=0,aformat=channel_layouts=mono[o]','-map','[o]','-ar','48000','vox_only.wav'])
Iv,_=meas('vox_only.wav')
sm=SEAM.get(os.path.basename(MUSIC))
if sm:
    a,b=sm
    sh(['ffmpeg','-y','-v','error','-i',MUSIC,'-i',MUSIC,'-filter_complex',f'[0:a]atrim=0:{a+0.5},asetpts=PTS-STARTPTS[x];[1:a]atrim={b-0.5},asetpts=PTS-STARTPTS[y];[x][y]acrossfade=d=1.0:c1=qsin:c2=qsin,atrim=0:{TOT},aformat=sample_rates=48000:channel_layouts=mono[o]','-map','[o]','music_user.wav'])
else:
    sh(['ffmpeg','-y','-v','error','-i',MUSIC,'-af',f'atrim=0:{TOT},aformat=sample_rates=48000:channel_layouts=mono','music_user.wav'])
# gentle leveller: lifts the soft passages (Faded Memories is ~12 dB quieter in its intro/outro than in the middle) so the bed stays audible
LEVEL='acompressor=threshold=0.03:ratio=3:attack=300:release=2500:knee=4:makeup=1'
sh(['ffmpeg','-y','-v','error','-i','music_user.wav','-af',LEVEL,'music_lev.wav']);os.replace('music_lev.wav','music_user.wav')
Im,pkm=meas('music_user.wav')
# music bed is continuous, so its loudness reads higher than the gappy voice bus: target its level BELOW dB under the voice bus
gm=(Iv-BELOW)-Im
ins+=['-i','music_user.wav']
fc.append(f'[{n}:a]highpass=f=70,equalizer=f=600:width_type=o:width=1.2:g=-2,equalizer=f=2000:width_type=o:width=2:g=-6,volume={gm:.2f}dB,afade=t=in:d=2.0,afade=t=out:st={TOT-3.5:.3f}:d=3.5[mu0]');n+=1
# split voices into the mix and into the sidechain key
fc.append(''.join(vl)+f'amix=inputs={vn}:normalize=0,asplit=2[vx][key]')
fc.append('[mu0][key]sidechaincompress=threshold=0.03:ratio=2.5:attack=50:release=700:makeup=1[mu]')
lab=['[vx]']+lab[vn:]+['[mu]']
fc.append(''.join(lab)+f'amix=inputs={len(lab)}:normalize=0:dropout_transition=0,aformat=channel_layouts=mono,apad=whole_dur={TOT},atrim=0:{TOT},afade=t=in:d=0.3,afade=t=out:st={TOT-0.6}:d=0.6[m]')
print('voice bus',Iv,'music raw',Im,'music gain',round(gm,1))
cmd=['ffmpeg','-y','-v','error']+ins+['-filter_complex',';'.join(fc),'-map','[m]','-ar','48000','mix_sfx_raw.wav']
r=sh(cmd);print(r.stderr[:600] or 'mixed');print(len(lab),'inputs')
I,pk=meas('mix_sfx_raw.wav');print('raw',I,pk)
g=-14-I
# limit so peak <= -1.5
if pk+g>-1.5: g=-1.5-pk
sh(['ffmpeg','-y','-v','error','-i','mix_sfx_raw.wav','-af',f'volume={g:.2f}dB,alimiter=limit=0.84:level=false','-ac','2','mix_sfx.wav']);print('gain',round(g,2),meas('mix_sfx.wav'))
