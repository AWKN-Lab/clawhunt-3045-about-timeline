import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const root = join(dirname(fileURLToPath(import.meta.url)), "..");
export const mock = JSON.parse(readFileSync(join(root, "src/mock/about.json"), "utf8"));
export const css = readFileSync(join(root, "src/about.css"), "utf8");

// 取某 @media 块内某选择器的声明文本；找不到返回 null。
// 按大括号配对截取 media 块，只在块内找选择器，避免误取 base 规则。
// 同一查询可出现多个 media 块时逐个找，直到找到含该选择器的块。
export function mediaRule(mediaQuery, selector) {
  let from = 0;
  for (;;) {
    const start = css.indexOf(`@media (${mediaQuery})`, from);
    if (start < 0) return null;
    const open = css.indexOf("{", start);
    let depth = 0;
    let end = -1;
    for (let i = open; i < css.length; i++) {
      if (css[i] === "{") depth++;
      else if (css[i] === "}") { depth--; if (depth === 0) { end = i; break; } }
    }
    if (end < 0) return null;
    const block = css.slice(open + 1, end);
    const sel = block.indexOf(selector);
    if (sel >= 0) {
      const o = block.indexOf("{", sel);
      const c = block.indexOf("}", o);
      return block.slice(o + 1, c);
    }
    from = end + 1;
  }
}

export function baseRule(selector) {
  const sel = css.indexOf(selector);
  if (sel < 0) return null;
  const open = css.indexOf("{", sel);
  const close = css.indexOf("}", open);
  return css.slice(open + 1, close);
}
