// AC1：时间线在 375px 宽度为纵向、1280px 宽度为横向（截图）
// 自动化部分：断言 CSS 断点规则；截图部分：断言 4 档 PNG 存在且宽度与视口一致。
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { baseRule, css, mediaRule, root } from "./helpers.mjs";

test("AC1 xs: timeline defaults to vertical column", () => {
  const rule = baseRule(".timeline {");
  assert.ok(rule, "missing .timeline base rule");
  assert.match(rule, /flex-direction:\s*column/);
});

test("AC1 lg: timeline is horizontal row with horizontal scroll", () => {
  const rule = mediaRule("min-width: 1024px", ".timeline {");
  assert.ok(rule, "missing lg .timeline rule");
  assert.match(rule, /flex-direction:\s*row/);
  assert.match(rule, /overflow-x:\s*auto/);
});

test("AC1 screenshots: 4 viewports exist, PNG width matches viewport", () => {
  for (const [file, width] of [["375.png", 375], ["768.png", 768], ["1280.png", 1280], ["1440.png", 1440]]) {
    const p = join(root, "evidence/screenshots", file);
    assert.ok(existsSync(p), `missing screenshot ${file}`);
    const b = readFileSync(p);
    assert.equal(b.subarray(0, 8).toString("hex"), "89504e470d0a1a0a", `${file} not PNG`);
    assert.equal(b.readUInt32BE(16), width, `${file} width`);
    assert.ok(statSync(p).size > 10000, `${file} suspiciously small`);
  }
});

test("AC1 values grid: xs 1 col, sm 2 col, lg 3 col", () => {
  assert.match(baseRule(".values {"), /grid-template-columns:\s*1fr/);
  assert.match(mediaRule("min-width: 600px", ".values {"), /repeat\(2,\s*1fr\)/);
  assert.match(mediaRule("min-width: 1024px", ".values {"), /repeat\(3,\s*1fr\)/);
});

test("AC1 CSS has no external URL (no CDN)", () => {
  assert.doesNotMatch(css, /https?:\/\//);
});
