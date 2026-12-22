'use strict';
/* Тренажёр по физике (механика и электродинамика): порядок задач — тема → идея → от простого к сложному. */
const $=(s,r=document)=>r.querySelector(s);
function h(tag,at,...ch){const e=document.createElement(tag);
  if(at)for(const k in at){const v=at[k];if(v==null||v===false)continue;
    if(k==='class')e.className=v;else if(k==='style')e.style.cssText=v;
    else if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else e.setAttribute(k,v===true?'':v);}
  for(const c of ch.flat(9)){if(c==null||c===false||c==='')continue;e.append(c.nodeType?c:document.createTextNode(String(c)));}
  return e;}
function svg(tag,at,...ch){const e=document.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const k in at||{}){if(k.startsWith('on'))e.addEventListener(k.slice(2),at[k]);else e.setAttribute(k,at[k]);}
  for(const c of ch){if(c!=null)e.append(c.nodeType?c:document.createTextNode(String(c)));}return e;}
let toastT=0;
function toast(t){let e=$('.toast');if(!e){e=h('div',{class:'toast',role:'status'});document.body.append(e);}e.textContent=t;e.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>{e.hidden=true;},2600);}

/* ---------- state ---------- */
const KEY='mech1';
const DEF=()=>({v:1,name:'',set:{lvl:'B',lang:'all',ideas:1,light:0,zoom:1,goal:5,onb:0,big:1,sub:'m'},p:{},log:{},cur:null,last:null,cs:{},ls:{},sess:null,upd:0});
function load(){try{const x=JSON.parse(localStorage.getItem(KEY)||'null');if(x&&x.v===1){const d=DEF();return Object.assign(d,x,{set:Object.assign(d.set,x.set||{})});}}catch(e){}return DEF();}
let S=load();S.name=SITE.name;let VIEW=null,saveT=0;
function save(){clearTimeout(saveT);saveT=setTimeout(()=>{try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}},120);}
const prog=()=>(VIEW||S).p;
const today=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5);
const dayStr=d=>{const x=new Date(d*864e5);return x.getUTCDate()+'.'+String(x.getUTCMonth()+1).padStart(2,'0');};
const fmtT=s=>{s=Math.max(0,Math.round(s));const m=Math.floor(s/60);return (m>=60?Math.floor(m/60)+':'+String(m%60).padStart(2,'0'):String(m))+':'+String(s%60).padStart(2,'0');};
const fmtH=s=>s>=3600?(s/3600).toFixed(1).replace('.',',')+' ч':Math.round(s/60)+' мин';

/* ---------- catalogue ---------- */
let T=[],BL={},IDEAS=[],PR=[],BY={},PGA={},PGE={},PGR={},PGO={},PGH={},PGV={},PGL={},PGK={},PGZ={},PGI={},FM={},SC={};
/* четыре раздела в одном каталоге: индексы задач и тем общие, списки по разделам лежат в SB */
const SUBN={m:'Механика',e:'Электродинамика',t:'Термодинамика',o:'Оптика'},SB={m:{T:[],I:[],P:[]},e:{T:[],I:[],P:[]},t:{T:[],I:[],P:[]},o:{T:[],I:[],P:[]}};
const SUBSH={m:'Механика',e:'Электро',t:'Термо',o:'Оптика'},SUBS=()=>['m','e','t','o'].filter(v=>SB[v].P.length),SUBO=()=>SUBS().map(v=>[v,h('span',null,h('span',{class:'lfull'},SUBN[v]),h('span',{class:'lsh'},SUBSH[v]))]);
function build(ix,sb){if(ix.S)Object.assign(PGZ,ix.S);if(ix.I)Object.assign(PGI,ix.I);if(sb==='e'){PGE=ix.A;PGR=ix.R||{};}else if(sb==='t'){PGH=ix.A;PGV=ix.R||{};}else if(sb==='o'){PGL=ix.A;PGK=ix.R||{};}else{PGA=ix.A;PGO=ix.O||{};}Object.assign(FM,ix.F);
  ix.T.forEach((t,n)=>{const ti=T.length,tp={i:ti,no:n+1,sub:sb,name:t[0],blocks:t[1]};T.push(tp);SB[sb].T.push(tp);t[1].forEach((c,k)=>{BL[c]={code:c,name:ix.B[c],t:ti,k,sub:sb,list:[]};IDEAS.push(c);SB[sb].I.push(c);});});
  ix.P.forEach(a=>{const i=PR.length,p={i,sub:sb,id:a[0],b:a[1],lv:a[2],tier:a[3],src:a[4],title:a[5],lang:a[6],twin:a[7],star:a[8],steps:a[9],bo:a[10],sim:a[11]};
    p.t=BL[p.b].t;p.j=BL[p.b].list.length;BL[p.b].list.push(i);PR.push(p);SB[sb].P.push(p);BY[p.id]=p;});}
const sub=()=>{const v=S.set.sub;return (v==='e'||v==='t'||v==='o')&&SB[v].P.length?v:'m';};
const TS=()=>SB[sub()].T,IS=()=>SB[sub()].I,PS=()=>SB[sub()].P;
const tl=ti=>(T[ti].sub!==sub()?SUBN[T[ti].sub]+' · ':'')+'Тема '+T[ti].no+'. '+T[ti].name;
/* книга задачи: a, e, h — сборники «по идеям» (механика, электромагнетизм, термодинамика), o — Овчинкин (механика), r — сборник МФТИ, часть 2, v — Овчинкин (термодинамика), l — сборник «по идеям» (оптика), k — сборник МФТИ, часть 2 (оптика) */
const BK={M:'a',E:'e',e:'r',T:'h',t:'v',O:'l',o:'k',s:'z'},bkOf=p=>BK[p.id[0]]||'o';
const isA=p=>p.id[0]==='M'||p.id[0]==='E'||p.id[0]==='T'||p.id[0]==='O'||p.id[0]==='N'; /* N — задачи самого тренажёра: текст набран (t), рисунок svg */
const numOf=p=>p.id[0]==='e'||p.id[0]==='t'||p.id[0]==='o'||p.id[0]==='s'?p.id.slice(1):p.id;
const nameOf=p=>isA(p)?p.id:(p.id[0]==='e'?'Эл. ':p.id[0]==='t'?'Терм. ':p.id[0]==='o'?'Опт. ':p.id[0]==='s'?'Сав. ':'Овч. ')+numOf(p)+(p.star?'*':'');
const srcOf=p=>isA(p)?p.src:p.id[0]==='s'?'Савченко, 2008 · §'+numOf(p).split('.').slice(0,2).join('.'):p.id[0]==='e'?'Сборник МФТИ, часть 2 · §'+numOf(p).split('.')[0]:p.id[0]==='t'?'Овчинкин, 2013 · термодинамика, §'+numOf(p).split('.')[0]:p.id[0]==='o'?'Сборник МФТИ, часть 2 · оптика, §'+numOf(p).split('.')[0]:'Овчинкин, 2013 · §'+p.id.split('.')[0];
const LV={A:['A'],B:['A','B'],C:['A','B','C']};
function ok(p){const s=S.set;return LV[s.lvl].includes(p.lv)&&(s.lang==='all'||p.lang===s.lang);}
const avail=code=>BL[code].list.filter(i=>ok(PR[i]));
const solved=r=>!!r&&(r.s==='e'||r.s==='h');
const isOpen=i=>{const r=prog()[PR[i].id];return !r||!r.s||r.s==='k';};
function ideaStat(code){if(SC[code])return SC[code];const L=avail(code),P=prog(),half=Math.floor((L.length-1)/2);let sol=0,fail=0,any=0,top=false;const ms=[];
  L.forEach((i,k)=>{const r=P[PR[i].id];if(!r||!r.s)return;any++;if(solved(r)){sol++;if(k>=half)top=true;}if(r.s==='f')fail++;if(r.s!=='k')ms.push({r,k});});
  ms.sort((a,b)=>(a.r.upd||0)-(b.r.upd||0));const n=ms.length;
  const two=n>=2&&ms[n-1].r.s==='e'&&ms[n-2].r.s==='e'&&ms[n-1].k>=half;
  const done=L.length>0&&(sol===L.length||two||(sol>=Math.min(3,L.length)&&top));
  return SC[code]={n:L.length,sol,fail,any,done,state:done?'done':any?'work':'new'};}
function topicStat(ti){let n=0,e=0,hh=0,f=0;const P=prog();for(const c of T[ti].blocks)for(const i of avail(c)){n++;const r=P[PR[i].id];if(r){if(r.s==='e')e++;else if(r.s==='h')hh++;else if(r.s==='f')f++;}}
  const st=T[ti].blocks.map(c=>ideaStat(c));const live=st.filter(s=>s.n>0);
  return {n,e,h:hh,f,done:live.length>0&&live.every(s=>s.done),work:st.some(s=>s.any>0)};}

/* ---------- recommender ---------- */
function firstOpenFrom(L,a,dir){dir=dir||1;for(let k=a;k>=0&&k<L.length;k+=dir)if(isOpen(L[k]))return L[k];return null;}
function nextIdea(code){const ID=SB[BL[code].sub].I,a=ID.indexOf(code);for(let d=1;d<=ID.length;d++){const c=ID[(a+d)%ID.length];if(ideaStat(c).done)continue;const i=firstOpenFrom(avail(c),0);if(i!=null)return i;}return null;}
function suggest(id){const p=BY[id],P=prog(),r=P[id],m=r&&r.s,L=avail(p.b),pos=L.indexOf(p.i);
  let aft=pos>=0?pos+1:L.findIndex(i=>i>p.i);if(aft<0)aft=L.length;const bef=pos>=0?pos-1:aft-1;
  const out=[],add=(i,why)=>{if(i!=null&&i!==p.i&&!out.some(o=>o.i===i))out.push({i,why});};
  const st=ideaStat(p.b);
  if(m==='e'){
    if(st.done)add(nextIdea(p.b),'Идея закрыта. Дальше новая идея.');
    else{const step=Math.max(2,Math.ceil((L.length-aft)/3));add(firstOpenFrom(L,Math.min(aft+step-1,L.length-1)),'Легко. Пропускаем похожие и берём задачу посложнее на ту же идею.');}
    add(firstOpenFrom(L,aft),'Следующая по порядку на ту же идею.');add(nextIdea(p.b),'Перейти к следующей идее.');
  }else if(m==='h'){
    add(firstOpenFrom(L,aft),'Закрепляем: следующая задача на ту же идею.');add(nextIdea(p.b),'Перейти к следующей идее.');
  }else if(m==='f'){
    add(firstOpenFrom(L,bef,-1),'Шаг назад: задача проще на ту же идею.');
    for(const b of p.bo){const q=BY[b];if(q&&!solved(P[b])){add(q.i,'Опорная задача: на ней держится эта.');break;}}
    for(const c of p.steps){if(BL[c]&&!ideaStat(c).done){add(firstOpenFrom(avail(c),0),'Сначала опорная идея, которая нужна в этой задаче.');break;}}
    for(const s of p.sim){const q=BY[s];if(q&&isOpen(q.i)){add(q.i,'Похожая задача.');break;}}
    add(firstOpenFrom(L,aft),'Соседняя задача на ту же идею.');add(nextIdea(p.b),'Перейти к следующей идее.');
  }else{add(firstOpenFrom(L,aft),'Следующая по порядку на ту же идею.');add(nextIdea(p.b),'Перейти к следующей идее.');}
  return out.slice(0,3);}
function dueList(){const t=today(),P=prog();return PR.filter(p=>{const r=P[p.id];return r&&r.due&&r.due<=t;}).sort((a,b)=>P[a.id].due-P[b.id].due);}
function recommend(){
  const sb=sub(),own=id=>id&&BY[id]&&BY[id].sub===sb?id:null,c0=own(S.cs[sb])||own(S.cur),l0=own(S.ls[sb])||own(S.last);
  if(c0&&!(prog()[c0]||{}).s&&ok(BY[c0]))return{i:BY[c0].i,why:'Вы остановились на этой задаче.'};
  if(l0){const s=suggest(l0);if(s.length)return s[0];}
  for(const c of IS()){if(ideaStat(c).done)continue;const i=firstOpenFrom(avail(c),0);if(i!=null)return{i,why:'Первая нерешённая задача по порядку.'};}
  return null;}

/* ---------- timer ---------- */
const TM={id:null,acc:0,t0:0,run:false,iv:0,auto:false};
function tmSec(){return TM.acc+(TM.run?(Date.now()-TM.t0)/1000:0);}
function tmDraw(){const e=$('#timer');if(!e)return;e.textContent=fmtT(tmSec());e.classList.toggle('off',!TM.run);const b=$('#tmbtn');if(b)b.textContent=TM.run?'Пауза':'Пуск';}
function tmStart(id){clearInterval(TM.iv);TM.id=id;TM.acc=0;TM.t0=Date.now();TM.run=true;TM.iv=setInterval(tmDraw,1000);tmDraw();}
function tmToggle(){if(!TM.id)return;if(TM.run){TM.acc=tmSec();TM.run=false;}else{TM.t0=Date.now();TM.run=true;if(!TM.iv)TM.iv=setInterval(tmDraw,1000);}tmDraw();}
function tmTake(){const s=Math.min(Math.round(tmSec()),3*3600);TM.acc=0;TM.run=false;tmDraw();return s;}
function tmOff(){clearInterval(TM.iv);TM.iv=0;TM.run=false;TM.id=null;TM.acc=0;}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&TM.run){tmToggle();TM.auto=true;}else if(!document.hidden&&TM.auto){TM.auto=false;tmToggle();}});

/* ---------- marking ---------- */
const MK=[['e','Решил легко'],['h','Решил с трудом'],['f','Не решил'],['k','Пропустить']];
const MKN={e:'решена легко',h:'решена с трудом',f:'не решена',k:'пропущена'};
function mark(id,m){if(VIEW)return;const t=today(),r=S.p[id]||(S.p[id]={}),el=TM.id===id?tmTake():0;
  r.t=(r.t||0)+el;if(m!=='k')r.n=(r.n||0)+1;r.s=m;r.d=t;r.upd=Date.now();
  if(m==='e')r.due=0;else if(m==='h')r.due=t+10;else if(m==='f')r.due=t+3;
  const lg=S.log[t]||(S.log[t]=[0,0]);if(m!=='k')lg[0]++;lg[1]+=el;
  S.last=id;if(BY[id])S.ls[BY[id].sub]=id;S.upd=Date.now();if(S.sess&&!S.sess.done&&S.sess.ids.includes(id))S.sess.res[id]=m;
  SC={};save();push(id);push('m_meta');drawNav();}

/* ---------- content ---------- */
const CC={},IMG={};
function loadIdea(code){const f=FM[code];return CC[f]||(CC[f]=fetch('d/'+(typeof f==='string'?f:'c'+String(f).padStart(2,'0'))+'.json').then(r=>{if(!r.ok)throw new Error(r.status);return r.json();}).catch(e=>{delete CC[f];throw e;}));}
function loadImg(u){return IMG[u]||(IMG[u]=new Promise((res,rej)=>{const im=new Image();im.onload=()=>res(u);im.onerror=()=>{delete IMG[u];rej(new Error('img'));};im.src=u;}));}
const REF={o:338,a:527,e:527,r:482,h:527,v:338,l:527,k:482,z:372,i:317},BASEW={o:640,a:820,e:820,r:780,h:820,v:640,l:820,k:780,z:760,i:600};
/* решения: sol/manifest.json перечисляет источники sol/*.json и id задач в каждом (ids); задача загружает только файлы со своими решениями; рисунки лежат в загрузках, sol/assets.json сопоставляет путь из записи с адресом */
let SOLM=null;const SOLF={};
const solMan=()=>SOLM||(SOLM=(async()=>{const am=fetch('sol/assets.json').then(r=>r.ok?r.json():{}).catch(()=>({})),mm=fetch('sol/manifest.json').then(r=>{if(!r.ok)throw new Error(r.status);return r.json();});
  const [map,man]=await Promise.all([am,mm]),idx={};
  for(const s of man.sources||[])for(const id of s.ids||[])(idx[id]||(idx[id]=new Set())).add(s);
  return {map,man,idx};})().catch(e=>{SOLM=null;throw e;}));
const solFile=(s,map)=>SOLF[s.file]||(SOLF[s.file]=fetch(s.file).then(r=>{if(!r.ok)throw new Error(r.status);return r.json();}).then(arr=>{const by={};
  for(const r of arr){const figs={};for(const k in r.figs||{}){const v=String(r.figs[k]),j=v.indexOf('#');figs[k]=j<0?(map[v]||v):(map[v.slice(0,j)]||v.slice(0,j))+v.slice(j);}(by[r.id]||(by[r.id]=[])).push(Object.assign({},r,{figs,src:r.src||s.label||''}));}
  return by;}).catch(e=>{delete SOLF[s.file];return {};}));
async function solFor(id){const {map,man,idx}=await solMan(),has=idx[id];
  const [bys,um]=await Promise.all([Promise.all((man.sources||[]).filter(s=>!s.ids||(has&&has.has(s))).map(s=>solFile(s,map))),usolAll().catch(()=>({}))]);
  const r=bys.flatMap(b=>b[id]||[]);return um[id]?[usolRec(um[id]),...r]:r;}
setTimeout(()=>solMan().catch(()=>{}),0); /* список решений (manifest, ~20 КБ) грузится сразу, чтобы кнопка «Решение» появлялась без задержки */
/* все решения сразу (для проверки) */
const SOL=async()=>{const {map,man}=await solMan(),bys=await Promise.all((man.sources||[]).map(s=>solFile(s,map))),by={};
  for(const b of bys)for(const id in b)(by[id]||(by[id]=[])).push(...b[id]);return by;};
function solBlock(p,tok){const sl=h('div'),tl=h('div'),w=h('div',{class:'solw'},sl,tl),alive=()=>tok===RT;let shown=false;
  const show=recs=>{if(shown||!alive())return;shown=true;solUI(sl,p,tok,recs);};
  /* кнопка появляется сразу, как только по manifest видно, что решение есть; сам файл решения грузится следом */
  solMan().then(({man,idx})=>{if(!alive())return;const all=man.sources||[],has=idx[p.id];
    if(has&&has.size)return show();
    if(all.some(s=>!s.ids))solFor(p.id).then(r=>{if(r.length)show(r);});}).catch(()=>{});
  usolAll().then(m=>{if(m[p.id])show();}).catch(()=>{});
  /* тренер (владелец и редакторы страницы) может добавить, изменить или удалить своё решение */
  const redo=()=>{if(!alive())return;sl.replaceChildren();shown=false;solMan().then(({idx})=>{if((idx[p.id]&&idx[p.id].size)||USM[p.id])show();}).catch(()=>{if(USM[p.id])show();});};
  usolCan().then(ok=>{if(ok&&alive())usolTools(tl,p,alive,redo);});
  return w;}
function solUI(w,p,tok,recs){const alive=()=>tok===RT;
    const panel=h('div',{class:'solp',id:'solp'}),gv=h('span',{class:'gv'},'показать'),sm=h('small',null,'загружается…');panel.hidden=true;let done=false,failed=false;
    const btn=h('button',{class:'gr chev',type:'button','aria-expanded':'false','aria-controls':'solp',onclick:()=>{const open=panel.hidden;panel.hidden=!open;btn.setAttribute('aria-expanded',String(open));btn.classList.toggle('on',open);gv.textContent=open?'скрыть':'показать';
      if(open&&!done)draw();}},
      h('span',{class:'gt'},h('b',null,'Решение'),sm),gv);
    const label=()=>{sm.textContent=recs.map(r=>r.src+(r.kind==='full'?' · полное решение':' · только ответ')).join('; ');};
    const load=()=>{failed=false;solFor(p.id).then(r=>{if(!alive())return;if(!r.length){failed=true;sm.textContent='не загрузилось — откройте ещё раз';}else{recs=r;label();}
      if(!panel.hidden&&!done)draw();});};
    const draw=()=>{if(!recs){panel.replaceChildren(h('div',{class:'solo'},failed?'Не удалось загрузить решение. Проверьте интернет — загрузка начнётся снова.':'Решение загружается…'));if(failed)load();return;}
      panel.replaceChildren();done=!!window.renderSolution;
      const items=recs.map((r,i)=>{const el=h('div',{class:'sol'}),orig=h('div',{class:r.user?'solo usr':'solo'}),k='s-'+r.id+'-'+i,tr=h('div',{class:'solt',lang:'ru'});tr.hidden=true;
        try{if(window.renderSolution)window.renderSolution(r,orig,{safe:!!r.user});else orig.textContent='Оформление решения ещё не загрузилось. Закройте и откройте решение снова.';}catch(e){orig.textContent='Не удалось показать решение.';}
        let started=false;const start=force=>trBind(v,k,j=>trSolWork(j,r),force,alive),v=trView(()=>start(true),()=>{const j=TRJ[k];if(j&&!j.end)j.ac.abort();});v.figs=r.figs;tr.append(v.el);
        if(recs.length>1)el.append(h('div',{class:'ul',style:'text-transform:none;letter-spacing:0;font-size:14px;margin:'+(i?'22px':'4px')+' 0 0'},r.src));el.append(orig,tr);panel.append(el);
        if(DL)el.append(h('div',{class:'row udl'},h('button',{class:'btn sm',type:'button',onclick:()=>solSave(p,r)},'Скачать решение (.md)')));
        return {set(ru){if(solRu(r))return;orig.hidden=ru;tr.hidden=!ru;if(ru&&!started){started=true;start(false);}}};});
      const en=recs.filter(r=>!solRu(r));
      const bar=h('div',{class:'trbar'});bar.hidden=true;panel.prepend(bar);
      const setL=l=>{S.set.trs=l==='ru'?1:0;S.upd=Date.now();save();items.forEach(x=>x.set(l==='ru'));};
      const showBar=()=>{if(!alive()||TROFF||!bar.hidden)return;bar.append(ic('tr'),h('span',null,'Язык решения'),seg([['en','English'],['ru','Русский']],S.set.trs?'ru':'en',setL,'Язык решения'));bar.hidden=false;if(S.set.trs)items.forEach(x=>x.set(true));};
      if(en.length){trSmp().then(s=>{if(s)showBar();});Promise.all(recs.map((r,i)=>solRu(r)?null:trGet('s-'+r.id+'-'+i))).then(cs=>{if(cs.some(Boolean))showBar();});}};
    w.append(h('div',{class:'gl solb'},btn,panel));
    if(recs)label();else load();}
/* ---------- свои решения тренера: общая база (db, коллекция usol — читают все, пишут владелец и редакторы), рисунки в загрузках (assets) ---------- */
let USOL=null,UCAN=null,UCANV=false;const USM={};
const ukey=id=>String(id).replace(/[^\w-]/g,'-');
const BU=u=>String(u).replace(/^\/_blob\//,SITE.blob);
const ufigs=f=>{const o={};for(const k in f||{})if(/^\d+$/.test(k)&&/^\/_blob\/[0-9a-f]{8,64}$/.test(String(f[k])))o[k]=String(f[k]);return o;};
const uclean=v=>({id:v.id,answer:String(v.answer||'').slice(0,4000),text:String(v.text||'').slice(0,60000),figs:ufigs(v.figs),upd:+v.upd||0});
const usolAll=()=>USOL||(USOL=(async()=>{const db=await capU('db');if(!db)return USM;
  try{const s=await tmo(db.collection('usol').get(),10000);for(const ds of s.docs){const v=ds.data();if(v&&typeof v.id==='string'&&BY[v.id]&&(v.text||v.answer))USM[v.id]=uclean(v);}}catch(e){USOL=null;}
  return USM;})());
const usolCan=()=>UCAN||(UCAN=capU('user').then(u=>u&&u.canEdit?u.canEdit():false).then(v=>{UCANV=!!v;if(UCANV){if(['me','works','students','more','home','stats'].includes(cur()))route();else drawNav();}return UCANV;}).catch(()=>false));
const usolRec=d=>({id:d.id,src:'Решение тренера',kind:String(d.text||'').trim()?'full':'answer',answer:d.answer||'',hint:'',text:d.text||'',figs:Object.assign({},d.figs||{}),user:1});
function solMdText(p,r){const abs=u=>{try{return new URL(BU(u).split('#')[0],location.href).href;}catch(e){return String(u);}};
  const t=String(r.text||'').replace(/^\s*\[\[fig:([\d.]+)\]\]\s*$/gm,(_,n)=>r.figs&&r.figs[n]?(String(r.figs[n])[0]==='<'?r.figs[n]:'![Рис. '+n+']('+abs(r.figs[n])+')'):'');
  return '# '+p.id+(p.src?' · '+p.src:'')+'\n\n'+(p.title?p.title+'\n\n':'')+'Источник решения: '+(r.src||'')+'\n\n'+(r.answer?'**Ответ:** '+r.answer+'\n\n':'')+t+'\n';}
async function solSave(p,r){if(!DL)return;try{await DL.save({filename:'solution-'+ukey(p.id)+'.md',data:solMdText(p,r)});}catch(e){toast('Файл не сохранён.');}}
async function usolPut(d){const db=await capU('db');if(!db)throw new Error('nodb');await tmo(db.doc('usol/'+ukey(d.id)).set(d),15000);USM[d.id]=d;}
async function usolDel(id){const db=await capU('db');if(!db)throw new Error('nodb');await tmo(db.doc('usol/'+ukey(id)).delete(),15000);delete USM[id];}
/* фото с телефона уменьшается до 1800 px по длинной стороне и сохраняется как JPEG */
async function usolImg(f){let blob=f;try{const bmp=await createImageBitmap(f),k=Math.min(1,1800/Math.max(bmp.width,bmp.height));
    if(k<1||f.size>500e3||!/image\/(jpeg|png|webp)/.test(f.type)){const cv=document.createElement('canvas');cv.width=Math.max(1,Math.round(bmp.width*k));cv.height=Math.max(1,Math.round(bmp.height*k));
      const g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,cv.width,cv.height);g.drawImage(bmp,0,0,cv.width,cv.height);const b=await new Promise(r=>cv.toBlob(r,'image/jpeg',.86));if(b)blob=b;}}catch(e){}
  const as=await capU('assets');if(!as)throw new Error('noassets');const r=await as.upload(blob);return r&&r.id?'/_blob/'+r.id:null;}
function usolTools(box,p,alive,redo){const draw=()=>{if(!alive())return;const has=!!USM[p.id];
    box.replaceChildren(h('div',{class:'row utools'},h('button',{class:'btn sm',type:'button',onclick:()=>usolEditor(box,p,alive,()=>{draw();redo();},draw)},has?'Изменить своё решение':'Добавить своё решение'),
      h('span',{class:'sm mut'},has?'Ваше решение видят все ученики.':'Кнопку видите только вы как тренер.')));};
  usolAll().then(draw,draw);}
