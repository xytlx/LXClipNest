const lxKey='LXClipNest.language';
function firstLanguage() {
  try { return localStorage.getItem(lxKey)==='zh-CN'?'zh-CN':'en' } catch { return 'en' }
}
function rememberLanguage(code) {
  try { localStorage.setItem(lxKey,code) } catch { /* Storage is optional, including for local files. */ }
}
function updateSwitch(english) {
  document.documentElement.lang=english?'en':'zh-CN';
  document.getElementById('en').setAttribute('aria-pressed',String(english));
  document.getElementById('zh').setAttribute('aria-pressed',String(!english));
  document.querySelector('.lx-languages').setAttribute('aria-label',english?'Language':'语言');
}

// Bind only the initial page copy. User text, imported files and generated results are never traversed.
const lxPage={
  "LXClipNest · 团队代码片段库": "LXClipNest · Team snippets",
  "跳到片段内容": "Skip to snippet",
  "片段库": "Library",
  "撤销": "Undo",
  "导入合并": "Merge file",
  "选择团队库 JSON 文件": "Select a team JSON file",
  "导出文件": "Export",
  "新增片段": "New snippet",
  "选择片段库": "Choose library",
  "团队库": "Team library",
  "内置示例": "Examples",
  "按语言筛选": "Language",
  "使用指南": "Guide",
  "离线运行 · 不上传": "Offline · No uploads",
  "片段列表": "Snippet list",
  "搜索片段": "Find snippets",
  "搜索标题、代码、作者…": "Search title, code, author…",
  "按标签筛选": "Filter by tag",
  "切换排序": "Change sort order",
  "片段内容": "Snippet details",
  "保存到本机": "Save locally",
  "请用允许 JavaScript 的浏览器打开本文件。片段内的代码不会执行。": "Enable JavaScript to open this file. Snippets never run here."
};
let lxEnglish=typeof document!=='undefined' && firstLanguage()==='en';
export function lx(english,chinese) { return lxEnglish?english:chinese }
export function lxInstall(onChange) {
  const setters=[];
  function bind(value,put) {
    const key=value.trim();
    if (!Object.hasOwn(lxPage,key)) return;
    const target=value.replace(key,()=>lxPage[key]);
    setters.push(()=>put(lx(target,value)));
  }
  const tree=document.createTreeWalker(document.documentElement,NodeFilter.SHOW_TEXT);
  let node;
  while ((node=tree.nextNode())) {
    const ref=node;
    if (!ref.parentElement.closest('svg,script,style,code,pre,textarea,[contenteditable],.lx-languages'))
      bind(ref.data,v=>ref.data=v);
  }
  for (const el of document.querySelectorAll('[title],[aria-label],[placeholder],[alt],[label],[aria-description],[data-tip],[data-title]')) {
    for(const key of ['title','aria-label','placeholder','alt','label','aria-description','data-tip','data-title']) {
      if (el.hasAttribute(key)) bind(el.getAttribute(key),v=>el.setAttribute(key,v));
    }
  }
  function apply() {
    updateSwitch(lxEnglish);
    for(const set of setters) set();
  }
  apply();
  for (const id of ['en','zh']) {
    document.getElementById(id).addEventListener('click',()=>{
      if (lxEnglish===(id==='en')) return;
      lxEnglish=id==='en';
      rememberLanguage(lx('en','zh-CN'));
      apply();
      onChange();
    });
  }
}
