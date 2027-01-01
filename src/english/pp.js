/* ---------- 介词词组: its own deck, two groups a week. Learning = cards, then "which small word is missing?".
   Review moves on as a phrase gets known: the phrase → a sentence → a short story (and "spot the wrong small word"). ---------- */
const PPD=QB.PPG||[],PPL=QB.PP||[];
function ppSt(){if(!S.pp||typeof S.pp!=='object')S.pp={};if(!S.ppg||typeof S.ppg!=='object')S.ppg={};}
function ppDue(){ppSt();const t=dkey(new Date());return PPL.filter(p=>S.pp[p.id]&&S.pp[p.id].due<=t);}
function ppNext(){ppSt();return PPD.map((g,i)=>i).filter(i=>!S.ppg[PPD[i].t]||PPL.some(p=>p.g===i&&!S.pp[p.id])).slice(0,2);}
function ppStatus(id){const s=S.pp[id];return !s?'':s.box>=4?'s2':s.box===0?'s0':'s1';}
function ppHTML(p){if(p.pre!=null)return esc(p.pre)+'<b class="pp-k">'+esc(p.key)+'</b>'+esc(p.post);const t=esc(p.id),re=new RegExp('\\b'+p.key+'\\b','g');let last=-1,m;while((m=re.exec(t)))last=m.index;
  return last<0?t:t.slice(0,last)+'<b class="pp-k">'+p.key+'</b>'+t.slice(last+p.key.length);}
function ppNote(){const d=ppDue().length,nx=ppNext();return d?`今天复习 ${d} 个`:nx.length?`下一组：${PPD[nx[0]].zh}`:'全部学完了';}
function ppView(){ppSt();show('vPP');const due=ppDue(),nx=ppNext(),learned=PPL.filter(p=>S.pp[p.id]).length,mast=PPL.filter(p=>ppStatus(p.id)==='s2').length;
  $('ppSum').innerHTML=`<div class="st-big"><b>${learned}</b> 个词组学过 · <b>${mast}</b> 个记住了</div><p class="st-sub">每组 4–7 张介词卡，句子和纸卡一样。学的时候有提示，复习时不给提示。</p>`;
  $('ppReview').disabled=!due.length;$('ppReview').textContent=due.length?`复习今天的词组（${due.length} 个）`:'今天没有要复习的词组';
  $('ppSets').innerHTML=PPD.map((g,i)=>{const done=!!S.ppg[g.t],isNext=nx.includes(i);
    return `<div class="wset${isNext?' next':''}"><div class="wset-h"><span>${i+1}. ${esc(g.t)} <small>${esc(g.zh)}</small></span>${isNext?'<span class="wt-r">下一组</span>':done?`<small>${esc(S.ppg[g.t].slice(5).replace('-','/'))} 学的</small>`:''}</div>`
      +`<div class="chips2">${PPL.filter(p=>p.g===i).map(p=>`<span class="wchip ${ppStatus(p.id)}">${ppHTML(p)}</span>`).join('')}</div>`
      +(done||isNext?`<button class="sbtn${done?' ghost':''}" data-pplearn="${i}">${done?'再看一遍':'学这一组'}</button>`:'')+'</div>';}).join('');}
let PPC=null;
function ppCards(gi){PPC={gi,i:0,list:PPL.filter(p=>p.g===gi)};show('vPPCard');ppCard();}
function ppCard(){const p=PPC.list[PPC.i],g=PPD[PPC.gi];
  $('ppcSet').textContent=`${g.t} · ${g.zh} · ${PPC.i+1}/${PPC.list.length}`;
  $('ppcWord').innerHTML=ppHTML(p);$('ppcZh').textContent=p.zh;$('ppcEx').innerHTML=p.pre!=null?'':fmt(p.ex);$('ppcEx').hidden=p.pre!=null;
  $('ppcNext').textContent=PPC.i<PPC.list.length-1?'Next 下一个':'Check! 考考自己';
  $('ppcPips').innerHTML=PPC.list.map((x,j)=>`<span class="pip ${j<PPC.i?'ok':j===PPC.i?'now':''}"></span>`).join('');window.scrollTo(0,0);
  /* v4.78: read the phrase (and its sentence) aloud; Next waits 3 s */
  clearTimeout(PPC.t);const bn=$('ppcNext');let noWait=false;try{noWait=navigator.webdriver&&!localStorage.getItem('xx-wait-test');}catch(e){}
  const say=(p.ex&&p.pre==null?p.ex:(p.t||p.w||$('ppcWord').textContent)).replace(/<[^>]*>/g,'').replace(/\*\*/g,'');setTimeout(()=>speakText(say),300);
  if(!noWait){bn.disabled=true;PPC.t=setTimeout(()=>{bn.disabled=false;},3000);}else bn.disabled=false;}
