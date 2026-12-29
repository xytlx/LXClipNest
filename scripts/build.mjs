import addFinder from '../workspace.cjs';
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const read = path => readFileSync(path,'utf8').replaceAll('\r\n','\n')
const version=JSON.parse(read('package.json')).version
const script=["'use strict';", ...['locale.js','core.mjs','examples.js','app.js'].map(file=>read('src/'+file).replace(/^import .*;$/gm,'').replace(/^export /gm,''))].join('\n')
if(/<\/script/i.test(script)) throw Error('Inline script terminator')
const hash=createHash('sha256').update(script).digest('base64')
let html=read('src/index.html')
  .replace('@@VERSION@@',version)
  .replace('@@HASH@@',hash)
  .replace('@@LICENSE@@',()=>read('LICENSE'))
  .replace('@@CSS@@',()=>read('src/style.css'))
  .replace('@@SCRIPT@@',()=>script)
const out='LXClipNest.html'
html = addFinder(html);
if(process.argv.includes('--check')){
  if(read(out)!==html) throw Error('Stale HTML. Run node scripts/build.mjs')
}else writeFileSync(out,html)
console.log(out,version,Buffer.byteLength(html),'bytes')
