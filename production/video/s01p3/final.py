import subprocess,re
def sh(c): return subprocess.run(c,capture_output=True,text=True)
def meas(f):
    r=sh(['ffmpeg','-hide_banner','-nostats','-i',f,'-af','ebur128=peak=true','-f','null','-']).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS',r)[-1]),float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS',r)[-1])
sh(['ffmpeg','-y','-v','error','-i','mix_sfx_raw.wav','-af','loudnorm=I=-14:TP=-1.5:LRA=9','-ar','48000','-ac','2','mix_ln.wav'])
I,pk=meas('mix_ln.wav');g=-14-I
sh(['ffmpeg','-y','-v','error','-i','mix_ln.wav','-af',f'volume={g:.2f}dB,alimiter=limit=0.84:level=false','mix_sfx.wav'])
print('final',meas('mix_sfx.wav'))
r=sh(['ffmpeg','-y','-v','error','-i','out_s01p3.mp4','-i','mix_sfx.wav','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','192k','-shortest','out_s01p3_sfx.mp4']);print(r.stderr)
print(sh(['ffprobe','-v','error','-show_entries','stream=codec_name,duration','-of','compact','out_s01p3_sfx.mp4']).stdout)
