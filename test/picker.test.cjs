const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const {JSDOM} = require("jsdom");
const {renderPage,defaultLayout} = require("../src/index.cjs");
function setup(layout=defaultLayout, options={}) {
  const html=renderPage("picker",{nonce:"test",cspSource:"'self'",asset:name=>name,bridgeAsset:"bridge.js"});
  const dom=new JSDOM(html,{runScripts:"outside-only",url:"http://localhost/"}),w=dom.window,sent=[];
  w.IconPickerHost={postMessage:message=>sent.push(message)};
  for(const file of ["tabler-icons.js","icon-classification.js","variants.js", "icon-organizer-model.js","section-labels.js","picker.js"])
    w.eval(fs.readFileSync("assets/"+file,"utf8"));
  w.dispatchEvent(new w.MessageEvent("message",{data:{type:"load",layout,...options}}));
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
 assert.ok(t.d.getElementById("confirm-selection").disabled===false);
 const variants=t.d.getElementById("variants");
 if(!variants.hidden)variants.querySelector(".radial-item").click();
 assert.notEqual(t.sent.at(-1).type,"selected");
 assert.ok(t.d.querySelector("#selection-preview svg"));
 t.d.getElementById("confirm-selection").click();
 assert.equal(t.sent.at(-1).type,"selected");
 assert.ok(t.w.IconPickerIcons.get(t.sent.at(-1).id));
 t.dom.window.close();
});
test("search and cancel are available from the picker",()=>{
 const t=setup();
 const search=t.d.getElementById("search");search.value="zzzzzz-no-match";search.dispatchEvent(new t.w.Event("input"));
 assert.equal(t.d.querySelectorAll("#catalog section").length,0);
 assert.equal(t.d.getElementById("organize"),null);
 t.d.getElementById("cancel").click();assert.equal(t.sent.at(-1).type,"cancel");
 t.dom.window.close();
});
test("HTML templates escape host-provided asset attributes",()=>{
 const html=renderPage("organizer",{nonce:'" unsafe',cspSource:"safe",asset:()=>'" injected',bridgeAsset:'" bridge'});
 assert.ok(html.includes('&quot;'));
 assert.ok(!html.includes('{{'));
});
function selectionFixture() {
  const layout=JSON.parse(JSON.stringify(defaultLayout));
  const circle=["circle","circle-plus","circle-dashed","circle-dashed-plus","circle-letter-a","circle-letter-x","circle-letter-b","circle-letter-c","circle-letter-d"].map(name=>"tabler:outline:"+name);
  const numbers=["number-0","number-2","number-10","number-11"].map(name=>"tabler:outline:"+name);
  const moved=new Set([...circle,...numbers]);
  for(const section of layout.sections) {
    for(const family of section.families) {
      family.ids=family.ids.filter(id=>!moved.has(id));
      if(family.appearances) {
        for(const appearance of family.appearances){appearance.ids=appearance.ids.filter(id=>!moved.has(id));if(moved.has(appearance.basicIcon))delete appearance.basicIcon;}
        family.appearances=family.appearances.filter(appearance=>appearance.ids.length);
      }
      if(moved.has(family.representative))delete family.representative;
      if(moved.has(family.basicIcon))delete family.basicIcon;
    }
    section.families=section.families.filter(f=>f.ids.length);
  }
  layout.sections.unshift({id:"fixture",name:"テスト",category:layout.categories[0],families:[
    {ids:circle,representative:circle[0],appearances:[
      {id:"solid",name:"実線",ids:[circle[0],circle[1],...circle.slice(4)],basicIcon:circle[0]},
      {id:"dashed",name:"破線",ids:[circle[2],circle[3]],basicIcon:circle[2]},
    ]},
    {ids:numbers,basicIcon:null},
  ]});
  return layout;
}
test("appearance switches keep the menu open and central or radial clicks confirm selection",()=>{
 const t=setup(selectionFixture());
 const open=()=>t.d.querySelector('#catalog .icon[aria-label="circle"]').click();
 open();
 assert.equal(t.d.querySelectorAll(".appearance-tabs button").length,2);
 const tabs=t.d.querySelectorAll(".appearance-tabs button");
 tabs[1].click();
 assert.equal(t.d.getElementById("variants").hidden,false);
 t.d.querySelector('#variants [aria-label="circle-dashed-plus"]').click();
 t.d.getElementById("confirm-selection").click();
 assert.equal(t.sent.at(-1).id,"tabler:outline:circle-dashed-plus");
 assert.equal(t.d.getElementById("variants").hidden,true);
 open();
 t.d.querySelector('#variants [aria-label="circle"]').click();
 t.d.getElementById("confirm-selection").click();
 assert.equal(t.sent.at(-1).id,"tabler:outline:circle");
 t.dom.window.close();
});
test("letter hubs expand a clockwise alphabet ring",()=>{
 const t=setup(selectionFixture());
 t.d.querySelector('#catalog [aria-label="circle"]').click();
 const hub=t.d.querySelector('#variants [aria-label="文字を選択"]');
 assert.equal(hub.dataset.iconName,"circle-letter-a");
 assert.ok(hub.querySelector(".character-hub-indicator"));
 hub.click();
 assert.equal(t.d.querySelector("#variants input"),null);
 const stage=t.d.querySelector("#variants .radial-stage");
 assert.ok(stage.querySelector('[aria-label="文字を閉じる"][aria-expanded="true"]'));
 const letters=[...stage.querySelectorAll(".character-ring-key")];
 assert.deepEqual(letters.map(button=>button.dataset.iconName.at(-1)),[..."abcdx"]);
 letters.find(button=>button.dataset.iconName==="circle-letter-x").click();
 t.d.getElementById("confirm-selection").click();
 assert.equal(t.sent.at(-1).id,"tabler:outline:circle-letter-x");
 t.dom.window.close();
});
test("a small set of numbers is directly selectable and outside clicks cancel the menu",()=>{
 const t=setup(selectionFixture());
 t.d.querySelector('#catalog [aria-label="number-0"]').click();
 assert.equal(t.d.querySelector('#variants [aria-label="数字を選択"]'),null);
 const values=[...t.d.querySelectorAll("#variants .radial-item")].map(b=>b.getAttribute("aria-label"));
 assert.deepEqual(values,["number-0","number-2","number-10","number-11"]);
 const before=t.sent.length;
 t.d.getElementById("search").dispatchEvent(new t.w.Event("pointerdown",{bubbles:true}));
 assert.equal(t.d.getElementById("variants").hidden,true);
 assert.equal(t.sent.length,before);
 t.dom.window.close();
});
test("radial menu shifts into the viewport at its lower-right edge",()=>{
 const t=setup(selectionFixture()),anchor=t.d.querySelector('#catalog [aria-label="circle"]');
 anchor.getBoundingClientRect=()=>({left:1000,right:1044,top:730,bottom:774,width:44,height:44});
 anchor.click();
 const panel=t.d.getElementById("variants");
 const stage=panel.querySelector(".radial-stage");
 const radius=parseFloat(stage.style.clipPath.slice(7));
 const center=parseFloat(panel.style.left)+parseFloat(panel.style.width)/2;
 assert.ok(center+radius<=t.w.innerWidth+.01);
 t.dom.window.close();
});
test("icon name remains visible on hover and hides on departure and menu close",()=>{
 const t=setup(selectionFixture());
 const anchor=t.d.querySelector('#catalog [aria-label="circle"]');anchor.click();
 const icon=t.d.querySelector('#variants [aria-label="circle-dashed"]')??t.d.querySelector('#variants .radial-item');
 icon.dispatchEvent(new t.w.Event('pointerenter'));
 const tooltip=t.d.querySelector('[role="tooltip"]');
 assert.equal(tooltip.closest(".variant-name-row").previousElementSibling.className,"radial-stage");
 assert.equal(tooltip.hidden,false);assert.equal(tooltip.textContent,icon.dataset.iconName);
 icon.dispatchEvent(new t.w.Event('pointerleave'));assert.equal(tooltip.hidden,true);
 icon.dispatchEvent(new t.w.Event('pointerenter'));icon.click();assert.equal(tooltip.hidden,true);
 t.dom.window.close();
});

