import sys,json,subprocess,numpy as np
from PIL import Image
import spec2  # applies new cams to plan.S
import gen
from gen import shot_frame,ease,W,H
from plan import S,TL,FPS,shot_at
M=json.load(open('ov/map.json'));SP=json.load(open('ov/spec.json'));IT=SP['items']
_o={}
def ov(p):
    if p not in _o:
        a=np.asarray(Image.open(p).convert('RGBA'));ys,xs=np.nonzero(a[:,:,3])
        if len(ys)==0:_o[p]=None
        else:
            y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
            _o[p]=(y0,y1,x0,x1,a[y0:y1,x0:x1].astype(np.float32))
    return _o[p]
def comp(img,o):
    if o is None:return img
    y0,y1,x0,x1,a=o;out=img.copy();al=a[:,:,3:4]/255.0
    out[y0:y1,x0:x1]=img[y0:y1,x0:x1]*(1-al)+a[:,:,:3]*al;return out

from PIL import ImageDraw
import math
def smell(img,t,s):
    # animated scent dots drifting from Shuvo's shirt to Meghla's nose (orig coords -> screen via spec2.proj)
    fade=min(1,max(0,(t-s['t'])/0.8))*min(1,max(0,(s['te']-t)/0.6))
    if fade<=0:return img
    N=16;pts=[]
    for i in range(N):
        u=(i/N+t*0.22)%1.0
        x=735-355*u+10*math.sin(u*7+t*2.6+i);y=1235-275*u-90*math.sin(math.pi*u)+12*math.sin(u*9+t*3.2+i)
        sx,sy=spec2.proj(t,x,y);a=(math.sin(math.pi*u)**0.8)*0.9*fade;r=(5+8*math.sin(math.pi*u))*1.12
        pts.append((sx,sy,r,a))
    x0=int(min(p[0] for p in pts)-30);x1=int(max(p[0] for p in pts)+30);y0=int(min(p[1] for p in pts)-40);y1=int(max(p[1] for p in pts)+40)
    x0=max(0,x0);y0=max(0,y0);x1=min(W,x1);y1=min(H,y1)
    k=3;lay=Image.new('RGBA',((x1-x0)*k,(y1-y0)*k),(0,0,0,0));d=ImageDraw.Draw(lay)
    for sx,sy,r,a in pts:
        cx=(sx-x0)*k;cy=(sy-y0)*k;d.ellipse((cx-r*k,cy-r*k,cx+r*k,cy+r*k),fill=(255,226,150,int(255*a)))
    lay=lay.resize((x1-x0,y1-y0),Image.LANCZOS);a=np.asarray(lay).astype(np.float32)
    out=img.copy();al=a[:,:,3:4]/255.0;out[y0:y1,x0:x1]=img[y0:y1,x0:x1]*(1-al)+a[:,:,:3]*al;return out

from plan import T
LAUGH=(T('P1-09','বাবার হাসি')-0.3,105.8)
_inset=None
def laugh(img,t):
    global _inset
    if not(LAUGH[0]<=t<LAUGH[1]):return img
    if _inset is None:_inset=Image.open('ov/inset.png').convert('RGBA')
    fade=min(1,(t-LAUGH[0])/0.3)*min(1,(LAUGH[1]-t)/0.4)
    sc=0.78*(1+0.07*math.sin(2*math.pi*2.4*t));rot=4*math.sin(2*math.pi*1.2*t)
    im=_inset.resize((int(_inset.width*sc),int(_inset.height*sc)),Image.LANCZOS).rotate(rot,expand=True,resample=Image.BICUBIC)
    a=np.asarray(im).astype(np.float32);h,w=a.shape[:2];cx,cy=185,1290;x0=int(cx-w/2);y0=int(cy-h/2)
    al=a[:,:,3:4]/255.0*fade;out=img.copy();out[y0:y0+h,x0:x0+w]=img[y0:y0+h,x0:x0+w]*(1-al)+a[:,:,:3]*al;return out
def render(f):
    t=f/FPS;si=shot_at(t);s=S[si]
    img=shot_frame(si,t)
    if si>0 and s['xf']>0:
        d=s['xf']/FPS
        if t<s['t']+d:
            a=ease((t-s['t'])/d);img=shot_frame(si-1,t)*(1-a)+img*a
            if s['flash'] or S[si-1]['flash']:
                g=np.sin(np.pi*a)*0.55;img=img*(1-g)+np.array([255,241,196],dtype=np.float32)*g
    if s['n']=='dalSmell':img=smell(img,t,s)
    if s['n']=='nightCall':img=laugh(img,t)
    if s['n']!='card':
        for c in M['chips']:
            if c['start']<=t<c['end']:img=comp(img,ov(c['file']))
        for it in IT:
            if it['start']<=t<it['end']:
                k=sum(1 for x in it['times'] if x<=t);files=M['map'][it['id']]
                cur=comp(img,ov(files[k]))
                if k>0:
                    a=min(1,(t-it['times'][k-1])/0.18);cur=comp(img,ov(files[k-1]))*(1-a)+cur*a
                img=cur;break
    tot=TL['total']
    if t<0.25:img=img*(t/0.25)
    if t>tot-0.5:img=img*max(0,(tot-t)/0.5)
    return np.clip(img,0,255).astype(np.uint8).tobytes()
if __name__=='__main__':
    if sys.argv[1]=='test':
        ts=[float(x) for x in sys.argv[2:]]
        ims=[Image.frombytes('RGB',(W,H),render(int(t*FPS))).resize((324,576)) for t in ts]
        sh=Image.new('RGB',(324*min(len(ims),7),576*((len(ims)+6)//7)))
        for i,im in enumerate(ims):sh.paste(im,((i%7)*324,(i//7)*576))
        sh.save('test2.png')
