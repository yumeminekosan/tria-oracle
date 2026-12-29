import fs from 'node:fs';
import {join} from 'node:path';
import {dataset,root} from './load.mjs';
import {VOLUMES,makeReader,volume,originLabel,stateName,printVolume,code} from '../src/engine.js';
const {BOOK,STORIES,VOICES}=dataset;
const read=makeReader(BOOK,VOICES,STORIES);
const target=join(root,'dist','Tria_Oracle_v0.21_corpus');
for(const d of ['json','txt'])fs.mkdirSync(join(target,d),{recursive:true});
const index={version:'0.21.0',language:'zh-Hans',states:stateName,sources:originLabel,arcana:BOOK.arcana,volumes:[]};
const ids=new Set(),titles=new Set(),texts=new Set(),orders=new Set(),sources={};
const save=(name,body)=>fs.writeFileSync(join(target,name),body);
function unique(set,value) {
  if(!value||set.has(value)||/[◇○□]|undefined/.test(value))throw Error('缺失、重复或未展开的内容 '+value);
  set.add(value);
}
for(const g of VOLUMES){
  const v=volume(g,read), name=v.volume+'_'+v.group;
  for(const o of v.oracles){
    unique(ids,o.id); unique(titles,o.title);
    sources[o.kind]=(sources[o.kind]||0)+1;
    for(const line of o.readings){
      unique(orders,code(line.order));unique(texts,line.text);
    }
  }
  index.volumes.push({volume:v.volume,group:v.group,cards:g.map(n=>BOOK.arcana[n].name),json:'json/'+name+'.json',txt:'txt/'+name+'.txt'});
  save('json/'+name+'.json',JSON.stringify(v)+'\n');
  save('txt/'+name+'.txt','\uFEFF'+printVolume(v,BOOK));
}
index.counts={volumes:index.volumes.length,oracles:ids.size,titles:titles.size,readings:texts.size,orders:orders.size,sources};
if(index.volumes.length!==1540||ids.size!==124740||orders.size!==249480)throw Error('全量牌库缺卷');
save('index.json',JSON.stringify(index,null,2)+'\n');
save('index.txt','\uFEFF圣城志 · 三牌生谕　v0.21\n\n1,540 卷　124,740 谕　249,480 篇原文\n\n先按下面的卷号查找 txt 目录内的原文，也可读取 json 目录下同名的结构化记录。每卷有 81 张神谕，每张有两篇原文。牌序决定叙述方向，正、逆、转是每张母牌的状态。\n圣城卷与卷外篇保留 v0.1 底本，拾遗篇为本版专写，三牌合成由固定的意象及叙事规则生成，句式会复用。\n\n'+index.volumes.map(v=>v.volume+'　'+v.group+'　'+v.cards.join(' · ')).join('\n')+'\n');
save('nine-scenes.json',JSON.stringify(BOOK.scene_study,null,2)+'\n');
console.log(index.counts);
