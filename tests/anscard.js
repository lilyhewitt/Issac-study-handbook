// v4.79: Space Mission and Math Island show the answer card after a second wrong answer.
const {chromium}=require('playwright');const H='http://localhost:8767';let pass=0,fail=0;
const ok=(c,m)=>{if(c){pass++;console.log('  ok',m);}else{fail++;console.log('FAIL',m);}};
(async()=>{const b=await chromium.launch();
{const p=await b.newPage({viewport:{width:820,height:1180}});await p.goto(H+'/science/');await p.waitForTimeout(500);
 await p.evaluate(()=>{localStorage.setItem('xx-wait-test','1');});await p.reload();await p.waitForTimeout(500);
 await p.evaluate(()=>{window.__said=[];speechSynthesis.speak=u=>__said.push(u.text);__pl.plGo(0);});await p.waitForTimeout(400);
 await p.click('[data-pl="go"]');await p.waitForTimeout(600);
 let seen=false;
 for(let k=0;k<60&&!seen;k++){const f=await p.evaluate(()=>__pl.SQ());
   if(f&&(f.s==='mcq'||f.s==='mc')){const w=await p.$$eval('#smStep .sm-o',(x,a)=>x.map((e,i)=>(e.dataset.o!=null?e.dataset.o:e.dataset.v)!==a?i:-1).filter(i=>i>=0),f.ans);
     if(w.length>=2){const os=await p.$$('#smStep .sm-o');await os[w[0]].click();await p.waitForTimeout(200);await os[w[1]].click();await p.waitForTimeout(300);seen=await p.isVisible('#ansCard');break;}}
   const b2=await p.$('#smStep button:not([disabled])');if(b2)await b2.click();await p.waitForTimeout(1500);}
 ok(seen,'space: a second wrong answer shows the answer card');
 if(seen){ok(await p.isDisabled('#ansGo'),'space: Next waits');await p.screenshot({path:'/home/claude/sp_card.png'});
  await p.waitForTimeout(3800);ok(!(await p.isDisabled('#ansGo')),'space: Next opens after 4 s');await p.click('#ansGo');ok(!(await p.isVisible('#ansCard')),'space: Next closes the card');}
 await p.close();}
{const p=await b.newPage({viewport:{width:820,height:1180}});await p.goto(H+'/math/');await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
 await p.evaluate(()=>{window.__said=[];speechSynthesis.speak=u=>__said.push(u.text);});
const st=()=>p.evaluate(()=>{const P=__isl.IP();return P?{k:P.steps[P.sx],good:P.good,ft:P.q.ft,i:P.i,steps:P.steps,tag:P.tag}:null;});
/* answer the current step; wrong=true picks a wrong option first */
const KEEP=[];
async function step(wrong){const s=await st();
  if(s.k==='mk'){let g=0;while(g++<12){const m=await p.evaluate(()=>{const P=__isl.IP();return P&&P.steps[P.sx]==='mk'&&P.mkI<P.mk.length?{id:P.mk[P.mkI][0],dec:P.dec}:null;});if(!m)break;
      if(wrong&&g===1&&m.dec.length){await p.click(`.dg-sp[data-s="${m.dec[0]}"]`);await p.waitForTimeout(80);}
      await p.click(`.dg-sp[data-s="${m.id}"]`);await p.waitForTimeout(120);}await p.waitForTimeout(1800);return s;}
  if(s.k==='fig'){if(wrong){await p.click(`.isl-fig:not([data-f="${s.ft}"]) >> nth=0`);await p.waitForTimeout(80);}await p.click(`.isl-fig[data-f="${s.ft}"]`);await p.waitForTimeout(2400);return s;}
  if(await p.$('.isl-pc')){const seq=await p.evaluate(()=>__isl.IP().bq);for(const t of seq)await p.click(`.isl-pc:not([disabled])[data-t="${t.replace(/"/g,'\\"')}"]`);await p.waitForTimeout(900);return s;}
  if(s.k==='ans'&&s.tag!=='pa'&&(s.steps.includes('mk')||s.steps.includes('plan')))KEEP.push(await p.isVisible('.isl-keep'));
  const vals=await p.$$eval('.isl-o',x=>x.map(e=>e.dataset.v));
  if(wrong){const w=vals.find(v=>v!==s.good);await p.click(`.isl-o[data-v="${w.replace(/"/g,'\\"')}"]`);await p.waitForTimeout(80);}
  await p.click(`.isl-o[data-v="${s.good.replace(/"/g,'\\"')}"]`);await p.waitForTimeout(s.k==='ans'&&s.tag!=='pa'?1700:800);return s;}
 await p.click('#tIsl');await p.waitForTimeout(400);await p.click('#islGo');await p.waitForTimeout(400);
 let seen=false;for(let g=0;g<40&&!seen;g++){const s=await st();if(!s)break;
   if(s.k==='ans'){const vals=await p.$$eval('.isl-o',x=>x.map(e=>e.dataset.v));const w=vals.filter(v=>v!==s.good);
     for(const v of w.slice(0,2)){await p.click(`.isl-o[data-v="${v.replace(/"/g,'\\"')}"]`);await p.waitForTimeout(150);}
     seen=await p.isVisible('#ansCard');break;}
   await step(false);}
 ok(seen,'math island: a second wrong answer shows the answer card');
 if(seen){await p.waitForTimeout(500);ok(await p.evaluate(()=>__said.some(t=>t.startsWith('The answer is'))),'math island: answer read aloud');await p.click('#ansGo');await p.waitForTimeout(200);ok(!!(await p.$('.hint-ring')),'math island: the right option lights up');}
 await p.close();}
await b.close();console.log(`   ${pass} passed, ${fail} failed`);process.exit(fail?1:0);})();
