# S01 পর্ব ১-এর ব্যাকগ্রাউন্ড মিউজিকের প্রম্পট (Google Flow Music-এর জন্য, ২০২৬-১২-১৬)

ব্যবহারকারী নিজে Google Flow-তে মিউজিক বানাবেন। প্রম্পট ইংরেজিতে, কারণ মিউজিক মডেল ইংরেজি প্রম্পট সবচেয়ে ভালো বোঝে। গল্পের মেজাজ আর সময় পর্ব ১-এর শট টাইমলাইন (`production/video/s01p1/plan.py`) থেকে নেওয়া।

## প্রম্পট ১: পুরো ভিডিওর জন্য একটা গান, গল্পের ওঠানামাসহ (প্রথমে এটা চেষ্টা করুন)
```
Instrumental cinematic underscore for a quiet Bengali family drama, about 2 minutes 50 seconds, no vocals, no choir, no drums. Slow tempo around 66 BPM, A minor with hopeful C major moments, bittersweet and intimate, like a memory you are not sure you want to remember. Lead: soft felt piano, sparse, with lots of space between notes. Under it: warm low string pad, a solo cello, and a very subtle esraj (Bengali bowed string) that answers the piano now and then. Keep the mix dark and warm, little high treble, leave room for a narrator's voice in the middle frequencies, never busy.
Shape: open with 5 seconds of near silence and one low sustained note, a held breath of suspicion. Then a curious, questioning piano motif of 4 notes. Around 25 seconds the strings warm up into tender nostalgia. Near the 55 second mark the harmony turns uneasy, one unresolved dissonant note held quietly. From 1:05 a slow, patient build: a soft low pulse on cello, tension rising gently, never loud. At 2:15 pull back to almost nothing, just piano and air. At 2:35 a quiet swell of tension that stops suddenly. Final 10 seconds: the 4-note piano motif returns alone and ends unresolved, on a question.
```

## প্রম্পট ২: শুধু একটানা ব্যাকগ্রাউন্ড (মডেল সময় না মানলে এটা ভালো)
```
Instrumental emotional underscore for a Bengali family mystery story, 3 minutes, no vocals, no drums, no beat. Slow 66 BPM, A minor, bittersweet, tender with a thread of quiet suspense. Sparse soft felt piano with a simple 4-note motif, warm low strings and solo cello, a faint esraj (Bengali bowed string) color. Dark, warm, intimate mix with little treble, steady low energy without big climaxes, leave space for a narrator's voice. Loopable, even dynamics from start to end.
```

## যা বাদ দিতে বলবেন (Negative prompt থাকলে)
```
vocals, singing, humming, choir, lyrics, drums, percussion, beat, tabla rhythm, electronic synth, EDM, upbeat, happy, comedic, bright bells, loud climax, distortion, sudden loud hits
```

## টিপস
- একাধিক ফল এলে প্রতিটার শুরু, মাঝ আর শেষ শুনে বাছবেন। দেখবেন কথা বলা শুরু হলে মিউজিক বিরক্ত করে কিনা, মাথায় কথকের গলা কল্পনা করে।
- মডেল সাধারণত সময়ের নির্দেশ ঠিক মানে না। ওঠানামা আমি এডিটে মিলিয়ে নিতে পারি: হুকে মিউজিক বন্ধ, অজুহাতের অংশে কম, ধাক্কার আগে মিলিয়ে যাওয়া, শেষ কার্ডে আবার ওঠা। তাই প্রম্পট ২-এর একটানা গানও ভালো কাজ করবে।
- গান ছোট হলে (যেমন ৩০ সেকেন্ড বা ১ মিনিট) সমস্যা নেই। আমি জোড়ার জায়গা খুঁজে লম্বা করব। তবে ২:৫০ বা তার বেশি হলে সবচেয়ে ভালো।
- সব পর্বে একই গান বা একই ৪ নোটের সুর ব্যবহার করলে চ্যানেলের নিজস্ব চেনা সুর তৈরি হবে।
- Google-এর শর্তে বানানো মিউজিক মনিটাইজ করা ইউটিউব ভিডিওতে ব্যবহার করা যায় কিনা, বানানোর আগে মিলিয়ে নেবেন।
