# -*- coding: utf-8 -*-
# Dryness Check-এর নম্বর (১০-এ), একটাই স্বচ্ছ সূত্রে, যাতে আগে আর পরে একই মাপে তুলনা হয়।
# audit()-এর ফল (dryness.py) থেকে:
#   ১০ থেকে শুরু
#   − জোরালো মুহূর্তের সবচেয়ে বড় ফাঁক ২০ সে.-এর বেশি হলে, প্রতি বাড়তি সেকেন্ডে ০.২ (সর্বোচ্চ ৩)
#   − কথকের সবচেয়ে লম্বা টানা অংশ ২০ সে.-এর বেশি হলে, প্রতি বাড়তি সেকেন্ডে ০.১ (সর্বোচ্চ ২)
#   − প্রতিটা শুকনো ১৫ সে.-এর জানলায় ১
#   − মাঝপথে খোলা প্রশ্ন শূন্য হলে প্রতি লাইনে ০.৫ (সর্বোচ্চ ২)। শেষ পর্বের শেষ ২০%-এ ছাড় (বাইবেল §২.গ৪)
#   − দৈর্ঘ্য সীমার বাইরে হলে ২ (পর্ব ১–৩: ২:১৫–২:৪৫, শেষ পর্ব ≤৩:০০)
# এটা নিয়মের ফাঁক গোনে, গল্পের মান নয়। গল্পের মান কড়া ক্রিটিকের নম্বরে।
def score(rep, final=False, tl_ids=None):
    s = 10.0; why = []
    g = rep['gap'][0]
    if g > 20: p = min(3, (g - 20) * 0.2); s -= p; why.append(f'ফাঁক {g:.0f} সে. (−{p:.1f})')
    run = max([r[1] for r in rep['longrun']], default=0)
    if run > 20: p = min(2, (run - 20) * 0.1); s -= p; why.append(f'কথক {run:.0f} সে. (−{p:.1f})')
    if rep['dry']: s -= len(rep['dry']); why.append(f'শুকনো জানলা {len(rep["dry"])} (−{len(rep["dry"])})')
    zero = rep['zero']
    if final and tl_ids:
        cut = int(len(tl_ids) * 0.8); late = set(tl_ids[cut:]); zero = [z for z in zero if z not in late]
    if zero: p = min(2, 0.5 * len(zero)); s -= p; why.append(f'খোলা প্রশ্ন শূন্য {len(zero)} লাইন (−{p:.1f})')
    T = rep['total']
    if (final and T > 180) or (not final and not (135 <= T <= 165)):
        s -= 2; why.append(f'দৈর্ঘ্য {int(T//60)}:{T%60:02.0f} সীমার বাইরে (−২)')
    return round(max(0, s), 1), why
