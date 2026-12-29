'use strict';
const $=id=>document.getElementById(id),esc=x=>String(x??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const paths={book:'M3 5Q7 3 12 6Q17 3 21 5V20Q17 18 12 21Q7 18 3 20ZM12 6V21',star:'M12 2L15 9L22 10L17 15L18 22L12 18L6 22L7 15L2 10L9 9Z',shuffle:'M3 6H6C12 6 12 18 18 18H21M3 18H6C8 18 9 16 10 14M14 9C15 7 16 6 18 6H21M18 3L21 6L18 9M18 15L21 18L18 21',pen:'M4 16L16 4Q18 2 20 4T20 8L8 20L3 21ZM14 6L18 10M13 21H21',imp:'M4 4H10L13 7H21V20H4ZM9 13H16M12.5 10V16',err:'M4 3H20V21H4ZM9 9L15 15M9 15L15 9M2 7H5M2 17H5',gear:'M3 6H7M11 6H21M3 12H14M18 12H21M3 18H9M13 18H21M7 4H11V8H7ZM14 10H18V14H14ZM9 16H13V20H9Z',search:'M17 10A7 7 0 1 1 3 10A7 7 0 0 1 17 10M15 15L21 21',check:'M21 12A9 9 0 1 1 3 12A9 9 0 0 1 21 12M8 12L11 15L16 9',data:'M12 2L20 5V12Q20 18 12 22Q4 18 4 12V5ZM8 12L11 15L16 9',flip:'M4 9A8 8 0 0 1 19 7L21 10M21 5V10H16M20 15A8 8 0 0 1 5 17L3 14M3 19V14H8',x:'M6 6L18 18M6 18L18 6',list:'M7 5H21M7 12H21M7 19H21M3 5H3.1M3 12H3.1M3 19H3.1',plus:'M5 12H19M12 5V19'};
const ico=k=>k?'<svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>':'';
const btn=(act,title,icon='',cls='',more='')=>'<button type="button" data-act="'+act+'" class="'+cls+'" '+more+'>'+ico(icon)+title+'</button>';
const opt=(v,n,s)=>'<option value="'+esc(v)+'" '+(String(s)===String(v)?'selected':'')+'>'+esc(n)+'</option>';
const vol=['全部学科','生物化学与分子生物学','生理学','免疫系统'],modes=['知识点速记','重难点收藏','随机抽背','原创题','导入题','错题本','题库管理'],short=['速记','收藏','抽背','原创题','导入题','错题本','管理'],icons=['book','star','shuffle','pen','imp','err','gear'];
const key='med-recall.v1',packKey=key+'.materials',letters='ABCDEFGH',fresh=()=>({marked:{},saved:{},mistakes:{},seen:{},stats:{},custom:[],overrides:{},last:{},total:0,correct:0});
let state=fresh(),pack=window.materials,warning=false;
try{Object.assign(state,JSON.parse(localStorage.getItem(key)||'{}'));if(!pack.full)pack=JSON.parse(localStorage.getItem(packKey)||'null')||pack}catch{warning=true}
let mode=0,v=0,c=-1,unit='',term='',type='all',statusFilter='',deck=[],pos=0,flipped=false,pick=-1,random=false,all=[],bank=[],pageSize=8,toastTimer,lastSearch='',pdfs={},turn=0;
let previousPrompt=null;
const selected=new Set();
const keysFor=x=>Array.isArray(x.a)?x.a:[x.a];
const codesFor=items=>Array.from(items).sort((a,b)=>a-b).map(i=>letters[i]).join('');
const answerCode=x=>codesFor(keysFor(x));
const matches=x=>keysFor(x).length===selected.size&&keysFor(x).every(i=>selected.has(i));
const isMulti=x=>Array.isArray(x.a)&&x.a.length>1;
const externalTopics=[[6,"消化和吸收外部题库 · 单选","消化吸收","digest"],[7,"能量代谢与体温外部题库 · 单选","能量体温","energy"],[8,"感觉器官外部题库 · 单选","感觉器官","sense"],[9,"神经系统外部题库 · 单选","神经单选","neuro"],[9,"神经系统外部题库 · 多选","神经多选","neuro-multi"],[10,"内分泌外部题库 · 单选","内分泌","endocrine"]];
function openGroup(k){
 const [chapter,topic]=externalTopics[k];
 v=catalog[chapter].v;c=chapter;mode=4;unit=topic;term=$('search').value=statusFilter='';type='all';random=false;reset();
}
const cardName=x=>x.q||x.t+' · '+(x.slide?'第 '+x.slide+' 页':'讲义 '+(x.page-160));
const str=x=>String(x??'').normalize('NFKC').toLowerCase().replace(/\s/g,'');
const shuf=a=>{for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function msg(s){clearTimeout(toastTimer);$('notice').textContent=s;toastTimer=setTimeout(()=>$('notice').textContent='',3400)}
function save(){try{localStorage.setItem(key,JSON.stringify(state));warning=false;return true}catch{warning=true;msg('浏览器未能保存，请先导出备份。');return false}}
function data(){
 bank=[...original,...pack.imported,...extraBank.map(x=>({...x,kind:'imp'})),...state.custom].map(x=>({...state.overrides[x.id]||x}));
 buildCards();
}
function helix(){
 let a='',b='',r='';for(let i=0;i<72;i++){let u=i*.132, x=i*6,y=85+Math.sin(u)*55,z=170-y,k=4+Math.cos(u)*2;
 a+='<circle cx="'+x+'" cy="'+y+'" r="'+k+'" fill="#a5f6ff"/>';b+='<circle cx="'+x+'" cy="'+z+'" r="'+(8-k)+'" fill="#b9d7ff"/>';
 if(i%3===0)r+='<path d="M'+x+' '+y+'V'+z+'" stroke="#d6faff" stroke-width="1.8" opacity=".64"/>'}
 return '<svg class="helix" viewBox="0 0 430 315" aria-hidden="true"><g opacity=".26" transform="translate(-10 175) rotate(-25)">'+r+a+b+'</g></svg>'
}
const art=helix(),pct=(a,b)=>b?Math.round(a*100/b)+'%':'—',count=(a,o)=>a.reduce((n,x)=>n+Number(!!o[x.id]),0);
function side(){
 $('nav').innerHTML=modes.map((m,i)=>([0,3,6].includes(i)?'<label>'+({0:'学习',3:'练习',6:'工具'})[i]+'</label>':'')+btn('mode:'+i,'<span>'+(innerWidth<=740?short[i]:m)+'</span>'+([1,5].includes(i)?'<b>'+count(all,i===1?state.saved:state.mistakes)+'</b>':''),icons[i],i===mode?'active':'','aria-label="'+m+'"')).join('');
 let n=count(bank,state.marked);
 $('summary').innerHTML=btn('progress','<div class="between">掌握进度 <strong>'+pct(n,bank.length)+'</strong></div><progress value="'+n+'" max="'+bank.length+'"></progress><small>'+n+' / '+bank.length+' 张核心卡</small>');
 $('backup').innerHTML=ico('data')+(warning?'保存失败':'本机数据')
}
function base(){
 let a=mode===1?all.filter(x=>state.saved[x.id]):mode===5?bank.filter(x=>state.mistakes[x.id]):mode===3?bank.filter(x=>x.kind==='orig'):mode===4?bank.filter(x=>x.kind==='imp'):mode===6?bank:all;
 if(mode===2)a=a.filter(x=>x.tag!=='page'&&x.q?.trim());
 if(type!=='all')a=a.filter(x=>(x.tag||'bank')===type);
 if(v)a=a.filter(x=>catalog[x.c].v===v);if(c!==-1)a=a.filter(x=>x.c===c);
 return a
}
function filters(){
 const chapters=catalog.map((x,i)=>!v||x.v===v?opt(i,x.n,c):'').join('');
 const topics=[...new Set(base().map(x=>x.unit||x.t))];
 if(!topics.includes(unit))unit='';
 $('heading').innerHTML='<h1>'+modes[mode]+'</h1>'+btn('progress','学习进度','list','link');
 $('filters').innerHTML='<select id="v" aria-label="学科">'+vol.map((x,i)=>opt(i,x,v)).join('')+'</select><select id="c" aria-label="章节">'+opt(-1,'全部章节',c)+chapters+'</select><select id="unit" aria-label="专栏">'+opt('','全部专栏',unit)+topics.map(x=>opt(x,x,unit)).join('')+'</select>'+
 (mode<=2?'<select aria-label="内容" id="type">'+opt('all',mode===2?'混合抽背':'全部内容',type)+opt('recall','知识问答',type)+(pack.edition===2?opt('point','原句填空',type):'')+opt('bank','选择题卡',type)+(mode===2?'':opt('page',pack.full?'课件逐页':'小节索引',type))+'</select>':'')+
 (mode!==6?'<select aria-label="状态" id="statusFilter">'+opt('','全部状态',statusFilter)+opt('todo','未掌握',statusFilter)+opt('done','已掌握',statusFilter)+'</select>'+btn('random',random?'重新打乱':'随机抽取','shuffle','push '+(random?'on':'')):'')
}

// Keep the original IDs for progress and favorites, even when two formats share a prompt.
function uniquePrompts(items){
 const used=new Set();
 return items.filter(x=>{
  const key=x.c+'|'+str(x.q);
  if(used.has(key))return false;
  used.add(key);return true
 })
}
function promptOptions(x){
 if(!x.o||mode!==2)return '';
 return '<ol class="recallOptions">'+x.o.map((s,i)=>'<li><b>'+letters[i]+'</b><span>'+esc(s)+'</span></li>').join('')+'</ol>'
}
function reset(restore=false){
 finder.stop();
 filters();deck=base().filter(x=>(!unit||(x.unit||x.t)===unit)&&(!statusFilter||!!state.marked[x.id]===(statusFilter==='done')));
 if(mode===2&&type==='all')deck=uniquePrompts(deck);
 if(random){
 const old=mode===2?previousPrompt:null;
 shuf(deck);
 if(old&&deck.length>1&&str(deck[0].q)===old)[deck[0],deck[1]]=[deck[1],deck[0]];
 previousPrompt=null;
 }pos=0;if(restore&&!random)pos=Math.max(0,deck.findIndex(x=>x.id===state.last[mode]));selected.clear();pick=-1;flipped=false;draw()
}
function change(i){mode=i;type='all';unit='';term='';$('search').value='';statusFilter='';random=i===2;reset(true);window.scrollTo(0,0)}
function move(n){if(!deck.length)return;pos=(n+deck.length)%deck.length;flipped=false;selected.clear();pick=-1;state.last[mode]=deck[pos].id;save();draw();if(innerWidth<961&&$('panel').getBoundingClientRect().top<0)$('panel').scrollIntoView()}
function info(x){return '<span class="tag">'+esc(catalog[x.c].n)+'</span><small>'+esc(x.tag==='point'?x.t:x.unit||x.t)+'</small>'}
function draw(flip=false){
 side();let x=deck[pos];const p=$('panel');if(mode===6)return manage();
 if(!x){p.innerHTML=quickNav()+'<div class="empty box"><h2>'+(['没有匹配的内容','暂时没有收藏','没有可抽背的内容','没有匹配的原创题','当前范围没有导入题','当前范围没有错题'][mode])+'</h2><p>'+(['可切换章节或导入本机课件包。','点击卡片或题目右上角的星标，集中复习重难点。','试试其他专栏，或清除筛选。','清除筛选后可以跨章节练习。','可在题库管理中新增或批量导入题目。','答错的题会自动收录，重做后可手动移出。'][mode])+'</p>'+(mode===4&&!pack.full?btn('loadpack','载入本机课件包')+' ':'')+btn('clear','清除筛选')+' '+btn('mode:'+(mode===4?6:mode===5?3:0),mode===4?'管理题库':mode===5?'练习原创题':'去速记','','primary')+'</div>';return}
 let quiz=mode>=3||mode===1&&x.o,correct=pick>=0&&matches(x);
 let star=btn('save','','star','star '+(state.saved[x.id]?'saved':''),'aria-label="'+(state.saved[x.id]?'取消收藏':'收藏难点')+'" aria-pressed="'+!!state.saved[x.id]+'"');
 let top='<div class="cardbar"><div class="row">'+info(x)+'</div>'+star+'</div>';
 let html='';
 if(quiz){
 const multi=isMulti(x),done=pick>=0;
 html=top+'<h2 class="question">'+esc(x.q)+'</h2>';
 if(multi&&!done)html+='<small>多选题 · 选完后提交，少选或多选均算错</small>';
 html+=x.o.map((o,i)=>{
   const chosen=selected.has(i),key=keysFor(x).includes(i);
   const color=done?(key?'right':chosen?'wrong':''):(chosen?'chosen':'');
   const tag=done&&multi?(chosen?(key?'已选对':'错选'):key?'漏选':''):'';
   return btn('choose:'+i,'<i>'+letters[i]+'</i><span>'+esc(o)+'</span>'+(tag?'<small>'+tag+'</small>':''),'','choice '+color,done?'disabled':multi?'aria-pressed="'+chosen+'"':'')
 }).join('');
 if(multi&&!done)html+='<div class="between submitRow"><span aria-live="polite">'+(selected.size?'已选 '+codesFor(selected):'尚未选择')+'</span>'+btn('submit','提交答案','check','primary',selected.size?'':'disabled')+'</div>';
 if(pick>=0)html+='<div role="status" class="expl '+(correct?'right':'wrong')+'"><strong>'+(correct?'回答正确':'回答错误，已加入错题本')+(multi?' · 你选了 '+codesFor(selected):'')+' · 正确答案 '+answerCode(x)+'</strong><p>'+esc(x.e)+'</p></div>';
 html+='<div class="tools">'+(mode===5?btn('resolve','移出错题本','check','link')+'<span class="tag">累计错 '+Number(state.mistakes[x.id])+' 次</span>':'')+(pick>=0?btn('retry','再做一次','flip','link'):'')+btn('edit:'+x.id,'编辑','pen','link')+'</div>'
 }else if(!flipped){
 html=art+top+'<div class="front"><small>'+esc(labelFor(x)+(x.tag?' · '+pageLabel(x):''))+'</small><h2>'+esc(x.q||x.t)+'</h2>'+promptOptions(x)+'</div><div class="between">'+btn('flip',x.tag==='page'?'查看本页内容':'查看答案','flip','flip')+'<small>'+(pos+1)+' / '+deck.length+'</small></div>'
 }else{
 html=top+'<div class="back"><strong>'+esc(x.q||x.t)+'</strong>'+(x.o?'<h2>'+(mode===2?answerCode(x)+' · ':'')+keysFor(x).map(i=>(isMulti(x)?letters[i]+'．':'')+esc(x.o[i])).join('<br>')+'</h2><p>'+esc(x.e)+'</p>':answer(x))+'</div><div class="tools">'+btn('flip','返回正面','flip')+(x.o?btn('practice','做这道题','pen','link'):(x.tag==='page'?'':btn((mode===2?'peek:':'checkpage:')+x.srcId,'看对应页','book','link'))+btn('related','本章练习','pen','link'))+'</div>'
 }
 let n=count(deck,state.marked);
 let stats='<div class="stats"><span>已掌握 <b>'+n+'</b> / '+deck.length+'</span><progress value="'+n+'" max="'+deck.length+'"></progress><span>'+pct(n,deck.length)+'</span></div>';
 let page=pic(x)?btn('scan','查看原图 · '+pageLabel(pageMap.get(x.srcId)),'book','link'):Number(x.pdfPage||x.page)?btn('pdf','卷'+['','一','二','三'][catalog[x.c].v]+' · PDF 第 '+Number(x.pdfPage||x.page)+' 页','book','link'):'';
 let left='<div class="card '+(!quiz&&!flipped?'hero '+(mode===2&&x.o?'withOptions ':''):'')+(flip?'effect':'')+'" '+(!quiz?'data-act="flip"':'')+'>'+html+'</div><div class="actions">'+btn('prev',quiz?'上一题':'上一张')+btn('master',state.marked[x.id]?'已掌握':'标记掌握','check','master '+(state.marked[x.id]?'done':''))+btn('next',quiz?'下一题':'下一张','','primary')+'</div>'+stats+'<div class="between caption">'+page+'<small>'+(!x.o?labelFor(x):x.kind==='orig'?'原创题':x.id.startsWith('ext-')?'外部题库':x.id.startsWith('i')?'课件题 · 解析为编写版':'自定义题目')+'</small></div>';
 let start=Math.max(0,Math.min(deck.length-pageSize,pos-2));
 let list='<div class="list"><div class="between"><h3>'+(term?'搜索结果':random?'本轮抽查':'学习目录')+'</h3><small>'+(pos+1)+' / '+deck.length+'</small></div><div class="items">'+deck.slice(start,start+pageSize).map((j,k)=>btn('go:'+(start+k),'<small>'+String(start+k+1).padStart(2,'0')+'</small><span>'+esc(cardName(j))+'</span>'+(state.marked[j.id]?ico('check'):''),'','line '+(j.id===x.id?'here':''),'title="'+esc(cardName(j))+'"')).join('')+'</div><div class="pager">'+btn('jumpback','上组')+'<input aria-label="跳转序号" type="number" id="jump" min="1" max="'+deck.length+'" value="'+(pos+1)+'">'+btn('jumpnext','下组')+'</div></div>';
 p.innerHTML=quickNav()+'<div class="board"><div>'+left+'</div>'+list+'</div>'+(!pack.full&&mode===0?'<div class="tools">'+btn('loadpack','载入本机课件包','book','link')+'<small>逐页索引已就绪，载入后可查看课件摘录与课后题。</small></div>':'')
}
function modal(title,body){
 let m=$('modal');m.innerHTML='<div class="between"><h2>'+esc(title)+'</h2>'+btn('close','','x','','aria-label="关闭"')+'</div>'+body+'<p role="alert" id="error" class="danger"></p>';if(!m.open)m.showModal();m.scrollTop=0
}
function progress(){
 let body='<p>累计作答 <b>'+state.total+'</b> 次，正确 <b>'+state.correct+'</b> 次，正确率 <b>'+pct(state.correct,state.total)+'</b></p><p>已翻看或作答 '+count(all,state.seen)+' 项，已掌握 '+count(all,state.marked)+' 项，收藏 '+count(all,state.saved)+' 项，待复习错题 '+count(bank,state.mistakes)+' 道。</p>';
 for(let k of [1,2,3]){
 let a=all.filter(x=>catalog[x.c].v===k);body+='<h3>'+vol[k]+'</h3>'+catalog.map((ch,i)=>{if(ch.v!==k)return '';let b=a.filter(x=>x.c===i);return btn('chapter:'+i,'<span>'+esc(ch.n)+'</span><small>'+count(b,state.marked)+' / '+b.length+'</small>','','line')}).join('')}
 modal('学习进度',body+'<p class="sub">各章合计问答、填空、逐页内容与选择题。点击章节继续学习。</p>')
}
function storage(){
 modal('本机数据','<p>记录保存在当前设备的此浏览器中。换网址、换浏览器或清除站点数据后，请用备份恢复。</p><div class="tools">'+btn('export','导出学习备份','data','primary')+btn('restore','恢复备份')+'</div><h3>课件资料</h3><p class="sub">'+(pack.full?'已载入 1,361 张课件文字索引、23 页讲义和 40 道课件选择题。':'已内置 1,361 张课件的主题与页码索引。载入配套 JSON 包后可查看逐页摘录、23 页讲义和 40 道课件题。')+'</p>'+btn('loadpack','载入本机课件包','book')+'<h3>关联 PDF 原图</h3><p class="sub">按卷选择本机 PDF，点击卡片下方的页码即可查看。PDF 只在当前标签页有效，不会上传。</p>'+[1,2,3].map(k=>btn('attach:'+k,'<span>'+vol[k]+'</span><small>'+(pdfs[k]?'已关联 · 更换':'选择 PDF')+'</small>','','line')).join('')+'<p class="sub">学习备份包含自编题和本机修改。原始课件包、PDF 需单独保留。</p>')
}
function manage(){
 let start=pos,end=Math.min(pos+12,deck.length);
 $('panel').innerHTML='<div class="box"><h2>维护题库</h2><p class="caption">新增题会进入「导入题」。修改仅在本机生效，可随时导出交给他人整理。</p><div class="tools">'+btn('new','新增题目','plus','primary')+btn('import','导入 JSON','imp')+btn('template','下载模板')+btn('exportbank','导出当前筛选')+btn('storage','课件与备份','data')+btn('report','维护报告','book')+'</div><small>单选和多选均支持 2 至 8 个选项，答案填写字母（如 A 或 ACD）并附解析或出处。相同题干自动跳过。</small></div><div class="box manage"><div class="between"><h3>全部匹配 · '+deck.length+' 题</h3><small>选择题目即可修改</small></div>'+deck.slice(start,end).map(x=>btn('edit:'+x.id,'<small>'+esc(catalog[x.c].n)+'</small><span>'+esc(x.q)+'</span>'+ico('pen'),'','line')).join('')+'<div class="pager">'+btn('mPrev','上一页','','',start===0?'disabled':'')+'<small>'+Math.ceil((pos+1)/12)+' / '+Math.max(1,Math.ceil(deck.length/12))+'</small>'+btn('mNext','下一页','','',end===deck.length?'disabled':'')+'</div></div>'
}
function editor(id){
 let x=bank.find(y=>y.id===id)||{c:c<0?Math.max(0,catalog.findIndex(z=>z.v===v)):c,t:unit,q:'',o:['','','',''],a:0,e:''};
 modal(id?'编辑题目':'新增题目','<form id="editForm"><label>所属章节<select id="ec">'+catalog.map((y,j)=>opt(j,y.n,x.c)).join('')+'</select></label><label>专栏名称<input required id="et" maxlength="100" value="'+esc(x.t)+'"></label><label>题干<textarea required id="eq">'+esc(x.q)+'</textarea></label><label>选项，按 A、B、C 的顺序每行一个<textarea required rows="5" id="eo">'+esc(x.o.join('\n'))+'</textarea></label><label>正确答案（单选 A，多选 ACD）<input required id="ea" maxlength="16" value="'+answerCode(x)+'"></label><label>解析<textarea required id="ee">'+esc(x.e)+'</textarea></label><div class="tools"><button class="primary">保存题目</button>'+(id?.startsWith('u-')?btn('remove:'+id,'删除此题','','danger'):state.overrides[id]?btn('undo:'+id,'恢复原题'):'')+'</div></form>');
 $('editForm').onsubmit=ev=>{ev.preventDefault();try{
 let y=validate({c:+$('ec').value,t:$('et').value,q:$('eq').value,o:$('eo').value.split(/\r?\n/).filter(z=>z.trim()),answer:$('ea').value,e:$('ee').value});
 if(bank.some(z=>z.id!==id&&str(z.q)===str(y.q)))throw Error('已有相同题干');
 let target={...y,id:id||uid(),kind:x.kind||'imp',page:x.page};
 if(!id)state.custom.push(target);else if(id.startsWith('u-'))state.custom[state.custom.findIndex(z=>z.id===id)]=target;else state.overrides[id]=target;
 $('modal').close();data();if(!id){v=0;c=-1;change(4)}else reset();
 let idx=deck.findIndex(z=>z.id===target.id);if(idx>=0&&mode!==6)move(idx);if(save())msg('题目已保存在本机')
 }catch(err){$('error').textContent=err.message}}
}
function uid(){return 'u-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)}
function validate(x){
 let t=String(x.t??x.topic??'').trim(),q=String(x.q??x.question??'').trim(),e=String(x.e??x.explanation??'').trim(),ch=x.c??catalog.findIndex(z=>z.n===x.chapter),o=x.o||x.options,a=x.a??Array.from(String(x.answer??'').toUpperCase().replace(/[\s、,，]/g,''),z=>letters.indexOf(z));
 if(!Number.isInteger(ch)||!catalog[ch]||!t||!q||!e)throw Error('请核对章节、专栏、题干及解析');
 if(!Array.isArray(o)||o.length<2||o.length>8||o.some(z=>typeof z!=='string'||!z.trim())||new Set(o.map(str)).size!==o.length)throw Error('需提供 2 至 8 个不重复的选项');
 const ids=Array.isArray(a)?a:[a];
 if(!ids.length||new Set(ids).size!==ids.length||ids.some(i=>!Number.isInteger(i)||i<0||i>=o.length))throw Error('正确答案须对应已有选项，且不能重复');
 a=ids.length===1?ids[0]:ids.slice().sort((i,j)=>i-j);
 return {c:ch,t,q,e,a,o:o.map(z=>z.trim())}
}
function download(name,obj){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(obj,null,2)],{type:'application/json'}));a.download=name+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2500)}
function convert(x){return {chapter:catalog[x.c].n,topic:x.t,question:x.q,options:x.o,answer:answerCode(x),explanation:x.e}}
function file(action,k){
 let el=document.createElement('input');el.type='file';el.accept=action==='attach'?'.pdf':'.json';el.onchange=async()=>{
 let f=el.files[0];if(!f)return;try{
 if(action==='attach'){if((await f.slice(0,5).text())!=='%PDF-')throw Error('请选择 PDF 文件');if(pdfs[k])URL.revokeObjectURL(pdfs[k]);pdfs[k]=URL.createObjectURL(f);storage();return}
 if(f.size>15000000)throw Error('请将文件拆分到 15 MB 以下');let o=JSON.parse((await f.text()).replace(/^\uFEFF/,''));
 if(action==='import'){
 if(!Array.isArray(o)||!o.length)throw Error('需要 JSON 数组，可先下载模板');
 let seen=new Set(bank.map(z=>str(z.q))),arr=[];o.forEach((r,i)=>{try{let x=validate(r);if(!seen.has(str(x.q))){seen.add(str(x.q));arr.push({...x,id:uid(),kind:'imp'})}}catch(e){throw Error('第 '+(i+1)+' 题 · '+e.message)}});
 let next={...state,custom:state.custom.concat(arr)};localStorage.setItem(key,JSON.stringify(next));state=next;data();v=0;c=-1;change(4);if(arr.length)move(deck.length-arr.length);msg('已导入 '+arr.length+' 题，跳过重复 '+(o.length-arr.length)+' 题');return
 }
 if(action==='loadpack'){
 if(!o.full||o.pages?.length!==1384||o.imported?.length!==40||!o.pages.every(x=>/^(s\d+-\d+|hand\d+)$/.test(x.id)&&Number.isInteger(x.c)&&catalog[x.c]&&Number.isInteger(x.page)&&typeof x.t==='string'&&typeof x.e==='string'))throw Error('请选择配套的课件资料包 JSON');
 let checked={full:true,edition:o.edition===2?2:1,pages:o.pages.map(({id,c,t,unit,page,slide,e,hint,raw,points,read})=>({id,c,t,unit:String(unit),page,slide:parseInt(slide)||0,e,hint:String(hint||''),raw:String(raw||''),read:Number(read)||0,points:Array.isArray(points)?points.map(pair=>{if(!Array.isArray(pair)||pair.length!==2||!pair.every(t=>typeof t==='string')||!pair[0].includes('【　　】'))throw Error('填空数据不完整');return pair}):[]})),imported:o.imported.map(x=>{if(!/^i\d+-\d+$/.test(x.id))throw Error('题目编号不匹配');return {...validate(x),kind:'imp',id:x.id,page:Number(x.page)}})};
 const ids=new Set(checked.pages.map(x=>x.id));if(ids.size!==1384||!window.materials.pages.every(x=>ids.has(x.id))||checked.pages.some(x=>x.slide&&x.id!=='s'+x.c+'-'+x.slide)||new Set(checked.imported.map(x=>x.id)).size!==40)throw Error('资料包的页码或题号不匹配');
 if(window.materials.full){throw Error('离线完整版已内置课程和原图，无需重复载入。')}
 localStorage.setItem(packKey,JSON.stringify(checked));pack=checked;data();$('modal').close();v=0;c=-1;change(0);type='page';reset();msg('课件包已在本机载入');return
 }
 if(o.format!==key||!o.state)throw Error('请选择知脉学习备份');let s=o.state;
 for(let z of ['saved','seen','marked','mistakes','overrides','last','stats'])if(!s[z]||typeof s[z]!=='object'||Array.isArray(s[z]))throw Error('备份记录格式无效');
 if(![s.total,s.correct,...Object.values(s.mistakes)].every(z=>Number.isSafeInteger(z)&&z>=0))throw Error('作答计数无效');
 s.custom=s.custom.map(x=>{if(!/^u-[a-z0-9-]+$/.test(x.id))throw Error('自编题编号无效');return {...validate(x),id:x.id,kind:'imp'}});
 for(let [id,x] of Object.entries(s.overrides)){if(!/^(o[a-f0-9]+|i\d+-\d+|ext-[a-z0-9-]+)$/.test(id))throw Error('编辑记录无效');s.overrides[id]={...validate(x),id,kind:id.startsWith('o')?'orig':'imp',page:Number(x.page)||0}}
 if(!confirm('恢复将覆盖本机现有学习记录和自编题。确定继续？'))return;
 localStorage.setItem(key,JSON.stringify(s));state=s;data();$('modal').close();v=0;c=-1;change(0);msg('已恢复学习备份')
 }catch(e){let err='操作失败 · '+e.message;if($('modal').open)$('error').textContent=err;else modal('文件未导入','<p>'+esc(err)+'</p>')}
 };el.click()
}
function act(action){
 let [a,k]=action.split(':'),x=deck[pos];
 switch(a){
 case 'view':type=k;reset();break;
 case 'coverage':coverage();break;
 case 'scan':openScan(k?pageMap.get(k):x);break;
 case 'smaller':case 'bigger':case 'fit':{
 const img=$('scanimg');if(!img)break;
 const z=a==='fit'?100:Math.min(500,Math.max(50,(parseInt(img.style.width)||100)+(a==='bigger'?25:-25)));
 img.style.width=z+'%';$('scale').textContent=z+'%';break}
 case 'checkpage':{
 const p=pageMap.get(k);if(!p)break;
 if(mode===2){modal(p.t+' · '+pageLabel(p),'<div class="back previewPage">'+answer(p)+'</div><div class="tools">'+btn('coverage','返回章节核对')+btn('close','继续抽背','','primary')+'</div>');break}
 $('modal').close();v=catalog[p.c].v;c=p.c;mode=0;statusFilter=unit=term=$('search').value='';random=false;type='page';reset();move(deck.findIndex(z=>z.id===p.id));flipped=true;draw();break}
 case 'close':$('modal').close();break;
 case 'mode':finder.restore();finder.stop();if(+k===4){v=0;c=-1}change(+k);break;
 case 'group':openGroup(+k);break;
 case 'clear':v=0;c=-1;change(mode);break;
 case 'chapter':$('modal').close();c=+k;v=catalog[c].v;change(0);break;
 case 'random':
 if(mode===0&&type==='all')mode=2;
 previousPrompt=mode===2&&x?.q?str(x.q):null;
 random=true;reset();break;
 case 'peek':{
 const p=pageMap.get(k);if(!p)break;
 modal(p.t+' · '+pageLabel(p),'<div class="back previewPage">'+answer(p)+'</div><div class="tools">'+btn('close','返回抽背','','primary')+'</div>');break}
 case 'go':move(+k);break;
 case 'next':move(pos+1);break;
 case 'prev':move(pos-1);break;
 case 'jumpback':move(Math.max(0,pos-pageSize));break;
 case 'jumpnext':move(Math.min(deck.length-1,pos+pageSize));break;
 case 'flip':if(!x||mode>=3||(mode===1&&x.o))return;flipped=!flipped;state.seen[x.id]=1;state.last[mode]=x.id;save();draw(true);break;
 case 'save':case 'master':{
 let map=a==='save'?state.saved:state.marked;if(map[x.id])delete map[x.id];else map[x.id]=1;
 if(a==='master')state.seen[x.id]=1;save();if((mode===1&&a==='save')||(statusFilter&&a==='master')){deck.splice(pos,1);pos=Math.min(pos,Math.max(0,deck.length-1));flipped=false;selected.clear();pick=-1}draw();break}
 case 'choose':case 'submit':{
  if(!x?.o||pick>=0)return;
  if(a==='choose'){
   const i=Number(k);if(!Number.isInteger(i)||!x.o[i])return;
   if(selected.has(i))selected.delete(i);else selected.add(i);
   if(isMulti(x)){draw();$('panel').querySelector('[data-act="choose:'+i+'"]')?.focus({preventScroll:true});return}
  }else if(!isMulti(x)||!selected.size)return;
  pick=selected.values().next().value;state.total++;state.seen[x.id]=1;state.last[mode]=x.id;if(matches(x))state.correct++;else state.mistakes[x.id]=(state.mistakes[x.id]||0)+1;save();draw();$('panel').querySelector('.expl')?.scrollIntoView({block:'nearest'});break;}
 case 'resolve':delete state.mistakes[x.id];save();deck.splice(pos,1);move(deck.length?pos%deck.length:0);draw();break;
 case 'retry':selected.clear();pick=-1;draw();break;
 case 'practice':v=0;c=x.c;change(x.kind==='orig'?3:4);move(deck.findIndex(z=>z.id===x.id));break;
 case 'related':{c=x.c;v=catalog[c].v;let u=x.unit;change(3);let candidates=deck.filter(z=>z.t===u||z.t.replace(/（自学）/g,'')===u.replace(/（自学）/g,''));if(candidates.length){unit=candidates[0].t;reset()}else{let nearest=deck.slice().sort((a,b)=>Math.abs(a.page-x.read)-Math.abs(b.page-x.read))[0];if(nearest)move(deck.indexOf(nearest));msg('已切换到本章原创题')}break}
 case 'report':modal('维护报告',window.report.split('\n').map(z=>z.startsWith('#')?'<h3>'+esc(z.replace(/^#+ /,''))+'</h3>':'<p style="overflow-wrap:anywhere">'+esc(z)+'</p>').join(''));break;
 case 'progress':progress();break;
 case 'storage':storage();break;
 case 'pdf':{let volume=catalog[x.c].v;if(pdfs[volume])window.open(pdfs[volume]+'#page='+Number(x.pdfPage||x.page),'_blank','noopener');else storage();break}
 case 'new':editor();break;
 case 'edit':editor(k);break;
 case 'remove':if(!confirm('从本机删除此自编题？'))break;state.custom=state.custom.filter(z=>z.id!==k);for(let m of ['marked','saved','seen','mistakes'])delete state[m][k];save();$('modal').close();data();reset();break;
 case 'undo':delete state.overrides[k];save();$('modal').close();data();reset();break;
 case 'exportbank':download('知脉题库',deck.map(convert));break;
 case 'template':download('题库模板',[{chapter:'糖代谢',topic:'糖的摄取与利用',question:'蔗糖水解后得到哪两种单糖？',options:['葡萄糖与果糖','葡萄糖与半乳糖','两分子葡萄糖','两分子果糖'],answer:'A',explanation:'蔗糖由葡萄糖和果糖构成。乳糖由葡萄糖和半乳糖构成。'}]);break;
 case 'export':download('知脉学习备份-'+new Date().toISOString().slice(0,10),{format:key,state});break;
 case 'import':case 'attach':case 'restore':case 'loadpack':file(a,k);break;
 case 'mPrev':pos=Math.max(0,pos-12);draw();break;
 case 'mNext':pos+=12;draw();break
 }}
document.addEventListener('click',e=>{let b=e.target.closest('[data-act]');if(b&&!b.disabled&&!(b.classList.contains('card')&&getSelection()?.toString()))act(b.dataset.act)});
$('filters').onchange=e=>{let z=e.target.value;switch(e.target.id){
case 'v':v=+z;c=-1;unit='';break;case 'c':c=+z;unit='';break;case 'unit':unit=z;break;case 'type':type=z;break;case 'statusFilter':statusFilter=z;break}reset()};
$('panel').onchange=e=>{if(e.target.id==='jump')move(Math.min(deck.length,Math.max(1,Math.floor(+e.target.value)||1))-1)};
// Full-site search. Keep the live study deck untouched until the user opens a hit.
const finder=(()=>{
 const field=$('search'),box=$('found'),study=$('workspace'),bar=$('findBar');
 const kinds={all:'全部',recall:'问答',point:'填空',orig:'原创题',imp:'导入题',page:'课件索引'};
 const kind=x=>x.tag||x.kind, size=12;
 const index=new WeakMap(), aliases={alpha:'α',beta:'β',gamma:'γ',delta:'δ',theta:'θ',omega:'ω'};
 const fold=t=>String(t??'').normalize('NFKC').toLowerCase()
   .replace(/alpha|beta|gamma|delta|theta|omega/g,k=>aliases[k])
   .replace(/[\s\p{P}\u200b−]+/gu,'');
 const words=t=>[...new Set(t.trim().split(/\s+/).map(fold).filter(Boolean))];
 let origin=null,query='',tokens=[],scope='all',tab='all',limit=size,hits=[],shown=[],composing=false,scroll=0;
 function fields(x){
  if(index.has(x))return index.get(x);
  const page=x.pdfPage||x.page,chapter=catalog[x.c];
  const a=[x.q||x.t,x.t,...(x.o||[]),x.e,x.raw,x.hint,x.unit,chapter.n,vol[chapter.v],
    page?'PDF第'+page+'页':'',x.slide?'第'+x.slide+'张':'',x.q?.match(/^(?:单选|多选)\s*(\d+)/)?.[1]?.replace(/\d+/,'第$&题')];
  const values=[...new Set(a.filter(Boolean))].map(s=>({s,key:fold(s)}));
  const out={values,full:values.map(v=>v.key).join('\n')};
  index.set(x,out);return out
 }
 function ranked(pool){
  if(!tokens.length)return [];
  const match=[],phrase=tokens.join('');
  for(const x of pool){
   const {values,full}=fields(x);
   if(!tokens.every(t=>full.includes(t)))continue;
   const title=values[0].key;
   const rank=(title===phrase?0:title.includes(phrase)?1:tokens.every(t=>title.includes(t))?2:
     title.includes(tokens[0])?3:values.some(f=>f.key.includes(phrase))?4:5)+(x.tag==='page'?7:0);
   match.push({x,rank})
  }
  return match.sort((a,b)=>a.rank-b.rank).map(r=>r.x)
 }
 // Map normalized offsets back to the source so that highlights preserve formulas.
 function excerpt(s,cap){
  const raw=String(s),map=[],ends=[];
  let flat='';
  for(let i=0;i<raw.length;){
   const ch=String.fromCodePoint(raw.codePointAt(i)),key=fold(ch);
   for(let j=0;j<key.length;j++){map.push(i);ends.push(i+ch.length)}
   flat+=key;i+=ch.length;
  }
  const spans=[];
  for(const word of tokens){
   let at=flat.indexOf(word);
   while(at>=0&&spans.length<80){spans.push([map[at],ends[at+word.length-1]]);at=flat.indexOf(word,at+word.length)}
  }
  spans.sort((a,b)=>a[0]-b[0]);
  let start=cap?Math.max(0,(spans[0]?.[0]||0)-24):0,end=cap?Math.min(raw.length,start+cap):raw.length;
  let html=start?'…':'',i=start;
  for(const [a,b] of spans){
   if(a>=end||b<=i)continue;
   html+=esc(raw.slice(i,a))+'<mark>'+esc(raw.slice(Math.max(a,i),Math.min(b,end)))+'</mark>';
   i=Math.min(b,end)
  }
  return html+esc(raw.slice(i,end))+(end<raw.length?'…':'')
 }
 function row(x,i){
  const title=cardName(x),extra=tokens.filter(w=>!fold(title).includes(w));
  const ctx=extra.length?fields(x).values.find(f=>extra.some(w=>f.key.includes(w)))?.s:null;
  const meta=kinds[kind(x)]+' · '+catalog[x.c].n;
  return '<button class="hit" type="button" data-find="open" data-i="'+i+'"><small>'+esc(meta)+'</small><strong>'+excerpt(title,140)+'</strong>'+
   (ctx&&ctx!==catalog[x.c].n?'<span>'+excerpt(ctx,104)+'</span>':'')+'</button>'
 }
 const control=(a,l,on=false,k='')=>'<button type="button" data-find="'+a+'" data-k="'+k+'"'+(on?' class="sel"':'')+'>'+l+'</button>';
 function render(){
  const pool=scope==='all'?all:origin.deck;
  hits=ranked(pool);
  const counts={all:hits.length};for(const x of hits)counts[kind(x)]=(counts[kind(x)]||0)+1;
  shown=tab==='all'?hits:hits.filter(x=>kind(x)===tab);
  const switcher=Object.entries(kinds).filter(([k])=>counts[k]||k===tab).map(([k,l])=>control('tab',l+' <b>'+(counts[k]||0)+'</b>',k===tab,k)).join('');
  const loc=origin.c>=0?catalog[origin.c].n:origin.v?vol[origin.v]:'';
  box.innerHTML='<div class="between"><h2>搜索结果</h2>'+control('close','退出搜索')+'</div>'+
   '<div class="types">'+control('scope','全站',scope==='all','all')+control('scope','当前范围',scope==='local','local')+'</div>'+
   (scope==='local'?'<p class="findHelp">'+esc([modes[origin.mode],loc,origin.unit].filter(Boolean).join(' · '))+'</p>':'')+
   (hits.length?'<div class="types">'+switcher+'</div>':'')+
   '<div class="between"><small role="status">找到 '+shown.length+' 条结果</small>'+(scope==='local'&&shown.length?control('use',origin.mode===6?'筛选管理列表':'按结果复习'):'')+'</div>'+
   (shown.length?'<div class="hits">'+shown.slice(0,limit).map(row).join('')+'</div>'+
    (shown.length>limit?control('more','显示更多（还有 '+(shown.length-limit)+' 条）'):''):
    '<div class="box findEmpty"><h3>没有匹配的内容</h3><p>试试缩短关键词，或用空格隔开多个词。</p>'+
    (scope==='local'?control('scope','在全站搜索',false,'all'):control('clear','重新输入'))+'</div>');
 }
 function remember(){
  origin={mode,v,c,unit,type,statusFilter,random,deck,pos,flipped,pick,selected:[...selected],y:window.scrollY};
  scope='all';tab='all';limit=size
 }
 function list(back=false){
  if(!origin)remember();
  if(!back){tab='all';limit=size}
  query=field.value.trim();tokens=words(query);
  bar.hidden=true;study.hidden=true;box.hidden=false;
  render();window.scrollTo(0,back?scroll:0)
 }
 function restore(){
  if(!origin)return;
  ({mode,v,c,unit,type,statusFilter,random,deck,pos,flipped,pick}=origin);
  selected.clear();origin.selected.forEach(i=>selected.add(i));
 }
 function stop(resume=false){
  if(!origin)return;
  const y=origin.y;
  if(resume)restore();
  origin=null;field.value=term=query='';tokens=[];hits=[];shown=[];
  bar.hidden=box.hidden=true;study.hidden=false;box.replaceChildren();
  if(resume){
   const old=deck[pos];
   if(mode===1||mode===5||statusFilter){
    const active=new Set(base().filter(x=>(!unit||(x.unit||x.t)===unit)&&(!statusFilter||!!state.marked[x.id]===(statusFilter==='done'))));
    deck=deck.filter(x=>active.has(x));
    if(!active.has(old)){selected.clear();pick=-1;flipped=false}
    pos=Math.max(0,deck.includes(old)?deck.indexOf(old):Math.min(pos,deck.length-1));
   }
   filters();draw();window.scrollTo(0,y)
  }
 }
 function open(i,use=false){
  const target=shown[i];if(!target)return;
  scroll=window.scrollY;restore();
  if(use){
   deck=shown.slice();
   if(mode===2&&type==='all')deck=uniquePrompts(deck);
  }else{
   const k=kind(target);
   mode=k==='imp'?4:k==='orig'?3:0;type='all';v=0;c=-1;unit=statusFilter='';
   deck=shown.filter(x=>kind(x)===k)
  }
  random=false;term=query;pos=deck.indexOf(target);flipped=false;pick=-1;selected.clear();
  box.hidden=true;study.hidden=bar.hidden=false;
  bar.innerHTML=control('back','‹ 返回搜索结果')+control('close','退出搜索');
  filters();draw();window.scrollTo(0,0)
 }
 function input(){
  if(composing)return;
  if(!field.value.trim()){stop(true);return}
  if(!box.hidden&&field.value.trim()===query)return;
  list()
 }
 field.addEventListener('compositionstart',()=>{composing=true});
 field.addEventListener('compositionend',()=>{composing=false;input()});
 field.oninput=e=>{if(!e.isComposing)input()};
 field.form.onsubmit=e=>{
  e.preventDefault();if(composing)return;
  if(!field.value.trim()){field.focus();msg('输入关键词，多个词用空格隔开');return}
  if(!origin||bar.hidden===false||field.value.trim()!==query)list();
  field.blur();window.scrollTo(0,0)
 };
 document.addEventListener('keydown',e=>{
  if(!origin||$('modal').open||e.isComposing||composing)return;
  if(e.key==='Escape'){e.preventDefault();if(!bar.hidden)list(true);else stop(true);return}
  if(e.target===field&&e.key==='ArrowDown'){e.preventDefault();box.querySelector('.hit')?.focus()}
 });
 function command(e){
  const b=e.target.closest('[data-find]');if(!b)return;
  const {find,k,i}=b.dataset;
  if(find==='open'||find==='use'){open(Number(i||0),find==='use');return}
  if(find==='close'||find==='clear'){stop(true);if(find==='clear')field.focus();return}
  if(find==='back'){list(true);return}
  if(find==='more'){
   const first=limit;limit+=size;
   box.querySelector('.hits').insertAdjacentHTML('beforeend',shown.slice(first,limit).map((x,j)=>row(x,first+j)).join(''));
   if(limit>=shown.length)b.remove();else b.textContent='显示更多（还有 '+(shown.length-limit)+' 条）';
   box.querySelector('[data-i="'+first+'"]')?.focus({preventScroll:true});return
  }
  if(find==='scope'){scope=k;tab='all'}else if(find==='tab')tab=k;
  limit=size;render()
 }
 bar.onclick=box.onclick=command;
 return {stop,restore,active:()=>!!origin,listing:()=>!box.hidden}
})();
document.addEventListener('keydown',e=>{
 if($('modal').open||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.ctrlKey||e.altKey||e.metaKey)return;
 if(e.key==='/'){e.preventDefault();$('search').focus();return}
 if(finder.listing()||!deck.length||mode===6||e.target.closest('#findBar,header'))return;
 if(e.key==='ArrowRight')act('next');if(e.key==='ArrowLeft')act('prev');
 if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();act('flip')}
 if(/^[1-8]$/.test(e.key)&&(mode>=3||mode===1&&deck[pos].o))act('choose:'+(Number(e.key)-1))
});
let pageMap,chapterGroups;
function buildCards(){
 const pp=pack.pages.map(({id,c,t,page,unit,read,slide,e,hint,points,raw})=>({id,c,t,page,unit,read,slide,e,hint,points,raw,tag:'page',srcId:id}));
 pageMap=new Map(pp.map(p=>[p.id,p]));
 chapterGroups=[];let group;
 for(const p of pp){
  if(!group||p.c!==group.c||p.t!==group.t||!p.slide){
   group={c:p.c,t:p.t,items:[],cards:[]};chapterGroups.push(group)
  }
  group.items.push(p);p.group=group
 }
 const cards=[],points=[];
 for(const [id,q,e] of recallRows){
  const p=pageMap.get(id);if(!p)continue;
  const x={id:'r'+id+'-'+codeFor(q),c:p.c,t:p.t,unit:p.unit,page:p.page,slide:p.slide,srcId:id,tag:'recall',q,e};
  p.group.cards.push(x);cards.push(x)
 }
 for(const p of pp){
  if(!pack.full)p.e=p.group.cards.map(y=>y.q+'\n'+y.e).join('\n\n');
  if(Array.isArray(p.points))for(const [q,a] of p.points){
   let prompt=q;
   if(p.points.some(([other,b])=>str(other)===str(q)&&b!==a)){
    const sentence=q.replace('【　　】',()=>a),lines=p.e.split('\n');
    const line=lines.findIndex(l=>l.includes(sentence));
    if(line>0)prompt=lines[line-1].replace(/^\d+[.、]\s*/,'')+' · '+q
   }
   points.push({id:'f'+p.id+'-'+codeFor(q+a),srcId:p.id,c:p.c,unit:p.unit,t:p.t,page:p.page,slide:p.slide,tag:'point',q:prompt,e:a+'\n'+q.replace('【　　】',()=>a)})
  }
 }
 for(const x of bank){
  if(x.o&&x.kind==='orig'&&!x.srcId&&x.page){
   const candidates=pp.filter(p=>p.c===x.c&&p.read===x.page);
   if(candidates.length){x.refOnly=true;x.pdfPage=candidates[0].page}
  }
 }
 all=[...cards,...points,...pp,...bank];
}
function codeFor(s){let h=2166136261;for(const z of s)h=Math.imul(h^z.codePointAt(0),16777619);return (h>>>0).toString(36)}
function labelFor(x){return x.tag==='recall'?'知识问答':x.tag==='point'?'原句填空':x.tag==='page'?(x.slide?(pack.full?'课件逐页':'小节索引'):'免疫讲义'):'选择题卡'}
function pic(x){return x?.srcId&&$('scan-'+x.srcId)}
function pageLabel(p){return p.slide?'第 '+p.slide+' 张':'讲义第 '+(p.page-160)+' 页'}
function answer(x){
 const p=pageMap.get(x.srcId);
 let txt='<p class="flow">'+esc(x.e)+'</p>';
 if(x.tag==='recall')return '<small class="sourceNote">原创讲解 · '+esc(p.t)+'</small>'+txt;
 if(x.tag==='point')return '<small class="sourceNote">按资料原句核对 · '+esc(p.t)+'</small>'+txt;
 if(!pack.full)return '<small class="sourceNote">同标题小节的原创问答 · 载入私用课程包后可查看课件文字</small>'+txt;
 const scan=pic(x);
 const img=scan?'<button class="scanlink" data-act="scan:'+esc(x.srcId)+'"><img alt="课件原图，点击放大" src="data:image/webp;base64,'+scan.textContent+'"><span>点击查看大图</span></button>':'';
 return img+txt+(x.raw?'<details data-act="noop"><summary>查看提取文字，符号与顺序以原图为准</summary><p class="flow">'+esc(x.raw)+'</p></details>':'')+(x.hint?'<details data-act="noop"><summary>扩展 · 读图提示</summary><p class="flow">'+esc(x.hint)+'</p></details>':'')
}
function openScan(x){
 const p=pageMap.get(x.srcId),scan=pic(x);if(!p||!scan)return;
 modal(catalog[p.c].n+' · '+pageLabel(p),'<div class="tools">'+btn('smaller','缩小')+btn('bigger','放大')+btn('fit','适应宽度')+'<small id="scale">100%</small></div><div class="scanbox"><img id="scanimg" alt="'+esc(p.t)+'" src="data:image/webp;base64,'+scan.textContent+'"></div>');
 $('modal').classList.add('largeScan')
}
function quickNav(){
 if(finder.active())return '';
 if(mode===4){
  const imported=bank.filter(x=>x.kind==='imp');
  const links=externalTopics.map(([ch,t,label],i)=>{
   const n=imported.filter(x=>x.c===ch&&x.t===t).length;
   return n?btn('group:'+i,label+' <b>'+n+'</b>','',unit===t&&c===ch?'sel':''):''
  });
  return '<div class="types neuro">'+links.join('')+btn('clear','全部导入题 <b>'+imported.length+'</b>','',!v&&c<0&&!unit&&!term&&!statusFilter?'sel':'')+'</div>'
 }
 if(mode!==0&&mode!==2)return '';
 const counts=all.filter(x=>(!v||catalog[x.c].v===v)&&(c<0||x.c===c)&&(!unit||(x.unit||x.t)===unit)).reduce((m,x)=>(m[x.tag||'bank']++,m),{recall:0,point:0,page:0,bank:0});
 return '<div class="types">'+(mode===2?btn('view:all','混合','',type==='all'?'sel':''):'')+[['recall','问答'],['point','填空'],['page',pack.full?'逐页':'索引'],['bank','选择']].filter(([t])=>counts[t]&&(mode!==2||t!=='page')).map(([t,l])=>btn('view:'+t,l+' <b>'+counts[t]+'</b>','',type===t?'sel':'')).join('')+btn('coverage','章节核对','list','link')+'</div>'
}
function coverage(){
 let grouped=catalog.map((ch,i)=>{
  const gs=chapterGroups.filter(g=>g.c===i&&g.items[0].slide);
  const ps=all.filter(p=>p.c===i&&p.tag==='page');
  return '<details><summary>'+esc(ch.n)+' · '+gs.length+' 组</summary><p class="sub">'+ps.length+' 页（含讲义） · '+gs.reduce((n,g)=>n+g.cards.length,0)+' 问答 · '+ps.reduce((n,p)=>n+(p.points?.length||0),0)+' 填空</p>'+chapterGroups.filter(g=>g.c===i).map(g=>{
   const f=g.items[0],last=g.items.at(-1);
   return btn('checkpage:'+f.id,'<span>'+(f.slide?(f.slide===last.slide?f.slide:f.slide+'–'+last.slide):'讲义 '+(f.page-160))+'　'+esc(g.t)+'</span><small>'+count(g.items,state.marked)+' / '+g.items.length+' 页</small>','','line')
  }).join('')+'</details>'
 }).join('');
 modal('章节核对','<p class="sub">按课件的连续同名标题分组。右侧统计已标记掌握的页数，点标题跳到该组首页。'+(pack.full?'图中文字、上下标与反应方向请结合原图核对。':'当前为公开索引，载入个人资料包后可查逐页文字及讲义。')+'</p><div class="coverage">'+grouped+'</div>')
}
$('modal').addEventListener('close',()=>$('modal').classList.remove('largeScan'));


window.addEventListener('resize',side);$('magnify').innerHTML=ico('search');data();reset(true);
function routeBank(){
 const id=location.hash.slice(1),i=externalTopics.findIndex(t=>t[3]===id);
 if(i>=0)openGroup(i);
 else if(id==='physiology'){v=0;c=-1;change(4)}
}
window.addEventListener('hashchange',routeBank);routeBank();
if(warning)msg('本机存储暂不可用，请定期导出备份。');
