import {lx} from './locale.js';
// Version 1 stores current values plus revision IDs, never the contents of old revisions.
export const MAX_BYTES = 4 * 1024 * 1024
const uuid = () => crypto.randomUUID()
const isId = s => typeof s === 'string' && /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(s)
const object = v => v && typeof v === 'object' && !Array.isArray(v)
const text = (s,n) => typeof s === 'string' && s.length <= n && !!s.trim()
const simple = (s,n) => text(s,n) && !/[\r\n]/.test(s)
const fields = x => ({title:x.title,language:x.language,author:x.author,tags:x.tags,note:x.note,code:x.code})

function requireValid(ok,msg=lx("Missing or invalid snippet fields. Use an original LXClipNest export.","片段数据不完整或格式不符。请使用 LXClipNest 导出的原始文件。")){
  if(!ok) throw new Error(msg)
}

function clean(x){
  requireValid(object(x) && isId(x.id) && isId(x.rev) && typeof x.deleted === 'boolean')
  requireValid(Array.isArray(x.ancestors) && x.ancestors.every(isId) &&
    new Set([...x.ancestors,x.rev]).size === x.ancestors.length+1)
  requireValid(typeof x.updatedAt === 'string' && Number.isFinite(Date.parse(x.updatedAt)) &&
    new Date(x.updatedAt).toISOString() === x.updatedAt)
  const head={id:x.id,rev:x.rev,ancestors:x.ancestors,updatedAt:x.updatedAt,deleted:x.deleted}
  if(!x.deleted){
    requireValid(simple(x.title,96) && simple(x.language,32) && simple(x.author,48),
      lx("Add a title, language and author. Limits are 96, 32 and 48 characters.","请填写标题、语言和作者。最多分别为 96、32 和 48 个字符。"))
    requireValid(Array.isArray(x.tags) && x.tags.length<=12 &&
      x.tags.every(t=>simple(t,24) && !/[,，]/.test(t)) && new Set(x.tags).size===x.tags.length,
      lx("Use up to 12 distinct tags of up to 24 characters each.","最多填写 12 个不重复的标签，每个不超过 24 个字符。"))
    requireValid(typeof x.note==='string' && x.note.length<=4000 && text(x.code,65536),
      lx("Enter valid code up to 65,536 characters. Notes can be up to 4,000 characters.","请填写有效代码，最多 65536 个字符。使用说明最多 4000 个字符。"))
    Object.assign(head,fields(x))
  }
  requireValid(Object.keys(head).length===Object.keys(x).length)
  return head
}

function documentV1(entries){
  requireValid(Array.isArray(entries))
  requireValid(entries.length<=1000,lx("Limit each library to 1,000 records, including deletions. Start another library.","每个库最多 1000 条记录（含删除标记）。请将新内容分库存放。"))
  const list=entries.map(clean)
  requireValid(new Set(list.map(x=>x.id)).size===list.length,lx("Duplicate snippet IDs. Export again.","文件中有重复的片段编号。请重新导出。"))
  return {format:'LXClipNest',version:1,entries:list}
}
function checkSize(s){
  requireValid(new TextEncoder().encode(s).length<=MAX_BYTES,lx("File exceeds 4 MiB. Reduce the file or split your library.","文件超过 4 MiB，无法处理。请缩小片段或分库。"))
}
export function serialize(entries){
  const s=JSON.stringify(documentV1(entries),null,2)+'\n'
  checkSize(s)
  return s
}
export function parse(s){
  checkSize(s)
  let doc
  try { doc=JSON.parse(s) } catch { throw new Error(lx("Unreadable JSON. Choose a complete .snippets.json export.","无法读取 JSON。请检查文件是否完整，并选择导出的 .snippets.json 文件。")) }
  requireValid(object(doc) && ['SnippetShelf','XytlxClipNest','LXClipNest'].includes(doc.format),lx("Select a .snippets.json file exported by LXClipNest.","这不是 LXClipNest 片段库。请选择导出的 .snippets.json 文件。"))
  requireValid(doc.version===1,lx("Unsupported version. Open with a compatible LXClipNest release.","不支持此文件版本。请使用支持该版本的 LXClipNest。"))
  requireValid(Object.keys(doc).length===3)
  const {entries}=documentV1(doc.entries)
  serialize(entries) // A compact input must also fit after canonical export.
  return entries
}

export function change(previous,data,other=null){
  const lineage=[previous,other].filter(Boolean).flatMap(x=>[...x.ancestors,x.rev])
  return clean({id:previous?.id??uuid(),rev:uuid(),ancestors:[...new Set(lineage)],
    updatedAt:new Date().toISOString(),deleted:!data,...(data?fields(data):{})})
}
export function undoChange(entries,previous,id){
  return entries.map(x=>x.id===id?change(x,previous):x)
}

export function matches(x,query,language,tag){
  if(x.deleted || (language && x.language!==language) || (tag && !x.tags.includes(tag))) return false
  const haystack=[x.title,x.author,x.language,x.note,...x.tags,x.code].join('\n').toLowerCase()
  return query.trim().toLowerCase().split(/\s+/).every(word=>haystack.includes(word))
}

// Clocks are for display only. Require the full known ancestry on a fast forward.
function classify(local,remote){
  if(!local) return 'new'
  const broken=lx("Content or history differs for the same revision. Export from a trusted source without manual changes.","相同修订的内容或历史不一致。请从可信来源重新导出，不要手改文件。")
  if(local.rev===remote.rev){
    requireValid(JSON.stringify(clean(local))===JSON.stringify(clean(remote)),broken)
    return 'same'
  }
  const descends=(a,b)=>{
    const chain=new Set(a.ancestors)
    if(!chain.has(b.rev)) return false
    requireValid(b.ancestors.every(rev=>chain.has(rev)),broken)
    return true
  }
  if(descends(remote,local)) return remote.deleted?'delete':'update'
  if(descends(local,remote)) return 'old'
  return 'conflict'
}
export function review(entries,incoming){
  const current=new Map(entries.map(x=>[x.id,x]))
  return incoming.map(remote=>{
    const local=current.get(remote.id)
    return {kind:classify(local,remote),local,remote}
  })
}

export function merge(entries,plan,choices){
  const out=new Map(entries.map(x=>[x.id,x]))
  for(const {kind,local,remote} of plan){
    const id=remote.id
    if(kind==='new'||kind==='delete'||kind==='update') out.set(id,remote)
    if(kind!=='conflict') continue
    const action=choices[id]
    requireValid(['local','remote','both'].includes(action),lx("Choose how to resolve each conflict.","每处冲突都要选择保留方式。"))
    let chosen=action==='remote'?remote:local
    if(action==='both'){
      requireValid(!local.deleted || !remote.deleted)
      // With a deletion preserve the tombstone under its old ID and fork the live text.
      if(remote.deleted) chosen=remote
      const copy=change(null,chosen===local?remote:local)
      out.set(copy.id,copy)
    }
    out.set(id,change(local,chosen.deleted?null:chosen,remote))
  }
  const result=[...out.values()]
  serialize(result)
  return result
}
