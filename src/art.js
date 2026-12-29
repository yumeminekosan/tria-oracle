// 线刻版画由牌号、牌态与中牌决定。所有标记均为本地 SVG。
const ink='#103f40', gold='#d2b477', cream='#fff0c5', vermilion='#a4472c';
const e=(tag,params,body='')=>'<'+tag+' '+params+'>'+body+'</'+tag+'>';
const g=(transform,body,extra='')=>e('g','transform="'+transform+'" '+extra,body);
const path=(d,fill='none',s='',w=1,ex='')=>'<path d="'+d+'" fill="'+fill+'" '+(s?'stroke="'+s+'" ':'')+'stroke-width="'+w+'" '+ex+'/>';
const circ=(x,y,r,fill='none',s='',w=1,ex='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" '+(s?'stroke="'+s+'" ':'')+'stroke-width="'+w+'" '+ex+'/>';
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const skyStar=(x,y,r,c)=>g('translate('+x+' '+y+') scale('+r/10+')',path('M0-12Q1-1 8 0Q1 1 0 12Q-1 1-8 0Q-1-1 0-12',c,'none'));
const spokes=(x,y,r,R,count,c,width=.55)=>g('translate('+x+' '+y+')',seq(count,i=>path('M0 -'+r+'V-'+(i%4?i%2?R*.9:R*.97:R),'none',c,width,'transform="rotate('+i*360/count+')"')));
const svg=(view,body,extra='')=>e('svg','xmlns="http://www.w3.org/2000/svg" viewBox="'+view+'" aria-hidden="true" fill="none" stroke-linejoin="round" stroke-linecap="round" '+extra,body);
function rand(seed){let n=seed;return ()=>((n=(1664525*n+1013904223)>>>0)/4294967296)}
const icons={
 book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15M6 9l3 1m6 0 3-1',
 save:'M6 4a1 1 0 011-1h10a1 1 0 011 1v17l-6-4-6 4Z',
 history:'M3 10a9 9 0 119 11 9 9 0 01-8.5-6M3 4v6h6m3-3v6l4 2',
 menu:'M4 7h16M4 12h16M4 17h16',
 help:'M21.5 12a9.5 9.5 0 11-19 0 9.5 9.5 0 0119 0ZM9 9a3 3 0 115 2.25Q12 12.5 12 14m0 3v.2',
 back:'M20 12H4m7-7-7 7 7 7',
 arrow:'M4 12h16m-7-7 7 7-7 7',
 copy:'M8 8h12v13H8Zm-4 8V3h12',
 again:'M4 11a8 8 0 118 9 8 8 0 01-7-4M4 4v7h7',
 swap:'M3 8h17l-4-4m5 12H4l4 4',
 close:'M5 5l14 14M5 19 19 5',
 down:'M6 9l6 6 6-6',right:'M9 5l7 7-7 7',
 pen:'M4 16L16 4q2-2 4 0t0 4L8 20l-5 1Zm10-10 4 4',
 star:'M12 1c0 7-3 10-10 11 7 1 10 4 10 11 0-7 3-10 10-11C15 11 12 8 12 1Zm7 0v5m-2.5-2.5h5',
 hand:'M8 6h9v15H8zM5 19 1 6l4-1M20 18l3-13-4-1',
 search:'M17 10a7 7 0 11-14 0 7 7 0 1114 0Zm-2 5 6 6',
 tune:'M2 7h4m4 0h12M2 17h12m4 0h4M10 7a2 2 0 11-4 0 2 2 0 114 0Zm8 10a2 2 0 11-4 0 2 2 0 114 0Z',
 cross:'M4 12h16M12 4v16',check:'M4 13l5 5L20 6',grid:'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z'
};
export function icon(name,size=20,filled=false){
 return svg('0 0 24 24',path(icons[name],filled?'currentColor':'none','currentColor',1.7),'width="'+size+'" height="'+size+'"');
}
export function logo(){
 return svg('0 0 48 48',path('M2 42H46M5 39V20L12 15V39M36 39V15L43 20V39M15 39V24Q15 15 24 12Q33 15 33 24V39M20 39V29Q20 22 24 21Q28 22 28 29V39M9 14V10M39 14V10','none',ink,2.2)+skyStar(24,6,5,vermilion)+path('M19 42L24 34L29 42Z',vermilion,'none'));
}
const roman=['0','I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI','XVII','XVIII','XIX','XX','XXI'];
// 每张母牌的几何简记，画在全牌组的合成图记中。
const marks=[
 'M3 32h15v-6h9v-9h10M11 20V7m-5 4 5-5 5 5m10-3h6m-3-3v6',
 'M4 17h32M8 17v16m24-16v16M15 12l9-8m-9 23q-8 0-6-4c3-6 14 8 18 3s-4-7-10-2',
 'M8 5v30M32 5v30M25 8a11 11 0 1 0 3 18 11 11 0 0 1-3-18',
 'M20 34V12M20 29Q6 29 5 16q14 1 15 13M20 24Q35 24 36 9 21 10 20 24M20 13Q10 7 20 3q10 4 0 10',
 'M5 27 2 8l11 9 7-14 7 14 11-9-3 19ZM6 32H34M20 18l3 4-3 3-3-3Z',
 'M20 3v23m-8-17h16m-18 6h20M5 35l15-9 15 9M10 28l20 0',
 'M2 8a10 10 0 0 0 19 0Zm17 0a10 10 0 0 0 19 0ZM12 15v14m16-14v14M5 30h14m2 0h14',
 'M4 24h28L37 8H11ZM11 15 4 6M13 31a4 4 0 1 1-8 0 4 4 0 118 0m20 0a4 4 0 1 1-8 0 4 4 0 118 0',
 'M8 8L2 6l4 13 4 9 10 7 10-7 4-9 4-13-8 2-10-5ZM10 16l5 3m15-3-5 3M16 23l4 3 4-3M20 26v4',
 'M13 9Q20-3 27 9M7 13l13-5 13 5-4 19H11ZM9 16h22M13 35h14M20 19l3 5-3 4-3-4Z',
 'M35 20a15 15 0 1 1-30 0 15 15 0 1130 0M5 20h30M20 5v30M9 9l22 22M9 31 31 9',
 'M20 3v31M11 34h18M3 10h34M9 10 2 23q7 7 14 0ZM31 10l-7 13q7 7 14 0ZM2 23h14m8 0h14',
 'M20 28V8q0-7 6-3M4 16q16 20 32 0M4 16l16 16 16-16M20 32v5',
 'M5 8l8-5 22 19-9 12L4 15ZM12 18l8-9M20 16l7 6m-10-2 5 4',
 'M4 6h13l-3 10H7ZM25 24h12l-3 10h-6ZM11 19c0 12 9-9 19 1M16 23c5 0 8-5 9-1',
 'M9 15V9a11 11 0 0 1 22 0M5 15h30v20H5ZM20 26v4m3-7a3 3 0 1 0-6 0 3 3 0 106 0',
 'M5 35h30M10 34V8h5v5h6V8h8v26M26 3 16 20h7l-7 14',
 'M20 1l4 12 12-5-7 10 10 6-13 1-6 14-4-14-15-1 11-6-8-10 13 5Z',
 'M24 4a16 16 0 1 0 12 24A17 17 0 0 1 24 4Zm5 5v10m-5-5h10',
 'M30 20a10 10 0 1 0-20 0 10 10 0 1020 0M20 2v5m0 26v5M2 20h5m26 0h5M7 7l4 4m18 18 4 4M7 33l4-4m18-18 4-4',
 'M7 28Q13 24 12 15a8 9 0 1 1 16 0Q27 24 33 28ZM16 31q4 8 8 0M20 6V2M6 10q-5 6-1 11m29-11q5 6 1 11',
 'M36 20a16 16 0 1 1-32 0 16 16 0 1132 0M4 20h32M9 10q11 5 22 0M9 30q11-5 22 0M20 4q-14 16 0 32 14-16 0-32'
];
export function glyph(n,color='currentColor'){
 return svg('0 0 40 40',path(marks[n],'none',color,1.65));
}
function arc(x,y,r,w=1,col=gold){
 return path('M'+(x-r)+' 310V'+y+'a'+r+' '+r+' 0 0 1 '+(2*r)+' 0V310','none',col,w);
}
function landscape(seed=2){
 const random=rand(550*seed+129);
 return seq(4,layer=>{
  const x0=-8, w=16;
  const chain=Array.from({length:18},(_,i)=>[x0+i*w,Math.round(208+layer*21-Math.abs(i-8)*4+random()*32)]);
  let body='M'+chain.map(a=>a.join(' ')).join('L')+'V360H0Z';
  return path(body,['#285956','#204b49','#113b3b','#0a2e31'][layer],gold,.9)
   +chain.slice(0,-1).map(([x,y],i)=>{
    const y2=chain[i+1][1];
    return seq(7,j=>{const ax=x+w*j/7,ay=y+(y2-y)*j/7;
      return path('M'+ax+' '+(ay+1)+'l'+(y2>y?-5:5)+' '+(6+random()*26),'none',gold,.6,'opacity="'+(y2>y?.65:.25)+'"')});
   }).join('');
 });
}
function ancientTown(seed){
 const rnd=rand(seed*111+32);
 return seq(17,i=>{
  const x=i*13+7,y=207+Math.floor(rnd()*35);
  let peak=5+rnd()*18;
  return g('translate('+x+' '+y+')',path('M0 47V0L6 -'+peak+' 13 0V47',ink,gold,.8)+path('M2 1h8M3 3v29M5 3v34M7 7h3v5H7Z M7 17h3v4H7Z',gold,gold,.55));
 });
}
function throne(){
 const col='#163c3c';
 return spokes(118,131,41,88,92,gold,.65)+circ(118,131,43,'none',gold,.8)+circ(118,131,38,cream,'none')
  +g('translate(66 92)',path('M10 68L0 16 29 36 52 0 75 36 104 16 94 68Z',col,gold,1.7)+
    path('M13 57H91M17 53l-9-24 22 15 22-34 22 34 22-15-9 24M15 63H90 M23 52l-6-12 13 9 22-33 22 33 12-8-5 12M52 23l9 16-9 13-9-13Z',col,gold,1.3)+
    skyStar(52,39,6,cream)+[13,27,40,52,64,77,91].map(x=>circ(x,60,1.4,cream,'none')).join('')+[0,52,104].map(x=>circ(x,x===52?0:16,2.6,cream,gold)).join(''))
  +path('M90 160h56l8 6H82Z M86 169h64l4 6H82Z M89 176v46h58v-46 M81 222h74v8H81Z',col,gold,1)
  +seq(7,i=>path('M'+(92+i*8)+' 179v40m3-40v40','none',gold,.8))
  +path('M78 230h80v5H78ZM76 238h84v10H76Z',col,gold,1);
}
function tower(){
 return spokes(118,126,57,91,108,gold,.55)+circ(118,126,62,'none',gold,.7)+circ(118,126,56,'#e3bb76','none')
  +seq(27,i=>{const y=76+i*3.8,w=Math.sqrt(56*56-(y-126)**2);return path('M'+(118-w)+' '+y+'h'+2*w,'none',ink,.5,'opacity=".36"')})
  +path('M97 244V151h-4v-12h8V103h4l13-43 13 43h4v36h9v12h-5v93Z',ink,cream,1.25)
  +path('M118 47v49M105 102h26M98 109h40M98 112h40M93 141h50M93 145h50M93 151h50M96 163h44M96 207h44M96 211h44M103 139v-15q2-6 5 0v15m6 0v-17q4-8 8 0v17m6 0v-15q2-6 5 0v15','none',gold,1.1)
  +skyStar(118,49,6,cream)
  +[71,145].map(x=>g('translate('+x+' 155)',path('M0 84V22H3V4H7L13-22 19 4H23V22H26V84Z',ink,gold,1)+path('M0 22h26M0 27h26M2 3h22M6 1l7-23L20 1ZM10 9h5v10h-5ZM8 60V39Q13 29 18 39V60Z',gold,gold,1.1)+path('M13-21V1M2 65h22M8 67v16M18 67v16','none',gold,.85))).join('')
  +path('M101 243v-19q17-24 34 0v19M104 243v-17q14-22 28 0v17M109 200v-22q9-15 18 0v22Z',ink,gold,1.1)
  +path('M114 197V177q4-8 8 0v20Z M111 242v-15q7-10 14 0v15Z',cream,'none')
  +seq(13,i=>path('M'+(105-i*3.8)+' '+(242+i*3.25)+' h'+(26+i*7.6),'none',i<3?cream:gold,1));
}
function bell(){
 return circ(118,144,63,'none',gold,.8)+circ(118,144,59,'none',gold,.65,'stroke-dasharray="1 3"')
  +path('M118 36v48 M110 62l8-12 8 12-8 12Z','none',gold,1.5)+circ(118,89,8,'none',cream,2)
  +path('M62 181Q83 171 82 139C82 82 154 82 154 139Q153 171 174 181L174 188H62Z',ink,cream,2)
  +path('M67 179H169M78 172h80M82 166h72M90 120h56M97 112h42M114 98c-17 6-26 14-26 47M106 119q-14 16-11 42M86 153l6 6M145 121q0 39 12 50M108 189q10 23 20 0',gold,gold,1.2)
  +path('M104 144l14-19 14 19-14 19Z','none',gold,1.25)+skyStar(118,144,9,cream)
  +seq(5,i=>path('M'+(74-i*6)+' '+(194+i*6)+'q'+(44+i*6)+' '+(37+i*3)+' '+(88+i*12)+' 0','none',gold,i==1?1.5:.75));
}
const ornament=(x,y,r=0)=>g('translate('+x+' '+y+') rotate('+r+')',path('M0 36V0H36M4 28V4H28M1 24Q25 25 24 1M6 6L19 10 10 19Z','none',gold,.9)+skyStar(12,12,5,cream));
function frame(base,mark,seed,full=false){
 const rnd=rand(seed+26);
 const stars=seq(80,()=>{let x=25+rnd()*186,y=44+rnd()*192;return ((x-118)**2+(y-142)**2>10000&&y<143)?'':circ(x,y,.3+rnd()*.75,cream,'none')});
 return svg('0 0 236 364',
  '<rect width="236" height="364" rx="10" fill="#102f31"/><rect x="6" y="6" width="224" height="352" rx="6" stroke="'+gold+'" fill="#164443"/><rect x="11" y="11" width="214" height="342" rx="3" stroke="'+gold+'" stroke-width=".7" fill="#102f31"/>'+
  '<svg x="12" y="12" width="212" height="340" viewBox="12 12 212 340" overflow="hidden">'+
  path('M16 310V142a102 102 0 0 1 204 0V310Z','#194745','none')+
  stars+arc(118,142,100,1.2)+arc(118,142,96,.6)+landscape(seed).replace(/<path /g,'<path opacity=".72" ')+
  (full?'':ancientTown(seed))+base+
  seq(4,i=>path('M12 '+(288+i*5)+' Q118 '+(246+i*4)+' 224 '+(288+i*5),'#102f31',gold,.95))+
  path('M12 309Q118 263 224 309V352H12Z','#102f31',gold,1)+
  '<text x="118" y="328" text-anchor="middle" font-size="'+(mark.length>4?13:16)+'" letter-spacing="2.5" fill="'+cream+'" stroke="none" font-family="TriaSong,serif">'+mark+'</text>'+
  skyStar(118,291,8,cream)+skyStar(48,316,5,gold)+skyStar(188,316,5,gold)+'</svg>'+
  ornament(12,12)+ornament(224,12,90)+ornament(224,352,180)+ornament(12,352,270)
  +skyStar(48,60,6,gold)+skyStar(188,60,6,gold)+skyStar(60,107,5,cream)+skyStar(176,107,5,cream)
  +path('M49 26H86M150 26H187','none',gold,.8)+
  '<text x="118" y="31" text-anchor="middle" font-size="16" letter-spacing="2" fill="'+cream+'" stroke="none" font-family="Georgia,serif">'+(full?['I','II','III'][seed-1]:roman[[4,16,20][seed-1]])+'</text>');
}
const cache=new Map();
export function tarotArt(index,full=false){
 const id=index+'-'+full;
 if(cache.has(id))return cache.get(id);
 const plates=[throne,tower,bell];
 const marks=['皇帝','高塔','审判'];
 const role=['起因','转折','余响'];
 const face=full?
   spokes(118,149,48,90,84,gold)+circ(118,149,54,'none',gold)+circ(118,149,46,gold,'none')+
   (index===1?skyStar(118,149,37,ink):index===0?circ(133,136,40,'#194745','none')+skyStar(138,128,12,cream):circ(118,149,32,ink,gold)+circ(118,149,20,cream,'none'))
   :plates[index]();
 const art=frame(face,full?role[index]:marks[index],index+1,full);
 cache.set(id,art);return art;
}
export function resultSeal(hand,parts){
  const d=Object.fromEntries(hand.map(c=>[c.no,c.state]));
  if([4,16,20].every(n=>d[n])){
    const mark=n=>parts[n][d[n]].replaceAll('#153e44',n===hand[1].no?vermilion:ink);
    return (parts.a+mark(16)+parts.b+mark(16)+parts.c+mark(4)+mark(20)+parts.end)
      .replace('<svg ','<svg aria-hidden="true" ').replaceAll('#f8f4e9','#faf6eb');
  }
  const ends=[hand[0],hand[2]].sort((a,b)=>a.no-b.no);
  return svg('0 0 400 165',circ(200,85,76,'none',gold,.7,'stroke-dasharray="1 4"')+
    spokes(200,85,49,70,64,gold)+path('M33 85H367M46 90H354','none',gold,.8)+
    [ends[0],hand[1],ends[1]].map((o,i)=>{
      const x=200+(i-1)*109,r=i===1?47:32,k=r/30,cc=i===1?vermilion:ink;
      return circ(x,85,r+6,'#faf6eb',cc,1.3)+circ(x,85,r+2,'none',gold)+
      g('translate('+x+' 85) rotate('+(o.state==='R'?180:0)+') scale('+k+') translate(-20 -20)',path(marks[o.no],'none',cc,1.4))+
      (o.state==='X'?skyStar(x,85+r+9,10,vermilion)+skyStar(x,85-r-9,10,vermilion):'');
    }).join('')+skyStar(16,85,6,vermilion)+skyStar(384,85,6,vermilion));
}
export function sky(){
  const rnd=rand(148);
  return svg('0 0 1100 600',circ(550,316,291,'none',gold,.8)+circ(550,316,280,'none',gold,1,'stroke-dasharray="1 6"')+circ(550,316,244,'none',gold,.65)+
    seq(56,()=>{let x=55+rnd()*990,y=90+rnd()*390;return skyStar(x,y,1+rnd()*3.8,gold)})+
    [[148,324,10],[221,170,11],[811,107,7],[893,390,12],[966,254,8],[694,51,8],[324,103,6]].map(a=>skyStar(...a,'#b18a49')).join('')+
    path('M95 362L148 324 221 354 279 294M811 107L898 194 966 254 991 187','none',gold,.9)+
    [[95,362],[221,354],[279,294],[898,194],[991,187]].map(([x,y])=>circ(x,y,3,'#f6f1e6',gold)).join(''));
}
export function horizon(){
 const rnd=rand(72);
 const hill=(points)=>'M'+points.map(x=>x.join(' ')).join('L');
 return svg('0 0 1600 280',seq(4,k=>{
   const p=Array.from({length:101},(_,i)=>{
     const x=i*16,dist=Math.abs(i-50)/50,y=262-dist*(170-27*k)+Math.sin(i/4+k)*14+Math.sin(i/2+k)*6+rnd()*15;
     return [x,Math.round(y)];});
   return path(hill(p)+'V290H0Z','#f7f3e9','#ac976f',1)+
    seq(6,j=>path(hill(p.map(([x,y])=>[x,Math.round(y+(j+1)*(2.9+rnd()*1.5))])),'none','#ac976f',.55));
 }),'preserveAspectRatio="none"');
}