test("the small-number series opens a numeric ring and switches decades",()=>{
 const prefix="tabler:outline:number-";
 const ids=Array.from({length:20},(_,index)=>prefix+index+"-small");
 const original=structuredClone(defaultLayout);
 for(const section of original.sections)for(const family of section.families) {
   if(!ids.every(id=>family.ids.includes(id)))continue;
   family.appearances=[
     {id:"ones",name:"0〜9",ids:ids.slice(0,10),basicIcon:null},
     {id:"tens",name:"10台",ids:ids.slice(10),basicIcon:null},
     {id:"remaining",name:"残り",ids:family.ids.filter(id=>!ids.includes(id)),basicIcon:null},
   ];
   family.representative=ids[0];
   const t=setup(original);
   t.d.querySelector('#catalog [aria-label="number-0-small"]').click();
   assert.equal(t.d.querySelectorAll(".character-ring-key").length,10);
   const firstCircle=t.d.querySelector(".radial-stage").style.clipPath;
   t.d.querySelectorAll(".appearance-tabs button")[1].click();
   assert.equal(t.d.querySelector(".radial-stage").style.clipPath,firstCircle);
   const choices=[...t.d.querySelectorAll(".character-ring-key")];
   assert.equal(choices[0].getAttribute("aria-label"),"10 — number-10-small");
   choices.at(-1).click();
   t.d.getElementById("confirm-selection").click();
   assert.equal(t.sent.at(-1).id,prefix+"19-small");
   t.dom.window.close();
   return;
 }
 assert.fail("small-number family is missing");
});

