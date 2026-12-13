const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const {JSDOM} = require("jsdom");
const {renderPage,defaultLayout} = require("../src/index.cjs");
function setup(layout=defaultLayout) {
  const html=renderPage("picker",{nonce:"test",cspSource:"'self'",asset:name=>name,bridgeAsset:"bridge.js"});
  const dom=new JSDOM(html,{runScripts:"outside-only"}),w=dom.window,sent=[];
  w.IconPickerHost={postMessage:message=>sent.push(message)};
  for(const file of ["tabler-icons.js","icon-classification.js","icon-organizer-model.js","picker.js"])
    w.eval(fs.readFileSync("assets/"+file,"utf8"));
  w.dispatchEvent(new w.MessageEvent("message",{data:{type:"load",layout}}));
  return {dom,w,d:w.document,sent};
}
test("dedicated picker uses saved section and family order and returns a stable ID",()=>{
 const t=setup();
 const sections=t.d.querySelectorAll("#catalog section");
 assert.ok(sections.length);
 const first=sections[0].dataset.section;
 const source=defaultLayout.sections.find(section=>section.id===first);
 assert.equal(sections[0].querySelector("button").getAttribute("aria-label"),t.w.IconPickerIcons.get(source.families[0].ids[0]).name);
 t.d.querySelector("#catalog button").click();
 const variants=t.d.getElementById("variants");
 if(!variants.hidden)variants.querySelector(".icons button").click();
 assert.equal(t.sent.at(-1).type,"selected");
 assert.ok(t.w.IconPickerIcons.get(t.sent.at(-1).id));
 t.dom.window.close();
});
test("search, cancel and editor opening are host messages",()=>{
 const t=setup();
 const search=t.d.getElementById("search");search.value="zzzzzz-no-match";search.dispatchEvent(new t.w.Event("input"));
 assert.equal(t.d.querySelectorAll("#catalog section").length,0);
 t.d.getElementById("organize").click();assert.equal(t.sent.at(-1).type,"organize");
 t.d.getElementById("cancel").click();assert.equal(t.sent.at(-1).type,"cancel");
 t.dom.window.close();
});
test("HTML templates escape host-provided asset attributes",()=>{
 const html=renderPage("organizer",{nonce:'" unsafe',cspSource:"safe",asset:()=>'" injected',bridgeAsset:'" bridge'});
 assert.ok(html.includes('&quot;'));
 assert.ok(!html.includes('{{'));
});