/* rounds, answers, tasks and the end of a round go through the shared app's HOOK */
HOOK.round=mode=>{
  if(/^pplearn:\d+$/.test(mode)){const gi=+mode.slice(8);ppSt();if(!S.ppg[PPD[gi].t])S.ppg[PPD[gi].t]=dkey(new Date());return QB.shuf(PPL.filter(p=>p.g===gi)).map(p=>QB.PPX.word(p));}
  if(mode==='ppall'){return QB.shuf(PPL.filter(p=>S.pp[p.id])).sort((x,y)=>(S.pp[y.id].bad||0)-(S.pp[x.id].bad||0)).slice(0,ROUND).map(p=>S.pp[p.id].box<=1?QB.PPX.word(p):QB.PPX.sentence(p));}
  if(mode==='ppreview'){const qs=[];let story=false;
    QB.shuf(ppDue()).slice(0,ROUND).forEach(p=>{const b=S.pp[p.id].box;
      if(b>=4&&!story&&PPD[p.g].story&&Math.random()<.5){story=true;qs.push(...QB.PPX.story(p.g));}
      else qs.push(b<=1?QB.PPX.word(p):QB.PPX.sentence(p));});
    const learned=PPL.filter(p=>S.pp[p.id]);
    if(learned.length>=8&&qs.length&&ppDue().some(p=>S.pp[p.id].box>=3)){const w=QB.PPX.wrong(learned);if(w)qs.push(w);}
    return qs;}
  return null;};
HOOK.answer.push((q,ok)=>{if(!q.pp)return;ppSt();const t=dkey(new Date()),s=S.pp[q.pp]||(S.pp[q.pp]={box:0,due:t,n:0,bad:0});s.n++;if(ok)s.ok=(s.ok||0)+1;
  if(ok){s.box=Math.min(s.box+1,INTV.length-1);s.due=addDays(INTV[s.box]);}else{s.bad++;s.box=0;s.due=addDays(1);}});
HOOK.side=mode=>mode==='ppall'?{label:'回首页',task:'ppall',sub:'',back:home}:mode==='ppreview'?{label:'Phrases 回介词词组',task:'pp',sub:' 答对的词组会隔更久再考，熟了会放进句子和小故事。',back:ppView}
  :/^pplearn:/.test(mode)?{label:'Phrases 回介词词组',task:'ppnew',sub:' 这几个词组过两天会再考一次。',back:ppView}:null;
HOOK.tasks.push(t=>{const due=ppDue().length;
  if(due||t.pp)return {k:'pp',name:'复习今天的词组 · Phrases'+(due?'（'+due+' 个）':''),done:!due&&!!t.pp};
  const thisWeek=Object.values(S.ppg||{}).filter(d=>d>=addDays(-6)).length;
  if(t.ppnew||(thisWeek<2&&ppNext().length))return {k:'ppnew',name:'学一组新词组 · New phrases',done:!!t.ppnew};
  return null;});
HOOK.task.pp=()=>{if(ppDue().length)startRound('ppreview');else ppView();};
HOOK.task.ppnew=()=>{const nx=ppNext();if(nx.length)ppCards(nx[0]);else ppView();};
$('ppBack').addEventListener('click',home);
$('ppReview').addEventListener('click',()=>{if(ppDue().length)startRound('ppreview');});
$('ppSets').addEventListener('click',e=>{const b=e.target.closest('[data-pplearn]');if(b)ppCards(+b.dataset.pplearn);});
$('ppcQuit').addEventListener('click',()=>{try{speechSynthesis.cancel();}catch(e){}if(typeof mapBack==='function'&&mapBack())return;ppView();});
$('ppcSay').addEventListener('click',()=>{const p=PPC.list[PPC.i];speakText(`${p.id}. ${p.ex.replace(/\*\*/g,'')}`);});
$('ppcNext').addEventListener('click',()=>{if(PPC.i<PPC.list.length-1){PPC.i++;ppCard();}else startRound('pplearn:'+PPC.gi);});

