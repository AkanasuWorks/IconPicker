const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { JSDOM } = require("jsdom");
const { renderPage, defaultLayout } = require("../src/index.cjs");

function setup(kind, data) {
  const { window: w } = new JSDOM(renderPage(kind, {
    nonce: "test", cspSource: "'self'", asset: name => name, bridgeAsset: "bridge.js",
  }), { runScripts: "outside-only", url: "http://localhost/" });
  const sent = [];
  w.IconPickerHost = { postMessage: message => sent.push(message) };
  w.structuredClone = structuredClone;
  for (const script of w.document.querySelectorAll("script[src]"))
    if (script.getAttribute("src") !== "bridge.js")
      w.eval(fs.readFileSync("assets/" + script.getAttribute("src"), "utf8"));
  const dispatch = data => w.dispatchEvent(new w.MessageEvent("message", { data }));
  dispatch({ type: "load", layout: defaultLayout, ...data });
  return { w, d: w.document, sent, dispatch };
}

test("history reset confirms first, preserves selected icon, and restores history on host failure", () => {
  const { w, d, sent, dispatch } = setup("picker", {
    locale: "en", selected: "tabler:outline:star",
    history: [{ id: "tabler:outline:heart", colorId: "blue", colorValue: "#568ee0" }],
  });
  try {
    w.HTMLDialogElement.prototype.showModal = function () { this.open = true; };
    const reset = () => d.querySelector("#reset-history").click();
    const dismiss = value => {
      const dialog = d.querySelector("#history-reset-dialog");
      dialog.returnValue = value;
      dialog.open = false;
      dialog.dispatchEvent(new w.Event("close"));
    };
    assert.equal(d.querySelector(".history h2").textContent, "History");
    reset();
    assert.ok(d.querySelector("#history-reset-dialog").open);
    dismiss("cancel");
    assert.ok(d.querySelector(".history"));
    assert.equal(sent.some(m => m.type === "clear-history"), false);
    reset();
    dismiss("clear");
    assert.equal(d.querySelector(".history"), null);
    assert.equal(sent.at(-1).type, "clear-history");
    assert.equal(d.querySelector("#selection-name").textContent, "star");
    dispatch({ type: "clear-history-failed" });
    assert.ok(d.querySelector(".history"));
    assert.match(d.querySelector("#status").textContent, /could not/i);
    reset();
    dismiss("clear");
    dispatch({ type: "history-cleared" });
    assert.equal(d.querySelector(".history"), null);
    assert.equal(d.activeElement.id, "search");
  } finally { w.close(); }
});

test("picker history keeps the newest 16 distinct choices", () => {
  const icons = [...new Set(defaultLayout.sections.flatMap(section => section.families.flatMap(family => family.ids)))].slice(0, 17);
  const { w, d } = setup("picker", { history: [icons[0], ...icons] });
  try {
    const rows = Array.from(d.querySelectorAll(".history [data-icon-id]"), button => button.dataset.iconId);
    assert.deepEqual(rows, icons.slice(0, 16));
  } finally { w.close(); }
});

test("picker and organizer render one decorative icon before each section label", () => {
  for (const kind of ["picker", "organizer"]) {
    const { w, d } = setup(kind, { locale: "en" });
    try {
      const selectors = kind === "picker" ? ["#outline summary", "#outline details button", "#catalog section h2"] :
        [".outline-category", ".outline-section", ".section-head"];
      for (const selector of selectors) {
        const labels = [...d.querySelectorAll(selector)];
        assert.ok(labels.length, selector);
        for (const label of labels) {
          const icons = label.querySelectorAll("svg.section-symbol");
          assert.equal(icons.length, 1, selector);
          assert.equal(icons[0].getAttribute("aria-hidden"), "true");
          const name = label.querySelector("input");
          if (name) assert.ok(icons[0].compareDocumentPosition(name) & w.Node.DOCUMENT_POSITION_FOLLOWING);
          else assert.equal(label.firstElementChild, icons[0]);
        }
      }
    } finally { w.close(); }
  }
});

test("organizer saves editable category and section icons, matches in picker, and can reset", () => {
  const organizer = setup("organizer");
  const { w, d, sent } = organizer;
  try {
    w.HTMLDialogElement.prototype.showModal = function () { this.open = true; };
    w.HTMLDialogElement.prototype.close = function () {
      this.open = false;
      this.dispatchEvent(new w.Event("close"));
    };
    const choose = (selector, keyword) => {
      d.querySelector(selector).click();
      const dialog = d.querySelector(".section-icon-dialog");
      assert.ok(dialog.open);
      const search = dialog.querySelector("input");
      search.value = keyword;
      search.dispatchEvent(new w.Event("input"));
      const hit = dialog.querySelector('[data-icon="tabler:outline:' + keyword + '"]');
      assert.ok(hit);
      hit.click();
      assert.equal(d.querySelector(".section-icon-dialog"), null);
      return sent.at(-1).layout;
    };
    const categorySelector = '.outline-category [data-section-icon-target="科学"]';
    const sectionSelector = '.outline-section [data-section-icon-target="catalog-31"]';
    const first = choose(categorySelector, "star");
    assert.equal(first.categoryIcons["科学"], "tabler:outline:star");
    const second = choose(sectionSelector, "anchor");
    assert.equal(second.sections.find(section=>section.id==="catalog-31").iconId, "tabler:outline:anchor");
    assert.equal(sent.at(-1).type, "save");
    const picker = setup("picker", { layout: second, locale: "en" });
    try {
      assert.ok(picker.d.querySelector('#outline summary [data-section-icon="tabler:outline:star"]'));
      assert.ok(picker.d.querySelector('#catalog [data-section="catalog-31"] h2 [data-section-icon="tabler:outline:anchor"]'));
    } finally { picker.w.close(); }

    const category = d.querySelector('.outline-group[data-category="科学"] input');
    category.value = "理科";
    category.dispatchEvent(new w.Event("change"));
    const renamed = sent.at(-1).layout;
    assert.equal(renamed.categoryIcons["理科"], "tabler:outline:star");
    assert.equal(Object.hasOwn(renamed.categoryIcons,"科学"), false);

    d.querySelector(sectionSelector).click();
    [...d.querySelectorAll(".section-icon-actions button")].find(b=>b.textContent==="既定のアイコンに戻す").click();
    assert.equal(sent.at(-1).layout.sections.find(section=>section.id==="catalog-31").iconId, undefined);
    assert.ok(d.querySelector(sectionSelector + ' [data-section-icon="tabler:outline:circuit-resistor"]'));
  } finally { w.close(); }
});
