const {test}=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs");
const {JSDOM}=require("jsdom");
function setup(layout, url="http://localhost/organizer", getRecentIds) {
  const dom=new JSDOM(fs.readFileSync("assets/organizer.html","utf8"),{runScripts:"outside-only",url}),w=dom.window,sent=[];
  w.IconPickerHost={postMessage:message=>sent.push(message)};w.structuredClone=structuredClone;w.confirm=()=>true;
  w.requestAnimationFrame=()=>1;w.cancelAnimationFrame=()=>{};
  for(const script of w.document.querySelectorAll("script[src]")){
    const asset=script.getAttribute("src").match(/^\{\{asset:([^}]+)\}\}$/)?.[1];
    if (asset) w.eval(fs.readFileSync("assets/"+asset,"utf8"));
    if (asset==="tabler-icons.js" && getRecentIds) w.IconPickerIcons.recentIds=getRecentIds(w.IconPickerIcons.icons);
  }
  w.dispatchEvent(new w.MessageEvent("message",{data:{type:"load",layout}}));
  return {dom,w,d:w.document,sent};
}
test("organizer adds child appearances, edits explicit metadata and promotes shared differences",()=>{
  const t=setup();
  const card=[...t.d.querySelectorAll(".family-card")].find(card=>JSON.parse(card.querySelector(".representative").dataset.selectIds).length>1);
  const familyId=card.dataset.icon;
  card.querySelector('[aria-label="同型を編集"]').click();
  let input;
  [...t.d.querySelectorAll(".organizer-editor button")].find(b=>b.textContent==="系統を追加").click();
  assert.equal(t.d.querySelectorAll(".appearance-editor").length,2);
  assert.equal(t.sent.at(-1).layout.sections.flatMap(s=>s.families).find(f=>f.ids.includes(familyId)).appearances[1].name,"系統");
  t.d.querySelector(".appearance-icon-list .editor-icon").click();
  input=t.d.querySelector('[aria-label="新しい差分名"]');
  input.value="テスト〈右下〉";input.dispatchEvent(new t.w.Event("input"));
  [...t.d.querySelectorAll(".organizer-editor button")].find(b=>b.textContent==="差分を作成").click();
  let layout=t.sent.at(-1).layout;
  const modifier=layout.matrix.rows.find(r=>r.label==="テスト〈右下〉");
  assert.equal(modifier.inlineOnly,true);
  assert.ok(t.w.IconPickerOrganizer.matrix(layout).rows.find(r=>r.singleton).members.includes(modifier.id));
  const direction=t.d.querySelector('[aria-label="方向"]');
  direction.value="up-right";direction.dispatchEvent(new t.w.Event("change"));
  assert.equal(t.sent.at(-1).layout.iconDetails[familyId].direction,"up-right");
  const changeKind=t.d.querySelector('[aria-label="変更の種類"]');
  changeKind.value="inside";
  changeKind.dispatchEvent(new t.w.Event("change"));
  assert.equal(t.sent.at(-1).layout.iconDetails[familyId].changeKind,"inside");
  assert.equal(t.sent.at(-1).layout.matrix.rowByIcon[familyId],modifier.id);
  [...t.d.querySelectorAll(".organizer-editor button")].find(b=>b.textContent==="同型に戻る").click();
  t.d.querySelectorAll(".appearance-icon-list .editor-icon")[1].click();
  const select=t.d.querySelector('[aria-label="差分"]');
  select.value=modifier.id;select.dispatchEvent(new t.w.Event("change"));
  const promote=[...t.d.querySelectorAll(".organizer-editor button")].find(b=>b.textContent==="列にする");
  assert.equal(promote.disabled,false);promote.click();
  layout=t.sent.at(-1).layout;
  assert.ok(t.w.IconPickerOrganizer.matrix(layout).rows.some(row=>row.id===modifier.id));
  t.d.getElementById("undo").click();
  assert.equal(t.d.querySelector(".editor-overlay"),null);
  assert.ok(t.w.IconPickerVariants.validate(t.sent.at(-1).layout));
  t.dom.window.close();
});
test("other differences can be created from an icon without a name",()=>{
 const t=setup();
 const card=t.d.querySelector('.family-card');
 card.querySelector('[aria-label="同型を編集"]').click();
 t.d.querySelector('.appearance-icon-list .editor-icon').click();
 const count=t.sent.length;
 t.d.querySelector('[aria-label="新しい差分のアイコンを選択"]').click();
 const choice=t.d.querySelector('.modifier-icon-list button');
 const chosen=choice.getAttribute('aria-label');choice.click();
 assert.equal(t.sent.length,count,'choosing a draft icon must not save before creation');
 const create=[...t.d.querySelectorAll('.organizer-editor button')].find(b=>b.textContent==='差分を作成');
 assert.equal(create.disabled,false);create.click();
 const row=t.sent.at(-1).layout.matrix.rows.find(row=>row.id.startsWith('custom-'));
 assert.ok(row.icon);assert.equal(row.label,'');assert.equal(row.inlineOnly,true);
 assert.ok(chosen);
 const label=t.d.querySelector('[aria-label="差分名"]');
 assert.ok(label);label.value='名前を変更';label.dispatchEvent(new t.w.Event('change'));
 assert.equal(t.sent.at(-1).layout.matrix.rows.find(item=>item.id===row.id).label,'名前を変更');
 const remove=[...t.d.querySelectorAll('.organizer-editor button')].find(button=>button.textContent==='差分を削除');
 const before=t.sent.length;t.w.confirm=()=>false;remove.click();assert.equal(t.sent.length,before);
 t.w.confirm=()=>true;remove.click();
 assert.equal(t.sent.at(-1).layout.matrix.rows.some(item=>item.id===row.id),false);
 t.d.getElementById('undo').click();
 assert.equal(t.sent.at(-1).layout.matrix.rows.find(item=>item.id===row.id).label,'名前を変更');
 t.dom.window.close();
});

