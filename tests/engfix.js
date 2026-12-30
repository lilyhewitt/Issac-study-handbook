// v4.78: word cards read aloud and Next waits; a wrong answer reads the example sentence; a stop counts even if he leaves before the result screen.
const {chromium}=require('playwright');const H='http://localhost:8767';let pass=0,fail=0;
const ok=(c,m)=>{if(c){pass++;console.log('  ok',m);}else{fail++;console.log('FAIL',m);}};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:820,height:1180}});
await p.goto(H+'/english/');await p.waitForTimeout(500);
await p.evaluate(()=>localStorage.setItem('xx-wait-test','1'));await p.reload();await p.waitForTimeout(500);
await p.evaluate(()=>{window.__said=[];speechSynthesis.speak=u=>__said.push(u.text);});
await p.evaluate(()=>__map.mapOpen('w'));await p.waitForTimeout(400);await p.click('#mGo');await p.waitForTimeout(500);
ok(await p.isDisabled('#cNext'),'a word card: Next waits');
ok(await p.evaluate(()=>__said.some(t=>/\. .+/.test(t))),'a word card reads the word and its example sentence');
await p.waitForTimeout(3200);ok(!(await p.isDisabled('#cNext')),'Next opens after 3 seconds');
await p.evaluate(()=>localStorage.removeItem('xx-wait-test'));await p.reload();await p.waitForTimeout(500);
await p.evaluate(()=>{window.__said=[];speechSynthesis.speak=u=>__said.push(u.text);});
await p.evaluate(()=>__map.mapOpen('w'));await p.waitForTimeout(400);const first=await p.textContent('#mNext');await p.click('#mGo');await p.waitForTimeout(400);
for(let i=0;i<8&&await p.isVisible('#vCard');i++){await p.click('#cNext');await p.waitForTimeout(120);}
let readEx=false;
for(let i=0;i<30&&await p.isVisible('#vQuiz');i++){await p.evaluate(()=>__said.length=0);await p.click('#opt0');await p.waitForTimeout(500);
  if(await p.$('.sheet.mid')){const said=await p.evaluate(()=>__said.join('|'));if(said&&!/^The answer is/.test(said)&&said.split(' ').length>=4)readEx=true;}
  await p.click('#bNext');await p.waitForTimeout(120);}
ok(readEx,'a wrong answer reads the example sentence');
await p.goto(H+'/english/');await p.waitForTimeout(500);await p.evaluate(()=>__map.mapOpen('w'));await p.waitForTimeout(400);
ok((await p.textContent('#mNext'))!==first,'he left before the result screen, and the next stop is unlocked');
await b.close();console.log(`   ${pass} passed, ${fail} failed`);process.exit(fail?1:0);})();