test("eye variants stay radial and an on/off pair has two halves with no center",()=>{
 const eye=setup();
 eye.d.querySelector('#catalog [aria-label="eye"]').click();
 assert.ok(eye.d.querySelectorAll("#variants .radial-item").length>18);
 assert.equal(eye.d.querySelectorAll("#variants .radial-boundary").length,2);
 assert.ok(eye.d.querySelector('.variant-inner-disk [data-icon-name="eye-off"]'));
 const stage=eye.d.querySelector(".radial-stage");
 const center=parseFloat(stage.style.width)/2;
 const radii=[...stage.querySelectorAll(".radial-boundary")]
   .map(boundary=>parseFloat(boundary.style.width)/2);
 const glyph=stage.querySelector(".radial-item svg");
 const orbit=Math.hypot(parseFloat(glyph.style.left)+12-center,parseFloat(glyph.style.top)+12-center);
 assert.ok(Math.abs(orbit-(radii[0]+radii[1])/2)<1);


 eye.dom.window.close();
 const t=setup();
 const anchor=t.d.querySelector('#catalog [aria-label="ear"]');
 anchor.click();
 const menu=t.d.getElementById("variants");
 assert.equal(menu.querySelectorAll(".variant-inner-disk button").length,2);
 assert.equal(menu.querySelector(".radial-center"),null);
 assert.equal(menu.querySelectorAll(".radial-boundary").length,1);
 const pairSize=parseFloat(menu.querySelector(".variant-inner-disk").style.width);
 const search=t.d.getElementById("search");
 search.value="mood-look";search.dispatchEvent(new t.w.Event("input"));
 t.d.querySelector('#catalog [data-icon-name="mood-look-left"]').click();
 assert.ok(parseFloat(menu.querySelector(".variant-inner-disk").style.width)>pairSize);

 t.dom.window.close();
});

