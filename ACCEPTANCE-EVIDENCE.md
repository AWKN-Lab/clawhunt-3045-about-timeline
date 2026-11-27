# ACCEPTANCE-EVIDENCE（#3045 S4-SITE-011）

生成时间：2026-11-27（CST）。全部数字来自本机实跑日志原文，见 `evidence/`。

## 测试

- 命令：`node --test tests/test_*.mjs`（Node v24.22.1，jsdom 26.1.0，DOMPurify 3.2.6）
- 结果：15 passed，0 failed（日志 `evidence/pytest-20261127.log`）
  - AC1 布局：5 项（xs 纵向、lg 横向+横向滚动、4 张截图存在且宽度与视口一致、价值观栅格 1/2/3 列、CSS 无外部 URL）
  - AC2 聚焦：2 项（5 节点 `tabindex="0"` 且按 DOM 顺序聚焦、`aria-label` 逐字含年份与标题）
  - AC3 清洗：4 项（mock 含三处探针、清洗后 DOM 中 `script` 元素 0 个、无事件处理器属性与 `javascript:` 协议属性值、正文内容保留）
  - 范围核对：4 项（价值观 6 张卡、logo 墙灰度/悬停恢复彩色、有链接 3 个 `a` / 无链接 3 个 `span` 且无 click 处理器、生成页 `revalidate=3600` + 预约按钮 + 5 节点 + 无 script）

## 变异自证

- 命令：`node scripts/mutation_check.mjs`（日志 `evidence/mutation-20261127.log`）
- 结果：MUTATION CHECK: PASS（6/6）
  - A 相：AC3、AC2 原样全绿
  - B 相：sanitize 改成恒等函数后 AC3 测试失败（exit 1）；删 `tabindex="0"` 后 AC2 测试失败（exit 1）
  - C 相：恢复后全套 15 项全绿

## 静态生成

- 命令：`node scripts/build.mjs`
- 结果：`BUILD: OK dist/about.html (2459 chars) revalidate=3600`
- 生成页含 `<meta name="revalidate" content="3600">`、`data-revalidate="3600"`、注释 `<!-- static generation: revalidate=3600 -->`；DOMPurify 已拷进 `dist/vendor/purify.min.js`（22305 字节）。

## 截图（4 档）

- 命令：`node scripts/screenshots.mjs`（headless Chrome for Testing 156.0.8078.4）
- 结果：SCREENSHOTS: OK (4 viewports)
  - `evidence/screenshots/375.png` 375x2200，153479 字节
  - `evidence/screenshots/768.png` 768x2000，158624 字节
  - `evidence/screenshots/1280.png` 1280x1700，162467 字节
  - `evidence/screenshots/1440.png` 1440x1700，164855 字节

## 一键自测

- 命令：`bash setup.sh`（日志 `evidence/selftest-setup-sh-20261127.log`）
- 结果：SELFTEST: PASS（装依赖 -> 静态生成 -> 截图 -> 15 项测试 -> 变异自证 -> MANIFEST 核验，6/6）

## 未执行（诚实记录）

- 真实部署域名下的截图与验收：本机只有本地 `file://` 生成页实拍，无部署环境。
- 真实品牌故事接口、真实 logo 图片、真实预约入口路由对接：须中标后按 README 对接点确认。
- TDesign 组件接入：最小样品只用本仓 CSS，未引入 TDesign；中标后按核心团队组件规范替换。
