import test from 'node:test';
import assert from 'node:assert/strict';
import {STATES,CORE,decode,code,checkHand,idOf,direction,reverse,putMiddle,setState,draw,makeReader} from '../src/engine.js';
import {resultSeal} from '../src/art.js';

import {dataset} from '../scripts/load.mjs';
import {VOLUMES,volume,printVolume,volumeOf,volumeIndex} from '../src/engine.js';
const {BOOK:book,SEALS:seals,VOICES:voices,STORIES:stories}=dataset;
const read=makeReader(book,voices,stories);

test('第 01、10、19 谕与卷外篇可由原牌序恢复',()=>{
  for(const [state,no,title] of [['U',1,'折断的叹息之壁'],['R',10,'不落的毁灭圣城'],['X',19,'清风徐来的残垣']]){
    const h=decode('04U-16'+state+'-20U');
    assert.equal(read(h).number,no);
    assert.equal(read(h).title,title);
    assert.equal(read(reverse(h)).title,title);
    assert.equal(read(h).scene,no===10);
    assert.equal(read(reverse(h)).scene,false);
  }
  const outside=decode('09U-12X-17U');
  assert.equal(read(outside).title,'向雨借火的人');
  assert.equal(read(outside).short,book.outside_example.text);
  assert.equal(read(reverse(outside)).short,book.outside_example.reverse_text);
  assert.equal(book.scene_study.views.flatMap(v=>Object.values(v.moments)).length,9);
});
test('圣城卷有 81 个不同牌名、81 幅图记、162 段原文与 648 条相邻关系',()=>{
  const names=new Set(), diagrams=new Set(), lines=new Set(), byId=new Map(book.oracles.map(o=>[o.id,o]));
  for(const [i,page] of book.oracles.entries()){
    const [a,b]=page.readings;
    assert.equal(i+1,page.number);
    assert.deepEqual(b.order, reverse(a.order));
    assert.equal(resultSeal(a.order,seals),resultSeal(b.order,seals));
    diagrams.add(resultSeal(a.order,seals));names.add(page.title);
    for(const line of page.readings){
      const h=line.order, out=read(h);
      assert.equal(out.id,page.id);assert.equal(out.kind,'citadel');assert.equal(out.side,line.direction);
      assert.equal(out.short,line.text);assert.ok(out.text.includes(out.short));assert.equal(out.question,page.question);assert.equal(out.title,page.title);
      assert.equal(h[1].no,page.middle);
      lines.add(out.text);
    }
    const next=new Set();
    for(const x of page.links.state){
      const h=setState(a.order,a.order.findIndex(c=>c.no===x.no),x.state);
      assert.equal(idOf(h),x.target);next.add(x.target);
    }
    for(const x of page.links.middle){
      const h=putMiddle(a.order,x.no);
      assert.equal(idOf(h),x.target); next.add(x.target);
    }
    assert.equal(page.links.state.length,6);assert.equal(page.links.middle.length,2);
    assert.equal(next.size,8);assert.ok(!next.has(page.id));
    for(const k of next)assert.ok(byId.has(k));
  }
  assert.equal(diagrams.size,81);assert.equal(names.size,81);assert.equal(lines.size,162);
});
test('22 张母牌的 249480 种牌序与状态均成对，逐组恰有 81 个身份',()=>{
  assert.equal(voices.flat().length,66);
  assert.deepEqual(book.arcana.map(c=>c.no),Array.from({length:22},(_,i)=>i));
  let groups=0,pairs=0;
  const count={generated:0,vignette:0,extra:0,citadel:0};
  for(let a=0;a<20;a++)for(let b=a+1;b<21;b++)for(let c=b+1;c<22;c++){
    const group=new Set();
    for(const x of STATES)for(const y of STATES)for(const z of STATES){
      const members=[{no:a,state:x},{no:b,state:y},{no:c,state:z}];
      for(const middle of members){
        const [left,right]=members.filter(it=>it!==middle);
        const h=[left,middle,right], back=reverse(h);
        const f=read(h),r=read(back);
        assert.equal(f.side,'A');assert.equal(r.side,'B');
        assert.equal(f.id,r.id);assert.equal(f.question,r.question);assert.equal(f.title,r.title);
        assert.notEqual(f.text,r.text);
        assert.ok(f.text.length>=100&&r.text.length>=100&&f.text.includes('\n\n')&&r.text.includes('\n\n'));
        assert.equal(f.kind,r.kind);count[f.kind]+=2;
        assert.ok(f.text&&r.text&&f.question&&f.title);
        assert.doesNotMatch(f.text+r.text+f.title,/undefined|◇|\[object Object\]/);
        const key=[a,b,c].map((no,i)=>String(no).padStart(2,'0')+[x,y,z][i]).join('.');
        assert.equal(f.id,key+'/m'+String(middle.no).padStart(2,'0'));
        assert.equal(code(decode(code(h))),code(h));
        assert.equal(code(decode(code(back))),code(back));
        group.add(f.id);pairs++;
      }
    }
    assert.equal(group.size,81);groups++;
  }
  assert.equal(groups,1540);assert.equal(pairs,124740);
  assert.deepEqual(count,{citadel:162,extra:2,generated:249302,vignette:14});
});
test('换位保留状态，操作不污染原牌阵',()=>{
  const h=decode('03R-21U-10X');
  assert.equal(direction(h),'A');
  assert.equal(code(putMiddle(h,3)),'21U-03R-10X');
  assert.equal(code(putMiddle(h,10)),'03R-10X-21U');
  assert.equal(code(setState(h,2,'R')),'03R-21U-10R');
  assert.equal(code(reverse(h)),'10X-21U-03R');
  assert.equal(resultSeal(h,seals),resultSeal(reverse(h),seals));
  assert.equal(code(h),'03R-21U-10X');
});
test('拒绝错误编号、重复牌、无效状态和损坏的链接',()=>{
  for(const str of [null,32,{},'','00X-01U-22U','00U-01R-00X','1R-20X-12U','00U-02R-01V','04R-21X-11R#','<script>']){
    assert.equal(decode(str),null);
  }
  assert.equal(checkHand(new Array(3)),false);
  const hand=decode('04R-21X-11R');
  assert.throws(()=>code([]),RangeError);
  assert.throws(()=>putMiddle(hand,6),RangeError);
  assert.throws(()=>setState(hand,-1,'X'),RangeError);
  assert.throws(()=>setState(hand,1,'?'),RangeError);
  assert.throws(()=>draw('bad'),RangeError);
});
test('抽牌不放回，两套抽牌范围独立',()=>{
  assert.equal(code(draw('citadel',()=>0)),'04U-16U-20U');
  assert.equal(code(draw('all',()=>.999999)),'21X-20X-19X');
  for(let i=0;i<500;i++){
    const h=draw();assert.ok(checkHand(h));assert.ok(h.every(c=>CORE.includes(c.no)));
    assert.ok(checkHand(draw('all')));
  }
});

