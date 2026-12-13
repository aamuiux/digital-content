import json,re
from plan import TL,L
T0,T1=24.13,47.78
# (line id, kind, who, markup with *highlight*)
LINES=[('P1-03a','narr',None,'বিয়ের পর প্রথম *বৃহস্পতিবার* ও বাবাকে ফোন করে বলেছিল,'),
('P1-03b','bub','MEGHLA','আজ খেলা হবে না বাবা, *মন খারাপ* কোরো না।'),
('P1-03c','narr',None,'বাবা *হেসে* বলেছিলেন,'),
('P1-04','bub','BABA','ওসব ছেলেমানুষি খেলা আমি কবেই *ছেড়ে দিয়েছি*। তুই সংসারে মন দে।'),
('P1-05a','narr',None,'তারপর থেকে বাবা আর কোনোদিন *নিজে থেকে* ফোন করেননি। ফোন করেন *মা*।'),
('P1-05b','narr',None,'তাহলে বাবার বোর্ডের *ঘোড়া* শুভর *পকেটে* এল কী করে?')]
items=[];n=0
for lid,kind,who,mk in LINES:
    l=[x for x in TL['lines'] if x['id']==lid][0]
    words=[];hl=[]
    for w in mk.split(' '):
        # allow "*a b*" pairs
        words.append(w);hl.append(None)
    # handle multi-word highlights
    flat=[];on=False
    for w in mk.split(' '):
        st=w.startswith('*');
        if st:on=True
        en=w.endswith('*') or re.search(r'\*[^\w]?$',w) is not None
        clean=w.replace('*','')
        flat.append((clean,on))
        if en and on and not (st and not en): on=False if (en) else on
    ws=[c for c,_ in flat];hs=[h for _,h in flat]
    ch=[len(w)+1 for w in ws];tot=sum(ch);t=l['start'];dur=max(0.5,l['end']-l['start']-0.25);acc=0;times=[]
    for c in ch:times.append(round(t+dur*acc/tot,3));acc+=c
    items.append(dict(id=lid,kind=kind,who=who,words=ws,hl=hs,times=times,start=l['start'],end=l['end']))
json.dump(items,open('demo/items.json','w'),ensure_ascii=False,indent=1)
for i in items:print(i['id'],list(zip(i['words'],i['hl'])))
