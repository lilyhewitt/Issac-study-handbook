// v4.77: a wrong answer shows the answer card in the middle; Next waits 4 s; a right answer does not wait.
const {chromium}=require('playwright');const H='http://localhost:8767';let pass=0,fail=0;
const ok=(c,m)=>{if(c){pass++;console.log('  ok',m);}else{fail++;console.log('FAIL',m);}};
(async()=>{const b=await chromium.launch();
for(const app of ['science','english','math']){const p=await b.newPage({viewport:{width:390,height:844}});
await p.goto(H+'/'+app+'/');await p.evaluate(()=>localStorage.setItem('xx-wait-test','1'));await p.reload();await p.waitForTimeout(500);
await p.evaluate(()=>{window.__said=[];try{const o=speechSynthesis.speak.bind(speechSynthesis);speechSynthesis.speak=u=>{__said.push(u.text);};}catch(e){}});
if(app==='english')await p.click('.tile[data-mode="gram"]');else if(app==='math')await p.evaluate(()=>__isl.startRound('calc'));else await p.evaluate(()=>document.getElementById('tLife').click());
await p.waitForTimeout(500);
let wrongDone=false,rightDone=false;
for(let k=0;k<8&&!(wrongDone&&rightDone);k++){
  if(await p.isHidden('#vQuiz'))break;const n=await p.$$eval('#opts .opt',x=>x.length);try{await p.click('#opt'+(k%n),{timeout:4000});}catch(e){break;}await p.waitForTimeout(150);
  const mid=!!(await p.$('.sheet.mid'));
  if(mid&&!wrongDone){ok(await p.isDisabled('#bNext'),app+': after a wrong answer Next is locked');
    ok((await p.textContent('#fbS')).includes('The answer is'),app+': the card in the middle shows the right answer');
    await p.waitForTimeout(500);ok(await p.evaluate(()=>__said.some(t=>t.length>3)),app+': the right answer is read aloud');
    await p.keyboard.press('Enter');await p.waitForTimeout(100);ok(await p.isVisible('.sheet.mid'),app+': Enter cannot skip the wait');
    await p.waitForTimeout(4300);ok(!(await p.isDisabled('#bNext')),app+': Next opens after 4 seconds');wrongDone=true;}
  else if(!mid&&!rightDone){ok(!(await p.isDisabled('#bNext')),app+': a right answer does not wait');rightDone=true;}
  else if(mid)await p.waitForTimeout(4300);
  await p.click('#bNext');await p.waitForTimeout(250);if(await p.isHidden('#vQuiz'))break;}
ok(wrongDone,app+': saw a wrong answer');await p.close();}
await b.close();console.log(`   ${pass} passed, ${fail} failed`);process.exit(fail?1:0);})();
