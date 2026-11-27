# clawhunt-3045-about-timeline

ClawHunt #3045（S4-SITE-011）最小可验证样品：会员空间平台 /about 页面——品牌故事排版与可聚焦时间线组件。

## 一句话

静态生成 /about 页：品牌故事经本地打包的 DOMPurify 二次清洗后渲染；Timeline 在 lg 宽度横向滚动、xs 宽度纵向列表，每个节点可 Tab 聚焦并读出年份与标题；价值观卡片 lg 3 列 / sm 2 列 / xs 1 列；伙伴 logo 墙默认灰度、悬停与聚焦时恢复彩色，无链接 logo 不可点击；页底有预约参观按钮；`revalidate=3600`。

## 运行与测试

```bash
bash setup.sh   # 装依赖 -> 静态生成 -> 截图 -> 全部测试 -> 变异自证 -> MANIFEST 核验
```

单步命令：`npm ci`、`node scripts/build.mjs`、`node scripts/screenshots.mjs`、
`node --test tests/test_*.mjs`、`node scripts/mutation_check.mjs`。

环境：Node >= 20（本地实测 v24.22.1）。截图需要 headless Chrome：默认找
`$CHROME_BIN`，其次找 `~/.cache/ms-playwright/chromium-*/chrome-linux64/chrome`，
再找 `chromium` / `google-chrome`；找不到时只核对已提交的 4 张截图文件存在且
宽度与视口一致，不静默跳过（见 `scripts/screenshots.mjs`）。

## 结构

| 路径 | 说明 |
|---|---|
| `src/mock/about.json` | mock 数据：品牌故事（含注入的 script/onerror/javascript: 探针）、5 个时间线节点、6 张价值观卡片、6 个伙伴 logo（3 有链接、3 无链接）、预约按钮 |
| `src/about.css` | 全部样式：时间线 xs 纵向 / lg 横向滚动、价值观栅格、logo 墙灰度规则；无外部 URL |
| `src/timeline.js` | Timeline / 价值观 / logo 墙渲染：节点 `tabindex="0"` + `aria-label="年份 标题"`；无链接 logo 用 `span`，不挂 click 处理器 |
| `src/sanitize.js` | DOMPurify 二次清洗（npm 本地安装，构建时拷进 `dist/vendor/`，页面不引用 CDN） |
| `scripts/build.mjs` | 静态生成：mock -> 清洗 -> 渲染 -> `dist/about.html`，写进 `revalidate=3600` |
| `scripts/screenshots.mjs` | 4 档视口截图（375 / 768 / 1280 / 1440） |
| `scripts/mutation_check.mjs` | 变异自证：清洗恒等化 -> AC3 变红；删 tabindex -> AC2 变红；恢复后全绿 |
| `tests/` | 15 项测试（Node 内置 test runner + jsdom），见 ACCEPTANCE-EVIDENCE.md |
| `dist/about.html` | 静态生成产物（已提交，可直接用浏览器打开核对） |
| `evidence/` | 测试日志、变异日志、自测日志、4 张截图 |

## 验收对照

1. 时间线在 375px 宽度为纵向、1280px 宽度为横向（截图）——CSS 断点断言 + 4 张截图（`evidence/screenshots/`：375.png、768.png、1280.png、1440.png）。
2. Tab 键可依次聚焦每个时间线节点（自动化测试通过）——`tests/test_ac2_focus.mjs`：5 个节点 `tabindex="0"`，按 DOM 顺序 `focus()` 后 `activeElement` 序列与节点顺序一致，`aria-label` 逐字含年份与标题。
3. mock 富文本中插入的 script 标签不会出现在渲染后的 DOM 中（测试）——`tests/test_ac3_sanitize.mjs`：mock 含 `<script>`、`onerror=`、`javascript:` 三处探针，清洗后 DOM 中 `script` 元素 0 个，无事件处理器属性，无 `javascript:` 协议属性值。

## 对接点（中标后集成时确认）

- 真实品牌故事接口替代 `src/mock/about.json`：接口已清洗的前提不变，前端二次清洗逻辑（`src/sanitize.js`）原样复用。
- 真实 logo 图片替代 mock 里的文字占位：灰度 / 悬停恢复彩色 / 无链接不可点击三条规则在 `src/about.css` 与 `src/timeline.js` 里，与图片来源无关。
- 预约按钮目标 `/visit/book` 是 mock 占位，按真实预约入口路由改。
- 本样品是静态生成演示，未接真实后端与 S1-PROTO 原型；样式未用 TDesign（最小样品只用本仓 CSS，避免引入未核对的组件库版本）。

## 已知限制

- 截图是 headless Chrome 对本地 `file://` 生成页的实拍，不是真实部署域名的截图；部署后须在真实域名下重拍。
- 时间线横向滚动在 jsdom 里不断言像素布局，只断言 CSS 断点规则 + 截图人工核对。
- 只用虚构测试数据，不出现客户名称与任何真实个人信息；伙伴链接用 `example.invalid` 占位域名。

## MANIFEST

`MANIFEST` 列出全部提交文件的 SHA256（不含 MANIFEST 自身与 `evidence/selftest-setup-sh-20261127.log`——后者是自测的输出文件，写入即改变自身哈希，无法列入清单自证；截图文件在清单内，实测两次生成字节一致）。
