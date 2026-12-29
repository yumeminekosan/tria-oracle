// 身份属于牌，方向属于本次解读。牌的状态始终跟随编号。
export const STATES = ['U','R','X'];
export const CORE = [4,16,20];
export const pad = n => String(n).padStart(2,'0');
export const stateName = {U:'正位',R:'逆位',X:'转化位'};
export const stateShort = {U:'正',R:'逆',X:'转'};
export function checkHand(h) {
  return Array.isArray(h) && h.length===3 && [0,1,2].every(i=>Object.hasOwn(h,i)) && h.every(c=>c && Number.isInteger(c.no) &&
    c.no>=0 && c.no<22 && STATES.includes(c.state)) && new Set(h.map(c=>c.no)).size===3;
}
export function code(h) {
  if (!checkHand(h)) throw new RangeError('请选择三张不同的牌');
  return h.map(c=>pad(c.no)+c.state).join('-');
}
export function decode(str) {
  if (typeof str!=='string' || !/^\d\d[URX]-\d\d[URX]-\d\d[URX]$/.test(str)) return null;
  const h=str.split('-').map(s=>({no:Number(s.slice(0,2)),state:s[2]}));
  return checkHand(h)?h:null;
}
export function idOf(hand) {
  return code([...hand].sort((a,b)=>a.no-b.no)).replaceAll('-','.')+'/m'+pad(hand[1].no);
}
export const direction = h=>h[0].no<h[2].no?'A':'B';
export const reverse = h=>[h[2],h[1],h[0]];
export function putMiddle(h,n) {
  const i=h.findIndex(c=>c.no===n);
  if(i<0) throw new RangeError('中牌必须在牌阵中');
  const next=h.slice();
  [next[1],next[i]]=[next[i],next[1]];
  return next;
}
export function setState(h,i,state) {
  if(!STATES.includes(state)||!Number.isInteger(i)||i<0||i>2) throw new RangeError('无效牌位');
  return h.map((c,j)=>i===j?{no:c.no,state}:c);
}
export function draw(mode='citadel',rand=Math.random) {
  if(!['citadel','all'].includes(mode)) throw new RangeError('无效牌组');
  const pool=mode==='citadel'?CORE.slice():Array.from({length:22},(_,i)=>i);
  return Array.from({length:3},()=>({
    no:pool.splice(Math.floor(rand()*pool.length),1)[0],
    state:STATES[Math.floor(rand()*3)]
  }));
}

export const VOLUMES=[];
for(let i=0;i<20;i++)for(let j=i+1;j<21;j++)for(let k=j+1;k<22;k++)VOLUMES.push([i,j,k]);
export const groupKey=nos=>nos.slice().sort((a,b)=>a-b).map(pad).join('-');
export const volumeOf=hand=>groupKey(hand.map(c=>c.no));
export const volumeIndex=new Map(VOLUMES.map((g,i)=>[groupKey(g),i]));
export const serial=n=>String(n+1).padStart(4,'0');
const position=c=>STATES.indexOf(c.state);
function localNumber(sorted,middle){
  const block=sorted.findIndex(c=>c.no===middle);
  return 1+block*27+position(sorted[0])*9+position(sorted[1])*3+position(sorted[2]);
}
export const originLabel={citadel:'圣城卷',extra:'卷外篇',vignette:'拾遗篇',generated:'三牌合成'};