test("layout bar collapse and expand use the bar's position, not the arrow direction",()=>{
 const t=setup();
 const tile=[...t.d.querySelectorAll("#catalog .tile button")].find(button=>
   /^layout-(navbar|bottombar|sidebar-left|sidebar-right)-collapse$/.test(button.dataset.iconName));
 tile.click();
 for(const action of ["collapse","expand"]) {
   const point=bar=>{
     const svg=t.d.querySelector(`#variants .variant-inner-disk [data-icon-name="layout-${bar}-${action}"] svg`);
     return [parseFloat(svg.style.left),parseFloat(svg.style.top)];
   };
   assert.ok(point("navbar")[1]<point("bottombar")[1]);
   assert.ok(point("sidebar-left")[0]<point("sidebar-right")[0]);
   if(action==="collapse")t.d.querySelectorAll(".appearance-tabs button")[1].click();
 }
 t.dom.window.close();
});

test("stack appearances distinguish the original from the middle-position variant",()=>{
 const fixture=structuredClone(defaultLayout);
 for(const id of Object.keys(fixture.iconDetails ?? {})) {
   if(id.startsWith("tabler:outline:stack-"))delete fixture.iconDetails[id].changeKind;
 }
 const t=setup(fixture);
 const tile=t.d.querySelector('#catalog [aria-label="stack"]');
 tile.getBoundingClientRect=()=>({left:300,top:260,width:30,height:30});
 tile.click();
 const tabs=()=>[...t.d.querySelectorAll(".appearance-tabs button")];
 const panel=t.d.getElementById("variants");
 const placement=()=>[panel.style.left,panel.style.top,panel.style.width,panel.querySelector(".variant-frame").style.height];
 const originalPlacement=placement();
 tabs()[1].click();
 assert.deepEqual(placement(),originalPlacement);
 const item=name=>t.d.querySelector(`#variants .radial-item[data-icon-name="${name}"]`);
 assert.ok(item("stack-2").classList.contains("radial-center"));
 const point=name=>{
   const svg=item(name).querySelector("svg");
   return [parseFloat(svg.style.left),parseFloat(svg.style.top)];
 };
 assert.ok(point("stack-front")[0]<point("stack-middle")[0]);
 assert.ok(point("stack-back")[0]>point("stack-middle")[0]);
 assert.ok(point("stack-middle")[1]<point("stack-front")[1]);
 tabs()[2].click();
 assert.ok(panel.hidden);
 assert.equal(t.d.querySelector("#selection-preview span").textContent,"stack-3");
 t.dom.window.close();
});

test("pointer travel from a tab to a smaller appearance stays open until it leaves the ring",()=>{
 const fixture=structuredClone(defaultLayout);
 const stack=fixture.sections.flatMap(section=>section.families).find(family=>family.ids[0]==="tabler:outline:stack");
 const variant="tabler:outline:stack-plus";
 stack.appearances[1].ids=stack.appearances[1].ids.filter(id=>id!==variant);
 stack.appearances[2].ids.push(variant);
 const t=setup(fixture);
 const pending=new Map();
 let timer=0;
 t.w.setTimeout=callback=>{pending.set(++timer,callback);return timer;};
 t.w.clearTimeout=id=>pending.delete(id);
 t.d.querySelector('#catalog [aria-label="stack"]').click();
 const panel=t.d.getElementById("variants");
 const event=name=>new t.w.Event(name);
 t.d.querySelectorAll(".appearance-tabs button")[2].dispatchEvent(new t.w.MouseEvent("click",{detail:1}));
 assert.ok(panel.classList.contains("approaching-appearance"));
 panel.querySelector(".appearance-tabs").dispatchEvent(event("pointerleave"));
 assert.equal(pending.size,0);
 const circle=panel.querySelector(".radial-stage");
 circle.dispatchEvent(event("pointerenter"));
 assert.equal(panel.classList.contains("approaching-appearance"),false);
 assert.equal(pending.size,0);
 circle.dispatchEvent(event("pointerleave"));
 assert.equal(pending.size,1);
 for(const callback of pending.values())callback();
 assert.equal(panel.hidden,true);
 t.dom.window.close();
});