function usolEditor(box,p,alive,saved,cancel){const cur0=USM[p.id]||null,dk='mech-usd-'+p.id;let st=null;
  try{st=JSON.parse(localStorage.getItem(dk)||'null');}catch(e){}
  const fromDraft=!!(st&&typeof st.text==='string');if(!fromDraft)st={answer:cur0?cur0.answer:'',text:cur0?cur0.text:'',figs:Object.assign({},cur0?cur0.figs:{})};st.figs=ufigs(st.figs);
  const ans=h('input',{class:'uin',type:'text',id:'uans',placeholder:'Например: $v=\\sqrt{2gh}$',autocomplete:'off'});ans.value=st.answer||'';
  const ta=h('textarea',{class:'uta',id:'utext',rows:'12',placeholder:'Текст решения. Формулы: $...$ в строке, $$...$$ отдельной строкой. Можно вставить фото решения из буфера или кнопкой «Рисунок».'});ta.value=st.text||'';
  const pv=h('div',{class:'solo upv'}),note=h('span',{class:'sm mut',role:'status'},fromDraft?'Восстановлен несохранённый черновик.':'');
  const keep=()=>{st.answer=ans.value;st.text=ta.value;try{localStorage.setItem(dk,JSON.stringify(st));}catch(e){}};
  let pt=0;const prev=()=>{clearTimeout(pt);pt=setTimeout(()=>{if(!pv.isConnected)return;const r=usolRec({id:p.id,answer:ans.value,text:ta.value,figs:st.figs});
    if(!ans.value.trim()&&!ta.value.trim()){pv.textContent='Здесь появится решение в том виде, в каком его увидят ученики.';return;}
    try{if(window.renderSolution)window.renderSolution(r,pv,{safe:true});else pv.textContent=ta.value;}catch(e){pv.textContent=ta.value;}},250);};
  const ins=(a,b)=>{const s=ta.selectionStart??ta.value.length,e=ta.selectionEnd??s,v=ta.value,mid=v.slice(s,e);ta.value=v.slice(0,s)+a+mid+(b||'')+v.slice(e);const c=s+a.length+mid.length;ta.focus();ta.setSelectionRange(mid?c+(b||'').length:s+a.length,mid?c+(b||'').length:s+a.length);keep();prev();};
  const addImgs=async files=>{const L=[...files].filter(f=>/^image\//.test(f.type));if(!L.length)return;let n=0;
    for(const f of L){note.textContent='Загружается рисунок '+(n+1)+' из '+L.length+'…';
      try{const u=await usolImg(f);if(!u)throw new Error('up');const k=String(Math.max(0,...Object.keys(st.figs).map(Number))+1);st.figs[k]=u;ins('\n\n[[fig:'+k+']]\n\n');n++;}
      catch(e){toast(e&&e.message==='noassets'?'Рисунки может загружать только владелец страницы.':'Рисунок не загрузился. Попробуйте ещё раз.');break;}}
    note.textContent=n?'Рисунков добавлено: '+n+'. Строка [[fig:N]] показывает, где рисунок стоит в тексте.':'';};
  const fimg=h('input',{type:'file',accept:'image/*',multiple:true,hidden:true,onchange:e=>{const fs=[...e.target.files];e.target.value='';addImgs(fs);}});
  const ftxt=h('input',{type:'file',accept:'.md,.txt,.tex,text/plain,text/markdown',hidden:true,onchange:async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
    if(f.size>200e3){toast('Файл слишком большой для текста решения.');return;}const t=await f.text();ta.value=(ta.value.trim()?ta.value.replace(/\s+$/,'')+'\n\n':'')+t;keep();prev();note.textContent='Текст из файла добавлен.';}});
  ta.addEventListener('paste',e=>{const fs=[...(e.clipboardData&&e.clipboardData.files||[])].filter(f=>/^image\//.test(f.type));if(fs.length){e.preventDefault();addImgs(fs);}});
  ta.addEventListener('input',()=>{keep();prev();});ans.addEventListener('input',()=>{keep();prev();});
  const tb=(t,fn,l)=>h('button',{class:'btn sm',type:'button','aria-label':l||t,onclick:fn},t);
  let busy=false,armed=0;
  const sv=h('button',{class:'btn pri',type:'button',onclick:async()=>{if(busy)return;const text=ta.value.trim(),answer=ans.value.trim();
    if(!text&&!answer){toast('Напишите ответ или решение.');return;}if(text.length>60000){toast('Текст слишком длинный. Разбейте решение или уберите лишнее.');return;}
    const figs={};text.replace(/\[\[fig:(\d+)\]\]/g,(_,k)=>{if(st.figs[k])figs[k]=st.figs[k];return _;});
    busy=true;sv.textContent='Сохраняется…';
    try{await usolPut({id:p.id,answer,text,figs,upd:Date.now()});try{localStorage.removeItem(dk);}catch(e){}toast('Решение сохранено. Его видят все ученики.');saved();}
    catch(e){busy=false;sv.textContent='Сохранить';toast('Не сохранилось. Проверьте интернет, текст остался в черновике.');}}},'Сохранить');
  const del=cur0?h('button',{class:'btn red',type:'button',onclick:async()=>{if(busy)return;if(Date.now()-armed>5000){armed=Date.now();del.textContent='Нажмите ещё раз: решение будет удалено';return;}
    busy=true;try{await usolDel(p.id);try{localStorage.removeItem(dk);}catch(e){}toast('Ваше решение удалено.');saved();}catch(e){busy=false;armed=0;del.textContent='Удалить';toast('Не удалилось. Проверьте интернет.');}}},'Удалить'):null;
  box.replaceChildren(h('div',{class:'gl ued'},
    h('div',{class:'uedh'},h('b',null,cur0?'Изменить своё решение':'Своё решение'),h('small',null,p.id+(p.src?' · '+p.src:''))),
    h('label',{class:'ul',for:'uans'},'Ответ'),ans,
    h('label',{class:'ul',for:'utext'},'Решение'),
    h('div',{class:'row utb'},tb('Ж',()=>ins('**','**'),'Жирный'),tb('$x$',()=>ins('$','$'),'Формула в строке'),tb('$$…$$',()=>ins('\n\n$$\n','\n$$\n\n'),'Формула отдельной строкой'),tb('Рисунок',()=>fimg.click(),'Добавить рисунок или фото'),tb('Из файла',()=>ftxt.click(),'Вставить текст из файла .md или .txt'),fimg,ftxt),
    ta,note,
    h('div',{class:'ul'},'Как увидят ученики'),pv,
    h('div',{class:'row'},sv,h('button',{class:'btn',type:'button',onclick:()=>{try{localStorage.removeItem(dk);}catch(e){}cancel();}},'Отмена'),
      DL?h('button',{class:'btn',type:'button',onclick:()=>solSave(p,usolRec({id:p.id,answer:ans.value,text:ta.value,figs:st.figs}))},'Скачать (.md)'):null,del)));
  prev();}
/* профиль тренера: все свои решения одним файлом и загрузка из такого файла */
function usolCard(){const n=Object.keys(USM).length,cnt=h('p',{class:'sm mut'},'Своих решений на платформе: '+n+'. Добавлять и менять их можно на странице задачи, под условием.');
  const fin=h('input',{type:'file',accept:'.json,application/json',hidden:true,onchange:async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;let arr=null;
    try{arr=JSON.parse(await f.text());}catch(e){}if(arr&&!Array.isArray(arr)&&Array.isArray(arr.solutions))arr=arr.solutions;
    if(!Array.isArray(arr)){toast('Файл не читается: нужен JSON со списком решений.');return;}
    const ok=arr.filter(v=>v&&typeof v.id==='string'&&BY[v.id]&&(v.text||v.answer));let done=0;
    for(const v of ok){cnt.textContent='Загружается '+(done+1)+' из '+ok.length+'…';try{await usolPut(Object.assign(uclean(v),{upd:Date.now()}));done++;}catch(e){break;}}
    toast('Загружено решений: '+done+' из '+arr.length+(ok.length<arr.length?'. Остальные пропущены: нет такой задачи или пустой текст.':''));route();}});
  return h('div',{class:'card col'},cnt,h('div',{class:'row'},
    DL?h('button',{class:'btn pri',type:'button',onclick:async()=>{const m=await usolAll(),arr=Object.values(m).sort((a,b)=>a.id<b.id?-1:1).map(d=>({id:d.id,source:(BY[d.id]||{}).src||'',answer:d.answer,text:d.text,figs:d.figs,upd:d.upd}));
      if(!arr.length){toast('Своих решений пока нет.');return;}try{await DL.save({filename:'my-solutions.json',data:JSON.stringify({solutions:arr},null,1)});}catch(e){toast('Файл не сохранён.');}}},'Скачать все свои решения'):null,
    h('button',{class:'btn',type:'button',onclick:()=>fin.click()},'Загрузить решения из файла'),fin),
    h('p',{class:'sm mut'},'Формат файла: {"solutions":[{"id":"M0002","answer":"…","text":"…"}]}. id задачи написан в её заголовке. Решение с тем же id заменяет прежнее.'));}
/* ---------- перевод английских условий и решений на русский (Claude через sample) ---------- */
const TRV=1,TRM={},TRJ={},TRCH=2600;let TRS=null,TRL=null,TROFF=false;
const capU=n=>{const c=window.claude;return c&&c.use?Promise.resolve(c.use(n)).catch(()=>null):Promise.resolve(null);};
const trSmp=()=>TRS||(TRS=capU('sample'));
const trLim=async()=>{if(TRL)return TRL;const s=await trSmp();if(!s)return {};try{TRL=await s.limits()||{};}catch(e){TRL={};}return TRL;};
const tmo=(p,ms)=>Promise.race([p,new Promise((_,rj)=>setTimeout(()=>rj(new Error('timeout')),ms))]);
const escH=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function trLS(k,v){try{const K='tr'+TRV+':'+k;if(v===undefined){const s=localStorage.getItem(K);return s?JSON.parse(s):null;}localStorage.setItem(K,JSON.stringify(v));}catch(e){}return null;}
const trOk=d=>d&&d.v===TRV&&typeof d.t==='string'&&d.t.length>0;
async function trGet(k){if(TRM[k])return TRM[k];const l=trLS(k);if(trOk(l))return TRM[k]=l;
  const db=await capU('db');if(!db)return null;
  try{const s=await tmo(db.doc('tr/'+k).get(),10000);if(s&&s.exists){const d=Object.assign({},s.data());if(trOk(d)){TRM[k]=d;trLS(k,d);return d;}}}catch(e){}
  return null;}
async function trPut(k,d){TRM[k]=d;trLS(k,d);const db=await capU('db');if(db)try{await db.doc('tr/'+k).set(d);}catch(e){/* ученики не могут писать в общий кэш — перевод остаётся у них в браузере */}}

/* Markdown + LaTeX → безопасный HTML (DOMPurify), формулы потом рисует KaTeX */
function trHTML(src){const P=window.DOMPurify;if(!P||!P.sanitize||!window.marked)return null;
  const keep=[],hold=s=>{keep.push(s);return '\uE000'+(keep.length-1)+'\uE001';};
  const t=String(src||'').replace(/[\uE000-\uE003]/g,'').replace(/\$\$[\s\S]+?\$\$/g,m=>'\n\n'+hold(m)+'\n\n').replace(/\$[^$\n]+?\$/g,hold)
    .replace(/^\s*\[\[fig:([\d.]+)\]\]\s*$/gm,(_,n)=>'\n\n\uE002'+n+'\uE003\n\n');
  let html=window.marked.parse(t,{mangle:false,headerIds:false}).replace(/<input (checked="" )?disabled="" type="checkbox"\s*\/?>/g,(m,c)=>c?'☑ ':'☐ ');
  html=P.sanitize(html,{FORBID_TAGS:['style','form','input','button','select','option','textarea','label','fieldset','iframe','object','embed','link','meta','base','img','svg','math','video','audio','source','a'],FORBID_ATTR:['style','color','bgcolor','class','id','srcset']});
  return html.replace(/\uE000(\d+)\uE001/g,(_,i)=>escH(keep[+i]??''));}
const TRCSS=':host{display:block}.tr{max-width:76ch;line-height:1.6;font-size:16px;-webkit-user-select:text;user-select:text;overflow-wrap:break-word}'+
  '.tr>:first-child{margin-top:0}.tr>:last-child{margin-bottom:0}.tr p,.tr ul,.tr ol{margin:8px 0}.tr ul,.tr ol{padding-left:22px}'+
  '.tr h1,.tr h2,.tr h3,.tr h4{font-size:17px;font-weight:600;margin:18px 0 6px}.tr table{border-collapse:collapse;font-size:14px;display:block;overflow-x:auto;max-width:100%;margin:10px 0}'+
  '.tr td,.tr th{border:1px solid var(--sep);padding:4px 8px;white-space:nowrap}.tr .katex-display{overflow-x:auto;overflow-y:hidden;padding:2px 0}'+
  '.box{background:var(--fill);border-radius:12px;padding:10px 14px;margin:10px 0}.box>b{color:var(--blue)}'+
  '.fig{margin:14px 0}.fig img{display:block;max-width:min(100%,520px);height:auto;background:#fff;padding:6px;border-radius:8px}';
function trHost(){const wrap=h('div',{class:'trwrap'}),host=h('div',{class:'trhost'});wrap.append(host);
  const sr=host.attachShadow({mode:'open'}),ln=document.createElement('link');ln.rel='stylesheet';ln.href='https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.11/katex.min.css';
  const st=document.createElement('style');st.textContent=TRCSS;const box=document.createElement('div');box.className='tr';box.lang='ru';sr.append(ln,st,box);wrap._box=box;return wrap;}
/* parts: {t} — условие; {a,h,t} — решение; figs — рисунки решения (наши файлы) */
function trShow(wrap,parts,figs){const box=wrap._box;
  const one=s=>trHTML(s),inl=s=>{const x=one(s);return x==null?null:x.replace(/^\s*<p>|<\/p>\s*$/g,'');};
  let html='';const a=parts.a&&inl(parts.a),hn=parts.h&&inl(parts.h),t=one(parts.t||'');
  if(t==null){box.textContent=[parts.a?'Ответ: '+parts.a:'',parts.h?'Подсказка: '+parts.h:'',parts.t||''].filter(Boolean).join('\n\n');box.style.whiteSpace='pre-wrap';return;}
  if(a)html+='<div class="box"><b>Ответ:</b> '+a+'</div>';if(hn)html+='<div class="box"><b>Подсказка:</b> '+hn+'</div>';
  html+=t.replace(/(<p>)?\uE002([\d.]+)\uE003(<\/p>)?/g,(_,x,n)=>{const u=figs&&figs[n];return u?(window.solFigHTML&&(u.indexOf('#')>0||u[0]==='<')?window.solFigHTML(u,n):'<figure class="fig"><img src="'+escH(BU(u))+'" alt="Рис. '+escH(n)+'" loading="lazy"></figure>'):'';});
  box.innerHTML=html;
  if(window.renderMathInElement)try{window.renderMathInElement(box,{delimiters:[{left:'$$',right:'$$',display:true},{left:'$',right:'$',display:false}],throwOnError:false,strict:false});}catch(e){}}

/* условие → части (текст + кусок страницы), чтобы длинные задачи переводились по частям */
function trSegs(p,d){const bk=bkOf(p),segs=[];let cur={text:'',cr:[]};
  const flush=()=>{if(cur.text.trim())segs.push(cur);else if(cur.cr.length&&segs.length)segs[segs.length-1].cr.push(...cur.cr);else if(cur.cr.length)segs.push(cur);cur={text:'',cr:[]};};
  const add=t=>{if(/[A-Za-zА-Яа-яё]-$/.test(cur.text)&&/^[a-zа-яё]/.test(t))cur.text=cur.text.slice(0,-1)+t;else cur.text+=(cur.text?' ':'')+t;};
  for(const pc of d.c){const pg=pc[0],x0=pc[1],y0=pc[2],w=pc[3]-x0,hh=pc[4]-y0,kind=pc[5],G=frameOf(bk,pg);if(!G||w<=0||hh<=0)continue;
    const base={url:typeof G[0]==='string'?G[0]:bk+'/'+String(G[0]).padStart(3,'0')+'.webp',R:G.slice(1),x0,w,er:(pc[8]||[]).map(q=>[x0+q[0]/1e4*w,y0+q[1]/1e4*hh,x0+q[2]/1e4*w,y0+q[3]/1e4*hh])};
    if(kind===1){cur.cr.push(Object.assign({y0,y1:y0+hh},base));continue;}
    const L=pc[6]||[];let a=y0;
    L.forEach((ln,i)=>{let t='';for(let j=2;j<ln.length;j+=3)t+=(t?' ':'')+ln[j+2];add(t);
      if(i<L.length-1&&(cur.text.length>=TRCH&&/[.?!:;]\s*$/.test(t)||cur.text.length>=TRCH*1.5)){
        const cut=(y0+(ln[0]+ln[1])/1e4*hh+y0+L[i+1][0]/1e4*hh)/2;cur.cr.push(Object.assign({y0:a,y1:cut},base));a=cut;flush();}});
    cur.cr.push(Object.assign({y0:a,y1:y0+hh},base));if(cur.text.length>=TRCH)flush();}
  flush();return segs;}
async function trPic(seg){if(!seg.cr.length)return null;const mw=Math.max(...seg.cr.map(c=>c.w)),th=seg.cr.reduce((s,c)=>s+(c.y1-c.y0),0);
  const K=Math.min(3,1100/mw,4200/Math.max(1,th)),P=10,cv=document.createElement('canvas');
  cv.width=Math.round(mw*K)+2*P;cv.height=Math.round(th*K)+P*(seg.cr.length+1);const g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,cv.width,cv.height);
  let y=P;for(const c of seg.cr){const im=await imgEl(c.url),R=c.R,sx=im.naturalWidth/R[2],sy=im.naturalHeight/R[3],hh=c.y1-c.y0;
    g.drawImage(im,(c.x0-R[0])*sx,(c.y0-R[1])*sy,c.w*sx,hh*sy,P,y,c.w*K,hh*K);g.fillStyle='#fff';
    for(const e of c.er){const t=Math.max(e[1],c.y0),b=Math.min(e[3],c.y1);if(b>t)g.fillRect(P+(e[0]-c.x0)*K,y+(t-c.y0)*K,(e[2]-e[0])*K,(b-t)*K);}
    y+=hh*K+P;}
  return await new Promise(r=>{try{cv.toBlob(r,'image/png');}catch(e){r(null);}});}
const TRRULES=['2. Пиши естественным языком русских задачников по физике, с принятыми русскими терминами.',
  '3. Номер задачи, обозначения пунктов ((a), (b), …, Part A) и буквенные обозначения величин оставь как в оригинале.'];
function trPrompt(text,i,n,prev,img){return ['Ты — переводчик олимпиадных задач по физике. Переведи с английского на русский условие задачи'+(n>1?' (это часть '+(i+1)+' из '+n+')':'')+'.','','Правила:',
  '1. Переведи всё полностью и точно. Ничего не добавляй от себя: никаких решений, подсказок, ответов, примечаний и пояснений.',...TRRULES,
  '4. Все формулы, величины и обозначения запиши в LaTeX: внутри строки $...$, отдельной строкой $$...$$. Числа оставь как в оригинале. Единицы измерения пиши русскими сокращениями (м, с, кг, Н, Дж, Вт, В, А, Ом, Тл, К, моль), например $v = 2.4\\ \\text{м/с}$.',
  '5. Текст ниже извлечён из PDF автоматически и может содержать ошибки: потерянные индексы и степени, «co» вместо ω, «0» вместо θ, «a» вместо α, разорванные дроби, лишние переносы, номера страниц и колонтитулы. Восстанови правильные формулы и смысл'+(img?' по приложенному изображению этой части условия: изображение главнее текста.':' по смыслу.')+' Колонтитулы и номера страниц не переводи.',
  '6. Ссылки на рисунки переводи как «рис. 1.28». Подписи на самих рисунках не переводи, рисунки не описывай.',
  '7. Сохрани деление на абзацы и пункты'+(img?', как на изображении':'')+'; каждый пункт начинай с новой строки.',
  '8. Ответь только переводом в формате Markdown: без вступления, без заголовка «Перевод» и без обрамления ```.',
  prev?'\nКонец перевода предыдущей части (для согласованности терминов; не повторяй его):\n'+prev:'',
  '\nТекст '+(n>1?'этой части ':'')+'условия на английском:\n<<<\n'+text+'\n>>>'].join('\n');}
function solPrompt(r){return ['Ты — переводчик олимпиадных задач по физике. Переведи с английского на русский решение задачи. Оно записано в Markdown с формулами LaTeX.','','Правила:',
  '1. Переводи только обычный текст. Формулы между $...$ и $$...$$ оставь без изменений; только английские слова внутри \\text{...} переведи на русский.',
  '2. Сохрани всю разметку Markdown (заголовки, списки, таблицы) и строки вида [[fig:1]] ровно как есть.',
  '3. Ничего не добавляй, не сокращай и не меняй решение по существу. Пиши языком русских задачников, с принятыми терминами.',
  '4. Ответь строго в таком виде: три раздела с метками @@ANSWER, @@HINT и @@TEXT, каждая метка на отдельной строке, даже если раздел пустой. Больше ничего не пиши.',
  '@@ANSWER','(перевод поля answer)','@@HINT','(перевод поля hint)','@@TEXT','(перевод поля text)','',
  'Поле answer:\n<<<\n'+(r.answer||'')+'\n>>>','Поле hint:\n<<<\n'+(r.hint||'')+'\n>>>','Поле text:\n<<<\n'+(r.text||'')+'\n>>>'].join('\n');}
const solRu=r=>{const t=String((r.text||'')+' '+(r.answer||'')).replace(/\$\$[\s\S]+?\$\$/g,'').replace(/\$[^$\n]+?\$/g,'');return (t.match(/[А-Яа-яЁё]/g)||[]).length>(t.match(/[A-Za-z]/g)||[]).length;};
const trClean=s=>String(s||'').replace(/^\s*```[a-z]*\s*\n/i,'').replace(/\n```\s*$/,'').replace(/^\s*(\*\*)?Перевод( условия)?:?(\*\*)?\s*\n/i,'').trim();
function solParse(s,r){const o={a:'',h:'',t:''},re=/^[ \t]*@@(ANSWER|HINT|TEXT)[ \t]*$/gm,M=[...String(s||'').matchAll(re)];
  if(!M.length)return {a:'',h:'',t:trClean(s)};
  M.forEach((m,i)=>{const v=String(s).slice(m.index+m[0].length,i+1<M.length?M[i+1].index:undefined).trim();o[{ANSWER:'a',HINT:'h',TEXT:'t'}[m[1]]]=trClean(v);});
  if(!r.answer)o.a='';if(!r.hint)o.h='';return o;}

/* одна задача перевода на ключ: продолжает работать, если ученик ушёл со страницы */
function trJob(k,force,work){let j=TRJ[k];if(j&&!j.end&&!force)return j;if(j&&!j.end)try{j.ac.abort();}catch(e){}
  j=TRJ[k]={k,parts:null,end:false,err:null,trunc:false,ls:new Set(),ac:new AbortController()};
  j.emit=()=>j.ls.forEach(f=>{try{f(j);}catch(e){}});
  work(j).then(()=>{j.end=true;j.emit();},e=>{j.end=true;j.err=e||new Error('fail');j.emit();});return j;}
function trErr(e){const c=e&&e.code,n=e&&e.name;if(c==='not_granted'){TROFF=true;return 'Перевод отключён: странице не разрешено обращаться к Claude.';}
  if(n==='AbortError'||c==='aborted')return 'Перевод остановлен.';
  if(c==='rate_limited')return 'Слишком много запросов к Claude. Подождите минуту и попробуйте снова.';
  return 'Не получилось перевести. Проверьте соединение и попробуйте ещё раз.';}
async function trProbWork(j,p,d){const smp=await trSmp();if(!smp)throw {code:'unavailable'};const lim=await trLim(),segs=trSegs(p,d),out=[];
  for(let i=0;i<segs.length;i++){let img=null;if(lim.images)try{img=await trPic(segs[i]);}catch(e){img=null;}
    const prev=out.length?out[out.length-1].slice(-600):'',o={signal:j.ac.signal,onText:({text})=>{j.parts={t:out.concat(trClean(text)).join('\n\n')};j.emit();}};if(img)o.images=[img];
    const r=await smp(trPrompt(segs[i].text,i,segs.length,prev,!!img),o);if(r&&r.truncated)j.trunc=true;out.push(trClean(r&&r.text));j.parts={t:out.join('\n\n')};j.emit();}
  const res={v:TRV,t:out.join('\n\n'),at:Date.now()};j.parts={t:res.t};if(!j.trunc&&res.t)await trPut(j.k,res);}
async function trSolWork(j,r){const smp=await trSmp();if(!smp)throw {code:'unavailable'};
  const res=await smp(solPrompt(r),{signal:j.ac.signal,onText:({text})=>{j.parts=solParse(text,r);j.emit();}});if(res&&res.truncated)j.trunc=true;
  const o=solParse(res&&res.text,r);j.parts=o;const d={v:TRV,a:o.a,h:o.h,t:o.t,at:Date.now()};if(!j.trunc&&o.t)await trPut(j.k,d);}

/* общий вид блока перевода: статус, текст, подвал */
function trView(onRetry,onStop){const out=trHost(),st=h('div',{class:'trst',role:'status'}),ft=h('div',{class:'trf'});out.hidden=st.hidden=ft.hidden=true;
  const v={el:h('div',{class:'trv'},st,out,ft),figs:null,
    busy(){st.replaceChildren(h('span',{class:'spin','aria-hidden':'true'}),h('span',null,'Перевожу… обычно это 10–40 секунд'),h('button',{class:'lnk',type:'button',onclick:onStop},'Остановить'));st.hidden=false;ft.hidden=true;},
    show(parts){if(!parts)return;trShow(out,parts,v.figs);out.hidden=false;},
    done(trunc,canRetry){st.hidden=!trunc;if(trunc)st.replaceChildren(h('span',null,'Перевод получился неполным: текст слишком длинный.'));
      ft.replaceChildren(h('span',{class:'mut sm'},'Машинный перевод (Claude). Числа и формулы сверяйте с оригиналом.'),canRetry?h('button',{class:'lnk',type:'button',onclick:onRetry},'Перевести заново'):null);ft.hidden=false;},
    fail(msg,canRetry){st.replaceChildren(h('span',null,msg),canRetry?h('button',{class:'lnk',type:'button',onclick:onRetry},'Попробовать ещё раз'):null);st.hidden=false;ft.hidden=true;}};
  return v;}
/* подключает вид к ключу: кэш → или запуск перевода */
function trBind(v,k,work,force,alive){const run=async()=>{
    if(!force){const c=TRJ[k]&&!TRJ[k].end?null:await trGet(k);if(!alive())return;if(c){v.show(c.a!=null||c.h!=null?{a:c.a,h:c.h,t:c.t}:{t:c.t});v.done(false,!!(await trSmp())&&!TROFF);return;}}
    const smp=await trSmp();if(!alive())return;if(!smp||TROFF){v.fail('Перевод сейчас недоступен: Claude не подключён к этой странице.',false);return;}
    const j=trJob(k,force,work);v.busy();if(j.parts)v.show(j.parts);
    const f=jj=>{if(!alive()){jj.ls.delete(f);return;}if(jj.parts)v.show(jj.parts);if(jj.end){jj.ls.delete(f);if(jj.err)v.fail(trErr(jj.err),!TROFF);else v.done(jj.trunc,true);}};
    j.ls.add(f);if(j.end)f(j);};
  run();}

const FRM={a:()=>PGA,e:()=>PGE,r:()=>PGR,o:()=>PGO,h:()=>PGH,v:()=>PGV,l:()=>PGL,k:()=>PGK,z:()=>PGZ},frameOf=(bk,pg)=>PGI[pg]||FRM[bk]()[pg],
  /* Иродов, 10-е изд. (2014): страницы с кодом «i…», общие для всех разделов */
  bkD=(p,d)=>d.c&&d.c[0]&&String(d.c[0][0])[0]==='i'?'i':bkOf(p);
let mctx=null;const MC=new Map();
function meas(t){let v=MC.get(t);if(v===undefined){if(!mctx){mctx=document.createElement('canvas').getContext('2d');mctx.font='100px sans-serif';}v=mctx.measureText(t).width;MC.set(t,v);}return v;}
function plain(d){if(d.t)return d.t.join('\n').replace(/\[\[([^\[\]]+)\]\]/g,'$1').replace(/_\{([^{}]*)\}/g,'$1').replace(/\^\{([^{}]*)\}/g,'^$1').replace(/\*(.+?)\*/g,'$1');let s='';for(const pc of d.c){if(pc[5]===1)continue;for(const ln of pc[6]){let t='';for(let i=2;i<ln.length;i+=3)t+=(t?' ':'')+ln[i+2];
  if(/[A-Za-zА-Яа-яё]-$/.test(s)&&/^[a-zа-яё]/.test(t))s=s.slice(0,-1)+t;else s+=(s?' ':'')+t;}}return s.replace(/([=+−<>≈≪≫·]) \1 /g,'$1 ');}
async function copyText(t){try{await navigator.clipboard.writeText(t);return true;}catch(e){}
  try{const a=h('textarea',{style:'position:fixed;left:-999px;top:0'});a.value=t;document.body.append(a);a.select();const r=document.execCommand('copy');a.remove();return r;}catch(e){return false;}}

/* ---------- export, sync ---------- */
const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s);};
const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function packCode(){const js=JSON.stringify({v:1,name:S.name,p:S.p,log:S.log,exp:Date.now()});
  try{if(window.CompressionStream){const buf=await new Response(new Blob([js]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer();return 'MECHZ1:'+b64(new Uint8Array(buf));}}catch(e){}
  return 'MECHJ1:'+b64(new TextEncoder().encode(js));}
async function unpackCode(raw){if(/MECHR1:/.test(raw)){const f=rFind(raw);if(!f.L.length)throw new Error('format');return rRead(f.L[0]);}const s=raw.trim().replace(/\s+/g,'');let j;
  if(s.startsWith('MECHZ1:')){const buf=await new Response(new Blob([unb64(s.slice(7))]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();j=JSON.parse(new TextDecoder().decode(buf));}
  else if(s.startsWith('MECHJ1:'))j=JSON.parse(new TextDecoder().decode(unb64(s.slice(7))));else j=JSON.parse(raw);
  if(!j||j.v!==1||typeof j.p!=='object')throw new Error('format');
  const p={};for(const id in j.p){const r=j.p[id];if(BY[id]&&r&&typeof r==='object')p[id]={s:/^[ehfk]$/.test(r.s)?r.s:undefined,t:+r.t||0,n:+r.n||0,d:+r.d||0,due:+r.due||0,a:String(r.a||'').slice(0,300),note:String(r.note||'').slice(0,2000),upd:+r.upd||0};}
  const log={};for(const d in j.log||{}){const v=j.log[d];if(/^\d+$/.test(d)&&Array.isArray(v))log[d]=[+v[0]||0,+v[1]||0];}
  return {name:String(j.name||'').slice(0,60),p,log};}
let SYNC='local',dbh=null,uid=null,dbBusy=false,DL=null;const dbQ=new Set();
const dkey=id=>id==='m_meta'?id:'p_'+id.replace('.','-');
async function dbFlush(){if(!dbh||dbBusy)return;const k=dbQ.values().next().value;if(k===undefined)return;dbQ.delete(k);dbBusy=true;
  try{const doc=dbh.doc('data/users/'+uid+'/'+dkey(k));if(k==='m_meta')await doc.set({name:S.name,set:S.set,log:S.log,last:S.last,upd:S.upd});else if(S.p[k])await doc.set(Object.assign({k},S.p[k]));SYNC='ok';}catch(e){SYNC='err';dbQ.add(k);dbBusy=false;setTimeout(dbFlush,12000);return;}
  dbBusy=false;if(dbQ.size)setTimeout(dbFlush,60);}
window.addEventListener('online',()=>{if(dbh)dbFlush();else initCaps();});
async function siteOut(){for(let i=0;i<40&&dbh&&(dbQ.size||dbBusy);i++){if(SYNC!=='err')dbFlush();await new Promise(r=>setTimeout(r,200));}if(!dbh||dbQ.size||dbBusy){toast('Не все отметки сохранены в базе. Проверьте интернет и попробуйте выйти ещё раз.');return;}SITE.signOut();}
let pushT=0;function push(k){if(!dbh)return;dbQ.add(k);clearTimeout(pushT);pushT=setTimeout(dbFlush,900);}
async function initCaps(){const c=window.claude;if(!c||!c.use)return;usolCan();
  c.use('downloads').then(d=>{DL=d;if(d&&cur()==='me')route();}).catch(()=>{});
  try{const [db,user]=await Promise.all([c.use('db'),c.use('user')]);if(!db||!user)return;uid=await user.id();if(!uid)return;
    const snap=await Promise.race([db.collection('data/users/'+uid).get(),new Promise((_,rj)=>setTimeout(()=>rj(new Error('timeout')),10000))]);
    dbh=db;const seen=new Set(),cached=!!(snap.metadata&&snap.metadata.fromCache);let ch=false;
    for(const ds of snap.docs){const d=ds.data();
      if(ds.id==='m_meta'){seen.add('m_meta');if((d.upd||0)>(S.upd||0)){S.name=SITE.name;Object.assign(S.set,d.set||{});S.log=Object.assign({},d.log||{});S.last=d.last||S.last;S.upd=d.upd;ch=true;}else if((S.upd||0)>(d.upd||0))dbQ.add('m_meta');continue;}
      const id=d.k;if(!id||!BY[id])continue;seen.add(id);const loc=S.p[id];
      if(!loc||(d.upd||0)>(loc.upd||0)){const v=Object.assign({},d);delete v.k;S.p[id]=v;ch=true;}else if((loc.upd||0)>(d.upd||0))dbQ.add(id);}
    if(!cached){for(const id in S.p)if(!seen.has(id)&&S.p[id].upd)dbQ.add(id);if(!seen.has('m_meta')&&S.upd)dbQ.add('m_meta');}
    SYNC='ok';if(ch){SC={};save();if(cur()==='p'){drawNav();if(REDRAW)REDRAW();}else route();}else if(cur()==='me')route();
    if(dbQ.size)dbFlush();
  }catch(e){if(!dbh)setTimeout(initCaps,15000);}}
/* ---------- ui kit ---------- */
const ICON={
 home:'<rect x="3.5" y="5" width="17" height="15" rx="4"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
 map:'<circle cx="6" cy="6" r="2.3"/><circle cx="18" cy="18" r="2.3"/><path d="M6 8.3V14a4 4 0 0 0 4 4h5.7"/><path d="M11 6h4a3 3 0 0 1 3 3v3"/>',
 p:'<rect x="5" y="3" width="14" height="18" rx="3.5"/><path d="M8.5 8h7M8.5 12h7M8.5 16h4"/>',
 review:'<path d="M19.5 12a7.5 7.5 0 1 1-2.4-5.5"/><path d="M19.5 4.5v4.2h-4.2"/>',
 test:'<circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5v-4M9.5 3h5M12 3v3"/>',
 works:'<path d="M13 3H8a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3V9z"/><path d="M13 3v6h6"/><path d="m8.8 15.2 2.2 2.2 4.2-4.6"/>',
 students:'<circle cx="9" cy="8.5" r="3.3"/><path d="M3 19.5a6 6 0 0 1 12 0"/><path d="M15.5 5.6a3.2 3.2 0 0 1 0 5.9M17.6 14.4a6 6 0 0 1 3.4 5.1"/>',
 stats:'<path d="M5.5 20v-8M12 20V4.5M18.5 20v-5.5"/>',
 search:'<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.3-4.3"/>',
 me:'<circle cx="12" cy="9" r="3.7"/><path d="M5 20a7 7 0 0 1 14 0"/>',
 more:'<circle cx="12" cy="12" r="8.5"/><path d="M8 12h.01M12 12h.01M16 12h.01"/>',
 ok:'<circle cx="12" cy="12" r="8.5"/><path d="m8.2 12.4 2.6 2.6 5-5.6"/>',
 half:'<circle cx="12" cy="12" r="8.5"/><path d="M8 13c1.3-2 2.7-2 4 0s2.7 2 4 0"/>',
 x:'<circle cx="12" cy="12" r="8.5"/><path d="m9.2 9.2 5.6 5.6M14.8 9.2l-5.6 5.6"/>',
 skip:'<path d="m6 6.5 8 5.5-8 5.5zM18 6.5v11"/>',
 copy:'<rect x="8" y="8" width="11" height="12" rx="2.5"/><path d="M5 15V6.5A2.5 2.5 0 0 1 7.5 4H14"/>',
 tr:'<path d="M1.8 13.5 6 2.5l4.2 11M3.3 9.6h5.4"/><path d="M22.2 22V11.5h-3.7a2.6 2.6 0 0 0 0 5.2h3.7M19.1 16.7 15.6 22"/><path d="M12.6 4.5h2.9a2.8 2.8 0 0 1 2.8 2.8v1.4"/><path d="m16.6 7.2 1.7 1.7 1.7-1.7"/>',
 back:'<path d="m14.5 5-7 7 7 7"/>',fwd:'<path d="m9.5 5 7 7-7 7"/>'};
function ic(n){const s=document.createElementNS('http://www.w3.org/2000/svg','svg');const a={viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.8','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'};for(const k in a)s.setAttribute(k,a[k]);s.innerHTML=ICON[n]||'';return s;}
function toast(t,act,fn){let e=$('.toast');if(!e){e=h('div',{class:'toast',role:'status'});document.body.append(e);}
  e.replaceChildren(...[h('span',null,t),act?h('button',{onclick:()=>{e.hidden=true;fn();}},act):null].filter(Boolean));e.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>{e.hidden=true;},act?6500:2600);}
function seg(opts,val,on,label){const w=h('div',{class:'seg',role:'radiogroup','aria-label':label});
  const draw=v=>w.replaceChildren(...opts.map(([k,t])=>{const s=String(k)===String(v);return h('button',{type:'button',role:'radio','aria-checked':s?'true':'false',class:s?'on':null,onclick:()=>{draw(k);on(k);}},t);}));draw(val);return w;}
function sw(val,on,label){const b=h('button',{type:'button',class:'sw',role:'switch','aria-checked':val?'true':'false','aria-label':label,onclick:()=>{const v=b.getAttribute('aria-checked')!=='true';b.setAttribute('aria-checked',v?'true':'false');on(v);}});return b;}
function lt(title,sub,...right){return h('header',{class:'lt'},h('div',null,sub?h('div',{class:'sub'},sub):null,h('h1',null,title)),right.length?h('div',{class:'row'},right):null);}
function ring(frac,size,sw2,color){const r=(size-sw2)/2,c=2*Math.PI*r,m=size/2,g=svg('svg',{width:size,height:size,viewBox:'0 0 '+size+' '+size,class:'ring','aria-hidden':'true'});
  g.append(svg('circle',{cx:m,cy:m,r,fill:'none',stroke:'var(--fill)','stroke-width':sw2}));
  if(frac>0)g.append(svg('circle',{cx:m,cy:m,r,fill:'none',stroke:color,'stroke-width':sw2,'stroke-linecap':'round','stroke-dasharray':(Math.min(1,frac)*c).toFixed(1)+' '+c.toFixed(1),transform:'rotate(-90 '+m+' '+m+')'}));return g;}
const plural=(n,a,b,c)=>{const d=n%10,e=n%100;return d===1&&e!==11?a:d>=2&&d<=4&&(e<12||e>14)?b:c;};
const bar3=s=>h('div',{class:'bar'},h('i',{class:'e',style:'width:'+(s.n?s.e/s.n*100:0)+'%'}),h('i',{class:'h',style:'width:'+(s.n?s.h/s.n*100:0)+'%'}),h('i',{class:'f',style:'width:'+(s.n?s.f/s.n*100:0)+'%'}));
const MKS={e:'Легко',h:'С трудом',f:'Не решил',k:'Пропустить'},MI={e:'ok',h:'half',f:'x',k:'skip'};
function tmDraw(){const e=$('#timer');if(!e)return;e.textContent=fmtT(tmSec());const b=$('#tmbtn');if(b)b.classList.toggle('run',TM.run);}

/* ---------- problem sheet: page crops, selectable text, large lines on narrow screens ---------- */
const IMEL={};
function imgEl(u){return IMEL[u]||(IMEL[u]=new Promise((res,rej)=>{const im=new Image();im.onload=()=>res(im);im.onerror=()=>{delete IMEL[u];rej(new Error('img'));};im.src=u;}));}
function inkFree(im,R,x0,y0,w,hh){try{const sx=im.naturalWidth/R[2],sy=im.naturalHeight/R[3],cw=Math.max(1,Math.min(260,Math.round(w*sx))),chh=Math.max(1,Math.min(44,Math.round(hh*sy))),c=document.createElement('canvas');c.width=cw;c.height=chh;
  const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,cw,chh);g.drawImage(im,(x0-R[0])*sx,(y0-R[1])*sy,w*sx,hh*sy,0,0,cw,chh);const d=g.getImageData(0,0,cw,chh).data;for(let i=0;i<d.length;i+=4)if(d[i]<175)return false;return true;}catch(e){return false;}}
function reflowPieces(c,ref){const Wt=ref*0.56,out=[];
  for(const pc of c){const W=pc[3]-pc[1],H=pc[4]-pc[2];if(pc[5]===1||!pc[6].length||W<=Wt||H<=0){out.push(pc);continue;}
    const rows=pc[6].map(ln=>{const ws=[];for(let i=2;i<ln.length;i+=3)ws.push([ln[i],ln[i+1],ln[i+2]]);return{y:ln[0],b:ln[0]+ln[1],ws};}).sort((a,b)=>a.y-b.y),bands=[];
    for(const r of rows){const L=bands[bands.length-1],m=(r.y+r.b)/2;if(L&&m<L.b&&m>L.y){L.ws=L.ws.concat(r.ws);L.y=Math.min(L.y,r.y);L.b=Math.max(L.b,r.b);}else bands.push({y:r.y,b:r.b,ws:r.ws.slice()});}
    const n=Math.ceil(W/Wt);let top=0;
    bands.forEach((bd,k)=>{const bot=k<bands.length-1?Math.max(top+1,Math.min(1e4,(bd.b+bands[k+1].y)/2)):1e4;bd.ws.sort((a,b)=>a[0]-b[0]);const cuts=[0];
      for(let j=1;j<n;j++){const tx=1e4*j/n;let cx=tx;
        if(bd.ws.some(w=>w[0]-30<tx&&w[0]+w[1]+30>tx)){let best=null,bdist=1e9;for(let i=0;i<bd.ws.length-1;i++){const g=(bd.ws[i][0]+bd.ws[i][1]+bd.ws[i+1][0])/2,dd=Math.abs(g-tx);if(g>cuts[cuts.length-1]+800&&dd<bdist){bdist=dd;best=g;}}
          if(best==null||bdist>2600)continue;cx=best;}
        if(cx>cuts[cuts.length-1]+400)cuts.push(cx);}
      cuts.push(1e4);
      for(let j=0;j<cuts.length-1;j++){const a=cuts[j],b=cuts[j+1],ws=bd.ws.filter(w=>{const m=w[0]+w[1]/2;return m>=a&&m<b;}),row=[Math.round((bd.y-top)/(bot-top)*1e4),Math.round((bd.b-bd.y)/(bot-top)*1e4)];
        for(const w of ws)row.push(Math.round((w[0]-a)/(b-a)*1e4),Math.round(w[1]/(b-a)*1e4),w[2]);
        const E=[];for(const q of (pc[8]||[])){const r=[(q[0]-a)/(b-a)*1e4,(q[1]-top)/(bot-top)*1e4,(q[2]-a)/(b-a)*1e4,(q[3]-top)/(bot-top)*1e4].map(v=>Math.max(0,Math.min(1e4,v)));if(r[2]-r[0]>1&&r[3]-r[1]>1)E.push(r);}
        out.push([pc[0],pc[1]+a/1e4*W,pc[2]+top/1e4*H,pc[1]+b/1e4*W,pc[2]+bot/1e4*H,pc[5],ws.length?[row]:[],ws.length?0:1,E]);}
      top=bot;});}
  return out;}
/* набранная задача: d.t — абзацы (*x* — курсив, [[x]] — вектор, _{x} и ^{x} — индексы), d.svg — рисунок из наших данных, d.c — рисунки со страниц книги, d.cap — подписи к ним */
function richT(s){const out=[],re=/\*(.+?)\*|\[\[([^\[\]]+)\]\]|_\{([^{}]*)\}|\^\{([^{}]*)\}/g;let k=0,m;
  while((m=re.exec(s))){if(m.index>k)out.push(s.slice(k,m.index));k=re.lastIndex;out.push(m[1]!=null?h('i',null,richT(m[1])):m[2]!=null?h('b',null,m[2]):m[3]!=null?h('sub',null,m[3]):h('sup',null,m[4]));}
  if(k<s.length)out.push(s.slice(k));return out;}
function fillText(paper,p,d){const tx=h('div',{class:'nat',style:'font-size:'+(18*S.set.zoom).toFixed(1)+'px'},d.t.map(s=>h('p',null,richT(s))));
  if(paper._ro){paper._ro.disconnect();paper._ro=null;}paper.replaceChildren(tx);
  if(d.svg){const f=h('div',{class:'natf'});f.innerHTML=d.svg;const s=f.firstElementChild;s.style.width=Math.round(s.getAttribute('width')*1.15*S.set.zoom)+'px';paper.append(f);}
  if(d.c){const bk=bkOf(p),fg=h('div',{class:'figs'});paper.style.setProperty('--u',(1.55*S.set.zoom).toFixed(4)+'px');
    d.c.forEach((pc,n)=>{const e=mkPc(paper,bk,pc,' fig');if(e)fg.append(h('figure',{class:'natg'},e,d.cap&&d.cap[n]?h('figcaption',null,d.cap[n]):null));});paper.append(fg);}}
/* кусок страницы: картинка и слой выделяемого текста */
function mkPc(paper,bk,pc,cls){const pg=pc[0],x0=pc[1],y0=pc[2],w=pc[3]-x0,hh=pc[4]-y0,G=frameOf(bk,pg);if(!G||w<=0||hh<=0)return null;const R=G.slice(1);
    const e=h('div',{class:'pc ld'+cls,style:'width:calc(var(--u,1.5px) * '+w.toFixed(2)+');aspect-ratio:'+w.toFixed(2)+'/'+hh.toFixed(2)}),im=h('div',{class:'im'});
    im.style.backgroundSize=(R[2]/w*100).toFixed(3)+'% '+(R[3]/hh*100).toFixed(3)+'%';
    im.style.backgroundPosition=(R[2]-w>.01?(x0-R[0])/(R[2]-w)*100:0).toFixed(3)+'% '+(R[3]-hh>.01?(y0-R[1])/(R[3]-hh)*100:0).toFixed(3)+'%';
    for(const q of (pc[8]||[]))im.append(h('div',{class:'er',style:'left:'+(q[0]/100).toFixed(2)+'%;top:'+(q[1]/100).toFixed(2)+'%;width:'+((q[2]-q[0])/100).toFixed(2)+'%;height:'+((q[3]-q[1])/100).toFixed(2)+'%'}));
    const url=typeof G[0]==='string'?G[0]:bk+'/'+String(G[0]).padStart(3,'0')+'.webp';
    imgEl(url).then(el=>{if(pc[7]&&inkFree(el,R,x0,y0,w,hh)){e.remove();return;}im.style.backgroundImage='url('+url+')';e.classList.remove('ld');},()=>{e.classList.remove('ld');if(!paper.querySelector('.imerr'))paper.prepend(h('div',{class:'mut sm imerr',style:'flex:1 1 100%'},'Не удалось загрузить страницу с условием. Проверьте соединение и откройте задачу ещё раз.'));});
    const tl=h('div',{class:'tl'});
    for(const ln of pc[6]){const fpt=ln[1]/1e4*hh*0.8;if(fpt<=0)continue;
      const L=h('div',{class:'ln',style:'top:'+(ln[0]/100).toFixed(2)+'%;height:'+(ln[1]/100).toFixed(2)+'%;font-size:calc(var(--u,1.5px) * '+fpt.toFixed(2)+')'});
      for(let i=2;i<ln.length;i+=3){const t=String(ln[i+2]),sp=document.createElement('span'),nat=meas(t)*fpt/100;
        sp.textContent=t+' ';sp.style.left=(ln[i]/100).toFixed(2)+'%';if(nat>0)sp.style.transform='scaleX('+Math.min(8,ln[i+1]/1e4*w/nat).toFixed(3)+')';L.append(sp);}
      tl.append(L);}
    e.append(im,tl);return e;}
function fillPaper(paper,p,d){if(d.t){fillText(paper,p,d);return;}const bk=bkD(p,d),ref=REF[bk];
  const inner=()=>{const cs=getComputedStyle(paper);return paper.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);};
  const wantBig=()=>{const iw=inner();return (bk==='o'||bk==='r'||bk==='v'||bk==='k'||bk==='z'||bk==='i')&&S.set.big!==0&&iw>0&&iw<520;};
  const big=wantBig(),pcs=big?reflowPieces(d.c,ref):d.c,sh=h('div',{class:'sheet'}),fg=h('div',{class:'figs'});let maxW=big?0:ref;
  pcs.forEach((pc,n)=>{const kind=pc[5],e=mkPc(paper,bk,pc,(kind===1?' fig':kind===2&&!big?' fn':'')+((bk==='a'||bk==='e'||bk==='h'||bk==='l')&&n||pc[9]?' gap':''));if(!e)return;
    if(kind!==1)maxW=Math.max(maxW,pc[3]-pc[1]);(kind===1?fg:sh).append(e);});
  paper.replaceChildren(sh);if(fg.childNodes.length)paper.append(fg);
  const fit=()=>{const iw=inner();if(iw<=0)return;if(wantBig()!==big){fillPaper(paper,p,d);return;}paper.style.setProperty('--u',((big?iw:Math.min(BASEW[bk],iw))*S.set.zoom/(maxW||ref)).toFixed(4)+'px');};
  fit();if(paper._ro)paper._ro.disconnect();if(window.ResizeObserver){paper._ro=new ResizeObserver(fit);paper._ro.observe(paper);}}

/* ---------- routing ---------- */
const NAV=[['home','Сегодня'],['map','Маршрут'],['p','Задача'],['review','Повторение'],['test','Контрольная'],['works','Работы'],['students','Ученики'],['stats','Статистика'],['search','Поиск'],['me','Профиль']];
const TABS=['home','map','p','review','more'];
let RT=0,MAPSEL=null,REDRAW=null,KEYS=null;
const cur=()=>{const v=(location.hash||'#home').slice(1);return VIEWS[v]?v:'home';};
function drawNav(){const v=cur(),n=VIEW?0:dueList().length,lab=Object.fromEntries(NAV);lab.more='Ещё';const ss=$('#ssub');if(ss)ss.replaceChildren(...[subSeg()].filter(Boolean));
  const item=(cls,k,on)=>h('a',{class:cls+(on?' on':''),href:'#'+k,'aria-current':on?'page':null},ic(k),h('span',null,lab[k]),k==='review'&&n?h('span',{class:'cnt'},n):null);
  $('#snav').replaceChildren(...NAV.filter(([k])=>k!=='students'||UCANV).map(([k])=>item('si',k,k===v)));
  const tv=TABS.includes(v)?v:'more';$('#tabbar').replaceChildren(...TABS.map(k=>item('tb',k,k===tv)));
  const vb=$('#viewbar');vb.replaceChildren();if(VIEW)vb.append(h('div',{class:'viewbar'},h('span',null,'Вы смотрите прогресс: ',h('b',null,VIEW.name||'ученик без имени'),'. Отметки не сохраняются.'),h('button',{class:'btn sm',onclick:()=>{const b=VIEW&&VIEW.back;VIEW=null;SC={};if(b)go('students');else route();}},VIEW.back?'К ученикам':'Вернуться к своему')));
  document.body.classList.toggle('keeplight',!!S.set.light);}
function route(){const v=cur();RT++;REDRAW=null;KEYS=null;if(v!=='p')tmOff();drawNav();const m=$('#main'),n=m.cloneNode(false);m.replaceWith(n);VIEWS[v](n);$('#scroll').scrollTop=0;}
function go(v){if(cur()===v&&location.hash)route();else location.hash=v;}
function openP(id){S.cur=id;const p=BY[id];if(p){S.cs[p.sub]=id;S.set.sub=p.sub;}save();go('p');}
function setSub(v){if(v===sub())return;S.set.sub=v;S.set.nwE=1;if(v==='t')S.set.nwT=1;if(v==='o')S.set.nwO=1;S.upd=Date.now();MAPSEL=null;Q.t='';save();push('m_meta');route();}
function subSeg(){return SUBS().length>1?h('div',{class:'subw'+(SUBS().length>2?' s3':'')},seg(SUBO(),sub(),setSub,'Раздел физики')):null;}
function plRow(p,extra){const r=prog()[p.id]||{};return h('button',{class:'gr chev',onclick:()=>openP(p.id)},h('span',{class:'pid'},nameOf(p)),
  h('span',{class:'gt'},h('b',null,p.title),h('small',null,tl(p.t))),h('span',{class:'lv '+p.lv},p.lv),extra||h('span',{class:'st '+(r.s||'')},r.s?MKN[r.s]:'новая'));}
const chip=(q,j,r,curId)=>h('button',{class:'ch '+(r.s||'')+' '+q.lv+(ok(q)?'':' off')+(q.id===curId?' cur':''),title:nameOf(q)+' · уровень '+q.lv+(r.s?' · '+MKN[r.s]:''),'aria-label':nameOf(q)+', уровень '+q.lv+(r.s?', '+MKN[r.s]:''),onclick:()=>openP(q.id)},j+1);

/* ---------- home ---------- */
function vHome(root){const rec=recommend(),due=dueList(),t=today(),lg=(VIEW||S).log||{},P=prog(),goal=S.set.goal||5,dn=(lg[t]||[0])[0];
  let streak=0;for(let d=t;lg[d]&&lg[d][0]>0;d--)streak++;if(!streak)for(let d=t-1;lg[d]&&lg[d][0]>0;d--)streak++;
  let tot=0,sol=0,marks=0;for(const p of PS()){if(P[p.id]&&P[p.id].s)marks++;if(ok(p)){tot++;if(solved(P[p.id]))sol++;}}
  const nm=(VIEW?VIEW.name:S.name)||'';
  root.append(lt(VIEW?'Сводка':nm?'Привет, '+nm.trim().split(/\s+/)[0]:'Сегодня',new Date().toLocaleDateString('ru-RU',{weekday:'long',day:'numeric',month:'long'})),subSeg());
  const nx=h('div',{class:'card nextc'});
  if(rec){const p=PR[rec.i];nx.append(h('div',{class:'eyebrow'},'Следующая задача'),h('div',{class:'big'},nameOf(p)),h('div',{class:'mut'},tl(p.t)),h('p',null,rec.why),
    h('div',{class:'row',style:'margin-top:6px'},h('button',{class:'btn pri lg',onclick:()=>openP(p.id)},'Решать'),h('span',{class:'lv '+p.lv},'уровень '+p.lv),p.lang==='EN'?h('span',{class:'tag'},'EN'):null));}
  else nx.append(h('div',{class:'eyebrow'},'Маршрут пройден'),h('p',null,'На выбранном уровне не осталось нерешённых задач. Поднимите уровень в профиле или повторите трудные задачи.'));
  const gc=h('div',{class:'card goalc'},h('div',{class:'ringw'},ring(dn/goal,116,13,dn>=goal?'var(--green)':'var(--blue)'),h('div',{class:'ringt'},h('b',null,dn),h('span',null,'из '+goal))),
    h('div',{class:'col',style:'gap:4px'},h('h3',null,dn>=goal?'Цель на сегодня выполнена':'Цель на сегодня'),h('p',{class:'mut sm'},dn>=goal?'Можно остановиться или решить ещё одну.':'Осталось решить: '+(goal-dn)+'.'),
      h('p',{class:'mut sm'},streak?'Серия: '+streak+' '+plural(streak,'день','дня','дней')+' подряд.':'Решите задачу, чтобы начать серию.')));
  root.append(h('div',{class:'hero'},nx,gc));
  const tile=(b,s,v)=>h('button',{class:'tile',onclick:()=>go(v)},h('b',null,b),h('span',null,s));
  root.append(h('div',{class:'tiles'},tile(due.length,'на повторение сегодня','review'),tile(sol+' / '+tot,'решено на вашем уровне','stats'),tile(IS().filter(c=>ideaStat(c).done).length+' / '+IS().length,'идей закрыто','map')));
  const TT=TS(),ct=rec&&PR[rec.i].sub===sub()?PR[rec.i].t:TT[0].i,show=[ct,ct+1,ct+2,ct+3].filter(i=>T[i]&&T[i].sub===sub());
  if(!VIEW&&!S.set.nwS&&marks>0&&PR.some(p=>p.id[0]==='s'))root.append(h('div',{class:'card row sb'},h('div',null,h('b',null,'Новое: задачи Савченко'),h('div',{class:'mut sm'},'В темы всех четырёх разделов добавлены задачи из сборника Савченко (2008). Они стоят в своих идеях вместе с остальными, от простого к сложному. Прогресс сохраняется.')),h('div',{class:'row'},h('button',{class:'btn pri',onclick:()=>{S.set.nwS=1;S.upd=Date.now();save();push('m_meta');route();}},'Понятно'))));
  else if(!VIEW&&sub()!=='o'&&SB.o.P.length&&!S.set.nwO&&marks>0)root.append(h('div',{class:'card row sb'},h('div',null,h('b',null,'Новый раздел: оптика'),h('div',{class:'mut sm'},SB.o.P.length+' задач в '+SB.o.T.length+' темах, тот же порядок: тема, идея, от простого к сложному. Прогресс по другим разделам сохраняется.')),h('div',{class:'row'},h('button',{class:'btn pri',onclick:()=>setSub('o')},'Открыть'),h('button',{class:'btn',onclick:()=>{S.set.nwO=1;S.upd=Date.now();save();push('m_meta');route();}},'Скрыть'))));
  else if(!VIEW&&sub()!=='t'&&SB.t.P.length&&!S.set.nwT&&marks>0)root.append(h('div',{class:'card row sb'},h('div',null,h('b',null,'Новый раздел: термодинамика'),h('div',{class:'mut sm'},SB.t.P.length+' задач в '+SB.t.T.length+' темах, тот же порядок: тема, идея, от простого к сложному. Прогресс по другим разделам сохраняется.')),h('div',{class:'row'},h('button',{class:'btn pri',onclick:()=>setSub('t')},'Открыть'),h('button',{class:'btn',onclick:()=>{S.set.nwT=1;S.upd=Date.now();save();push('m_meta');route();}},'Скрыть'))));
  else if(!VIEW&&sub()==='m'&&SB.e.P.length&&!S.set.nwE&&marks>0)root.append(h('div',{class:'card row sb'},h('div',null,h('b',null,'Новый раздел: электродинамика'),h('div',{class:'mut sm'},SB.e.P.length+' задач в '+SB.e.T.length+' темах, тот же порядок: тема, идея, от простого к сложному. Прогресс по механике сохраняется.')),h('div',{class:'row'},h('button',{class:'btn pri',onclick:()=>setSub('e')},'Открыть'),h('button',{class:'btn',onclick:()=>{S.set.nwE=1;S.upd=Date.now();save();push('m_meta');route();}},'Скрыть'))));
  if(false)root.append(h('div',{class:'gl'},h('button',{class:'gr chev',type:'button',onclick:()=>go('stats')},ic('students'),h('span',{class:'gt'},h('b',null,'Отчёт тренеру'),h('small',null,'Решено сегодня: '+sSum(S,dfrom(1)).n+', за 7 дней: '+sSum(S,dfrom(7)).n)))));
  root.append(h('div',{class:'row sb',style:'margin-top:6px'},h('h2',null,'Темы'),h('button',{class:'btn sm',onclick:()=>{MAPSEL=null;go('map');}},'Все '+TT.length)));
  root.append(h('div',{class:'tgrid'},show.map(i=>{const s=topicStat(i);return h('button',{class:'tcard',onclick:()=>{MAPSEL=i;go('map');}},h('div',{class:'no'},h('span',null,'Тема '+T[i].no),i===ct?h('em',null,'вы здесь'):null),h('div',{class:'nm'},T[i].name),bar3(s),h('div',{class:'sm mut num'},(s.e+s.h)+' из '+s.n));})));
  if(marks<5&&!VIEW)root.append(h('div',{class:'card'},h('h3',{style:'margin-bottom:12px'},'Как здесь заниматься'),h('div',{class:'how'},
    h('div',null,h('b',null,'Задачи идут по идеям'),'В теме задачи на одну идею стоят подряд, от простой к сложной. Подсказок и решений нет.'),
    h('div',null,h('b',null,'Отмечайте честно'),'Легко, с трудом или не решил. От отметки зависит следующая задача.'),
    h('div',null,h('b',null,'Не нужно решать всё'),'Две подряд легко — идея закрыта. Не вышло — шаг назад к более простой.'),
    h('div',null,h('b',null,'Трудное возвращается'),'Нерешённая придёт в повторение через 3 дня, решённая с трудом — через 10.'))));}

/* ---------- roadmap ---------- */
function vMap(root){const P=prog(),rec=recommend(),sb=sub(),TT=TS(),c0=S.cs[sb]||S.cur,here=c0&&BY[c0]&&BY[c0].sub===sb?BY[c0].t:(rec&&PR[rec.i].sub===sb?PR[rec.i].t:TT[0].i),sel=MAPSEL!=null&&T[MAPSEL]&&T[MAPSEL].sub===sb?MAPSEL:here,nI=IS().length,nP=PS().length;
  root.append(lt('Маршрут',TT.length+' '+plural(TT.length,'тема','темы','тем')+' · '+nI+' '+plural(nI,'идея','идеи','идей')+' · '+nP+' '+plural(nP,'задача','задачи','задач')),subSeg());
  const list=h('div',{class:'gl tlist'},TT.map(tp=>{const i=tp.i,s=topicStat(i);return h('button',{class:'gr chev'+(i===sel?' sel':''),onclick:()=>{MAPSEL=i;route();}},h('span',{class:'tno'},tp.no),
    h('span',{class:'gt'},h('b',null,tp.name),h('small',null,(s.e+s.h)+' из '+s.n+(i===here?' · вы здесь':''))),ring(s.n?(s.e+s.h)/s.n:0,26,4,s.done?'var(--green)':'var(--blue)'));}));
  const tp=T[sel],s=topicStat(sel),det=h('div',{class:'tdet'});
  det.append(h('button',{class:'crumb backb',onclick:()=>{MAPSEL=null;route();}},ic('back'),'Все темы'),
    h('div',{class:'card col',style:'gap:10px'},h('div',null,h('div',{class:'eyebrow'},'Тема '+tp.no),h('h2',null,tp.name)),bar3(s),
      h('div',{class:'row sb'},h('span',{class:'mut sm num'},'Решено '+(s.e+s.h)+' из '+s.n),h('div',{class:'legend'},h('span',{class:'st e'},'легко'),h('span',{class:'st h'},'с трудом'),h('span',{class:'st f'},'не решена'),h('span',{class:'st k'},'пропущена'))),
      h('p',{class:'sm mut'},'Точка в углу квадрата: задача уровня B (синяя) или C (оранжевая).')));
  tp.blocks.forEach((c,k)=>{const bl=BL[c],st=ideaStat(c);det.append(h('div',{class:'idea'},h('div',{class:'hd'},h('b',null,S.set.ideas?bl.name:'Идея '+(k+1)),st.done?h('span',{class:'tag'},'закрыта'):st.any?h('span',{class:'lv B'},'в работе'):null,h('span',{class:'mut sm num'},st.sol+' из '+st.n)),
    h('div',{class:'chips'},bl.list.map((i,j)=>chip(PR[i],j,P[PR[i].id]||{},S.cur)))));});
  root.append(h('div',{class:'split'+(MAPSEL!=null?' detail':'')},list,det));}

/* ---------- problem ---------- */
function stepP(p,dir){for(let i=p.i+dir;i>=0&&i<PR.length&&PR[i].sub===p.sub;i+=dir)if(ok(PR[i]))return PR[i];return null;}
function doMark(p,m,after){if(VIEW)return;const id=p.id,t=today(),prev=S.p[id]?Object.assign({},S.p[id]):null,plog=S.log[t]?S.log[t].slice():null,plast=S.last,
    taken=TM.id===id?Math.round(tmSec()):0,psess=S.sess&&S.sess.res?Object.assign({},S.sess.res):null;
  mark(id,m);after();
  toast('Отмечено: '+MKN[m],'Отменить',()=>{S.p[id]=prev||{};S.p[id].upd=Date.now();if(plog)S.log[t]=plog;else delete S.log[t];S.last=plast;if(psess&&S.sess)S.sess.res=psess;S.upd=Date.now();SC={};save();push(id);push('m_meta');drawNav();
    if(S.cur===id&&cur()==='p'){if(!prev||!prev.s||prev.s==='k'){TM.id=id;TM.acc=taken;TM.t0=Date.now();TM.run=true;if(!TM.iv)TM.iv=setInterval(tmDraw,1000);tmDraw();}after();}});}
function vProblem(root){let p=S.cur&&BY[S.cur];if(!p){const r=recommend();p=r?PR[r.i]:PS()[0];S.cur=p.id;save();}
  if(p.sub!==sub()){S.set.sub=p.sub;save();drawNav();}
  const tok=RT,bl=BL[p.b],sess=!VIEW&&S.sess&&!S.sess.done&&S.sess.ids.includes(p.id)?S.sess:null,r0=prog()[p.id]||{};
  const endSess=()=>{sess.done=Date.now();save();go('test');};
  const tpill=h('button',{class:'tpill',id:'tmbtn',title:'Таймер: нажмите, чтобы поставить на паузу или запустить','aria-label':'Таймер, пауза или пуск',onclick:()=>{if(VIEW)return;if(TM.id!==p.id)tmStart(p.id);else tmToggle();}},h('i'),h('span',{id:'timer'},'0:00'));
  let left=null;if(sess){sess.i=sess.ids.indexOf(p.id);const s=sess.lim?sess.lim*60-(Date.now()-sess.t0)/1000:null;left=s==null?'':s>0?' · осталось '+fmtT(s):' · время вышло';}
  root.append(h('div',{class:'ptop'},sess?h('b',null,'Контрольная · '+(sess.i+1)+' из '+sess.ids.length+left):h('a',{class:'crumb',href:'#map',onclick:()=>{MAPSEL=p.t;}},ic('back'),tl(p.t)),
    h('div',{class:'row',style:'flex-wrap:nowrap'},sess?h('button',{class:'btn sm',onclick:endSess},'Завершить'):null,tpill)));
  root.append(h('div',{class:'phead'},h('h1',{class:'ptitle'},nameOf(p)),isA(p)&&!sess?h('div',{class:'psub'},p.title):null,
    h('div',{class:'row'},h('span',{class:'lv '+p.lv},'уровень '+p.lv),p.lang==='EN'?h('span',{class:'tag'},'на английском'):null,p.star?h('span',{class:'tag'},p.id[0]==='e'||p.id[0]==='t'||p.id[0]==='o'||p.id[0]==='s'?'со звёздочкой в сборнике':'в книге есть решение'):null,h('span',{class:'mut sm'},srcOf(p)),
      p.twin&&BY[p.twin]&&!sess?h('button',{class:'btn sm',onclick:()=>openP(p.twin)},'Та же задача: '+nameOf(BY[p.twin])):null)));
  const strip=h('div',{class:'strip'});
  const drawStrip=()=>{if(sess)return;const P=prog();strip.replaceChildren(...bl.list.map((i,j)=>chip(PR[i],j,P[PR[i].id]||{},p.id)));};
  if(!sess){root.append(h('div',{class:'stripw'},h('div',{class:'mut sm'},'Идея '+(bl.k+1)+' из '+T[p.t].blocks.length+' · задача '+(p.j+1)+' из '+bl.list.length),strip));drawStrip();
    setTimeout(()=>{const c=strip.querySelector('.cur');if(c)strip.scrollLeft=c.offsetLeft-strip.clientWidth/2+c.offsetWidth/2;},0);}
  const pv=stepP(p,-1),nx=stepP(p,1),paper=h('div',{class:'paper'},h('div',{class:'empty'},'Загружаю условие…')),peeks=h('div',{class:'col'});let content=null;
  const Z=[.8,.9,1,1.15,1.3,1.5,1.75,2],zoom=d=>{const k0=Z.indexOf(S.set.zoom),k=Math.max(0,Math.min(Z.length-1,(k0<0?2:k0)+d));S.set.zoom=Z[k];S.upd=Date.now();save();if(content)fillPaper(paper,p,content);};
  let trBtn=null,trPanel=null;
  if(p.lang==='EN'&&!TROFF){const k=p.id,alive=()=>tok===RT;let started=false;
    trBtn=h('button',{class:'btn sm trb',type:'button','aria-pressed':'false','aria-controls':'trp',title:'Перевести условие с английского на русский'},ic('tr'),h('span',null,'Перевод'),h('small',null,'EN → RU'));trBtn.hidden=true;
    trPanel=h('div',{class:'trp',id:'trp',role:'region','aria-label':'Перевод условия на русский'});trPanel.hidden=true;
    const start=force=>trBind(v,k,j=>loadIdea(p.b).then(x=>{const d=x[p.id];if(!d)throw new Error('no');return trProbWork(j,p,d);}),force,alive),
      v=trView(()=>start(true),()=>{const j=TRJ[k];if(j&&!j.end)j.ac.abort();});
    const setOn=on=>{trPanel.hidden=!on;trBtn.classList.toggle('on',on);trBtn.setAttribute('aria-pressed',String(on));};
    const close=()=>{setOn(false);S.set.tr=0;S.upd=Date.now();save();trBtn.focus();};
    const open=user=>{setOn(true);if(user){S.set.tr=1;S.upd=Date.now();save();}if(!started){started=true;start(false);}};
    trPanel.append(h('div',{class:'trh'},ic('tr'),h('b',null,'Перевод на русский'),h('span',{class:'sp'}),h('button',{class:'ib',type:'button','aria-label':'Скрыть перевод',title:'Скрыть перевод',onclick:close},ic('x'))),v.el);
    trBtn.addEventListener('click',()=>trPanel.hidden?open(true):close());
    const show=()=>{if(!alive()||TROFF)return;trBtn.hidden=false;if(S.set.tr&&trPanel.hidden)open(false);};
    trSmp().then(s=>{if(s)show();});trGet(k).then(c=>{if(c)show();});}
  root.append(h('div',{class:'paperc'},h('div',{class:'ptools'},
    h('div',{class:'seg'},h('button',{type:'button',onclick:()=>zoom(-1),'aria-label':'Мельче'},'A−'),h('button',{type:'button',onclick:()=>zoom(1),'aria-label':'Крупнее'},'A+')),
    h('button',{class:'btn sm',onclick:async()=>{if(!content)return;toast(await copyText(plain(content))?'Условие скопировано':'Не получилось скопировать. Выделите текст мышью.');}},ic('copy'),'Копировать'),trBtn,h('span',{class:'sp'}),
    sess?null:[h('button',{class:'ib',disabled:!pv,'aria-label':'Предыдущая задача',title:'Предыдущая задача',onclick:()=>pv&&openP(pv.id)},ic('back')),h('button',{class:'ib',disabled:!nx,'aria-label':'Следующая задача по порядку',title:'Следующая задача по порядку',onclick:()=>nx&&openP(nx.id)},ic('fwd'))]),paper,trPanel),peeks);
  loadIdea(p.b).then(data=>{if(tok!==RT)return;content=data[p.id];if(!content){paper.replaceChildren(h('div',{class:'empty'},'Для этой задачи нет условия в данных.'));return;}
    fillPaper(paper,p,content);
    if(content.n)peeks.append(h('div',{class:'gl peek pnote'},content.n.map((t,i)=>h('p',{class:i?'':'mut sm'},t))));
    (content.r||[]).forEach(id=>{const q=BY[id];if(!q)return;const box=h('div',{class:'gl peek'}),lab='Показать задачу '+nameOf(q)+', на которую ссылается условие',btn=h('button',{class:'btn',onclick:async()=>{if(box.childNodes.length>1){box.replaceChildren(btn);btn.textContent=lab;return;}
        try{const dd=(await loadIdea(q.b))[q.id],pp=h('div',{class:'paper'});box.append(pp);fillPaper(pp,q,dd);btn.textContent='Скрыть задачу '+nameOf(q);}catch(e){toast('Не удалось загрузить задачу '+nameOf(q));}}},lab);
      box.append(btn);peeks.append(box);});
  }).catch(()=>{if(tok===RT)paper.replaceChildren(h('div',{class:'empty'},'Не удалось загрузить условие. Проверьте соединение и обновите страницу.'));});
  if(!sess)root.append(solBlock(p,tok));
  if(!VIEW){const keep=(k,v)=>{const r=S.p[p.id]||(S.p[p.id]={});r[k]=v;r.upd=Date.now();save();push(p.id);},ta=h('textarea',{id:'note',placeholder:'что было трудным, что спросить у тренера',oninput:e=>keep('note',e.target.value)});ta.value=r0.note||'';
    const d=h('details',{class:'disc gl'},h('summary',{class:'gr chev'},h('span',{class:'gt'},h('b',null,'Мой ответ и заметка')),h('span',{class:'gv'},r0.a||r0.note?'есть запись':'')),
      h('div',{class:'discb'},h('label',{class:'field',for:'ans'},'Ответ',h('input',{type:'text',id:'ans',value:r0.a||'',placeholder:'например: v = 2,4 м/с',oninput:e=>keep('a',e.target.value)})),h('label',{class:'field',for:'note'},'Заметка для себя',ta)));
    if(r0.a||r0.note)d.open=true;root.append(d);}
  else if(r0.a||r0.note)root.append(h('div',{class:'card col',style:'gap:6px'},r0.a?h('p',null,h('b',null,'Ответ ученика: '),r0.a):null,r0.note?h('p',null,h('b',null,'Заметка: '),r0.note):null));
  const next=h('div',{class:'col'}),bar=h('div',{class:'abar'});root.append(next,bar);let edit=false,primary=null;
  const act=m=>{edit=false;doMark(p,m,draw);setTimeout(()=>bar.scrollIntoView({block:'end',behavior:'smooth'}),60);};
  function draw(){const r=prog()[p.id]||{};drawStrip();next.replaceChildren();primary=null;
    if(r.s){const note=(r.t?'время '+fmtT(r.t):'')+(r.s==='f'?(r.t?' · ':'')+'вернётся в повторение через 3 дня':r.s==='h'?(r.t?' · ':'')+'вернётся через 10 дней':'');
      if(sess){const k=sess.ids.indexOf(p.id),rest=sess.ids.find((id,j)=>j>k&&!sess.res[id])||sess.ids.find(id=>!sess.res[id]);primary=rest?['Следующая задача',()=>openP(rest)]:['Результаты',endSess];}
      else if(!VIEW){const sg=suggest(p.id);next.append(h('div',{class:'sec'},'Что дальше'));
        if(sg.length){primary=['Дальше: '+nameOf(PR[sg[0].i]),()=>openP(PR[sg[0].i].id)];
          next.append(h('div',{class:'gl'},sg.map(s=>{const q=PR[s.i];return h('button',{class:'gr chev',onclick:()=>openP(q.id)},h('span',{class:'pid'},nameOf(q)),h('span',{class:'gt'},h('b',{style:'white-space:normal'},s.why),h('small',null,tl(q.t))),h('span',{class:'lv '+q.lv},q.lv));})));}
        else{primary=['К повторению',()=>go('review')];next.append(h('div',{class:'card mut'},'На вашем уровне задач дальше нет. Загляните в повторение или поднимите уровень в профиле.'));}}
      if(VIEW){bar.hidden=true;next.append(h('div',{class:'card'},h('span',{class:'st '+r.s},'Задача '+MKN[r.s]+(note?' · '+note:''))));return;}
      if(!edit){bar.className='abar done';bar.replaceChildren(h('div',{class:'dst'},h('span',{class:'st '+r.s},'Задача '+MKN[r.s]),h('span',{class:'sm mut'},note?note+' · ':'',h('button',{class:'lnk',style:'font-size:13px',onclick:()=>{edit=true;draw();}},'изменить отметку'))),
        primary?h('button',{class:'btn pri lg',onclick:primary[1]},primary[0]):null);return;}}
    if(VIEW){bar.hidden=true;return;}
    bar.className='abar';bar.replaceChildren(...MK.map(([m,t],i)=>h('button',{class:'mk '+m,title:t+' (клавиша '+(i+1)+')','aria-label':t,onclick:()=>act(m)},ic(MI[m]),h('span',null,MKS[m]))));}
  draw();REDRAW=draw;
  if(!VIEW&&(!r0.s||r0.s==='k'))tmStart(p.id);else{tmOff();tmDraw();}
  KEYS={mark:m=>{if(!VIEW)act(m);},prev:()=>!sess&&pv&&openP(pv.id),next:()=>!sess&&nx&&openP(nx.id),go:()=>{if(primary&&!edit)primary[1]();}};}
document.addEventListener('keydown',e=>{if(cur()!=='p'||!KEYS||e.ctrlKey||e.metaKey||e.altKey||$('.modal'))return;const t=e.target;if(t&&/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))return;
  if(e.key>='1'&&e.key<='4'){KEYS.mark(MK[+e.key-1][0]);e.preventDefault();}else if(e.key==='ArrowLeft')KEYS.prev();else if(e.key==='ArrowRight')KEYS.next();else if(e.key==='Enter'&&(!t||t.tagName!=='BUTTON'&&t.tagName!=='A'&&t.tagName!=='SUMMARY')){KEYS.go();e.preventDefault();}});

/* ---------- review ---------- */
function vReview(root){const P=prog(),t=today(),due=dueList(),soon=PR.filter(p=>{const r=P[p.id];return r&&r.due&&r.due>t;}).sort((a,b)=>P[a.id].due-P[b.id].due);
  root.append(lt('Повторение',due.length?'сегодня: '+due.length:'на сегодня всё',due.length&&!VIEW?h('button',{class:'btn pri',onclick:()=>openP(due[0].id)},'Начать'):null));
  root.append(h('p',{class:'mut'},'Сюда возвращаются задачи, которые не получились (через 3 дня) или дались с трудом (через 10 дней). Решите заново и отметьте результат: «легко» убирает задачу из повторения.'));
  const when=p=>{const d=P[p.id].due-t;return h('span',{class:'st '+P[p.id].s},d<=0?'сегодня':'через '+d+' дн.');};
  root.append(h('div',{class:'sec'},'Пора повторить'),due.length?h('div',{class:'gl'},due.map(p=>plRow(p,when(p)))):h('div',{class:'gl'},h('div',{class:'empty'},'Сегодня повторять нечего.')));
  if(soon.length)root.append(h('div',{class:'sec'},'Скоро'),h('div',{class:'gl'},soon.slice(0,60).map(p=>plRow(p,when(p)))));}

/* ---------- test ---------- */
function startTest(ti,n,lim){const P=prog(),ideas=(ti>=0?T[ti].blocks:IS().filter(c=>ideaStat(c).any)).slice();
  for(let i=ideas.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[ideas[i],ideas[j]]=[ideas[j],ideas[i]];}
  const ids=[];for(let pass=0;pass<3&&ids.length<n;pass++)for(const c of ideas){if(ids.length>=n)break;const L=avail(c).filter(i=>!solved(P[PR[i].id])&&!ids.includes(PR[i].id));if(L.length)ids.push(PR[L[Math.floor(Math.random()*L.length)]].id);}
  if(!ids.length){toast(ti>=0?'В этой теме не осталось нерешённых задач вашего уровня.':'Сначала начните хотя бы одну тему или выберите тему из списка.');return;}
  S.sess={ids,i:0,t0:Date.now(),lim,res:{},ti};save();openP(ids[0]);}
function vTest(root){root.append(lt('Контрольная'),subSeg());const s=VIEW?null:S.sess;
  if(s&&!s.done){const d=Object.keys(s.res).length;root.append(h('div',{class:'card col'},h('h3',null,'Идёт контрольная'),h('p',{class:'mut'},'Отмечено '+d+' из '+s.ids.length+'.'),h('div',{class:'row'},h('button',{class:'btn pri lg',onclick:()=>openP(s.ids.find(id=>!s.res[id])||s.ids[0])},'Продолжить'),h('button',{class:'btn',onclick:()=>{s.done=Date.now();save();route();}},'Завершить'))));return;}
  if(s&&s.done){const ok2=s.ids.filter(id=>s.res[id]==='e'||s.res[id]==='h').length;
    root.append(h('div',{class:'card sthero'},h('div',{class:'ringw'},ring(ok2/s.ids.length,96,11,'var(--green)'),h('div',{class:'ringt'},h('b',{style:'font-size:24px'},ok2+'/'+s.ids.length))),h('div',null,h('h3',null,'Результат последней контрольной'),h('p',{class:'mut sm'},'время '+fmtT((s.done-s.t0)/1000)+(s.ti>=0&&T[s.ti]?' · '+SUBN[T[s.ti].sub].toLowerCase()+', тема '+T[s.ti].no:' · все начатые темы')))),
      h('div',{class:'gl'},s.ids.map(id=>plRow(BY[id],h('span',{class:'st '+(s.res[id]||'')},s.res[id]?MKN[s.res[id]]:'без отметки')))));}
  if(VIEW){root.append(h('div',{class:'gl'},h('div',{class:'empty'},'Контрольные запускает сам ученик.')));return;}
  let n=5,lim=0;const sel=h('select',{id:'tt'},h('option',{value:-1},'Все начатые темы вперемешку'),TS().map(t=>h('option',{value:t.i},t.no+'. '+t.name)));
  root.append(h('p',{class:'mut'},'Задачи из разных идей вперемешку, без названий тем и идей: нужно самому понять, какая идея работает. Берутся только нерешённые задачи вашего уровня.'),
    h('div',{class:'gl'},h('label',{class:'gr wr',for:'tt'},h('span',{class:'gt'},h('b',null,'Откуда задачи')),h('span',{style:'flex:1 1 260px'},sel)),
      h('div',{class:'gr wr'},h('span',{class:'gt'},h('b',null,'Сколько задач')),seg([[3,'3'],[5,'5'],[8,'8']],n,v=>{n=+v;},'Сколько задач')),
      h('div',{class:'gr wr'},h('span',{class:'gt'},h('b',null,'Время')),seg([[0,'Без лимита'],[30,'30 мин'],[60,'1 час'],[90,'1,5 часа']],lim,v=>{lim=+v;},'Время'))),
    h('div',null,h('button',{class:'btn pri lg',onclick:()=>startTest(+sel.value,n,lim)},'Начать контрольную')));}

/* ---------- stats ---------- */
function vStats(root){const P=prog(),lg=(VIEW||S).log||{},t=today();let tot=0,e=0,hh=0,f=0,time=0;const lv={A:[0,0],B:[0,0],C:[0,0]};
  for(const p of PS()){const r=P[p.id];lv[p.lv][1]++;if(solved(r))lv[p.lv][0]++;if(r)time+=r.t||0;if(!ok(p))continue;tot++;if(r){if(r.s==='e')e++;else if(r.s==='h')hh++;else if(r.s==='f')f++;}}
  const days=Object.keys(lg).filter(d=>lg[d][0]>0).length,closed=IS().filter(c=>ideaStat(c).done).length;
  root.append(lt(VIEW?'Статистика: '+(VIEW.name||'ученик'):'Статистика',SB.e.P.length?SUBN[sub()]:null),subSeg());
  root.append(h('div',{class:'card sthero'},h('div',{class:'ringw'},ring(tot?(e+hh)/tot:0,132,14,'var(--green)'),h('div',{class:'ringt'},h('b',null,e+hh),h('span',null,'из '+tot))),
    h('div',{class:'col',style:'gap:4px;flex:1;min-width:200px'},h('h2',null,'Решено на выбранном уровне'),h('p',{class:'mut'},'Легко: '+e+' · с трудом: '+hh+' · пока не решено: '+f))));
  root.append(h('div',{class:'tiles'},[[closed+' / '+IS().length,'идей закрыто'],[fmtH(time),'за задачами'],[days,plural(days,'день','дня','дней')+' с занятиями']].map(([b,s])=>h('div',{class:'tile'},h('b',null,b),h('span',null,s)))));
  const act=h('div',{class:'act'});let mx=1;for(let d=t-27;d<=t;d++)mx=Math.max(mx,(lg[d]||[0])[0]);
  for(let d=t-27;d<=t;d++){const v=(lg[d]||[0])[0];act.append(h('i',{class:v?'':'z',style:'height:'+(v?Math.max(10,v/mx*100):4)+'%',title:dayStr(d)+': '+v}));}
  root.append(h('div',{class:'card col'},h('h3',null,'Последние 4 недели'),act,h('div',{class:'row sb sm mut'},h('span',null,dayStr(t-27)),h('span',null,'задач в день, максимум '+mx),h('span',null,dayStr(t)))));
  root.append(h('div',{class:'card col'},h('h3',null,'По уровням'),['A','B','C'].map(L=>h('div',{class:'trow'},h('span',null,h('span',{class:'lv '+L},L),' ',L==='A'?'до теории IZhO':L==='B'?'золото IZhO':'заметно выше'),h('div',{class:'bar'},h('i',{class:'e',style:'width:'+(lv[L][1]?lv[L][0]/lv[L][1]*100:0)+'%'})),h('span',{class:'n'},lv[L][0]+' / '+lv[L][1])))));
  root.append(h('div',{class:'sec'},'По темам'),h('div',{class:'gl'},TS().map(tp=>{const i=tp.i,s=topicStat(i);return h('button',{class:'gr',onclick:()=>{MAPSEL=i;go('map');}},h('span',{class:'tno'},tp.no),h('span',{class:'gt'},h('b',null,tp.name),h('div',{style:'margin-top:6px'},bar3(s))),h('span',{class:'gv num'},(s.e+s.h)+' / '+s.n));})));
  const weak=IS().map(c=>[c,ideaStat(c)]).filter(([c,s])=>s.fail>0&&!s.done).sort((a,b)=>b[1].fail-a[1].fail).slice(0,12);
  root.append(h('div',{class:'sec'},'Идеи, где застряли'),h('div',{class:'gl'},weak.length?weak.map(([c,s])=>{const bl=BL[c],fp=bl.list.map(i=>PR[i]).find(p=>(P[p.id]||{}).s==='f');return h('button',{class:'gr chev',onclick:()=>fp&&openP(fp.id)},h('span',{class:'gt'},h('b',null,bl.name),h('small',null,'Тема '+T[bl.t].no+' · не решено: '+s.fail+', решено: '+s.sol+' из '+s.n)),fp?h('span',{class:'gv'},nameOf(fp)):null);}):h('div',{class:'empty'},'Нерешённых задач пока нет.')));}

/* ---------- search ---------- */
let Q={q:'',t:'',lv:'',st:'',lang:'',src:'',part:'',all:''};const TXTS={};
/* источник задачи: олимпиада или книга (g), внутри — год, глава или часть (y) */
const SRCRU={'Kalda handout':'Кальда, хендауты','Kevin Zhou handout':'Kevin Zhou, хендауты','Kiisk E&M handout':'Kiisk, электричество и магнетизм','Japan PhO book':'Японская книга олимпиад','All-Russian':'Всероссийская олимпиада','Kazakhstan':'Республиканская олимпиада Казахстана'};
const IROD={1:'Механика',2:'Электромагнетизм',3:'Колебания и волны',4:'Оптика',5:'Квантовая физика',6:'Физика макросистем'};
const KALDA={Mech:'Механика',Circ:'Электрические цепи',Therm:'Термодинамика',Opt:'Оптика'};
function srcG(p){if(p._g)return p._g;let g,k='bk',y='',yl='',lab='Часть';const c0=numOf(p).split('.')[0];
  if(!isA(p)){lab=p.id[0]==='s'?'Глава':'Параграф';y=c0;yl=(p.id[0]==='s'?'Глава ':'§ ')+c0;
    g=p.id[0]==='s'?'Савченко':p.id[0]==='e'?'Овчинкин (МФТИ) · электричество':p.id[0]==='t'?'Овчинкин (МФТИ) · термодинамика':p.id[0]==='o'?'Овчинкин (МФТИ) · оптика':'Овчинкин (МФТИ) · механика';}
  else{const m=/^(.*?)\s+(\d{4})\s+·\s+(.*)$/.exec(p.src||'');
    if(!m){g=p.src||'Другое';}
    else{const nm=m[1],rest=m[3];g=SRCRU[nm]||nm;
      if(nm==='Иродов'){if(m[2]==='1981'){y='1981';yl='Только в издании 1981 г.';}else{y=rest.split('.')[0];yl='Часть '+y+'. '+IROD[y];}}
      else if(nm==='Japan PhO book'){lab='Глава';y=rest.replace(/^pr\s*/,'').split('.')[0];yl='Глава '+y;}
      else if(nm==='Kalda handout'){y=rest.split(' ')[0];yl=KALDA[y]||y;}
      else if(nm==='Kevin Zhou handout'){lab='Хендаут';y=rest.split(' ')[0];yl=y;}
      else if(nm==='Kiisk E&M handout'){}
      else{k='ol';lab='Год';y=m[2];yl=m[2];}}}
  return p._g={g,k,y,yl,lab};}
let SRCL=null;const srcList=()=>{if(SRCL)return SRCL;const m={};for(const p of PR){const s=srcG(p),e=m[s.g]||(m[s.g]={g:s.g,k:s.k,lab:s.lab,n:0,subs:new Set(),parts:{}});e.n++;e.subs.add(p.sub);if(s.y){const q=e.parts[s.y]||(e.parts[s.y]={y:s.y,yl:s.yl,n:0,subs:new Set()});q.n++;q.subs.add(p.sub);}}
  return SRCL=Object.values(m).sort((x,y)=>y.n-x.n);};
const NATC=new Intl.Collator('ru',{numeric:true}),irLast=s=>s.replace('Иродов 1981','Иродов 9981'); /* задачи, которых нет в новом издании, — в конце */
function vSearch(root){root.append(lt('Поиск'),subSeg());const sb=sub(),TXT=id=>{const t=TXTS[BY[id].sub];return t&&t[id]||'';};
  const TF={m:'d/text.json',e:'d/text_e.json',t:'d/text_t.json',o:'d/text_o.json'},need=()=>Q.all?SUBS():[sb],ready=()=>need().every(s=>TXTS[s]);
  const loadT=()=>{for(const s of need())if(!TXTS[s]&&TXTS[s]!==0){TXTS[s]=0;fetch(TF[s]).then(r=>r.json()).then(j=>{TXTS[s]=j;if(cur()==='search'&&sub()===sb)run();}).catch(()=>{delete TXTS[s];});}};
  const out=h('div',{class:'col'}),flt=h('div',{class:'filters'}),inp=h('input',{type:'search',id:'q',value:Q.q,placeholder:'Номер (7.65, M0123), слова из условия или источник (IPhO 2011)','aria-label':'Что ищем'});
  const mk=(id,label,opts,key,on)=>{const s=h('select',{id},opts.map(o=>Array.isArray(o[1])?h('optgroup',{label:o[0]},o[1].map(([v,t])=>h('option',{value:v,selected:String(Q[key])===String(v)},t))):h('option',{value:o[0],selected:String(Q[key])===String(o[0])},o[1])));
    s.addEventListener('change',()=>{Q[key]=s.value;if(on)on();else run();});return h('label',{class:'field',for:id},label,s);};
  const inScope=e=>Q.all||e.subs.has(sb),cnt=e=>Q.all?e.n:PS().filter(p=>srcG(p).g===e.g).length;
  const drawF=()=>{const L=srcList().filter(inScope),cur0=L.find(e=>e.g===Q.src);if(Q.src&&!cur0){Q.src='';Q.part='';}
    const grp=k=>L.filter(e=>e.k===k).map(e=>[e.g,e.g+' · '+cnt(e)]);
    let parts=cur0?Object.values(cur0.parts).filter(q=>Q.all||q.subs.has(sb)):[];parts.sort((x,y)=>cur0&&cur0.k==='ol'?NATC.compare(y.y,x.y):NATC.compare(x.y,y.y));
    if(Q.part&&!parts.some(q=>q.y===Q.part))Q.part='';
    flt.replaceChildren(...[
      mk('fsrc','Олимпиада или книга',[['','Все источники'],['Олимпиады',grp('ol')],['Книги и сборники',grp('bk')]].filter(o=>!Array.isArray(o[1])||o[1].length),'src',()=>{Q.part='';drawF();run();}),
      parts.length>1?mk('fpart',cur0.lab,[['',cur0.lab==='Год'?'Все годы':'Все']].concat(parts.map(q=>[q.y,q.yl])),'part'):null,
      h('div',{class:'field'},'Где искать',seg([['','Этот раздел'],['1','Все']],Q.all,v=>{Q.all=v;if(v)Q.t='';loadT();drawF();run();},'Где искать')),
      Q.all?null:mk('ft','Тема',[['','Все темы']].concat(TS().map(t=>[t.i,t.no+'. '+t.name])),'t'),
      h('div',{class:'field'},'Уровень',seg([['','Все'],['A','A'],['B','B'],['C','C']],Q.lv,v=>{Q.lv=v;run();},'Уровень')),
      mk('fs','Статус',[['','Любой'],['n','Новые'],['e','Решены легко'],['h','Решены с трудом'],['f','Не решены'],['k','Пропущены']],'st'),
      h('div',{class:'field'},'Язык условия',seg([['','Все'],['RU','Рус'],['EN','Eng']],Q.lang,v=>{Q.lang=v;run();},'Язык условия'))].filter(Boolean));};
  const row=p=>{const r=prog()[p.id]||{};return h('button',{class:'gr chev',onclick:()=>openP(p.id)},h('span',{class:'pid'},nameOf(p)),
    h('span',{class:'gt'},h('b',null,p.title),h('small',null,(Q.all?SUBSH[p.sub]+' · ':'')+(Q.src||Q.all?srcOf(p):tl(p.t)))),h('span',{class:'lv '+p.lv},p.lv),h('span',{class:'st '+(r.s||'')},r.s?MKN[r.s]:'новая'));};
  const run=()=>{const P=prog(),q=Q.q.trim().toLowerCase().replace(/irodov/g,'иродов').replace(/^(овч|эл|терм|опт|сав)\.?\s*(?=\d)/,''),qw=q.split(/\s+/).filter(Boolean);
    let res=(Q.all?PR:PS()).filter(p=>(Q.all||Q.t===''||p.t===+Q.t)&&(!Q.lv||p.lv===Q.lv)&&(!Q.lang||p.lang===Q.lang)&&(!Q.st||(Q.st==='n'?!(P[p.id]||{}).s:(P[p.id]||{}).s===Q.st))&&(!Q.src||srcG(p).g===Q.src&&(!Q.part||srcG(p).y===Q.part)));
    if(q){const byId=res.filter(p=>{const k=numOf(p).toLowerCase();return k===q||k.startsWith(q);}),seen=new Set(byId);
      /* источник словами: «ipho 2011», «казахстан 2019», «иродов» */
      const byS=q.length>=3?res.filter(p=>{if(seen.has(p))return false;const s=(srcOf(p)+' '+srcG(p).g).toLowerCase();return qw.every(w=>s.includes(w));}):[];byS.forEach(p=>seen.add(p));
      const byTx=q.length>=3?res.filter(p=>!seen.has(p)&&(TXT(p.id)+' '+p.title).toLowerCase().includes(q)):[];res=byId.concat(byS,byTx);}
    else if(Q.src&&isA(res[0]||{id:'x'}))res=res.slice().sort((x,y)=>NATC.compare(irLast(x.src),irLast(y.src)));
    out.replaceChildren(h('div',{class:'sec'},'Найдено: '+res.length+(res.length>150?', показаны первые 150':'')+(q.length>=3&&!ready()?' · текст условий ещё загружается':'')),h('div',{class:'gl'},res.length?res.slice(0,150).map(row):h('div',{class:'empty'},'Ничего не нашлось. Проверьте номер или измените фильтры.')));};
  let tm=0;inp.addEventListener('input',()=>{Q.q=inp.value;clearTimeout(tm);tm=setTimeout(run,160);});
  drawF();root.append(inp,flt,out);run();loadT();}

/* ---------- more, profile ---------- */
function vMore(root){root.append(lt('Ещё'),h('div',{class:'gl'},[['test','Контрольная','задачи вперемешку на время'],['works','Работы','проверенные работы и апелляции'],...(UCANV?[['students','Ученики','кто сколько решил']]:[]),['stats','Статистика','прогресс по темам и уровням'],['search','Поиск','по номеру или словам из условия'],['me','Профиль','уровень, цель, код прогресса']].map(([k,t,s])=>h('a',{class:'gr chev',href:'#'+k},ic(k),h('span',{class:'gt'},h('b',null,t),h('small',null,s))))));}
function vMe(root){root.append(lt('Профиль'));
  const setv=(k,v)=>{S.set[k]=v;S.upd=Date.now();SC={};save();push('m_meta');drawNav();};
  const rowc=(t,s,c)=>h('div',{class:'gr wr'},h('span',{class:'gt'},h('b',null,t),s?h('small',null,s):null),c);
  root.append(h('div',{class:'sec'},SITE.role==='coach'?'Тренер':'Ученик'),h('div',{class:'gl'},h('div',{class:'gr wr'},h('span',{class:'gt'},h('b',null,SITE.name),h('small',null,'Логин: '+SITE.login)),h('button',{class:'btn',type:'button',onclick:siteOut},'Выйти'))));
  root.append(h('div',{class:'sec'},'Занятия'),h('div',{class:'gl'},
    SUBS().length>1?rowc('Раздел',SUBS().map(v=>SUBN[v]+': '+SB[v].P.length).join(' · ')+' задач. Отметки хранятся по всем разделам.',h('div',{class:'subr'+(SUBS().length>2?' s3':'')},seg(SUBO(),sub(),setSub,'Раздел'))):null,
    rowc('Мой уровень','A: до теории IZhO. B: золото IZhO. C: заметно выше.',seg([['A','A'],['B','A и B'],['C','Все']],S.set.lvl,v=>setv('lvl',v),'Мой уровень')),
    rowc('Цель на день','Сколько задач решать каждый день',seg([[3,'3'],[5,'5'],[8,'8'],[12,'12']],S.set.goal||5,v=>setv('goal',+v),'Цель на день')),
    rowc('Язык условий','Часть олимпиадных задач дана на английском',seg([['all','Все'],['RU','Русский'],['EN','English']],S.set.lang,v=>setv('lang',v),'Язык условий'))));
  root.append(h('div',{class:'sec'},'Вид'),h('div',{class:'gl'},
    rowc('Названия идей в маршруте','Если выключить, идеи будут просто пронумерованы',sw(!!S.set.ideas,v=>setv('ideas',v?1:0),'Названия идей в маршруте')),
    rowc('Светлая бумага в тёмной теме','Условие чёрным по белому, как в книге',sw(!!S.set.light,v=>setv('light',v?1:0),'Светлая бумага в тёмной теме')),
    rowc('Крупный текст на телефоне','Строки задач из русских сборников делятся пополам, чтобы буквы были крупнее',sw(S.set.big!==0,v=>setv('big',v?1:0),'Крупный текст на телефоне'))));
  root.append(h('p',{class:'foot'},SYNC==='ok'?'Прогресс сохраняется сам. Тренер видит, сколько вы решили.':'Сейчас нет связи с базой. Отметки сохранены на этом устройстве и отправятся, когда связь появится.'));
  if(UCANV)root.append(h('div',{class:'sec'},'Свои решения (тренер)'),usolCard());
  const code=h('textarea',{class:'code',id:'code',readonly:true,'aria-label':'Код прогресса'});packCode().then(c=>{code.value=c;});
  root.append(h('div',{class:'sec'},'Код прогресса'),h('div',{class:'card col'},h('p',{class:'sm mut'},'Запасная копия: все ваши отметки, время, ответы и заметки.'),code,
    h('div',{class:'row'},h('button',{class:'btn pri',onclick:async()=>toast(await copyText(code.value)?'Код скопирован':'Не получилось скопировать. Выделите код и скопируйте вручную.')},'Скопировать код'),
      DL?h('button',{class:'btn',onclick:async()=>{try{await DL.save({filename:'physics-progress-'+(S.name||'student').replace(/[^\wа-яё-]+/gi,'_')+'.txt',data:code.value});}catch(e){toast('Файл не сохранён. Скопируйте код.');}}},'Сохранить файлом'):null)));
  const inp=h('textarea',{class:'code',id:'imp',placeholder:'Вставьте сюда код, который начинается с MECHZ1: или MECHJ1:','aria-label':'Код для загрузки'});let armed=0;
  const rd=async()=>{try{return await unpackCode(inp.value);}catch(e){toast('Код не читается. Скопируйте его целиком, от MECH до конца.');return null;}};
  const rep=h('button',{class:'btn',onclick:async()=>{if(Date.now()-armed>5000){armed=Date.now();rep.textContent='Нажмите ещё раз: мой прогресс будет заменён';return;}const d=await rd();armed=0;rep.textContent='Заменить мой прогресс';if(!d)return;
    S.p=d.p;S.log=d.log;S.last=null;S.cur=null;S.cs={};S.ls={};S.sess=null;S.upd=Date.now();for(const id in S.p)S.p[id].upd=Date.now();SC={};save();Object.keys(S.p).forEach(push);push('m_meta');toast('Прогресс загружен: задач с отметками '+Object.keys(d.p).length);route();}},'Заменить мой прогресс');
  root.append(h('div',{class:'sec'},'Загрузить код'),h('div',{class:'card col'},h('p',{class:'sm mut'},'Решали раньше на странице в Claude? Скопируйте там код прогресса в профиле, вставьте сюда и нажмите «Заменить мой прогресс».'),inp,
    h('div',{class:'row'},SITE.role==='coach'?h('button',{class:'btn',onclick:async()=>{const d=await rd();if(!d)return;VIEW=d;SC={};go('stats');}},'Посмотреть как тренер'):null,rep)));
  let arm2=0;const rs=h('button',{class:'btn red',onclick:()=>{if(Date.now()-arm2>5000){arm2=Date.now();rs.textContent='Нажмите ещё раз: все отметки будут стёрты';return;}const nm=S.name,st=S.set,old=Object.keys(S.p);S=DEF();S.name=nm;S.set=st;S.upd=Date.now();SC={};save();
    if(dbh)old.forEach(id=>{dbh.doc('data/users/'+uid+'/'+dkey(id)).delete().catch(()=>{});});push('m_meta');toast('Прогресс очищен');route();}},'Начать заново');
  root.append(h('div',{class:'sec'},'Сброс'),h('div',{class:'gl'},h('div',{class:'gr wr'},h('span',{class:'gt'},h('b',null,'Стереть все отметки'),h('small',null,'Ответы и заметки тоже удалятся на этом устройстве'+(dbh?' и в аккаунте':'')+'. Сначала сохраните код прогресса.')),rs)));}
function onboard(){if(VIEW||S.set.onb||Object.keys(S.p).length)return;let lvl=S.set.lvl,goal=S.set.goal||5;
  const m=h('div',{class:'modal',role:'dialog','aria-modal':'true','aria-label':'Знакомство'}),nm=h('input',{type:'text',id:'onm',maxlength:60,placeholder:'Имя и фамилия'});
  let sb0=sub();const done=()=>{S.set.onb=1;S.set.nwE=1;S.set.nwT=1;S.set.nwO=1;S.set.nwS=1;S.set.sub=sb0;S.set.lvl=lvl;S.set.goal=goal;S.name=SITE.name;S.upd=Date.now();SC={};save();push('m_meta');m.remove();route();};
  m.append(h('div',{class:'msheet'},h('h2',null,'Добро пожаловать'),h('p',{class:'mut'},SB.o.P.length?'Здесь '+SB.m.P.length+' задач по механике, '+SB.e.P.length+' по электродинамике, '+SB.t.P.length+' по термодинамике и '+SB.o.P.length+' по оптике, выстроенных по идеям от простых к сложным. Отмечайте, как решилась задача, и платформа подберёт следующую.':SB.t.P.length?'Здесь '+SB.m.P.length+' задач по механике, '+SB.e.P.length+' по электродинамике и '+SB.t.P.length+' по термодинамике, выстроенных по идеям от простых к сложным. Отмечайте, как решилась задача, и платформа подберёт следующую.':SB.e.P.length?'Здесь '+SB.m.P.length+' задач по механике и '+SB.e.P.length+' по электродинамике, выстроенных по идеям от простых к сложным. Отмечайте, как решилась задача, и платформа подберёт следующую.':'Здесь '+PR.length+' задач по механике, выстроенных по идеям от простых к сложным. Отмечайте, как решилась задача, и платформа подберёт следующую.'),
    
    SUBS().length>1?h('div',{class:'field'},'С какого раздела начать',h('div',{class:'subw'+(SUBS().length>2?' s3':'')},seg(SUBO(),sb0,v=>{sb0=v;},'Раздел')),h('span',null,'Раздел переключается в любой момент, прогресс хранится по всем разделам.')):null,
    h('div',{class:'field'},'Уровень',seg([['A','A'],['B','A и B'],['C','Все задачи']],lvl,v=>{lvl=v;},'Уровень'),h('span',null,'A: до теории IZhO. B: золото IZhO. C: заметно выше. Можно поменять в профиле.')),
    h('div',{class:'field'},'Сколько задач в день',seg([[3,'3'],[5,'5'],[8,'8'],[12,'12']],goal,v=>{goal=+v;},'Сколько задач в день')),
    h('button',{class:'btn pri lg',onclick:done},'Начать заниматься')));
  document.body.append(m);}

/* ---------- работы: сканы, проверка по критериям, апелляции ----------
   Тренер (canEdit): работы лежат в базе, коллекция exam и exam/<id>/w — читать и писать могут только владелец и редакторы.
   Сканы и выданные результаты — загрузки (assets), зашифрованные ключом работы (AES-GCM); ключ есть у тренера и в личном коде ученика.
   Ученик ничего не пишет в базу: открывает работу по коду RW…, апелляция — сообщение с кодом AP…, подписанным тем же ключом (HMAC). */
const WURL=SITE.home+'#works',WLS='works1',APMAX=700;
let WV={v:'home'},WEX=null,WEXP=null,WMSG=null;const WWK={},WIM={},WDQ={};
const wrnd=n=>crypto.getRandomValues(new Uint8Array(n)),wid=n=>{const a='abcdefghijkmnpqrstuvwxy23456789';return Array.from(wrnd(n),x=>a[x%a.length]).join('');};
const wnum=v=>v==null?'–':String(Math.round(v*100)/100).replace('.',','),wpar=s=>{const v=parseFloat(String(s).trim().replace(/[−–]/g,'-').replace(',','.'));return isFinite(v)?Math.round(v*100)/100:null;};
const wday=t=>new Date(t).toLocaleDateString('ru-RU',{day:'numeric',month:'long'}),wtime=t=>wday(t)+', '+new Date(t).toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'});
const wiso=t=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');},wend=s=>{const m=/^(\d+)-(\d+)-(\d+)$/.exec(s||'');return m?new Date(+m[1],m[2]-1,+m[3],23,59,59).getTime():0;};
const whash=s=>{let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677);}return (a>>>0).toString(36)+(b>>>0).toString(36);};
/* шифр, подпись, коды из одних букв и цифр (мессенджеры такие не портят) */
const wU8=s=>new TextEncoder().encode(s),wcat=(...a)=>{const o=new Uint8Array(a.reduce((n,x)=>n+x.length,0));let i=0;for(const x of a){o.set(x,i);i+=x.length;}return o;};
const waz=u=>b64(u).replace(/=+$/,'').replace(/[z+\/]/g,c=>c==='z'?'zz':c==='+'?'zp':'zs'),wza=s=>{const t=s.replace(/z([zps])/g,(_,c)=>c==='z'?'z':c==='p'?'+':'/');return unb64(t+'==='.slice((t.length+3)%4));};
const wsha=async b=>new Uint8Array(await crypto.subtle.digest('SHA-256',b)),waes=async(k,u)=>crypto.subtle.importKey('raw',await wsha(wcat(wU8('enc'),k)),'AES-GCM',false,[u]);
async function wenc(k,data){const iv=wrnd(12);return b64(wcat(iv,new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},await waes(k,'encrypt'),data))));}
async function wdec(k,s){const b=unb64(String(s).trim());return new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},await waes(k,'decrypt'),b.slice(12)));}
async function wmac(k,b){const key=await crypto.subtle.importKey('raw',await wsha(wcat(wU8('mac'),k)),{name:'HMAC',hash:'SHA-256'},false,['sign']);return new Uint8Array(await crypto.subtle.sign('HMAC',key,b)).slice(0,12);}
async function wCode(id,k){const hex=/^[0-9a-f]{32}$/.test(id),b=wcat(hex?Uint8Array.from(id.match(/../g),x=>parseInt(x,16)):wU8(id),k);return (hex?'RW1':'RW2')+waz(wcat(b,(await wsha(b)).slice(0,3)));}
async function wUncode(s){const m=/RW([12])([A-Za-z0-9]{40,140})/.exec(String(s||''));if(!m)throw new Error('nocode');let b;try{b=wza(m[2]);}catch(e){throw new Error('badcode');}
  const c=b.slice(0,-3),x=(await wsha(c)).slice(0,3);if(c.length<24||x.some((v,i)=>v!==b[c.length+i]))throw new Error('badcode');
  const i=c.slice(0,-16);return {code:m[0],k:c.slice(-16),id:m[1]==='1'?Array.from(i,v=>v.toString(16).padStart(2,'0')).join(''):new TextDecoder().decode(i)};}
