// S4-SITE-011 静态生成：读 mock 数据 -> DOMPurify 清洗品牌故事 -> 渲染整页
// -> 写 dist/about.html。静态生成，revalidate=3600（写进 meta 与 data 属性）。
// DOMPurify 由 npm 本地安装，构建时拷进 dist/vendor/，页面不引用 CDN。
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { JSDOM } from "jsdom";
import { sanitizeStory } from "../src/sanitize.js";
import { renderLogoWall, renderTimeline, renderValues } from "../src/timeline.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const mock = JSON.parse(readFileSync(join(root, "src/mock/about.json"), "utf8"));
const css = readFileSync(join(root, "src/about.css"), "utf8");

const dom = new JSDOM(
  `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">` +
    `<meta name="viewport" content="width=device-width, initial-scale=1">` +
    `<meta name="revalidate" content="3600">` +
    `<title>${mock.title}</title></head><body></body></html>`,
);
const { document } = dom.window;
const main = document.createElement("main");
main.className = "about";
main.setAttribute("data-revalidate", "3600");
const h1 = document.createElement("h1");
h1.textContent = mock.title;
const story = document.createElement("section");
story.className = "story";
story.innerHTML = sanitizeStory(mock.brandStoryHtml);
const cta = document.createElement("a");
cta.className = "cta";
cta.href = mock.cta.href;
cta.textContent = mock.cta.label;
main.append(
  h1,
  story,
  renderTimeline(document, mock.timeline),
  renderValues(document, mock.values),
  renderLogoWall(document, mock.partners),
  cta,
);
document.body.appendChild(main);

mkdirSync(join(root, "dist/vendor"), { recursive: true });
copyFileSync(
  join(root, "node_modules/dompurify/dist/purify.min.js"),
  join(root, "dist/vendor/purify.min.js"),
);
writeFileSync(join(root, "dist/about.css"), css);
let html = dom.serialize();
html = html.replace(
  "<!DOCTYPE html>",
  "<!DOCTYPE html>\n<!-- static generation: revalidate=3600 -->",
);
writeFileSync(join(root, "dist/about.html"), html + "\n");
console.log(`BUILD: OK dist/about.html (${html.length} chars) revalidate=3600`);