// 按两端编号确定同一牌的题名。两向分别写起因、动作和余响。
function compose(sorted,hand,side,voices){
  const rank=c=>3*c.no+position(c);
  const [left,pivot,right]=side==='A'?hand:reverse(hand);
  const a=rank(left),b=rank(pivot),c=rank(right);
  const word=n=>voices[Math.floor(n/3)][n%3];
  const x=word(a),m=word(b),z=word(c);
  const seed=(a*197+b*71+c*419+a*b*13+b*c*7+a*c*31);
  const [first,last]=seed%7<3?[z,x]:[x,z];
  const forms=[
    ()=>m.verb+'的'+first.weather+last.place,
    ()=>first.weather+'中'+m.verb+'的'+last.place,
    ()=>last.place+'里'+m.verb+'的'+first.noun,
    ()=>first.weather+'里'+m.verb+'的'+last.noun,
    ()=>last.place+'外'+m.verb+'的'+first.noun
  ];
  const title=forms[Math.floor(seed/7)%forms.length]();
  const [start,end]=side==='A'?[x,z]:[z,x];
  const motif=(Math.floor(seed/37)%8)^(side==='B'?7:0);
  const opening=(motif&1)?start.opening:start.begin;
  const change=(motif&2)?m.join:m.pass;
  const tail=(motif&4)?end.rest:end.ending;
  const render=s=>s.replaceAll('◇',start.noun).replaceAll('○',end.noun).replaceAll('□',end.place);
  const short=render(opening+change+tail);
  const text=render([start.letter[0]+'\n'+opening,change+'\n'+m.letter[1],tail+'\n'+end.letter[2]].join('\n\n'));
  const question=[m.question,'离开'+last.place+'之前，'+m.question,'如果把目光移回'+first.noun+'，'+m.question][seed%3];
  return {number:localNumber(sorted,pivot.no),title,text,short,question,kind:'generated'};
}
export function makeReader(book,voices,stories=[]) {
  const authored=new Map(book.oracles.map(item=>[item.id,item]));
  if(authored.size!==81 || book.arcana.length!==22 || voices.length!==22) throw new Error('牌谱不完整');
  const extra=book.outside_example;
  const additions=new Map([[idOf(extra.order),{order:extra.order,title:extra.title,a:extra.text,b:extra.reverse_text,question:extra.question,kind:'extra'}]]);
  for(const s of stories){
    const order=decode(s.key),id=idOf(order);
    if(direction(order)!=='A'||authored.has(id)||additions.has(id))throw Error('重复或未按 A 向编排的拾遗篇');
    additions.set(id,{...s,order,kind:'vignette'});
  }
  return function read(hand) {
    const id=idOf(hand), side=direction(hand);
    if(authored.has(id)){
      const page=authored.get(id);
      const line=page.readings.find(r=>r.direction===side);
      if(!line || code(hand)!==code(line.order))throw new Error('牌序与底本不符');
      const [intro,endA,endB]=book.letters[page.number-1];
      const text=[intro,line.text,side==='A'?endA:endB].join('\n\n');
      return {id,side,number:page.number,title:page.title,text,short:line.text,
        question:page.question,kind:'citadel',scene:id===book.scene_study.oracle_id && side===book.scene_study.direction};
    }
    const sorted=hand.slice().sort((a,b)=>a.no-b.no);
    const story=additions.get(id);
    if(story){
      const part=side==='A'?0:2, short=part?story.b:story.a;
      const frame=book.shores[code(story.order)];
      const text=story['long'+side] || [frame[part],short,frame[part+1]].join('\n\n');
      return {id,side,number:localNumber(sorted,hand[1].no),title:story.title,
        text,short,question:story.question,kind:story.kind};
    }
    return {id,side,...compose(sorted,hand,side,voices)};
  };
}

// 界面、离线版与全量导出共用一个枚举器，不为导出重新抽牌。
export function volume(nos,read){
  const key=groupKey(nos),index=volumeIndex.get(key);
  if(index===undefined||!nos.every(n=>Number.isInteger(n)))throw Error('未知牌组');
  const cards=VOLUMES[index];
  const oracles=Array(81);
  for(let m=0;m<3;m++)for(let n=0;n<27;n++){
    const members=cards.map((no,i)=>({no,state:STATES[Math.floor(n/3**(2-i))%3]}));
    const [left,right]=members.filter((_,i)=>i!==m);
    const h=[left,members[m],right],b=reverse(h);
    const {id,number,title,text,short,question,kind}=read(h),other=read(b);
    if(oracles[number-1]||other.id!==id||other.title!==title||other.text===text||other.number!==number)throw Error('卷内编号或方向异常 '+id);
    oracles[number-1]={number,id,title,middle:h[1].no,kind,question,readings:[
      {direction:'A',order:h,text,short},{direction:'B',order:b,text:other.text,short:other.short}
    ]};
  }
  return {format:'tria-oracle/0.21',volume:serial(index),group:key,oracles};
}

export function printVolume(v,book){
  const card=n=>book.arcana[n].name;
  const title=v.group.split('-').map(x=>card(Number(x))).join(' · ');
  const lines=['圣城志 · 三牌生谕　v0.21','卷 '+v.volume+'　'+title,'81 谕　162 篇原文',''];
  for(const o of v.oracles){
    lines.push('第 '+pad(o.number)+' 谕　《'+o.title+'》　'+originLabel[o.kind],o.id,'');
    for(const r of o.readings){
      lines.push((r.direction==='A'?'此端':'彼端')+'　'+r.order.map(c=>card(c.no)+stateName[c.state]).join(' → '),r.text,'','短谕　'+r.short,'');
    }
    lines.push('回问　'+o.question,'','');
  }
  return lines.join('\n');
}
