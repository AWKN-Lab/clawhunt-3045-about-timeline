// 范围核对：价值观 6 张卡、logo 墙灰度默认/悬停聚焦恢复彩色、无链接 logo 不可点击、
// 底部预约按钮；生成页含 revalidate=3600 且故事已清洗。
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { JSDOM } from "jsdom";
import { renderLogoWall, renderValues } from "../src/timeline.js";
import { baseRule, css, mock, root } from "./helpers.mjs";

test("values: 6 cards rendered", () => {
  const dom = new JSDOM("<!doctype html><body></body>");
  const section = renderValues(dom.window.document, mock.values);
  assert.equal(section.querySelectorAll(".values-card").length, 6);
});

test("logo wall: default grayscale, hover/focus restores color", () => {
  assert.match(baseRule(".logo {"), /filter:\s*grayscale\(1\)/);
  assert.match(css, /a\.logo:hover[^{]*\{[^}]*filter:\s*none/);
  assert.match(css, /span\.logo:focus-visible[^{]*\{[^}]*filter:\s*none/);
});

test("logo wall: linked logos are anchors, unlinked logos are spans with no click handler", () => {
  const dom = new JSDOM("<!doctype html><body></body>");
  const wall = renderLogoWall(dom.window.document, mock.partners);
  const links = [...wall.querySelectorAll("a.logo")];
  const spans = [...wall.querySelectorAll("span.logo")];
  assert.equal(links.length, 3);
  assert.equal(spans.length, 3);
  for (const s of spans) {
    assert.equal(s.getAttribute("onclick"), null);
    assert.equal(s.getAttribute("tabindex"), "0"); // focusable for color restore, not clickable
  }
  assert.doesNotMatch(wall.outerHTML, /onclick/i);
});

test("built page: revalidate=3600, CTA button, sanitized story, 5 timeline nodes", () => {
  const html = readFileSync(join(root, "dist/about.html"), "utf8");
  assert.match(html, /revalidate=3600/);
  assert.match(html, /data-revalidate="3600"/);
  assert.match(html, /href="\/visit\/book"/);
  assert.match(html, /预约参观/);
  assert.equal((html.match(/class="timeline-node"/g) || []).length, 5);
  assert.doesNotMatch(html, /<script/i);
  assert.ok(existsSync(join(root, "dist/vendor/purify.min.js")), "vendored DOMPurify missing");
  assert.ok(readFileSync(join(root, "dist/vendor/purify.min.js"), "utf8").length > 10000);
});
