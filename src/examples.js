// Built-in content is read-only. Adding a sample creates an independent team entry.
const examples=[
  ['列表去重，保留原顺序','Python','林知远',['数据处理','列表'],
    '把列表传给 unique，每个值只保留第一次出现的位置。适用于字符串、数字等可哈希元素。示例中的「北京」会保留一次，城市的先后顺序不变。',
    `def unique(items):
    """去除重复项，保留首次出现的顺序。"""
    return list(dict.fromkeys(items))

cities = ["北京", "上海", "北京", "杭州"]
result = unique(cities)

print(result)  # ['北京', '上海', '杭州']`],
  ['防抖处理输入事件','JavaScript','陈一然',['前端','搜索'],
    '适合搜索框。用户停下输入 300 毫秒后，才会调用传入的函数。在组件卸载时记得移除事件监听。',
    `function debounce(fn, wait = 300) {
  let timer
  return function (...args) {
    clearTimeout(timer)
    timer = setTimeout(() => fn.apply(this, args), wait)
  }
}

const onSearch = debounce(value => console.log(value))`],
  ['按天统计订单量','SQL','周安',['数据处理','报表'],
    '适用于 PostgreSQL。将 orders 和 created_at 换成实际的订单表名与创建时间字段。跨时区数据需要先统一时区。',
    `SELECT
  CAST(created_at AS date) AS day,
  COUNT(*) AS orders_count
FROM orders
GROUP BY CAST(created_at AS date)
ORDER BY day DESC;`],
  ['查看最近的提交记录','Shell','林知远',['Git','命令行'],
    '在已有的 Git 仓库目录中查看最近 10 次提交。每行显示简短编号、日期、作者和提交说明。',
    `git log -10 --date=short \\
  --pretty=format:"%h  %ad  %an  %s"`],
  ['读取 UTF-8 文本文件','Python','周安',['文件','文本'],
    '在本地脚本中读取 notes.txt。将文件名替换为实际路径，确认文件使用 UTF-8 编码。',
    `from pathlib import Path

path = Path("notes.txt")
if path.is_file():
    content = path.read_text(encoding="utf-8")
    print(content)`],
  ['多行文字省略显示','CSS','陈一然',['前端','排版'],
    '给卡片摘要元素添加 summary 类。内容超出三行会截断，请同时提供展开完整文字的入口。',
    `.summary {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}`],
  ['统一编辑器缩进','JSON','林知远',['配置','编辑器'],
    '适用于 VS Code 的 settings.json。已有配置时只合并需要的字段，保留团队其他设置。',
    `{
  "editor.insertSpaces": true,
  "editor.tabSize": 2,
  "editor.detectIndentation": false
}`],
  ['格式化人民币金额','JavaScript','周安',['前端','格式化'],
    '将以元为单位的数值传给 format 函数，用于页面展示。金额计算应另行处理精度。',
    `const currency = new Intl.NumberFormat("zh-CN", {
  style: "currency",
  currency: "CNY"
})

console.log(currency.format(1234.5))`]
].map(([title,language,author,tags,note,code],i)=>({
  id:'example-'+i,title,language,author,tags,note,code
}))
