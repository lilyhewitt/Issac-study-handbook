// v5.0: daily-task home in every app: five tasks, Go starts the next one, a finished task is ticked and the next starts by itself; streak card.
const {chromium}=require('playwright');const H=process.env.H||'http://localhost:8767';let pass=0,fail=0;
const ok=(c,m)=>{if(c){pass++;console.log('  ok',m);}else{fail++;console.log('FAIL',m);}};
(async()=>{const b=await chromium.launch();
for(const app of ['science','english','math']){const p=await b.newPage({viewport:{width:1180,height:820}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto(H+'/'+app+'/');await p.evaluate(()=>{localStorage.clear();localStorage.setItem('xx-v5-test','1');});await p.reload();await p.waitForTimeout(500);
  ok(await p.isVisible('#dl'),app+': daily home is shown');
  ok((await p.$$('.dl-row')).length===5,app+': five tasks');
  ok((await p.textContent('.dl-app')).length>3,app+': app name on top ('+await p.textContent('.dl-app')+')');
  ok(await p.isVisible('#dlStreak')&&(await p.$$('.dl-d')).length===7,app+': streak card with seven days');
  ok(!(await p.isVisible('#vHome .tiles6')),app+': old big tiles are gone');
  await p.click('#dlGo');await p.waitForTimeout(700);
  ok(!(await p.isVisible('#vHome')),app+': Go starts the first task');
  // a five-question task: answer through, go home, see the tick and the next task start by itself
  await p.goto(H+'/'+app+'/');await p.waitForTimeout(500);
  const row=app==='english'?3:app==='math'?1:2;await p.click(`.dl-row[data-dl="${row}"]`);await p.waitForTimeout(500);
  for(let i=0;i<40&&await p.isVisible('#vQuiz');i++){await p.click('#opt0');await p.waitForTimeout(80);if(await p.isVisible('#bNext'))await p.click('#bNext');await p.waitForTimeout(80);}
  if(await p.isVisible('#bHome'))await p.click('#bHome');await p.waitForTimeout(300);
  ok(await p.$eval(`.dl-row[data-dl="${row}"]`,e=>e.classList.contains('ok')),app+': the finished task is ticked');
  await p.waitForTimeout(2200);ok(!(await p.isVisible('#vHome')),app+': the next task starts by itself');
  // five done = today's stamp
  await p.goto(H+'/'+app+'/');await p.waitForTimeout(400);
  if(app==='math'){await p.evaluate(()=>{const t=__dl.tk();['isl','d2','d3','bar','d5'].forEach(k=>t[k]=1);__dl.home();});await p.waitForTimeout(400);
    ok((await p.textContent('#dlSN'))==='1',app+': all five done = today stamped, 1-day streak');ok(await p.isDisabled('#dlGo'),app+': Go says all done');
    ok(await p.$eval('.dl-d.t',e=>e.classList.contains('y')),app+': today has a star');}
  // v5.3: every task goes straight into questions, no menu to choose from
  for(let i=0;i<5;i++){await p.goto(H+'/'+app+'/');await p.evaluate(()=>{const k=Object.keys(localStorage).find(k=>/^xiaoxiao-/.test(k));});await p.waitForTimeout(300);
    const r=await p.$(`.dl-row[data-dl="${i}"]:not(.ok)`);if(!r)continue;await r.click();await p.waitForTimeout(1200);
    const v=await p.evaluate(()=>[...document.querySelectorAll('section')].filter(v=>!v.hidden).map(v=>v.id).join(','));
    ok(/vQuiz|vSpQ|vIslQ|vCard|vPPCard|vBar|vWWSet|vSpell/.test(v),app+': task '+(i+1)+' opens questions ('+v+')');}
  ok(errs.length===0,app+': no page errors '+errs.slice(0,2).join(' | '));
  await p.close();}
await b.close();console.log(`   ${pass} passed, ${fail} failed`);process.exit(fail?1:0);})();
