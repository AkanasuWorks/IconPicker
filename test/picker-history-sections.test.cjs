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
