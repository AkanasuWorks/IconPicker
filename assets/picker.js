const host = window.IconPickerHost;
const library = IconPickerIcons;
const model = IconPickerOrganizer;
const $ = id => document.getElementById(id);
let layout, selected, history = [], observers = [];
function element(tag, text) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  return node;
}
function iconButton(id, choose) {
  const icon = library.get(id);
  const button = element("button");
  button.className = "icon";
  button.title = icon.name;
  button.setAttribute("aria-label", icon.name);
  button.setAttribute("aria-pressed", String(id === selected));
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  for (const [tag, attributes] of icon.nodes) {
    const node = document.createElementNS(svg.namespaceURI, tag);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
    svg.append(node);
  }
  button.append(svg);
  button.onclick = choose;
  return button;
}
function choose(id) {
  selected = id;
  host.postMessage({type:"selected", id});
}
function openVariants(family) {
  const panel = $("variants");
  const heading = element("div");
  heading.className = "variant-heading";
  const close = element("button", "閉じる");
  close.onclick = () => { panel.hidden = true; };
  heading.append(element("strong", library.get(family.ids[0]).name), close);
  const grid = element("div");
  grid.className = "icons";
  for (const id of family.ids) grid.append(iconButton(id, () => choose(id)));
  panel.replaceChildren(heading, grid);
  panel.hidden = false;
  grid.querySelector("button")?.focus();
}
function draw() {
  observers.forEach(observer => observer.disconnect());
  observers = [];
  $("variants").hidden = true;
  $("outline").replaceChildren();
  $("catalog").replaceChildren();
  const query = $("search").value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const categories = [...new Set([...(layout.categories ?? []),
    ...layout.sections.filter(section => section.id !== "unclassified").map(section => section.category || "未分類")])];
  const sections = categories.flatMap(category =>
    layout.sections.filter(section => section.id !== "unclassified" && (section.category || "未分類") === category));
  sections.push(...layout.sections.filter(section => section.id === "unclassified"));
  if (!query.length && history.length) {
    const recent = element("div");
    recent.className = "history";
    recent.append(element("h2", "履歴"));
    const grid = element("div");
    grid.className = "icons";
    for (const id of history) grid.append(iconButton(id, () => choose(id)));
    recent.append(grid);
    $("catalog").append(recent);
  }
  const categoryNodes = new Map();
  for (const section of sections) {
    const families = section.families.filter(family =>
      !query.length || query.every(word => section.name.toLowerCase().includes(word) ||
        family.ids.some(id => library.get(id).search.includes(word))));
    if (!families.length) continue;
    const category = section.id === "unclassified" ? "無分類" : section.category || "未分類";
    if (!categoryNodes.has(category)) {
      const details = element("details");
      details.open = true;
      details.append(element("summary", category));
      $("outline").append(details);
      categoryNodes.set(category, details);
    }
    const block = element("section");
    block.dataset.section = section.id;
    const jump = element("button", section.name);
    jump.onclick = () => {
      $("catalog").scrollTop += block.getBoundingClientRect().top - $("catalog").getBoundingClientRect().top;
    };
    categoryNodes.get(category).append(jump);
    const grid = element("div");
    grid.className = "icons";
    block.append(element("h2", section.name), grid);
    $("catalog").append(block);
    let cursor = 0;
    const sentinel = element("div");
    const append = () => {
      for (const family of families.slice(cursor, cursor + 50)) {
        const tile = element("div");
        tile.className = "tile";
        tile.append(iconButton(family.ids[0], () =>
          family.ids.length > 1 ? openVariants(family) : choose(family.ids[0])));
        if (family.ids.length > 1) {
          const count = element("span", String(family.ids.length));
          count.className = "count";
          tile.append(count);
        }
        grid.append(tile);
      }
      cursor += 50;
      if (cursor >= families.length) sentinel.remove();
    };
    block.append(sentinel);
    append();
    if (cursor < families.length && typeof IntersectionObserver !== "undefined") {
      const observer = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          append();
          if (cursor >= families.length) observer.disconnect();
        }
      }, {root:$("catalog"),rootMargin:"120px"});
      observers.push(observer);
      observer.observe(sentinel);
    } else while (cursor < families.length) append();
  }
  $("status").textContent = $("catalog").childElementCount ? "" : "一致するアイコンがありません";
}
window.addEventListener("message", event => {
  const message = event.data;
  if (message.type !== "load") return;
  try {
    const existing = message.layout ?? model.initial(library.icons, library.groups);
    model.validate(existing, library.icons);
    layout = model.prepareLayout(existing, library.icons, library.groups, IconPickerClassification);
    selected = message.selected;
    history = [...new Set(message.history ?? [])].filter(id => library.get(id)).slice(0,14);
    draw();
  } catch (error) {
    $("status").textContent = String(error);
  }
});
$("search").oninput = () => { if (layout) draw(); };
$("cancel").onclick = () => host.postMessage({type:"cancel"});
$("organize").onclick = () => host.postMessage({type:"organize"});
document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    if (!$("variants").hidden) $("variants").hidden = true;
    else host.postMessage({type:"cancel"});
  }
});
host.postMessage({type:"ready"});
