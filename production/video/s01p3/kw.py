# কথকের লেখা শুধু মূল শব্দে, পর্ব ২ (২০২৬-১২-১৬, ব্যবহারকারী: "v20 স্টাইল চলবে")। কোড s01p1/kw.py-র হুবহু, শুধু KW তালিকা আলাদা।
# কথকের পুরো লাইন পর্দায় নয়: প্রতিটা পিলে সর্বোচ্চ ৩টে শব্দ (হুক ছাড়া), যখন উচ্চারিত হয় তখন ফোটে।
# সংলাপের বাবল আগের মতোই পুরো। চালু হয় NARR_MODE=kw দিয়ে (spec2.py আর gen2.py দুটোতেই একই env)।
# KW[line] = গ্রুপের তালিকা; প্রতিটা গ্রুপ একসঙ্গে পিলে থাকে, তার ভেতরের বাক্যাংশ একে একে ফোটে।
# বাক্যাংশ = (পর্দার লেখা, লাইনের যে শব্দ উচ্চারণের সময় ফুটবে)। *শব্দ* = গাঢ় লাল।
import re
KW={
 # হুক (প্রথম ৩ সেকেন্ড): এক পিলে দুই বাক্যাংশ, ৩ শব্দের সীমার ব্যতিক্রম (নিয়ম ১৫)। "সকালে শুভকে বলেছিল" সেতু, পিল নেই।
 'P3-01':[[('নিজের *বাপের বাড়িতে*','নিজের'),('*চোরের মতো*','চোরের')]],
 'P3-04':[[('*প্রথম মিথ্যে*','প্রথম')],[('জিজ্ঞেসও *করল না*','জিজ্ঞেসও')],[('*যে নিজে লুকোয়*','যে')]],
 'P3-05':[[('সন্ধে *সাতটা*','সন্ধে')],[('*দুটো লজেন্স*','দুটো')]],
 'P3-06':[[('দরজায় *শুভর জুতো*','দরজায়')],[('বাবার ঘরে *আলো*','বাবার')],[('*পাড়ার সবাই* জানে','পাড়ার')],[('*পুরোনো চাবি*','পুরোনো')]],
 'P3-08':[[('দরজার *ফাঁক দিয়ে*','দরজার')],[('মেঘলার *পুরোনো চেয়ারে*','মেঘলার')],[('বাবা *হাসছেন*','হাসছেন')],[('অসুস্থের *হাসি নয়*','অসুস্থ')]],
 'P3-11':[[('একটা *আটকে গেল*','আটকে')],[('দরজা *খোলার শব্দ*','দরজা')],[('*দু কাপ চা*','দু')]],
 'P3-13':[[('বাবা *দাবা ছাড়েননি*','দাবা')],[('*ফাঁকা চেয়ারের* দিকে','ফাঁকা')],[('চুপচাপ *গুটি তুলে*','চুপচাপ')]],
 'P3-15':[[('পাঠানো *অ্যালবাম*','পাঠানো')],[('শুরুটা *মেঘলা নিজেই*','শুরুটা')]],
 'P3-20':[[('আঁচলে *ঘোড়াটা*','আঁচলে')],[('*তিন মাস* একা','তিন')],[('কোনোদিন *না জানে*','কোনোদিন')]],
}
HOOK='P3-01'
MAXW=3
MIN_ON=1.5   # এর কম সময় পর্দায় থাকলে পড়া যায় না (দেখো নিচের পরীক্ষা, items()-এ)
for _l,_gs in KW.items():
    if _l==HOOK:continue
    for _g in _gs:
        _n=sum(len(p.replace('*','').split()) for p,_ in _g)
        assert _n<=MAXW,(_l,_g,_n)
# পিল শট-কাটে শেষ (পরের দৃশ্যে ঢুকবে না)
import plan as _pl
_shot=lambda n:[x for x in _pl.S if x['n']==n][0]['t']
CUT_AT={'P3-01_k0':lambda:_shot('morningLie'),'P3-05_k0':lambda:_shot('flashLozenge')}
FS=62          # মূল শব্দের পিলে ফন্ট বড় (পুরো লাইনে ছিল ৫০)
HOLD=3.5       # শেষ বাক্যাংশের পর পিল বড়জোর এতক্ষণ থাকে
LEAD=0.08      # উচ্চারণের একটু আগে ফোটে
def _st(w): return re.sub(r'[।?!,\.…]','',w)
def _old_word_time(l,anchor):
    ws=l['text'].split();sw=[_st(w) for w in ws]
    i=sw.index(anchor)                      # প্রথম মিল
    pre=sum(len(w)+1 for w in ws[:i]);tot=sum(len(w)+1 for w in ws)
    return l['start']+(l['end']-l['start'])*pre/tot
import wt as _wt
def word_time(l,anchor): return _wt.word_time(l['id'],anchor)
def html(p): return re.sub(r'\*([^*]+)\*',r'<em>\1</em>',p)
def items(TL):
    lines=TL['lines'];out=[]
    for li,l in enumerate(lines):
        if l['speaker']!='NAR' or l['id'] not in KW:continue
        nxt=lines[li+1]['start'] if li+1<len(lines) else TL['total']
        # পরের লাইনও কথকের হলে (বাবল নেই) পিল তার শুরু পেরিয়ে ১ সেকেন্ড পর্যন্ত থাকতে পারে; পরের পিল এলে আগেই সরে
        if li+1<len(lines) and lines[li+1]['speaker']=='NAR': nxt+=1.0
        gs=KW[l['id']];starts=[max(l['start'],word_time(l,g[0][1])-LEAD) for g in gs]
        for gi,g in enumerate(gs):
            times=[max(l['start'],word_time(l,a)-LEAD) for _,a in g];times[0]=starts[gi]
            end=min(nxt, l['end']+1.2, times[-1]+HOLD)
            if gi+1<len(gs):end=min(end,starts[gi+1])
            words=[html(p) if k==0 else '<br>'+html(p) for k,(p,_) in enumerate(g)]   # গ্রুপের বাক্যাংশ আলাদা লাইনে
            out.append(dict(id=f"{l['id']}_k{gi}",kind='narr',who='NAR',words=words,hl=[False]*len(words),
                            times=[round(x,3) for x in times],start=round(starts[gi],3),end=round(end,3),fs=FS))
    for a,b in zip(out,out[1:]): a['end']=min(a['end'],b['start'])
    for it in out:
        if it['id'] in CUT_AT: it['end']=min(it['end'],CUT_AT[it['id']]())
    for it in out: assert it['end']-it['start']>=MIN_ON,(it['id'],it['end']-it['start'])
    return out
