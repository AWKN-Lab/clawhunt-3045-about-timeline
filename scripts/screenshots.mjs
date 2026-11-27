// S4-SITE-011 截图脚本：4 档视口（375 / 768 / 1280 / 1440）各出一张整页截图，
// 供 AC1 人工核对（375 纵向、1280 横向）。用本机 headless Chrome，
// CHROME_BIN 未设时按顺序找：playwright 缓存 -> chromium -> google-chrome；
// 找不到则只核对已提交的截图文件存在且尺寸正确，不静默跳过。
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const shotsDir = join(root, "evidence/screenshots");
const SHOTS = [
  { file: "375.png", width: 375, height: 2200 },
  { file: "768.png", width: 768, height: 2000 },
  { file: "1280.png", width: 1280, height: 1700 },
  { file: "1440.png", width: 1440, height: 1700 },
];

function pngSize(p) {
  const b = readFileSync(p);
  if (b.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a") throw new Error(`${p}: not PNG`);
  return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
}

function findChrome() {
  if (process.env.CHROME_BIN && existsSync(process.env.CHROME_BIN)) return process.env.CHROME_BIN;
  const home = process.env.HOME || "";
  for (const d of readdirSync(join(home, ".cache/ms-playwright"))) {
    if (!d.startsWith("chromium-")) continue;
    const p = join(home, ".cache/ms-playwright", d, "chrome-linux64/chrome");
    if (existsSync(p)) return p;
  }
  for (const name of ["chromium", "chromium-browser", "google-chrome"]) {
    try {
      return execFileSync("which", [name], { encoding: "utf8" }).trim();
    } catch { /* next */ }
  }
  return null;
}

const chrome = findChrome();
if (!chrome) {
  console.log("SCREENSHOTS: no headless chrome found; verifying committed evidence files only");
  for (const s of SHOTS) {
    const p = join(shotsDir, s.file);
    if (!existsSync(p)) throw new Error(`missing committed screenshot ${s.file}`);
    const size = pngSize(p);
    if (size.width !== s.width) throw new Error(`${s.file}: width ${size.width} != ${s.width}`);
    console.log(`SCREENSHOTS: ${s.file} committed ${size.width}x${size.height} ${statSync(p).size} bytes`);
  }
  console.log("SCREENSHOTS: OK (committed evidence verified)");
  process.exit(0);
}
console.log(`SCREENSHOTS: chrome=${chrome}`);
for (const s of SHOTS) {
  const out = join(shotsDir, s.file);
  execFileSync(chrome, [
    "--headless=new", "--disable-gpu", "--no-sandbox",
    `--window-size=${s.width},${s.height}`,
    `--screenshot=${out}`,
    `file://${join(root, "dist/about.html")}`,
  ], { stdio: "pipe", timeout: 120000 });
  const size = pngSize(out);
  if (size.width !== s.width) throw new Error(`${s.file}: width ${size.width} != ${s.width}`);
  console.log(`SCREENSHOTS: ${s.file} ${size.width}x${size.height} ${statSync(out).size} bytes`);
}
console.log("SCREENSHOTS: OK (4 viewports)");
