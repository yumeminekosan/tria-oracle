// 浏览时只实例化一卷。全库查找分批处理，关窗或发起下一次查找立即作废。
const groupTitle=nos=>nos.map(cardName).join(' · ');
const corpusURL='https://github.com/yumeminekosan/tria-oracle/releases/download/v0.21.0/Tria_Oracle_v0.21_corpus.zip';
let selected=volumeIndex.get(groupKey(CORE)),currentBook,catalogY=0;
let groupOffset=0,groupsFound=[],queryId=0,hits=[],hitOffset=0;
function changeVolume(idx,reset=true){
 if(!Number.isInteger(idx)||!VOLUMES[idx])return;
 closeSheet();selected=idx;midFilter='all';searchTerm='';catalogY=0;
 if(reset)catalog();
}
function matchLine(card,query){
 if(!query || card.title.includes(query)||card.question.includes(query)||card.id.toLowerCase()===query)return 0;
 return card.readings.findIndex(x=>x.text.includes(query)||x.short.includes(query)||code(x.order).toLowerCase()===query);
}
function renderItems(){
 const query=searchTerm.trim().toLowerCase();
 const rows=[];
 for(const c of currentBook.oracles){
   if(midFilter!=='all'&&String(c.middle)!==midFilter)continue;
   const match=/^\d+$/.test(query)?(c.number===Number(query)?0:-1):matchLine(c,query);
   if(match===-1)continue;
   const a=c.readings[match].order;
   rows.push(tap('openCard','<div class="thumb">'+resultSeal(a,SEALS)+'</div><small>第 '+pad(c.number)+' 谕'+(match?' · 彼端':'')+'</small><h3>'+esc(c.title)+'</h3><span>'+a.map(x=>cardName(x.no)+stateShort[x.state]).join(' · ')+'</span>',c.number+(match?'B':''),'folio'));
 }
 $('#nItems').textContent=rows.length+' 张神谕 · '+rows.length*2+' 篇原文';
 $('#cards').innerHTML=rows.join('')||'<p class="notfound">本卷没有匹配的神谕。'+button('clearSearch','重置筛选','linkbtn')+'　'+button('fullText','全库查找','linkbtn')+'</p>';
}
function catalog(resume=false){
 const cards=VOLUMES[selected];
 currentBook=volume(cards,read);
 route='catalog';topNav('catalog');updateHash('book-'+currentBook.group);
 const name=groupTitle(cards);
 document.title=name+' · 圣城志';
 app.innerHTML='<section class="listing library">'+headerLine('神谕牌谱　/　卷 '+serial(selected)+' · 1540')+
  '<h1>'+name+'</h1><div class="volume-nav">'+button('prevBook',icon('back',17),'circle','aria-label="上一卷"')+
  button('groups',icon('book',17)+'切换牌组','basic')+button('fullText',icon('search',17)+'全库查找','basic')+
  button('nextBook',icon('arrow',17),'circle','aria-label="下一卷"')+'</div><div class="filterbar">'+
  tabGroup([['all','全部'],...cards.map(n=>[String(n),cardName(n)])],'filter',midFilter,'按中牌选择')+
  '<label class="search">'+icon('search',19)+'<input id="inBook" type="search" aria-label="搜索本卷" maxlength="90" placeholder="在本卷搜牌名、编号或原文" value="'+esc(searchTerm)+'"></label></div>'+
  '<div class="meta"><span id="nItems" aria-live="polite"></span>'+button('saveBook','导出本卷','linkbtn')+
  '<a href="'+corpusURL+'" class="all-download">下载全库</a></div><div id="cards"></div></section>';
 renderItems();focusTop(!resume);if(resume)window.scrollTo(0,catalogY);
}
function saveBook(){
 const f=new Blob(['\uFEFF',printVolume(currentBook,BOOK)],{type:'text/plain;charset=utf-8'});
 const a=document.createElement('a');a.href=URL.createObjectURL(f);
 a.download=currentBook.volume+'_'+currentBook.group+'.txt';document.body.append(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
const windowSize=24;
function paging(offset,size,action){
 return '<div class="list-pages">'+button(action,'上一页','linkbtn','data-key="-1" '+(offset?'':'disabled'))+
 '<span>'+Math.floor(offset/windowSize+1)+' / '+Math.max(1,Math.ceil(size/windowSize))+'</span>'+
 button(action,'下一页','linkbtn','data-key="1" '+(offset+windowSize<size?'disabled':''))+'</div>';
}
function showGroups(){
 openSheet('切换牌组','<label class="search">'+icon('search',18)+'<input id="volumeSearch" type="search" aria-label="查找牌组" placeholder="输入母牌名、卷号或 04-16-20"></label>'+
  '<p class="quiet">可用空格分开牌名，例如「月亮 恶魔 恋人」。</p>'+
  '<div class="quick-books">'+[['04-16-20','圣城卷'],['06-15-18','潮汐卷'],['17-18-19','星月日']].map(([key,name])=>tap('group',name,volumeIndex.get(key),'linkbtn')).join('')+'</div>'+
  '<div id="groupRows"></div>','1,540 卷　／　每卷 81 谕');
 filterGroups('');$('#volumeSearch').focus();
}
function filterGroups(q){
 const terms=q.trim().split(/[\s、，,·＋+→]+/).filter(Boolean);
 groupsFound=VOLUMES.map((ns,i)=>({ns,i,key:groupKey(ns)})).filter(({ns,i,key})=>
 terms.every(t=>/^\d+$/.test(t)?(terms.length>1?ns.includes(Number(t)):i+1===Number(t)):key===t||ns.some(n=>cardName(n).includes(t))));
 groupOffset=0;renderGroups();
}
function renderGroups(){
 $('#groupRows').innerHTML=groupsFound.length?paging(groupOffset,groupsFound.length,'groupPage')+
  groupsFound.slice(groupOffset,groupOffset+windowSize).map(({ns,i})=>tap('group','<small>'+serial(i)+'</small><span>'+groupTitle(ns)+'</span>'+icon(i===selected?'check':'right',16),i,'sequence neighbor')).join('')+
  paging(groupOffset,groupsFound.length,'groupPage'):'<p>找不到这个牌组。试试「隐士 星星」。</p>';
}
function globalSearch(){
 openSheet('全库查找','<form id="searchAll"><label class="search">'+icon('search',18)+'<input id="fullQuery" type="search" aria-label="全库搜索词" value="'+esc(searchTerm)+'" placeholder="牌名、原文片段或牌序" maxlength="120" required></label><button type="submit" class="major">查找</button></form>'+
  '<p id="scanStatus" class="quiet" role="status">在本机搜索 124,740 张神谕的两向原文。</p><div id="matches"></div>','1,540 卷　／　249,480 篇');
 $('#fullQuery').focus();
}
function scanAll(query){
 if(!query)return;
 const myId=++queryId,resultPanel=$('#matches');
 resultPanel.replaceChildren();hits=[];hitOffset=0;let vi=0;
 const work=()=>{
   if(myId!==queryId||!sheet.open||!resultPanel.isConnected)return;
   const started=performance.now();
   do{
    const v=volume(VOLUMES[vi],read);
    for(const c of v.oracles){
      const which=matchLine(c,query);
      if(which!==-1)hits.push([code(c.readings[which].order),c.title,vi,which]);
    }
    vi++;
   }while(vi<VOLUMES.length&&performance.now()-started<18);
   $('#scanStatus').textContent='已查 '+vi+' / 1540 卷，找到 '+hits.length+' 张';
   if(vi<VOLUMES.length)setTimeout(work,0);
   else renderHits();
 };
 work();
}
function renderHits(){
 const nav=paging(hitOffset,hits.length,'hitsPage');
 $('#matches').innerHTML=hits.length?nav+hits.slice(hitOffset,hitOffset+windowSize).map(([key,name,i,side])=>
   tap('hit','<small>'+serial(i)+' · '+(side?'彼端':'此端')+'</small><span>'+esc(name)+'</span>'+icon('right',16),key,'sequence neighbor')).join('')+nav:'<p>没有找到匹配的神谕。</p>';
}
const volumeActions={
 groups:showGroups, fullText:globalSearch,saveBook,
 currentBook:()=>changeVolume(volumeIndex.get(volumeOf(active))),
 prevBook:()=>changeVolume((selected+VOLUMES.length-1)%VOLUMES.length),
 nextBook:()=>changeVolume((selected+1)%VOLUMES.length),
 group:key=>changeVolume(Number(key)),
 groupPage:key=>{groupOffset+=windowSize*Number(key);renderGroups();sheet.scrollTop=0;},
 hitsPage:key=>{hitOffset+=windowSize*Number(key);renderHits();sheet.scrollTop=0;},
 hit:key=>{const hand=decode(key);changeVolume(volumeIndex.get(volumeOf(hand)),false);enter(hand,'catalog')},
 openCard:key=>{
   const b=key.endsWith('B');
   const item=currentBook.oracles[parseInt(key,10)-1];
   catalogY=window.scrollY;enter(item.readings[b?1:0].order,'catalog');
 }
};
