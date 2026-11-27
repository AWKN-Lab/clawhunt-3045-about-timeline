// S4-SITE-011 变异自证：在临时副本里逐项改坏实现，测试必须变红；改回后全绿。
// 变异 A：sanitize.js 改成恒等函数（不清 script）-> AC3 测试必须失败。
// 变异 B：timeline.js 删掉 tabindex="0" -> AC2 测试必须失败。
// 全程只动 /tmp 下的副本，不动本仓；node_modules 用符号链接复用。
import { execSync, spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

function runTests(cwd, file) {
  return spawnSync(process.execPath, ["--test", file], { cwd, encoding: "utf8", timeout: 120000 });
}

function freshCopy() {
  const dir = mkdtempSync(join(tmpdir(), "3045-mutation-"));
  for (const name of ["src", "tests", "scripts", "dist", "evidence", "package.json"]) {
    cpSync(join(root, name), join(dir, name), { recursive: true });
  }
  symlinkSync(join(root, "node_modules"), join(dir, "node_modules"), "dir");
  return dir;
}

let failures = 0;
function check(name, cond, detail = "") {
  console.log(`${cond ? "PASS" : "FAIL"}: ${name}${detail ? ` (${detail})` : ""}`);
  if (!cond) failures++;
}

// A 相：原样全绿
const r0 = runTests(root, "tests/test_ac3_sanitize.mjs");
check("A phase: AC3 tests pass unmutated", r0.status === 0, `exit ${r0.status}`);
const r0b = runTests(root, "tests/test_ac2_focus.mjs");
check("A phase: AC2 tests pass unmutated", r0b.status === 0, `exit ${r0b.status}`);

// B 相：变异 A，AC3 必须变红
const dirA = freshCopy();
try {
  const p = join(dirA, "src/sanitize.js");
  const src = readFileSync(p, "utf8");
  writeFileSync(p, src.replace("return DOMPurify.sanitize(html, { USE_PROFILES: { html: true } });", "return html;"));
  const r = runTests(dirA, "tests/test_ac3_sanitize.mjs");
  check("B phase (sanitize=identity): AC3 tests fail", r.status !== 0, `exit ${r.status}`);
  const hit = /not.*script|assert/i.test(r.stdout + r.stderr);
  check("B phase: failure is the script assertion", hit);
} finally { rmSync(dirA, { recursive: true, force: true }); }

// B 相：变异 B，AC2 必须变红
const dirB = freshCopy();
try {
  const p = join(dirB, "src/timeline.js");
  const src = readFileSync(p, "utf8");
  writeFileSync(p, src.replace('li.setAttribute("tabindex", "0");', "// tabindex removed by mutation"));
  const r = runTests(dirB, "tests/test_ac2_focus.mjs");
  check("B phase (no tabindex): AC2 tests fail", r.status !== 0, `exit ${r.status}`);
} finally { rmSync(dirB, { recursive: true, force: true }); }

// C 相：原样全绿（恢复验证）
const r2 = spawnSync(process.execPath, ["--test",
  "tests/test_ac1_layout.mjs", "tests/test_ac2_focus.mjs",
  "tests/test_ac3_sanitize.mjs", "tests/test_page.mjs",
], { cwd: root, encoding: "utf8", timeout: 180000 });
check("C phase: full suite passes after restore", r2.status === 0, `exit ${r2.status}`);

if (failures > 0) { console.log(`MUTATION CHECK: FAIL (${failures} checks failed)`); process.exit(1); }
console.log("MUTATION CHECK: PASS");
