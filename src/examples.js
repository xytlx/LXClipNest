// Built-in content is read-only. Adding a sample creates an independent team entry.
const loadExamples=()=>[
  [lx("Remove duplicates in order","列表去重，保留原顺序"),'Python',lx("Lin","林知远"),[lx("Data","数据处理"),lx("Lists","列表")],
    lx("Pass a list of hashable values to unique. Each value keeps its first position. In this example, Oslo appears once and the other cities keep their order.","把列表传给 unique，每个值只保留第一次出现的位置。适用于字符串、数字等可哈希元素。示例中的「北京」会保留一次，城市的先后顺序不变。"),
    `${lx("def unique(items):\n    \"\"\"Keep the first occurrence of each item.\"\"\"\n    return list(dict.fromkeys(items))\n\ncities = [\"Oslo\", \"Lima\", \"Oslo\", \"Kyoto\"]\nresult = unique(cities)\n\nprint(result)  # ['Oslo', 'Lima', 'Kyoto']","def unique(items):\n    \"\"\"去除重复项，保留首次出现的顺序。\"\"\"\n    return list(dict.fromkeys(items))\n\ncities = [\"北京\", \"上海\", \"北京\", \"杭州\"]\nresult = unique(cities)\n\nprint(result)  # ['北京', '上海', '杭州']")}`],
  [lx("Debounce a search input","防抖处理输入事件"),'JavaScript',lx("Chen","陈一然"),[lx("Frontend","前端"),lx("Search","搜索")],
    lx("Run the handler 300 milliseconds after typing stops. Remove event listeners when the component is unmounted.","适合搜索框。用户停下输入 300 毫秒后，才会调用传入的函数。在组件卸载时记得移除事件监听。"),
    `function debounce(fn, wait = 300) {
  let timer
  return function (...args) {
    clearTimeout(timer)
    timer = setTimeout(() => fn.apply(this, args), wait)
  }
}

const onSearch = debounce(value => console.log(value))`],
  [lx("Count orders by day","按天统计订单量"),'SQL',lx("Zhou","周安"),[lx("Data","数据处理"),lx("Reports","报表")],
    lx("For PostgreSQL. Replace orders and created_at with your table and timestamp column. Normalize time zones first.","适用于 PostgreSQL。将 orders 和 created_at 换成实际的订单表名与创建时间字段。跨时区数据需要先统一时区。"),
    `SELECT
  CAST(created_at AS date) AS day,
  COUNT(*) AS orders_count
FROM orders
GROUP BY CAST(created_at AS date)
ORDER BY day DESC;`],
  [lx("Show recent commits","查看最近的提交记录"),'Shell',lx("Lin","林知远"),['Git',lx("Terminal","命令行")],
    lx("Run inside a Git repository to see ten recent commits with a short ID, date, author and subject.","在已有的 Git 仓库目录中查看最近 10 次提交。每行显示简短编号、日期、作者和提交说明。"),
    `git log -10 --date=short \\
  --pretty=format:"%h  %ad  %an  %s"`],
  [lx("Read a UTF-8 text file","读取 UTF-8 文本文件"),'Python',lx("Zhou","周安"),[lx("File","文件"),lx("Text","文本")],
    lx("Read notes.txt in a local script. Supply your path and check for UTF-8 encoding.","在本地脚本中读取 notes.txt。将文件名替换为实际路径，确认文件使用 UTF-8 编码。"),
    `from pathlib import Path

path = Path("notes.txt")
if path.is_file():
    content = path.read_text(encoding="utf-8")
    print(content)`],
  [lx("Limit text to three lines","多行文字省略显示"),'CSS',lx("Chen","陈一然"),[lx("Frontend","前端"),lx("Typography","排版")],
    lx("Apply the summary class to a card description. Offer an accessible way to expand long text.","给卡片摘要元素添加 summary 类。内容超出三行会截断，请同时提供展开完整文字的入口。"),
    `.summary {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}`],
  [lx("Consistent indentation","统一编辑器缩进"),'JSON',lx("Lin","林知远"),[lx("Config","配置"),lx("Editor","编辑器")],
    lx("For VS Code settings.json. Merge only the desired fields and retain other project settings.","适用于 VS Code 的 settings.json。已有配置时只合并需要的字段，保留团队其他设置。"),
    `{
  "editor.insertSpaces": true,
  "editor.tabSize": 2,
  "editor.detectIndentation": false
}`],
  [lx("Format Chinese yuan","格式化人民币金额"),'JavaScript',lx("Zhou","周安"),[lx("Frontend","前端"),lx("Formatting","格式化")],
    lx("Pass a value in yuan to format for display. Handle calculation precision separately.","将以元为单位的数值传给 format 函数，用于页面展示。金额计算应另行处理精度。"),
    `const currency = new Intl.NumberFormat("zh-CN", {
  style: "currency",
  currency: "CNY"
})

console.log(currency.format(1234.5))`]
].map(([title,language,author,tags,note,code],i)=>({
  id:'example-'+i,title,language,author,tags,note,code
}))
let examples=loadExamples()
