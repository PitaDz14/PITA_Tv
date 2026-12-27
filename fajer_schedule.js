// منشور «تشاهدون اليوم» لقناة الفجر (تيليغرام، صورة): يضيف قنوات الفجر المرقمة
// المؤكدة إلى matches.json. توقيت الصورة فلسطين/القدس ومكة = الجزائر + ساعة،
// فيُحوَّل دائمًا بطرح ساعة عند المطابقة. عند أي فشل: لا تغيير، تبقى قاعدة الفجر 1.
const fs=require('fs');
const norm=s=>(s||'').replace(/[ً-ٰٟ]/g,'').replace(/[إأآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[^؀-ۿa-z0-9 ]/gi,' ').replace(/\s+/g,' ').trim().toLowerCase();
function sim(a,b){a=norm(a);b=norm(b);if(!a||!b)return 0;if(a.includes(b)||b.includes(a))return 1;
 let hit=0;for(const w of a.split(' '))for(const v of b.split(' ')){
  let c=0;for(const ch of w)if(v.includes(ch))c++;
  if(w.length>2&&c>=Math.min(w.length,v.length)-1)hit++;}
 return hit/Math.max(a.split(' ').length,b.split(' ').length);}
const toAlg=t=>{let[h,m]=t.split(':').map(Number);h=(h+23)%24;return String(h).padStart(2,'0')+':'+String(m).padStart(2,'0');};
async function main(){
 const today=new Date().toLocaleDateString('en-CA',{timeZone:'Africa/Algiers'});
 const html=await (await fetch('https://t.me/s/fajersport',{headers:{'User-Agent':'Mozilla/5.0'}})).text();
 let img=null;
 for(const p of html.split('tgme_widget_message_wrap')){
  const d=(p.match(/datetime="([^"]+)"/)||[])[1];
  if(d&&d.startsWith(today)&&p.includes('تشاهدون')){
   const imgs=[...p.matchAll(/background-image:url\('([^']+)'\)/g)].map(m=>m[1]).filter(u=>u.includes('telesco'));
   if(imgs.length)img=imgs[0];}}
 if(!img){console.log('لا منشور اليوم بعد');return;}
 fs.writeFileSync('/tmp/fajer_today.jpg',Buffer.from(await (await fetch(img)).arrayBuffer()));
 const {Jimp}=require('jimp');
 const im=await Jimp.read('/tmp/fajer_today.jpg');im.resize({w:im.width*3});await im.write('/tmp/fajer_today3x.png');
 const {createWorker}=require('tesseract.js');
 const w=await createWorker('ara+eng');
 const {data}=await w.recognize('/tmp/fajer_today3x.png',{},{blocks:true});await w.terminate();
 if(!data.text.includes(today)) {console.log('تاريخ الصورة غير مؤكد');return;}
 const words=[];for(const b of data.blocks||[])for(const p of b.paragraphs)for(const l of p.lines)for(const wd of l.words)
   words.push({t:wd.text,x:wd.bbox.x0,y:wd.bbox.y0});
 const matches=JSON.parse(fs.readFileSync('matches.json','utf8'));
 const list=matches.matches||matches;let added=0;
  for(const tw of words.filter(w=>/^\d{1,2}:\d{2}/.test(w.t))){
  let[h,m]=tw.t.match(/(\d{1,2}):(\d{2})/).slice(1).map(Number);
  if(h<12)h+=12; // pm في الصورة
  const alg=toAlg(h+':'+String(m).padStart(2,'0'));
  const near=words.filter(w=>Math.abs(w.y-tw.y)<75&&Math.abs(w.x-tw.x)<1260);
  const qi=near.findIndex(w=>w.t.includes('قناة'));const chWord=qi>=0?near.slice(qi,qi+3).find(w=>/^[1-9]$/.test(w.t)):null;
  if(!chWord)continue;
  const names=words.filter(w=>tw.y-w.y>0&&tw.y-w.y<210&&Math.abs(w.x-tw.x)<1260).map(w=>w.t).join(' ');
  const cand=list.filter(x=>x.time===alg);
  let best=null,bs=0.34;
  for(const c of cand){const s=Math.max(sim(names,c.home),sim(names,c.away),sim(names,c.homeEn||''),sim(names,c.awayEn||''));
   if(s>bs){bs=s;best=c;}}
    if(best){const name='الفجر '+chWord.t;
   if(!(best.channel||'').includes(name)){best.channel=(best.channel?best.channel+' + ':'')+name;added++;}
   best.fajerConfirmed=true;console.log(alg,best.home,'×',best.away,'←',name);}}
 if(added)fs.writeFileSync('matches.json',JSON.stringify(matches,null,1));
 console.log('أُضيفت قنوات فجر مؤكدة:',added);
}
main().catch(e=>{console.log('فشل قراءة الفجر، تبقى القاعدة:',e.message);});
