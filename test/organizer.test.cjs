const { test } = require("node:test"),
  assert = require("node:assert/strict"),
  fs = require("node:fs"),
  vm = require("node:vm"),
  { JSDOM } = require("jsdom");
const M = require("../assets/icon-organizer-model");
const context = {};
vm.runInNewContext(fs.readFileSync("assets/tabler-icons.js", "utf8"), context);
const { icons, groups } = context.IconPickerIcons;
test("organizer preserves every icon once while grouping, separating, reordering and moving sections", () => {
  let data = M.initial(icons, groups);
  assert.equal(M.validate(data, icons), true);
  const s = data.sections.find((s) => s.families.length > 2),
    a = s.families[0].ids[0],
    b = s.families[1].ids[0],
    original = s.families[0].ids.length;
  data = M.move(
    data,
    { kind: "family", section: s.id, id: a },
    { section: s.id, id: b, merge: true },
  );
  assert.equal(M.validate(data, icons), true);
  assert.ok(
    data.sections
      .find((x) => x.id === s.id)
      .families.find((f) => f.ids.includes(b))
      .ids.includes(a),
  );
  data = M.move(
    data,
    { kind: "member", section: s.id, id: a },
    { section: s.id },
  );
  assert.equal(M.validate(data, icons), true);
  assert.deepEqual(
    data.sections.find((x) => x.id === s.id).families.at(-1).ids,
    [a],
  );
  const other = data.sections.find((x) => x.id !== s.id);
  data = M.move(
    data,
    { kind: "family", section: s.id, id: a },
    { section: other.id },
  );
  assert.equal(M.validate(data, icons), true);
  data = M.move(
    data,
    { kind: "section", section: other.id },
    { section: s.id },
  );
  assert.equal(
    data.sections.findIndex((x) => x.id === other.id) + 1,
    data.sections.findIndex((x) => x.id === s.id),
  );
  assert.ok(original > 0);
});
test("organizer renames and adds sections, persists edits, and supports Undo/Redo", () => {
  const dom = new JSDOM(
      '<header><span id="status"></span><input id="search"><button id="add"></button><button id="expand"></button><button id="undo"></button><button id="redo"></button><button id="export"></button><button id="reset"></button></header><main id="sections"></main>',
      { runScripts: "outside-only" },
    ),
    w = dom.window,
    sent = [];
  w.IconPickerHost = {postMessage: m => sent.push(m)};
  w.structuredClone = structuredClone;
  for (const file of [
    "tabler-icons.js",
    "icon-classification.js",
    "variants.js", "icon-organizer-model.js",
    "organizer-editors.js", "icon-organizer.js",
  ])
    w.eval(fs.readFileSync("assets/" + file, "utf8"));
  w.dispatchEvent(new w.MessageEvent("message", { data: { type: "load" } }));
  const count = w.document.querySelectorAll(".organizer-section").length;
  assert.ok(count > 30);
  w.document.getElementById("add").click();
  assert.equal(
    w.document.querySelectorAll(".organizer-section").length,
    count + 1,
  );
  assert.equal(
    w.document.activeElement.getAttribute("aria-label"),
    "セクション名",
  );
  const name = w.document.activeElement;
  name.value = "自分の分類";
  name.dispatchEvent(new w.Event("change"));
  assert.equal(sent.at(-1).layout.sections[0].name, "自分の分類");
  w.document.getElementById("undo").click();
  assert.equal(sent.at(-1).layout.sections[0].name, "新しいセクション");
  w.document.getElementById("redo").click();
  assert.equal(sent.at(-1).layout.sections[0].name, "自分の分類");
  w.document.getElementById("export").click();
  assert.equal(sent.at(-1).type, "export");
  dom.window.close();
});
test("members reorder inside a family without losing icons and the first becomes its representative", () => {
  let data = M.initial(icons, groups);
  const section = data.sections.find((s) =>
      s.families.some((f) => f.ids.length > 2),
    ),
    family = section.families.find((f) => f.ids.length > 2),
    first = family.ids[0],
    last = family.ids.at(-1);
  data = M.move(
    data,
    { kind: "member", section: section.id, id: last },
    { section: section.id, id: first, member: true },
  );
  assert.equal(M.validate(data, icons), true);
  assert.equal(
    data.sections
      .find((s) => s.id === section.id)
      .families.find((f) => f.ids.includes(first)).ids[0],
    last,
  );
});
test("matrix aligns shared suffixes and cell placement preserves every icon with Undo-compatible metadata", () => {
  const data = M.initial(icons, groups),
    view = M.matrix(data),
    base = view.bases.find((b) =>
      b.ids.some((id) => view.rowFor(id, b.id) === "plus"),
    );
  assert.ok(base);
  assert.ok(view.rows.some((r) => r.id === "off"));
  const variant = base.ids.find((id) => view.rowFor(id, base.id) === "plus");
  assert.equal(view.rowFor(variant, base.id), "plus");
  const target = view.bases.find((b) => b.id !== base.id),
    next = M.placeInMatrix(
      data,
      { section: base.section, id: variant },
      target.id,
      "plus",
    );
  assert.equal(M.validate(next, icons), true);
  assert.ok(
    M.matrix(next)
      .bases.find((b) => b.id === target.id)
      .ids.includes(variant),
  );
  assert.equal(M.matrix(next).rowFor(variant, target.id), "plus");
  assert.equal(data.matrix, undefined);
  const restored = JSON.parse(JSON.stringify(next));
  assert.equal(M.matrix(restored).rowFor(variant, target.id), "plus");
});
test("matrix renders a bounded visible window with separate base headers and two row labels", () => {
  const dom = new JSDOM(
      '<span id="status"></span><input id="search"><button id="add"></button><button id="expand"></button><button id="undo"></button><button id="redo"></button><button id="export"></button><button id="reset"></button><main id="sections"></main><button id="addModifier"></button><div id="matrixViewport"><div id="matrixCanvas"></div></div>',
      { runScripts: "outside-only" },
    ),
    w = dom.window,
    sent = [];
  w.IconPickerHost = {postMessage: m => sent.push(m)};
  w.structuredClone = structuredClone;
  for (const file of [
    "tabler-icons.js",
    "icon-classification.js",
    "variants.js", "icon-organizer-model.js",
    "organizer-editors.js", "icon-organizer.js",
  ])
    w.eval(fs.readFileSync("assets/" + file, "utf8"));
  w.dispatchEvent(new w.MessageEvent("message", { data: { type: "load" } }));
  assert.ok(w.document.querySelector(".virtual-header"));
  const baseInput = w.document.querySelector('[data-modifier="base"]');
  assert.equal(baseInput.readOnly, false);
  baseInput.value = "標準";
  baseInput.dispatchEvent(new w.Event("change"));
  assert.equal(
    w.document.querySelector('[data-modifier="base"]').value,
    "標準",
  );
  const clear = w.document.querySelector('[data-modifier="base"]');
  clear.value = "";
  clear.dispatchEvent(new w.Event("change"));
  assert.equal(w.document.querySelector('[data-modifier="base"]').value, "基本形");
  assert.ok(w.document.querySelector(".matrix-symbol"));
  assert.ok(w.document.querySelector(".transposed-matrix"));
  assert.ok(w.document.querySelectorAll(".matrix-cell").length < 100);
  w.document.getElementById("addModifier").click();
  assert.equal(w.document.activeElement.value, "");
  w.document.activeElement.value = "独自差分";
  w.document.activeElement.dispatchEvent(new w.Event("change"));
  assert.ok(sent.at(-1).layout.matrix.rows.some((r) => r.label === "独自差分"));
  dom.window.close();
});
test("matrix omits standalone icons but retains the unlabelled base row", () => {
  const data = M.initial(icons, groups);
  data.matrix = { rows: [{ id: "base", label: "元の形", symbol: "○" }] };
  const view = M.matrix(data);
  assert.ok(view.bases.length > 0);
  assert.ok(view.bases.every((b) => b.ids.length > 1));
  assert.equal(
    view.rows.some((r) => r.id === "base"),
    true,
  );
  assert.equal(view.rows[0].label, "");
  assert.equal(view.rows[0].symbol, "");
  assert.equal(view.rowFor(view.bases[0].id, view.bases[0].id), "base");
  const standalone = data.sections
    .flatMap((s) => s.families)
    .find((f) => f.ids.length === 1).ids[0];
  assert.equal(
    view.bases.some((b) => b.id === standalone),
    false,
  );
  assert.equal(M.validate(data, icons), true);
});

