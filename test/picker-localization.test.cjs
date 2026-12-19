const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const {JSDOM} = require("jsdom");
const {renderPage,defaultLayout} = require("../src/index.cjs");
const {sectionEnglish,categoryEnglish} = require("../assets/section-labels.js");
const classification = require("../assets/icon-classification.js");

test("every bundled section and category has an English name",()=>{
  for(const section of defaultLayout.sections) assert.ok(sectionEnglish(section),section.id);
  for(const category of defaultLayout.categories) assert.ok(categoryEnglish(category),category);
});

test("auto-generated catalog names are translated without renaming a custom section",()=>{
  for(const key of Object.keys(classification)){
    const [category,name]=key.split("/");
    assert.ok(sectionEnglish({id:"generated",name},true),key);
    assert.ok(categoryEnglish(category),key);
  }
  assert.equal(sectionEnglish({id:"custom",name:"医療"}),undefined);
});

test("the picker localizes outlines and headings, searches both languages, and preserves custom names",t=>{
  const html=renderPage("picker",{nonce:"test",cspSource:"'self'",asset:name=>name,bridgeAsset:"host.js"});
  const {window:w}=new JSDOM(html,{runScripts:"outside-only",url:"http://localhost/"});
  t.after(()=>w.close());
  const d=w.document;
  w.IconPickerHost={postMessage(){}};
  w.structuredClone=structuredClone;
  w.IntersectionObserver=class {observe(){} disconnect(){}};
  for(const script of d.querySelectorAll("script[src]")){
    const asset=script.getAttribute("src");
    if(asset!=="host.js") w.eval(fs.readFileSync(path.join(__dirname,"../assets",asset),"utf8"));
  }

  const draft=structuredClone(defaultLayout);
  draft.sections.find(s=>s.id==="catalog-54").name="天気のメモ";
  const load=locale=>w.dispatchEvent(new w.MessageEvent("message",{data:{type:"load",layout:draft,locale}}));
  const heading=id=>d.querySelector(`#catalog section[data-section="${id}"] h2`);
  const search=query=>{
    const input=d.getElementById("search");
    input.value=query;
    input.dispatchEvent(new w.Event("input"));
  };

  load("en");
  assert.equal(d.documentElement.lang,"ja");
  assert.equal(heading("catalog-32").textContent,"Experiments");
  assert.equal(heading("catalog-32").lang,"en");
  assert.equal(heading("catalog-54").textContent,"天気のメモ");
  assert.equal(heading("catalog-54").lang,"");
  assert.ok([...d.querySelectorAll("#outline button")].some(button=>button.textContent==="Experiments"&&button.lang==="en"));
  assert.ok([...d.querySelectorAll("#outline summary")].some(summary=>summary.textContent==="Science"&&summary.lang==="en"));

  search("experiment");
  assert.ok(heading("catalog-32"));
  search("実験");
  assert.ok(heading("catalog-32"));
  search("天気のメモ");
  assert.ok(heading("catalog-54"));
  assert.equal(heading("catalog-32"),null);
  search("");
  load();
  assert.equal(heading("catalog-32").textContent,"実験");
  assert.equal(heading("catalog-32").lang,"");

  w.dispatchEvent(new w.MessageEvent("message",{data:{type:"load",locale:"en"}}));
  assert.equal(d.getElementById("status").textContent,"");
  const generatedHeadings=[...d.querySelectorAll("#catalog h2")];
  assert.ok(generatedHeadings.some(h=>h.textContent==="Electronic Components"));
  assert.ok(generatedHeadings.every(h=>h.lang==="en"));
});
