import subprocess,sys,multiprocessing as mp
import gen2 as gen
from plan import TL,FPS
N=int(min(TL['total'],float(__import__('os').environ.get('LIMIT','1e9')))*FPS)
def work(f): return gen.render(f)
if __name__=='__main__':
    cmd=['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r','60','-i','-','-i',__import__('os').environ.get('AUDIO','mix_sfx.wav'),'-af','volume=1.3dB','-c:v','libx264','-preset','medium','-crf','18','-pix_fmt','yuv420p','-profile:v','high','-movflags','+faststart','-c:a','aac','-b:a','192k','-shortest',__import__('os').environ.get('OUT','out_s01p3.mp4')]
    p=subprocess.Popen(cmd,stdin=subprocess.PIPE)
    with mp.Pool(int(__import__('os').environ.get('WORKERS','2')),maxtasksperchild=15) as pool:  # 8GB Mac-এ মেমরি ফুরোয়, তাই কর্মী রিস্টার্ট
        for i,b in enumerate(pool.imap(work,range(N),chunksize=20)):
            p.stdin.write(b)
            if i%600==0: print('frame',i,'/',N,flush=True)
    p.stdin.close();p.wait();print('DONE',p.returncode,flush=True)
