/* ---------- English home, steampunk: the level as a pressure gauge with a rank name, and the Word Railway card
   (two tickets showing the next stop of the word cards and of the phrases; Go opens the railway). ---------- */
const SPRANK=['学徒','技工','工匠','机械师','工程师','发明家','大发明家','总工程师','发明大师'];
function spRank(l){return SPRANK[Math.min(SPRANK.length-1,l-1)];}
function spGauge(){const b=document.querySelector('#vHome .board');if(!b)return;let g=$('spGauge');
  if(!g){const ticks=[];for(let a=-130;a<=130;a+=26)ticks.push(`<path d="M0 -50V-41" transform="rotate(${a})"/>`);
    b.insertAdjacentHTML('afterbegin',`<svg class="sp-gauge" id="spGauge" viewBox="-62 -62 124 124" aria-hidden="true"><circle r="57" fill="#f5e9cc" stroke="#a8761f" stroke-width="7"/><circle r="57" fill="none" stroke="#f6d98a" stroke-width="1.5"/>
      <path d="M-38.3 32.1A50 50 0 1 1 38.3 32.1" fill="none" stroke="#d9cfb2" stroke-width="8"/><path id="spArc" fill="none" stroke="#4fb3a0" stroke-width="8"/>
      <g stroke="#3a2306" stroke-width="2">${ticks.join('')}</g><g class="ndl" id="spNdl"><path d="M0 6L-4 0 0 -44 4 0z" fill="#c8683a" stroke="#8f3f1c"/></g><circle r="7" fill="#a8761f" stroke="#6b4612" stroke-width="2"/>
      <text y="31" text-anchor="middle" font-size="14" font-weight="800" fill="#3a2306" id="spLv"></text></svg>`);g=$('spGauge');}
  const f=(S.stars%PER)/PER,a=-130+260*f,lvl=Math.floor(S.stars/PER)+1,r=50,rad=d=>(d-90)*Math.PI/180;
  $('spNdl').style.transform=`rotate(${a}deg)`;$('spLv').textContent='LV '+lvl;
  $('spArc').setAttribute('d',f>0.005?`M${(r*Math.cos(rad(-130))).toFixed(1)} ${(r*Math.sin(rad(-130))).toFixed(1)}A${r} ${r} 0 ${a+130>180?1:0} 1 ${(r*Math.cos(rad(a))).toFixed(1)} ${(r*Math.sin(rad(a))).toFixed(1)}`:'');
  let rk=$('spRank');if(!rk){$('hLevel').insertAdjacentHTML('afterend','<span class="sp-rank" id="spRank"></span>');rk=$('spRank');}
  rk.textContent='· '+spRank(lvl);$('hLvlNote').textContent=`${PER-S.stars%PER} ★ to Level ${lvl+1} · 下一级：${spRank(lvl+1)}`;}
function spRail(){if($('railW'))$('railW').textContent=mapNextName('w');
  if($('railP')){if(TR.p)$('railP').textContent=mapNextName('p');else $('tPP').hidden=true;}}
HOOK.home.push(spGauge,spRail);
/* v4.75: one tap on the whole railway card goes to today's stop: word cards first, then phrases once today's new words are done. */
function railGo(){HOOK.task.mnext();}   /* v5.1: phrases have their own Go (介词词组), no stops to pick */
{const rc=$('railCard');rc.classList.add('en-one');rc.setAttribute('role','button');rc.setAttribute('tabindex','0');
  rc.addEventListener('click',e=>{if(e.target.closest('.rail-t'))return;railGo();});rc.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();railGo();}});
  rc.querySelector('.rail-txt').insertAdjacentHTML('beforeend','<span class="en-rail-sub">一点就出发：今天先单词卡，做完接介词词组</span>');}
/* Try again also runs this week's top-10 missed questions; the star board opens My progress. */
HOOK.tile.redo=()=>startRound(weekTop().length?'week':'redo');
{const bd=document.querySelector('#vHome .board');if(bd){bd.classList.add('en-board');bd.setAttribute('role','button');bd.setAttribute('tabindex','0');
  bd.insertAdjacentHTML('beforeend','<span class="en-board-go">⭐ 点这里看我的进步 →</span>');
  bd.addEventListener('click',()=>$('bStats').click());bd.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();$('bStats').click();}});}}
HOOK.home.push(()=>{const n=S.misses.length,w=weekTop().length,el=$('redoNote');if(el)el.textContent=w?'本周常错 '+w+' 题':(n?n+' 题':'');document.body.classList.add('en-v2');});
