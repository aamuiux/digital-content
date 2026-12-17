#!/usr/bin/env bash
# S01 পর্ব ৩ ভিডিও শুরু থেকে বানানোর স্ক্রিপ্ট (২০২৬-১২-১৭)।
# লাগে: python3 (numpy, pillow, scipy), node + playwright (chromium), ffmpeg, ffprobe।  চালান: bash build.sh
set -euo pipefail
cd "$(dirname "$0")"
export NARR_MODE=kw
mkdir -p st ov sfx sfxp vox
for f in ../../../audio/sfx/SFX_*.mp3; do n=$(basename "$f" .mp3); n=${n#SFX_}; cp "$f" "sfx/$n.mp3"; cp "$f" "sfx/${n}_v2.mp3"; done
python3 make_timeline.py > /dev/null      # কণ্ঠ vox/-এ, হুকের থামা
python3 plan.py > /dev/null               # দৃশ্যের অবস্থা (jobs.json)
node render.js jobs.json 1.2               # দৃশ্য PNG
python3 spec2.py > /dev/null; node ov2.js; node inset.js   # লেখা, বাবল, চিপ, হাসির ইনসেট
python3 music.py; python3 mix.py           # নিজে-বানানো মিউজিক + কণ্ঠ + SFX
WORKERS=4 AUDIO=mix_sfx.wav OUT=out_s01p3.mp4 python3 render_all2.py
python3 final.py                           # −14 LUFS, out_s01p3_sfx.mp4
python3 make_srt.py                        # deliverables/S01-P3.srt
echo "তৈরি: out_s01p3_sfx.mp4"
