import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
export const root=fileURLToPath(new URL('../',import.meta.url));
export const read=p=>fs.readFileSync(resolve(root,p),'utf8');
const json=p=>JSON.parse(read(p));
function rows(file,n,count=66){
  const lines=read('data/'+file).trim().split(/\r?\n/).filter(s=>s&&!s.startsWith('#')).map(s=>s.split('|'));
  if(lines.length!==count||lines.some(t=>t.length!==n||t.some(x=>!x.trim())))throw new Error(file+' 需要 '+count+' 行、每行 '+n+' 列');
  return lines;
}
const previous=rows('voices.txt',6), verses=rows('verses.txt',7);
const letters=rows('letters.txt',3);
const terms=previous.map(([noun,,begin,,ending,question],i)=>{
  const [place,weather,verb,opening,join,pass,rest]=verses[i];
  if(!opening.includes('□')||!join.includes('◇')||!join.includes('○')||!pass.includes('◇')||!pass.includes('□')||!rest.includes('◇')) throw Error('意象未衔接 '+i);
  return {letter:letters[i],noun,begin,ending,question,place,weather,verb,opening,join,pass,rest};
});
export const dataset={
  BOOK:{...json('data/citadel-v0.1.json'),letters:rows('city-letters.txt',3,81),shores:json('data/shores.json')}, SEALS:json('data/seal.json'), STORIES:json('data/vignettes.json'),
  VOICES:Array.from({length:22},(_,i)=>terms.slice(3*i,3*i+3))
};