async function wApMake(k,o){const b=wU8(JSON.stringify(o));return 'AP1'+waz(wcat(b,await wmac(k,b)));}
function wApRead(s){const b=wza(s),j=b.slice(0,-12),o=JSON.parse(new TextDecoder().decode(j));if(!o||typeof o.t!=='string'||!o.e||!o.w||!o.q)throw new Error('format');return {o,j,m:b.slice(-12)};}
async function wUp(s){const as=await capU('assets');if(!as)throw new Error('noassets');const r=await as.upload(new Blob([s],{type:'text/plain'}),{type:'text/plain'});if(!r||!r.id)throw new Error('up');return r.id;}
async function wGet(id){if(!/^[\w-]{8,80}$/.test(id))throw new Error('gone');const r=await fetch(BU('/_blob/'+id));if(r.status===404||r.status===410||r.status===400)throw new Error('gone');if(!r.ok)throw new Error('net');return r.text();}
async function wDrop(ids){const as=await capU('assets');if(as)for(const id of ids)try{await as.delete(id);}catch(e){}}
const wImg=(id,k)=>WIM[id]||(WIM[id]=wGet(id).then(s=>wdec(k,s)).then(b=>URL.createObjectURL(new Blob([b],{type:'image/jpeg'}))).catch(e=>{delete WIM[id];throw e;}));
/* база: одна запись на документ за раз, правки подряд склеиваются */
const wclean=o=>JSON.parse(JSON.stringify(o));
async function wSet(path,o){const db=await capU('db');if(!db)throw new Error('nodb');await tmo(db.doc(path).set(wclean(o)),15000);}
function wPut(path,o){const q=WDQ[path]||(WDQ[path]={});q.o=o;q.need=1;clearTimeout(q.t);q.t=setTimeout(()=>wRun(path),450);wStat();}
async function wRun(path){const q=WDQ[path];if(!q||!q.need)return;if(q.p){await q.p;if(q.need)return wRun(path);return;}clearTimeout(q.t);q.need=0;
  q.p=wSet(path,q.o).then(()=>{q.err=0;},()=>{q.err=1;q.need=1;});await q.p;q.p=null;wStat();}
