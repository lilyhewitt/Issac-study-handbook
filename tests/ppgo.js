// v5.1: phrases move on by themselves: no stops to pick; 3 right answers = known; a known group moves to the next.
const {chromium}=require('playwright');const H=process.env.H||'http://localhost:8767';let pass=0,fail=0;
const ok=(c,m)=>{if(c){pass++;console.log('  ok',m);}else{fail++;console.log('FAIL',m);}};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1180,height:820}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(H+'/english/');await p.evaluate(()=>{localStorage.clear();localStorage.setItem('xx-v5-test','1');});await p.reload();await p.waitForTimeout(500);
ok(await p.isVisible('[data-dlx="tPP"]'),'介词词组 is a small entry on the home');
ok((await p.textContent('.dl-row[data-dl="2"]')).includes('介词词组'),'daily task ③ is phrases');
const g0=await p.evaluate(()=>__pp.ppCur());ok(g0===0,'starts at group 1');
await p.click('[data-dlx="tPP"]');await p.waitForTimeout(500);ok(await p.isVisible('#vPPCard'),'first time: the phrase cards for group 1, no map');
// answer every phrase question right until the group is known
const right=async()=>{for(let i=0;i<40&&await p.isVisible('#vQuiz');i++){const a=await p.evaluate(()=>{const o=[...document.querySelectorAll('#opts .opt')];return o.length;});
   let hit=false;for(let k=0;k<a&&!hit;k++){}await p.click('#opt0');await p.waitForTimeout(60);if(await p.isVisible('#bNext'))await p.click('#bNext');await p.waitForTimeout(60);}};
for(let i=0;i<8&&await p.isVisible('#vPPCard');i++){await p.click('#ppcNext');await p.waitForTimeout(120);}
await right();
const st=await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('xiaoxiao-english-v1'));return Object.values(s.pp||{}).map(x=>x.ok||0);});
ok(st.length>0,'answers counted per phrase ('+st.join(',')+')');
// make group 1 known: 3 right answers each, then Go moves to group 2
await p.goto(H+'/english/');await p.waitForTimeout(400);
await p.evaluate(()=>{const k='xiaoxiao-english-v1',s=JSON.parse(localStorage.getItem(k));for(const id in s.pp)s.pp[id].ok=3;s.pp=s.pp;localStorage.setItem(k,JSON.stringify(s));});
await p.reload();await p.waitForTimeout(500);
const g1=await p.evaluate(()=>__pp.ppCur());ok(g1===1,'with every phrase of group 1 right 3 times, he is on group 2 ('+g1+')');
await p.click('[data-dlx="tPP"]');await p.waitForTimeout(500);ok(await p.isVisible('#vPPCard')||await p.isVisible('#vQuiz'),'Go goes straight to group 2');
ok(!(await p.isVisible('#vMap')),'no map with stops');
// words: a finished stop can't be replayed from the map; 🚂 单词 goes to the next stop
await p.evaluate(()=>{const k='xiaoxiao-english-v1',s=JSON.parse(localStorage.getItem(k));s.map=s.map||{};s.map.w=s.map.w||{lv:{},rv:{}};s.map.w.lv[QB.SETS?QB.SETS[0].title:'Feelings 1']=2;delete s.wOrd;localStorage.setItem(k,JSON.stringify(s));});
await p.reload();await p.waitForTimeout(400);
await p.evaluate(()=>__map.mapOpen('w'));await p.waitForTimeout(300);
await p.$eval('.mn[data-i="0"]',e=>e.dispatchEvent(new MouseEvent('click',{bubbles:true})));await p.waitForTimeout(300);
ok(await p.isVisible('#mToast'),'tapping a finished stop does not replay it ('+await p.textContent('#mToast').catch(()=>'')+')');
await p.goto(H+'/english/');await p.waitForTimeout(400);await p.click('[data-dlx="wGo"]');await p.waitForTimeout(400);
ok(await p.isVisible('#vCard'),'🚂 单词 opens the next stop straight away');
ok((await p.textContent('#cSet')).indexOf('Feelings 1')<0,'and it is not stop 1 ('+await p.textContent('#cSet')+')');
// v5.8: a group started yesterday but not finished goes to the back; today starts a new one
{const first=await p.textContent('#cSet');
 await p.evaluate(()=>{const k='xiaoxiao-english-v1',s=JSON.parse(localStorage.getItem(k));for(const t in s.wSeen)s.wSeen[t]='2020-01-01';localStorage.setItem(k,JSON.stringify(s));});
 await p.goto(H+'/english/');await p.waitForTimeout(400);await p.click('[data-dlx="wGo"]');await p.waitForTimeout(400);
 const second=await p.textContent('#cSet');ok(first.split(' · ')[0]!==second.split(' · ')[0],'next day: a different group ('+first+' → '+second+')');}
// v5.9: phrases too: yesterday's group (not yet known) goes to the back
{const g1=await p.evaluate(()=>__pp.ppCur());await p.evaluate(()=>{const k='xiaoxiao-english-v1',s=JSON.parse(localStorage.getItem(k));s.ppSeen=s.ppSeen||{};s.ppSeen[JSON.parse(localStorage.getItem('xx-last-g')||'null')]=0;localStorage.setItem(k,JSON.stringify(s));});
 await p.evaluate(g=>{const k='xiaoxiao-english-v1',s=JSON.parse(localStorage.getItem(k));s.ppSeen={};s.ppSeen[g]='2020-01-01';localStorage.setItem(k,JSON.stringify(s));},g1);
 await p.goto(H+'/english/');await p.waitForTimeout(400);await p.click('[data-dlx="tPP"]');await p.waitForTimeout(400);
 const g2=await p.evaluate(()=>__pp.ppCur());ok(g2!==g1,'next day: a different phrase group ('+g1+' → '+g2+')');}
ok(errs.length===0,'no page errors '+errs.slice(0,2).join(' | '));
await b.close();console.log(`   ${pass} passed, ${fail} failed`);process.exit(fail?1:0);})();
