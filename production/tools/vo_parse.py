# -*- coding: utf-8 -*-
# অ্যাপ্রুভড গল্পের ফাইল থেকে পর্ব ধরে লাইন পড়ে: (id, বক্তার নাম, ElevenLabs ট্যাগ, লেখা)। লেখার একমাত্র উৎস গল্পের ফাইল (নিয়ম ১১)।
import re, glob, os
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def story_path(code):
    sub = 'sequel-2' if code.startswith('M') else 'series'   # সিকুয়েল ২ (M01…) আলাদা ফোল্ডারে
    p = glob.glob(os.path.join(ROOT, f'stories/{sub}/{code}-*--APPROVED.md')); assert len(p) == 1, (code, p); return p[0]
def parse(code):
    s = open(story_path(code), encoding='utf-8').read(); eps = []
    for blk in re.split(r'\n(?=## )', s):
        h = blk.split('\n', 1)[0]
        if re.match(r'## (পর্ব \d|শেষ পর্ব)', h):
            ep = dict(title=h[3:].strip(), lines=[])
            m = re.search(r'\*\*ইউটিউব টাইটেল[^:]*:\*\*\s*(.+)', blk); ep['yt'] = m.group(1).strip() if m else ''
            m = re.search(r'> শেষ কার্ড:\s*\*\*(.+?)\*\*', blk); ep['card'] = m.group(1).strip() if m else ''
            for m in re.finditer(r'\*\*(P\d-\d+[a-z]?) · ([^*]+)\*\*\s*(\[[^\n]*\])?\s*\n([^\n]+)', blk):
                ep['lines'].append((m.group(1), m.group(2).strip(), (m.group(3) or '').strip(), m.group(4).strip()))
            eps.append(ep)
    return eps
