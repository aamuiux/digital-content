# S01 পর্ব ২ — ভয়েস লাইনের টাইমলাইন তৈরি (audio/S01P2 থেকে মাপা দৈর্ঘ্য + স্ক্রিপ্টের বিরতি)।
# চালান: python3 make_timeline.py   → timeline.json
import json, subprocess

SCRIPT = json.load(open('../../../production/S01P2-script.json'))
CARD_GAP = 0.9   # শেষ লাইনের পর কার্ডের আগে বিরতি
CARD_LEN = 4.0   # শেষ কার্ডের দৈর্ঘ্য (সেকেন্ড)


def dur_of(path):
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration',
                        '-of', 'csv=p=0', path], capture_output=True, text=True)
    return float(r.stdout.strip())


# টিজার (ব্যবহারকারী, ২০২৬-১২-১৪; ২০২৬-১২-১৫ বাড়ানো: 'ভাবি প্লিজ' পর্যন্ত, ৮.১২ সে.): রাশেদের লাইনের প্রথম অংশ হুকের আগে, একই ক্লিপ থেকে কাটা (অ্যাপ্রুভড স্ক্রিপ্ট বদলায়নি)
TEASER = dict(id='P2-00', speaker='RASHED', text='বৃহস্পতিবার? ও তো সাড়ে পাঁচটায় বেরিয়ে যায়, বলে শ্বশুর… মানে… মিটিং। হ্যাঁ ভাবি, বিরাট মিটিং। ভাবি প্লিজ,',
              file='S01P2-00_RASHED_teaser.wav', pause_after=0.8)
lines, t = [], 0.0
for l in [TEASER] + SCRIPT['lines']:
    d = dur_of('../../../audio/S01P2/' + l['file'])
    lines.append(dict(id=l['id'], speaker=l['speaker'], text=l['text'], file=l['file'],
                      start=round(t, 3), dur=round(d, 3), end=round(t + d, 3)))
    t += d + l['pause_after']
voice_end = lines[-1]['end']
out = dict(lines=lines, voice_end=round(voice_end, 3),
           card_start=round(voice_end + CARD_GAP, 3),
           total=round(voice_end + CARD_GAP + CARD_LEN, 3))
json.dump(out, open('timeline.json', 'w'), ensure_ascii=False, indent=1)
print('voice_end', out['voice_end'], 'total', out['total'], 'lines', len(lines))
for l in lines:
    print(l['id'], l['start'], l['dur'], l['end'])
