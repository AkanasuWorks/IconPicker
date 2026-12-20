const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { JSDOM } = require("jsdom");
const metadata = require("@tabler/icons");
const nodes = require("@tabler/icons/tabler-nodes-outline.json");
const catalog = require("../assets/icon-classification.js");
const organizer = require("../assets/icon-organizer-model.js");
const variants = require("../assets/variants.js");
const { renderPage, defaultLayout } = require("../src/index.cjs");
const asset = name => fs.readFileSync(path.join(__dirname, "..", "assets", name), "utf8");
const library = vm.runInNewContext(asset("tabler-icons.js") + "\nIconPickerIcons");
const id = name => "tabler:outline:" + name;

test("bundled layout and no-layout fallback cover each canonical outline exactly once", () => {
  const canonical = Object.keys(nodes).filter(name => metadata[name]?.styles?.outline);
  assert.deepEqual(Array.from(library.icons, icon => icon.name).sort(), canonical.sort());
  const aliases = Object.keys(nodes).filter(name => !metadata[name]?.styles?.outline);
  for (const name of aliases) {
    const icon = library.get(name);
    assert.ok(icon, name);
    assert.notEqual(icon.id, id(name));
    assert.deepEqual(JSON.parse(JSON.stringify(icon.nodes)), nodes[name], name);
  }
  const fallback = organizer.prepareLayout(
    organizer.initial(library.icons, library.groups), library.icons, library.groups, catalog,
  );
  for (const layout of [defaultLayout, fallback]) {
    assert.equal(organizer.validate(layout, library.icons), true);
    assert.equal(variants.validate(layout), true);
    assert.equal(layout.sections.find(section => section.id === "unclassified").families.length, 0);
  }
});

test("new Tabler icons are placed with related sections, families and appearances", () => {
  function find(name) {
    for (const section of defaultLayout.sections) {
      const family = section.families.find(family => family.ids.includes(id(name)));
      if (family) {
        const appearance = family.appearances?.find(look => look.ids.includes(id(name)));
        return { section, family, appearance };
      }
    }
    assert.fail(name + " is not classified");
  }
  for (const [name, section] of Object.entries({
    "circuit-oscilloscope": "catalog-31",
    "circuit-led": "catalog-31",
    "uranus": "catalog-53",
    "brand-fedora": "catalog-brand-11-2",
    "gaussian-distribution": "catalog-0",
    "faucet": "catalog-20",
  })) assert.equal(find(name).section.id, section, name);
  // The organizer can revise which visual family these belong to.
  assert.equal(find("sun-arrow-up").section, find("sun").section);
  assert.equal(find("qr-code-frame").section, find("qrcode").section);

  for (const [name, anchor] of Object.entries({
    "book-ai": "book",
    "file-eye": "file",
    "users-ai": "users",
    "user-ai": "user",
    "circuit-resistor-iec": "circuit-resistor",
  })) {
    assert.equal(find(name).family, find(anchor).family, name);
    assert.equal(find(name).appearance, find(anchor).appearance, name);
  }
  assert.notEqual(find("user-ai").appearance, find("users-ai").appearance);
});

test("a host's previous pencil-ruler ID still renders and round-trips", () => {
  const legacyId = id("pencil-ruler");
  assert.equal(library.get(legacyId).id, id("tools"));
  const options = { nonce: "test", cspSource: "'self'", asset: name => name, bridgeAsset: "bridge.js" };
  const dom = new JSDOM(renderPage("picker", options), { runScripts: "outside-only" });
  const w = dom.window;
  try {
    const messages = [];
    w.IconPickerHost = { postMessage: message => messages.push(message) };
    w.structuredClone = structuredClone;
    for (const script of w.document.querySelectorAll("script[src]")) {
      const file = script.getAttribute("src");
      if (file !== "bridge.js") w.eval(asset(file));
    }
    const layout = {
      version: 1,
      catalogRevision: 3,
      sections: [
        { id: "legacy", name: "Legacy", families: [{ ids: [legacyId] }] },
        { id: "unclassified", name: "無分類", families: [] },
      ],
      matrix: { baseRowOrder: [] },
    };
    w.dispatchEvent(new w.MessageEvent("message", {
      data: { type: "load", layout, selected: legacyId },
    }));
    assert.ok(w.document.querySelector("#selection-preview svg"));
    const oldTile = w.document.querySelector("#catalog button[aria-label=tools]");
    assert.ok(oldTile);
    oldTile.click();
    w.document.getElementById("confirm-selection").click();
    assert.equal(messages.at(-1)?.type, "selected");
    assert.equal(messages.at(-1)?.id, legacyId);
  } finally {
    w.close();
  }
});

