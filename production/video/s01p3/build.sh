#!/usr/bin/env bash
# S01 পর্ব ২ ভিডিও শুরু থেকে বানানোর স্ক্রিপ্ট (২০২৬-১২-১৩ অবস্থা)।
# লাগে: python3 (numpy, pillow, scipy), node + playwright (chromium), ffmpeg, ffprobe।
# চালান এই ফোল্ডারের ভেতর থেকে:  bash build.sh
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p st ov sfx sfxp
# 1) SFX ফাইল mix.py যে নামে চায় সেই নামে সাজানো (audio/sfx/SFX_x.mp3 -> sfx/x.mp3 আর x_v2.mp3)
for f in ../../../audio/sfx/SFX_*.mp3; do n=$(basename "$f" .mp3); n=${n#SFX_}; cp "$f" "sfx/$n.mp3"; cp "$f" "sfx/${n}_v2.mp3"; done
# 2) দৃশ্যের অবস্থার তালিকা (jobs.json) আর দুই ভাগ (ক্লোজ-আপ ২x স্কেলে)
python3 make_timeline.py > /dev/null
python3 plan.py > /dev/null
python3 - <<'PY'
import json
j=json.load(open('jobs.json'))
json.dump([x for x in j if x['shot']!='meghlaNight2'],open('jobs_a.json','w'))
json.dump([x for x in j if x['shot']=='meghlaNight2'],open('jobs_b.json','w'))
PY
# 3) দৃশ্য PNG
node render.js jobs_a.json 1.2
node render.js jobs_b.json 2.0
# 4) লেখা, বাবল, চিপ, হাসির ইনসেট
python3 spec2.py > /dev/null
node ov2.js
node inset.js
# 5) অডিও: নিজে-বানানো মিউজিক, তারপর কণ্ঠ + SFX + মিউজিক মিক্স
python3 music.py
python3 mix.py
# 6) ছবির ফ্রেম (৬০fps, প্রায় ১১ মিনিট) আর অডিও জোড়া
python3 render_all2.py
python3 final.py
echo "তৈরি: out_s01p2_sfx.mp4"
