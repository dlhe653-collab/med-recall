'use strict';
const $=id=>document.getElementById(id),esc=x=>String(x??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const paths={book:'M3 5Q7 3 12 6Q17 3 21 5V20Q17 18 12 21Q7 18 3 20ZM12 6V21',star:'M12 2L15 9L22 10L17 15L18 22L12 18L6 22L7 15L2 10L9 9Z',shuffle:'M3 6H6C12 6 12 18 18 18H21M3 18H6C8 18 9 16 10 14M14 9C15 7 16 6 18 6H21M18 3L21 6L18 9M18 15L21 18L18 21',pen:'M4 16L16 4Q18 2 20 4T20 8L8 20L3 21ZM14 6L18 10M13 21H21',imp:'M4 4H10L13 7H21V20H4ZM9 13H16M12.5 10V16',err:'M4 3H20V21H4ZM9 9L15 15M9 15L15 9M2 7H5M2 17H5',gear:'M3 6H7M11 6H21M3 12H14M18 12H21M3 18H9M13 18H21M7 4H11V8H7ZM14 10H18V14H14ZM9 16H13V20H9Z',search:'M17 10A7 7 0 1 1 3 10A7 7 0 0 1 17 10M15 15L21 21',check:'M21 12A9 9 0 1 1 3 12A9 9 0 0 1 21 12M8 12L11 15L16 9',data:'M12 2L20 5V12Q20 18 12 22Q4 18 4 12V5ZM8 12L11 15L16 9',flip:'M4 9A8 8 0 0 1 19 7L21 10M21 5V10H16M20 15A8 8 0 0 1 5 17L3 14M3 19V14H8',x:'M6 6L18 18M6 18L18 6',list:'M7 5H21M7 12H21M7 19H21M3 5H3.1M3 12H3.1M3 19H3.1',plus:'M5 12H19M12 5V19'};
const ico=k=>k?'<svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>':'';
const btn=(act,title,icon='',cls='',more='')=>'<button type="button" data-act="'+act+'" class="'+cls+'" '+more+'>'+ico(icon)+title+'</button>';
const opt=(v,n,s)=>'<option value="'+esc(v)+'" '+(String(s)===String(v)?'selected':'')+'>'+esc(n)+'</option>';
const vol=['全部学科','生物化学与分子生物学','生理学','免疫系统'],modes=['知识点速记','重难点收藏','随机抽背','原创题','导入题','错题本','题库管理'],short=['速记','收藏','抽背','原创题','导入题','错题本','管理'],icons=['book','star','shuffle','pen','imp','err','gear'];
const key='med-recall.v1',packKey=key+'.materials',letters='ABCDEFGH',fresh=()=>({marked:{},saved:{},mistakes:{},seen:{},stats:{},custom:[],overrides:{},last:{},total:0,correct:0});
let state=fresh(),pack=window.materials,warning=false;
try{Object.assign(state,JSON.parse(localStorage.getItem(key)||'{}'));pack=JSON.parse(localStorage.getItem(packKey)||'null')||pack}catch{warning=true}
let mode=0,v=0,c=-1,unit='',term='',type='all',statusFilter='',deck=[],pos=0,flipped=false,pick=-1,random=false,all=[],bank=[],pageSize=8,toastTimer,lastSearch='',pdfs={},turn=0;
const cardName=x=>x.q||x.t+' · '+(x.slide?'第 '+x.slide+' 页':'讲义 '+(x.page-160));
const str=x=>String(x??'').normalize('NFKC').toLowerCase().replace(/\s/g,'');
const shuf=a=>{for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function msg(s){clearTimeout(toastTimer);$('notice').textContent=s;toastTimer=setTimeout(()=>$('notice').textContent='',3400)}
function save(){try{localStorage.setItem(key,JSON.stringify(state));warning=false;return true}catch{warning=true;msg('浏览器未能保存，请先导出备份。');return false}}
function data(){
 bank=[...original,...pack.imported,...extraBank.map(x=>({...x,kind:'imp'})),...state.custom].map(x=>({...state.overrides[x.id]||x}));
 all=bank.concat(pack.pages);for(let x of all)x.search=str([catalog[x.c].n,x.unit,x.t,x.q,x.e,x.hint,...(x.o||[])].join(' '));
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
 if(type==='bank')a=a.filter(x=>x.o);if(type==='page')a=a.filter(x=>!x.o);
 if(v)a=a.filter(x=>catalog[x.c].v===v);if(c!==-1)a=a.filter(x=>x.c===c);
 return a
}
function filters(){
 const chapters=catalog.map((x,i)=>!v||x.v===v?opt(i,x.n,c):'').join('');
 const topics=[...new Set(base().map(x=>x.unit||x.t))];
 if(!topics.includes(unit))unit='';
 $('heading').innerHTML='<h1>'+modes[mode]+'</h1>'+btn('progress','学习进度','list','link');
 $('filters').innerHTML='<select id="v" aria-label="学科">'+vol.map((x,i)=>opt(i,x,v)).join('')+'</select><select id="c" aria-label="章节">'+opt(-1,'全部章节',c)+chapters+'</select><select id="unit" aria-label="专栏">'+opt('','全部专栏',unit)+topics.map(x=>opt(x,x,unit)).join('')+'</select>'+
 (mode<=2?'<select aria-label="内容" id="type">'+opt('all','全部内容',type)+opt('bank','核心卡片',type)+opt('page','课件逐页',type)+'</select>':'')+
 (mode!==6?'<select aria-label="状态" id="statusFilter">'+opt('','全部状态',statusFilter)+opt('todo','未掌握',statusFilter)+opt('done','已掌握',statusFilter)+'</select>'+btn('random',random?'重新打乱':'随机抽取','shuffle','push '+(random?'on':'')):'')
}
function reset(restore=false){
 filters();let s=str(term);deck=base().filter(x=>(!unit||(x.unit||x.t)===unit)&&(!s||x.search.includes(s))&&(!statusFilter||!!state.marked[x.id]===(statusFilter==='done')));
 if(random)shuf(deck);pos=0;if(restore&&!random)pos=Math.max(0,deck.findIndex(x=>x.id===state.last[mode]));pick=-1;flipped=false;draw()
}
function change(i){mode=i;type='all';unit='';term='';$('search').value='';statusFilter='';random=i===2;reset(true);window.scrollTo(0,0)}
function move(n){if(!deck.length)return;pos=(n+deck.length)%deck.length;flipped=false;pick=-1;state.last[mode]=deck[pos].id;save();draw();if(innerWidth<961&&$('panel').getBoundingClientRect().top<0)$('panel').scrollIntoView()}
function info(x){return '<span class="tag">'+esc(catalog[x.c].n)+'</span><small>'+esc(x.unit||x.t)+'</small>'}
function draw(flip=false){
 side();let x=deck[pos];const p=$('panel');if(mode===6)return manage();
 if(!x){p.innerHTML='<div class="empty box"><h2>'+(['没有匹配的内容','暂时没有收藏','没有可抽背的内容','没有匹配的原创题','当前范围没有导入题','当前范围没有错题'][mode])+'</h2><p>'+(['可切换章节或导入本机课件包。','点击卡片或题目右上角的星标，集中复习重难点。','试试其他专栏，或清除筛选。','清除筛选后可以跨章节练习。','可在题库管理中新增或批量导入题目。','答错的题会自动收录，重做后可手动移出。'][mode])+'</p>'+(mode===4&&!pack.full?btn('loadpack','载入本机课件包')+' ':'')+btn('clear','清除筛选')+' '+btn('mode:'+(mode===4?6:mode===5?3:0),mode===4?'管理题库':mode===5?'练习原创题':'去速记','','primary')+'</div>';return}
 let quiz=mode>=3||mode===1&&x.o,correct=pick===x.a;
 let star=btn('save','','star','star '+(state.saved[x.id]?'saved':''),'aria-label="'+(state.saved[x.id]?'取消收藏':'收藏难点')+'" aria-pressed="'+!!state.saved[x.id]+'"');
 let top='<div class="cardbar"><div class="row">'+info(x)+'</div>'+star+'</div>';
 let html='';
 if(quiz){
 html=top+'<h2 class="question">'+esc(x.q)+'</h2>'+x.o.map((o,i)=>btn('choose:'+i,'<i>'+letters[i]+'</i>'+esc(o),'','choice '+(pick<0?'':i===x.a?'right':pick===i?'wrong':''),pick<0?'':'disabled')).join('');
 if(pick>=0)html+='<div role="status" class="expl '+(correct?'right':'wrong')+'"><strong>'+(correct?'回答正确':'回答错误，已加入错题本')+' · 正确答案 '+letters[x.a]+'</strong><p>'+esc(x.e)+'</p></div>';
 html+='<div class="tools">'+(mode===5?btn('resolve','移出错题本','check','link')+'<span class="tag">累计错 '+Number(state.mistakes[x.id])+' 次</span>':'')+(pick>=0?btn('retry','再做一次','flip','link'):'')+btn('edit:'+x.id,'编辑','pen','link')+'</div>'
 }else if(!flipped){
 html=art+top+'<div class="front"><small>'+(x.o?'核心问答':x.slide?'课件回忆 · 第 '+x.slide+' 张':'讲义回忆')+'</small><h2>'+esc(x.q||x.t)+'</h2></div><div class="between">'+btn('flip','点击翻转答案','flip','flip')+'<small>'+(pos+1)+' / '+deck.length+'</small></div>'
 }else{
 html=top+'<div class="back"><strong>'+esc(x.q||x.t)+'</strong>'+(x.o?'<h2>'+esc(x.o[x.a])+'</h2><p>'+esc(x.e)+'</p>':(x.hint?'<div class="answer">读图提示 · '+esc(x.hint)+'</div>':'')+(x.e?'<p class="answer">'+esc(x.e)+'</p>':'')+'<small>'+(pack.full?'课件文字摘录，图表、符号及上下标请对照原页。':'此处为章节索引与关联复习，载入本机课件包可查看逐页文字。')+'</small>')+'</div><div class="tools">'+btn('flip','返回正面','flip')+(x.o?btn('practice','做这道题','pen','link'):btn('related','相关原创题','pen','link'))+'</div>'
 }
 let n=count(deck,state.marked);
 let stats='<div class="stats"><span>已掌握 <b>'+n+'</b> / '+deck.length+'</span><progress value="'+n+'" max="'+deck.length+'"></progress><span>'+pct(n,deck.length)+'</span></div>';
 let page=Number(x.page)?btn('pdf','卷'+['','一','二','三'][catalog[x.c].v]+' · PDF 第 '+Number(x.page)+' 页','book','link'):'';
 let left='<div class="card '+(!quiz&&!flipped?'hero ':'')+(flip?'effect':'')+'" '+(!quiz?'data-act="flip"':'')+'>'+html+'</div><div class="actions">'+btn('prev',quiz?'上一题':'上一张')+btn('master',state.marked[x.id]?'已掌握':'标记掌握','check','master '+(state.marked[x.id]?'done':''))+btn('next',quiz?'下一题':'下一张','','primary')+'</div>'+stats+'<div class="between caption">'+page+'<small>'+(!x.o?'课件索引':x.kind==='orig'?'原创题':x.id.startsWith('i')?'课件题 · 解析为编写版':'自定义题目')+'</small></div>';
 let start=Math.max(0,Math.min(deck.length-pageSize,pos-2));
 let list='<div class="list"><div class="between"><h3>'+(term?'搜索结果':random?'本轮抽查':'学习目录')+'</h3><small>'+(pos+1)+' / '+deck.length+'</small></div><div class="items">'+deck.slice(start,start+pageSize).map((j,k)=>btn('go:'+(start+k),'<small>'+String(start+k+1).padStart(2,'0')+'</small><span>'+esc(cardName(j))+'</span>'+(state.marked[j.id]?ico('check'):''),'','line '+(j.id===x.id?'here':''),'title="'+esc(cardName(j))+'"')).join('')+'</div><div class="pager">'+btn('jumpback','上组')+'<input aria-label="跳转序号" type="number" id="jump" min="1" max="'+deck.length+'" value="'+(pos+1)+'">'+btn('jumpnext','下组')+'</div></div>';
 p.innerHTML='<div class="board"><div>'+left+'</div>'+list+'</div>'+(!pack.full&&mode===0?'<div class="tools">'+btn('loadpack','载入本机课件包','book','link')+'<small>逐页索引已就绪，载入后可查看课件摘录与课后题。</small></div>':'')
}
function modal(title,body){
 let m=$('modal');m.innerHTML='<div class="between"><h2>'+esc(title)+'</h2>'+btn('close','','x','','aria-label="关闭"')+'</div>'+body+'<p role="alert" id="error" class="danger"></p>';if(!m.open)m.showModal();m.scrollTop=0
}
function progress(){
 let body='<p>累计作答 <b>'+state.total+'</b> 次，正确 <b>'+state.correct+'</b> 次，正确率 <b>'+pct(state.correct,state.total)+'</b></p><p>已翻看或作答 '+count(all,state.seen)+' 项，已掌握 '+count(all,state.marked)+' 项，收藏 '+count(all,state.saved)+' 项，待复习错题 '+count(bank,state.mistakes)+' 道。</p>';
 for(let k of [1,2,3]){
 let a=bank.filter(x=>catalog[x.c].v===k);body+='<h3>'+vol[k]+'</h3>'+catalog.map((ch,i)=>{if(ch.v!==k)return '';let b=a.filter(x=>x.c===i);return btn('chapter:'+i,'<span>'+esc(ch.n)+'</span><small>'+count(b,state.marked)+' / '+b.length+'</small>','','line')}).join('')}
 modal('学习进度',body+'<p class="sub">各章按核心卡片统计。点击章节继续学习。逐页课件单独计入总掌握数。</p>')
}
function storage(){
 modal('本机数据','<p>记录保存在当前设备的此浏览器中。换网址、换浏览器或清除站点数据后，请用备份恢复。</p><div class="tools">'+btn('export','导出学习备份','data','primary')+btn('restore','恢复备份')+'</div><h3>课件资料</h3><p class="sub">'+(pack.full?'已载入 1,361 张课件文字索引、23 页讲义和 40 道课件选择题。':'已内置 1,361 张课件的主题与页码索引。载入配套 JSON 包后可查看逐页摘录、23 页讲义和 40 道课件题。')+'</p>'+btn('loadpack','载入本机课件包','book')+'<h3>关联 PDF 原图</h3><p class="sub">按卷选择本机 PDF，点击卡片下方的页码即可查看。PDF 只在当前标签页有效，不会上传。</p>'+[1,2,3].map(k=>btn('attach:'+k,'<span>'+vol[k]+'</span><small>'+(pdfs[k]?'已关联 · 更换':'选择 PDF')+'</small>','','line')).join('')+'<p class="sub">学习备份包含自编题和本机修改。原始课件包、PDF 需单独保留。</p>')
}
function manage(){
 let start=pos,end=Math.min(pos+12,deck.length);
 $('panel').innerHTML='<div class="box"><h2>维护题库</h2><p class="caption">新增题会进入「导入题」。修改仅在本机生效，可随时导出交给他人整理。</p><div class="tools">'+btn('new','新增题目','plus','primary')+btn('import','导入 JSON','imp')+btn('template','下载模板')+btn('exportbank','导出当前筛选')+btn('storage','课件与备份','data')+btn('report','维护报告','book')+'</div><small>单选题支持 2 至 8 个选项，必须填写正确答案和解析。相同题干自动跳过。</small></div><div class="box manage"><div class="between"><h3>全部匹配 · '+deck.length+' 题</h3><small>选择题目即可修改</small></div>'+deck.slice(start,end).map(x=>btn('edit:'+x.id,'<small>'+esc(catalog[x.c].n)+'</small><span>'+esc(x.q)+'</span>'+ico('pen'),'','line')).join('')+'<div class="pager">'+btn('mPrev','上一页','','',start===0?'disabled':'')+'<small>'+Math.ceil((pos+1)/12)+' / '+Math.max(1,Math.ceil(deck.length/12))+'</small>'+btn('mNext','下一页','','',end===deck.length?'disabled':'')+'</div></div>'
}
function editor(id){
 let x=bank.find(y=>y.id===id)||{c:c<0?Math.max(0,catalog.findIndex(z=>z.v===v)):c,t:unit,q:'',o:['','','',''],a:0,e:''};
 modal(id?'编辑题目':'新增题目','<form id="editForm"><label>所属章节<select id="ec">'+catalog.map((y,j)=>opt(j,y.n,x.c)).join('')+'</select></label><label>专栏名称<input required id="et" maxlength="100" value="'+esc(x.t)+'"></label><label>题干<textarea required id="eq">'+esc(x.q)+'</textarea></label><label>选项，按 A、B、C 的顺序每行一个<textarea required rows="5" id="eo">'+esc(x.o.join('\n'))+'</textarea></label><label>正确答案<select id="ea">'+Array.from(letters,(z,i)=>opt(i,z,x.a)).join('')+'</select></label><label>解析<textarea required id="ee">'+esc(x.e)+'</textarea></label><div class="tools"><button class="primary">保存题目</button>'+(id?.startsWith('u-')?btn('remove:'+id,'删除此题','','danger'):state.overrides[id]?btn('undo:'+id,'恢复原题'):'')+'</div></form>');
 $('editForm').onsubmit=ev=>{ev.preventDefault();try{
 let y=validate({c:+$('ec').value,t:$('et').value,q:$('eq').value,o:$('eo').value.split(/\r?\n/).filter(z=>z.trim()),a:+$('ea').value,e:$('ee').value});
 if(bank.some(z=>z.id!==id&&str(z.q)===str(y.q)))throw Error('已有相同题干');
 let target={...y,id:id||uid(),kind:x.kind||'imp',page:x.page};
 if(!id)state.custom.push(target);else if(id.startsWith('u-'))state.custom[state.custom.findIndex(z=>z.id===id)]=target;else state.overrides[id]=target;
 $('modal').close();data();if(!id){v=0;c=-1;change(4)}else reset();
 let idx=deck.findIndex(z=>z.id===target.id);if(idx>=0&&mode!==6)move(idx);if(save())msg('题目已保存在本机')
 }catch(err){$('error').textContent=err.message}}
}
function uid(){return 'u-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)}
function validate(x){
 let t=String(x.t??x.topic??'').trim(),q=String(x.q??x.question??'').trim(),e=String(x.e??x.explanation??'').trim(),ch=x.c??catalog.findIndex(z=>z.n===x.chapter),o=x.o||x.options,a=x.a??letters.indexOf(String(x.answer||'-').toUpperCase());
 if(!Number.isInteger(ch)||!catalog[ch]||!t||!q||!e)throw Error('请核对章节、专栏、题干及解析');
 if(!Array.isArray(o)||o.length<2||o.length>8||o.some(z=>typeof z!=='string'||!z.trim())||new Set(o.map(str)).size!==o.length)throw Error('需提供 2 至 8 个不重复的选项');
 if(!Number.isInteger(a)||a<0||a>=o.length)throw Error('正确答案必须对应已有选项');
 return {c:ch,t,q,e,a,o:o.map(z=>z.trim())}
}
function download(name,obj){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(obj,null,2)],{type:'application/json'}));a.download=name+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2500)}
function convert(x){return {chapter:catalog[x.c].n,topic:x.t,question:x.q,options:x.o,answer:letters[x.a],explanation:x.e}}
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
 let checked={full:true,pages:o.pages.map(({id,c,t,unit,page,slide,e,hint})=>({id,c,t,unit:String(unit),page,slide:parseInt(slide)||0,e,hint:String(hint||'')})),imported:o.imported.map(x=>{if(!/^i\d+-\d+$/.test(x.id))throw Error('题目编号不匹配');return {...validate(x),kind:'imp',id:x.id,page:Number(x.page)}})};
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
 case 'close':$('modal').close();break;
 case 'mode':change(+k);break;
 case 'clear':v=0;c=-1;change(mode);break;
 case 'chapter':$('modal').close();c=+k;v=catalog[c].v;change(0);break;
 case 'random':random=true;reset();break;
 case 'go':move(+k);break;
 case 'next':move(pos+1);break;
 case 'prev':move(pos-1);break;
 case 'jumpback':move(Math.max(0,pos-pageSize));break;
 case 'jumpnext':move(Math.min(deck.length-1,pos+pageSize));break;
 case 'flip':if(!x||mode>=3||(mode===1&&x.o))return;flipped=!flipped;state.seen[x.id]=1;state.last[mode]=x.id;save();draw(true);break;
 case 'save':case 'master':{
 let map=a==='save'?state.saved:state.marked;if(map[x.id])delete map[x.id];else map[x.id]=1;
 if(a==='master')state.seen[x.id]=1;save();if((mode===1&&a==='save')||(statusFilter&&a==='master')){deck.splice(pos,1);pos=Math.min(pos,Math.max(0,deck.length-1));flipped=false;pick=-1}draw();break}
 case 'choose':if(!x||!x.o||pick>=0||!x.o[+k])return;pick=+k;state.total++;state.seen[x.id]=1;state.last[mode]=x.id;if(pick===x.a)state.correct++;else state.mistakes[x.id]=(state.mistakes[x.id]||0)+1;save();draw();$('panel').querySelector('.expl')?.scrollIntoView({block:'nearest'});break;
 case 'resolve':delete state.mistakes[x.id];save();deck.splice(pos,1);move(deck.length?pos%deck.length:0);draw();break;
 case 'retry':pick=-1;draw();break;
 case 'practice':v=0;c=x.c;change(x.kind==='orig'?3:4);move(deck.findIndex(z=>z.id===x.id));break;
 case 'related':{c=x.c;v=catalog[c].v;let u=x.unit;change(3);let candidates=deck.filter(z=>z.t===u||z.t.replace(/（自学）/g,'')===u.replace(/（自学）/g,''));if(candidates.length){unit=candidates[0].t;reset()}else{let nearest=deck.slice().sort((a,b)=>Math.abs(a.page-x.read)-Math.abs(b.page-x.read))[0];if(nearest)move(deck.indexOf(nearest));msg('已切换到本章原创题')}break}
 case 'report':modal('维护报告',window.report.split('\n').map(z=>z.startsWith('#')?'<h3>'+esc(z.replace(/^#+ /,''))+'</h3>':'<p style="overflow-wrap:anywhere">'+esc(z)+'</p>').join(''));break;
 case 'progress':progress();break;
 case 'storage':storage();break;
 case 'pdf':{let volume=catalog[x.c].v;if(pdfs[volume])window.open(pdfs[volume]+'#page='+Number(x.page),'_blank','noopener');else storage();break}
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
$('search').oninput=e=>{term=e.target.value.trim();reset()};
document.addEventListener('keydown',e=>{
 if($('modal').open||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.ctrlKey||e.altKey||e.metaKey)return;
 if(e.key==='/'){e.preventDefault();$('search').focus();return}
 if(!deck.length||mode===6)return;
 if(e.key==='ArrowRight')act('next');if(e.key==='ArrowLeft')act('prev');
 if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();act('flip')}
 if(/^[1-8]$/.test(e.key)&&(mode>=3||mode===1&&deck[pos].o))act('choose:'+(Number(e.key)-1))
});
window.addEventListener('resize',side);$('magnify').innerHTML=ico('search');data();reset(true);
if(warning)msg('本机存储暂不可用，请定期导出备份。');