test("Apple and Google product variants appear directly in the radial menu",()=>{
 const t=setup();
 const search=t.d.getElementById("search");
 for(const [brand,product] of [["brand-apple","brand-apple-arcade"],["brand-google","brand-google-drive"]]){
   search.value=brand;search.dispatchEvent(new t.w.Event("input"));
   t.d.querySelector(`#catalog [aria-label="${brand}"]`).click();
   assert.ok(t.d.querySelector(`.radial-item[data-icon-name="${product}"]`));
   assert.equal(t.d.querySelector("#variants .radial-alt"),null);
 }
 t.dom.window.close();
});


test("a mistaken selection can be replaced without notifying the host",()=>{
 const t=setup(selectionFixture());
 const confirm=t.d.getElementById("confirm-selection");
 assert.equal(confirm.disabled,true);
 t.d.querySelector('#catalog [aria-label="circle"]').click();
 t.d.querySelector('#variants .radial-item[data-icon-name="circle-plus"]').click();
 assert.equal(t.d.getElementById("selection-preview").textContent,"circle-plus");
 assert.equal(t.d.getElementById("variants").hidden,false);
 t.d.querySelector('#variants .radial-stage button[data-icon-name="circle"]').click();
 assert.equal(t.d.getElementById("selection-preview").textContent,"circle");
 assert.equal(t.sent.filter(message=>message.type==="selected").length,0);
 confirm.click();
 assert.deepEqual(t.sent.filter(message=>message.type==="selected").map(message=>message.id),["tabler:outline:circle"]);
 t.dom.window.close();
});

test("the outline follows catalog scrolling but only click navigates back",()=>{
 const t=setup();
 const catalog=t.d.getElementById("catalog"), outline=t.d.getElementById("outline");
 const blocks=[...catalog.querySelectorAll("section")];
 const links=[...outline.querySelectorAll("button")];
 catalog.getBoundingClientRect=()=>({top:0,bottom:200});
 blocks.forEach((block,index)=>{
   block.getBoundingClientRect=()=>({top:index*100-catalog.scrollTop});
 });
 catalog.scrollTop=300;
 catalog.dispatchEvent(new t.w.Event("scroll"));
 assert.equal(links[3].getAttribute("aria-current"),"location");
 outline.scrollTop=120;
 outline.dispatchEvent(new t.w.Event("scroll"));
 assert.equal(catalog.scrollTop,300);
 links[1].click();
 assert.equal(catalog.scrollTop,100);
 assert.equal(links[1].getAttribute("aria-current"),"location");
 t.dom.window.close();
});

test("finger and gaze variants preserve direction and wink uses a compact pair",()=>{
 const t=setup();
 const search=t.d.getElementById("search");
 const panel=t.d.getElementById("variants");
 const open=(term,representative)=>{
   search.value=term;search.dispatchEvent(new t.w.Event("input"));
   const tile=t.d.querySelector(`#catalog [data-icon-name="${representative}"]`) ?? t.d.querySelector("#catalog .icon");
   tile.getBoundingClientRect=()=>({left:385,top:285,width:30,height:30});
   tile.click();
 };
 const point=name=>{
   const svg=panel.querySelector(`.radial-item[data-icon-name="${name}"] svg`);
   return [parseFloat(svg.style.left)+9,parseFloat(svg.style.top)+9];
 };
 open("hand-finger","hand-stop");
 assert.ok(point("hand-finger")[1]<point("hand-finger-down")[1]);
 assert.ok(point("hand-finger-left")[0]<point("hand-finger-right")[0]);
 assert.ok(panel.querySelector('.variant-inner-disk [data-icon-name="hand-finger-off"]'));
 open("mood-look","mood-look-left");
 const gaze=name=>{
   const icon=panel.querySelector(`.variant-inner-disk [data-icon-name="mood-look-${name}"] svg`);
   return [parseFloat(icon.style.left),parseFloat(icon.style.top)];
 };
 assert.ok(gaze("up")[1]<gaze("down")[1]);
 assert.ok(gaze("left")[0]<gaze("right")[0]);
 open("mood-wink","mood-wink");
 const wink=name=>parseFloat(panel.querySelector(`.variant-inner-disk [data-icon-name="${name}"] svg`).style.left);
 assert.ok(wink("mood-wink")<wink("mood-wink-2"));
 assert.equal(panel.querySelector(".radial-center"),null);
 t.dom.window.close();
});