test('四行原句与双向叙事分别保留，切换中牌得到其他神谕',()=>{
 const h=decode('18U-15R-06U'),o=read(h),opposite=read(reverse(h));
 assert.equal(o.title,'不肯退潮的锁链');
 assert.equal(o.title,opposite.title);
 assert.equal(o.side,'B');
 assert.ok(o.text.includes('我深陷其中，却又喜欢这片大海，\n这些锁链是温暖的，它们是我的组成部分。\n如果自由意味着失去你，\n我不要自由，请让我留在这里。'));
 assert.ok(opposite.text.includes('海这么大，我会游向哪里'));
 assert.notEqual(o.title,read(putMiddle(h,6)).title);
 assert.equal(reactivate(h).text,o.text);
 function reactivate(h){
    const g=VOLUMES[volumeIndex.get(volumeOf(h))],v=volume(g,read);
    assert.ok(printVolume(v,book).includes(o.text));
    return v.oracles[o.number-1].readings[1];
 }
});
test('所有卷的导出、牌谱和牌序复现一致，题名与长篇无全文重复',()=>{
 const names=new Set(),texts=new Set();
 for(const ns of VOLUMES){
   const v=volume(ns,read);
   assert.equal(v.oracles.length,81);
   for(const [i,o] of v.oracles.entries()){
     assert.equal(o.number,i+1);
     names.add(o.title);
     for(const r of o.readings){
       assert.equal(volumeOf(r.order),v.group);
       const restored=read(decode(code(r.order)));
       assert.equal(restored.text,r.text);
       assert.equal(restored.short,r.short);
       assert.equal(restored.side,r.direction);
       texts.add(r.text);
     }
   }
 }
 assert.equal(names.size,124740);assert.equal(texts.size,249480);
});