async function wFlush(){await Promise.all(Object.keys(WDQ).map(wRun));if(Object.values(WDQ).some(q=>q.err))throw new Error('save');}
function wStat(){const e=$('#wst');if(!e)return;const v=Object.values(WDQ),bad=v.some(q=>q.err);e.replaceChildren(bad?h('button',{class:'lnk',type:'button',style:'color:var(--redT)',onclick:()=>wFlush().catch(()=>toast('Не сохранилось. Проверьте интернет.'))},'Не сохранено. Повторить'):v.some(q=>q.p||q.need)?'Сохраняется…':'Сохранено');}
window.addEventListener('pagehide',()=>{for(const p in WDQ)if(WDQ[p].need)wRun(p);});
const wE=e=>wPut('exam/'+e.id,e),wW=(e,w)=>wPut('exam/'+e.id+'/w/'+w.id,w);
const wExams=()=>WEXP||(WEXP=(async()=>{const db=await capU('db');if(!db)throw new Error('nodb');const s=await tmo(db.collection('exam').get(),12000);WEX={};for(const d of s.docs){const v=wclean(d.data()||{});if(v.id&&Array.isArray(v.qs))WEX[v.id]=v;}return WEX;})().catch(e=>{WEXP=null;throw e;}));
async function wWorks(eid){if(WWK[eid])return WWK[eid];const db=await capU('db');if(!db)throw new Error('nodb');const s=await tmo(db.collection('exam/'+eid+'/w').get(),12000),o={};
  for(const d of s.docs){const v=wclean(d.data()||{});if(v.id&&v.k)o[v.id]=Object.assign({pages:[],g:{},pins:[],ap:{}},v);}return WWK[eid]=o;}
