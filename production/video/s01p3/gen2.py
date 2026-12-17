import os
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
LAUGH=(T('P3-08','হাসছেন'),T('P3-08','হাসছেন')+2.6)
_inset=None
def laugh(img,t):
    global _inset
    if not(LAUGH[0]<=t<LAUGH[1]):return img
    if _inset is None:_inset=Image.open('ov/inset.png').convert('RGBA')
    fade=min(1,(t-LAUGH[0])/0.3)*min(1,(LAUGH[1]-t)/0.4)
    sc=0.78*(1+0.07*math.sin(2*math.pi*2.4*t));rot=4*math.sin(2*math.pi*1.2*t)
    im=_inset.resize((int(_inset.width*sc),int(_inset.height*sc)),Image.LANCZOS).rotate(rot,expand=True,resample=Image.BICUBIC)
    a=np.asarray(im).astype(np.float32);h,w=a.shape[:2];cx,cy=320,720;x0=int(cx-w/2);y0=int(cy-h/2)
    al=a[:,:,3:4]/255.0*fade;out=img.copy();out[y0:y0+h,x0:x0+w]=img[y0:y0+h,x0:x0+w]*(1-al)+a[:,:,:3]*al;return out
# ---- মাথার মসৃণ নড়া: মাথা আলাদা স্তর, প্রতি ফ্রেমে ধারাবাহিক কোণে ঘোরে (ধাপ নেই) ----
from plan import HEADS, talker, state, key
from collections import OrderedDict
from scipy import ndimage as _ndi
_HC=OrderedDict()
def _headinfo(base):
    # A = মাথা বাদ দেওয়া ছবি, মাথার স্তর = B আর A-র পার্থক্যের জায়গা (শুধু মাথা)
    if base in _HC:
        _HC.move_to_end(base); return _HC[base]
    A=np.asarray(Image.open(base.replace('.png','__A.png')).convert('RGB'))
    B=np.asarray(Image.open(base.replace('.png','__B.png')).convert('RGB'))
    d=np.abs(B.astype(np.int16)-A.astype(np.int16)).sum(axis=2)>6
    d=_ndi.binary_dilation(d,iterations=2)
    fm=None
    cp=base.replace('.png','__C.png')
    if os.path.exists(cp):
        Cc=np.asarray(Image.open(cp).convert('RGB')).astype(np.int16)
        fm=((Cc[:,:,0]-Cc[:,:,1])>60)&((Cc[:,:,2]-Cc[:,:,1])>60)
        fm=_ndi.binary_dilation(fm,iterations=3)
        d=d&~fm  # ফোনের পিক্সেল মাথার ঘোরা স্তরে যাবে না (কালো কিনারা কাঁপত)
    rgba=np.dstack([B,(d*255).astype(np.uint8)])
    _HC[base]=(A,B,rgba,fm)
    if len(_HC)>8: _HC.popitem(last=False)
    return _HC[base]
def _talk_env(name,t):
    # কথক হলে ১, আশেপাশের ০.১৫ সেকেন্ড মিলিয়ে মসৃণ (হঠাৎ লাফ নেই)
    v=0.0
    for dt in (-0.15,-0.05,0.05,0.15): v+= 1.0 if talker(t+dt)==name else 0.0
    return v/4.0
def _head_angle(name,t):
    a=0.9+0.9*_talk_env(name,t)
    return a*math.sin(2*math.pi*t/3.0+{'meghla':0.0,'shuvo':1.7,'rashed':2.2,'ma':4.4}.get(name,0.0))
NECKY={'girl':345}           # চরিত্রের নিজের মাপে ঘাড়ের রেখা (বড়দের ১৮৬), পর্ব ১-এর মতো
KSC={}
def _compose(si,t,st):
    s=S[si]; base=key(si,st)
    A,B,rgba,fm=_headinfo(base)
    heads=HEADS.get(s['n'])
    if not heads: return B.astype(np.float32)
    out=A.astype(np.float32)
    k=KSC.get(s['n'],1.2)
    for name,x,feet,sc,flip in heads:
        ang=_head_angle(name,t)
        ny=NECKY.get(name,186)
        px=(x+sc if flip else x-sc)*k; py=(feet-(506-ny)*sc)*k
        hw=int(130*sc*k); up=int(200*sc*k); dn=int(40*sc*k)
        x0=int(round(px-hw)); y0=int(round(py-up)); x1=int(round(px+hw)); y1=int(round(py+dn))
        x0=max(0,x0); y0=max(0,y0); x1=min(out.shape[1],x1); y1=min(out.shape[0],y1)
        crop=Image.fromarray(rgba[y0:y1,x0:x1],'RGBA')
        r=crop.rotate(-ang,center=(px-x0,py-y0),resample=Image.BICUBIC)
        ra=np.asarray(r).astype(np.float32); al=ra[:,:,3:4]/255.0
        # ঘাড়-কাঁধের জোড় মসৃণ (২০২৬-১২-১৫): ঘাড়ের রেখার ওপরে R উচ্চতায় ঘোরা ধীরে শূন্যে নামে, নিচে না-ঘোরা B
        # (আগে কাট-রেখায় বুক বরাবর হালকা সেলাইয়ের দাগ দেখা যেত)
        R=30*sc*k; yy=np.arange(y0,y1,dtype=np.float32)[:,None,None]
        w=np.clip((py-yy)/R,0,1)
        band=(yy>py-R)[:,:,0] & (rgba[y0:y1,x0:x1,3]>0)
        seg=out[y0:y1,x0:x1]; seg[band]=B[y0:y1,x0:x1][band]
        al=al*w
        out[y0:y1,x0:x1]=seg*(1-al)+ra[:,:,:3]*al
    if fm is not None: out[fm]=B[fm]
    return out
def shot_frame(si,t):
    st=state(si,t)
    im=Image.fromarray(np.clip(_compose(si,t,st),0,255).astype(np.uint8))
    z0,z1,x0,y0,x1,y1=S[si]['cam'];s_=S[si];u=ease((t-s_['t'])/max(0.01,s_['te']-s_['t']))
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
            a=ease((t-s['t'])/d);img=shot_frame(si-1,t)*(1-a)+img*a
            if s['flash'] or S[si-1]['flash']:
                g=np.sin(np.pi*a)*0.55;img=img*(1-g)+np.array([255,241,196],dtype=np.float32)*g
    if s['n']=='dalSmell':img=smell(img,t,s)
    if s['n']=='chessPeek':img=laugh(img,t)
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
