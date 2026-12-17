// S01 P3 নতুন দৃশ্য (scenes.js, scenes_p2.js-এর পরে লোড হয়)। প্রতিটা শট = function(st) -> svg (1080x1920)। st: {talk, blink, k}
// নতুন জিনিস (গলি, দরজা, চাবি, জুতো, মুদির দোকান, লজেন্সের বয়াম) research/elements.js-এ (২০২৬-১২-১৭)।
// মেঘলার হাতে চাবি: 'hold' ভঙ্গির হাতের কাছে (চরিত্রের নিজের মাপে)
const keyInHand=()=>doorKey(258,214,.34,-20);
// দুটো মোড়ানো লজেন্স (ফ্ল্যাশব্যাক)
const candy=(x,y,c,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-30 0 l-22 -16 v32Z M30 0 l22 -16 v32Z" fill="${c}" stroke="#3a2e26" stroke-width="4"/><ellipse rx="32" ry="22" fill="${c}" stroke="#3a2e26" stroke-width="5"/><path d="M-14 -8 q14 -8 28 0" stroke="#fff" stroke-width="5" fill="none" opacity=".7"/></g>`;
// ফ্ল্যাশব্যাকের ঘর: পর্ব ১-এর flashTable-এর একই ঘর (জানলা, তাক), টেবিল ছাড়া
const flashRoom=()=>`<rect width="1080" height="1920" fill="#e6cfa0"/>${rect(0,1380,1080,540,'#9b7448')}${rect(0,1330,1080,50,'#bd9a64')}
  <rect x="660" y="300" width="300" height="400" fill="#cfe4e8"/><circle cx="880" cy="400" r="40" fill="#f6d77a"/><path d="M660 600 q80 -90 160 -30 q70 -60 140 10 V700 H660Z" fill="#8fae7d"/><path d="M660 650 q100 -50 300 -10 V700 H660Z" fill="#6f9060"/><path d="M810 300 V700 M660 500 H960" stroke="#7a5a3a" stroke-width="8"/><rect x="660" y="300" width="300" height="400" fill="none" stroke="#7a5a3a" stroke-width="14"/>${jarShelf(120,640)}`;
Object.assign(SHOTS,{
 // হুক: সন্ধের গলি, বাপের বাড়ির দরজা, মেঘলার হাতে চাবি। "চোরের মতো"-তে (k1) চমকে তাকানো, চাবিতে লাল বৃত্ত
 hookDoor:st=>`${alleyEvening()}${houseDoor(760,1262)}
  ${shadow(360,1740,290)}${at(C('meghla',st.k?'surprised':'neutral',Object.assign({},st,{pose:'hold'}))+keyInHand(),360,1740,1.95)}
  ${st.k>=1?`<circle cx="${360-145*1.95+258*1.95}" cy="${1740-506*1.95+214*1.95}" r="70" fill="none" stroke="#ff3d3d" stroke-width="10"/>`:''}`,
 // সকালের মিথ্যে: পর্ব ১-২-এর একই বসার ঘর (সোফা, বিয়ের ছবি, তাক, ফুলদানি, কার্পেট)। k1 "প্রথম মিথ্যে": মেঘলার মুখ নামে; k2 "যে নিজে লুকোয়": শুভ চোখ সরায়
 morningLie:st=>`${teaRoom()}
  ${shadow(330,1740,290)}${at(C('meghla',st.k>=1?'sad':'smile',st),330,1740,1.95)}
  ${shadow(790,1740,290)}${at(C('shuvo',st.k>=2?'sad':'smile',st),790,1740,1.95,true)}`,
 // গলির মোড়ের মুদির দোকান (চওড়া)
 shopWide:st=>`${alleyEvening()}${groceryShop(600,1262)}${shadow(250,1740,280)}${at(C('meghla',st.k?'smile':'neutral',st),250,1740,1.9)}`,
 // ফ্ল্যাশব্যাক: বাবা ছোট মেঘলার হাতে দুটো লজেন্স দেন (পর্ব ১-এর ফ্ল্যাশব্যাকের ঘর আর ছোট মেঘলা)
 flashLozenge:st=>`${flashRoom()}${shadow(330,1600,230)}${at(C('baba','smile',st),330,1620,1.8)}${shadow(790,1600,200)}${at(C('girl',st.k?'smile':'neutral',st),790,1640,2.5,true)}
  <circle cx="540" cy="1290" r="${st.k?110:0}" fill="#fff3c9" opacity=".6"/>${candy(505,1285,'#e64980',st.k?1.15:1)}${candy(585,1300,'#fa8c16',st.k?1.15:1)}`,
 // দোকানের সামনে মেঘলা, ফিসফিস (কাছ থেকে)
 shopClose:st=>`${alleyEvening()}${groceryShop(600,1262)}${shadow(360,1740,290)}${at(C('meghla','smile',st),360,1740,1.95)}`,
 todo:st=>`<rect width="1080" height="1920" fill="#2a2636"/><text x="540" y="960" font-size="60" text-anchor="middle" fill="#fff3d6" font-weight="700">পরের অংশ তৈরি হচ্ছে</text>`,
});