/* Home: six square tiles. Word cards, phrases and try-again open from their tile; Words is a round with spell-it mixed in. */
function tileNotes(){const pd=ppDue().length;$('ppNote').textContent=pd?`今天复习 ${pd} 个`:'';}
HOOK.tile.pp=ppView;HOOK.home.push(tileNotes);

HOOK.fill.push(t=>PPL.some(p=>(S.pp||{})[p.id])?{k:'ppall',name:'复习学过的词组 · Phrase review',done:!!t.ppall}:null);
HOOK.task.ppall=()=>startRound('ppall');

/* v5.1 (Lily): no picking stops. 介词词组 Go remembers where he is and moves on by itself.
   A phrase is known after 3 right answers; a group is done when all its phrases are known. */
const PP_KNOW=3;
/* answers he got right before v5.1 count too: each step up the review ladder was a right answer */
function ppOk(id){const x=(S.pp||{})[id];if(!x)return 0;return Math.max(x.ok||0,x.box||0);}
function ppKnown(id){return ppOk(id)>=PP_KNOW;}
/* v5.9 (Lily): a new day brings a new phrase group too. Groups go in ppOrd order; a group practised on an earlier day
   and still not known moves to the back (it comes round again), so each day starts a group he did not do yesterday. */
function ppOrd(){if(!Array.isArray(S.ppOrd)||S.ppOrd.length!==PPD.length)S.ppOrd=PPD.map((g,i)=>i);return S.ppOrd;}
function ppOpen(gi){return PPL.some(p=>p.g===gi&&!ppKnown(p.id));}
function ppCur(){ppSt();const o=ppOrd(),j=o.findIndex(gi=>ppOpen(gi));return j<0?-1:o[j];}
function ppFresh(){if(!S.ppSeen||typeof S.ppSeen!=='object')S.ppSeen={};const today=dkey(new Date()),o=ppOrd(),gi=ppCur();if(gi<0)return;
  const seen=S.ppSeen[gi];if(seen&&seen!==today){const others=o.filter(g=>g!==gi&&ppOpen(g)&&(!S.ppSeen[g]||S.ppSeen[g]===today));
    if(others.length){o.splice(o.indexOf(gi),1);o.push(gi);delete S.ppSeen[gi];save();}}}
function ppMark(gi){if(!S.ppSeen||typeof S.ppSeen!=='object')S.ppSeen={};if(!S.ppSeen[gi]){S.ppSeen[gi]=dkey(new Date());save();}}
function ppProg(){const gi=ppCur();if(gi<0)return{gi,done:PPL.length,n:PPL.length};const L=PPL.filter(p=>p.g===gi);return{gi,done:L.filter(p=>ppKnown(p.id)).length,n:L.length};}
function ppGo(){ppSt();if(ppDue().length>=3)return startRound('ppreview');
  ppFresh();const gi=ppCur();if(gi<0)return startRound('ppall');ppMark(gi);if(!S.ppg[PPD[gi].t])return ppCards(gi);startRound('ppgo:'+gi);}
HOOK.round=(function(old){return function(mode){if(/^ppgo:\d+$/.test(mode)){const gi=+mode.slice(5);
    let L=QB.shuf(PPL.filter(p=>p.g===gi&&!ppKnown(p.id)));const nx=[];
    if(false)L=L.concat(QB.shuf(nx).slice(0,4-L.length));
    return L.slice(0,8).map(p=>ppOk(p.id)>=2?QB.PPX.sentence(p):QB.PPX.word(p));}
  return old?old(mode):undefined;};})(HOOK.round);
HOOK.side=(function(old){return function(mode){if(/^ppgo:/.test(mode)||/^pplearn:/.test(mode)||mode==='ppreview'){const g=ppProg();
    return{label:'介词词组 继续 →',task:'pp',back:ppGo,sub:g.gi<0?' 全部词组都会了！':` 这一组「${PPD[g.gi].zh||PPD[g.gi].t}」会了 ${g.done} / ${g.n} 个（每个答对 3 次就算会）。`};}
  return old?old(mode):null;};})(HOOK.side);
HOOK.task.pp=()=>{if(ppDue().length)startRound('ppreview');else ppGo();};HOOK.task.ppnew=ppGo;HOOK.tile.pp=ppGo;
window.__pp={ppGo,ppCur,ppProg,ppKnown};
