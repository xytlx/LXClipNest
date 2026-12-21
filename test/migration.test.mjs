import test from 'node:test'
import assert from 'node:assert/strict'
import {parse,serialize} from '../src/core.mjs'
test('0.1.0 JSON imports still work and new exports use the current name',()=>{
  const payload={format:'SnippetShelf',version:1,entries:[]}
  const values=parse(JSON.stringify(payload))
  assert.deepEqual(values,payload.entries)
  assert.equal(JSON.parse(serialize(values)).format,'LXClipNest')
  assert.deepEqual(parse(JSON.stringify({...payload,format:'XytlxClipNest'})),values)
  assert.throws(()=>parse(JSON.stringify({...payload,format:'other'})))
})
