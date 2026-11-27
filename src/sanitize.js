// S4-SITE-011 品牌故事富文本清洗：接口已清洗一次，前端再用本地打包的
// DOMPurify 二次清洗。DOMPurify 来自 npm 本地安装（node_modules/dompurify），
// 构建脚本把它拷进 dist/vendor/，页面不引用任何 CDN。
import createDOMPurify from "dompurify";
import { JSDOM } from "jsdom";

const { window } = new JSDOM("");
const DOMPurify = createDOMPurify(window);

export function sanitizeStory(html) {
  return DOMPurify.sanitize(html, { USE_PROFILES: { html: true } });
}