const wList=eid=>Object.values(WWK[eid]||{}).sort((a,b)=>(a.ord||0)-(b.ord||0)||(a.name<b.name?-1:1)),wKey=w=>unb64(w.k);
/* баллы: сумма отмеченных критериев плюс поправка; у задачи «с максимума» критерии отнимают */
const wsum=(q,g)=>(q.neg?q.max:0)+(q.items||[]).reduce((s,x)=>s+((g.it||[]).includes(x.id)?+x.p||0:0),0);
const wsc=(q,g)=>Math.max(0,Math.min(q.max,Math.round((wsum(q,g)+(+g.adj||0))*100)/100));
const wtot=(e,w)=>e.qs.reduce((s,q)=>s+(w.g[q.id]&&w.g[q.id].d?wsc(q,w.g[q.id]):0),0),wmax=e=>e.qs.reduce((s,q)=>s+q.max,0),wleft=(e,w)=>e.qs.filter(q=>!(w.g[q.id]&&w.g[q.id].d));
const wqn=(e,q)=>'Задача '+(e.qs.indexOf(q)+1);
function wPkg(e,w){return {v:1,e:e.id,w:w.id,title:e.title,date:e.date,until:e.until||0,name:w.name,
  qs:e.qs.map(q=>{const g=w.g[q.id]||{},a=w.ap[q.id];return {id:q.id,title:q.title,pid:q.pid||'',max:q.max,neg:q.neg?1:0,sc:g.d?wsc(q,g):null,items:(q.items||[]).map(x=>({t:x.t,f:x.f,g:x.g,p:x.p,on:(g.it||[]).includes(x.id)?1:0})),com:g.com||'',ap:a&&a.st!=='new'?{t:a.t,st:a.st,rep:a.rep||'',old:a.old,sc:a.sc}:null};}),
  pages:w.pages.map(p=>({id:p.id,b:p.b,w:p.w,h:p.h})),pins:(w.pins||[]).filter(p=>p.t).map(p=>({p:p.p,x:p.x,y:p.y,t:p.t}))};}
const wph=(e,w)=>whash(JSON.stringify(wPkg(e,w))),wrel=(e,w)=>!w.rel?0:w.rel.h===wph(e,w)?1:2;
async function wRelease(e,w){const p=wPkg(e,w),hs=wph(e,w);p.at=Date.now();const id=await wUp(await wenc(wKey(w),wU8(JSON.stringify(p))));const said={};for(const q in w.ap)if(w.ap[q].st!=='new')said[q]=1;
  if(w.rel)(w.old||(w.old=[])).push(w.rel.b);
  w.rel={b:id,at:p.at,h:hs,news:Object.keys(said).filter(q=>!((w.rel&&w.rel.said)||{})[q]),said};await wSet('exam/'+e.id+'/w/'+w.id,w);}
async function wText(e,w){const c=await wCode(w.rel.b,wKey(w)),L=[e.title,w.name+': '+wnum(wtot(e,w))+' из '+wnum(wmax(e))+'.'];
  for(const id of w.rel.news||[]){const q=e.qs.find(x=>x.id===id),a=w.ap[id];if(q&&a)L.push('Апелляция, '+wqn(e,q).toLowerCase()+': '+(a.st==='ok'?'принята, '+wnum(a.old)+' → '+wnum(a.sc):'отклонена, балл прежний ('+wnum(a.sc)+')')+'.'+(a.rep?' '+a.rep:''));}
  return L.join('\n')+'\n\nКак посмотреть проверенную работу: откройте '+WURL+' и вставьте туда это сообщение целиком.'+(e.until?' Апелляции принимаются до '+wday(e.until)+'.':'')+'\n\nЛичный код, другим его не пересылайте:\n'+c;}

