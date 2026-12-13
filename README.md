# Digital Content — মেঘলা ও শুভ

বাংলা অ্যানিমেটেড গল্পের ভিডিও প্রজেক্ট। ফরম্যাট: 9:16, 1080×1920, 60fps।

## ফোল্ডার
- `CLAUDE.md` — Claude-এর জন্য পুরো প্রসঙ্গ: সব নিয়ম, ক্যারেক্টার, কাজ কোথায় আছে। নতুন কম্পিউটারে Claude নিজে থেকেই এটা পড়ে।
- `docs/decision-log.md` — ব্যবহারকারীর প্রতিটা সিদ্ধান্ত আর সংশোধনের ইতিহাস
- `research/` — ক্যারেক্টার ডিজাইন
  - `chars.js` — সব ক্যারেক্টারের একমাত্র সোর্স (একই ফাইল থেকে প্রতিটি ফ্রেম আঁকা হয়)
  - `character-sheet.html` / `.png` — চূড়ান্ত ক্যারেক্টার শিট, এক্সপ্রেশনসহ
  - `sample-frame.html` / `sample-frame-9x16.png` — 9:16 স্টাইলের নমুনা ফ্রেম
- `production/`
  - `01-voice-guide-script-shotlist.md` — ElevenLabs ভয়েস গাইড, ৩৭ লাইনের স্ক্রিপ্ট, শট লিস্ট, সাবটাইটেল আর সাউন্ড প্ল্যান
  - `script.json` — লাইন-বাই-লাইন স্ক্রিপ্ট (sync-এর জন্য)
- `stories/` — নিজের লেখা গল্প
  - `README.md` — স্ট্যাটাস বোর্ড: কোন গল্প আইডিয়া, রিভিউ চলছে, অ্যাপ্রুভড বা ডান
  - `00-story-bible.md` — গল্প লেখার নিয়ম, হুক আর লুপহোল চেকলিস্ট, চরিত্রের জগৎ
  - `series/` — প্রতিটা সিরিজ আলাদা ফাইলে (অ্যাপ্রুভ হলে নামে `--APPROVED`, ভিডিও তৈরি হলে `--DONE`)
- `Meghla and Shuvo's Quiet Understanding.txt` — মূল ট্রান্সক্রিপ্ট

## শিট আবার রেন্ডার করা
`research/character-sheet.html` ব্রাউজারে খুলুন। অথবা:

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --allow-file-access-from-files --virtual-time-budget=3000 --window-size=1400,7600 --screenshot=research/character-sheet.png research/character-sheet.html
```

Reference ভিডিও/অডিও (Dearlife Bengali) রিপোতে রাখা হয়নি।