test("paired directions put inside tongue variants on opposite sides outside the original",()=>{
 const fixture=structuredClone(defaultLayout);
 const right="tabler:outline:mood-tongue-wink", left=right+"-2";
 for(const id of [right,left])fixture.iconDetails[id]={changeKind:"inside"};
 fixture.matrix.rowByIcon[right]="right";
 fixture.matrix.rowByIcon[left]="left";
 const t=setup(fixture);
 const search=t.d.getElementById("search");
 search.value="mood-tongue";
 search.dispatchEvent(new t.w.Event("input"));
 t.d.querySelector('#catalog [data-icon-name="mood-tongue"]').click();
 const x=id=>parseFloat(t.d.querySelector(`.radial-item[data-icon-id="${id}"] svg`).style.left);
 assert.ok(x(left)<x(right));
 assert.ok(t.d.querySelector('.variant-inner-disk [data-icon-name="mood-tongue"]'));
 t.dom.window.close();
});

test("the annoyed Alt and original share the inner circle",()=>{
 const layout=structuredClone(defaultLayout);
 const alt=layout.matrix.rows.find(row=>row.label==="alt");
 layout.matrix.rowByIcon["tabler:outline:mood-annoyed-2"]=alt.id;
 const t=setup(layout);
 t.d.querySelector('#catalog [data-icon-name="mood-annoyed"]').click();
 const disk=t.d.querySelector(".variant-inner-disk");
 assert.ok(disk.querySelector('[data-icon-name="mood-annoyed"]'));
 assert.ok(disk.querySelector('[data-icon-name="mood-annoyed-2"]'));
 t.dom.window.close();
});

test("a single ordinary brain variant joins the other choices inside",()=>{
 const fixture=structuredClone(defaultLayout);
 delete (fixture.iconDetails ?? {})["tabler:outline:brain-ai"];
 const t=setup(fixture);
 const search=t.d.getElementById("search");
 search.value="brain";search.dispatchEvent(new t.w.Event("input"));
 t.d.querySelector('#catalog [data-icon-name="brain"]').click();
 const choices=[...t.d.querySelectorAll(".variant-inner-disk button")].map(button=>button.dataset.iconName).sort();
 assert.deepEqual(choices,["brain","brain-ai","brain-circuit"]);
 assert.equal(t.d.querySelectorAll("#variants .radial-item").length,0);
 t.dom.window.close();
});

test("eyeglass keeps all four choices in the same inner disk",()=>{
 const t=setup(), search=t.d.getElementById("search");
 search.value="eyeglass";search.dispatchEvent(new t.w.Event("input"));
 t.d.querySelector('#catalog [data-icon-name="eyeglass"]').click();
 assert.equal(t.d.querySelectorAll(".variant-inner-disk button").length,4);
 assert.equal(t.d.querySelectorAll("#variants .radial-item").length,0);
 t.dom.window.close();
});


test("the gender group keeps agender at the center",()=>{
 const t=setup();
 const search=t.d.getElementById("search");
 search.value="gender";search.dispatchEvent(new t.w.Event("input"));
 t.d.querySelector('#catalog [data-icon-name="gender-agender"]').click();
 const stage=t.d.querySelector(".radial-stage");
 assert.equal(stage.querySelectorAll(".radial-item").length,16);
 assert.equal(stage.querySelector(".radial-center").dataset.iconName,"gender-agender");
 t.dom.window.close();
});

test("clock-hour choices share the inner disk with twelve at the top",()=>{
 const t=setup(),search=t.d.getElementById("search");
 search.value="clock-hour-12";search.dispatchEvent(new t.w.Event("input"));
 t.d.querySelector('#catalog .icon').click();
 assert.equal(t.d.querySelectorAll(".variant-inner-disk button").length,12);
 const twelve=t.d.querySelector('.variant-inner-disk [data-icon-name="clock-hour-12"] svg');
 assert.equal(parseFloat(twelve.style.left),50);
 assert.ok(parseFloat(twelve.style.top)<25);
 assert.ok(parseFloat(twelve.closest(".variant-inner-disk").style.width)<195);
 t.dom.window.close();
});

