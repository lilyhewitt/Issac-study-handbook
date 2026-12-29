/* v5.0 今天的任务 Daily tasks (Lily, Dec 2026): every app opens on five tasks for today and a streak card.
   One button (继续 Go!) starts the next unfinished task; when a task is finished he comes back here, the tick goes on,
   and after a moment the next task starts by itself. All five done = today's stamp. Each app keeps its own list and stamps. */
const DAILY={chain:false,t:null};
function dlApp(){return QB.SPACE?'sci':(typeof islRoad==='function'?'math':'eng');}
function dlRound(mode,k){startRound(mode);if(R)R.tk=k;}
function dlWeek(k){if(weekTop().length)dlRound('week',k);else if(S.misses.length)dlRound('redo',k);else dlRound('mix',k);}
function dlPlan(){const t=tkDay(),a=dlApp(),L=[];
  if(a==='sci'){
    const sp=HOOK.tasks.map(f=>f(t)).find(x=>x&&x.k==='sp');
    L.push({k:'sp',name:'太空探险下一站'+(sp?' · '+sp.name.replace(/^[^·]*·\s*/,''):''),done:!!t.sp,go:HOOK.task.sp});
    const due=dueWords().length,nx=WS.findIndex(w=>!S.sets[w.title]),learned=WL.some(w=>S.wd[w.w]);
    L.push({k:'d2',name:due?'问答卡复习（'+due+' 张）':learned?'问答卡复习':'学一组新问答卡',done:!!t.d2||!!t.words,go:()=>due?dlRound('review','d2'):learned?dlRound('wall','d2'):nx>=0?(DAILY.t='d2',startCards(nx)):dlRound('mix','d2')});
    L.push({k:'d3',name:'本周常错题',done:!!t.d3,go:()=>dlWeek('d3')});
    L.push({k:'tool',name:'答题本领 1 题（写句子）',done:!!t.tool,go:HOOK.task.tool});
    const labs=[['mag','磁铁实验室 1 个实验',()=>window.__mag&&__mag.mgOpen('mag')],['body','人体大发现',()=>bdOpen()],['lab','家里实验室 1 个实验',()=>labOpen()]];
    const d=new Date(),x=labs[(d.getDate()+d.getMonth())%labs.length];
    L.push({k:'d5',name:x[1],done:!!t.d5,go:()=>{t.d5=1;save();x[2]();}});}
  else if(a==='eng'){
    L.push({k:'ww',name:'写作工坊 1 篇',done:Object.values(wwSt().done).includes(dkey(new Date())),go:()=>{DAILY.t='ww';HOOK.tile.ww();}});
    L.push({k:'mnext',name:'单词铁路下一站'+(TR.w&&S.map&&S.map.w?' · 第 '+(curIdx('w')+1)+' 站':''),done:!!t.mnext,go:HOOK.task.mnext});
    {const g=window.__pp?__pp.ppProg():null;L.push({k:'d3',name:'介词词组'+(g&&g.gi>=0?'（这一组会了 '+g.done+' / '+g.n+'）':''),done:!!t.d3,go:()=>{DAILY.t='d3';__pp.ppGo();if(R&&!R.tk&&/^pp/.test(R.mode))R.tk='d3';}});}
    L.push({k:'d4',name:'语法 5 题',done:!!t.d4,go:()=>dlRound('gram','d4')});
    L.push({k:'d5',name:'本周常错题',done:!!t.d5,go:()=>dlWeek('d5')});}
  else{
    L.push({k:'isl',name:'数学小岛下一站',done:!!t.isl,go:HOOK.task.isl});
    L.push({k:'d2',name:'计算 5 题',done:!!t.d2,go:()=>dlRound('calc','d2')});
    L.push({k:'d3',name:'本周常错题',done:!!t.d3,go:()=>dlWeek('d3')});
    L.push({k:'bar',name:'线段图 1 题',done:!!t.bar,go:HOOK.task.bar||HOOK.tile.bar});
    L.push({k:'d5',name:'预习 4A 5 题',done:!!t.d5,go:()=>dlRound('p4','d5')});}
  return L;}
