import fs from 'node:fs';
import {resolve} from 'node:path';
import vm from 'node:vm';
import {root,read,dataset} from './load.mjs';
const data=Object.entries(dataset).map(([n,value])=>'const '+n+'='+JSON.stringify(value).replaceAll('<','\\u003c')+';').join('\n');
const script='(()=>{\n"use strict";\n'+data+'\n'+['engine','art','catalog','app'].map(f=>read('src/'+f+'.js').replace(/^export /gm,'')).join('\n')+'\n})();';
new vm.Script(script);
const font=fs.readFileSync(resolve(root,'src/TriaSong.woff2')).toString('base64');
const style=read('src/style.css').replace('FONT_DATA',font);
const html=read('src/page.html').replace('/*TRIA_STYLE*/',()=>style).replace('/*TRIA_PROGRAM*/',()=>script).replace('</head>',()=>'<!--\n'+read('licenses/OFL.txt').replaceAll('--','- -')+'\n-->\n</head>');
if(/<script\b[^>]+src=/.test(html)||html.match(/<\/script>/gi)?.length!==1)throw new Error('unexpected scripts');
if(process.argv.includes('--check')){
 if(read('index.html')!==html)throw new Error('请先执行 npm run build');
}else fs.writeFileSync(resolve(root,'index.html'),html);
console.log('v0.21.0 · standalone UTF-8 page · '+Buffer.byteLength(html)+' bytes');
