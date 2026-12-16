# v20 (পরীক্ষামূলক): কথকের লেখা শুধু মূল শব্দে (kw.py)। ছবি নতুন করে, অডিও v19-এর মিক্স হুবহু কপি।
# চালান: NARR_MODE=kw python3 spec2.py && NARR_MODE=kw node ov2.js && NARR_MODE=kw python3 render_kw.py
import subprocess,os,multiprocessing as mp
assert os.environ.get('NARR_MODE')=='kw'
import gen2 as gen
from plan import TL,FPS
N=int(TL['total']*FPS)
OUT='../../../deliverables/S01-P1-v20-keywords.mp4';AUD='../../../deliverables/S01-P1-v19-music.mp4'
if __name__=='__main__':
    cmd=['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r','60','-i','-','-i',AUD,'-map','0:v','-map','1:a',
         '-c:v','libx264','-preset','medium','-crf','18','-pix_fmt','yuv420p','-profile:v','high','-movflags','+faststart','-c:a','copy','-shortest',OUT]
    p=subprocess.Popen(cmd,stdin=subprocess.PIPE)
    with mp.Pool(int(os.environ.get('WORKERS','4')),maxtasksperchild=15) as pool:
        for i,b in enumerate(pool.imap(gen.render,range(N),chunksize=20)):
            p.stdin.write(b)
            if i%1200==0: print('frame',i,'/',N,flush=True)
    p.stdin.close();p.wait();print('DONE',p.returncode,flush=True)