test("automatic modifier names have no Japanese captions even when restored from saved data", () => {
  const data = M.initial(icons, groups);
  data.matrix = {
    rows: [
      { id: "plus", label: "追加", symbol: "＋" },
      { id: "off", label: "斜線", symbol: "╱" },
    ],
  };
  const rows = M.matrix(data).rows;
  for (const id of ["plus", "minus", "off", "check", "other"]) {
    const row = rows.find((r) => r.id === id);
    if (row) assert.equal(row.label, "");
  }
  assert.equal(rows.find((r) => r.id === "plus").symbol, "＋");
});
test("all default labels are blank; manually entered labels including base persist and may be cleared", () => {
  const data = M.initial(icons, groups);
  assert.ok(M.matrix(data).rows.every((r) => r.label === ""));
  const rows = M.matrix(data).rows;
  rows.find((r) => r.id === "base").label = "標準";
  rows.find((r) => r.id === "off").label = "斜線";
  data.matrix = { rows, labelsEditable: true };
  assert.equal(M.matrix(data).rows.find((r) => r.id === "base").label, "標準");
  assert.equal(M.matrix(data).rows.find((r) => r.id === "off").label, "斜線");
  data.matrix.rows.find((r) => r.id === "off").label = "";
  assert.equal(M.matrix(data).rows.find((r) => r.id === "off").label, "");
});
test("a multi-icon group with no non-base cells does not produce an empty comparison column", () => {
  const data = M.initial(icons, groups),
    base = M.matrix(data).bases[0];
  data.matrix = {
    rowByIcon: Object.fromEntries(base.ids.map((id) => [id, "base"])),
  };
  assert.equal(
    M.matrix(data).bases.some((b) => b.id === base.id),
    false,
  );
  assert.equal(M.validate(data, icons), true);
});
test("matrix columns always sort by group size while manual row order is retained", () => {
  const data = M.initializeCountOrder(M.initial(icons, groups)),
    v = M.matrix(data),
    count = (b) =>
      b.ids.filter((id) => id !== b.id && v.rowFor(id, b.id) !== "base").length;
  for (let i = 1; i < v.bases.length; i++)
    assert.ok(count(v.bases[i - 1]) >= count(v.bases[i]));
  const occurrences = (r) =>
      v.bases.reduce(
        (n, b) => n + b.ids.filter((id) => v.rowFor(id, b.id) === r.id).length,
        0,
      ),
    rows = v.rows.filter((r) => r.id !== "base" && !r.singleton);
  for (let i = 1; i < rows.length; i++)
    assert.ok(occurrences(rows[i - 1]) >= occurrences(rows[i]));
  const col = v.bases.at(-1).id,
    row = rows.filter((r) => !r.singleton).at(-1).id;
  data.matrix = { baseOrder: [col], rowOrder: [row] };
  const manual = M.matrix(data);
  assert.equal(manual.bases[0].id, v.bases[0].id);
  assert.equal(manual.rows.filter((r) => r.id !== "base")[0].id, row);
});

