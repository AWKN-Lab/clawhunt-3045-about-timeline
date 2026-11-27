// AC2：Tab 键可依次聚焦每个时间线节点（自动化测试通过）
// jsdom 里按 DOM 顺序逐个 focus()，activeElement 序列必须与节点顺序一致，
// 且每个节点的 aria-label 必须同时含年份与标题。
import test from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { renderTimeline } from "../src/timeline.js";
import { mock } from "./helpers.mjs";

test("AC2 every timeline node is Tab-focusable in DOM order", () => {
  const dom = new JSDOM("<!doctype html><body></body>");
  const ol = renderTimeline(dom.window.document, mock.timeline);
  dom.window.document.body.appendChild(ol);
  const nodes = [...ol.querySelectorAll(".timeline-node")];
  assert.equal(nodes.length, mock.timeline.length);
  assert.equal(nodes.length, 5);
  for (const n of nodes) assert.equal(n.getAttribute("tabindex"), "0");
  const order = [];
  for (const n of nodes) {
    n.focus();
    assert.equal(dom.window.document.activeElement, n);
    order.push(n.getAttribute("aria-label"));
  }
  assert.deepEqual(order, mock.timeline.map((t) => `${t.year} ${t.title}`));
});

test("AC2 aria-label reads year and title for every node", () => {
  const dom = new JSDOM("<!doctype html><body></body>");
  const ol = renderTimeline(dom.window.document, mock.timeline);
  for (const [i, n] of [...ol.querySelectorAll(".timeline-node")].entries()) {
    const label = n.getAttribute("aria-label");
    assert.ok(label.includes(mock.timeline[i].year), `node ${i} label lacks year`);
    assert.ok(label.includes(mock.timeline[i].title), `node ${i} label lacks title`);
  }
});
