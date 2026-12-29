const $=sel=>document.querySelector(sel);
const app=$('#app'), sheet=$('#sheet'), sheetInner=$('#sheetInner');
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;");
const read=makeReader(BOOK,VOICES);
const examples=BOOK.oracles[9].readings[0].order;
const cardName=no=>BOOK.arcana[no].name;
const roleNames=['起因','转折','余响'];
const which=(no,state)=>cardName(no)+' · '+stateName[state];
const KEY='tria-oracle.local.v02';
let ephemeral=false,stored={history:[],saved:[],last:null};
let active,route='home',mode='citadel',draft='',question='',from='home',original='',currentSession=false;
let midFilter='all',searchTerm='',shelf='history',pending,returnFocus,noticeTimer,animId=0;
const shape=h=>Array.isArray(h)?h.filter(x=>x&&decode(x.key)&&Number.isFinite(x.time)&&x.time>0&&x.time<8.64e15):[];
try{
 const old=JSON.parse(localStorage.getItem(KEY)||'{}');
 stored={history:shape(old?.history).slice(0,80),saved:shape(old?.saved),last:decode(old?.last)?old.last:null};
}catch{ephemeral=true;}
function save(){
 try {localStorage.setItem(KEY,JSON.stringify(stored));ephemeral=false;return true;}
 catch {ephemeral=true;notice('浏览器未允许保存，记录只在本次打开期间保留。');return false;}
}
function notice(s){
 const box=$('#status');box.textContent=s;box.classList.add('show');clearTimeout(noticeTimer);
 noticeTimer=setTimeout(()=>box.classList.remove('show'),2900);
}
function topNav(tab){
 document.querySelectorAll('[data-tab]').forEach(btn=>{
  if(btn.dataset.tab===tab)btn.setAttribute('aria-current','page');else btn.removeAttribute('aria-current');
 });
 document.body.dataset.page=route;
}
function button(act,label,cls='',attrs=''){
 return '<button type="button" data-act="'+act+'" class="'+cls+'" '+attrs+'>'+label+'</button>';
}
function tap(act,content,key,cls=''){return button(act,content,cls,'data-key="'+key+'"');}
function headerLine(key){return '<div class="eyebrow"><i></i>'+key+'<i></i></div>';}
function focusTop(take=true){
 if(take){window.scrollTo(0,0);app.focus({preventScroll:true});}
}
function updateHash(hash=''){
 try {window.history.replaceState(null,'',location.pathname+location.search+(hash?'#'+hash:''));}catch{}
}
function closeSheet(){
 if (sheet.open)sheet.close();
 if(returnFocus?.isConnected) returnFocus.focus({preventScroll:true});
}
function openSheet(title,body,sub='',retain=false){
 if(!sheet.open)returnFocus=document.activeElement;
 sheetInner.innerHTML='<div class="sheet-heading"><div>'+(sub?'<small>'+sub+'</small>':'')+'<h2 id="sheetTitle">'+title+'</h2></div>'+
    button('close',icon('close'),'circle','aria-label="关闭"')+'</div><div class="sheet-body">'+body+'</div>';
 if(!sheet.open) sheet.showModal();
 if(!retain){sheet.scrollTop=0;sheetInner.querySelector('button')?.focus({preventScroll:true});}
}
function tabGroup(items,action,on,label,cls=''){
 return '<div class="switch '+cls+'" role="group" aria-label="'+label+'">'+items.map(([value,title])=>
    button(action,title,'','data-key="'+value+'" aria-pressed="'+(on===value)+'"')).join('')+'</div>';
}
function renderHome(reset=true){
 route='home';topNav('home');updateHash();document.title='圣城志 · 三牌生谕';
 const all=mode==='all';
 const show=all?'从 22 张大阿卡那中抽出三张，读它们的故事。':'皇帝、高塔与审判，交织成八十一种命运。';
 const last=stored.last?read(decode(stored.last)):null;
 app.innerHTML='<section class="landing"><div class="sky">'+sky()+'</div><div class="horizon">'+horizon()+'</div>'+
 '<div class="home-content">'+
 '<div class="intro"><h1>三牌生谕</h1><p>'+show+'</p></div>'+
 '<div class="spread" aria-label="牌阵">'+[0,1,2].map(i=>button('draw',tarotArt(i,all),'tarot slot'+i,
 'aria-label="抽取三张，'+(all?'全牌组':cardName(CORE[i]))+'"'+(i!==1?' tabindex="-1"':''))).join('')+'</div>'+
 '<div class="home-tools">'+tabGroup([['citadel','圣城卷'],['all','全牌组']],'mode',mode,'抽牌范围','mode')+
 '<div class="askline">'+button('question',icon('pen',15)+'<span>'+esc(draft||'写下你的问题（可选）')+'</span>','ask')+'</div>'+
 '<div class="action-row">'+button('draw',icon('star',21)+'抽取三张','major draw')+
 button('setup',icon('tune',18)+'自选牌阵','basic')+'</div>'+
 (last?button('last','继续阅读 · '+esc(last.title)+icon('right',14),'continue'):button('sample','试读「不落的毁灭圣城」'+icon('right',14),'continue'))+
 '</div></div></section>';focusTop(reset);
}
function takeDraw(){
 if(route==='drawing')return;
 lastDrawMode=mode;
 const hand=draw(mode), key=code(hand);
 original=key;question=draft;draft='';currentSession=true;from='home';
 stored.history.unshift({key,time:Date.now()});stored.history=stored.history.slice(0,80);stored.last=key;save();
 const token=++animId;
 if(route==='home'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  route='drawing';$('.spread')?.classList.add('casting');app.setAttribute('aria-busy','true');
  setTimeout(()=>{if(animId===token){app.removeAttribute('aria-busy');showReading(hand);}},610);
 }else showReading(hand);
}
function enter(h,origin='home',useQ=false){
 from=origin;currentSession=false;question=useQ?draft:'';if(useQ)draft='';
 original=code(h);showReading(h);
}
function glyphTile(c,index){
 return '<span class="glyph">'+glyph(c.no)+'</span><span><small>'+roleNames[index]+'　'+stateName[c.state]+'</small><strong>'+cardName(c.no)+'</strong></span>';
}
function describeKind(o){
 return o.kind==='citadel'?'圣城卷　/　第 '+pad(o.number)+' 谕':o.kind==='extra'?'卷外　/　手写短谕':'全牌组　/　意象试读';
}
function showReading(hand,jump=true,focus=''){
 active=hand;route='result';topNav(from);updateHash(code(hand));
 const r=read(hand),isSaved=stored.saved.some(it=>it.key===code(hand)),moved=code(hand)!==original;
 const onOther=code(reverse(hand))===original;
 const label=from==='catalog'?'牌谱':from==='journal'?'记录':'抽牌';
 document.title=r.title+' · 圣城志';
 const preview=hand.map((c,i)=>button('details',glyphTile(c,i),'origin '+(i===1?'pivot':''),'data-key="'+i+'" aria-label="'+roleNames[i]+'，'+which(c.no,c.state)+'，查看来历"')).join('');
 const ifScene=r.scene?button('scenes',icon('grid',16)+'一谕九景','linkbtn'):r.id===BOOK.scene_study.oracle_id?button('scenes',icon('grid',16)+'此端九景','linkbtn'):'';
 app.innerHTML='<section class="reader"><div class="subtop">'+button('back',icon('back',17)+'返回'+label,'linkbtn')+
  '<div class="toolset">'+button('bookmark',icon('save',19,isSaved)+(isSaved?'已收藏':'收藏'),'linkbtn','aria-pressed="'+isSaved+'"')+
  button('copy',icon('copy',18)+'复制','linkbtn')+'</div></div>'+
  '<div class="reading-grid"><article class="print-card">'+headerLine(describeKind(r))+
  '<div class="diagram">'+resultSeal(hand,SEALS)+'</div><h1>'+esc(r.title)+'</h1>'+
  '<div class="small-orn">✦</div><p class="return-q">'+esc(r.question)+'</p></article>'+
  '<div class="reading-body">'+(question?'<p class="own-q">「'+esc(question)+'」</p>':'')+
  '<div class="chain" aria-label="当前牌序">'+preview+'</div>'+
  '<div class="tag-row"><span>'+ (r.side==='A'?'此端':'彼端')+' · '+(r.kind==='study'?'意象试读':'短谕')+'</span>'+
  '<div>'+ifScene+button('details','意象来历'+icon('right',15),'linkbtn')+'</div></div>'+
  '<div class="oracle-text" aria-live="polite">'+esc(r.text)+'</div>'+
  '<div class="result-controls">'+button('flip',icon('swap',19)+'从另一端读','major')+button('edit',icon('tune',18)+'换位试读','basic')+'</div>'+
  '<div class="result-low">'+(moved?button('original',icon('again',15)+'回到原牌阵','linkbtn'):button('allSix','查看六种顺序'+icon('right',15),'linkbtn'))+
  button('drawAgain',icon('hand',17)+'再抽三张','linkbtn')+'</div>'+
  (moved?'<div class="notice-inline">'+(onOther?'首尾对调，牌名不变。':'当前为换位试读。')+(currentSession?'记录保留最初的抽牌顺序。':'')+'</div>':'')+
  '</div></div></section>';
 focusTop(jump);
 if(focus) app.querySelector('[data-act="'+focus+'"]')?.focus({preventScroll:true});
}
function showDetails(){
 const r=read(active);
 let txt=active.map((c,i)=>{
  const mother=BOOK.arcana[c.no];
  return '<div class="trace"><span class="stamp">'+glyph(c.no)+'</span><div><small>'+roleNames[i]+'　·　'+which(c.no,c.state)+'</small><h3>'+mother.source_title+'</h3><p>'+mother.signs.join('、')+'。'+mother.state_action[c.state]+'。</p></div></div>';
 }).join('');
 if(r.kind==='citadel')txt+='<p class="quiet">图记以王冠、墙和钟表示三张母牌，朱色标明中牌。牌序里的状态始终跟着牌走。</p>';
 if(r.kind==='study')txt+='<p class="quiet">这组三张尚无手写篇章。题名、故事与回问按三张母牌的物象、位置和状态在本机组合，标为意象试读。</p>';
 if(r.id===BOOK.scene_study.oracle_id) txt+='<p class="aside">原牌留下的是底线与见证者，倒下的是再也护不住人的旧秩序。</p>';
 openSheet('意象来历',txt+button('allSix','比较六种顺序'+icon('right',16),'basic wide')+adjacent(active),esc(r.title));
}
function adjacent(hand){
 const item=(h,label)=>tap('turn','<small>'+label+'</small><span>'+esc(read(h).title)+'</span>'+icon('right',16),code(h),'sequence neighbor');
 const states=hand.map((c,i)=>STATES.filter(s=>s!==c.state).map(s=>
  item(setState(hand,i,s),cardName(c.no)+'改为'+stateName[s])).join('')).join('');
 const pivots=[hand[0],hand[2]].map(c=>item(putMiddle(hand,c.no),cardName(c.no)+'移至中间')).join('');
 return '<div class="adjacent"><h3>只改一张牌的状态</h3>'+states+'<h3>只换中牌</h3>'+pivots+'</div>';
}
function showSix(){
 const ids=active.slice().sort((a,b)=>a.no-b.no);
 const html=ids.map(m=>{
  const ends=ids.filter(c=>c!==m);const h=[ends[0],m,ends[1]],t=read(h);
  return '<div class="six"><h3>'+esc(t.title)+'</h3>'+[h,reverse(h)].map(o=>tap('turn',
    o.map(c=>cardName(c.no)+stateShort[c.state]).join(' → ')+(code(o)===code(active)?icon('check',17):icon('right',17)),code(o),'sequence')).join('')+'</div>';
 }).join('');
 openSheet('同一手牌，六种顺序','<p class="quiet">选一行试读。首尾互换时，两段短谕共用一个名字。</p>'+html,'状态随母牌移动');
}
function showScenes(){
 const views=BOOK.scene_study.views;
 openSheet('一谕九景',views.map(v=>'<div class="scene"><h3>'+v.lens+'</h3>'+Object.entries(v.moments).map(([k,s])=>'<div><small>'+k+'</small><p>'+s+'</p></div>').join('')+'</div>').join(''),'不落的毁灭圣城　/　此端');
}
function setup(initial){
 const edit=!!initial;
 pending={edit,hand:(initial|| (mode==='all'?BOOK.outside_example.order:examples)).map(c=>({...c}))};
 showSetup();
}
function showSetup(){
 const {hand,edit}=pending;
 let html='<p class="quiet">选择母牌与状态。选到已有母牌时，两个位置会互换，状态跟着移动。</p>';
 html+=hand.map((c,i)=>'<div class="chooser"><label for="pick'+i+'">'+roleNames[i]+'</label><select id="pick'+i+'" data-slot="'+i+'">'+
  BOOK.arcana.map(a=>'<option value="'+a.no+'" '+(a.no===c.no?'selected':'')+'>'+pad(a.no)+' '+a.name+'</option>').join('')+
  '</select><div class="state-set" role="group" aria-label="'+roleNames[i]+'状态">'+STATES.map(st=>button('setState',stateName[st],'','aria-pressed="'+(c.state===st)+'" data-key="'+i+st+'"')).join('')+'</div></div>').join('');
 const out=read(hand);
 html+='<div class="sequence-preview"><small>'+describeKind(out)+'</small><h3>'+esc(out.title)+'</h3></div>'+
  button('confirmHand','读这一手'+icon('arrow',17),'major wide')+button('resetHand','恢复初始牌阵','linkbtn center');
 openSheet(edit?'换位试读':'自选牌阵',html,edit?'不会覆盖原抽牌记录':'三张不同的大阿卡那',true);
}
function listButton(item){
 const h=decode(item.key),r=read(h);
 const dt=new Date(item.time);
 const date=(dt.getMonth()+1)+' 月 '+dt.getDate()+' 日　'+pad(dt.getHours())+':'+pad(dt.getMinutes());
 return tap('openJournal','<div><small>'+date+'　·　'+(r.side==='A'?'此端':'彼端')+'</small><h3>'+esc(r.title)+'</h3><span>'+h.map(c=>cardName(c.no)+stateShort[c.state]).join(' → ')+'</span></div>'+icon('right',18),item.key,'journal-row');
}
function journal(focus=true){
 route='journal';updateHash();topNav('journal');document.title='本机记录 · 圣城志';
 const records=stored[shelf];
 app.innerHTML='<section class="listing journal">'+headerLine('仅在本机')+'<h1>我的记录</h1>'+
 tabGroup([['history','抽牌记录'],['saved','我的收藏']],'shelf',shelf,'记录分类')+
 '<p class="list-intro">'+(ephemeral?'浏览器未允许持久保存，仅本次打开期间有效。':shelf==='history'?'只保存最近 80 次抽牌。问题不存档，换位试读不改原记录。':'收藏会保留当时的牌序与读法。')+'</p>'+
 (records.length?'<div class="journal-list">'+records.map(listButton).join('')+'</div>'+button('clean','清空'+(shelf==='history'?'抽牌记录':'收藏'),'linkbtn clear'):empty(shelf==='history'?'还没有抽牌记录':'还没有收藏'))+'</section>';focusTop(focus);
}
function empty(message){return '<div class="empty">'+icon('book',33)+'<p>'+message+'</p>'+button('home','去抽牌'+icon('arrow',17),'basic')+'</div>';}
function renderItems(){
 const query=searchTerm.trim().toLowerCase();
 const result=BOOK.oracles.filter(c=>(midFilter==='all'||String(c.middle)===midFilter)&&
    (!query||(/^\d+$/.test(query)?(query.length===1?pad(c.number).includes(query):pad(c.number)===query):[c.title,c.question,...c.readings.map(x=>x.text)].some(s=>s.includes(query)))));
 $('#nItems').textContent='找到 '+result.length+' 张';
 $('#cards').innerHTML=result.map(c=>{
  const a=c.readings[0].order;
  return tap('openCard','<div class="thumb">'+resultSeal(a,SEALS)+'</div><small>第 '+pad(c.number)+' 谕</small><h3>'+c.title+'</h3><span>'+a.map(x=>cardName(x.no)+stateShort[x.state]).join(' · ')+'</span>',c.number,'folio');
 }).join('')||'<p class="notfound">没有符合条件的神谕。'+button('clearSearch','重置筛选','linkbtn')+'</p>';
}
let catalogY=0;
function catalog(resume=false){
 route='catalog';topNav('catalog');updateHash();document.title='八十一谕 · 圣城志';
 app.innerHTML='<section class="listing">'+headerLine('圣城卷　/　81 张 · 162 读')+'<h1>神谕牌谱</h1><div class="filterbar">'+
 tabGroup([['all','全部'],['4','皇帝'],['16','高塔'],['20','审判']],'filter',midFilter,'按中牌选择')+
 '<label class="search">'+icon('search',19)+'<input type="search" aria-label="搜索牌谱" maxlength="80" placeholder="搜索牌名、编号或短谕" value="'+esc(searchTerm)+'"></label></div>'+
 '<div class="meta"><span id="nItems" aria-live="polite"></span><span>按中牌筛选</span></div><div id="cards"></div></section>';
 renderItems();focusTop(!resume);if(resume)window.scrollTo(0,catalogY);
}
function help(){
 openSheet('三张牌，怎样读？',
 '<h3>起因、转折、余响</h3><p>第一张带来愿望或困境。第二张改变事情的走向。第三张让变化留下痕迹。你可以默念一个问题，也可以直接抽牌。</p>'+
 '<div class="aside">正位让力量直接发生。逆位使作用受阻、偏转或朝向内部。转化位让旧事物得到新的用途。</div>'+
 '<h3>为什么是 81 张、162 读？</h3><p>三张不同的牌各有三态，共 27 种状态组合。任选一张居中，得到 27 × 3 个牌名。首尾可以互换，同名各有两段短谕。</p>'+
 '<p>正、逆、转说的是牌的状态。显与隐看事情能否被看见，阻与流看影响能否传递。这两组观察只用来解读。</p>'+
 '<p>如「皇帝正 → 高塔逆 → 审判正」和「审判正 → 高塔逆 → 皇帝正」都叫《不落的毁灭圣城》。在牌页点「从另一端读」，听听故事怎样变化。</p>'+
 button('sample','试读第十谕'+icon('right',17),'basic wide')+
 '<h3>两个抽牌范围</h3><p>圣城卷随机排列皇帝、高塔、审判，并独立抽取各牌状态。81 张神谕都有两篇手写短谕。第十谕另有九景。</p><p>全牌组从 22 张中不放回地抽三张。命中圣城卷或《向雨借火的人》时读原文，其他组合用本地规则合成，标注为意象试读。题名可能重复，牌号与状态决定身份。</p>'+
 button('lexicon','查看 22 张母牌的三态'+icon('right',17),'basic wide')+
 '<h3>关于记录</h3><p>提问只在本次阅读中显示。抽牌记录和收藏保存在当前浏览器，可在记录页分别清空。复制短谕不带提问。打开分享地址可恢复牌阵，地址里只有牌序和状态。</p>'+
 '<p class="quiet">三牌生谕用于想象与自我观察。v0.2.0　·　mio</p>','圣城志　/　读法');
}
function lexicon(){
 openSheet('大阿卡那意象表',BOOK.arcana.map(c=>'<details class="lex"><summary><span>'+pad(c.no)+'　'+c.name+'</span><small>'+c.signs.join(' · ')+'</small></summary>'+
 '<div><h3>'+c.source_title+'</h3>'+STATES.map(s=>'<p><b>'+stateName[s]+'</b>　'+c.state_action[s]+'</p>').join('')+'</div></details>').join('')+
 button('help','返回读法','basic wide'),'22 张母牌　/　66 种状态');
}
async function copyReading(){
 const r=read(active);
 const text='《'+r.title+'》 · '+(r.side==='A'?'此端':'彼端')+'\n'+active.map(c=>cardName(c.no)+stateShort[c.state]).join(' → ')+'\n\n'+r.text+'\n\n'+r.question+'\n\n圣城志 · '+describeKind(r);
 try {await navigator.clipboard.writeText(text);notice('短谕已复制，不含你的问题。');}
 catch {
  openSheet('复制短谕','<textarea readonly id="copybox" rows="8">'+esc(text)+'</textarea><p class="quiet">浏览器未允许自动复制。选中文字后即可复制。</p>');$('#copybox').select();
 }
}
function showQuestion(){
 openSheet('此刻想问什么？','<form id="question-form"><textarea id="ask-input" rows="4" maxlength="180" placeholder="可以只写几个字，也可以留白。" aria-label="你的问题">'+esc(draft)+'</textarea><p class="quiet">只在本次阅读中显示，不写入记录、链接或剪贴板。</p><button type="submit" class="major wide">写好了</button></form>');
 $('#ask-input').focus();
}
const actions={
 home:()=>{questReset();renderHome()}, catalog:()=>catalog(),journal:()=>journal(),help,lexicon,close:closeSheet,
 draw:takeDraw, question:showQuestion,copy:copyReading,details:showDetails,scenes:showScenes,allSix:showSix,
 mode:key=>{mode=key;renderHome(false);app.querySelector('[data-act=mode][aria-pressed=true]').focus({preventScroll:true})},
 setup:()=>setup(null),edit:()=>setup(active),resetHand:()=>setup(pending.edit?active:null),
 setState:key=>{pending.hand=setState(pending.hand,Number(key[0]),key[1]);showSetup();sheetInner.querySelector('[data-key="'+key+'"]').focus({preventScroll:true})},
 confirmHand:()=>{const {hand,edit}=pending;closeSheet();edit?showReading(hand):enter(hand,'home',true)},
 sample:()=>{closeSheet();enter(examples)},last:()=>{const h=decode(stored.last);if(h)enter(h)},
 flip:()=>showReading(reverse(active),false,'flip'),
 original:()=>showReading(decode(original)),turn:key=>{closeSheet();showReading(decode(key))},
 drawAgain:()=>{mode=read(active).kind==='citadel'?'citadel':'all';if(currentSession) mode=lastDrawMode;takeDraw()},
 back:()=>{questReset();if(from==='journal')journal();else if(from==='catalog')catalog(true);else renderHome()},
 bookmark:()=>{
  const key=code(active);const index=stored.saved.findIndex(s=>s.key===key);
  if(index!==-1)stored.saved.splice(index,1);else stored.saved.unshift({key,time:Date.now()});
  const didSave=save();showReading(active,false,'bookmark');if(didSave)notice(index<0?'已收藏这个方向的短谕。':'已取消收藏。');
 },
 filter:key=>{midFilter=key;document.querySelectorAll('[data-act=filter]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.key===key));renderItems()},
 clearSearch:()=>{midFilter='all';searchTerm='';catalog()},
 openCard:key=>{catalogY=window.scrollY;enter(BOOK.oracles[Number(key)-1].readings[0].order,'catalog')},
 openJournal:key=>enter(decode(key),'journal'),
 shelf:key=>{shelf=key;journal(false);app.querySelector('[data-act=shelf][aria-pressed=true]').focus({preventScroll:true})},
 clean:()=>{const h=shelf==='history';openSheet('清空'+(h?'抽牌记录':'收藏')+'？','<p>当前浏览器的 '+stored[shelf].length+' 条'+(h?'记录':'收藏')+'将被删除，'+(h?'收藏':'抽牌记录')+'会保留。删除后无法撤回。</p><div class="result-controls">'+button('close','取消','basic')+button('confirmClean','确认清空','major')+'</div>')},
 confirmClean:()=>{stored[shelf]=[];if(shelf==='history')stored.last=null;save();closeSheet();journal()}
};
function questReset(){question='';currentSession=false;}
let lastDrawMode=mode;
document.addEventListener('click',ev=>{
 const b=ev.target.closest('button[data-act]');
 if(!b || b.disabled || !Object.hasOwn(actions,b.dataset.act))return;
 if(route==='drawing'){if(!['home','catalog','journal'].includes(b.dataset.act))return;++animId;app.removeAttribute('aria-busy');}
 actions[b.dataset.act](b.dataset.key);
});
document.addEventListener('input',e=>{if(e.target.matches('.search input')){searchTerm=e.target.value;renderItems()}});
sheet.addEventListener('change',e=>{
 if(!e.target.matches('select[data-slot]'))return;
 const i=Number(e.target.dataset.slot),n=Number(e.target.value);
 const k=pending.hand.findIndex(c=>c.no===n);
 if(k>=0)[pending.hand[i],pending.hand[k]]=[pending.hand[k],pending.hand[i]];
 else pending.hand[i]={no:n,state:pending.hand[i].state};
 showSetup();$('#pick'+i).focus({preventScroll:true});
});
sheet.addEventListener('submit',e=>{
 if(e.target.id!=='question-form')return;
 e.preventDefault();draft=$('#ask-input').value.trim().slice(0,180);
 closeSheet();renderHome(false);$('.ask').focus({preventScroll:true});
});
sheet.addEventListener('click',e=>{if(e.target===sheet)closeSheet()});
sheet.addEventListener('close',()=>{if(!sheet.open){sheetInner.replaceChildren();pending=null;}});
function launch(){
 const hand=decode(location.hash.slice(1));
 if(hand)enter(hand);else renderHome(false);
}
$('#sign').innerHTML=logo();
document.querySelectorAll('[data-icon]').forEach(n=>n.innerHTML=icon(n.dataset.icon));
window.addEventListener('hashchange',()=>{animId++;app.removeAttribute('aria-busy');closeSheet();launch();});
launch();
