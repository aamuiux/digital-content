import sys,json,subprocess,numpy as np
from PIL import Image
from collections import OrderedDict
from plan import *
SUBS=json.load(open('subs.json'))
W,H=1080,1920
BOT,TOP=1470,400
_cache=OrderedDict();_scache={}
def load(p):
    if p in _cache:_cache.move_to_end(p);return _cache[p]
    im=Image.open(p).convert('RGB');_cache[p]=im
    if len(_cache)>10:_cache.popitem(last=False)
    return im
def sload(p):
    if p not in _scache:_scache[p]=np.asarray(Image.open(p).convert('RGBA')).astype(np.float32)
    return _scache[p]
def ease(u):u=min(max(u,0),1);return u*u*(3-2*u)
def shot_frame(si,t):
    s=S[si];st=state(si,t);im=load(key(si,st))
    z0,z1,x0,y0,x1,y1=s['cam'];u=ease((t-s['t'])/max(0.01,s['te']-s['t']))
    z=z0+(z1-z0)*u;px=x0+(x1-x0)*u;py=y0+(y1-y0)*u
    iw,ih=im.size;sc=iw/W
    w=iw/z;h=ih/z;cx=iw/2+px*sc;cy=ih/2+py*sc
    l=min(max(cx-w/2,0),iw-w);tp=min(max(cy-h/2,0),ih-h)
    return np.asarray(im.resize((W,H),Image.BICUBIC,box=(l,tp,l+w,tp+h))).astype(np.float32)
def render(f):
    t=f/FPS;si=shot_at(t);s=S[si]
    img=shot_frame(si,t)
    if si>0 and s['xf']>0:
        d=s['xf']/FPS
        if t<s['t']+d:
            a=ease((t-s['t'])/d);prev=shot_frame(si-1,t)
            img=prev*(1-a)+img*a
            if s['flash'] or S[si-1]['flash']:
                g=np.sin(np.pi*a)*0.55;img=img*(1-g)+np.array([255,241,196],dtype=np.float32)*g
    # subtitles
    pos=s['sub'];
    if si>0 and s['xf']>0 and t<s['t']+s['xf']/FPS and S[si-1]['sub'] and not pos:pos=S[si-1]['sub']
    if pos:
        for sb in SUBS:
            if sb['start']<=t<sb['end']:
                a=sload(sb['file']);h,w=a.shape[:2];x=(W-w)//2;cy=BOT if pos=='bottom' else TOP;y=int(cy-h/2)
                al=a[:,:,3:4]/255.0;reg=img[y:y+h,x:x+w];img[y:y+h,x:x+w]=reg*(1-al)+a[:,:,:3]*al;break
    # global fade in at start / out at end
    tot=TL['total']
    if t<0.25: img=img*(t/0.25)
    if t>tot-0.5: img=img*max(0,(tot-t)/0.5)
    return np.clip(img,0,255).astype(np.uint8).tobytes()
if __name__=='__main__':
    if sys.argv[1]=='test':
        ts=[float(x) for x in sys.argv[2:]]
        ims=[Image.frombytes('RGB',(W,H),render(int(t*FPS))).resize((360,640)) for t in ts]
        sh=Image.new('RGB',(360*len(ims),640));[sh.paste(im,(i*360,0)) for i,im in enumerate(ims)];sh.save('test.png')
