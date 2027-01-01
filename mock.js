// 考纲内的期末模拟卷。复用原站学习备份和错题编号体系。
(()=>{
 'use strict';
 const root=document.getElementById('mock'),papers=window.mockPapers,abc='ABCDE',storageKey='med-recall.v1';
 const empty=()=>({marked:{},saved:{},mistakes:{},seen:{},stats:{},custom:[],overrides:{},last:{},total:0,correct:0});
 let db,letter='',i=0,timer=0,prior='',notice='',showMap=false,run;
 const html=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 function load(){
  try{
   const raw=JSON.parse(localStorage.getItem(storageKey)||'{}');
   if(!raw||typeof raw!=='object'||Array.isArray(raw)||raw.mistakes!==undefined&&(!raw.mistakes||typeof raw.mistakes!=='object'))throw Error();
   db={...empty(),...raw};db.mockPapers??={};
  }catch{db=db||{...empty(),mockPapers:{}};notice='本机记录无法读取，本次答题仅在当前页面保留。'}
 }
 function save(){
  if(notice)return;
  try{localStorage.setItem(storageKey,JSON.stringify(db))}
  catch{notice='本机存储不可用，本次答题仅在当前页面保留。'}
 }
 const blank=()=>({at:0,picks:{}});
 const stats=k=>{
  const picks=db.mockPapers[k]?.picks||{};
  const answered=papers[k].filter(x=>picks[x.id]!==undefined);
  const right=answered.filter(x=>picks[x.id]===x.a).length;
  return {n:answered.length,right,wrong:answered.length-right,errors:papers[k].filter(x=>db.mistakes[x.id]).length};
 };
 const button=(cmd,text,cl='',attr='')=>'<button type="button" class="'+cl+'" data-do="'+cmd+'" '+attr+'>'+text+'</button>';
 const errorLink=k=>stats(k).errors?'<a href="./#mock-errors-'+k+'">错题本 · '+stats(k).errors+' 题 ›</a>':'';
 const banner=()=>notice?'<div class="warning" role="alert">'+notice+'</div>':'';
 function head(){
  return '<header><div class="wrap flex"><a href="exam.html">‹ 返回考纲</a><strong>模拟卷</strong>'+
    (letter?'<a href="#mock" class="push">全部试卷</a><span class="badge">'+letter+' 卷</span>':'<a href="./#mock-errors" class="push">错题本 ›</a>')+'</div></header>'+banner();
 }
 function home(){
  document.title='模拟卷 · 考纲 · 知脉';
  root.innerHTML=head()+'<div class="wrap"><div class="intro"><h1>期末模拟卷</h1><p class="quiet">每卷 100 道单选题，每题 1 分。选后显示正确答案，随后自动切题。</p></div><div class="papers">'+
   Object.keys(papers).map(k=>{
    const {n,right,errors}=stats(k);
    return '<article class="paper"><div class="flex"><span class="tile">'+k+'</span><h2>模拟卷 '+k+'</h2></div>'+
     '<div><div class="flex quiet"><span>已答 '+n+' / 100</span><span class="push">'+(n===100?'得分 '+right:'答对 '+right)+'</span></div><progress max="100" value="'+n+'" aria-label="'+k+' 卷已答题数"></progress></div>'+
     '<div class="flex quiet">'+(errors?errorLink(k):'暂无待复习错题')+(n?button('restart:'+k,'重新作答','push'):'')+'</div>'+
     '<a class="blue" href="#mock-'+k+'">'+(n===100?'查看成绩':n?'继续答题':'开始答题')+' ›</a></article>';
   }).join('')+'</div><p class="quiet tips">答题进度保存在本机。答错的题目会同步到原站错题本，可按试卷筛选、重练和移出。重新作答不会清空错题本。</p></div>';
 }
 function nav(){
  const {right,wrong,n}=stats(letter);
  return '<article class="map '+(showMap?'show':'')+'"><div class="flex"><h3>答题卡</h3>'+button('hide','关闭','push closemap')+'</div><div class="quiet"><span class="correct">对 '+right+'</span>　<span class="incorrect">错 '+wrong+'</span>　未答 '+(100-n)+'</div><div class="numbers">'+
   papers[letter].map((x,j)=>{
    const a=run.picks[x.id],s=a===undefined?'':a===x.a?'ok':'bad';
    return button('go:'+j,j+1,s,'aria-current="'+(i===j)+'" aria-label="第 '+(j+1)+' 题，'+(!s?'未答':s==='ok'?'正确':'错误')+'"');
   }).join('')+'</div>'+errorLink(letter)+'</article>';
 }
 function question(){
  const {n}=stats(letter),x=papers[letter][i],pick=run.picks[x.id],answered=pick!==undefined,correct=x.a===pick;
  const feedback=answered?'<div class="result '+(correct?'ok':'bad')+'" role="status"><b>'+(correct?'回答正确':'你选了 '+abc[pick]+'，回答错误')+'</b>　正确答案 '+abc[x.a]+' · '+html(x.o[x.a])+
    (timer?'<div class="flex">即将自动切题'+button('stay','停留本题','push')+'</div>':'')+'</div>':'';
  root.innerHTML=head()+'<div class="wrap work"><article class="sheet"><div class="flex"><span class="badge">单选题</span><b>第 '+(i+1)+' / 100 题</b><span class="quiet push">已答 '+n+' 题</span></div>'+
   '<progress max="100" value="'+n+'" aria-label="本卷答题进度"></progress>'+
   '<div class="feedback" aria-live="polite">'+(prior||'<span class="quiet">'+(answered?'已作答，可回看答案':'选择一项，自动进入下一题')+'</span>')+'</div>'+
   '<h2>'+html(x.q)+'</h2>'+x.o.map((o,j)=>{
    const right=answered&&j===x.a,mine=pick===j;
    return button('pick:'+j,'<b>'+abc[j]+'</b><span>'+html(o)+'</span>'+(right||mine?'<small>'+(right?(mine?'选对':'正确'):'错选')+'</small>':''),'option '+(right?'ok':mine?'bad':''),answered?'disabled':'');
   }).join('')+feedback+'</article>'+nav()+'</div>'+
   '<div class="bar"><div class="wrap flex">'+button('prev','上一题','',i===0?'disabled':'')+button('map','答题卡','mapToggle')+
    button('score',n===100?'查看成绩':'答题情况')+button('next',i===99?'查看结果':'下一题','blue')+'</div></div>';
 }
 function summary(){
  clearTimeout(timer);timer=0;showMap=false;prior='';const {n,right,wrong}=stats(letter);
  const first=papers[letter].findIndex(x=>run.picks[x.id]===undefined);
  root.innerHTML=head()+'<div class="wrap"><div class="intro"><h1>'+letter+' 卷 · '+(n===100?'答题结果':'答题情况')+'</h1></div><article class="summary"><div class="flex"><span class="score">'+right+' 分</span><span class="quiet">满分 100 分</span><div class="push">'+errorLink(letter)+'</div></div>'+
   '<p>已答 '+n+' 题　<span class="correct">答对 '+right+'</span>　<span class="incorrect">答错 '+wrong+'</span>　未答 '+(100-n)+'</p>'+
   '<div class="flex tips">'+(first!==-1?button('go:'+first,'继续未答题','blue'):button('go:0','从头回看','blue'))+button('go:'+i,'返回本题')+button('restart:'+letter,'重新作答')+'</div>'+
   '<h3>逐题回看</h3><div class="results">'+papers[letter].map((x,j)=>{
    const a=run.picks[x.id],s=a===undefined?'':x.a===a?'correct':'incorrect';
    return button('go:'+j,'<span>'+(j+1)+'. '+html(x.q)+'</span><span class="'+s+'">'+(!s?'未答':(x.a===a?'✓ 选对 ':'✗ 你选 '+abc[a]+'　正确 ')+abc[x.a])+'</span>','detail');
   }).join('')+'</div></article></div>';
  window.scrollTo(0,0);
 }
 function go(j,note=''){
  clearTimeout(timer);timer=0;showMap=false;prior=note;
  if(j>=100){summary();return}
  if(j<0)return;
  i=run.at=j;save();question();window.scrollTo(0,0);
 }
 function select(j){
  const x=papers[letter][i];if(run.picks[x.id]!==undefined||timer||!x.o[j])return;
  const yes=j===x.a;
  run.picks[x.id]=j;db.seen[x.id]=1;db.total++;
  if(yes)db.correct++;else db.mistakes[x.id]=(db.mistakes[x.id]||0)+1;
  save();prior='';
  const msg='<span class="'+(yes?'correct':'incorrect')+'">第 '+(i+1)+' 题 · '+(yes?'答对了':'选了 '+abc[j]+'，答错了')+'　正确答案 '+abc[x.a]+'</span>';
  timer=setTimeout(()=>{if(stats(letter).n===100)summary();else go(i+1,msg)},1350);
  question();
  root.querySelector('.result')?.scrollIntoView({block:'nearest'});
 }
 function route(){
  clearTimeout(timer);timer=0;showMap=false;prior='';
  const match=location.hash.match(/^#mock(?:-([ABC]))?$/);
  root.hidden=!match;document.body.classList.toggle('testing',!!match);
  if(!match){root.innerHTML='';return}
  if(!papers){root.innerHTML='<div class="wrap"><a href="exam.html">返回考纲</a>试卷未能加载，请刷新页面。</div>';return}
  if(!notice)load();
  letter=match[1]||'';window.scrollTo(0,0);
  if(!letter){home();return}
  document.title='模拟卷 '+letter+' · 考纲 · 知脉';
  run=db.mockPapers[letter]??=blank();
  i=Number.isInteger(run.at)&&run.at>=0&&run.at<100?run.at:0;
  if(stats(letter).n===100)summary();else question();
 }
 root.addEventListener('click',e=>{
  const b=e.target.closest('button[data-do]');if(!b||b.disabled)return;
  const [cmd,arg]=b.dataset.do.split(':');
  switch(cmd){
   case 'pick':select(+arg);break;
   case 'go':go(+arg);break;
   case 'prev':go(i-1);break;
   case 'next':go(i+1);break;
   case 'score':summary();break;
   case 'map':case 'hide':case 'stay':
    clearTimeout(timer);timer=0;showMap=cmd==='map';question();
    if(showMap)root.querySelector('.numbers [aria-current=true]')?.scrollIntoView({block:'nearest'});
    break;
   case 'restart':
    if(!confirm('重新开始 '+arg+' 卷？将清除本卷本次作答，错题本和其他试卷不受影响。'))return;
    db.mockPapers[arg]=blank();save();
    if(letter===arg)route();else location.hash='mock-'+arg;
    break;
  }
 });
 window.addEventListener('hashchange',route);
 window.addEventListener('pageshow',e=>{if(e.persisted&&!root.hidden)route()});
 window.addEventListener('storage',e=>{if(!root.hidden&&e.key===storageKey)route()});
 document.addEventListener('keydown',e=>{
  if(root.hidden||!letter||!root.querySelector('.sheet')||e.altKey||e.metaKey||e.ctrlKey||e.repeat)return;
  if(showMap){if(e.key==='Escape'){showMap=false;question()}return}
  if(e.key==='ArrowLeft'&&i>0)go(i-1);
  else if(e.key==='ArrowRight')go(i+1);
  else if(/^[a-eA-E]$/.test(e.key))select(abc.indexOf(e.key.toUpperCase()));
 });
 route();
})();