test("appearance families are split into visible matrix rows by default",()=>{
 const t=setup();
 const card=[...t.d.querySelectorAll('.family-card')].find(card=>JSON.parse(card.querySelector('.representative').dataset.selectIds).length>1);
 card.querySelector('[aria-label="同型を編集"]').click();
 [...t.d.querySelectorAll('.organizer-editor button')].find(button=>button.textContent==='系統を追加').click();
 [...t.d.querySelectorAll('.organizer-editor button')].find(button=>button.textContent==='閉じる').click();
 const saved=structuredClone(t.sent.at(-1).layout);saved.matrix.baseRowOrder=[card.dataset.icon];
 t.w.dispatchEvent(new t.w.MessageEvent('message',{data:{type:'load',layout:saved}}));
 t.d.getElementById('showMatrix').click();
 assert.equal(t.d.querySelectorAll('.virtual-row[data-appearance]').length,2);
 assert.equal(t.d.querySelectorAll('.appearance-family').length,0);
 assert.ok(t.d.querySelector('.merged-family'));
 assert.equal(t.d.querySelectorAll('.merged-family').length,1);
 t.dom.window.close();
});

test("matrix search finds families by the name of an individual variant",()=>{
 const t=setup();
 t.d.getElementById("showMatrix").click();
 const search=t.d.getElementById("search");
 const query=value=>{search.value=value;search.dispatchEvent(new t.w.Event("input"));};
 query("ear-off");
 assert.ok(t.d.querySelector('#matrixCanvas [aria-label="ear-off"]'));
 assert.ok(t.d.querySelectorAll("#matrixCanvas .virtual-row").length<5);
 query("no-such-icon-zzzz");
 assert.equal(t.d.querySelectorAll("#matrixCanvas .virtual-row").length,0);
 assert.ok(t.d.querySelector(".matrix-search-empty"));
 t.dom.window.close();
});

