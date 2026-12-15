# -*- coding: utf-8 -*-
# Dryness Check (Pacing & Engagement Audit): পর্বের কোথায় গল্প "শুকিয়ে" যায়, মেপে দেখায়।
# প্রতিটা লাইনে হাতে বসানো "বিট" (কী ঘটে) আর "লুপ" (খোলা প্রশ্ন) থেকে:
#   ১. ১৫ সেকেন্ডের প্রতিটা জানলায় বিটের ওজন। ওজন ২-এর কম হলে জানলাটা শুকনো।
#   ২. দুটো জোরালো বিটের (ওজন ≥২) মাঝের সবচেয়ে বড় ফাঁক। ২০ সেকেন্ডের বেশি হলে ঝুঁকি।
#   ৩. খোলা প্রশ্নের সংখ্যা প্রতিটা মুহূর্তে। শেষ লাইনের আগে কখনো শূন্য হলে দর্শকের থাকার কারণ নেই।
#   ৪. কথক টানা কত সেকেন্ড (≥২০ সে. ঝুঁকি)।
# সময়ের হার story_stats.py-র মতো: কথক ২.১ শব্দ/সে., বাকিরা ২.৩, প্রতি লাইনের পর ০.৩৫ সে.।
# বিটের ধরন আর ওজন:
W = {'মোড়': 3, 'আবেগ': 2, 'প্রশ্ন': 2, 'উত্তর': 2, 'হাসি': 2, 'সূত্র': 1, 'তথ্য': 1, 'পরিচয়': 0, 'যোগসূত্র': 0}
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from story_stats import words

def timeline(lines, durs=None):
    """durs: {id: (সেকেন্ড, পরের বিরতি)} দিলে মাপা অডিওর সময়, না দিলে আনুমানিক।"""
    t = 0.0; out = []
    for i, sp, text in lines:
        if durs and i in durs: d, gap = durs[i]
        else: d, gap = max(1.0, words(text) / (2.1 if sp == 'কথক' else 2.3)), 0.35
        out.append((i, sp, t, d)); t += d + gap
    return out, t

def audit(title, lines, beats, loops, win=15.0, quiet=False, durs=None):
    """lines: [(id, বক্তার নাম, লেখা)], beats: {id: [ধরন,...]}, loops: [(নাম, খোলে id, বন্ধ id)]"""
    tl, total = timeline(lines, durs)
    start = {i: t for i, _, t, _ in tl}
    idx = {i: k for k, (i, _, _, _) in enumerate(tl)}
    rep = {'title': title, 'total': total}
    # ১. জানলা
    wins = []; k = 0.0
    while k < total - 1:
        inside = [i for i, _, t, d in tl if t < k + win and t + d > k]  # জানলার সঙ্গে যেকোনো অংশ মিললে
        score = sum(W.get(b, 0) for i in inside for b in beats.get(i, []))
        labels = [b for i in inside for b in beats.get(i, [])]
        wins.append((k, score, labels, inside)); k += win
    dry = [w for w in wins if w[1] < 2]
    # ২. জোরালো বিটের ফাঁক
    strong = [start[i] for i, _, _, _ in tl if any(W.get(b, 0) >= 2 for b in beats.get(i, []))]
    pts = [0.0] + strong + [total]
    gaps = sorted(((b - a, a, b) for a, b in zip(pts, pts[1:])), reverse=True)
    # ৩. খোলা প্রশ্ন
    zero = []
    for i, _, t, _ in tl[:-1]:
        n = sum(1 for _, o, c in loops if idx[o] <= idx[i] and (c is None or idx[c] > idx[i]))
        if n == 0: zero.append(i)
    # ৪. কথকের টানা অংশ
    runs = []; cur = None
    for i, sp, t, d in tl:
        if sp == 'কথক':
            if cur: cur[1] += d + 0.35; cur[2].append(i)
            else: cur = [t, d, [i]]
        else:
            if cur: runs.append(cur); cur = None
    if cur: runs.append(cur)
    longrun = [r for r in runs if r[1] >= 20]
    rep.update(wins=wins, dry=dry, gap=gaps[0], zero=zero, longrun=longrun,
               wet=100 * (len(wins) - len(dry)) / len(wins))
    if not quiet:
        m = lambda x: f"{int(x//60)}:{x%60:04.1f}"
        print(f"== {title} (~{m(total)})")
        for w in wins:
            flag = '  ← শুকনো' if w[1] < 2 else ''
            print(f"   {m(w[0])}–{m(min(w[0]+win,total))}  ওজন {w[1]:>2}  {', '.join(w[2]) or '—'}{flag}")
        g = gaps[0]
        print(f"   সবচেয়ে বড় ফাঁক (জোরালো বিট ছাড়া): {g[0]:.1f} সে. ({m(g[1])} থেকে {m(g[2])}){'  ← ঝুঁকি' if g[0] > 20 else ''}")
        print(f"   খোলা প্রশ্ন শূন্য: {', '.join(zero) if zero else 'কখনো না ✅'}")
        print(f"   কথক টানা ≥২০ সে.: {', '.join(f'{r[1]:.0f} সে. {r[2]}' for r in longrun) if longrun else 'নেই ✅'}")
        print(f"   ভেজা জানলা: {rep['wet']:.0f}% (শুকনো {len(dry)}টা)")
    return rep