/* готовые критерии: 10 баллов за задачу, баллы за каждую формулу; [часть, [[шаг, формула, баллы]…]] */
const WCR={"M0490":[["а) Круговая орбита",[["Второй закон Ньютона для движения по окружности радиуса $l/2$","\\dfrac{Gm^2}{l^2}=\\dfrac{mv_0^2}{l/2}",1.5],["Условие круговой орбиты","\\dfrac{Gm}{v_0^2l}=2",0.5]]],["б) Замкнутые орбиты",[["Полная энергия двух астероидов","E=2\\cdot\\dfrac{mv_0^2}{2}-\\dfrac{Gm^2}{l}",1],["Орбита замкнута при $E<0$","\\dfrac{Gm}{v_0^2l}>1",1]]],["в) Минимальное расстояние",[["Момент импульса на минимальном расстоянии $d$ (скорости перпендикулярны линии между астероидами)","L=mvd",1],["Сохранение момента импульса","mv_0l=mvd\\;\\Rightarrow\\;v=v_0\\dfrac ld",1],["Сохранение энергии","mv_0^2-\\dfrac{Gm^2}{l}=mv^2-\\dfrac{Gm^2}{d}",1.5],["Квадратное уравнение, $\\alpha=Gm/(lv_0^2)$","(1-\\alpha)\\left(\\dfrac dl\\right)^2+\\alpha\\,\\dfrac dl-1=0",1],["Оба корня","d=l,\\qquad d=\\dfrac{l}{\\alpha-1}",0.5],["Ответ с правильным выбором корня","d=\\begin{cases}l,&\\alpha\\le2\\\\[2pt]\\dfrac{l}{\\alpha-1},&\\alpha>2\\end{cases}",1]]]],"E0349":[["1) Напряжение на $R_5$",[["Закон Ома для ветви $R_5$, $R_6$","\\varepsilon_1=I_3(R_5+R_6)",1.5],["Напряжение на $R_5$ в общем виде","U_5=\\dfrac{\\varepsilon_1R_5}{R_5+R_6}",1],["Число","U_5=21\\ \\text{В}",0.5]]],["2) Показания вольтметра",[["Закон Ома для ветви $R_1$, $R_2$","\\varepsilon_1=I_1(R_1+R_2)",1.5],["Напряжение на $R_2$","U_2=\\dfrac{\\varepsilon_1R_2}{R_1+R_2}=20\\ \\text{В}",1],["Закон Ома для ветви $R_3$, $R_4$","\\varepsilon_2=I_2(R_3+R_4)",1.5],["Напряжение на $R_4$","U_4=\\dfrac{\\varepsilon_2R_4}{R_3+R_4}=10\\ \\text{В}",1],["Второе правило Кирхгофа для контура с вольтметром, знаки верны","U_V-U_2-U_4=0",1],["Ответ","U_V=U_2+U_4=30\\ \\text{В}",1]]]],"T0442":[["1) Закон теплообмена",[["Уравнение теплового баланса","cm\\dfrac{\\Delta T}{\\Delta t}=P_\\text{плиты}-P_\\text{потерь}",1],["Подставлен закон потерь из условия","cm\\dfrac{\\Delta T}{\\Delta t}=P_\\text{плиты}-\\alpha\\,(\\langle T\\rangle-T_0)",1],["Объяснено: $\\Delta T=5\\,{}^\\circ\\text{C}$ мало, поэтому потери на каждом промежутке считаем при средней температуре","",1],["Средние температуры","\\langle T\\rangle=2{,}5;\\ 42{,}5;\\ 82{,}5\\ {}^\\circ\\text{C}",0.5],["Мощность нагрева на первом промежутке","\\dfrac{cm\\,\\Delta T}{\\Delta t_1}=1235\\ \\text{Вт}",0.5],["На втором промежутке","\\dfrac{cm\\,\\Delta T}{\\Delta t_2}=708\\ \\text{Вт}",0.5],["На третьем промежутке","\\dfrac{cm\\,\\Delta T}{\\Delta t_3}=190\\ \\text{Вт}",0.5],["График зависимости $cm\\dfrac{\\Delta T}{\\Delta t}$ от $\\langle T\\rangle$ или расчёт наклона на двух участках","",1.5],["Вывод: точки лежат на одной прямой, значит потери линейно зависят от температуры","",1]]],["2) Коэффициент $\\alpha$",[["Коэффициент равен наклону прямой","\\alpha=\\dfrac{cm\\frac{\\Delta T}{\\Delta t_1}-cm\\frac{\\Delta T}{\\Delta t_3}}{\\langle T_3\\rangle-\\langle T_1\\rangle}",1.5],["Ответ","\\alpha\\approx13\\ \\text{Вт}/{}^\\circ\\text{C}",1]]]],"O0157":[["а) Кажущееся положение рыбы",[["Закон преломления на границе воды и воздуха","1{,}33\\,\\sin i_1=\\sin i_2",1],["Приближение малых углов","1{,}33\\,i_1=i_2",1],["Угол в воздухе из чертежа","i_2\\approx\\dfrac{OQ}{OP'}",1],["Угол в воде из чертежа","i_1\\approx\\dfrac{OQ}{OP}",1],["Кажущаяся глубина","OP'=\\dfrac{OP}{1{,}33}=45\\ \\text{см}",2]]],["б) Изображение в линзе",[["Расстояние от линзы до кажущегося положения рыбы","d_0=30+45=75\\ \\text{см}",1],["Формула тонкой линзы","\\dfrac1F=\\dfrac1{d_0}+\\dfrac1{d_i}",1],["Расстояние до изображения в общем виде","d_i=\\dfrac{Fd_0}{d_0-F}",1],["Ответ: изображение мнимое, в 90 см от линзы, с той же стороны, что и рыба","d_i=-90\\ \\text{см}",1]]]],"M0423":[["Законы",[["Закон сохранения импульса при неупругом столкновении с пылью","m_0v_0=(m_0+\\Delta m)\\,v",3],["Масса налипшей пыли","\\Delta m=m_1n\\,S\\,l",2],["Конечная скорость из условия","v=0{,}99\\,v_0",1]]],["Расчёт",[["Подстановка в закон сохранения импульса","m_0=0{,}99\\,(m_0+m_1nSl)",1.5],["Ширина облака в общем виде","l=\\dfrac{m_0}{m_1nS}\\cdot\\dfrac{1-0{,}99}{0{,}99}",1.5],["Ответ","l=2{,}02\\cdot10^{10}\\ \\text{м}=2{,}02\\cdot10^{7}\\ \\text{км}",1]]]],"E0567":[["До замыкания ключа",[["Суммарный заряд правой пластины $C_1$ и левой пластины $C_2$ равен нулю","q_0=0",1]]],["После замыкания ключа",[["Установившийся ток через резисторы","I=\\dfrac{U}{R_1+R_2}",1.5],["Напряжение на $R_1$","U_1=IR_1",0.5],["Напряжение на $R_2$","U_2=IR_2",0.5],["$C_1$ включён параллельно $R_1$","q_1=C_1U_1",1],["$C_2$ включён параллельно $R_2$","q_2=C_2U_2",1],["Заряд тех же двух пластин, знаки верны","q=q_1-q_2",2]]],["Заряд через ключ",[["Заряд через ключ равен изменению заряда этих пластин","\\Delta q=q-q_0",1],["Ответ","\\Delta q=\\dfrac{(C_1R_1-C_2R_2)\\,U}{R_1+R_2}",1.5]]]],"T0204":[["Работа и КПД",[["Определение КПД","\\eta=\\dfrac{A}{Q_+}",1],["Работа равна площади цикла","A=\\dfrac12\\cdot2p_0\\cdot2V_0=2p_0V_0",1]]],["Изохора 1–2",[["Полученное тепло","Q_{12}=\\dfrac32\\,(3p_0-p_0)\\,V_0=3p_0V_0",1.5]]],["Процесс 2–3",[["Уравнение прямой","p=4p_0-\\dfrac{p_0}{V_0}V",1],["Первое начало термодинамики","dQ=\\dfrac52\\,p\\,dV+\\dfrac32\\,V\\,dp",1],["Тепло как функция объёма","dQ=\\left(10p_0-\\dfrac{4p_0}{V_0}V\\right)dV",1],["Газ получает тепло только до объёма","V=2{,}5\\,V_0",1],["Полученное тепло","Q_{23+}=\\displaystyle\\int_{V_0}^{2{,}5V_0}\\!dQ=4{,}5\\,p_0V_0",1]]],["Ответ",[["Всё полученное тепло","Q_+=Q_{12}+Q_{23+}=7{,}5\\,p_0V_0",0.5],["КПД","\\eta=\\dfrac{2p_0V_0}{7{,}5\\,p_0V_0}=\\dfrac4{15}\\approx27\\,\\%",1]]]],"O0156":[["а) Лучи после линзы расходятся",[["Рассеивающая линза: пятно меньше всего, когда линза у экрана","d=l",1],["Собирающая линза с $F\\ge l$: то же самое","d=l",1]]],["б) Собирающая линза, $F\\le l/4$",[["Источник можно сфокусировать на экране в точку","\\dfrac1d+\\dfrac1{l-d}=\\dfrac1F",1],["Квадратное уравнение","d^2-ld+Fl=0",0.5],["Ответ, оба корня","d=\\dfrac{l\\pm\\sqrt{l(l-4F)}}{2}",1],["Условие, при котором корни есть","F\\le\\dfrac l4",0.5]]],["в) Собирающая линза, $l/4<F<l$",[["Формула линзы","\\dfrac1d+\\dfrac1f=\\dfrac1F",0.5],["Чертёж и подобие треугольников ($D$ — диаметр линзы, $D_0$ — диаметр пятна)","\\dfrac{D_0}{D}=\\dfrac{f-(l-d)}{f}",1.5],["Размер пятна как функция $d$","\\dfrac{D_0}{D}=\\dfrac ld+\\dfrac dF-\\dfrac lF",1],["Найден минимум: выделен полный квадрат или взята производная","\\left(\\sqrt{\\dfrac ld}-\\sqrt{\\dfrac dF}\\right)^2=0",1],["Ответ","d=\\sqrt{lF}",0.5],["Указано, когда он верен","\\dfrac l4<F<l",0.5]]]]};
const WLV=[['Уровень 1',['M0490','E0349','T0442','O0157']],['Уровень 2',['M0423','E0567','T0204','O0156']]];
const wCrit=pid=>Object.hasOwn(WCR,pid)?WCR[pid].flatMap(([g,L])=>L.map(([t,f,p])=>Object.assign({id:wid(5),t,p,g},f?{f}:{}))):[];
const wHas=q=>!!q.pid&&Object.hasOwn(WCR,q.pid)&&!(q.items||[]).length;
/* текст критерия: формулы между $…$ рисует KaTeX, остальное — обычный текст */
function wKat(src,cls){const e=h('span',{class:cls||null});try{if(!window.katex)throw 0;window.katex.render(src,e,{throwOnError:false,trust:false,maxExpand:200,maxSize:20});}catch(x){e.textContent=src;}return e;}
const wTex=s=>String(s||'').split(/\$([^$]+)\$/).map((v,i)=>i%2?wKat(v):v);
const wCt=x=>h('span',{class:'wct'},h('span',null,wTex(x.t)),x.f?wKat(x.f,'wfx'):null);
/* список критериев с заголовками частей: сколько получено из скольких */
function wGroups(items,on,row){const out=[];let g=null;for(const x of items){if((x.g||'')!==g){g=x.g||'';if(g){const L=items.filter(y=>y.g===g),s=f=>L.filter(f).reduce((n,y)=>n+(+y.p||0),0);out.push(h('div',{class:'wgh'},h('span',null,wTex(g)),h('b',{class:'num'},wnum(s(on))+' из '+wnum(s(()=>1)))));}}out.push(row(x));}return out;}

/* ---------- элементы ---------- */
function wArm(cls,txt,ask,fn){let a=0;const b=h('button',{class:cls,type:'button',onclick:async()=>{if(Date.now()-a>5000){a=Date.now();b.textContent=ask;setTimeout(()=>{if(b.isConnected&&a&&Date.now()-a>=5000)b.textContent=txt;},5100);return;}a=0;b.disabled=true;try{await fn();}finally{b.disabled=false;b.textContent=txt;}}},txt);return b;}
const wCrumb=(t,v)=>h('div',{class:'row sb'},h('button',{class:'crumb',type:'button',onclick:()=>wGo(v)},ic('back'),t),h('span',{class:'sm mut',id:'wst',role:'status'}));
function wGo(v){WV=v;if(cur()==='works')route();else go('works');}
const wFail=e=>e&&e.message==='nodb'?'Нет связи с базой. Обновите страницу.':'Не удалось загрузить. Проверьте интернет и откройте раздел ещё раз.';
const wUpErr=e=>e&&(e.code==='quota_or_state'||e.code==='too_large')?'Место для сканов закончилось. Удалите старую работу и попробуйте снова.':'Скан не загрузился. Проверьте интернет и попробуйте ещё раз.';
function wPageEl(pg,k,pins,opt){const im=h('img',{alt:'Страница работы',style:'aspect-ratio:'+pg.w+'/'+pg.h}),box=h('div',{class:'wpg ld'},im),wrap=h('div',{class:'wpgw'});
  const load=()=>wImg(pg.b,k).then(u=>{im.src=u;box.classList.remove('ld');},()=>{box.classList.remove('ld');wrap.prepend(h('div',{class:'sm mut',style:'padding:10px 0'},'Страница не загрузилась. ',h('button',{class:'lnk',type:'button',onclick:e=>{e.target.parentNode.remove();box.classList.add('ld');load();}},'Повторить')));});load();
  const all=pins||[],mine=all.filter(p=>p.p===pg.id);mine.forEach(p=>box.append(h('span',{class:'wpin',style:'left:'+(p.x*100).toFixed(2)+'%;top:'+(p.y*100).toFixed(2)+'%'},all.indexOf(p)+1)));
  wrap.append(box);if(opt&&opt.notes)mine.filter(p=>p.t).forEach(p=>wrap.append(h('div',{class:'wnote'},h('span',{class:'wpin in'},all.indexOf(p)+1),h('span',null,p.t))));
  return {wrap,box,mine};}
/* фото или страницы PDF → JPEG до 1700 px по длинной стороне */
const wJpg=cv=>new Promise((r,j)=>cv.toBlob(b=>b?r(b):j(new Error('jpg')),'image/jpeg',.8));
const wScr=u=>new Promise((r,j)=>{const s=h('script',{src:u});s.onload=r;s.onerror=()=>{s.remove();j(new Error('lib'));};document.head.append(s);});let WPDF=null;
const wPdf=()=>WPDF||(WPDF=(async()=>{const b='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';await wScr(b+'pdf.min.js');await wScr(b+'pdf.worker.min.js');return window.pdfjsLib;})().catch(e=>{WPDF=null;throw e;}));
async function wRead(files,on){const out=[];for(const f of files){if(/pdf$/i.test(f.type)||/\.pdf$/i.test(f.name)){const L=await wPdf(),doc=await L.getDocument({data:new Uint8Array(await f.arrayBuffer()),isEvalSupported:false}).promise;
      for(let i=1;i<=doc.numPages;i++){on&&on('Читаю PDF: страница '+i+' из '+doc.numPages+'…');const p=await doc.getPage(i),v0=p.getViewport({scale:1}),v=p.getViewport({scale:1700/Math.max(v0.width,v0.height)}),cv=document.createElement('canvas');cv.width=Math.round(v.width);cv.height=Math.round(v.height);
        const g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,cv.width,cv.height);await p.render({canvasContext:g,viewport:v}).promise;out.push({blob:await wJpg(cv),w:cv.width,h:cv.height});cv.width=cv.height=1;p.cleanup();}
      doc.destroy();}
    else if(/^image\//.test(f.type)){on&&on('Читаю фото '+(out.length+1)+'…');out.push(await wPic(f));}}
  return out;}
async function wPic(f,turn){const bm=await createImageBitmap(f),k=Math.min(1,1700/Math.max(bm.width,bm.height)),W=Math.round(bm.width*k),H=Math.round(bm.height*k),cv=document.createElement('canvas');cv.width=turn?H:W;cv.height=turn?W:H;
  const g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,cv.width,cv.height);if(turn){g.translate(H,0);g.rotate(Math.PI/2);}g.drawImage(bm,0,0,W,H);return {blob:await wJpg(cv),w:cv.width,h:cv.height};}
async function wAdd(e,w,pics,on){let n=0;for(const p of pics){on&&on(++n);const b=await wUp(await wenc(wKey(w),new Uint8Array(await p.blob.arrayBuffer())));w.pages.push({id:wid(6),b,w:p.w,h:p.h});}if(n)await wSet('exam/'+e.id+'/w/'+w.id,w);}
const wNew=(e,name,ord)=>({id:wid(8),name,k:b64(wrnd(16)),ord,pages:[],g:{},pins:[],ap:{},rel:null});
async function wAddNames(e,text){const L=String(text||'').split('\n').map(s=>s.replace(/\s+/g,' ').trim().slice(0,80)).filter(Boolean),o=WWK[e.id]||(WWK[e.id]={});let n=Object.keys(o).length,c=0;const have=new Set(Object.values(o).map(w=>w.name.toLowerCase()));
  for(const s of L){if(have.has(s.toLowerCase()))continue;have.add(s.toLowerCase());const w=wNew(e,s,++n);await wSet('exam/'+e.id+'/w/'+w.id,w);o[w.id]=w;c++;}return c;}

/* ---------- раздел ---------- */
function vWorks(root){if(UCANV&&WV.v!=='show'){const tok=RT,alive=()=>tok===RT;
    if(!WEX||(WV.e&&!WWK[WV.e])){root.append(lt('Работы'),h('div',{class:'card empty'},'Загружаю работы…'));wExams().then(()=>WV.e&&WEX[WV.e]?wWorks(WV.e):null).then(()=>{if(WV.e&&!WEX[WV.e])WV={v:'home'};if(alive())route();},e=>{if(alive())root.replaceChildren(lt('Работы'),h('div',{class:'card empty'},wFail(e),h('div',{class:'row',style:'justify-content:center;margin-top:12px'},h('button',{class:'btn',onclick:route},'Повторить'))));});return;}
    return ({new:wForm,exam:wExam,split:wSplit,grade:wGrade,rel:wRel}[WV.v]||wHome)(root,alive);}
  if(WV.v==='show'&&WV.p)return wShow(root,WV.p,WV.k,WV);wMine(root);}
function wHome(root){const L=Object.values(WEX).sort((a,b)=>(b.at||0)-(a.at||0));
  root.append(lt('Работы','Проверка и апелляции',h('button',{class:'btn pri',type:'button',onclick:()=>wGo({v:'new'})},'Новая работа')));
  root.append(L.length?h('div',{class:'gl'},L.map(e=>h('button',{class:'gr chev',type:'button',onclick:()=>wGo({v:'exam',e:e.id})},ic('works'),h('span',{class:'gt'},h('b',null,e.title),h('small',null,(e.date?wday(wend(e.date))+' · ':'')+e.qs.length+' '+plural(e.qs.length,'задача','задачи','задач')+', '+wnum(wmax(e))+' б.')))))
    :h('div',{class:'card how'},h('div',null,h('b',null,'1. Создайте работу'),'Задачи, баллы и список учеников.'),h('div',null,h('b',null,'2. Загрузите сканы'),'Фото или один PDF на всю группу. Страницы разложите по ученикам.'),h('div',null,h('b',null,'3. Проверьте'),'Отмечайте критерии, балл считается сам. Критерий, добавленный у одного ученика, появляется у всех.'),h('div',null,h('b',null,'4. Выдайте результаты'),'Каждый ученик получает личный код и видит только свою работу. По коду же он подаёт апелляцию.')));
  root.append(h('div',{class:'sec'},'Апелляции'),wInbox());
  root.append(h('div',{class:'sec'},'Вход ученика'),wOpenBox('Здесь можно проверить, что увидит ученик: вставьте сообщение с его кодом.'));}
/* входящие апелляции: сообщения учеников вставляются как есть, хоть все сразу */
function wInbox(){const ta=h('textarea',{class:'uin',id:'wapin',rows:'3',placeholder:'Вставьте сообщение ученика с кодом AP1… Можно несколько сообщений сразу.','aria-label':'Сообщения с апелляциями'}),out=h('div',{class:'col',style:'gap:6px',role:'status'}),list=h('div');
  if(WMSG){out.append(...WMSG.map(m=>h('div',{class:'sm',style:m[0]?'':'color:var(--redT)'},m[1])));WMSG=null;}
  const b=h('button',{class:'btn pri',type:'button',onclick:async()=>{const ms=[...ta.value.matchAll(/AP1([A-Za-z0-9]{40,9000})/g)].map(m=>m[1]);if(!ms.length){toast('Кода апелляции в тексте нет. Он начинается с AP1.');return;}b.disabled=true;const R=[];for(const m of ms){try{R.push(await wTake(m));}catch(e){R.push([0,'Не удалось проверить апелляцию: нет связи с базой. Повторите.']);}}
    WMSG=R;WQ=null;if(box.isConnected)box.replaceWith(wInbox());}},'Добавить в список');
  const draw=L=>{list.replaceChildren(L.length?h('div',{class:'gl'},L.map(({e,w,q,a})=>h('button',{class:'gr chev',type:'button',onclick:()=>wGo({v:'grade',e:e.id,w:w.id,q:q.id})},h('span',{class:'gt'},h('b',null,w.name+' · '+wqn(e,q).toLowerCase()),h('small',null,e.title+' · '+a.t)),a.late?h('span',{class:'lv C'},'после срока'):null,h('span',{class:'gv'},wnum(wsc(q,w.g[q.id]||{}))+' / '+wnum(q.max))))):h('p',{class:'foot'},'Нерассмотренных апелляций нет.'));};
  const tok=RT;wQueue().then(L=>{if(tok===RT)draw(L);},()=>{if(tok===RT)list.replaceChildren(h('p',{class:'foot'},'Список апелляций не загрузился.'));});
  const box=h('div',{class:'col'},h('div',{class:'card col'},h('p',{class:'sm mut'},'Ученик составляет апелляцию на странице своей работы и присылает её вам сообщением. Тренажёр проверит подпись: подать апелляцию можно только по своей работе.'),ta,h('div',{class:'row'},b),out),list);return box;}
let WQ=null;
const wQueue=()=>WQ||(WQ=(async()=>{const L=[];for(const e of Object.values(WEX)){const o=await wWorks(e.id);for(const w of Object.values(o))for(const q of e.qs){const a=w.ap[q.id];if(a&&a.st==='new')L.push({e,w,q,a});}}return L.sort((x,y)=>x.a.got-y.a.got);})().catch(e=>{WQ=null;throw e;}));
async function wTake(s){let r;try{r=wApRead(s);}catch(e){return [0,'Код апелляции повреждён. Попросите ученика скопировать сообщение целиком.'];}
  const o=r.o,e=Object.hasOwn(WEX,o.e)?WEX[o.e]:null;if(!e)return [0,'Апелляция к работе, которой здесь нет.'];const w=Object.values(await wWorks(e.id)).find(x=>x.id===o.w),q=e.qs.find(x=>x.id===o.q);if(!w||!q)return [0,e.title+': такой работы или задачи больше нет.'];
  const m=await wmac(wKey(w),r.j);if(m.some((v,i)=>v!==r.m[i]))return [0,'Подпись не совпала: эту апелляцию подал не '+w.name+'. Она не принята.'];
  const a=w.ap[q.id],nm=w.name+', '+wqn(e,q).toLowerCase();if(a&&a.st!=='new')return [0,nm+': апелляция уже рассмотрена.'];if(a&&a.a>=(+o.a||0))return [1,nm+': эта апелляция уже в списке.'];
  const now=Date.now();w.ap[q.id]={t:o.t.slice(0,APMAX),a:+o.a||now,got:a?a.got:now,st:'new',old:wsc(q,w.g[q.id]||{}),late:e.until&&now>e.until?1:0};await wSet('exam/'+e.id+'/w/'+w.id,w);return [1,nm+': принята к рассмотрению.'];}
/* создание и настройки работы */
function wForm(root){const e0=WV.e?WEX[WV.e]:null,st=e0?wclean(e0):{id:wid(6),title:'',date:wiso(Date.now()),until:wend(wiso(Date.now()+3*864e5)),qs:[{id:wid(4),title:'',max:10,items:[]}],at:Date.now()};
  const ti=h('input',{class:'uin',type:'text',id:'wti',maxlength:120,placeholder:'Например: Диагностика, уровень 1',value:st.title}),dt=h('input',{class:'uin',type:'date',id:'wdt',value:st.date||''}),un=h('input',{class:'uin',type:'date',id:'wun',value:st.until?wiso(st.until):''}),nm=h('textarea',{class:'uin',id:'wnm',rows:'5',placeholder:'Одна строка — один ученик'}),rows=h('div',{class:'col',style:'gap:10px'});
  const used=q=>e0&&Object.values(WWK[e0.id]||{}).some(w=>w.g[q.id]&&w.g[q.id].d);
  const draw=()=>rows.replaceChildren(...st.qs.map((q,i)=>{const hint=h('small',{class:'mut sm'}),t=h('input',{class:'uin',type:'text',maxlength:140,'aria-label':'Задача '+(i+1),placeholder:'Название или номер в тренажёре, например M0490',value:q.pid||q.title}),m=h('input',{class:'uin wmx',type:'text',inputmode:'decimal','aria-label':'Максимум баллов за задачу '+(i+1),value:wnum(q.max)});
    const show=()=>{const v=t.value.trim(),p=BY[v]||BY[v.toUpperCase()];q.pid=p?p.id:'';q.title=p?p.title||p.id:v;hint.textContent=p?'Из тренажёра: '+p.title+(Object.hasOwn(WCR,p.id)?'. Есть готовые критерии на 10 баллов.':''):'';};show();t.addEventListener('input',show);m.addEventListener('input',()=>{const v=wpar(m.value);q.max=v!=null&&v>0?v:0;});
    return h('div',null,h('div',{class:'wqr'},h('span',{class:'tno'},i+1),t,m,h('span',{class:'sm mut'},'б.'),wArm('btn sm red','Убрать',used(q)?'Баллы пропадут. Убрать?':'Точно?',()=>{st.qs.splice(i,1);draw();})),hint);}),
    h('div',null,h('button',{class:'btn sm',type:'button',onclick:()=>{st.qs.push({id:wid(4),title:'',max:10,items:[]});draw();rows.querySelectorAll('.wqr input')[(st.qs.length-1)*2].focus();}},'Ещё задача')));draw();
  let busy=0;const sv=h('button',{class:'btn pri lg',type:'button',onclick:async()=>{if(busy)return;st.title=ti.value.trim();st.date=dt.value;st.until=wend(un.value);st.qs=st.qs.filter(q=>q.title);
    if(!st.title){toast('Напишите название работы.');ti.focus();draw();return;}if(!st.qs.length){st.qs=[{id:wid(4),title:'',max:10,items:[]}];draw();toast('Добавьте хотя бы одну задачу.');return;}if(st.qs.some(q=>!(q.max>0))){draw();toast('Укажите максимум баллов для каждой задачи.');return;}
    for(const q of st.qs)if(wHas(q)&&q.max===10)q.items=wCrit(q.pid);busy=1;sv.textContent='Сохраняется…';try{await wSet('exam/'+st.id,st);WEX[st.id]=st;if(!WWK[st.id])WWK[st.id]={};await wAddNames(st,nm.value);wGo({v:'exam',e:st.id});}catch(e){busy=0;sv.textContent='Сохранить';toast('Не сохранилось. Проверьте интернет.');}}},e0?'Сохранить':'Создать работу');
  root.append(wCrumb(e0?e0.title:'Работы',e0?{v:'exam',e:e0.id}:{v:'home'}),lt(e0?'Настройки работы':'Новая работа'),h('div',{class:'card col'},h('label',{class:'field',for:'wti'},'Название',ti),h('div',{class:'filters'},h('label',{class:'field',for:'wdt'},'Дата работы',dt),h('label',{class:'field',for:'wun'},'Апелляции до (включительно)',un))),
    h('div',{class:'sec'},'Задачи'),h('div',{class:'card col'},e0?null:h('div',{class:'row'},h('span',{class:'sm mut'},'Готовый набор'),WLV.map(([n,ids])=>h('button',{class:'btn sm',type:'button',onclick:()=>{st.qs=ids.map(id=>({id:wid(4),title:(BY[id]||{}).title||id,pid:id,max:10,items:[]}));if(!ti.value.trim()||WLV.some(([m])=>ti.value==='Диагностика, '+m.toLowerCase()))ti.value='Диагностика, '+n.toLowerCase();draw();}},n))),rows),h('div',{class:'sec'},e0?'Добавить учеников':'Ученики'),h('div',{class:'card col'},h('label',{class:'field',for:'wnm'},'Имена',nm)),h('div',{class:'row'},sv));
  if(e0)root.append(h('div',{class:'sec'},'Удаление'),h('div',{class:'gl'},h('div',{class:'gr wr'},h('span',{class:'gt'},h('b',null,'Удалить работу'),h('small',null,'Вместе со сканами, баллами и апелляциями. Коды учеников перестанут открываться.')),wArm('btn red','Удалить','Нажмите ещё раз: удалить навсегда',async()=>{try{const db=await capU('db'),L=wList(e0.id);for(const w of L){await wDrop([...w.pages.map(p=>p.b),...(w.old||[]),...(w.rel?[w.rel.b]:[])]);await tmo(db.doc('exam/'+e0.id+'/w/'+w.id).delete(),15000);delete WWK[e0.id][w.id];}
      await tmo(db.doc('exam/'+e0.id).delete(),15000);delete WEX[e0.id];delete WWK[e0.id];WQ=null;toast('Работа удалена.');wGo({v:'home'});}catch(e){toast('Удалилось не всё. Проверьте интернет и повторите.');}}))));}
