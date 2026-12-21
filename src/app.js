const $=id=>document.getElementById(id)
const paths={
  next:'M9 5l7 7-7 7',undo:'M9 4L3 10l6 6M4 10h10a6 6 0 010 12h-3',
  import:'M12 15V3M7 8l5-5 5 5M4 14v5q0 2 2 2h12q2 0 2-2v-5',
  download:'M12 3v12M7 10l5 5 5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4',
  plus:'M12 4v16M4 12h16',team:'M3 6q0-2 2-2h5l2 3h7q2 0 2 2v9q0 2-2 2H5q-2 0-2-2zM3 10h18',
  box:'M12 2l10 5-10 5L2 7zM2 12l10 5 10-5M2 17l10 5 10-5',
  help:'M22 12a10 10 0 11-20 0 10 10 0 1120 0M9 9a3 3 0 116 0c0 2-3 2-3 5m0 3v.1',
  shield:'M12 2L4 5v6q0 7 8 11 8-4 8-11V5zM8.5 11.5l2.5 2.5 4.5-5',
  search:'M18 10.5a7.5 7.5 0 11-15 0 7.5 7.5 0 1115 0M16 16l5 5',
  tag:'M3 3h9l9 9-9 9-9-9zM8 8h.1',sort:'M7 20V4L3 8m14-4v16l4-4M7 4l4 4m6 12l-4-4',
  save:'M3 3h13l5 5v13H3zM7 3v6h9V3M7 21v-7h10v7',
  copy:'M9 9h12v12H9zM5 15H3V3h12v2',close:'M6 6l12 12M6 18L18 6',
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  book:'M12 6q-4-3-10-2v15q6-1 10 2 4-3 10-2V4q-6-1-10 2zm0 0v15',
  edit:'M4 16L17 3l4 4L8 20l-5 1zM14 6l4 4',
  trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
  wrap:'M3 5h18M3 11h14a4 4 0 010 8h-5l3-3m-3 3 3 3M3 19h4',
  code:'M7 7l-5 5 5 5M17 7l5 5-5 5M14 4l-4 16',
  check:'M4 12l5 5 11-11', back:'M20 12H4l7-7m-7 7 7 7'
}
const icon=name=>'<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>'
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
document.querySelectorAll('[data-i]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.i)))
const langs=new Map([['python',['Py','blue']],['javascript',['JS','gold']],['sql',['SQL','purple']],
  ['shell',['>_','green']],['bash',['>_','green']],['css',['#','blue']],['json',['{ }','amber']],
  ['html',['<>','amber']],['typescript',['TS','blue']],['java',['J','amber']],['go',['Go','green']]])
const lang=x=>langs.get(x.toLowerCase())||['</>','slate']
const timeOf=x=>new Date(x.updatedAt).toLocaleString('zh-CN',{hour12:false})
const live=arr=>arr.filter(x=>!x.deleted)
const modal=$('modal')
let timer
function toast(message){
  clearTimeout(timer)
  $('toast').textContent=message
  $('toast').hidden=false
  timer=setTimeout(()=>$('toast').hidden=true,3300)
}
let onCancel, draft=false
function closeModal(){
  draft=false
  modal.close()
  modal.replaceChildren()
}
modal.oncancel=e=>{e.preventDefault();onCancel()}
function dialog(title,content,buttons='',size='',cancel=closeModal){
  $('toast').hidden=true
  onCancel=cancel
  modal.className=size
  modal.innerHTML='<div class="dialogHead"><h2 id="dialogTitle">'+esc(title)+'</h2><button class="plain" id="close" aria-label="关闭">'+icon('close')+'</button></div>'+
    '<div class="body">'+content+'<p id="problem" role="alert" hidden></p></div>'+
    (buttons?'<div class="actions">'+buttons+'</div>':'')
  $('close').onclick=cancel
  if($('cancel')) $('cancel').onclick=cancel
  if(!modal.open) modal.showModal()
  modal.scrollTop=0
  ;(modal.querySelector('[autofocus]') || $('close')).focus()
}
const controls=(name,style='primary')=>'<button id="cancel">取消</button><button id="ok" class="'+style+'">'+name+'</button>'
function problem(message){
  $('problem').hidden=false
  $('problem').textContent=message
  $('problem').scrollIntoView({block:'nearest'})
}
function report(message){
  dialog('未更改团队库','<p>'+esc(message)+'</p>','<button class="primary" id="cancel">知道了</button>')
}

// Keep the personal, optional snapshot separate from the downloadable team file.
const storageKey='SnippetShelf.team.v1'
let entries=[], saved=null, exported=null, blocked=false
let demo=true, selected='', language='', tag='', byTitle=false, limit=50, wrap=true
const historyStack=[]
const dirty=()=>{const state=serialize(entries);return state!==saved && state!==exported && !(entries.length===0 && !saved)}
window.addEventListener('beforeunload',e=>{
  if(draft||dirty()){e.preventDefault();e.returnValue=true}
})
function status(){
  const changed=dirty()
  $('state').className=changed?'warn':''
  $('state').textContent=changed?'团队库有未保存的更改':saved!==null && serialize(entries)===saved?'已保存到此浏览器':
    exported?'已确认下载团队库':'默认仅本页保留，关闭前请保存或导出'
  $('save').innerHTML=icon('save')+(saved!==null?'本机副本':'保存到本机')
  $('save').disabled=blocked || (!entries.length && saved===null)
  $('export').disabled=!entries.length
  $('undo').disabled=!historyStack.length
  $('undo').title=historyStack.length?'撤销'+historyStack.at(-1).label:'暂无可撤销的操作'
}
function go(isDemo,id=''){
  demo=isDemo
  $('search').value=language=tag=''
  selected=id
  limit=50
  $('items').scrollTop=0
  render()
  const row=$('items').querySelector('[aria-current="true"]')
  if(row && !narrow()) row.scrollIntoView({block:'nearest'})
}
function commit(next,record,id){
  serialize(next)
  historyStack.push(record)
  if(historyStack.length>20) historyStack.shift()
  entries=next
  closeModal()
  go(false,id)
}
// Before data leaves the page, rollback can be exact. After that, peers
// may know the revision, so a correction must have a new revision ID.
function markShared(){
  for(const action of historyStack) if(action.id) delete action.snapshot
}
function write(previous,data){
  try{
    const x=change(previous,data)
    const next=previous?entries.map(y=>y.id===x.id?x:y):[x,...entries]
    const label=!previous?'新增':data?'编辑':'删除'
    commit(next,{id:x.id,previous,label,snapshot:entries},x.id)
    toast('已'+label+'，可撤销')
  }catch(e){if(modal.open) problem(e.message);else report(e.message)}
}
$('undo').onclick=()=>{
  const record=historyStack.at(-1)
  if(!record) return
  try{
    const next=record.snapshot || undoChange(entries,record.previous,record.id)
    serialize(next)
    historyStack.pop()
    entries=next
    go(false,record.id)
    toast('已撤销'+record.label+'。已下载的文件和本机副本不会改变。')
  }catch(e){report(e.message)}
}

const narrow=()=>matchMedia('(max-width: 760px)').matches
function showDetail(){
  if(narrow()){
    $('detail').scrollIntoView({block:'start'})
    $('detail').focus({preventScroll:true})
  }
}
function render(){
  const team=live(entries)
  const list=demo?examples:team
  $('teamCount').textContent=team.length
  $('demoCount').textContent=examples.length
  $('team').setAttribute('aria-pressed',!demo)
  $('demo').setAttribute('aria-pressed',demo)
  $('crumb').textContent=demo?'内置示例':'团队库'
  const counts=new Map()
  for(const x of list) counts.set(x.language,(counts.get(x.language)||0)+1)
  const all=['',...counts.keys()]
  $('languages').innerHTML=all.map(l=>'<button class="nav" aria-pressed="'+(l===language)+'">'+
    (l?'<i class="dot '+lang(l)[1]+'"></i>'+esc(l):icon('grid')+'全部语言')+'<span>'+(l?counts.get(l):list.length)+'</span></button>').join('')
  ;[...$('languages').children].forEach((el,i)=>el.onclick=()=>{
    language=all[i];limit=50;selected='';render()
    $('languages').children[i].focus({preventScroll:true})
  })
  const tags=[...new Set(list.flatMap(x=>x.tags))]
  $('tags').replaceChildren(new Option('全部标签',''),...tags.map(t=>new Option(t,t)))
  $('tags').value=tag
  filter()
  status()
}
function filter(){
  const all=demo?examples:live(entries)
  const titles=new Map()
  for(const x of all) titles.set(x.title,(titles.get(x.title)||0)+1)
  const found=all.filter(x=>matches(x,$('search').value,language,tag))
  if(byTitle) found.sort((a,b)=>a.title.localeCompare(b.title,'zh-CN'))
  $('sort').title=byTitle?'当前按标题排列，点击恢复库中顺序':'当前按库中顺序，点击按标题排列'
  $('sort').setAttribute('aria-pressed',byTitle)
  $('result').textContent=found.length+' 个片段'
  if(!found.some(x=>x.id===selected)) selected=found[0]?.id
  const view=found.slice(0,Math.max(limit,found.findIndex(x=>x.id===selected)+1))
  $('items').innerHTML=view.map(x=>{
    const [abbr,color]=lang(x.language)
    const subtitle=titles.get(x.title)>1?x.rev.slice(0,8)+' · '+x.author:x.language+' · '+(x.tags[0]||x.author)
    return '<button class="row" aria-current="'+(selected===x.id)+'"><span class="badge '+color+'">'+esc(abbr)+'</span>'+
      '<span class="summary"><strong>'+esc(x.title)+'</strong><small>'+esc(subtitle)+'</small></span>'+icon('next')+'</button>'
  }).join('')
  ;[...$('items').children].forEach((b,i)=>b.onclick=()=>{
    selected=view[i].id
    for(const row of $('items').querySelectorAll('.row')) row.setAttribute('aria-current',row===b)
    detail(view[i]);showDetail()
  })
  if(found.length>view.length){
    $('items').insertAdjacentHTML('beforeend','<button id="more">再显示 50 个</button>')
    $('more').onclick=()=>{limit=view.length+50;filter();$('items').children[view.length].focus()}
  }
  if(!found.length){
    $('items').innerHTML=all.length?'<p>没有匹配的片段</p><button id="clear">清除筛选</button>':'<p>团队库还是空的</p>'
    if($('clear')) $('clear').onclick=()=>go(demo)
  }
  detail(found.find(x=>x.id===selected),all.length)
}
$('search').oninput=()=>{limit=50;selected='';filter()}
$('tags').onchange=()=>{limit=50;tag=$('tags').value;selected='';filter()}
$('sort').onclick=()=>{byTitle=!byTitle;filter()}
$('team').onclick=()=>go(false)
$('demo').onclick=()=>go(true)
document.addEventListener('keydown',e=>{
  if(modal.open || e.ctrlKey || e.metaKey || e.altKey || e.target.matches('input,textarea,select')) return
  if(e.key==='/'){e.preventDefault();$('search').focus()}
})

// Highlight a few lexical tokens for reading. Every source slice is escaped.
function highlight(line,language){
  if(line.length>2000) return esc(line)
  const comments=/^(python|shell|bash)$/i.test(language)?/#.*|\/\/.*|-- .*/g:/\/\/.*|-- .*/g
  const parts=/"""[^"]*"""|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\b(?:def|return|import|from|if|else|function|const|let|new|SELECT|AS|FROM|ORDER|GROUP|BY|DESC)\b|\b\w+(?=\()|\b\d+\b/g
  const re=new RegExp(comments.source+'|'+parts.source,'g')
  let html='',start=0
  for(const m of line.matchAll(re)){
    const w=m[0]
    const type=/^(#|\/\/|-- )/.test(w)?'comment':/^["']/.test(w)?'string':/^\d/.test(w)?'number':line[m.index+w.length]==='('?'function':'keyword'
    html+=esc(line.slice(start,m.index))+'<span class="tok-'+type+'">'+esc(w)+'</span>'
    start=m.index+w.length
  }
  return html+esc(line.slice(start))
}
function detail(x,total){
  const el=$('detail')
  el.scrollTop=0
  if(!x){
    el.innerHTML='<div class="empty">'+icon(total?'search':'team')+'<h1>'+(total?'换个关键词试试':'创建你的团队库')+'</h1><p>'+
      (total?'搜索范围包括标题、代码、作者、标签、语言和说明。':'点击「新增片段」开始记录，或用「导入合并」打开同事发来的 JSON 文件。')+'</p>'+
      (total?'':'<button id="try">浏览内置示例</button>')+'</div>'
    if($('try')) $('try').onclick=()=>go(true)
    return
  }
  const lines=x.code.split('\n')
  const code=lines.length>1200||x.code.length>24000?esc(x.code):lines.map(s=>'<span class="line">'+highlight(s,x.language)+'</span>').join('\n')
  const actions=demo?'<button id="add" class="accent">'+icon('plus')+'加入团队库</button>':
    '<button id="edit">'+icon('edit')+'编辑</button><button id="delete" class="plain danger">'+icon('trash')+'删除</button>'
  el.innerHTML='<button class="plain" id="back">'+icon('back')+'返回列表</button>'+
    '<div class="meta"><div class="author"><span class="avatar">'+esc(Array.from(x.author)[0])+'</span>'+esc(x.author)+
    '<span class="divide">·</span>'+(demo?'示例作者':esc(timeOf(x))+' · '+esc(x.rev.slice(0,8)))+'</div><div class="ops">'+actions+'</div></div>'+
    '<h1>'+esc(x.title)+'</h1><div class="chips">'+x.tags.map(t=>'<button class="chip"># '+esc(t)+'</button>').join('')+'</div>'+
    '<section class="panel"><div class="bar"><span class="codeLang"><i class="dot '+lang(x.language)[1]+'"></i>'+esc(x.language)+'</span>'+
    '<small>'+lines.length+' 行</small><button id="wrap" class="plain" aria-label="自动换行" title="自动换行" aria-pressed="'+wrap+'">'+icon('wrap')+'</button>'+
    '<button id="copy">'+icon('copy')+'复制代码</button></div>'+
    '<pre tabindex="0" class="'+(wrap?'wrap':'')+'"><code>'+code+'</code></pre></section>'+
    '<section class="notes"><h2>'+icon('book')+'使用说明</h2><p>'+esc(x.note||'还没有使用说明。编辑片段时可以补充使用条件和示例。')+'</p></section>'+
    (demo?'<div class="hint">'+icon('box')+'<span>示例不会随团队库导出。加入团队库后即可编辑和分享。</span></div>':'')
  $('back').onclick=()=>{$('library').scrollIntoView();$('search').focus({preventScroll:true})}
  el.querySelectorAll('.chip').forEach((btn,i)=>btn.onclick=()=>{
    tag=x.tags[i];$('tags').value=tag;filter()
    if(narrow()) $('library').scrollIntoView()
  })
  $('wrap').onclick=()=>{
    wrap=!wrap
    el.querySelector('pre').classList.toggle('wrap',wrap)
    $('wrap').setAttribute('aria-pressed',wrap)
  }
  $('copy').onclick=async()=>{
    try{
      await navigator.clipboard.writeText(x.code)
      toast('已复制代码。粘贴到终端前请先检查内容。')
    }catch{
      if(modal.open) return
      dialog('手动复制','<p>浏览器限制了自动复制。请按 Ctrl+C 或使用系统的复制菜单。</p><textarea id="manual" readonly aria-label="待复制的代码"></textarea>')
      $('manual').value=x.code
      $('manual').select()
    }
  }
  if(demo) $('add').onclick=()=>write(null,x)
  else{
    $('edit').onclick=()=>editor(x)
    $('delete').onclick=()=>{
      dialog('删除这条片段？','<p>「'+esc(x.title)+'」将从团队库移除。可以撤销。下次导出会包含删除标记，同事确认合并后也会移除这条片段。</p>',controls('确认删除','destructive'))
      $('ok').onclick=()=>write(x,null)
    }
  }
}

$('new').onclick=()=>editor(null)
function editor(previous){
  const cancel=()=>{
    if(!draft){closeModal();return}
    $('discard').hidden=false
    $('keep').focus()
  }
  dialog(previous?'编辑片段':'新增片段',
    '<div class="editor"><label>标题<input id="title" maxlength="96" placeholder="例如：统计每月总数" autofocus></label>'+
    '<div class="pair"><label>语言<input id="language" list="suggest" maxlength="32" placeholder="例如：Python"></label>'+
    '<datalist id="suggest">'+['Python','JavaScript','Shell','SQL','JSON','HTML','CSS','纯文本',...new Set(live(entries).map(x=>x.language))].map(x=>'<option>'+esc(x)+'</option>').join('')+'</datalist>'+
    '<label>作者<input id="author" maxlength="48" placeholder="姓名或昵称"></label></div>'+
    '<label>标签（选填，用逗号分隔）<input id="tagInput" placeholder="数据处理，常用"></label>'+
    '<label>代码、命令或配置<textarea id="code" spellcheck="false" placeholder="粘贴纯文本，这里不会执行代码"></textarea></label>'+
    '<label>使用说明（选填）<textarea id="note" placeholder="适用场景、依赖和注意事项"></textarea></label></div>'+
    '<div id="discard" hidden>放弃未完成的输入？<button id="keep">继续填写</button><button class="danger" id="leave">放弃输入</button></div>',
    controls(previous?'完成编辑':'添加到团队库'),'wide',cancel)
  for(const id of ['title','language','author','note','code','tagInput']){
    $(id).value=previous?(id==='tagInput'?previous.tags.join('，'):previous[id]):''
    $(id).oninput=()=>{draft=true;$('discard').hidden=true}
  }
  $('keep').onclick=()=>{$('discard').hidden=true;$('code').focus()}
  $('leave').onclick=closeModal
  $('ok').onclick=()=>{
    const value=id=>$(id).value.trim()
    const tags=[...new Set(value('tagInput').split(/[,，]/).map(t=>t.trim()).filter(Boolean))]
    const data={title:value('title'),language:value('language'),author:value('author'),tags,
      code:$('code').value,note:$('note').value}
    if(previous && JSON.stringify(data)===JSON.stringify({title:previous.title,language:previous.language,
      author:previous.author,tags:previous.tags,code:previous.code,note:previous.note})){
      closeModal();return
    }
    write(previous,data)
  }
}

function preview(x){
  if(!x) return ''
  const meta='<small>'+esc(timeOf(x))+' · '+esc(x.rev.slice(0,8))+'</small>'
  if(x.deleted) return '<section><b>已删除</b>'+meta+'</section>'
  return '<section><b>'+esc(x.title)+'</b>'+meta+'<p>'+esc([x.author,x.language,...x.tags].join(' · '))+'</p><pre tabindex="0">'+esc(x.code)+'</pre><p class="note">'+esc(x.note)+'</p></section>'
}
function importPlan(name,incoming){
  const plan=review(entries,incoming)
  const conflicts=plan.filter(p=>p.kind==='conflict')
  const changes=plan.filter(p=>['new','delete','update'].includes(p.kind))
  const choices={}
  const labels={new:'新增',delete:'删除',update:'更新',conflict:'冲突',old:'旧版',same:'相同'}
  const totals=Object.entries(labels).map(([k,v])=>v+' '+plan.filter(p=>p.kind===k).length).join(' · ')
  const info='<p class="filename">'+esc(name)+'</p><p>'+totals+'</p>'
  if(!changes.length&&!conflicts.length){
    dialog('无需合并',info+'<p>文件为空，或内容已相同、已被更新的版本包含。团队库保持原样。</p>','<button id="cancel">关闭预览</button>')
    return
  }
  const compare=(p,i)=>{
    const {local,remote}=p
    const actions=[['local','保留本机'],['remote','采用文件']]
    if(!local.deleted||!remote.deleted) actions.push(['both','两份都保留'])
    return '<fieldset><legend>冲突 '+(i+1)+' / '+conflicts.length+'</legend><div class="compare"><div>本机'+preview(local)+'</div><div>文件'+preview(remote)+'</div></div>'+
      ((local.deleted||remote.deleted)&&!(local.deleted&&remote.deleted)?'<p>两份都保留会保留删除标记，并将未删除的内容另存为一条新片段。</p>':'')+
      '<div class="choices">'+actions.map(([v,label])=>'<label><input type="radio" name="c'+i+'" value="'+v+'">'+label+'</label>').join('')+'</div></fieldset>'
  }
  const details=changes.map(p=>'<details><summary>'+labels[p.kind]+' · '+esc(p.remote.title||p.local?.title||'删除标记')+'</summary>'+
    (p.local?'本机'+preview(p.local):'')+'文件'+preview(p.remote)+'</details>').join('')
  dialog(conflicts.length?'选择要保留的版本':'导入团队库',info+
    '<p>仅合并到当前页面。请核对内容和删除项，确认后可撤销。未列出的本机片段会保留。</p>'+
    conflicts.map(compare).join('')+details,controls('确认合并'),conflicts.length?'compareDialog':'wide')
  const update=()=>{$('ok').disabled=Object.keys(choices).length!==conflicts.length}
  update()
  modal.querySelectorAll('input').forEach(radio=>radio.onchange=()=>{
    const {remote}=conflicts[Number(radio.name.slice(1))]
    choices[remote.id]=radio.value
    update()
  })
  $('ok').onclick=()=>{
    try{
      const merged=merge(entries,plan,choices)
      commit(merged,{snapshot:entries,label:'合并'},(conflicts[0]||changes[0]).remote.id)
      toast('已合并。请保存到本机或导出更新后的团队库。')
    }catch(e){problem(e.message)}
  }
}
$('import').onclick=()=>$('file').click()
$('file').onchange=async()=>{
  const file=$('file').files[0]
  $('file').value=''
  if(!file) return
  dialog('读取文件','<p>正在检查团队库…</p>')
  const loading=$('close')
  try{
    if(file.size>MAX_BYTES) throw new Error('文件超过 4 MiB。请选择更小的团队库。')
    const bytes=await file.arrayBuffer()
    if(loading.isConnected) importPlan(file.name,parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)))
  }catch(e){
    if(loading.isConnected) report(e instanceof TypeError || e instanceof DOMException?'无法读取文件。请检查文件权限和 UTF-8 编码后再导入。':e.message)
  }
}

$('export').onclick=()=>{
  const s=serialize(entries)
  dialog('导出团队库','<p>下载包含 '+live(entries).length+' 个片段、'+(entries.length-live(entries).length)+' 个删除标记的 JSON 文件。未加入团队库的示例不包含在内。</p>'+
    '<p class="notice">文件为明文。分享前请检查代码、作者和说明中是否有密码、密钥、个人资料或内部地址。</p>'+
    '<p>请另存新文件，保留旧版备份。把文件放入团队仓库或共享文件夹后，同事即可用「导入合并」读取。</p>',controls('下载 JSON 文件'))
  $('ok').onclick=()=>{
    const link=document.createElement('a')
    const filename='XytlxClipNest-'+new Date().toISOString().replace(/\D/g,'').slice(0,14)+'-'+uuid().slice(0,6)+'.snippets.json'
    link.href=URL.createObjectURL(new Blob([s],{type:'application/json'}))
    link.download=filename
    document.body.append(link)
    link.click()
    markShared()
    link.remove()
    setTimeout(()=>URL.revokeObjectURL(link.href),60000)
    dialog('请确认下载结果','<p>在浏览器的下载记录或保存位置中查找</p><p class="filename">'+esc(filename)+'</p><p>如果取消了下载或没找到文件，请返回重试。页面无法自行确认下载完成。</p>',
      '<button id="cancel">返回</button><button class="primary" id="ok">已找到文件</button>')
    $('ok').onclick=()=>{exported=s;closeModal();status();toast('已确认导出团队库')}
  }
}

function storeSnapshot(clear){
  try{
    if(localStorage.getItem(storageKey)!==saved){
      problem('其他窗口已更改本机副本。请先导出当前库，再重新打开页面并导入合并。')
      return
    }
    if(clear){
      localStorage.removeItem(storageKey)
      saved=null
    }else{
      const value=serialize(entries)
      localStorage.setItem(storageKey,value)
      markShared()
      saved=value
    }
    closeModal()
    status()
    toast(clear?'已清除本机副本，当前页面仍保留片段':'已保存在这个浏览器中')
  }catch{problem('浏览器禁止存储或可用空间不足。当前页面仍保留数据，请导出文件。')}
}
$('save').onclick=()=>{
  dialog(saved===null?'保存到本机':'管理本机副本',
    '<p>在当前浏览器中以明文保存团队库。只保存这一次，后续修改需再次保存。请勿在公用电脑使用。</p>'+
    '<p>下次请用同一浏览器打开同一路径。移动网页、使用隐私窗口或清理浏览器数据后可能无法恢复，请另行导出备份。</p>'+
    (saved===null?'':'<p>确认保存会替换上一次的本机副本。</p><button class="danger" id="clearLocal">清除本机副本</button>'),controls('确认保存'))
  $('ok').onclick=()=>storeSnapshot(false)
  if($('clearLocal')) $('clearLocal').onclick=()=>{
    dialog('清除本机副本？','<p>只移除此浏览器中保存的副本，无法撤回。当前页面和下载过的文件不变。</p>',controls('确认清除','destructive'))
    $('ok').onclick=()=>storeSnapshot(true)
  }
}

$('guide').onclick=()=>dialog('使用指南',
  '<h3>先试一个片段</h3><p>从内置示例选择片段，点击「复制代码」。按 / 搜索，多个关键词用空格分开。点击标签可筛选。所有内容仅作文本显示，粘贴到终端前请先检查。</p>'+
  '<h3>建立团队库</h3><p>点击「新增片段」或把示例加入团队库，再编辑作者和使用说明。页面默认不自动保存。可选择「保存到本机」或「导出文件」。</p>'+
  '<h3>和同事交换更新</h3><ol><li>一人先导出，核查密钥和隐私，再把 JSON 放进团队仓库或共享文件夹。由团队自行设置访问权限。</li>'+
  '<li>其他人用「导入合并」读取同一份文件。请编辑原条目，独立新建同名片段会被当作不同条目。</li>'+
  '<li>离线修改后先导入团队最新版。遇到冲突，逐条对照后保留本机、采用文件或保留两份。合并后导出新文件，保留旧版备份。</li></ol>'+
  '<h3>点错了怎么办</h3><p>本页能撤销最近 20 步。撤销合并会退回导入前的页面。要找回已同步删除的片段，可在新的空白环境中打开旧备份，复制为新片段。旧版本直接合并不会覆盖新版本。</p>'+
  '<p>本工具不联网，无法实时同步、验证作者或管理团队权限。仅导入可信文件。每个库上限 4 MiB、1000 条记录（含删除标记）。</p>',
  '<button class="primary" id="cancel">知道了</button>','wide')

try{
  const raw=localStorage.getItem(storageKey)
  if(raw!==null){
    entries=parse(raw)
    saved=raw
    demo=false
  }
}catch{
  blocked=true
  toast('无法读取本机副本。请使用导入和导出文件。')
}
render()