test("grouped brand logos and circuit symbols still emit their own stable IDs", t => {
  const options = { nonce: "test", cspSource: "'self'", asset: name => name, bridgeAsset: "bridge.js" };
  const { window: w } = new JSDOM(renderPage("picker", options), { runScripts: "outside-only" });
  t.after(() => w.close());
  const messages = [];
  w.IconPickerHost = { postMessage: message => messages.push(message) };
  w.structuredClone = structuredClone;
  for (const script of w.document.querySelectorAll("script[src]")) {
    const file = script.getAttribute("src");
    if (file !== "bridge.js") w.eval(asset(file));
  }
  const d = w.document;
  w.dispatchEvent(new w.MessageEvent("message", { data: { type: "load", layout: defaultLayout } }));
  assert.equal(d.getElementById("status").textContent, "");
  const brandFamilies = defaultLayout.sections.find(section => section.id === "catalog-57").families;
  assert.deepEqual(brandFamilies.find(family => family.ids[0] === id("brand-twitter")).ids, [id("brand-twitter")]);
  assert.deepEqual(brandFamilies.find(family => family.ids[0] === id("brand-x")).ids, [id("brand-x"), id("brand-grok")]);
  const twitterSearch = d.getElementById("search");
  twitterSearch.value = "brand-twitter";
  twitterSearch.dispatchEvent(new w.Event("input"));
  const twitter = d.querySelector(`#catalog button[data-icon-id="${id("brand-twitter")}"]`);
  assert.ok(twitter);
  twitter.click();
  assert.equal(d.getElementById("variants").hidden, true);
  d.getElementById("confirm-selection").click();
  assert.equal(messages.at(-1)?.id, id("brand-twitter"));

  for (const [name, family, tab] of [
    ["brand-grok", "brand-x", true],
    ["brand-claude", "brand-anthropic", true],
    ["brand-google-gemini", "brand-google", true],
    ["circuit-changeover", "circuit-switch-open", true],
    ["circuit-voltmeter", "circuit-ammeter", false],
    ["circuit-oscilloscope", "circuit-ammeter", false],
  ]) {
    const search = d.getElementById("search");
    search.value = name;
    search.dispatchEvent(new w.Event("input"));
    const tile = d.querySelector(`#catalog button[data-icon-id="${id(family)}"]`);
    assert.ok(tile, family);
    assert.equal(d.querySelector(`#catalog button[data-icon-id="${id(name)}"]`), null, name);
    tile.click();
    const choice = d.querySelector(`#variants ${tab ? ".appearance-tabs" : ".radial-stage"} button[data-icon-id="${id(name)}"]`);
    assert.ok(choice, name);
    choice.click();
    d.getElementById("confirm-selection").click();
    assert.equal(messages.at(-1)?.type, "selected", name);
    assert.equal(messages.at(-1)?.id, id(name), name);
  }
});

test("pin-off is selectable from the standard pin tab", t => {
  const options = { nonce: "test", cspSource: "'self'", asset: name => name, bridgeAsset: "bridge.js" };
  const { window: w } = new JSDOM(renderPage("picker", options), { runScripts: "outside-only" });
  t.after(() => w.close());
  const messages = [];
  w.IconPickerHost = { postMessage: message => messages.push(message) };
  w.structuredClone = structuredClone;
  for (const script of w.document.querySelectorAll("script[src]")) {
    const file = script.getAttribute("src");
    if (file !== "bridge.js") w.eval(asset(file));
  }
  const d = w.document;
  w.dispatchEvent(new w.MessageEvent("message", { data: { type: "load", layout: defaultLayout } }));
  const toolSection = defaultLayout.sections.find(section => section.id === "catalog-17");
  const pin = toolSection.families.find(family => family.ids[0] === id("pin"));
  assert.deepEqual(pin.appearances[0].ids, [id("pin"), id("pin-off")]);
  assert.deepEqual(pin.appearances[1].ids, [id("pinned"), id("pinned-off")]);
  const search = d.getElementById("search");
  search.value = "pin";
  search.dispatchEvent(new w.Event("input"));
  const tile = d.querySelector(`#catalog button[data-icon-id="${id("pin")}"]`);
  assert.ok(tile);
  tile.click();
  const off = d.querySelector(`#variants .radial-stage button[data-icon-id="${id("pin-off")}"]`);
  assert.ok(off);
  off.click();
  d.getElementById("confirm-selection").click();
  assert.equal(messages.at(-1)?.type, "selected");
  assert.equal(messages.at(-1)?.id, id("pin-off"));
});
