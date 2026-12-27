// منشورات الفجر (تيليغرام): يضيف قنوات الفجر المرقمة المؤكدة إلى
// matches.json. يقرأ منشور «تشاهدون اليوم» وأي إعلان نقل متأخر في اليوم نفسه
// (قد يظهر قبل المباراة بساعة أو أقل، وغالبًا لمباراة أو اثنتين بلا توقيت
// في الصورة، ورقم القناة في وصف المنشور: «قناة 1» أو «قناة 1 HD» للفجر 1،
// و«قناة 2»..«قناة 5» للفجر 2..5 — توضيح خالد 2026-12-26).
// لذلك: رقم القناة من وصف المنشور أولًا إن كان وحيدًا، والمطابقة بالاسمين
// دون اشتراط توقيت؛ وإن سرد الوصف قنوات عدة (الجدول اليومي) فقراءة الصورة
// صفًا صفًا بتوقيتها. توقيت الصور فلسطين/القدس ومكة = الجزائر + ساعة،
// فيُحوَّل دائمًا بطرح ساعة عند المطابقة بالتوقيت.
// عند أي فشل أو شك: لا تغيير، تبقى قاعدة الفجر 1 دون قناة خاطئة.
const fs=require('fs');
const norm=s=>(s||'').replace(/[ً-ٰٟ]/g,'').replace(/[إأآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[^؀-ۿa-z0-9 ]/gi,' ').replace(/\s+/g,' ').trim().toLowerCase();
function sim(a,b){a=norm(a);b=norm(b);if(!a||!b)return 0;if(a.includes(b)||b.includes(a))return 1;
 let hit=0;for(const w of a.split(' '))for(const v of b.split(' ')){
  let c=0;for(const ch of w)if(v.includes(ch))c++;
  if(w.length>2&&c>=Math.min(w.length,v.length)-1)hit++;}
 return hit/Math.max(a.split(' ').length,b.split(' ').length);}
const toAlg=t=>{let[h,m]=t.split(':').map(Number);h=(h+23)%24;return String(h).padStart(2,'0')+':'+String(m).padStart(2,'0');};
async function ocrImage(img,idx){
 fs.writeFileSync('/tmp/fajer_'+idx+'.jpg',Buffer.from(await (await fetch(img)).arrayBuffer()));
 const {Jimp}=require('jimp');
 const im=await Jimp.read('/tmp/fajer_'+idx+'.jpg');im.resize({w:im.width*3});await im.write('/tmp/fajer_'+idx+'x.png');
 const {createWorker}=require('tesseract.js');
 const w=await createWorker('ara+eng');
 const {data}=await w.recognize('/tmp/fajer_'+idx+'x.png',{},{blocks:true});await w.terminate();
 return data;
}
async function main(){
 const today=new Date().toLocaleDateString('en-CA',{timeZone:'Africa/Algiers'});
 const html=await (await fetch('https://t.me/s/fajersport',{headers:{'User-Agent':'Mozilla/5.0'}})).text();
 // كل منشورات اليوم التي تبدو إعلان نقل: الجدول اليومي أو إعلان متأخر لمباراة.
 const posts=[];
 for(const p of html.split('tgme_widget_message_wrap')){
  const d=(p.match(/datetime="([^"]+)"/)||[])[1];
  if(!d||!d.startsWith(today))continue;
  const capM=p.match(/tgme_widget_message_text[^>]*>([\s\S]*?)<\/div>/);
  const caption=(capM?capM[1]:p).replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ');
  if(!/تشاهدون|مباشر|نقل|قناة\s*[1-5]|الفجر\s*[1-5]/.test(caption))continue;
  const imgs=[...p.matchAll(/background-image:url\('([^']+)'\)/g)].map(m=>m[1]).filter(u=>u.includes('telesco'));
  if(imgs.length)posts.push({caption,imgs});
 }
 const candidates=posts.slice(-6); // أحدث ستة منشورات إعلان في اليوم
 if(!candidates.length){console.log('لا منشور فجر اليوم بعد');return;}
 // رقم القناة من الوصف: «قناة 1»/«قناة 1 HD»..«قناة 5». إن كان وحيدًا اعتُمد،
 // وإن سرد الوصف قنوات عدة (روابط الجدول اليومي) فلا يُعتمد رقم منه.
 const captionChannel=cap=>{
  const nums=[...new Set([...cap.matchAll(/قناة\s*([1-5])(?:\s*HD)?/gi)].map(m=>m[1]))];
  return nums.length===1?nums[0]:null;};
 const matches=JSON.parse(fs.readFileSync('matches.json','utf8'));
 const list=matches.matches||matches;let added=0;
 for(let idx=0;idx<candidates.length;idx++){
  const post=candidates[idx];
  let data;try{data=await ocrImage(post.imgs[0],idx);}catch(e){console.log('صورة لم تُقرأ:',e.message);continue;}
  // إن حملت الصورة تاريخًا صريحًا غير اليوم فهي ليست لليوم؛ بلا تاريخ يُقبل
  // لأن المنشور نفسه من اليوم (إعلانات المباراة الواحدة غالبًا بلا تاريخ).
  const dates=(data.text.match(/\d{4}-\d{2}-\d{2}/g)||[]);
  if(dates.length&&!dates.includes(today)){console.log('صورة بتاريخ آخر، تُركت');continue;}
  const words=[];for(const b of data.blocks||[])for(const p of b.paragraphs)for(const l of p.lines)for(const wd of l.words)
    words.push({t:wd.text,x:wd.bbox.x0,y:wd.bbox.y0});
  // إعلان متأخر: رقم القناة من الوصف أولًا، والمطابقة بالاسمين في
  // الوصف/الصورة دون اشتراط توقيت (الصورة غالبًا بلا توقيت).
  const capCh=captionChannel(post.caption);
  if(capCh){
   const hay=post.caption+' '+data.text;
   for(const c of list){
    const sh=Math.max(sim(hay,c.home),sim(hay,c.homeEn||''));
    const sa=Math.max(sim(hay,c.away),sim(hay,c.awayEn||''));
    // الاسمان معًا في النص حتى لا تلتصق القناة بمباراة أخرى للفريق نفسه.
    if(sh>0.5&&sa>0.5){const name='الفجر '+capCh;
     if(!(c.channel||'').includes(name)){c.channel=(c.channel?c.channel+' + ':'')+name;added++;}
     c.fajerConfirmed=true;console.log('وصف المنشور:',c.home,'×',c.away,'←',name);}}
  }
  for(const tw of words.filter(w=>/^\d{1,2}:\d{2}/.test(w.t))){
   let[h,m]=tw.t.match(/(\d{1,2}):(\d{2})/).slice(1).map(Number);
   const near=words.filter(w=>Math.abs(w.y-tw.y)<75&&Math.abs(w.x-tw.x)<1260);
   const ampm=near.map(w=>w.t.toLowerCase()).join(' ');
   if(h<12&&!/\bam\b/.test(ampm))h+=12; // أوقات الصور مسائية غالبًا (pm)
   const alg=toAlg(h+':'+String(m).padStart(2,'0'));
   const qi=near.findIndex(w=>w.t.includes('قناة'));
   const chWord=qi>=0?near.slice(Math.max(0,qi-2),qi+3).find(w=>/^[1-9]$/.test(w.t)):null;
   if(!chWord)continue;
   const names=words.filter(w=>tw.y-w.y>0&&tw.y-w.y<210&&Math.abs(w.x-tw.x)<1260).map(w=>w.t).join(' ');
   const cand=list.filter(x=>x.time===alg);
   let best=null,bs=0.34;
   for(const c of cand){const s=Math.max(sim(names,c.home),sim(names,c.away),sim(names,c.homeEn||''),sim(names,c.awayEn||''));
    if(s>bs){bs=s;best=c;}}
   if(best){const name='الفجر '+chWord.t;
    if(!(best.channel||'').includes(name)){best.channel=(best.channel?best.channel+' + ':'')+name;added++;}
    best.fajerConfirmed=true;console.log(alg,best.home,'×',best.away,'←',name);}}
 }
 if(added)fs.writeFileSync('matches.json',JSON.stringify(matches,null,1));
 console.log('أُضيفت قنوات فجر مؤكدة:',added);
}
main().catch(e=>{console.log('فشل قراءة الفجر، تبقى القاعدة:',e.message);});