test("row count ordering initializes once and preserves row order after edits and reopening", () => {
  const raw = M.initial(icons, groups),
    original = M.matrix(raw);
  raw.matrix = {
    baseOrder: original.bases.map((b) => b.id).reverse(),
    rowOrder: original.rows.map((r) => r.id).reverse(),
  };
  const once = M.initializeCountOrder(raw),
    view = M.matrix(once);
  assert.equal(once.matrix.countOrderApplied, 1);
  assert.equal(M.initializeCountOrder(once), once);
  const manual = JSON.parse(JSON.stringify(once));
  manual.matrix.baseOrder.reverse();
  manual.matrix.rowOrder = manual.matrix.rowOrder
    .filter((id) => id !== "base")
    .reverse();
  const first = M.matrix(manual).bases[0].id;
  assert.equal(M.initializeCountOrder(manual), manual);
  assert.equal(
    M.matrix(M.initializeCountOrder(JSON.parse(JSON.stringify(manual))))
      .bases[0].id,
    first,
  );
  const family = manual.sections
    .flatMap((s) => s.families)
    .find((f) => f.ids.includes(first));
  manual.matrix.rowByIcon = Object.fromEntries(
    family.ids.slice(1).map((id) => [id, "other"]),
  );
  assert.equal(M.matrix(manual).bases[0].id, first);
});
test("multi-selection moves groups together or merges them without losing any icon", () => {
  const data = M.initial(icons, groups),
    s = data.sections.find((s) => s.families.length > 3),
    ids = s.families.slice(0, 2).flatMap((f) => f.ids),
    target = data.sections.find((x) => x.id !== s.id),
    merged = M.moveSelected(data, ids, {
      section: target.id,
      id: target.families[0].ids[0],
      merge: true,
    });
  assert.equal(M.validate(merged, icons), true);
  assert.ok(
    ids.every((id) =>
      merged.sections
        .find((x) => x.id === target.id)
        .families[0].ids.includes(id),
    ),
  );
  const independent = M.moveSelected(data, ids, { section: target.id });
  assert.equal(M.validate(independent, icons), true);
  assert.equal(
    independent.sections.find((x) => x.id === target.id).families.at(-1).ids
      .length,
    s.families[1].ids.length,
  );
});
test("outline edits categories and sections, selection moves multiple groups, and edge dragging scrolls", () => {
  const html = fs.readFileSync("assets/organizer.html","utf8"),
    dom = new JSDOM(html, { runScripts: "outside-only" }),
    w = dom.window,
    sent = [],
    frames = [];
  w.IconPickerHost = {postMessage: m => sent.push(m)};
  w.structuredClone = structuredClone;
  w.requestAnimationFrame = (fn) => {
    frames.push(fn);
    return frames.length;
  };
  w.cancelAnimationFrame = () => {};
  for (const file of [
    "tabler-icons.js",
    "icon-classification.js",
    "variants.js", "icon-organizer-model.js",
    "organizer-editors.js", "icon-organizer.js",
  ])
    w.eval(fs.readFileSync("assets/" + file, "utf8"));
  const d = w.document;
  w.dispatchEvent(new w.MessageEvent("message", { data: { type: "load" } }));
  assert.deepEqual(
    [...d.querySelectorAll("#sections .organizer-section")].map(
      (n) => n.dataset.section,
    ),
    [...d.querySelectorAll("#organizerOutline .outline-section")].map(
      (n) => n.dataset.section,
    ),
    "section list follows outline grouping and order",
  );
  const outlineName = d.querySelector('[aria-label="目次の小セクション名"]'),
    targetSection = d.querySelector("#sections [data-section]"),
    scrollPane = d.getElementById("sections");
  scrollPane.getBoundingClientRect = () => ({ top: 100 });
  targetSection.getBoundingClientRect = () => ({ top: 420 });
  scrollPane.scrollTop = 0;
  outlineName.click();
  assert.equal(scrollPane.scrollTop, 320);
  assert.equal(outlineName.readOnly, true);
  outlineName.dispatchEvent(new w.MouseEvent("dblclick", { bubbles: true }));
  assert.equal(outlineName.readOnly, false);
  outlineName.blur();
  assert.equal(outlineName.readOnly, true);
  const categoryGroups = [...d.querySelectorAll(".outline-group")],
    sourceCategory = categoryGroups.at(-1).dataset.category,
    targetCategory = categoryGroups[0].dataset.category;
  const categoryDrag = new w.Event("dragstart", { bubbles: true });
  categoryDrag.dataTransfer = { setData() {} };
  categoryGroups
    .at(-1)
    .querySelector(".category-grip")
    .dispatchEvent(categoryDrag);
  categoryGroups[0].getBoundingClientRect = () => ({ top: 100, height: 200 });
  const categoryDrop = new w.Event("drop", { bubbles: true, cancelable: true });
  categoryDrop.clientY = 101;
  categoryGroups[0].dispatchEvent(categoryDrop);
  assert.equal(sent.at(-1).layout.categories[0], sourceCategory);
  assert.equal(
    d.querySelector(".outline-group").dataset.category,
    sourceCategory,
  );
  assert.deepEqual(
    [...d.querySelectorAll("#sections .organizer-section")].map(
      (n) => n.dataset.section,
    ),
    [...d.querySelectorAll("#organizerOutline .outline-section")].map(
      (n) => n.dataset.section,
    ),
  );
  d.getElementById("undo").click();
  assert.equal(
    d.querySelector(".outline-group").dataset.category,
    targetCategory,
  );
  const movingSub = d.querySelector(".outline-section"),
    movingId = movingSub.dataset.section,
    targetGroup = [...d.querySelectorAll(".outline-group")].find(
      (g) => g !== movingSub.closest(".outline-group"),
    );
  const subDrag = new w.Event("dragstart", { bubbles: true });
  subDrag.dataTransfer = { setData() {} };
  movingSub.dispatchEvent(subDrag);
  targetGroup.dispatchEvent(
    new w.Event("drop", { bubbles: true, cancelable: true }),
  );
  assert.equal(
    sent.at(-1).layout.sections.find((s) => s.id === movingId).category,
    targetGroup.dataset.category,
  );
  d.getElementById("undo").click();
  const category = d.querySelector('[aria-label="大セクション名"]'),
    old = category.value;
  category.value = "編集した大分類";
  category.dispatchEvent(new w.Event("change"));
  assert.ok(
    sent.at(-1).layout.sections.filter((s) => (s.category || "未分類") === old)
      .length === 0,
  );
  d.getElementById("showMatrix").click();
  assert.equal(d.querySelectorAll("#sections .family-card").length, 0);
  assert.ok(d.querySelectorAll(".virtual-cell").length < 200);
  d.querySelector(".matrix-symbol").click();
  const markSearch = d.querySelector('[aria-label="マークを検索"]');
  markSearch.value = "abacus";
  markSearch.dispatchEvent(new w.Event("input"));
  d.querySelector('.modifier-icon-list button[aria-label="abacus"]').click();
  assert.equal(
    sent.at(-1).layout.matrix.rows.find((r) => r.id === "base").icon,
    "tabler:outline:abacus",
  );
  assert.equal(d.querySelector(".modifier-icon-picker"), null);
  assert.ok(d.querySelector(".matrix-symbol svg"));
  d.getElementById("showSections").click();
  assert.deepEqual(
    [...d.querySelectorAll("#sections .organizer-section")].map(
      (n) => n.dataset.section,
    ),
    [...d.querySelectorAll("#organizerOutline .outline-section")].map(
      (n) => n.dataset.section,
    ),
    "section list follows outline grouping and order",
  );
  const small = d.querySelector('[aria-label="目次の小セクション名"]');
  small.value = "小分類の編集";
  small.dispatchEvent(new w.Event("change"));
  assert.ok(sent.at(-1).layout.sections.some((s) => s.name === "小分類の編集"));
  assert.equal(d.querySelector(".icon-selection"), null);
  const representatives = d.querySelectorAll("#sections .representative");
  representatives[0].dispatchEvent(
    new w.MouseEvent("click", { bubbles: true }),
  );
  representatives[1].dispatchEvent(
    new w.MouseEvent("click", { bubbles: true, metaKey: true }),
  );
  assert.ok(representatives[0].classList.contains("selected-icon"));
  assert.ok(representatives[1].classList.contains("selected-icon"));
  representatives[2].dispatchEvent(
    new w.MouseEvent("click", { bubbles: true, shiftKey: true }),
  );
  assert.ok(representatives[1].classList.contains("selected-icon"));
  assert.ok(representatives[2].classList.contains("selected-icon"));
  assert.equal(representatives[0].classList.contains("selected-icon"), false);
  representatives[0].dispatchEvent(
    new w.MouseEvent("click", { bubbles: true, metaKey: true }),
  );
  representatives[0].dispatchEvent(
    new w.MouseEvent("click", { bubbles: true, metaKey: true }),
  );
  assert.equal(representatives[0].classList.contains("selected-icon"), false);
  representatives[0].dispatchEvent(
    new w.MouseEvent("click", { bubbles: true, metaKey: true }),
  );
  assert.match(d.getElementById("selectionStatus").textContent, /個選択中/);
  const event = (type, props = {}) => {
    const e = new w.Event(type, { bubbles: true, cancelable: true });
    Object.assign(e, props);
    return e;
  };
  d.querySelector("#sections .representative span").dispatchEvent(
    event("dragstart", { dataTransfer: { setData() {} } }),
  );
  const pane = d.getElementById("sections");
  pane.getBoundingClientRect = () => ({
    left: 0,
    right: 300,
    top: 100,
    bottom: 600,
  });
  pane.scrollTop = 300;
  d.dispatchEvent(event("dragover", { clientX: 150, clientY: 104 }));
  frames.shift()();
  assert.ok(pane.scrollTop < 300, "top edge autoscroll works while dragging");
  d.getElementById("search").value = "active-filter";
  const zone = [...d.querySelectorAll(".section-drop")].at(-1);
  zone.dispatchEvent(event("drop"));
  assert.equal(M.validate(sent.at(-1).layout, icons), true);
  d.getElementById("clearSelection").click();
  assert.equal(d.getElementById("selectionStatus").textContent, "");
  dom.window.close();
});
test("selected members split at their own family edge, including its current representative", () => {
  const data = M.initial(icons, groups),
    s = data.sections.find((s) => s.families.some((f) => f.ids.length > 3)),
    f = s.families.find((f) => f.ids.length > 3),
    selected = f.ids.slice(0, 2);
  for (const after of [false, true]) {
    const next = M.moveSelected(data, selected, {
      section: s.id,
      id: f.ids[0],
      after,
      merge: false,
    });
    assert.equal(M.validate(next, icons), true);
    const families = next.sections.find((x) => x.id === s.id).families;
    assert.deepEqual(
      families.find((x) => x.ids.includes(selected[0])).ids,
      selected,
    );
    assert.equal(
      families.find((x) => x.ids.includes(f.ids[2])).ids.length,
      f.ids.length - 2,
    );
  }
});

