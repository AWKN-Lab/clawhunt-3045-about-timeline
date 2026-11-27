// S4-SITE-011 Timeline 组件：每个节点都是可 Tab 聚焦的 li（tabindex="0"），
// aria-label 逐字读出年份与标题。顺序即 DOM 顺序，Tab 键按时间先后依次聚焦。
export function renderTimeline(doc, nodes) {
  const ol = doc.createElement("ol");
  ol.className = "timeline";
  ol.setAttribute("aria-label", "品牌时间线");
  for (const n of nodes) {
    const li = doc.createElement("li");
    li.className = "timeline-node";
    li.setAttribute("tabindex", "0");
    li.setAttribute("aria-label", `${n.year} ${n.title}`);
    const year = doc.createElement("div");
    year.className = "timeline-year";
    year.textContent = n.year;
    const title = doc.createElement("h3");
    title.className = "timeline-title";
    title.textContent = n.title;
    const text = doc.createElement("p");
    text.textContent = n.text;
    li.append(year, title, text);
    ol.appendChild(li);
  }
  return ol;
}

export function renderValues(doc, values) {
  const section = doc.createElement("section");
  section.className = "values";
  section.setAttribute("aria-label", "价值观");
  for (const v of values) {
    const card = doc.createElement("article");
    card.className = "values-card";
    const h = doc.createElement("h3");
    h.textContent = v.title;
    const p = doc.createElement("p");
    p.textContent = v.text;
    card.append(h, p);
    section.appendChild(card);
  }
  return section;
}

// 伙伴 logo 墙：有链接的用 <a>，无链接的用 <span tabindex="0">（可聚焦、不可点击，
// 不挂任何 click 处理器，CSS :focus-visible 恢复彩色）。
export function renderLogoWall(doc, partners) {
  const wall = doc.createElement("div");
  wall.className = "logo-wall";
  wall.setAttribute("aria-label", "合作伙伴");
  for (const p of partners) {
    let el;
    if (p.link) {
      el = doc.createElement("a");
      el.href = p.link;
    } else {
      el = doc.createElement("span");
      el.setAttribute("tabindex", "0");
    }
    el.className = "logo";
    el.textContent = p.name;
    wall.appendChild(el);
  }
  return wall;
}
