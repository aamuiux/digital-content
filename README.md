# Digital Content — মেঘলা ও শুভ

বাংলা অ্যানিমেটেড গল্পের ভিডিও প্রজেক্ট। ফরম্যাট: 9:16, 1080×1920, 60fps।

## ফোল্ডার
- `research/` — ক্যারেক্টার ডিজাইন
  - `chars.js` — সব ক্যারেক্টারের একমাত্র সোর্স (একই ফাইল থেকে প্রতিটি ফ্রেম আঁকা হয়)
  - `character-sheet.html` / `.png` — চূড়ান্ত ক্যারেক্টার শিট, এক্সপ্রেশনসহ
  - `sample-frame.html` / `sample-frame-9x16.png` — 9:16 স্টাইলের নমুনা ফ্রেম
- `production/`
  - `01-voice-guide-script-shotlist.md` — ElevenLabs ভয়েস গাইড, ৩৭ লাইনের স্ক্রিপ্ট, শট লিস্ট, সাবটাইটেল আর সাউন্ড প্ল্যান
  - `script.json` — লাইন-বাই-লাইন স্ক্রিপ্ট (sync-এর জন্য)
- `stories/` — নতুন গল্প
  - `00-story-bible.md` — গল্প লেখার নিয়ম, চরিত্রের সম্পর্ক, সিরিজ তালিকা
  - `S01-brihoshpotibarer-daba.md` — সিরিজ ১: বৃহস্পতিবারের দাবা (৪ পর্বের পূর্ণ স্ক্রিপ্ট)
- `Meghla and Shuvo's Quiet Understanding.txt` — মূল ট্রান্সক্রিপ্ট

## শিট আবার রেন্ডার করা
`research/character-sheet.html` ব্রাউজারে খুলুন। অথবা:

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --allow-file-access-from-files --virtual-time-budget=3000 --window-size=1400,7600 --screenshot=research/character-sheet.png research/character-sheet.html
```

Reference ভিডিও/অডিও (Dearlife Bengali) রিপোতে রাখা হয়নি।