test("opening a search result starts on the appearance containing the matching icon",()=>{
 const t=setup(selectionFixture());
 const search=t.d.getElementById("search");
 search.value="circle-dashed-plus";search.dispatchEvent(new t.w.Event("input"));
 t.d.querySelector('#catalog [data-icon-name="circle"]').click();
 assert.ok(t.d.querySelector('#variants .radial-stage [data-icon-name="circle-dashed-plus"][data-search-match="true"]'));
 assert.equal(t.d.querySelector('.appearance-tabs [aria-pressed="true"]').dataset.iconName,"circle-dashed");
 t.dom.window.close();
});

test("searching for a grouped letter opens its ring without selecting the icon",()=>{
 const t=setup(selectionFixture());
 const search=t.d.getElementById("search");
 search.value="circle-letter-x";search.dispatchEvent(new t.w.Event("input"));
 t.d.querySelector('#catalog [data-icon-name="circle"]').click();
 const match=t.d.querySelector(".character-search-match");
 assert.equal(match.dataset.iconName,"circle-letter-x");
 assert.equal(t.d.getElementById("confirm-selection").disabled,true);
 t.dom.window.close();
});

test("sparse numeric values such as percentages are shown in circular numeric order",()=>{
 const t=setup(),search=t.d.getElementById("search");
 search.value="percentage";search.dispatchEvent(new t.w.Event("input"));
 t.d.querySelector('#catalog [data-icon-name="percentage-0"]').click();
 const keys=[...t.d.querySelectorAll(".character-ring-key")];
 assert.equal(keys.length,15);
 assert.equal(keys.at(-1).dataset.iconName,"percentage-100");
 t.dom.window.close();
});

test("the larger change group occupies the outside ring",()=>{
 const t=setup();
 const positions=t.w.eval(`(() => {
   const items=[...Array(3)].map((_,i)=>({id:"i"+i,changeKind:"inside"}))
     .concat([...Array(2)].map((_,i)=>({id:"e"+i,changeKind:"exterior"})));
   return groupedChangeGeometry(items,["original"]).points.map(p=>[p.id,p.ringInner]);
 })()`);
 const byId=new Map(positions);
 assert.ok(byId.get("i0")>byId.get("e0"));
 assert.equal(byId.get("i0"),byId.get("i2"));
 t.dom.window.close();
});

test("appearance tabs show their candidate counts and select a singleton without confirming",()=>{
 const t=setup(),search=t.d.getElementById("search");
 search.value="number-0-small";
 search.dispatchEvent(new t.w.Event("input"));
 t.d.querySelector('#catalog [data-icon-name="number-0-small"]').click();
 const tabs=[...t.d.querySelectorAll(".appearance-tabs button")];
 const counts=[...t.d.querySelectorAll(".variant-heading > .appearance-count")];
 assert.equal(counts[0].textContent,"10");
 const singleton=tabs.find(tab=>tab.dataset.iconName==="number-100-small");
 assert.equal(counts.length,tabs.length-1);
 assert.ok(counts.every(count=>count.textContent==="10"));
 singleton.click();
 assert.equal(t.d.getElementById("variants").hidden,true);
 assert.equal(t.d.querySelector("#selection-preview span").textContent,"number-100-small");
 assert.ok(!t.sent.some(message=>message.type==="selected"));
 t.d.getElementById("confirm-selection").click();
 assert.equal(t.sent.at(-1).id,"tabler:outline:number-100-small");
 t.dom.window.close();
});