/* ведомость */
function wExam(root){const e=WEX[WV.e],L=wList(e.id),mx=wmax(e),done=L.filter(w=>w.pages.length&&!wleft(e,w).length).length,scan=L.filter(w=>w.pages.length).length,av=L.filter(w=>!wleft(e,w).length);
  const first=()=>{for(const q of e.qs)for(const w of L)if(w.pages.length&&!(w.g[q.id]&&w.g[q.id].d))return {w:w.id,q:q.id};return L[0]?{w:L[0].id,q:e.qs[0].id}:null;};
  root.append(wCrumb('Работы',{v:'home'}),lt(e.title,e.date?wday(wend(e.date)):'',h('button',{class:'btn sm',type:'button',onclick:()=>wGo({v:'new',e:e.id})},'Настройки')));
  root.append(h('div',{class:'row'},h('button',{class:'btn'+(scan<L.length||!L.length?' pri':''),type:'button',onclick:()=>wGo({v:'split',e:e.id})},'Загрузить сканы'),h('button',{class:'btn'+(scan&&done<scan&&scan===L.length?' pri':''),type:'button',disabled:!L.length,onclick:()=>{const f=first();wGo(Object.assign({v:'grade',e:e.id},f));}},'Проверять'),h('button',{class:'btn'+(L.length&&done===L.length?' pri':''),type:'button',disabled:!L.length,onclick:()=>wGo({v:'rel',e:e.id})},'Выдать результаты'),
    DL&&L.length?h('button',{class:'btn',type:'button',onclick:async()=>{const c=v=>{const t=String(v);return '"'+(/^[=+\-@]/.test(t)?"'":'')+t.replace(/"/g,'""')+'"';},R=[['Ученик',...e.qs.map((q,i)=>'Задача '+(i+1)+' (макс. '+wnum(q.max)+')'),'Сумма','Из'],...L.map(w=>[w.name,...e.qs.map(q=>w.g[q.id]&&w.g[q.id].d?wnum(wsc(q,w.g[q.id])):''),wnum(wtot(e,w)),wnum(mx)])];try{await DL.save({filename:'results-'+(e.date||e.id)+'.csv',data:'\uFEFF'+R.map(r=>r.map(c).join(';')).join('\r\n')});}catch(x){toast('Файл не сохранён.');}}},'Скачать таблицу'):null));
  const rq=e.qs.filter(q=>wHas(q)&&q.max===10);if(rq.length)root.append(h('div',{class:'card row sb'},h('div',{style:'flex:1 1 260px'},h('b',null,'Готовые критерии'),h('div',{class:'sm mut'},'Для '+rq.length+' '+plural(rq.length,'задачи','задач','задач')+' расписано, сколько баллов стоит каждая формула. Уже выставленные баллы не изменятся.')),h('button',{class:'btn pri',type:'button',onclick:async x=>{const b=x.currentTarget;b.disabled=true;rq.forEach(q=>{q.items=wCrit(q.pid);});try{await wSet('exam/'+e.id,e);toast('Критерии добавлены.');route();}catch(er){rq.forEach(q=>{q.items=[];});b.disabled=false;toast('Не сохранилось. Проверьте интернет.');}}},'Добавить критерии')));
  if(!L.length){root.append(h('div',{class:'card empty'},'Учеников пока нет. Добавьте их в настройках или при загрузке сканов.'));return;}
  root.append(h('div',{class:'tiles'},[[scan+' / '+L.length,'со сканами'],[done+' / '+L.length,'проверено'],[av.length?wnum(av.reduce((s,w)=>s+wtot(e,w),0)/av.length)+' / '+wnum(mx):'–','средний балл']].map(([b,s])=>h('div',{class:'tile'},h('b',null,b),h('span',null,s)))));
  const cell=(w,q)=>{const g=w.g[q.id],a=w.ap[q.id];return h('td',null,h('button',{class:'wc'+(a&&a.st==='new'?' ap':''),type:'button','aria-label':w.name+', '+wqn(e,q)+(a&&a.st==='new'?', есть апелляция':''),onclick:()=>wGo({v:'grade',e:e.id,w:w.id,q:q.id})},g&&g.d?wnum(wsc(q,g)):'·'));};
  root.append(h('div',{class:'gl wtw'},h('table',{class:'wt'},h('thead',null,h('tr',null,h('th',null,'Ученик'),h('th',null,'Стр.'),e.qs.map((q,i)=>h('th',{title:q.title},(i+1)+' (',wnum(q.max),')')),h('th',null,'Сумма'),h('th',null,'Результат'))),
    h('tbody',null,L.map(w=>h('tr',null,h('td',{class:'nm'},w.name),h('td',null,w.pages.length||'нет'),e.qs.map(q=>cell(w,q)),h('td',null,h('b',null,wnum(wtot(e,w)))),h('td',{class:'mut'},['не выдан','выдан','изменён после выдачи'][wrel(e,w)])))))),
    h('p',{class:'foot'},'Нажмите на балл, чтобы открыть работу на этой задаче. Оранжевым отмечены апелляции.'));}
/* загрузка сканов: пачка страниц раскладывается по ученикам */
function wSplit(root,alive){const e=WEX[WV.e];let L=wList(e.id),P=[],per=0;const note=h('div',{class:'sm mut',role:'status'}),grid=h('div',{class:'wthg'}),bar=h('div',{class:'row'});
  const fin=h('input',{type:'file',id:'wfile',accept:'image/*,application/pdf,.pdf',multiple:true,hidden:true,onchange:async x=>{const fs=[...x.target.files].sort((a,b)=>a.name.localeCompare(b.name,'ru',{numeric:true}));x.target.value='';if(!fs.length)return;
    try{const r=await wRead(fs,t=>{note.textContent=t;});if(!alive())return;if(!r.length){note.textContent='В этих файлах нет фото или PDF.';return;}for(const p of r){p.u=URL.createObjectURL(p.blob);p.s=undefined;}P=P.concat(r);note.textContent='';draw();}
    catch(er){note.textContent=er&&er.message==='lib'?'Не загрузилась программа чтения PDF. Проверьте интернет или загрузите страницы как фото.':'Файл не читается. Попробуйте PDF без пароля или фото JPG/PNG.';}}});
  /* p.s: undefined — как у предыдущей страницы, '' — пропустить, иначе id ученика */
  const eff=i=>{for(let j=i;j>=0;j--)if(P[j].s!==undefined)return P[j].s;return '';};
  const auto=n=>{per=n;const free=L.filter(w=>!w.pages.length),T1=free.length?free:L;P.forEach((p,i)=>{p.s=i%n?undefined:T1[i/n]?T1[i/n].id:'';});draw();};
  const nI=h('input',{class:'uin wmx',type:'text',inputmode:'numeric',id:'wper',value:'','aria-label':'Страниц на ученика'}),add=h('input',{class:'uin',type:'text',id:'wone',placeholder:'Имя нового ученика',maxlength:80});
  function draw(){bar.hidden=!P.length;grid.replaceChildren(...P.map((p,i)=>{const s=eff(i),w=WWK[e.id][s],sel=h('select',{'aria-label':'Чья страница '+(i+1),onchange:x=>{p.s=x.target.value;draw();}},h('option',{value:''},'Не загружать'),L.map(v=>h('option',{value:v.id},v.name+(v.pages.length?' (есть '+v.pages.length+' стр.)':''))));sel.value=s;
      const st=p.s!==undefined&&p.s!==''&&(i===0||eff(i-1)!==p.s);return h('div',{class:'wth'+(s?'':' off')},st?h('b',{class:'sm'},w?w.name:''):h('span',{class:'sm mut'},s?'продолжение':'не загружать'),h('img',{src:p.u,alt:'Страница '+(i+1)}),sel);}));
    const n=P.filter((p,i)=>eff(i)).length;go2.disabled=!n;go2.textContent=n?'Загрузить '+n+' '+plural(n,'страницу','страницы','страниц'):'Загрузить';}
  let busy=0;const go2=h('button',{class:'btn pri',type:'button',onclick:async()=>{if(busy)return;busy=1;go2.disabled=true;const by=new Map();P.forEach((p,i)=>{const s=eff(i);if(s){if(!by.has(s))by.set(s,[]);by.get(s).push(p);}});const tot=[...by.values()].reduce((a,b)=>a+b.length,0);let n=0;
    try{for(const [s,ps] of by){const w=WWK[e.id][s];while(ps.length){note.textContent='Загружается страница '+(n+1)+' из '+tot+': '+w.name+'…';await wAdd(e,w,[ps[0]]);const q=ps.shift();P.splice(P.indexOf(q),1);n++;}}toast('Загружено страниц: '+n+'.');if(alive())wGo({v:'exam',e:e.id});}
    catch(er){busy=0;if(alive()){P.forEach(p=>{if(p.s===undefined)p.s='';});for(const [s,ps] of by)ps.forEach(p=>{p.s=s;});draw();note.textContent=(n?'Загружено '+n+' из '+tot+'. ':'')+wUpErr(er)+' Оставшиеся страницы ниже.';}}}},'Загрузить');
  bar.append(h('span',{class:'sm mut'},'Страниц на ученика'),nI,h('button',{class:'btn sm',type:'button',onclick:()=>{const n=Math.round(wpar(nI.value)||0);if(n<1){toast('Напишите, сколько страниц у каждого ученика.');return;}auto(n);}},'Разложить по списку'),go2);
  root.append(wCrumb(e.title,{v:'exam',e:e.id}),lt('Загрузка сканов'),h('div',{class:'card col'},h('p',{class:'mut'},'Выберите фото или PDF. Если сканировали всю группу подряд, выберите один общий файл: у первой страницы каждого ученика укажите имя, следующие страницы встанут к нему сами.'),h('div',{class:'row'},h('button',{class:'btn pri',type:'button',onclick:()=>fin.click()},'Выбрать файлы'),fin),
    h('div',{class:'row'},h('span',{style:'flex:1 1 220px'},add),h('button',{class:'btn',type:'button',onclick:async()=>{if(!add.value.trim())return;try{const c=await wAddNames(e,add.value);add.value='';L=wList(e.id);draw();toast(c?'Ученик добавлен.':'Такой ученик уже есть.');}catch(x){toast('Не сохранилось. Проверьте интернет.');}}},'Добавить ученика')),note),bar,grid);draw();}
/* проверка: слева сканы, справа критерии выбранной задачи */
function wGrade(root,alive){const e=WEX[WV.e],L=wList(e.id),w=WWK[e.id][WV.w];if(!w){WV={v:'exam',e:e.id};route();return;}let q=e.qs.find(x=>x.id===WV.q)||e.qs[0],pin=false,edit=false;const k=wKey(w),ix=L.indexOf(w);
  const to=(d)=>{const n=L[ix+d];if(n)wGo({v:'grade',e:e.id,w:n.id,q:q.id});},pages=h('div',{class:'wps'}),panel=h('div',{class:'wpn'}),tabs=h('div',{class:'chips'});
  const G=()=>w.g[q.id]||(w.g[q.id]={it:[],adj:0,com:''}),sv=()=>wW(e,w);
  const pk=h('select',{'aria-label':'Ученик',onchange:x=>wGo({v:'grade',e:e.id,w:x.target.value,q:q.id})},L.map(v=>h('option',{value:v.id},v.name+' · '+(wleft(e,v).length?'не проверено: '+wleft(e,v).length:wnum(wtot(e,v))))));pk.value=w.id;
  function drawT(){tabs.replaceChildren(...e.qs.map((x,i)=>{const g=w.g[x.id],a=w.ap[x.id];return h('button',{class:'wq'+(x===q?' on':'')+(a&&a.st==='new'?' ap':''),type:'button','aria-pressed':x===q?'true':'false',onclick:()=>{q=x;WV.q=x.id;edit=false;drawT();drawP();}},h('b',null,i+1),h('span',null,(g&&g.d?wnum(wsc(x,g)):'·')+' / '+wnum(x.max)));}),h('span',{class:'mut num',style:'margin-left:auto;align-self:center'},'Итого ',h('b',{style:'color:var(--ink)'},wnum(wtot(e,w))),' из '+wnum(wmax(e))));}
  function drawP(){const g=w.g[q.id]||{it:[],adj:0,com:''},a=w.ap[q.id],p=q.pid&&BY[q.pid],sc=h('input',{class:'uin wsc',type:'text',inputmode:'decimal',id:'wsc','aria-label':'Балл',value:g.d?wnum(wsc(q,g)):'',placeholder:'–'});
    const upd=()=>{sc.value=w.g[q.id]&&w.g[q.id].d?wnum(wsc(q,w.g[q.id])):'';drawT();sv();},set=v=>{const x=G();x.adj=Math.round((v-wsum(q,x))*100)/100;x.d=1;upd();};
    sc.addEventListener('change',()=>{const v=wpar(sc.value);if(v==null){upd();return;}if(v<0||v>q.max)toast('Балл должен быть от 0 до '+wnum(q.max)+'.');set(Math.max(0,Math.min(q.max,v)));});
    const items=h('div',{class:'col',style:'gap:6px'}),drawI=()=>items.replaceChildren(...(edit?(f=>(q.items||[]).map(f)):(f=>wGroups(q.items||[],y=>(w.g[q.id]&&w.g[q.id].it||[]).includes(y.id),x=>f(x,0))))((x,i)=>{const on=(w.g[q.id]&&w.g[q.id].it||[]).includes(x.id);
      if(edit){const t=h('input',{class:'uin',type:'text',maxlength:300,value:x.t,'aria-label':'Критерий'}),pt=h('input',{class:'uin wmx',type:'text',inputmode:'decimal',value:wnum(x.p),'aria-label':'Баллы'});t.addEventListener('input',()=>{x.t=t.value;wE(e);});pt.addEventListener('change',()=>{const v=wpar(pt.value);if(v==null){pt.value=wnum(x.p);return;}x.p=v;wE(e);upd();});
        const fx=x.f?h('input',{class:'uin',type:'text',maxlength:400,value:x.f,'aria-label':'Формула (LaTeX)'}):null;if(fx)fx.addEventListener('input',()=>{x.f=fx.value;wE(e);});return h('div',{class:'wqr'},h('span',{class:'col',style:'flex:1 1 58%;gap:4px;min-width:0'},t,fx),pt,wArm('btn sm red','Убрать','У всех?',()=>{q.items.splice(q.items.indexOf(x),1);wE(e);for(const v of L){const gg=v.g[q.id];if(gg&&(gg.it||[]).includes(x.id)){gg.it=gg.it.filter(y=>y!==x.id);wW(e,v);}}drawI();upd();}));}
      return h('button',{class:'wit'+(on?' on':''),type:'button',role:'checkbox','aria-checked':on?'true':'false',onclick:()=>{const gg=G();gg.it=on?gg.it.filter(y=>y!==x.id):[...(gg.it||[]),x.id];gg.adj=0;gg.d=1;drawI();upd();}},h('span',{class:'wpt'},(x.p>0?'+':x.p<0?'−':'')+wnum(Math.abs(x.p))),wCt(x));}));drawI();
    const nt=h('input',{class:'uin',type:'text',id:'wnt',maxlength:300,'aria-label':'Новый критерий',placeholder:'Новый критерий'}),np=h('input',{class:'uin wmx',type:'text',inputmode:'decimal',id:'wnp',placeholder:q.neg?'−1':'1','aria-label':'Баллы за критерий'}),addI=()=>{const t=nt.value.trim();let v=wpar(np.value||np.placeholder);if(!t){nt.focus();return;}if(v==null){np.focus();return;}if(q.neg&&v>0)v=-v;const x={id:wid(5),t,p:v};if((q.items||[]).some(y=>y.g))x.g='Другое';(q.items||(q.items=[])).push(x);wE(e);const gg=G();gg.it=[...(gg.it||[]),x.id];gg.adj=0;gg.d=1;nt.value=np.value='';drawI();upd();nt.focus();};
    [nt,np].forEach(i=>i.addEventListener('keydown',x=>{if(x.key==='Enter'){x.preventDefault();addI();}}));
    const com=h('textarea',{class:'uin',id:'wcom',rows:'3',maxlength:2000,placeholder:'Комментарий ученику'});com.value=g.com||'';com.addEventListener('input',()=>{G().com=com.value;sv();});
    panel.replaceChildren(h('div',{class:'card col'},h('div',null,h('div',{class:'eyebrow'},wqn(e,q)+' · максимум '+wnum(q.max)),h('h3',{style:'margin-top:4px'},q.title),p?h('button',{class:'lnk',type:'button',onclick:()=>openP(p.id)},'Условие и решение, '+p.id):null),
      a?wApBox(e,w,q,a,()=>{drawT();drawP();}):null,
      h('div',{class:'row'},sc,h('span',{class:'mut'},'из '+wnum(q.max)),h('button',{class:'btn sm',type:'button',onclick:()=>{const x=G();x.it=[];set(0);drawI();}},'0'),h('button',{class:'btn sm',type:'button',onclick:()=>{const x=G(),all=(q.items||[]).filter(y=>y.p>0);x.it=!q.neg&&Math.abs(all.reduce((s,y)=>s+y.p,0)-q.max)<.005?all.map(y=>y.id):[];set(q.max);drawI();}},'Полный балл')),
      items,h('div',{class:'wqr'},nt,np,h('button',{class:'btn sm',type:'button',onclick:addI},'Добавить')),
      h('div',{class:'row sb'},(q.items||[]).length?h('button',{class:'lnk',type:'button',onclick:()=>{edit=!edit;drawP();}},edit?'Готово':'Изменить критерии'):h('span',{class:'sm mut'},'Критерии общие для всех учеников.'),h('label',{class:'row sm mut',style:'gap:6px'},h('input',{type:'checkbox',checked:!!q.neg,onchange:x=>{q.neg=x.target.checked?1:0;wE(e);upd();drawP();}}),'вычитать из максимума')),com,
      h('div',{class:'row sb'},h('button',{class:'btn',type:'button',disabled:ix<1,onclick:()=>to(-1)},'Предыдущий'),h('button',{class:'btn pri',type:'button',disabled:ix>=L.length-1,onclick:()=>to(1)},'Следующий ученик'))));}
  function drawS(){const add=h('input',{type:'file',accept:'image/*,application/pdf,.pdf',multiple:true,hidden:true,onchange:async x=>{const fs=[...x.target.files];x.target.value='';if(!fs.length)return;const n=h('span',{class:'sm mut'},'Загружаю…');add.after(n);try{const r=await wRead(fs,t=>{n.textContent=t;});await wAdd(e,w,r,i=>{n.textContent='Загружается страница '+i+' из '+r.length+'…';});if(alive())drawS();}catch(er){n.textContent=wUpErr(er);}}});
    const pb=h('button',{class:'btn sm'+(pin?' pri':''),type:'button','aria-pressed':pin?'true':'false',disabled:!w.pages.length,onclick:()=>{pin=!pin;drawS();}},pin?'Нажмите на место на скане':'Заметка на скане');
    pages.replaceChildren(h('div',{class:'row'},pb,h('button',{class:'btn sm',type:'button',onclick:()=>add.click()},'Добавить страницы'),add),...(w.pages.length?w.pages.map((pg,i)=>{const {wrap,box,mine}=wPageEl(pg,k,w.pins);box.classList.toggle('pick',pin);
        box.addEventListener('click',x=>{if(!pin)return;const r=box.getBoundingClientRect(),n={p:pg.id,x:Math.round((x.clientX-r.left)/r.width*1e4)/1e4,y:Math.round((x.clientY-r.top)/r.height*1e4)/1e4,t:''};w.pins.push(n);pin=false;drawS();const f=pages.querySelector('[data-pin="'+(w.pins.length-1)+'"]');if(f)f.focus();});
        mine.forEach(n=>{const j=w.pins.indexOf(n),t=h('input',{class:'uin',type:'text',maxlength:400,value:n.t,placeholder:'Что здесь не так','data-pin':j,'aria-label':'Заметка '+(j+1)});t.addEventListener('input',()=>{n.t=t.value;sv();});wrap.append(h('div',{class:'wqr'},h('span',{class:'wpin in'},j+1),t,h('button',{class:'btn sm red',type:'button',onclick:()=>{w.pins.splice(j,1);sv();drawS();}},'Убрать')));});
        wrap.append(h('div',{class:'row sm mut'},'Страница '+(i+1)+' из '+w.pages.length,h('button',{class:'lnk',type:'button',onclick:async x=>{x.target.disabled=true;x.target.textContent='Поворачиваю…';try{const old=pg.b,r=await wPic(new Blob([await wdec(k,await wGet(old))],{type:'image/jpeg'}),1);pg.b=await wUp(await wenc(k,new Uint8Array(await r.blob.arrayBuffer())));pg.w=r.w;pg.h=r.h;for(const n of w.pins)if(n.p===pg.id)[n.x,n.y]=[1-n.y,n.x];if(w.rel)(w.old||(w.old=[])).push(old);await wSet('exam/'+e.id+'/w/'+w.id,w);if(!w.rel)wDrop([old]);}catch(er){toast('Не получилось повернуть. Проверьте интернет.');}if(alive())drawS();}},'Повернуть'),
          wArm('lnk','Удалить страницу','Нажмите ещё раз: удалить',async()=>{w.pages.splice(w.pages.indexOf(pg),1);w.pins=w.pins.filter(n=>n.p!==pg.id);if(w.rel)(w.old||(w.old=[])).push(pg.b);try{await wSet('exam/'+e.id+'/w/'+w.id,w);if(!w.rel)wDrop([pg.b]);}catch(er){toast('Не сохранилось. Проверьте интернет.');}drawS();})));return wrap;})
      :[h('div',{class:'card empty'},'Сканов этого ученика пока нет.')]));}
  root.append(wCrumb(e.title,{v:'exam',e:e.id}),h('div',{class:'row'},h('button',{class:'ib',type:'button','aria-label':'Предыдущий ученик',disabled:ix<1,onclick:()=>to(-1)},ic('back')),h('div',{style:'flex:1 1 200px;max-width:420px'},pk),h('button',{class:'ib',type:'button','aria-label':'Следующий ученик',disabled:ix>=L.length-1,onclick:()=>to(1)},ic('fwd'))),tabs,h('div',{class:'wgr'},pages,panel));drawT();drawP();drawS();wStat();}
function wApBox(e,w,q,a,redo){const now=()=>wsc(q,w.g[q.id]||{}),box=h('div',{class:'wap'+(a.st==='new'?' new':'')},h('div',{class:'row sb'},h('b',null,a.st==='new'?'Апелляция':a.st==='ok'?'Апелляция принята: '+wnum(a.old)+' → '+wnum(a.sc):'Апелляция отклонена'),h('span',{class:'sm mut'},wtime(a.a)+(a.late?', после срока':''))),h('p',{class:'wtx'},a.t));
  if(a.st!=='new'){if(a.rep)box.append(h('p',{class:'sm mut'},'Ваш ответ: '+a.rep));
    box.append(h('div',{class:'row'},h('button',{class:'btn sm pri',type:'button',onclick:async x=>{const b=x.currentTarget;b.disabled=true;try{await wFlush();if(wrel(e,w)!==1)await wRelease(e,w);toast(await copyText(await wText(e,w))?'Ответ скопирован. Отправьте его ученику.':'Готово. Сообщение возьмите на странице «Выдать результаты».');redo();}catch(er){b.disabled=false;toast('Не получилось. Проверьте интернет.');}}},'Скопировать ответ ученику'),
      h('button',{class:'btn sm',type:'button',onclick:()=>{a.st='new';WQ=null;wW(e,w);redo();}},'Рассмотреть заново')));return box;}
  const rep=h('textarea',{class:'uin',rows:'2',id:'wrep',maxlength:1000,placeholder:'Ответ ученику'});rep.value=a.rep||'';
  const end=st=>{const s=now();if(st==='ok'&&s===a.old){toast('Балл пока прежний ('+wnum(a.old)+'). Поставьте новый и нажмите «Принять».');return;}if(st==='no'&&s!==a.old){toast('Балл изменён ('+wnum(a.old)+' → '+wnum(s)+'). Верните прежний или нажмите «Принять».');return;}if(st==='no'&&!rep.value.trim()){toast('Напишите ученику, почему апелляция отклонена.');rep.focus();return;}
    Object.assign(a,{st,rep:rep.value.trim(),sc:s,dec:Date.now()});WQ=null;wW(e,w);redo();};
  rep.addEventListener('input',()=>{a.rep=rep.value;});
  box.append(h('p',{class:'sm mut'},'Был балл '+wnum(a.old)+'. Чтобы принять, поставьте новый балл ниже.'),rep,h('div',{class:'row'},h('button',{class:'btn sm pri',type:'button',onclick:()=>end('ok')},'Принять'),h('button',{class:'btn sm red',type:'button',onclick:()=>end('no')},'Отклонить')));return box;}
/* выдача результатов: каждому своё сообщение с личным кодом */
function wRel(root,alive){const e=WEX[WV.e],L=wList(e.id),ready=()=>L.filter(w=>w.pages.length&&!wleft(e,w).length&&wrel(e,w)!==1),note=h('span',{class:'sm mut',role:'status'}),list=h('div',{class:'gl'});
  const all=h('button',{class:'btn pri',type:'button',onclick:async()=>{const R=ready();all.disabled=true;let n=0;try{await wFlush();for(const w of R){note.textContent='Готовлю '+(n+1)+' из '+R.length+'…';await wRelease(e,w);n++;}note.textContent='Готово. Отправьте каждому ученику его сообщение.';}catch(er){note.textContent='Готово '+n+' из '+R.length+'. '+(er&&er.code?wUpErr(er).replace('Скан','Результат'):'Проверьте интернет и нажмите ещё раз.');}if(alive())draw();}});
  const one=w=>{const s=wrel(e,w),lf=wleft(e,w),v=h('button',{class:'btn sm',type:'button',onclick:()=>wGo({v:'show',p:wclean(wPkg(e,w)),k:wKey(w),back:{v:'rel',e:e.id}})},'Как увидит ученик');
    const cp=h('button',{class:'btn sm pri',type:'button',onclick:async()=>{const t=await wText(e,w);if(await copyText(t)){cp.textContent='Скопировано';setTimeout(()=>{if(cp.isConnected)cp.textContent='Скопировать сообщение';},2500);}else{const ta=h('textarea',{class:'code',readonly:true,style:'flex:1 1 100%'});ta.value=t;row.append(ta);ta.select();}}},'Скопировать сообщение');
    const rl=h('button',{class:'btn sm',type:'button',onclick:async()=>{rl.disabled=true;rl.textContent='Готовлю…';try{await wFlush();await wRelease(e,w);}catch(er){toast('Не получилось. Проверьте интернет.');}if(alive())draw();}},s===2?'Обновить результат':lf.length?'Выдать как есть':'Выдать');
    const row=h('div',{class:'gr wr'},h('span',{class:'gt'},h('b',null,w.name+' · '+wnum(wtot(e,w))+' из '+wnum(wmax(e))),h('small',null,(!w.pages.length?'Нет сканов. ':'')+(lf.length?'Не проверено: '+lf.map(q=>'№ '+(e.qs.indexOf(q)+1)).join(', ')+'. ':'')+(s===1?'Выдан '+wtime(w.rel.at):s===2?'Изменён после выдачи '+wtime(w.rel.at)+': старый код показывает прежний результат':'Ещё не выдан'))),v,s===1?cp:rl);return row;};
  const draw=()=>{const n=ready().length;all.disabled=!n;all.textContent=n?'Выдать проверенные ('+n+')':'Все проверенные выданы';list.replaceChildren(...L.map(one));};
  root.append(wCrumb(e.title,{v:'exam',e:e.id}),lt('Результаты'),h('div',{class:'card col'},h('p',{class:'mut'},'У каждого ученика свой код. По нему открывается только его работа: сканы, баллы по критериям, ваши заметки. Скопируйте сообщение и отправьте лично этому ученику, не в общий чат.'),h('div',{class:'row'},all,note)),list);draw();}

/* ---------- сторона ученика ---------- */
const wLS=v=>{try{if(v===undefined){const a=JSON.parse(localStorage.getItem(WLS)||'[]');return Array.isArray(a)?a:[];}localStorage.setItem(WLS,JSON.stringify(v.slice(0,40)));}catch(e){}return v||[];};
async function wOpen(text){const c=await wUncode(text),p=JSON.parse(new TextDecoder().decode(await wdec(c.k,await wGet(c.id))));if(!p||p.v!==1||!Array.isArray(p.qs))throw new Error('badcode');
  wLS([{c:c.code,e:p.e,w:p.w,title:p.title,name:p.name,at:p.at},...wLS().filter(x=>!(x.e===p.e&&x.w===p.w))]);wGo({v:'show',p,k:c.k,back:{v:'home'}});}
const wOpenErr=e=>({nocode:'Кода здесь нет. Он начинается с RW1. Вставьте сообщение тренера целиком.',badcode:'Код скопирован не полностью. Вставьте сообщение тренера целиком.',gone:'Этой работы больше нет. Попросите у тренера новый код.'}[e&&e.message]||(e&&e.name==='OperationError'?'Код не подходит к этой работе. Вставьте сообщение тренера целиком.':'Не удалось открыть работу. Проверьте интернет и попробуйте ещё раз.'));
function wOpenBox(t){const ta=h('textarea',{class:'uin',id:'wcode',rows:'4',placeholder:'Вставьте сюда сообщение от тренера','aria-label':'Сообщение с личным кодом'}),er=h('div',{class:'sm',style:'color:var(--redT)',role:'alert'}),b=h('button',{class:'btn pri',type:'button',onclick:async()=>{er.textContent='';b.disabled=true;b.textContent='Открываю…';try{await wOpen(ta.value);}catch(e){b.disabled=false;b.textContent='Открыть работу';er.textContent=wOpenErr(e);}}},'Открыть работу');
  ta.addEventListener('input',()=>{er.textContent='';});return h('div',{class:'card col'},h('p',{class:'mut'},t),ta,er,h('div',{class:'row'},b));}
function wMine(root){const L=wLS();root.append(lt('Мои работы'));
  if(L.length)root.append(h('div',{class:'gl'},L.map(x=>{const b=h('button',{class:'gr chev',type:'button',onclick:async()=>{b.disabled=true;try{await wOpen(x.c);}catch(e){b.disabled=false;toast(wOpenErr(e));}}},ic('works'),h('span',{class:'gt'},h('b',null,x.title),h('small',null,x.name+(x.at?' · результат от '+wtime(x.at):''))));return b;})));
  root.append(L.length?h('div',{class:'sec'},'Открыть ещё одну'):null,wOpenBox('Тренер присылает сообщение с вашим личным кодом. По нему открывается только ваша работа: сканы, баллы и комментарии. Здесь же можно подать апелляцию.'));}
function wShow(root,p,k,o){const pre=!p.at,got=p.qs.reduce((s,q)=>s+(q.sc||0),0),mx=p.qs.reduce((s,q)=>s+q.max,0),late=p.until&&Date.now()>p.until;
  root.append(wCrumb(pre?'Результаты':UCANV?'Работы':'Мои работы',o.back||{v:'home'}),lt(p.title,p.name));
  root.append(h('div',{class:'card row sb'},h('div',null,h('div',{class:'big num'},wnum(got)+' из '+wnum(mx)),h('div',{class:'sm mut'},(pre?'Так работу увидит ученик.':'Результат от '+wtime(p.at)+'.')+(p.until?late?' Срок апелляций закончился '+wday(p.until)+'.':' Апелляции до '+wday(p.until)+' включительно.':'')))));
  const res=h('div',{class:'wpn free'}),n=p.qs.length;
  p.qs.forEach((q,i)=>{const c=h('div',{class:'card col'}),a=q.ap,pr=q.pid&&BY[q.pid],dk='wap-'+p.w+'-'+q.id;c.append(h('div',{class:'row sb',style:'flex-wrap:nowrap;align-items:flex-start'},h('div',null,h('div',{class:'eyebrow'},'Задача '+(i+1)),h('h3',{style:'margin-top:4px'},q.title),pr?h('button',{class:'lnk',type:'button',onclick:()=>openP(pr.id)},'Открыть в тренажёре'):null),h('div',{class:'wbig num'},q.sc==null?'–':wnum(q.sc),h('span',null,' / '+wnum(q.max)))));
    if(q.sc==null)c.append(h('p',{class:'sm mut'},'Эта задача ещё не проверена.'));
    if(q.items.length){const adj=q.sc==null?0:Math.round((q.sc-(q.neg?q.max:0)-q.items.reduce((s,x)=>s+(x.on?+x.p||0:0),0))*100)/100;c.append(h('div',{class:'col',style:'gap:6px'},wGroups(q.items,x=>x.on,x=>h('div',{class:'wit ro'+(x.on?' on':'')},h('span',{class:'wpt'},q.neg||x.p<0?(x.p>0?'+':'−')+wnum(Math.abs(x.p)):q.sc==null?wnum(x.p):wnum(x.on?x.p:0)+' / '+wnum(x.p)),wCt(x),h('span',{class:'sr'},x.on?'засчитано':'не засчитано'))),
      adj?h('div',{class:'wit ro'},h('span',{class:'wpt'},(adj>0?'+':'−')+wnum(Math.abs(adj))),h('span',null,'Поправка тренера')):null));}
    if(q.com)c.append(h('p',{class:'wtx'},q.com));
    if(a)c.append(h('div',{class:'wap'},h('b',null,a.st==='ok'?'Апелляция принята: '+wnum(a.old)+' → '+wnum(a.sc):a.st==='no'?'Апелляция отклонена':'Апелляция на рассмотрении'),h('p',{class:'wtx'},a.t),a.st!=='new'&&a.rep?h('p',{class:'wtx'},h('b',null,'Ответ тренера. '),a.rep):null));
    else if(!pre&&!late&&q.sc!=null){const slot=h('div');let sent=null;try{sent=JSON.parse(localStorage.getItem(dk)||'null');}catch(e){}
      const done=m=>{const ta=h('textarea',{class:'code',readonly:true,'aria-label':'Сообщение для тренера'});ta.value=m;const b=h('button',{class:'btn pri',type:'button',onclick:async()=>{if(await copyText(m))toast('Скопировано. Отправьте тренеру.');else{ta.select();toast('Не получилось скопировать. Выделите текст и скопируйте вручную.');}}},'Скопировать');slot.replaceChildren(h('div',{class:'wap new col',style:'gap:10px'},h('b',null,'Отправьте апелляцию тренеру'),h('p',{class:'sm'},'Скопируйте сообщение и пришлите его тренеру целиком. Сам тренажёр его не отправляет.'),ta,h('div',{class:'row'},b,h('button',{class:'btn',type:'button',onclick:form},'Изменить текст'))));};
      function form(){const t=h('textarea',{class:'uin',id:'wapt'+i,rows:'4',maxlength:APMAX,placeholder:'С чем вы не согласны и почему. Укажите место в решении.'}),cn=h('span',{class:'sm mut num'});t.value=sent&&sent.t||'';const ct=()=>{cn.textContent=t.value.length+' из '+APMAX;};ct();t.addEventListener('input',()=>{ct();sent=Object.assign(sent||{},{t:t.value,m:''});try{localStorage.setItem(dk,JSON.stringify(sent));}catch(e){}});
        slot.replaceChildren(h('div',{class:'col',style:'gap:10px'},h('label',{class:'field',for:'wapt'+i},'Апелляция по задаче '+(i+1),t),h('div',{class:'row sb'},h('div',{class:'row'},h('button',{class:'btn pri',type:'button',onclick:async()=>{const v=t.value.trim();if(v.length<10){toast('Объясните, с чем вы не согласны.');t.focus();return;}const m='Апелляция. '+p.title+', задача '+(i+1)+'. '+p.name+'.\n\n'+v+'\n\n'+await wApMake(k,{e:p.e,w:p.w,q:q.id,t:v,a:Date.now()});sent={t:v,m};try{localStorage.setItem(dk,JSON.stringify(sent));}catch(e){}done(m);}},'Подготовить апелляцию'),h('button',{class:'btn',type:'button',onclick:start},'Отмена')),cn)));t.focus();}
      function start(){slot.replaceChildren(h('button',{class:'btn sm',type:'button',onclick:form},'Подать апелляцию'));}
      if(sent&&sent.m)done(sent.m);else start();c.append(slot);}
    res.append(c);});
  const pgs=h('div',{class:'wps'},p.pages.length?p.pages.map(g=>wPageEl(g,k,p.pins,{notes:1}).wrap):h('div',{class:'card empty'},'Сканов нет.'));
  root.append(h('div',{class:'wgr sh'},pgs,res));}

/* ---------- ученики: отчёты о решённых задачах ----------
   Ученик копирует отчёт (короткая сводка и код MECHR1:….), тренер вставляет сообщения в раздел «Ученики».
   Записи тренера: база, коллекция stud — читать и писать могут только владелец и редакторы. Своих записей в общую базу у учеников нет. */
const RURL=WURL.replace('#works','#stats');
let STU=null,STUP=null,SV={v:'home',per:7},SMSG=null,SASK=[];const STD={};
const PERS=[[1,'Сегодня'],[7,'7 дней'],[30,'30 дней'],[0,'Всё время']],PERT={1:'сегодня',7:'за 7 дней',30:'за 30 дней',0:'за всё время'};
const dfrom=per=>per?today()-per+1:0;
const sday=ms=>Math.floor((ms-new Date(ms).getTimezoneOffset()*6e4)/864e5);
/* итоги за период: по последней отметке каждой задачи; время — из дневного журнала */
function sSum(d,from){const o={n:0,e:0,h:0,f:0,time:0,last:0,by:{m:0,e:0,t:0,o:0}};
  for(const id in d.p){const r=d.p[id],p=BY[id];if(!p||!r||!/^[ehf]$/.test(r.s||''))continue;if(r.d>o.last)o.last=r.d;if((r.d||0)<from)continue;o[r.s]++;if(r.s!=='f'){o.n++;o.by[p.sub]++;}}
  for(const k in d.log||{}){const v=d.log[k];if(+k>o.last&&v[0]>0)o.last=+k;if(+k>=from)o.time+=v[1]||0;}return o;}
/* код отчёта: первая буква после двоеточия — Z (сжат) или J, в конце точка */
async function rPack(){if(!/^[a-z0-9]{8,20}$/.test(S.set.rid||'')){S.set.rid=wid(12);S.upd=Date.now();save();push('m_meta');}
  const p={};for(const id in S.p){const r=S.p[id];if(!r||!(r.s||r.a||r.note))continue;const a=[r.s||'',r.d||0,Math.round(r.t||0),r.n||0];if(r.a||r.note)a.push(String(r.a||'').slice(0,300),String(r.note||'').slice(0,600));p[id]=a;}
  const js=JSON.stringify({v:1,id:S.set.rid,name:S.name.trim(),exp:Date.now(),p,log:S.log});
  if(window.CompressionStream)try{return 'MECHR1:Z'+b64(new Uint8Array(await new Response(new Blob([js]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()))+'.';}catch(e){}
  return 'MECHR1:J'+b64(wU8(js))+'.';}
async function rText(){const a=sSum(S,dfrom(1)),b=sSum(S,dfrom(7)),c=sSum(S,0);return 'Отчёт: '+S.name.trim()+', '+dayStr(today())+'\nРешено сегодня: '+a.n+', за 7 дней: '+b.n+', всего: '+c.n+'\n\n'+await rPack();}
/* любой код (отчёт или старый код прогресса) → {name,p,log,rid,exp} */
async function rRead(code){let j;if(code.startsWith('MECHR1:')){const k=code[7],u=unb64(code.slice(8).replace(/\.$/,''));let t;
    if(k==='Z')t=await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).text();else t=new TextDecoder().decode(u);
    j=JSON.parse(t);if(!j||j.v!==1||!j.p||typeof j.p!=='object')throw new Error('format');
    const p={};for(const id in j.p){const r=j.p[id];if(!Array.isArray(r))continue;const d=+r[1]||0;p[id]={s:r[0],d,t:r[2],n:r[3],a:r[4],note:r[5],due:r[0]==='h'?d+10:r[0]==='f'?d+3:0,upd:+j.exp||0};}
    const o=await unpackCode(JSON.stringify({v:1,name:j.name,p,log:j.log}));o.rid=/^[a-z0-9]{8,20}$/.test(j.id||'')?j.id:'';o.exp=+j.exp||0;return o;}
  const o=await unpackCode(code);o.rid='';o.exp=0;for(const id in o.p)o.exp=Math.max(o.exp,o.p[id].upd||0);return o;}
/* все коды из вставленного текста; bad — сколько кодов оборвано */
function rFind(s){const L=[];let bad=0;for(const m of String(s).matchAll(/MECHR1:([ZJ][A-Za-z0-9+\/=\s]*)(\.?)/g)){if(m[2])L.push('MECHR1:'+m[1].replace(/\s+/g,'')+'.');else bad++;}
  for(const m of String(s).matchAll(/MECH[ZJ]1:[A-Za-z0-9+\/=]+/g))L.push(m[0]);return {L:[...new Set(L)],bad};}

/* карточка ученика: отправить отчёт */
function repCard(){const a=sSum(S,dfrom(1)),b=sSum(S,dfrom(7)),box=h('div',{class:'card col'}),out=h('div',{class:'col',style:'gap:10px'});
  const nm=h('input',{type:'text',class:'uin',id:'rnm',maxlength:60,placeholder:'Имя и фамилия',value:S.name});
  const make=async()=>{const v=nm.value.trim();if(!v){toast('Напишите имя, чтобы тренер понял, чей отчёт.');nm.focus();return;}if(v!==S.name){S.name=v;S.upd=Date.now();save();push('m_meta');}
    let t;try{t=await rText();}catch(e){toast('Не получилось собрать отчёт. Обновите страницу и попробуйте ещё раз.');return;}
    const okc=await copyText(t),ta=h('textarea',{class:'code',readonly:true,'aria-label':'Отчёт для тренера'}),long=t.length>4000;ta.value=t;
    const file=DL?h('button',{class:'btn',type:'button',onclick:async()=>{try{await DL.save({filename:'otchet-'+(v.replace(/[^\wа-яё-]+/gi,'_')||'uchenik')+'.txt',data:t});}catch(e){toast('Файл не сохранён.');}}},'Сохранить файлом'):null;
    out.replaceChildren(...[h('p',{class:'sm',role:'status'},(okc?'Отчёт скопирован. Вставьте его в чат с тренером и отправьте целиком.':'Скопируйте текст ниже и отправьте тренеру целиком.')+(long?' Отчёт длинный, мессенджер может разделить его на части. Надёжнее отправить файл.':'')),ta,file?h('div',{class:'row'},file):null].filter(Boolean));};
  box.append(h('div',null,h('h3',null,'Отчёт тренеру'),h('p',{class:'mut sm',style:'margin-top:4px'},'Решено сегодня: '+a.n+', за 7 дней: '+b.n+'. В отчёте все отметки, время, ответы и заметки. Сам тренажёр его не отправляет.')),
    ...(S.name.trim()?[]:[h('label',{class:'field',for:'rnm'},'Как тебя зовут',nm)]),h('div',{class:'row'},h('button',{class:'btn pri',type:'button',onclick:make},'Скопировать отчёт')),out);return box;}

/* ---------- сторона тренера ---------- */
const sName=r=>r.nm||r.name||'Без имени',sKey=s=>String(s||'').trim().toLowerCase().replace(/ё/g,'е').replace(/\s+/g,' ');
/* у ученика может быть несколько устройств: по каждой задаче берётся более поздняя отметка */
async function sMerge(r){const o={name:r.name,p:{},log:{}};for(const c of Object.values(r.codes)){const d=await rRead(c.code);for(const id in d.p){const a=o.p[id],b=d.p[id];if(!a||(b.s&&!a.s)||(b.s||!a.s)&&(b.d>a.d||b.d===a.d&&b.upd>a.upd))o.p[id]=b;}
    for(const k in d.log){const a=o.log[k],b=d.log[k];o.log[k]=a?[Math.max(a[0],b[0]),Math.max(a[1],b[1])]:b;}}return o;}
let SCODE='';const sLoad=()=>STUP||(STUP=(async()=>{const L=await tmo(SITE.roster(),20000),o={};for(const r of L){const d=await unpackCode(JSON.stringify({v:1,name:r.name,p:r.p||{},log:r.log||{}}));
  STD[r.id]=d;o[r.id]={id:r.id,name:r.name,login:r.login,created:Date.parse(r.created),exp:r.seen?Date.parse(r.seen):0};}
  if(!SCODE)try{SCODE=(await SITE.account({action:'code'})).code;}catch(e){}return STU=o;})().catch(e=>{STUP=null;throw e;}));
async function sFresh(){STUP=null;await sLoad();}
setInterval(()=>{if(cur()==='students'&&SV.v==='home'&&!document.hidden&&STU&&!VIEW){const y=$('#scroll').scrollTop;sFresh().then(()=>{if(cur()==='students'&&SV.v==='home'){route();$('#scroll').scrollTop=y;}},()=>{});}},45000);
const sInvite=()=>'Наш тренажёр по физике: '+SITE.home+'\n1. Откройте ссылку и нажмите «Я здесь впервые».\n2. Напишите имя и фамилию, придумайте логин и пароль.\n3. Код группы: '+SCODE+'\nРезультаты сохраняются сами, присылать ничего не нужно.';
async function sPut(r){const d=await sMerge(r);await wSet('stud/'+r.id,r);STU[r.id]=r;STD[r.id]=d;}
async function sSave(old,d,code){const r=old?wclean(old):{id:d.rid&&!STU[d.rid]?d.rid:wid(12),nm:'',codes:{}},k=d.rid||'old',c0=r.codes[k];
  if(c0&&d.exp<=(c0.exp||0))return [1,sName(old)+': этот или более новый отчёт уже загружен.'];
  const was=old?sSum(STD[old.id],0).n:0;r.codes[k]={exp:d.exp,code};const ks=Object.keys(r.codes).sort((a,b)=>r.codes[b].exp-r.codes[a].exp);ks.slice(4).forEach(x=>delete r.codes[x]);
  if(d.name)r.name=d.name;r.exp=Math.max(r.exp||0,d.exp);r.at=Date.now();await sPut(r);const n=sSum(STD[r.id],0).n;
  return [1,sName(r)+': всего решено '+n+(old&&n>was?', новых: '+(n-was):'')+'.'];}
async function sAdd(text){const {L,bad}=rFind(text),R=[];SASK=[];
  for(const code of L){let d;try{if(code.length>60000)throw 0;d=await rRead(code);}catch(e){R.push([0,'Один код не читается. Попросите ученика отправить отчёт ещё раз, целиком.']);continue;}
    const all=Object.values(STU),hit=d.rid&&all.find(r=>Object.hasOwn(r.codes,d.rid)),same=hit?[]:all.filter(r=>sKey(d.name)&&(sKey(r.name)===sKey(d.name)||sKey(r.nm)===sKey(d.name)));
    if(!hit&&same.length&&d.rid&&same.every(r=>Object.keys(r.codes).some(k=>k!=='old'))){SASK.push({d,code,same});continue;}
    try{R.push(await sSave(hit||same[0]||null,d,code));}catch(e){R.push([0,(d.name||'Отчёт')+': не сохранилось. Проверьте интернет и вставьте отчёт ещё раз.']);}}
  if(bad)R.push([0,'Обрезанных кодов: '+bad+'. Код отчёта заканчивается точкой, нужно сообщение целиком или файл.']);
  if(!L.length&&!bad)R.push([0,'Отчёта в тексте нет. Код начинается с MECHR1:']);SMSG=R;}
const sGo=v=>{SV=Object.assign({per:SV.per},v);if(cur()==='students')route();else go('students');};
const sAsk=()=>h('button',{class:'btn',type:'button',onclick:async e=>{const b=e.currentTarget;b.disabled=true;try{await sFresh();route();}catch(x){b.disabled=false;toast('Не обновилось. Проверьте интернет.');}}},ic('review'),'Обновить');
function sInbox(){const c=h('b',{class:'num',style:'font-size:22px;letter-spacing:.06em'},SCODE||'не загрузился');return h('div',{class:'card col'},h('p',{class:'mut'},'Отправьте приглашение в чат группы. Ученик регистрируется с этим кодом и сразу появляется в списке.'),h('div',null,h('div',{class:'sm mut'},'Код группы'),c),h('div',{class:'row'},h('button',{class:'btn pri',type:'button',disabled:!SCODE,onclick:async()=>toast(await copyText(sInvite())?'Приглашение скопировано':'Не получилось скопировать.')},'Скопировать приглашение'),
  wArm('btn','Сменить код','Старый код перестанет работать. Сменить?',async()=>{try{SCODE=(await SITE.account({action:'newcode'})).code;c.textContent=SCODE;toast('Код изменён. Кто уже зарегистрирован, входит как раньше.');}catch(e){toast('Не получилось. Проверьте интернет.');}})));}
function sHome(root){const L=Object.values(STU),per=SV.per,from=dfrom(per);
  root.append(lt('Ученики','Сколько решили',sAsk()));
  if(L.length){const R=L.map(r=>({r,s:sSum(STD[r.id],from),all:sSum(STD[r.id],0),has:true})).sort((a,b)=>b.has-a.has||b.s.n-a.s.n||NATC.compare(sName(a.r),sName(b.r)));
    const sum=R.reduce((n,x)=>n+x.s.n,0),act=R.filter(x=>x.s.n+x.s.f>0).length,no=R.filter(x=>!x.has).length;
    root.append(h('div',{class:'row'},seg(PERS,per,v=>{SV.per=+v;route();},'Период')));
    root.append(h('div',{class:'tiles'},[[sum,'решено '+PERT[per]],[act+' / '+L.length,'учеников решали']].map(([b,s])=>h('div',{class:'tile'},h('b',null,b),h('span',null,s)))));
    root.append(h('div',{class:'gl'},R.map(({r,s,all,has})=>h('button',{class:'gr chev',type:'button',onclick:()=>sGo({v:'one',id:r.id})},h('span',{class:'gt'},h('b',null,sName(r)),
      h('small',{style:'white-space:normal'},has?[s.f?'не решил '+s.f:'',s.time>=60?fmtH(s.time):'',per?'всего '+all.n:'',all.last?'решал '+dayStr(all.last):'ещё не решал'].filter(Boolean).join(' · '):'Нет нового отчёта, последний '+dayStr(sday(r.exp))+' · всего '+all.n)),
      h('span',{class:'wbig num'},has?s.n:'–')))));
    root.append(h('p',{class:'foot'},'Большое число: решено '+PERT[per]+(no?'. Прочерк: отчёта за этот период нет.':'.')+' Отметки ставят сами ученики. Список обновляется сам.'));}
  else root.append(h('div',{class:'card empty'},'Пока никто не зарегистрировался. Отправьте ученикам приглашение.'));
  root.append(h('div',{class:'sec'},'Пригласить учеников'),sInbox());}
function sOne(root){const r=STU[SV.id],d=STD[SV.id],t=today(),from=dfrom(SV.per);
  root.append(h('div',{class:'row'},h('button',{class:'crumb',type:'button',onclick:()=>sGo({v:'home'})},ic('back'),'Ученики')),lt(sName(r),r.exp?'Последнее сохранение '+wtime(r.exp):'Ещё не решал'));
  root.append(h('div',{class:'tiles'},PERS.map(([k,n])=>h('div',{class:'tile'},h('b',null,sSum(d,dfrom(k)).n),h('span',null,k?n:'Всего решено')))));
  const cnt={};for(const id in d.p){const x=d.p[id];if(solved(x))cnt[x.d]=(cnt[x.d]||0)+1;}
  const act=h('div',{class:'act'});let mx=1;for(let k=t-27;k<=t;k++)mx=Math.max(mx,cnt[k]||0);for(let k=t-27;k<=t;k++){const v=cnt[k]||0;act.append(h('i',{class:v?'':'z',style:'height:'+(v?Math.max(10,v/mx*100):4)+'%',title:dayStr(k)+': '+v}));}
  root.append(h('div',{class:'card col'},h('h3',null,'Последние 4 недели'),act,h('div',{class:'row sb sm mut'},h('span',null,dayStr(t-27)),h('span',null,'решено в день, максимум '+mx),h('span',null,dayStr(t)))));
  const see=()=>{VIEW=d;d.name=sName(r);d.back=1;SC={};};
  root.append(h('div',{class:'sec'},'По разделам'),h('div',{class:'gl'},SUBS().map(k=>{const P=SB[k].P;let e=0,hh=0,f=0;for(const p of P){const x=d.p[p.id];if(x){if(x.s==='e')e++;else if(x.s==='h')hh++;else if(x.s==='f')f++;}}
    return h('button',{class:'gr chev',type:'button',onclick:()=>{S.set.sub=k;save();see();go('stats');}},h('span',{class:'gt'},h('b',null,SUBN[k]),h('small',{style:'white-space:normal'},'легко '+e+' · с трудом '+hh+' · не решил '+f)),h('span',{class:'gv num'},(e+hh)+' / '+P.length));})));
  const days={};for(const id in d.p){const x=d.p[id];if(/^[ehf]$/.test(x.s||'')&&x.d>=from)(days[x.d]||(days[x.d]=[])).push(id);}
  const K=Object.keys(days).map(Number).sort((a,b)=>b-a),list=h('div',{class:'gl'});let lim=14;
  const draw=()=>list.replaceChildren(...(K.length?K.slice(0,lim).map(k=>{const I=days[k].sort((a,b)=>BY[a].i-BY[b].i),n=I.filter(id=>solved(d.p[id])).length,tm=I.reduce((q,id)=>q+(d.p[id].t||0),0);
    return h('div',{class:'gr wr'},h('span',{class:'gt'},h('b',null,new Date(k*864e5).toLocaleDateString('ru-RU',{day:'numeric',month:'long',weekday:'short',timeZone:'UTC'})),h('small',null,'решено '+n+' из '+I.length+(tm>=60?' · '+fmtH(tm):''))),
      h('div',{class:'chips',style:'flex:1 1 100%'},I.map(id=>h('button',{class:'ch '+d.p[id].s,type:'button',style:'padding:0 10px',title:MKN[d.p[id].s]+(d.p[id].t?' · '+fmtT(d.p[id].t):''),'aria-label':nameOf(BY[id])+', '+MKN[d.p[id].s],onclick:()=>{see();openP(id);}},nameOf(BY[id])))));}):[h('div',{class:'empty'},'За этот период отметок нет.')]),...(K.length>lim?[h('button',{class:'gr',type:'button',onclick:()=>{lim+=30;draw();}},h('span',{class:'lnk'},'Показать ещё'))]:[]));draw();
  root.append(h('div',{class:'sec'},'Какие задачи'),h('div',{class:'row'},seg(PERS,SV.per,v=>{const y=$('#scroll').scrollTop;SV.per=+v;route();$('#scroll').scrollTop=y;},'Период')),list,
    h('div',{class:'legend sm',style:'padding:0 16px'},[['e','легко'],['h','с трудом'],['f','не решил']].map(([k,n])=>h('span',{class:'st '+k},n))));
  const nm=h('input',{type:'text',class:'uin',id:'snm',maxlength:60,value:sName(r)}),pw=h('div',{role:'status'});
  root.append(h('div',{class:'sec'},'Запись'),h('div',{class:'card col'},h('label',{class:'field',for:'snm'},'Имя в списке',nm),h('div',{class:'row'},h('button',{class:'btn',type:'button',onclick:async()=>{const v=nm.value.trim();if(!v)return;try{await SITE.rename(r.id,v);r.name=v;toast('Имя сохранено');route();}catch(e){toast('Не сохранилось. Проверьте интернет.');}}},'Сохранить имя'))),
    h('div',{class:'card col'},h('p',null,'Логин: ',h('b',null,r.login)),h('p',{class:'sm mut'},'Зарегистрирован '+wtime(r.created)+'. Если ученик забыл пароль, выдайте новый и отправьте лично.'),pw,h('div',{class:'row'},
    wArm('btn','Новый пароль','Старый перестанет работать. Выдать?',async()=>{try{const x=(await SITE.account({action:'reset',id:r.id})).password;pw.replaceChildren(h('p',null,'Новый пароль: ',h('b',{class:'num'},x)),h('p',{class:'sm mut'},'Он показан один раз.'));if(await copyText('Логин: '+r.login+'\nПароль: '+x))toast('Логин и пароль скопированы');}catch(e){toast('Не получилось. Проверьте интернет.');}}),
    wArm('btn red','Удалить ученика','Нажмите ещё раз: вход и отметки удалятся',async()=>{try{await SITE.account({action:'remove',id:r.id});delete STU[r.id];delete STD[r.id];sGo({v:'home'});}catch(e){toast('Не удалилось. Проверьте интернет.');}}))));}
function vStudents(root){const tok=RT;if(!UCANV){root.append(lt('Ученики'),h('div',{class:'card empty'},'Этот раздел видит только тренер.'));usolCan();return;}
  if(!STU){root.append(lt('Ученики'),h('div',{class:'card empty'},'Загружаю учеников…'));sLoad().then(()=>{if(tok===RT)route();},e=>{if(tok===RT)root.replaceChildren(lt('Ученики'),h('div',{class:'card empty'},e&&e.message==='nodb'?'Нет связи с базой. Обновите страницу.':wFail(e),h('div',{class:'row',style:'justify-content:center;margin-top:12px'},h('button',{class:'btn',onclick:route},'Повторить'))));});return;}
  if(SV.v==='one'&&STU[SV.id])sOne(root);else sHome(root);}

const VIEWS={works:vWorks,students:vStudents,home:vHome,map:vMap,p:vProblem,review:vReview,test:vTest,stats:vStats,search:vSearch,me:vMe,more:vMore};
(async function boot(){
  try{const [r,r2,r3,r4]=await Promise.all([fetch('d/index.json'),fetch('d/index_e.json').catch(()=>null),fetch('d/index_t.json').catch(()=>null),fetch('d/index_o.json').catch(()=>null)]);if(!r.ok)throw new Error(r.status);build(await r.json(),'m');
    if(r2&&r2.ok){try{build(await r2.json(),'e');}catch(e){}}
    if(r3&&r3.ok){try{build(await r3.json(),'t');}catch(e){}}
    if(r4&&r4.ok){try{build(await r4.json(),'o');}catch(e){}}}
  catch(e){$('#main').replaceChildren(h('div',{class:'card empty'},'Не удалось загрузить список задач. Проверьте соединение и обновите страницу.'));return;}
  if(S.cur&&!BY[S.cur])S.cur=null;if(S.last&&!BY[S.last])S.last=null;if(!S.cs||typeof S.cs!=='object')S.cs={};if(!S.ls||typeof S.ls!=='object')S.ls={};
  window.addEventListener('hashchange',route);route();Promise.race([initCaps(),new Promise(r=>setTimeout(r,11000))]).finally(()=>{if(SITE.role!=='coach')onboard();});
})();
