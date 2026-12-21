import { test } from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'

const api = existsSync('src/core.mjs') ? await import('../src/core.mjs') : {}
const {change, parse, serialize, review, merge, matches, undoChange} = api
const sample = {title:'部署', language:'Shell', author:'林', tags:['工具','构建'], note:'在终端中使用', code:'  echo $NAME\n'}
const create = () => change(null,sample)
const patch = (x,code) => change(x,{...sample, code})
const incoming = (a,b) => review([a],[b])

test('a versioned UTF-8 JSON exchange preserves exact code, identity and metadata',()=>{
  assert.equal(typeof change,'function','missing revision support')
  const a=create(), b=patch(a,'\t123\n\n')
  assert.equal(a.id,b.id)
  assert.notEqual(a.rev,b.rev)
  assert.deepEqual(b.ancestors,[a.rev])
  assert.equal(JSON.parse(serialize([b])).version,1)
  assert.deepEqual(parse(serialize([a])),[{...a,...sample}])
  assert.equal(parse(serialize([b]))[0].code,'\t123\n\n')
})

test('search combines case-insensitive keywords across all fields with exact filters',()=>{
  assert.equal(typeof matches,'function')
  const x=create()
  assert.ok(matches(x,'  林 NAME 部署 终端 shell 工具','Shell','构建'))
  assert.ok(!matches(x,'林 missing','',''))
  assert.ok(!matches(x,'','Shell','构'))
  assert.ok(!matches(x,'','JSON',''))
  assert.ok(!matches(change(x,null),'','',''))
})

test('reject broken files, wrong format, unsupported version, malformed fields and duplicate ids',()=>{
  assert.equal(typeof parse,'function')
  const a=create(), doc=JSON.parse(serialize([a]))
  const bad=(obj)=>assert.throws(()=>parse(JSON.stringify(obj)))
  assert.throws(()=>parse('{'))
  bad({...doc,format:'something'})
  bad({...doc,version:2})
  bad({...doc,entries:[a,a]})
  for(const fields of [{code:0},{tags:['a',1]},{title:'  '},{id:'__proto__'},{ancestors:[a.rev]},{updatedAt:'???'},{hidden:'sensitive'},{code:'X'.repeat(65537)}]){
    bad({...doc,entries:[{...a,...fields}]})
  }
  assert.throws(()=>serialize(Array.from({length:1001},create)))
})

test('append new ids even when titles match, deduplicate exact imports',()=>{
  assert.equal(typeof review,'function')
  const a=create(), b=create()
  const r=review([a],[a,b])
  assert.deepEqual(r.map(x=>x.kind),['same','new'])
  assert.deepEqual(merge([a],r,{}),[a,b])
})

test('accept descendants, ignore stale versions, reject inconsistent lineage',()=>{
  assert.equal(typeof review,'function')
  const a=create(), b=patch(a,'2'), c=patch(b,'3')
  assert.equal(incoming(a,c)[0].kind,'update')
  assert.deepEqual(merge([a],incoming(a,c),{}),[c])
  assert.equal(incoming(c,a)[0].kind,'old')
  assert.deepEqual(merge([c],incoming(c,a),{}),[c])
  assert.throws(()=>incoming(a,{...a,code:'inconsistent'}))
  assert.throws(()=>incoming(b,{...c,ancestors:[b.rev]}))
})

test('concurrent offline edits require explicit choices, resolutions absorb both branches',()=>{
  assert.equal(typeof merge,'function')
  const a=create(), l=patch(a,'local'), r=patch(a,'remote')
  const plan=incoming(l,r)
  assert.equal(plan[0].kind,'conflict')
  assert.throws(()=>merge([l],plan,{}))
  assert.throws(()=>merge([l],plan,{[a.id]:'auto'}))
  for(const mode of ['local','remote','both']){
    const out=merge([l],plan,{[a.id]:mode})
    assert.deepEqual(out.map(x=>x.code),mode==='both'?['local','remote']:[mode])
    assert.equal(new Set(out.map(x=>x.id)).size,out.length)
    for(const branch of [l,r]){
      assert.equal(incoming(out[0],branch)[0].kind,'old')
      assert.equal(incoming(branch,out[0])[0].kind,'update')
    }
    assert.deepEqual(merge(out,review(out,[r]),{}),out)
  }
  assert.equal(l.code,'local')
})

test('deletions contain no old text, propagate, and conflict with parallel edits',()=>{
  assert.equal(typeof change,'function')
  const a=create(), del=change(a,null), b=patch(a,'parallel')
  assert.ok(!serialize([del]).includes('echo'))
  assert.equal(incoming(a,del)[0].kind,'delete')
  assert.deepEqual(merge([a],incoming(a,del),{}),[del])
  assert.equal(incoming(del,a)[0].kind,'old')
  for(const [one,two] of [[b,del],[del,b]]){
    const plan=incoming(one,two)
    assert.equal(plan[0].kind,'conflict')
    const [removed,copy]=merge([one],plan,{[a.id]:'both'})
    assert.ok(removed.deleted)
    assert.equal(copy.code,'parallel')
    assert.notEqual(copy.id,a.id)
  }
})

test('undo edit, add and delete creates a portable correction even after sharing',()=>{
  assert.equal(typeof undoChange,'function')
  const a=create(), b=patch(a,'second'), c=change(b,null)
  const restored=undoChange([c],b,a.id)
  assert.equal(restored[0].code,'second')
  assert.equal(incoming(c,restored[0])[0].kind,'update')
  const original=undoChange(restored,a,a.id)
  assert.equal(original[0].code,sample.code)
  assert.ok(undoChange(original,null,a.id)[0].deleted)
})