test("column count sorting updates after merging and splitting regardless of saved column order", () => {
  const data = M.initializeCountOrder(M.initial(icons, groups)),
    before = M.matrix(data),
    largest = before.bases[0],
    small = before.bases.at(-1);
  data.matrix.baseOrder = [small.id, largest.id];
  assert.equal(M.matrix(data).bases[0].id, largest.id);
  const merged = M.moveSelected(data, largest.ids, {
    section: small.section,
    id: small.id,
    merge: true,
  });
  assert.equal(M.validate(merged, icons), true);
  assert.equal(M.matrix(merged).bases[0].id, small.id);
  const split = M.moveSelected(merged, largest.ids, {
    section: largest.section,
  });
  assert.equal(M.validate(split, icons), true);
  assert.equal(M.matrix(split).bases[0].id, largest.id);
  assert.deepEqual(
    M.matrix(split).rows.map((r) => r.id),
    M.matrix(data).rows.map((r) => r.id),
  );
});
test("single-occurrence modifiers share the third row without losing their logical assignments", () => {
  const data = M.initial(icons, groups),
    view = M.matrix(data),
    counts = new Map();
  for (const b of view.bases)
    for (const id of b.ids) {
      const row = view.rowFor(id, b.id);
      counts.set(row, (counts.get(row) ?? 0) + 1);
    }
  const bucket = view.rows[2];
  assert.equal(bucket.singleton, true);
  assert.ok(bucket.members.length > 1);
  assert.ok(bucket.members.every((id) => counts.get(id) === 1));
  assert.equal(view.rows.filter((r) => r.singleton).length, 1);
  for (const row of view.rows.filter((r) => !r.singleton && r.id !== "base"))
    assert.notEqual(counts.get(row.id), 1);
  for (const b of view.bases)
    for (const id of b.ids) {
      const row = view.rowFor(id, b.id);
      assert.equal(
        view.rows.filter((r) => r.id === row || r.members?.includes(row))
          .length,
        1,
      );
    }
  const single = bucket.members[0],
    labelled = structuredClone(data);
  labelled.matrix = {
    rows: view.allRows.map((r) =>
      r.id === single ? { ...r, label: "個別の説明" } : r,
    ),
    labelsEditable: true,
  };
  assert.equal(
    M.matrix(labelled).allRows.find((r) => r.id === single).label,
    "個別の説明",
  );
});
test("this update sorts existing modifier rows by count once, overriding previous manual order", () => {
  const raw = M.initializeCountOrder(M.initial(icons, groups)),
    before = M.matrix(raw);
  raw.matrix.rowOrder = before.allRows.map((r) => r.id).reverse();
  const next = M.resortRowsOnce(raw);
  assert.notEqual(next, raw);
  assert.equal(next.matrix.singletonSortApplied, 1);
  const v = M.matrix(next),
    counts = new Map();
  for (const b of v.bases)
    for (const id of b.ids) {
      const row = v.rowFor(id, b.id);
      counts.set(row, (counts.get(row) ?? 0) + 1);
    }
  const rows = v.rows.filter((r) => r.id !== "base" && !r.singleton);
  for (let i = 1; i < rows.length; i++)
    assert.ok(
      (counts.get(rows[i - 1].id) ?? 0) >= (counts.get(rows[i].id) ?? 0),
    );
  next.matrix.rowOrder.reverse();
  const edited = M.matrix(next).rows.map((r) => r.id);
  assert.equal(M.resortRowsOnce(next), next);
  assert.deepEqual(
    M.matrix(M.resortRowsOnce(JSON.parse(JSON.stringify(next)))).rows.map(
      (r) => r.id,
    ),
    edited,
  );
});
test("subsections move between large categories by target subsection or whole category without losing icons", () => {
  const data = M.initial(icons, groups),
    source = data.sections[0],
    target = data.sections.find((s) => s.category !== source.category);
  const placed = M.move(
    data,
    { kind: "section", section: source.id },
    { section: target.id, after: true },
  );
  assert.equal(M.validate(placed, icons), true);
  assert.equal(
    placed.sections.find((s) => s.id === source.id).category,
    target.category,
  );
  assert.equal(
    placed.sections.findIndex((s) => s.id === source.id),
    placed.sections.findIndex((s) => s.id === target.id) + 1,
  );
  const empty = M.moveSectionToCategory(data, source.id, "新分類");
  assert.equal(M.validate(empty, icons), true);
  assert.equal(
    empty.sections.find((s) => s.id === source.id).category,
    "新分類",
  );
  assert.ok(empty.categories.includes(source.category));
  assert.ok(empty.categories.includes("新分類"));
  assert.equal(
    M.move(
      data,
      { kind: "section", section: source.id },
      { section: source.id },
    ),
    data,
  );
});
test("matrix frames grow to fit crowded icon cells and preserve row offsets", () => {
  const view = M.matrix(M.initial(icons, groups)),
    g = M.matrixGeometry(view);
  assert.equal(g.columnWidth, 96);
  assert.equal(g.tops[0], 44);
  assert.ok(g.heights.every((h) => h >= 48));
  const bucket = view.rows.findIndex((r) => r.singleton);
  assert.ok(g.heights[bucket] > 48);
  for (let i = 1; i < g.tops.length; i++)
    assert.equal(g.tops[i], g.tops[i - 1] + g.heights[i - 1]);
  assert.equal(g.height, g.tops.at(-1) + g.heights.at(-1));
  for (const row of view.rows) {
    const index = view.rows.indexOf(row);
    for (const base of view.bases) {
      const count = base.ids.filter((id) =>
        row.singleton
          ? row.members.includes(view.rowFor(id, base.id))
          : view.rowFor(id, base.id) === row.id,
      ).length;
      assert.ok(g.heights[index] >= Math.ceil(count / 3) * 24 + 12);
    }
  }
});
test("small modifier rows are grouped and count-sorted once without reapplying after edits", () => {
  const data = M.resortRowsOnce(M.initializeCountOrder(M.initial(icons, groups)));
  data.matrix.rowOrder.reverse();
  const next = M.groupSmallRowsOnce(data), view = M.matrix(next), counts = new Map();
  for (const base of view.bases) for (const id of base.ids) {
    const row = view.rowFor(id, base.id);
    counts.set(row, (counts.get(row) ?? 0) + 1);
  }
  assert.ok(next.matrix.smallRowMembers.some(id => counts.get(id) > 1));
  assert.ok(next.matrix.smallRowMembers.every(id => (counts.get(id) ?? 0) <= 5));
  assert.deepEqual(view.rows[2].members, next.matrix.smallRowMembers);
  const remaining = view.rows.filter(r => r.id !== 'base' && !r.singleton);
  assert.ok(remaining.every(r => counts.get(r.id) > 5));
  for (let i = 1; i < remaining.length; i++) assert.ok(counts.get(remaining[i-1].id) >= counts.get(remaining[i].id));
  next.matrix.rowOrder.reverse();
  assert.equal(M.groupSmallRowsOnce(next), next);
  assert.equal(M.validate(next, icons), true);
});
test('classification review separates independent silhouettes and groups arrows by complete shape',()=>{
 const data=M.initial(icons,groups), next=M.curateClassificationOnce(data,icons);
 const family=n=>next.sections.flatMap(s=>s.families).find(f=>f.ids.includes('tabler:outline:'+n));
 assert.equal(M.validate(next,icons),true);
 assert.equal(family('arrow-up-left'),family('arrow-down-right'));
 assert.notEqual(family('arrow-up-left'),family('arrow-up-circle'));
 assert.equal(family('arrow-up-circle'),family('arrow-down-circle'));
 assert.notEqual(family('message'),family('message-2'));
 assert.equal(family('message-2'),family('message-2-off'));
 assert.equal(family('book'),family('book-2'));
 assert.notEqual(next.matrix.rowByIcon['tabler:outline:number-2'],'base');
 assert.equal(next.matrix.rowByIcon['tabler:outline:arrow-up-left'],'up-left');
 assert.equal(next.matrix.rowByIcon['tabler:outline:book-2'],'base');
 assert.equal(M.curateClassificationOnce(next,icons),next);
});
test('consistent classification keeps common decorations visible and separates off silhouettes',()=>{
 const data=M.refineClassificationOnce(M.curateClassificationOnce(M.initial(icons,groups),icons),icons);
 const section=n=>data.sections.find(s=>s.families.some(f=>f.ids.includes('tabler:outline:'+n)));
 assert.equal(M.validate(data,icons),true);
 assert.equal(section('camera').name,'写真');
 assert.equal(section('badge-hd').name,'映像');
 assert.ok(data.sections.every(s=>!s.name.includes('・') && !['記号','マーク'].includes(s.name)));
 assert.equal(section('shield').category,section('device-laptop').category);
 for(const s of data.sections) for(const f of s.families) {
  const off=f.ids.filter(id=>id.endsWith('-off'));
  assert.ok(off.length<=1, f.ids.join(','));
 }
 const view=M.matrix(data);
 assert.ok(!view.rows.find(r=>r.singleton)?.members.some(r=>data.matrix.visibleModifiers.includes(r)));
 assert.equal(M.refineClassificationOnce(data,icons),data);
});
test('semantic review separates real windows, shields, network, games and aligns related shapes',()=>{
 const d=M.reviewSemanticsOnce(M.refineClassificationOnce(M.curateClassificationOnce(M.initial(icons,groups),icons),icons),icons);
 const find=n=>d.sections.find(s=>s.families.some(f=>f.ids.includes('tabler:outline:'+n)));
 const family=n=>find(n).families.find(f=>f.ids.includes('tabler:outline:'+n));
 assert.equal(find('window').name,'建物'); assert.equal(find('window-maximize').name,'画面');
 assert.equal(find('shield').name,'武具'); assert.equal(find('wifi').name,'ネットワーク');
 assert.equal(find('device-nintendo').name,'ゲーム'); assert.equal(find('device-gamepad').name,'ゲーム');
 assert.equal(find('topology-bus').name,'構造'); assert.equal(find('binary').name,'開発');
 assert.equal(family('align-left'),family('align-right')); assert.notEqual(family('align-left'),family('align-box-left-top'));
 assert.equal(M.validate(d,icons),true); assert.equal(M.reviewSemanticsOnce(d,icons),d);
});
test('meaning audit places representative objects by use while preserving every icon',()=>{
 const d=M.auditMeaningsOnce(M.reviewSemanticsOnce(M.refineClassificationOnce(M.curateClassificationOnce(M.initial(icons,groups),icons),icons),icons),icons);
 const find=n=>d.sections.find(s=>s.families.some(f=>f.ids.includes('tabler:outline:'+n)))?.name;
 for(const [n,section] of [['armchair','家具'],['vacuum-cleaner','家電'],['fire-extinguisher','防災'],['sword','武具'],['planet','天文'],['camera','写真'],['binary','開発']]) assert.equal(find(n),section,n);
 assert.equal(M.validate(d,icons),true);assert.equal(M.auditMeaningsOnce(d,icons),d);
});
test("all bundled icons have one reviewed destination, even when a family spans subjects", () => {
  const catalog = require("../assets/icon-classification");
  const result = M.applyReviewedCatalog(M.initial(icons, groups), icons, catalog);
  const index = new Map();
  for (const section of result.sections) for (const family of section.families)
    for (const id of family.ids) index.set(id.split(":").pop(), { section, family });
  for (const [name, path] of Object.entries({
    "badge-wc":"地理/施設", "badge-5k":"表現/映像", "badge-tm":"社会/権利",
    "military-rank":"社会/階級", "award":"社会/表彰", "lock":"生活/錠前",
    "http-get":"情報/ネットワーク", "error-404":"情報/ネットワーク",
    "device-airtag":"製品/電子機器", "bold":"表現/書式",
    "window":"地理/建物", "window-maximize":"情報/画面"
  })) {
    const {section} = index.get(name);
    assert.equal(section.category + "/" + section.name, path, name);
  }
  assert.equal(index.get("signal-2g").family, index.get("signal-4g").family);
  assert.equal(M.validate(result, icons), true);
  assert.equal(M.applyReviewedCatalog(result, icons, catalog), result);
});
test("catalog migration restores one cloud family across both sections and the matrix", () => {
  const catalog = require("../assets/icon-classification");
  const reference = M.initial(icons, groups);
  const split = M.applyReviewedCatalog(reference, icons, catalog);
  const current = M.shareCatalogFamilies(split, reference, catalog);
  const base = "tabler:outline:cloud", rain = base + "-rain", upload = base + "-upload";
  const sections = new Map(current.sections.map(s => [s.name, s.id]));
  const view = M.familyViews(current);
  const cloud = view.get(sections.get("天気")).find(f => f.ids.includes(base));
  assert.equal(view.get(sections.get("ネットワーク")).find(f => f.ids.includes(upload)), cloud);
  assert.ok(cloud.ids.includes(rain));
  assert.deepEqual(cloud.ids, reference.sections.flatMap(s => s.families).find(f => f.ids.includes(base)).ids);
  const moved = M.moveSelected(current, [upload], {section: sections.get("天気"), id: rain, member: true});
  const shared = M.familyViews(moved).get(sections.get("ネットワーク")).find(f => f.ids.includes(base));
  assert.equal(shared.ids.indexOf(upload) + 1, shared.ids.indexOf(rain));
  assert.equal(M.matrix(moved).bases.filter(f => f.ids.includes(base)).length, 1);
  assert.ok(M.validate(JSON.parse(JSON.stringify(moved)), icons));
  assert.equal(M.shareCatalogFamilies(moved, reference, catalog), moved);
});
test("deleted other column joins the aggregate and column ordering survives reopening", () => {
  const data = M.initial(icons, groups);
  const variant = data.sections.flatMap(s => s.families).find(f => f.ids.length > 1).ids[1];
  data.matrix = {hiddenColumns:["other"], rowByIcon:{[variant]:"other"}};
  const first = M.matrix(data);
  assert.ok(!first.rows.some(r => r.id === "other"));
  assert.ok(first.rows.find(r => r.singleton).members.includes("other"));
  data.matrix.columnOrder = first.rows.map(r => r.id).reverse();
  const restored = M.matrix(JSON.parse(JSON.stringify(data)));
  assert.deepEqual(restored.rows.map(r => r.id), data.matrix.columnOrder);
  assert.ok(M.validate(data, icons));
});
test("a custom modifier remains visible after its first icon and after reopening", () => {
  let data = M.initial(icons, groups);
  const custom = "custom-retained-column";
  data.matrix = {rows:[{id:custom,label:"手動差分",symbol:"·"}]};
  const base = M.matrix(data).bases[0];
  const icon = base.ids[1];
  data = M.placeInMatrix(data, {section:base.section,id:icon}, base.id, custom);
  for (const current of [data, JSON.parse(JSON.stringify(data))]) {
    const view = M.matrix(current);
    assert.ok(view.rows.some(r => r.id === custom));
    assert.ok(!view.rows.find(r => r.singleton)?.members.includes(custom));
    assert.equal(view.rowFor(icon,base.id),custom);
  }
  data.matrix.hiddenColumns = [custom];
  assert.ok(!M.matrix(data).rows.some(r => r.id === custom));
});
test("unclassified accepts groups and row sorting only happens on request", () => {
  const html = fs.readFileSync("assets/organizer.html","utf8");
  const dom = new JSDOM(html,{runScripts:"outside-only"}), w=dom.window, sent=[], frames=[];
  w.IconPickerHost={postMessage:m=>sent.push(m)};
  w.structuredClone=structuredClone;
  w.requestAnimationFrame=fn=>{frames.push(fn);return frames.length;};
  w.cancelAnimationFrame=()=>{};
  for(const file of ["tabler-icons.js","icon-classification.js","variants.js", "icon-organizer-model.js","organizer-editors.js","icon-organizer.js"]) w.eval(fs.readFileSync("assets/"+file,"utf8"));
  w.dispatchEvent(new w.MessageEvent("message",{data:{type:"load"}}));
  const d=w.document, source=d.querySelector("#sections .representative");
  const id=JSON.parse(source.dataset.selectIds)[0];
  const start=new w.Event("dragstart",{bubbles:true});
  start.dataTransfer={setData(){}};
  source.dispatchEvent(start);
  d.querySelector("#unclassifiedPanel .section-drop").dispatchEvent(new w.Event("drop",{bubbles:true,cancelable:true}));
  assert.ok(sent.at(-1).layout.sections.find(s=>s.id==="unclassified").families.some(f=>f.ids.includes(id)));
  assert.ok(d.querySelector("#unclassifiedPanel .representative"));
  d.getElementById("showMatrix").click();
  const order=[...sent.at(-1).layout.matrix.baseRowOrder];
  d.getElementById("addModifier").click();
  assert.deepEqual(sent.at(-1).layout.matrix.baseRowOrder,order);
  const pane=d.getElementById("matrixViewport");
  pane.getBoundingClientRect=()=>({left:0,right:900,top:0,bottom:600});
  pane.scrollTop=100;
  const column=d.querySelector(".virtual-column");
  const columnDrag=new w.Event("dragstart",{bubbles:true});
  columnDrag.dataTransfer={setData(){}};
  column.dispatchEvent(columnDrag);
  d.dispatchEvent(new w.MouseEvent("dragover",{bubbles:true,clientX:400,clientY:2}));
  frames.shift()();
  assert.equal(pane.scrollTop,100);
  d.dispatchEvent(new w.Event("dragend",{bubbles:true}));
  d.getElementById("sortMatrixRows").click();
  assert.ok(sent.at(-1).layout.matrix.baseRowOrder.length);
  dom.window.close();
});
test("removing a category keeps families and metadata in unclassified and survives reopening", () => {
  const original = M.initial(icons, groups);
  const category = original.sections[0].category || "未分類";
  const families = original.sections.filter(s => (s.category || "未分類") === category).flatMap(s => s.families);
  original.categories = [...new Set(original.sections.map(s => s.category || "未分類"))];
  original.matrix = {baseRowOrder:["keep"], rowByIcon:{"example":"custom-test"}};
  const next = M.removeCategory(original, category);
  assert.ok(!next.sections.some(s => s.id !== "unclassified" && (s.category || "未分類") === category));
  assert.ok(!next.categories.includes(category));
  assert.deepEqual(next.sections.find(s => s.id === "unclassified").families, families);
  assert.deepEqual(next.matrix, original.matrix);
  assert.ok(M.validate(JSON.parse(JSON.stringify(next)), icons));
  assert.ok(original.sections.some(s => (s.category || "未分類") === category));
  assert.equal(M.removeCategory(next, category), next);
  const withEmpty = {...next, categories:[...next.categories,"空"]};
  assert.ok(!M.removeCategory(withEmpty,"空").categories.includes("空"));
});
test("category deletion asks first and supports undo and redo through the organizer", () => {
  const html = fs.readFileSync("assets/organizer.html","utf8");
  const dom = new JSDOM(html,{runScripts:"outside-only"}), w=dom.window, sent=[];
  w.IconPickerHost={postMessage:m=>sent.push(m)};
  w.structuredClone=structuredClone;
  for (const file of ["tabler-icons.js","icon-classification.js","variants.js", "icon-organizer-model.js","organizer-editors.js","icon-organizer.js"])
    w.eval(fs.readFileSync("assets/"+file,"utf8"));
  w.dispatchEvent(new w.MessageEvent("message",{data:{type:"load"}}));
  const d=w.document;
  const category=d.querySelector(".outline-group").dataset.category;
  const original=structuredClone(sent.at(-1).layout);
  const findButton=()=>[...d.querySelectorAll(".outline-group")]
    .find(group=>group.dataset.category===category)?.querySelector(".category-remove");
  w.confirm=()=>false;
  const before=sent.length;
  findButton().click();
  assert.equal(sent.length,before);
  assert.ok(findButton());
  w.confirm=()=>true;
  findButton().click();
  const removed=structuredClone(sent.at(-1).layout);
  assert.equal(findButton(),undefined);
  assert.ok(M.validate(removed,icons));
  d.getElementById("undo").click();
  assert.deepEqual(JSON.parse(JSON.stringify(sent.at(-1).layout)),original);
  assert.ok(findButton());
  d.getElementById("redo").click();
  assert.deepEqual(JSON.parse(JSON.stringify(sent.at(-1).layout)),removed);
  dom.window.close();
});
test("matching modifier marks merge names and every assignment without losing icons",()=>{
 const layout={sections:[{id:'s',families:[{ids:['base','a','b']}]}],matrix:{labelsEditable:true,rows:[{id:'first',icon:'mark',label:'共有名'},{id:'second',icon:'different',label:'別名',inlineOnly:true}],rowByIcon:{a:'first',b:'second'},heldInOther:['b']}};
 const next=M.assignModifierIcon(layout,'second','mark');
 assert.equal(next.matrix.rows.some(row=>row.id==='second'),false);
 assert.equal(next.matrix.rows.find(row=>row.id==='first').label,'共有名');
 assert.equal(next.matrix.rowByIcon.b,'first');
 assert.deepEqual(next.matrix.heldInOther,['b']);
 assert.deepEqual(next.sections,layout.sections);
 assert.equal(layout.matrix.rowByIcon.b,'second');
});
test("merging into a displayed modifier moves held icons into its actual column",()=>{
 const data={sections:[{families:[{ids:['base','a','b']}]}],matrix:{rows:[{id:'plus',icon:'plus-mark'},{id:'custom-test',icon:'old',inlineOnly:true}],visibleModifiers:['plus'],rowByIcon:{a:'plus',b:'custom-test'},heldInOther:['b']}};
 const next=M.assignModifierIcon(data,'custom-test','plus-mark');
 assert.equal(next.matrix.rowByIcon.b,'plus');
 assert.equal(next.matrix.heldInOther.includes('b'),false);
 assert.ok(M.matrix(next).rows.some(row=>row.id==='plus'));
});

