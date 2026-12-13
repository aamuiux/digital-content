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
def render(f):
    t=f/FPS;si=shot_at(t);s=S[si]
    img=shot_frame(si,t)
    if si>0 and s['xf']>0:
        d=s['xf']/FPS
        if t<s['t']+d:
            a=ease((t-s['t'])/d);img=shot_frame(si-1,t)*(1-a)+img*a
            if s['flash'] or S[si-1]['flash']:
                g=np.sin(np.pi*a)*0.55;img=img*(1-g)+np.array([255,241,196],dtype=np.float32)*g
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
