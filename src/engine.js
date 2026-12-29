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
export function makeReader(book,voices) {
  const authored=new Map(book.oracles.map(item=>[item.id,item]));
  if(authored.size!==81 || book.arcana.length!==22 || voices.length!==22) throw new Error('牌谱不完整');
  const extra=book.outside_example;
  const otherKey=idOf(extra.order);
  return function read(hand) {
    const id=idOf(hand), side=direction(hand);
    if(authored.has(id)){
      const page=authored.get(id);
      const line=page.readings.find(r=>r.direction===side);
      if(!line || code(hand)!==code(line.order))throw new Error('牌序与底本不符');
      return {id,side,number:page.number,title:page.title,text:line.text,
        question:page.question,kind:'citadel',scene:id===book.scene_study.oracle_id && side===book.scene_study.direction};
    }
    if(id===otherKey) return {id,side,number:null,title:extra.title,
      text:code(hand)===code(extra.order)?extra.text:extra.reverse_text,question:extra.question,kind:'extra'};
    // 其他组合沿用三位语法。端点依编号排进题名，两向短文各按实际抽出顺序读。
    const [start,turn,echo] = hand.map(c=>voices[c.no][STATES.indexOf(c.state)]);
    const [first,last] = side==='A'?[start,echo]:[echo,start];
    const title=turn[1]+'的'+first[0]+'与'+last[0];
    const text=start[2]+turn[3].replaceAll('◇',start[0])+echo[4].replaceAll('◇',start[0]);
    return {id,side,number:null,title,text,question:turn[5],kind:'study'};
  };
}