test("deleting a shared other modifier clears all assignments and preserves icons",()=>{
 const data={sections:[{families:[{ids:['base','a','b']}]}],matrix:{rows:[{id:'custom-test',label:'名前',icon:'mark',inlineOnly:true}],rowByIcon:{a:'custom-test',b:'custom-test'},columnOrder:['custom-test'],visibleModifiers:['custom-test']}};
 const next=M.deleteModifier(data,'custom-test');
 assert.deepEqual(next.sections,data.sections);
 assert.equal(next.matrix.rows.some(row=>row.id==='custom-test'),false);
 assert.equal(next.matrix.rowByIcon.a,'other');assert.equal(next.matrix.rowByIcon.b,'other');
 assert.deepEqual(next.matrix.heldInOther,['a','b']);
 assert.deepEqual(next.matrix.columnOrder,[]);
 assert.equal(data.matrix.rowByIcon.a,'custom-test');
});

test("pairing and replacing counterpart icons updates both sides", () => {
  const paired = M.setPairedIcon({}, "a", "b");
  assert.deepEqual(paired.matrix.pairedIcons, {a:"b", b:"a"});
  const replaced = M.setPairedIcon(paired, "b", "c");
  assert.deepEqual(replaced.matrix.pairedIcons, {b:"c", c:"b"});
  assert.deepEqual(M.setPairedIcon(replaced, "c").matrix.pairedIcons, {});
});

