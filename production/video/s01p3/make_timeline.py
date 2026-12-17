# S01 পর্ব ৩ — ভয়েস লাইনের টাইমলাইন (audio/S01P3 থেকে মাপা দৈর্ঘ্য + স্ক্রিপ্টের বিরতি)।
# কণ্ঠের কপি vox/-এ; P3-01-এ হুকের পর দেড় সেকেন্ডের থামা (নির্দেশ, প্রিভিউর মতো audio_preview.py --hook-gap 1.5)।
# চালান: python3 make_timeline.py   → timeline.json
import json, subprocess, os, shutil
import numpy as np
SCRIPT = json.load(open('../../../production/S01P3-script.json'))
AUD = '../../../audio/S01P3/'
CARD_GAP = 0.9   # শেষ লাইনের পর কার্ডের আগে বিরতি
CARD_LEN = 4.0   # শেষ কার্ডের দৈর্ঘ্য
HOOK_GAP = 1.5
SR = 48000
os.makedirs('vox', exist_ok=True)
def load(f):
    raw = subprocess.run(['ffmpeg','-v','error','-i',f,'-f','s16le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout
    return np.frombuffer(raw,np.int16).astype(np.float32)/32768
def save(a,f):
    subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(SR),'-ac','1','-i','-','-c:a','pcm_s16le',f],input=(np.clip(a,-1,1)*32767).astype(np.int16).tobytes(),check=True)
lines, t = [], 0.0
for i, l in enumerate(SCRIPT['lines']):
    a = load(AUD + l['file']); hook_at = None
    if i == 0:   # প্রথম লম্বা নীরবতা ("চোরের মতো।"-এর পর) দেড় সেকেন্ডে
        w = int(0.02*SR); q = 20*np.log10(np.array([np.sqrt(np.mean(a[j:j+w]**2)) for j in range(0,len(a)-w,w)])+1e-9) < -45
        best=(0,0); j=0
        while j < len(q):
            if q[j]:
                k=j
                while k<len(q) and q[k]: k+=1
                if k-j > best[1]-best[0] and j > 10: best=(j,k)
                j=k
            else: j+=1
        mid=(best[0]+best[1])//2*w; add=max(0.0,HOOK_GAP-(best[1]-best[0])*0.02)
        a=np.concatenate([a[:mid],np.zeros(int(add*SR),np.float32),a[mid:]]); hook_at=round(mid/SR,3)
    save(a, 'vox/' + l['file']); d = len(a)/SR
    lines.append(dict(id=l['id'], speaker=l['speaker'], text=l['text'], file=l['file'],
                      start=round(t, 3), dur=round(d, 3), end=round(t + d, 3), **({'hook_gap_at':hook_at} if hook_at else {})))
    t += d + l['pause_after']
voice_end = lines[-1]['end']
out = dict(lines=lines, voice_end=round(voice_end, 3), card_start=round(voice_end + CARD_GAP, 3),
           total=round(voice_end + CARD_GAP + CARD_LEN, 3))
json.dump(out, open('timeline.json', 'w'), ensure_ascii=False, indent=1)
print('voice_end', out['voice_end'], 'total', out['total'], 'lines', len(lines))
for l in lines: print(l['id'], l['speaker'], l['start'], l['dur'], l['end'])