test("file splits only the third ring and preserves the second ring",()=>{
 const t=setup();
 const result=t.w.eval(`(() => {
   const items=[...Array(3)].map((_,i)=>({id:"file-inside-"+i,changeKind:"inside"}))
     .concat([...Array(8)].map((_,i)=>({id:"file-exterior-"+i,changeKind:"exterior"})));
   const bands=file=>Object.groupBy(groupedChangeGeometry(items,["file"],file).points,p=>p.ringInner);
   const normal=Object.values(bands(false)), split=Object.values(bands(true));
   return [normal[0].map(p=>p.id).join(),split[0].map(p=>p.id).join(),split.length,
     split.slice(1).every(ring=>ring.every(p=>p.changeKind==="exterior"))];
 })()`);
 assert.equal(result[0],result[1]);
 assert.equal(result[2],3);
 assert.equal(result[3],true);
 t.dom.window.close();
});


test("an opted-in square color control asks the host to open its own dialog",()=>{
 const id="tabler:outline:star";
 const t=setup(defaultLayout,{selected:id,colorPicker:true,selectedColor:"red",selectedColorValue:"#e15b64"});
 try {
  const trigger=t.d.querySelector(".icon-color-trigger");
  assert.equal(trigger.textContent,"");
  assert.equal(trigger.getAttribute("aria-label"),"アイコンの色を選択");
  assert.equal(t.d.querySelector("#selection-preview svg").nextElementSibling,trigger.parentNode);
  assert.equal(trigger.style.getPropertyValue("--swatch"),"#e15b64");
  assert.equal(t.d.querySelector(".icon-color-palette"),null);
  const click=()=>{trigger.click();const message=t.sent.at(-1);assert.equal(message.type,"open-color-picker");return message;};
  const send=(requestId,details)=>t.w.dispatchEvent(new t.w.MessageEvent("message",{
   data:{type:"color-picker-result",requestId,...details},
  }));
  const request=click();
  assert.equal(request.colorId,"red");
  assert.equal(request.id,id);
  assert.ok(Number.isFinite(request.anchor.width));
  assert.equal(trigger.getAttribute("aria-expanded"),"true");
  const count=t.sent.length;
  trigger.click();
  assert.equal(t.sent.length,count);
  send(request.requestId+1,{color:{id:"wrong",value:"#000000"}});
  assert.equal(trigger.style.getPropertyValue("--swatch"),"#e15b64");
  send(request.requestId,{});
  assert.equal(trigger.getAttribute("aria-expanded"),"false");
  assert.equal(t.d.activeElement,trigger);
  assert.equal(trigger.style.getPropertyValue("--swatch"),"#e15b64");
  send(click().requestId,{color:{id:"custom-blue",value:"#568ee0"}});
  assert.equal(trigger.style.getPropertyValue("--swatch"),"#568ee0");
  t.d.getElementById("confirm-selection").click();
  assert.equal(t.sent.at(-1).colorId,"custom-blue");
  assert.equal(t.sent.at(-1).colorValue,"#568ee0");
  send(click().requestId,{color:null});
  t.d.getElementById("confirm-selection").click();
  assert.equal(t.sent.at(-1).type,"selected");
  assert.equal(t.sent.at(-1).colorId,undefined);
  assert.equal(trigger.style.getPropertyValue("--swatch"),"");
 } finally {t.w.close();}
});

test("color can be disabled, while callers using the original palette still work",()=>{
 const id="tabler:outline:star", palette=[{id:"blue",label:"青",value:"#568ee0"}];
 const disabled=setup(defaultLayout,{selected:id,palette,selectedColor:"blue",colorPicker:false});
 try {
  assert.equal(disabled.d.getElementById("icon-color").hidden,true);
  disabled.d.getElementById("confirm-selection").click();
  assert.equal(disabled.sent.at(-1).colorId,undefined);
 } finally {disabled.w.close();}
 const legacy=setup(defaultLayout,{selected:id,palette});
 try {
  legacy.d.querySelector(".icon-color-trigger").click();
  legacy.d.querySelector('.icon-color-palette button[aria-label="青"]').click();
  legacy.d.getElementById("confirm-selection").click();
  assert.equal(legacy.sent.at(-1).colorId,"blue");
  assert.equal(legacy.sent.at(-1).colorValue,undefined);
 } finally {legacy.w.close();}
});