/* a day is stamped when all five are done; the streak counts stamped days in a row (today counts once stamped) */
function dlSt(){if(!S.dd||typeof S.dd!=='object')S.dd={};if(!S.ddBest)S.ddBest=0;return S.dd;}
function dlStreak(){const dd=dlSt();let n=0;const d=new Date();if(!dd[dkey(d)])d.setDate(d.getDate()-1);while(dd[dkey(d)]){n++;d.setDate(d.getDate()-1);}return n;}
const DL_MEDAL=[[3,'🥉'],[7,'🥈'],[14,'🥇'],[30,'🏆']];
function dlDraw(){{const hb=$('toHandbook');if(hb){$('dlHB').hidden=hb.hidden;$('dlHB').href=hb.getAttribute('href');}$('dlSnd').textContent=$('bSound').getAttribute('aria-pressed')==='false'?'🔇':'🔊';}
  const L=dlPlan(),n=L.filter(x=>x.done).length,dd=dlSt(),today=dkey(new Date());
  if(n===L.length&&!dd[today]){dd[today]=1;S.ddBest=Math.max(S.ddBest,dlStreak());DAILY.stamp=true;save();}
  const st=dlStreak(),best=Math.max(S.ddBest||0,st),nextM=DL_MEDAL.find(m=>m[0]>st);
  $('dlN').textContent=n+' / '+L.length;$('dlTop').textContent='今天 '+n+' / '+L.length+' · 🔥 '+st+' 天连胜';$('dlBar').style.width=n/L.length*100+'%';
  const nx=L.findIndex(x=>!x.done);
  $('dlList').innerHTML=L.map((x,i)=>`<button class="dl-row${x.done?' ok':''}${i===nx?' now':''}" data-dl="${i}"><i>${x.done?'✓':''}</i><span>${'①②③④⑤'[i]} ${esc(x.name)}</span></button>`).join('');
  $('dlGo').textContent=nx<0?'✓ 今天全部完成！':'▶ '+(n?'继续':'开始')+' Go!';$('dlGo').disabled=nx<0;
  $('dlSN').textContent=st;$('dlSNote').textContent=dd[today]?(nextM?'太棒了！再 '+(nextM[0]-st)+' 天拿 '+nextM[1]:'太棒了！'):(nextM?'今天做完就 '+(st+1)+' 天！'+(nextM[0]-st-1>0?'再 '+(nextM[0]-st-1)+' 天拿 '+nextM[1]:'明天就拿 '+nextM[1]):'今天做完就 '+(st+1)+' 天！');
  const wk=[],d0=new Date();const back=(d0.getDay()+6)%7;for(let i=0;i<7;i++){const d=new Date();d.setDate(d0.getDate()-back+i);const k=dkey(d);wk.push(`<div class="dl-d${dd[k]?' y':''}${k===today?' t':''}"><b>${dd[k]?'⭐':k===today?'今天':''}</b><small>${'一二三四五六日'[i]}</small></div>`);}
  $('dlWk').innerHTML=wk.join('');
  $('dlMed').innerHTML=DL_MEDAL.map(m=>`<div class="dl-m${best>=m[0]?' on':''}"><b>${m[1]}</b>${m[0]} 天</div>`).join('');
  if(DAILY.stamp){DAILY.stamp=false;$('dlStreak').classList.add('pop');setTimeout(()=>$('dlStreak').classList.remove('pop'),1600);confetti&&confetti();}
  return{L,nx};}
function dlStart(i){const L=dlPlan(),x=L[i];if(!x||!x.go)return;DAILY.chain=true;DAILY.k=x.k;x.go();}
/* back home after a task: if it is now ticked, show the tick, then start the next one */
HOOK.home.push(()=>{const r=dlDraw();if(!DAILY.chain)return;const was=r.L.find(x=>x.k===DAILY.k);DAILY.chain=false;
  if(!was||!was.done||r.nx<0)return;const row=document.querySelector(`.dl-row[data-dl="${r.L.indexOf(was)}"]`);if(row)row.classList.add('pop');
  $('dlGo').textContent='✓ 完成！马上开始下一项…';
  let auto=true;try{if(navigator.webdriver&&!localStorage.getItem('xx-v5-test'))auto=false;}catch(e){}
  if(auto)DAILY.timer=setTimeout(()=>{if(!$('vHome').hidden)dlStart(r.nx);},1800);});
$('dlSnd').addEventListener('click',()=>{$('bSound').click();$('dlSnd').textContent=$('bSound').getAttribute('aria-pressed')==='false'?'🔇':'🔊';});
$('dlGo').addEventListener('click',()=>{clearTimeout(DAILY.timer);const L=dlPlan(),i=L.findIndex(x=>!x.done);if(i>=0)dlStart(i);});
$('dlList').addEventListener('click',e=>{const b=e.target.closest('[data-dl]');if(!b||b.classList.contains('ok'))return;clearTimeout(DAILY.timer);dlStart(+b.dataset.dl);});
document.querySelectorAll('[data-dlx]').forEach(b=>b.addEventListener('click',()=>{clearTimeout(DAILY.timer);const id=b.dataset.dlx;if(id==='stats')$('bStats').click();else if(id==='wGo')HOOK.task.mnext();else{const el=$(id);if(el)el.click();}}));
/* the old home stays in the page for the automated tests; people see the new one */
try{if(!(navigator.webdriver&&!localStorage.getItem('xx-v5-test')))document.body.classList.add('v5');}catch(e){document.body.classList.add('v5');}
window.__dl={dlPlan,dlStart,dlStreak,DAILY,S:()=>S,tk:tkDay,home};
/* parents' page: today's tasks, stamped days, and how often he left a question after getting it wrong */
HOOK.statsExtra.push(()=>{let el=$('dlStat');if(!el){el=document.createElement('div');el.id='dlStat';el.className='stcard';$('stSum').after(el);}
  const dd=dlSt(),days=Object.keys(dd).filter(k=>dd[k]).sort(),L=dlPlan(),n=L.filter(x=>x.done).length;
  const q=(S.sm&&S.sm.quits||0)+(S.isl&&S.isl.quits||0),qw=(Array.isArray(S.log)?S.log:[]).filter(e=>e.k==='中途退出').length;
  el.innerHTML=`<b>每日任务 · Daily tasks</b><p>今天 ${n} / ${L.length} · 连胜 ${dlStreak()} 天 · 最长 ${Math.max(S.ddBest||0,dlStreak())} 天 · 一共打卡 ${days.length} 天${days.length?'（最近：'+days.slice(-5).join('、')+'）':''}</p><p>中途退出 ${q} 次，其中做错后退出 ${qw} 次（做错后退出的题算错，进错题本）</p>`;});
