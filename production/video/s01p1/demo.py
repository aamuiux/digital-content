import json,subprocess,numpy as np,multiprocessing as mp
from PIL import Image
import gen
from gen import *
T0,T1=24.13,47.78
CAMS={'meghlaPhone':(1.25,1.3,0,-62,0,-85),'babaPhone':(1.25,1.3,0,-62,0,-85),'meghlaThink':(1.25,1.3,30,90,30,70)}
for s in S:
    if s['n'] in CAMS:s['cam']=CAMS[s['n']]
IT=json.load(open('demo/items.json'));OV=json.load(open('demo/ovmap.json'))
_o={}
def ov(p):
    if p not in _o:_o[p]=np.asarray(Image.open(p).convert('RGBA')).astype(np.float32)
    return _o[p]
def comp(img,a):
    al=a[:,:,3:4]/255.0;return img*(1-al)+a[:,:,:3]*al
def render_demo(f):
    t=T0+f/60.0;si=shot_at(t);s=S[si]
    img=shot_frame(si,t)
    if si>0 and s['xf']>0:
        d=s['xf']/FPS
        if t<s['t']+d:
            a=ease((t-s['t'])/d);img=shot_frame(si-1,t)*(1-a)+img*a
    # tag pill during phone shots
    if s['n'] in('meghlaPhone','babaPhone') and t<s['t']+3.0:
        img=comp(img,ov('demo/chip_tag.png'));img=comp(img,ov('demo/chip_m.png' if s['n']=='meghlaPhone' else 'demo/chip_bb.png'))
    for it in IT:
        if it['start']-0.05<=t<it['end']+0.15:
            k=sum(1 for x in it['times'] if x<=t)
            fr=0.18;nt=[x for x in it['times'] if x<=t]
            files=OV[it['id']]
            cur=comp(img,ov(files[k]))
            if 0<k<=len(it['times']):
                a=min(1,(t-it['times'][k-1])/fr);prev=comp(img,ov(files[k-1]));cur=prev*(1-a)+cur*a
            img=cur;break
    return np.clip(img,0,255).astype(np.uint8).tobytes()
if __name__=='__main__':
    N=int((T1-T0)*60)
    cmd=['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r','60','-i','-','-ss',str(T0),'-t',str(T1-T0),'-i','mix_sfx.wav','-c:v','libx264','-preset','medium','-crf','19','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-shortest','demo_new_style.mp4']
    import sys
    if len(sys.argv)>1:
        ts=[float(x) for x in sys.argv[1:]]
        ims=[Image.frombytes('RGB',(1080,1920),render_demo(int((t-T0)*60))).resize((405,720)) for t in ts]
        sh=Image.new('RGB',(405*len(ims),720));[sh.paste(im,(405*i,0)) for i,im in enumerate(ims)];sh.save('demo_test.png');sys.exit()
    p=subprocess.Popen(cmd,stdin=subprocess.PIPE)
    with mp.Pool(3) as pool:
        for b in pool.imap(render_demo,range(N),chunksize=20):p.stdin.write(b)
    p.stdin.close();p.wait();print('DONE')
