# v19 (standard mix: audible in pauses, ~7 dB ducking, voice band carved; v18: 12 dB, v17: 11 dB; v16: same track 13 dB unlevelled; v15: A_lingering_memory, v14/v13: River of Memory): the approved v12 picture unchanged (stream copy) + the new mix with the user's background music (mix_bgm.py).
import subprocess,re
def sh(c): return subprocess.run(c,capture_output=True,text=True)
def meas(f):
    r=sh(['ffmpeg','-hide_banner','-nostats','-i',f,'-af','ebur128=peak=true','-f','null','-']).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS',r)[-1]),float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS',r)[-1])
sh(['ffmpeg','-y','-v','error','-i','mix_sfx_raw.wav','-af','loudnorm=I=-14:TP=-1.5:LRA=9','-ar','48000','-ac','2','mix_ln.wav'])
I,pk=meas('mix_ln.wav');g=-14-I
sh(['ffmpeg','-y','-v','error','-i','mix_ln.wav','-af',f'volume={g:.2f}dB,alimiter=limit=0.84:level=false','mix_bgm.wav'])
print('final',meas('mix_bgm.wav'))
r=sh(['ffmpeg','-y','-v','error','-i','../../../deliverables/S01-P1-v12.mp4','-i','mix_bgm.wav','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','256k','-shortest','../../../deliverables/S01-P1-v19-music.mp4']);print(r.stderr)
print(sh(['ffprobe','-v','error','-show_entries','stream=codec_name,width,height,r_frame_rate,duration','-of','compact','../../../deliverables/S01-P1-v19-music.mp4']).stdout)
