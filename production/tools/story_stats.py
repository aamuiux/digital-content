# -*- coding: utf-8 -*-
# গল্পের ফাইল থেকে পর্ব ধরে লাইন পড়ে মাপ দেয়: শব্দ, আনুমানিক সেকেন্ড, টানা একই কণ্ঠ, হুকের দৈর্ঘ্য, সময়রেখা।
# চালান: python3 production/tools/story_stats.py stories/series/<file>.md
# হার: কথক ২.১ শব্দ/সে., বাকিরা ২.৩, প্রতি লাইনের পর গড়ে ০.৩৫ সে. বিরতি (পর্ব ১-২-এর মাপা অডিও থেকে)।
import re, sys
def words(t): return len([w for w in re.sub(r'[।?!,…"“”]',' ',t).split() if w])
def parse(path):
    s=open(path,encoding='utf-8').read()
    eps=[];cur=None
    for blk in re.split(r'\n(?=## )',s):
        h=blk.split('\n',1)[0]
        if re.match(r'## (পর্ব|শেষ পর্ব)',h):
            cur=dict(title=h[3:],lines=[]);eps.append(cur)
            for m in re.finditer(r'\*\*(P\d-\d+[a-c]?) · ([^*]+)\*\*[^\n]*\n([^\n]+)',blk):
                cur['lines'].append((m.group(1),m.group(2).strip(),m.group(3).strip()))
    return eps
def stats(ep,verbose=True):
    t=0.0;rows=[];runs=[];cur=None
    for id_,sp,text in ep['lines']:
        w=words(text);d=max(1.0,w/(2.1 if sp=='কথক' else 2.3))
        rows.append((id_,sp,w,round(d,1),round(t,1)));
        if cur and cur[0]==sp: cur[1]+=d;cur[2].append(id_)
        else:
            if cur: runs.append(cur)
            cur=[sp,d,[id_]]
        t+=d+0.35
    runs.append(cur)
    W=sum(r[2] for r in rows)
    print(f"== {ep['title']}: {len(rows)} লাইন, {W} শব্দ, ~{int(t//60)}:{t%60:04.1f}")
    h=ep['lines'][0];print(f"   হুক: {words(h[2])} শব্দ ~{words(h[2])/2.1:.1f} সে. | {h[2]}")
    for sp,d,ids in runs:
        if d>=20: print(f"   টানা {sp} {d:.1f} সে. {ids}")
    if verbose:
        for r in rows: print(f"   {int(r[4]//60)}:{r[4]%60:04.1f} {r[0]} {r[1]} {r[2]}w {r[3]}s")
if __name__=='__main__':
    for ep in parse(sys.argv[1]): stats(ep,'-q' not in sys.argv)
