// 仅在错题本和收藏中提供模拟卷题目。加载顺序在各章节之后。
(()=>{
 'use strict';
 if(!window.mockPapers)return;
 const topic=k=>'模拟卷 '+k;
 const items=Object.entries(window.mockPapers).flatMap(([k,rows])=>rows.map((row,i)=>({
  ...row,kind:'mock',unit:topic(k),t:topic(k)+' · 第 '+(i+1)+' 题',e:''
 })));
 const review=map=>items.filter(x=>map[x.id]);
 const oldBase=base,oldSide=side,oldDraw=draw,oldProgress=progress;
 base=function(){
  const list=oldBase();
  if((mode!==1&&mode!==5)||(type!=='all'&&type!=='bank'))return list;
  return list.concat(review(mode===1?state.saved:state.mistakes).filter(x=>
   (!v||catalog[x.c]?.v===v)&&(c===-1||x.c===c)));
 };
 side=function(){
  oldSide();
  for(const [i,map] of [[1,state.saved],[5,state.mistakes]]){
   const b=$('nav').querySelector('[data-act="mode:'+i+'"] b');
   if(b)b.textContent=count(all,map)+count(items,map);
  }
 };
 progress=function(){
  const regular=bank;
  try{bank=regular.concat(review(state.mistakes));oldProgress()}
  finally{bank=regular}
 };
 draw=function(...args){
  oldDraw(...args);
  const x=deck[pos];if(x?.kind!=='mock'||(mode!==1&&mode!==5))return;
  const panel=$('panel');
  const label=panel.querySelector('.cardbar .row small');
  if(label)label.textContent=x.t;
  panel.querySelector('[data-act^="edit:"]')?.remove();
  const caption=panel.querySelector('.between.caption small');
  if(caption)caption.textContent='考纲 · '+x.t;
  panel.querySelector('.expl p:empty')?.remove();
 };
 function sync(){
  try{
   const raw=localStorage.getItem(key);
   if(!raw)return;
   const latest=JSON.parse(raw);
   if(!latest.mistakes||!latest.saved)return;
   const changed=JSON.stringify(latest.mistakes)!==JSON.stringify(state.mistakes);
   state={...fresh(),...latest};
   if(changed&&mode===5)reset(true);else side();
  }catch{}
 }
 window.addEventListener('storage',e=>{if(e.key===key)sync()});
 window.addEventListener('pageshow',e=>{if(e.persisted)sync()});
 function route(){
  const m=location.hash.match(/^#mock-errors(?:-([ABC]))?$/);
  if(!m)return;
  v=0;c=-1;mode=5;type='all';unit=m[1]?topic(m[1]):'';
  statusFilter=term=$('search').value='';random=false;reset();
 }
 side();window.addEventListener('hashchange',route);route();
})();
