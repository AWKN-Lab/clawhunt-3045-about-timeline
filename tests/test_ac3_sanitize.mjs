// AC3：mock 富文本中插入的 script 标签不会出现在渲染后的 DOM 中（测试）
import test from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { sanitizeStory } from "../src/sanitize.js";
import { mock } from "./helpers.mjs";

test("AC3 mock story contains an injected script tag before sanitizing", () => {
  assert.match(mock.brandStoryHtml, /<script>/);
  assert.match(mock.brandStoryHtml, /onerror=/);
  assert.match(mock.brandStoryHtml, /javascript:/);
});

test("AC3 sanitized story has no script element in the DOM", () => {
  const clean = sanitizeStory(mock.brandStoryHtml);
  const dom = new JSDOM(`<body>${clean}</body>`);
  assert.equal(dom.window.document.querySelectorAll("script").length, 0);
  assert.doesNotMatch(clean, /<script/i);
});

test("AC3 sanitized story has no event-handler attributes or javascript: URLs", () => {
  const clean = sanitizeStory(mock.brandStoryHtml);
  assert.doesNotMatch(clean, /\son\w+\s*=/i);
  const dom = new JSDOM(`<body>${clean}</body>`);
  for (const el of dom.window.document.querySelectorAll("[href],[src],[action]")) {
    for (const attr of ["href", "src", "action"]) {
      const v = el.getAttribute(attr);
      if (v !== null) assert.doesNotMatch(v, /^\s*javascript:/i, `${attr} still javascript:`);
    }
  }
});

test("AC3 legitimate story content survives sanitizing", () => {
  const clean = sanitizeStory(mock.brandStoryHtml);
  assert.match(clean, /品牌故事/);
  assert.match(clean, /100 家会员企业/);
  assert.match(clean, /<p>/);
});