test("change review shows one unclassified difference and saves the answer before advancing",()=>{
  const t=setup();
  t.d.getElementById("showReview").click();
  const page=t.d.getElementById("changeReview");
  const displayed=()=>page.querySelectorAll("figcaption")[1].textContent;
  const choose=label=>[...page.querySelectorAll("button")].find(button=>button.textContent===label).click();
  const first=displayed();
  const before=t.sent.length;
  choose("あとで判定");
  assert.notEqual(displayed(),first);
  assert.equal(t.sent.length,before);
  const second=displayed();
  choose("内側の変化");
  const saved=t.sent.at(-1);
  assert.equal(saved.type,"save");
  assert.equal(saved.layout.iconDetails["tabler:outline:"+second].changeKind,"inside");
  assert.notEqual(displayed(),second);
  assert.notEqual(displayed(),first);
  t.dom.window.close();
});

test("a fully reviewed catalog hides the recent filter and ignores an old filter URL",()=>{
  const {defaultLayout}=require("../src/index.cjs");
  const t=setup(defaultLayout,"http://localhost/organizer?new=1");
  try {
    const filter=t.d.getElementById("recentOnly");
    assert.equal(t.w.IconPickerIcons.recentIds.length,0);
    assert.equal(filter.labels[0].hidden,true);
    assert.equal(filter.disabled,true);
    assert.equal(filter.checked,false);
    assert.ok(t.d.querySelectorAll(".family-card").length>112);
    assert.equal(t.d.querySelector(".recent-icon-badge"),null);
    assert.equal(t.d.querySelector(".recent-empty"),null);
  } finally {t.w.close();}
});

test("a new batch can filter new singles and family members without altering classification",()=>{
  const {defaultLayout}=require("../src/index.cjs");
  const metadata=require("@tabler/icons");
  // Replay the last reviewed batch as though it were still awaiting review.
  const lastBatch=icons=>icons.filter(icon=>
    /^3\.(?:55\.[1-9]\d*|5[6-9](?:\.\d+)?|60(?:\.0)?)$/.test(metadata[icon.name]?.styles?.[icon.style]?.version ?? "")
  ).map(icon=>icon.id);
  const t=setup(defaultLayout,"http://localhost/organizer?new=1",lastBatch);
  try {
    const filter=t.d.getElementById("recentOnly");
    const recent=new Set(t.w.IconPickerIcons.recentIds);
    assert.equal(recent.size,112);
    assert.ok(filter.checked);
    assert.match(filter.labels[0].textContent,/112個/);
    const added=Array.from(t.d.querySelectorAll(".family-card"),card=>{
      const ids=JSON.parse(card.querySelector(".representative").dataset.selectIds);
      assert.equal(card.querySelector(".representative .recent-icon-badge"),null);
      assert.ok(card.querySelector(":scope > .recent-icon-row > .recent-icon-badge"));
      return ids.filter(id=>recent.has(id));
    }).flat();
    assert.deepEqual(new Set(added),recent);
    const fresh=t.d.querySelector('[data-member-icon="tabler:outline:book-ai"]');
    assert.ok(fresh.matches(".member.has-recent-icon"));
    assert.ok(fresh.querySelector(":scope > .recent-icon-badge"));
    assert.equal(fresh.closest(".family-card").querySelector('[data-member-icon="tabler:outline:book"] .recent-icon-badge'),null);
    const search=t.d.getElementById("search");
    search.value="no-such-icon-zzzz";search.dispatchEvent(new t.w.Event("input"));
    assert.equal(t.d.querySelectorAll(".family-card").length,0);
    assert.ok(t.d.querySelector(".recent-empty"));
    search.value="";search.dispatchEvent(new t.w.Event("input"));
    t.d.getElementById("showMatrix").click();
    assert.ok(filter.labels[0].hidden);
    t.d.getElementById("showSections").click();
    assert.ok(filter.checked);
    assert.ok(!filter.labels[0].hidden);
    filter.click();
    assert.equal(new URL(t.w.location.href).searchParams.get("new"),null);
    assert.ok(t.d.querySelectorAll(".family-card").length>recent.size);
    assert.equal(t.sent.some(message=>message.type==="save"),false);
  } finally {t.w.close();}
});