test("a visible column absorbs a matching modifier held in Other", () => {
  const data={sections:[{families:[{ids:["base","variant"]}]}],matrix:{
    rows:[{id:"custom-visible"},{id:"custom-inline",icon:"mark",inlineOnly:true}],
    rowByIcon:{variant:"custom-inline"},heldInOther:["variant"],
  }};
  const next=M.assignModifierIcon(data,"custom-visible","mark");
  assert.equal(next.matrix.rowByIcon.variant,"custom-visible");
  assert.deepEqual(next.matrix.heldInOther,[]);
  assert.ok(M.matrix(next).rows.some(row=>row.id==="custom-visible" && row.icon==="mark"));
  assert.ok(!M.matrix(next).allRows.some(row=>row.id==="custom-inline"));
});

test("inferred columns stay in Other even when a second family uses the suffix", () => {
  const family = name => ({ids:[name,name+"-inferred"]});
  const before={sections:[{families:[family("a")]}]};
  const after={sections:[{families:[family("a"),family("b")]}]};
  const result=M.keepNewModifiersInOther(before,after);
  assert.ok(M.matrix(result).rows.some(row=>row.singleton && row.members.includes("inferred")));
  const explicit={...result,matrix:{visibleModifiers:["inferred"]}};
  assert.ok(M.matrix(M.keepNewModifiersInOther(result,explicit)).rows.some(row=>row.id==="inferred"));
});

test("cell order changes preserve the family identity and only reorder that cell",()=>{
 const data={sections:[{families:[{ids:["base","a","other","b"]}]}]};
 const next=M.reorderMatrixMembers(data,"base",["a","b"],["b"],"a",false);
 assert.deepEqual(next.sections,data.sections);
 assert.deepEqual(M.orderMatrixMembers(next,"base",["base","a","other","b"]),["base","b","other","a"]);
});
