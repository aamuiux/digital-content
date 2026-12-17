"""Join one episode's processed voice clips into a single listening preview.
Usage: python3 production/tools/audio_preview.py S01P3 [--hook-gap SECONDS]
Reads production/<EP>-script.json (pause_after) and audio/<EP>/*.wav, writes
audio/<EP>/<EP>-preview.m4a and prints start times. --hook-gap widens the first
silence inside line 01 to the given length (the hook's planned edit pause)."""
import json, subprocess, sys, os
import numpy as np
EP = sys.argv[1]; SR = 48000
hook = float(sys.argv[sys.argv.index('--hook-gap') + 1]) if '--hook-gap' in sys.argv else None
s = json.load(open(f'production/{EP}-script.json'))
def load(f):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768
out, t = [], 0.0
for i, l in enumerate(s['lines']):
    a = load(f"audio/{EP}/{l['file']}")
    if i == 0 and hook:
        w = int(0.02 * SR); e = np.array([np.sqrt(np.mean(a[j:j + w] ** 2)) for j in range(0, len(a) - w, w)])
        q = 20 * np.log10(e + 1e-9) < -45; best = (0, 0); j = 0
        while j < len(q):
            if q[j]:
                k = j
                while k < len(q) and q[k]: k += 1
                if k - j > best[1] - best[0] and j > 10: best = (j, k)
                j = k
            else: j += 1
        if best[1] > best[0]:
            mid = (best[0] + best[1]) // 2 * w
            add = max(0.0, hook - (best[1] - best[0]) * 0.02)
            a = np.concatenate([a[:mid], np.zeros(int(add * SR), np.float32), a[mid:]])
    print(f"{l['id']:7} {int(t // 60)}:{t % 60:05.2f}  {len(a) / SR:5.2f}s")
    out += [a, np.zeros(int(l['pause_after'] * SR), np.float32)]
    t += len(a) / SR + l['pause_after']
y = np.concatenate(out)
pcm = (np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes()
dst = f'audio/{EP}/{EP}-preview.m4a'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'aac', '-b:a', '192k', dst], input=pcm, check=True)
print(f'total {int(t // 60)}:{t % 60:04.1f}  -> {dst}')
