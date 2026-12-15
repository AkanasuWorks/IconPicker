const host = window.IconPickerHost;
const library = IconPickerIcons;
const model = IconPickerOrganizer;
const $ = id => document.getElementById(id);
let pickerMatrix;
let layout, selected, history = [], observers = [];
function element(tag, text) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  return node;
}
let nameTooltip;
function hideIconName() {
  if(nameTooltip)nameTooltip.hidden=true;
  const fixed=$("variant-icon-name");
  if(fixed)fixed.hidden=true;
}
function showIconName(button) {
  const fixed=button.closest("#variants")?.querySelector("#variant-icon-name");
  if(fixed) {
    if(nameTooltip)nameTooltip.hidden=true;
    fixed.textContent=button.dataset.iconName;
    fixed.hidden=false;
    return;
  }
  if(!nameTooltip) {
    nameTooltip=element("div");nameTooltip.className="icon-name-tooltip";
    nameTooltip.setAttribute("role","tooltip");document.body.append(nameTooltip);
  }
  nameTooltip.textContent=button.dataset.iconName;
  nameTooltip.hidden=false;
  const rect=(button.querySelector("svg")??button).getBoundingClientRect();
  const box=nameTooltip.getBoundingClientRect();
  nameTooltip.style.left=Math.max(6,Math.min(rect.left+rect.width/2-box.width/2,innerWidth-box.width-6))+"px";
  nameTooltip.style.top=(rect.bottom+8+box.height<=innerHeight?rect.bottom+8:Math.max(6,rect.top-box.height-8))+"px";
}
function iconButton(id, choose) {
  const icon = library.get(id);
  const button = element("button");
  button.className = "icon";
  button.dataset.iconName = icon.name;
  button.dataset.iconId = id;
  if(id===searchedIcon)button.dataset.searchMatch="true";
  button.addEventListener("pointerenter",()=>showIconName(button));
  button.addEventListener("pointerleave",hideIconName);
  button.addEventListener("focus",()=>showIconName(button));
  button.addEventListener("blur",hideIconName);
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
function updateSelectionPreview() {
  const preview=$("selection-preview");
  preview.replaceChildren();
  $("confirm-selection").disabled=!selected;
  if(!selected) {
    preview.textContent="未選択";
    return;
  }
  const icon=library.get(selected);
  preview.append(iconButton(selected,()=>{}).firstChild,element("span",icon.name));
  preview.title=icon.name;
}
function choose(id) {
  selected=id;
  hideIconName();
  updateSelectionPreview();
  for(const button of document.querySelectorAll("button[data-icon-id]:not(.character-hub):not(.appearance-tabs button)")) {
    button.setAttribute("aria-pressed",String(button.dataset.iconId===selected));
  }
}
function confirmSelection() {
  if(!selected)return;
  closeVariants();
  host.postMessage({type:"selected",id:selected});
}
function characterHub(kind,characters) {
  const candidates=characters.filter(item=>item.kind===kind);
  const sample=candidates.find(item=>item.value.toUpperCase()===(kind==="letter"?"A":"0")) ?? candidates[0];
  const button=iconButton(sample.id,()=>{
    activeCharacterKind=kind;
    renderVariants();
  });
  button.classList.add("character-hub");
  button.removeAttribute("aria-pressed");
  button.setAttribute("aria-label",kind==="letter"?"文字を選択":"数字を選択");
  button.setAttribute("aria-haspopup","dialog");
  const indicator=element("span","▾");
  indicator.className="character-hub-indicator";
  indicator.setAttribute("aria-hidden","true");
  button.append(indicator);
  return button;
}
let openFamily, activeAppearance, activeCharacterKind, menuAnchor, closeTimer, appearancePlans, openLooks, searchedIcon;
let approachingAppearance=false, previousCircle, displayedCircle;
let outlineCategory;
function cancelRadialClose() { clearTimeout(closeTimer); }
function scheduleRadialClose(event) {
  if(event.pointerType==="touch" || approachingAppearance)return;
  cancelRadialClose();
  closeTimer=setTimeout(closeVariants,120);
}
let pointerDot;
function hidePointerDot() {
  if(pointerDot)pointerDot.hidden=true;
  $("variants").querySelector(".show-pointer-dot")?.classList.remove("show-pointer-dot");
}
function showPointerDot(event) {
  if(event.pointerType!=="mouse")return;
  if(!pointerDot) {
    pointerDot=element("div");
    pointerDot.className="picker-pointer-dot";
    pointerDot.setAttribute("aria-hidden","true");
    document.body.append(pointerDot);
  }
  pointerDot.style.left=event.clientX+"px";
  pointerDot.style.top=event.clientY+"px";
  pointerDot.hidden=false;
  event.currentTarget.classList.add("show-pointer-dot");
}
window.addEventListener("blur",hidePointerDot);
function closeVariants() {
  hidePointerDot();
  cancelRadialClose();
  hideIconName();
  $("variants").hidden=true;
  openFamily=undefined;
  searchedIcon=undefined;
  approachingAppearance=false;
  previousCircle=displayedCircle=undefined;
  $("variants").classList.remove("approaching-appearance");
}
function characterOrder() {
  try { return localStorage.getItem("iconPickerLetterOrder")==="qwerty" ? "qwerty" : "abc"; }
  catch { return "abc"; }
}
function appearanceChoices(family, appearance) {
  const V=IconPickerVariants;
  const symbols=appearance.ids.map(id=>({id,...V.symbol(id,layout.iconDetails?.[id])}))
    .filter(item=>item.kind && item.value);
  const suffixes=appearance.ids.map(id=>id.match(/^(.*)-(\d+)$/));
  const valueSeries=symbols.length===0 && suffixes.length>=5 &&
    suffixes.every(match=>match && match[1]===suffixes[0]?.[1]) &&
    !suffixes[0][1].endsWith(":clock-hour");
  const characters=valueSeries ? suffixes.map((match,index)=>({
    id:appearance.ids[index],kind:"number",value:match[2],
  })) : symbols;
  const groups=["letter","number"].filter(kind=>characters.filter(item=>item.kind===kind).length>=5);
  const directKind=groups.length===1 && characters.length===appearance.ids.length ? groups[0] : undefined;
  const hidden=new Set(characters.filter(item=>groups.includes(item.kind)).map(item=>item.id));
  const base=family.ids[0];
  const ordinary=model.orderMatrixMembers(layout,base,appearance.ids.filter(id=>!hidden.has(id)));
  const rowFor=id=>appearance.basicIcon===id ? "base" : pickerMatrix.rowFor(id,base);
  const ranks=new Map();
  pickerMatrix.rows.forEach((row,index)=>{
    if(!row.singleton && row.id!=="other")ranks.set(row.id,index);
  });
  const held=new Set(layout.matrix?.heldInOther ?? []);
  const rank=id=>held.has(id)?Infinity:ranks.get(rowFor(id))??Infinity;
  ordinary.sort((a,b)=>rank(a)-rank(b));
  const axis=/(?:^|[-:])(?:both|horizontal|vertical|up-down|down-up|left-right|right-left)(?=-|$)/;
  const directionFamilies=/^(?:hand-finger|mood-look|arrows?|chevrons?|caret|corner|u-turn|s-turn|trending|direction)(?:-|$)|^(?:circle|square|square-rounded)-(?:open-)?(?:arrow|chevrons?|caret)(?:-|$)/;
  const directionalFamily=directionFamilies.test(family.ids[0].split(":").at(-1));
  const rowLabels=new Map((layout.matrix?.rows ?? []).map(row=>[row.id,row.label?.trim().toLowerCase()]));
  const isAlt=id=>{
    const row=rowFor(id);
    const label=rowLabels.get(row);
    return /^(?:alt|alternative)(?:-|$)/i.test(label || row);
  };
  const brandFamily=family.ids[0].split(":").at(-1).startsWith("brand-");
  const hasOrdinaryDifference=ordinary.some(id=>rowFor(id)!=="base" && !isAlt(id));
  const altChoices=ordinary.filter(isAlt);
  const originalWithOneAlt=ordinary.length===2 && altChoices.length===1 &&
    ordinary.some(id=>rowFor(id)==="base");
  const altFamily=altChoices.length>=3 && altChoices.length===ordinary.length-1 &&
    ordinary.some(id=>rowFor(id)==="base");
  const alternatives=!brandFamily && (hasOrdinaryDifference || originalWithOneAlt || altFamily) ? altChoices : [];
  const candidates=ordinary.filter(id=>!alternatives.includes(id)).map(id=>{
    const row=rowFor(id);
    const name=id.split(":").at(-1);
    const placement=/^(?:(top|bottom|left|right)-side|center|cneter|middle)$/;
    const manual=layout.iconDetails?.[id]?.direction;
    // The arrow reverses between expand and collapse, while the bar stays put.
    const bar=name.match(/^layout-(navbar|bottombar|sidebar-left|sidebar-right)-(?:collapse|expand)$/)?.[1];
    const barPosition={navbar:"up",bottombar:"down","sidebar-left":"left","sidebar-right":"right"}[bar];
    const label=rowLabels.get(row) || row;
    const centerPosition=/^(?:center|cneter|middle)$/.test(label) ? "center" : undefined;
    const side=label.endsWith("-side") ? label : undefined;
    const usePosition=manual!==undefined || Boolean(barPosition) || directionalFamily || placement.test(label);
    const assigned=manual ?? barPosition ?? centerPosition ?? (usePosition ? V.assignedDirection(layout,id) : undefined);
    const outer=directionalFamily && !assigned && (axis.test(row) || axis.test(name));
    const direction=usePosition && !outer ? assigned ?? V.direction(layout,id) : undefined;
    return {id,outer,assigned,side,off:row==="off" || /-off$/.test(id),direction};
  });
  const directional=candidates.filter(item=>item.direction && item.direction!=="center");
  const unique=new Set(directional.map(item=>item.direction));
  const turns=ordinary.filter(id=>/:corner-(?:up|down|left|right)-(?:up|down|left|right)(?:-|$)/.test(id));
  const hasAssignedPosition=candidates.some(item=>item.assigned);
  const compareShapes=!hasAssignedPosition && (turns.length>1 || (directional.length>=ordinary.length/2 && directional.length!==unique.size));
  const useCompass=!compareShapes && unique.size>=2 && directional.length>=ordinary.length/2;
  const fallbackBasic=!useCompass && !characters.some(item=>item.id===ordinary[0]) ? ordinary[0] : undefined;
  const allOriginal=ordinary.length>1 && ordinary.every(id=>rowFor(id)==="base");
  const original=allOriginal ? undefined : ordinary.find(id=>rowFor(id)==="base");
  const basic=appearance.basicIcon ?? original ??
    (appearance.basicIcon===null || family.basicIcon===null ? undefined : family.basicIcon ?? (allOriginal?undefined:fallbackBasic));
  const items=candidates.map(item=>({...item,direction:useCompass ? item.direction : item.assigned}));
  const center=items.find(item=>item.id===basic);
  if(center && !center.direction && !center.outer && !center.off) {
    center.direction="center";
    const middle=items.find(item=>item!==center && item.direction==="center");
    if(middle) {
      middle.direction="up";
      middle.outer=true;
      const top=items.find(item=>item.side==="top-side" && item.direction==="up");
      const bottom=items.find(item=>item.side==="bottom-side" && item.direction==="down");
      if(top && bottom) {
        top.direction="up-left";
        bottom.direction="up-right";
        top.outer=bottom.outer=true;
      }
    }
  }
  if(items.length===1 && !groups.length) {
    items[0].direction="center";
    items[0].outer=false;
  }
  const wink=family.ids[0].endsWith(":mood-wink");
  if(wink && items.length===2) {
    items[0].direction="left";
    items[1].direction="right";
  }
  const off=items.find(item=>item.off);
  if(off) {
    if(items.length===2 && groups.length===0 && alternatives.length===0){
      for(const item of items){item.direction=item===off?"right":"left";item.outer=false;}
    } else if(useCompass || hasAssignedPosition) {
      off.direction="right";
      off.outer=off.id.endsWith(":hand-finger-off") || items.some(item=>item!==off && item.direction==="right");
    }
  }
  for(const kind of groups)items.push({id:"hub-"+kind,kind});
  const binary=Boolean(items.length===2 && (wink || off && alternatives.length===0));
  const inward=off && !binary && items.some(item=>!item.off && item.direction!=="center");
  const core=[...alternatives];
  if(inward || core.length && off && !binary)core.push(...items.filter(item=>item.off).map(item=>item.id));
  if(core.length) {
    const original=items.find(item=>item.direction==="center");
    if(original)core.unshift(original.id);
  }
  const compassOnly=!core.length && !binary && items.length===4 &&
    ["up","right","down","left"].every(direction=>items.some(item=>item.direction===direction));
  if(compassOnly || binary)core.push(...items.map(item=>item.id));
  const isClockDial=appearance.ids.length===12 && appearance.ids.every(id=>/:clock-hour-(?:[1-9]|1[0-2])$/.test(id));
  const smallPair=ordinary.length===2 && !groups.length &&
    !items.some(item=>item.outer || item.direction && item.direction!=="center");
  if(isClockDial || smallPair) {
    core.splice(0,core.length,...ordinary);
    if(isClockDial)core.sort((a,b)=>Number(a.split("-").at(-1))-Number(b.split("-").at(-1)));
  }
  const outerItems=items.filter(item=>!core.includes(item.id));
  if(core.length && outerItems.length===1) {
    const lone=outerItems[0];
    if(!lone.kind)core.push(outerItems.pop().id);
  }
  const surrounding=outerItems.filter(item=>item.direction!=="center");
  if((core.length || outerItems.some(item=>item.direction==="center")) &&
     surrounding.length===2 && surrounding.every(item=>!item.direction && !item.outer)) {
    surrounding[0].direction="left";
    surrounding[1].direction="right";
  }
  return {characters,valueSeries,directKind,items:outerItems,core,coreOriginal:compassOnly || isClockDial ? undefined : basic,coreOff:off?.id,isClockDial,compassOnly,coreDirections:Object.fromEntries(items.map(item=>[item.id,item.direction])),binary,grid:compareShapes || items.length>44 || core.length>18};
}
function openVariants(family, anchor, event, query=[]) {
  openFamily=family;
  approachingAppearance=false;
  previousCircle=displayedCircle=undefined;
  openLooks=IconPickerVariants.appearances(family).filter(look=>look.ids.length);
  appearancePlans=openLooks.map(look=>appearanceChoices(family,look));
  const matches=query.length ? family.ids.filter(id=>
    query.every(word=>library.get(id).search.includes(word))) : [];
  searchedIcon=matches.find(id=>library.get(id).name===query.join("-")) ??
    (matches.length===1 ? matches[0] : undefined);
  const match=openLooks.find(look=>look.ids.includes(searchedIcon)) ??
    openLooks.find(look=>look.ids.some(id=>matches.includes(id))) ?? openLooks[0];
  activeAppearance=match.id;
  const plan=appearancePlans[openLooks.indexOf(match)];
  const token=plan.characters.find(item=>item.id===searchedIcon);
  activeCharacterKind=token && plan.items.some(item=>item.kind===token.kind) ? token.kind : undefined;
  const rect=anchor.getBoundingClientRect();
  menuAnchor={x:rect.left+rect.width/2,y:rect.top+rect.height/2};
  renderVariants();
  if(event?.detail && (!event.pointerType || event.pointerType==="mouse")) {
    const stage=$("variants").querySelector(".radial-stage");
    const target=document.elementFromPoint?.(event.clientX,event.clientY);
    if(stage?.onpointermove && stage.contains(target)) {
      showPointerDot({pointerType:"mouse",clientX:event.clientX,clientY:event.clientY,currentTarget:stage});
    }
  }
}
function innerRingRadius(count) {
  return count<2 ? (count?28:0) : Math.max(37,Math.ceil(23/(0.64*Math.sin(Math.PI/count))));
}
function ringGeometry(items,core,available) {
  let coreRadius=innerRingRadius(core.length);
  const outside=items.filter(item=>item.direction!=="center");
  if((coreRadius || !items.some(item=>item.direction==="center")) && outside.length>1 && outside.every(item=>!item.direction && !item.outer)) {
    const required=Math.max(coreRadius || 47,Math.ceil(20/Math.sin(Math.PI/outside.length))-23);
    if((2*(required+46)+8)*0.64<=available)coreRadius=required;
  }
  const innerBoundary=coreRadius || (items.some(item=>item.direction==="center")?28:47);
  const points=IconPickerVariants.radialPositions(items,innerBoundary);
  const radius=Math.max(coreRadius,30,...points.map(point=>Math.hypot(point.x,point.y)+23));
  return {coreRadius,innerBoundary,points,radius};
}
function renderVariants() {
  hidePointerDot();
  hideIconName();
  const family=openFamily, panel=$("variants"), V=IconPickerVariants;
  if(!family) return;
  const looks=openLooks;
  const appearance=looks.find(a=>a.id===activeAppearance) ?? looks[0];
  const tabScroll=panel.querySelector(".variant-heading > .appearance-tabs")?.scrollLeft ?? 0;
  const heading=element("div");
  heading.className="variant-heading";

  const tabs=element("div");
  tabs.className="appearance-tabs";
  for(const look of looks) {
    const representative=look.basicIcon ?? look.ids[0];
    const tab=representative ? iconButton(representative,()=>{}) : element("button","○");
    tab.setAttribute("aria-label",representative ? "系統を切り替え — "+library.get(representative).name : "空の系統");
    tab.setAttribute("aria-pressed",String(look===appearance));
    tab.onclick=event=>{
      activeAppearance=look.id;
      activeCharacterKind=undefined;
      previousCircle=event.detail>0 ? displayedCircle : undefined;
      approachingAppearance=Boolean(previousCircle);
      renderVariants();
      if(!displayedCircle || displayedCircle.radius>=previousCircle?.radius) {
        approachingAppearance=false;
        previousCircle=undefined;
        panel.classList.remove("approaching-appearance");
      }
      if(!event.detail)$("variants").querySelector(".variant-heading [aria-pressed='true']")?.focus({preventScroll:true});
    };
    tabs.append(tab);
  }
  cancelRadialClose();
  const {characters,valueSeries,directKind,items,core,coreOriginal,coreOff,isClockDial,compassOnly,coreDirections,binary,grid}=appearancePlans[looks.indexOf(appearance)];
  const characterKind=activeCharacterKind ?? directKind;
  const list=grid || Boolean(characterKind);
  if(looks.length>1)heading.append(tabs);
  const hasHeading=heading.childElementCount>0;
  heading.hidden=!hasHeading;
  const available=Math.max(1,Math.min(innerWidth-32,innerHeight-(looks.length>1?68:32)-20));
  const {coreRadius,innerBoundary,points,radius}=list
    ? {coreRadius:0,innerBoundary:0,points:[],radius:30}
    : ringGeometry(items,core,available);
  const frame=element("div");
  frame.className="variant-frame";
  const scale=Math.min(0.64,available/(radius*2+8));
  const size=(radius*2+8)*scale;
  const stage=element("div");
  stage.className="radial-stage";
  stage.style.width=size+"px";stage.style.height=size+"px";
  for(const point of points) {
    const button=point.kind ? characterHub(point.kind,characters) : iconButton(point.id,()=>choose(point.id));
    button.classList.add("radial-item");
    const distance=Math.hypot(point.x,point.y);
    if(distance<1) {
      button.classList.add("radial-center");
      button.style.left=size/2-27*scale+"px";button.style.top=size/2-27*scale+"px";
      button.style.width=54*scale+"px";button.style.height=54*scale+"px";
    } else {
      const ring=Math.round((distance-innerBoundary-23)/46);
      const peers=points.filter(other=>Math.abs(Math.hypot(other.x,other.y)-distance)<1)
        .map(other=>({point:other,angle:(Math.atan2(other.y,other.x)*180/Math.PI+360)%360})).sort((a,b)=>a.angle-b.angle);
      const index=peers.findIndex(entry=>entry.point===point), angle=peers[index].angle;
      const previous=peers[(index+peers.length-1)%peers.length].angle;
      const next=peers[(index+1)%peers.length].angle;
      const before=peers.length===1?180:((angle-previous+360)%360)/2;
      const after=peers.length===1?180:((next-angle+360)%360)/2;
      const inner=ring===0?innerBoundary:distance-23;
      const outer=distance+23, polygon=[];
      if(peers.length>1){
        const separator=element("div");
        separator.className="radial-separator";
        const radians=(angle-before)*Math.PI/180;
        separator.style.left=size/2+Math.cos(radians)*inner*scale+"px";
        separator.style.top=size/2+Math.sin(radians)*inner*scale+"px";
        separator.style.width=(outer-inner)*scale+"px";
        separator.style.transform="rotate("+(angle-before)+"deg)";
        stage.append(separator);
      }
      const coordinate=(r,a)=>{const radians=a*Math.PI/180;return (size/2+Math.cos(radians)*r*scale)+"px "+(size/2+Math.sin(radians)*r*scale)+"px";};
      for(let a=angle-before;a<angle+after;a+=3)polygon.push(coordinate(outer,a));
      polygon.push(coordinate(outer,angle+after));
      for(let a=angle+after;a>angle-before;a-=3)polygon.push(coordinate(inner,a));
      polygon.push(coordinate(inner,angle-before));
      button.style.width=size+"px";button.style.height=size+"px";
      button.style.left="0";button.style.top="0";
      button.style.clipPath="polygon("+polygon.join(",")+")";
      const icon=button.querySelector("svg");
      const midpoint=(inner+outer)/2;
      const x=size/2+point.x/distance*midpoint*scale;
      const y=size/2+point.y/distance*midpoint*scale;
      icon.style.position="absolute";icon.style.left=x-9+"px";icon.style.top=y-9+"px";
      if(point.kind) {
        const indicator=button.querySelector(".character-hub-indicator");
        indicator.style.left=x+7+"px";
        indicator.style.top=y+5+"px";
      }
    }
    stage.append(button);
  }
  stage.onpointerenter=()=>{
    cancelRadialClose();
    approachingAppearance=false;
    panel.classList.remove("approaching-appearance");
  };
  stage.onpointerleave=event=>{
    hidePointerDot();
    scheduleRadialClose(event);
  };
  if(!list)stage.onpointermove=showPointerDot;
  tabs.onpointerenter=cancelRadialClose;
  tabs.onpointerleave=scheduleRadialClose;
  let paintedRadius=size/2;
  if(!list) {
    const circleRadius=points.length ? Math.max(coreRadius,0,...points.map(point=>Math.hypot(point.x,point.y)<1?27:Math.hypot(point.x,point.y)+23))*scale : size/2;
    paintedRadius=circleRadius;
    stage.style.clipPath="circle("+circleRadius+"px)";
    stage.style.pointerEvents="auto";
  }
  const boundaries=new Set(points.filter(point=>Math.hypot(point.x,point.y)>1).map(point=>Math.round(Math.hypot(point.x,point.y))+23));
  if(points.some(point=>Math.hypot(point.x,point.y)<1)) boundaries.add(28);
  if(innerBoundary)boundaries.add(innerBoundary);
  for(const boundary of boundaries) {
    const line=element("div");line.className="radial-boundary";
    const diameter=boundary*2*scale;
    line.style.width=diameter+"px";line.style.height=diameter+"px";
    line.style.left=(size-diameter)/2+"px";line.style.top=(size-diameter)/2+"px";
    stage.append(line);
  }
  const content=element("div");
  content.className="variant-content";
  const nameRow=element("div");
  nameRow.className="variant-name-row";
  const fixedName=element("span");
  fixedName.id="variant-icon-name";
  fixedName.setAttribute("role","tooltip");
  fixedName.hidden=true;
  nameRow.append(fixedName);
  content.append(stage,nameRow);
  if(!list && core.length) {
    const disk=element("div");
    disk.className="variant-inner-disk";
    disk.style.width=coreRadius*2*scale+"px";
    disk.style.height=coreRadius*2*scale+"px";
    const step=360/core.length;
    const original=coreOriginal!==coreOff && core.includes(coreOriginal) ? coreOriginal : undefined;
    const off=core.includes(coreOff) ? coreOff : undefined;
    const start=isClockDial ? 300 : original ? 180 : off ? 315 : 270;
    const slots=Array.from({length:core.length},(_,index)=>({angle:(start+index*step)%360,id:undefined}));
    if(original)slots[0].id=original;
    if(off) {
      const available=slots.filter(slot=>!slot.id);
      const distance=slot=>Math.abs((slot.angle-315+540)%360-180);
      const nearest=original && !binary ? slots[1] : available.reduce((best,slot)=>distance(slot)<distance(best)?slot:best);
      nearest.id=off;
    }
    const remaining=core.filter(id=>id!==original && id!==off);
    for(const slot of slots)if(!slot.id)slot.id=remaining.shift();
    const cardinal={right:0,down:90,left:180,up:270};
    const ranked=(compassOnly || binary ?core.map(id=>({id,angle:cardinal[coreDirections[id]]})):slots)
      .sort((a,b)=>a.angle-b.angle);
    for(const [index,piece] of ranked.entries()) {
      const button=iconButton(piece.id,()=>choose(piece.id));
      if(ranked.length>1){
        const previous=ranked[(index+ranked.length-1)%ranked.length].angle;
        const next=ranked[(index+1)%ranked.length].angle;
        const start=piece.angle-((piece.angle-previous+360)%360)/2;
        const end=piece.angle+((next-piece.angle+360)%360)/2;
        const polygon=["50% 50%"];
        const edge=angle=>{
          const radians=angle*Math.PI/180;
          return (50+50*Math.cos(radians))+"% "+(50+50*Math.sin(radians))+"%";
        };
        for(let angle=start;angle<end;angle+=3)polygon.push(edge(angle));
        polygon.push(edge(end));
        button.style.clipPath="polygon("+polygon.join(",")+")";
        const separator=element("div");
        separator.className="radial-separator";
        separator.style.cssText="left:50%;top:50%;width:50%;transform:rotate("+start+"deg)";
        disk.append(separator);
      }
      const radians=piece.angle*Math.PI/180, reach=ranked.length===1?0:0.5;
      const icon=button.querySelector("svg");
      icon.style.left=(50+50*reach*Math.cos(radians))+"%";
      icon.style.top=(50+50*reach*Math.sin(radians))+"%";
      disk.append(button);
    }
    stage.append(disk);
  }
  frame.append(content);
  panel.replaceChildren(heading,frame);
  panel.classList.toggle("character-open",list);
  panel.classList.toggle("approaching-appearance",approachingAppearance);
  if(characterKind) {
    const keyboard=element("div");keyboard.className="character-panel";
    const controls=element("div");controls.className="character-controls";
    const back=element("button","戻る");back.onclick=()=>{activeCharacterKind=undefined;renderVariants();};if(!directKind)controls.append(back);
    const order=characterOrder();
    if(characterKind==="letter") for(const value of ["abc","qwerty"]) {
      const button=element("button",value.toUpperCase());
      button.setAttribute("aria-pressed",String(order===value));
      button.onclick=()=>{
        try {localStorage.setItem("iconPickerLetterOrder",value);} catch {}
        renderVariants();
      };
      controls.append(button);
    }
    if(controls.childElementCount)keyboard.append(controls);
    const alphabet=order==="qwerty"?["QWERTYUIOP","ASDFGHJKL","ZXCVBNM"]:["ABCDEFGHI","JKLMNOPQR","STUVWXYZ"];
    const tokens=characters.filter(item=>item.kind===characterKind);
    const tokensByValue=new Map();
    for(const token of tokens) {
      const value=token.value.toUpperCase();
      if(!tokensByValue.has(value))tokensByValue.set(value,[]);
      tokensByValue.get(value).push(token);
    }
    const numericRows=new Map();
    if(characterKind==="number") {
      const sorted=[...tokensByValue.keys()].sort((a,b)=>Number(a)-Number(b));
      for(const [index,value] of sorted.entries()) {
        const row=valueSeries ? Math.floor(index/5) : Math.floor(Number(value)/10);
        if(!numericRows.has(row))numericRows.set(row,[]);
        numericRows.get(row).push(value);
      }
    }
    const rows=characterKind==="letter" ? alphabet.map(row=>[...row]) : [...numericRows.values()];
    for(const row of rows) {
      const keys=element("div");keys.className="character-keys";
      for(const value of row) {
        const matches=tokensByValue.get(value);
        if(!matches)continue;
        const slot=element("div");slot.className="character-key-slot";
        for(const item of matches) {
          const key=iconButton(item.id,()=>choose(item.id));
          key.setAttribute("aria-label",value+" — "+library.get(item.id).name);
          if(item.id===searchedIcon)key.classList.add("character-search-match");
          slot.append(key);
        }
        keys.append(slot);
      }
      if(keys.childElementCount)keyboard.append(keys);
    }
    stage.replaceChildren(keyboard);
  } else if(grid) {
    const choices=element("div");
    choices.className="character-panel variant-grid";
    for(const item of [...core.map(id=>({id})),...items]) {
      const button=item.kind ? characterHub(item.kind,characters) : iconButton(item.id,()=>choose(item.id));
      choices.append(button);
    }
    stage.replaceChildren(choices);
  }
  if(list) {
    stage.style.width=Math.min(308,Math.max(1,innerWidth-32))+"px";
    stage.style.height="auto";
    stage.style.maxHeight=Math.max(40,innerHeight-80)+"px";
  }
  panel.hidden=false;
  let frameSize=size;
  if(looks.length>1) {
    const largest=Math.max(...appearancePlans.map(plan=>{
      if(plan.grid || plan.directKind)return Math.min(308,available);
      const {radius}=ringGeometry(plan.items,plan.core,available);
      return Math.min(available,(radius*2+8)*0.64);
    }));
    frameSize=largest;
    frame.style.width=frameSize+"px";
    frame.style.height=(frameSize+20)+"px";
    if(list) {
      stage.style.width=frameSize+"px";
      stage.style.maxHeight=frameSize+"px";
    }
  }
  if(!list && looks.length>1) {
    const offset=Math.max(0,(frameSize-size)/2);
    content.style.marginTop=offset+"px";
    heading.classList.add("variant-heading-docked");
  }
  const width=Math.max(parseFloat(stage.style.width)+16,frameSize+16,Math.min(looks.length>1?240:190,innerWidth-16));
  const height=(looks.length>1 ? frameSize : list ? stage.offsetHeight : size)
    +(hasHeading?64:16)+20;
  panel.style.width=width+"px";
  stage.style.marginInline="auto";
  tabs.scrollLeft=tabScroll;
  if(list) {
    displayedCircle=undefined;
    panel.style.left=Math.max(8,Math.min(menuAnchor.x-width/2,innerWidth-width-8))+"px";
    panel.style.top=Math.max(8,Math.min(menuAnchor.y-height/2,innerHeight-height-8))+"px";
  } else {
    // Only the visible circle determines whether its center needs moving.
    let centerX=Math.max(paintedRadius,Math.min(menuAnchor.x,innerWidth-paintedRadius));
    let centerY=Math.max(paintedRadius,Math.min(menuAnchor.y,innerHeight-paintedRadius));
    const centerOffset=(hasHeading?56:8)+(looks.length>1?Math.max(frameSize,size):size)/2;
    if(hasHeading) {
      const buttons=[...tabs.children];
      const orbit=paintedRadius+17;
      const angleStep=2*Math.asin(Math.min(1,16/orbit));
      const positions=direction=>buttons.map((_,index)=>{
        const angle=direction+(index-(buttons.length-1)/2)*angleStep;
        return {x:Math.cos(angle)*orbit,y:Math.sin(angle)*orbit};
      });
      let best, movement=Infinity;
      // Prefer the top. Rotate the arc around the ring before shifting its center.
      const rotations=[0,...Array.from({length:12},(_,index)=>(index+1)*Math.PI/12)
        .flatMap(angle=>[angle,-angle])];
      for(const rotation of rotations) {
        const points=positions(-Math.PI/2+rotation);
        const extentX=points.map(point=>point.x), extentY=points.map(point=>point.y);
        const minX=Math.max(paintedRadius,15-Math.min(...extentX));
        const maxX=Math.min(innerWidth-paintedRadius,innerWidth-15-Math.max(...extentX));
        const minY=Math.max(paintedRadius,14-Math.min(...extentY));
        const maxY=Math.min(innerHeight-paintedRadius,innerHeight-14-Math.max(...extentY));
        if(minX>maxX || minY>maxY)continue;
        const x=Math.max(minX,Math.min(centerX,maxX));
        const y=Math.max(minY,Math.min(centerY,maxY));
        const shift=Math.hypot(x-centerX,y-centerY);
        if(shift<movement){best={points,x,y};movement=shift;}
        if(shift===0)break;
      }
      const placement=best?.points ?? positions(-Math.PI/2);
      if(best){centerX=best.x;centerY=best.y;}
      const outside=paintedRadius+30, inside=paintedRadius+4;
      const diameter=outside*2;
      buttons.forEach((button,index)=>{
        const position=placement[index];
        const angle=Math.atan2(position.y,position.x);
        const half=angleStep/2-0.012;
        const points=[];
        const edge=(radius,theta)=>(outside+Math.cos(theta)*radius)+"px "+(outside+Math.sin(theta)*radius)+"px";
        for(let step=0;step<=12;step++)points.push(edge(outside,angle-half+2*half*step/12));
        for(let step=12;step>=0;step--)points.push(edge(inside,angle-half+2*half*step/12));
        button.style.left="50%";
        button.style.top=(centerOffset-8)+"px";
        button.style.width=diameter+"px";
        button.style.height=diameter+"px";
        button.style.clipPath="polygon("+points.join(",")+")";
        const icon=button.querySelector("svg");
        if(icon) {
          icon.style.left=(outside+position.x)+"px";
          icon.style.top=(outside+position.y)+"px";
        }
      });
    }
    displayedCircle={x:centerX,y:centerY,radius:paintedRadius,hoverRadius:paintedRadius+(hasHeading?32:0)};
    panel.style.left=(centerX-width/2)+"px";
    panel.style.top=(centerY-centerOffset)+"px";
  }
}
document.addEventListener("pointermove",event=>{
  if(!displayedCircle || event.pointerType==="touch")return;
  const distance=circle=>Math.hypot(event.clientX-circle.x,event.clientY-circle.y);
  if(event.target.closest?.(".variant-heading")){cancelRadialClose();return;}
  if(approachingAppearance && previousCircle) {
    if(distance(displayedCircle)<=displayedCircle.radius) {
      approachingAppearance=false;
      previousCircle=undefined;
      $("variants").classList.remove("approaching-appearance");
    } else if(distance(previousCircle)>previousCircle.hoverRadius)closeVariants();
    return;
  }
  if(distance(displayedCircle)<=displayedCircle.hoverRadius)cancelRadialClose();
  else scheduleRadialClose(event);
});
document.addEventListener("pointerdown",event=>{
  if(!$("variants").hidden && !$("variants").contains(event.target) &&
    !event.target.closest("#catalog .tile")) closeVariants();
});
function connectOutline(entries) {
  const catalog=$("catalog"), outline=$("outline");
  let current;
  const follow=entry=>{
    if(!entry)return;
    if(current!==entry) {
      current?.button.removeAttribute("aria-current");
      entry.button.setAttribute("aria-current","location");
      current=entry;
    }
    const group=entry.button.closest("details");
    if(!group.open) {
      for(const other of outline.querySelectorAll("details"))other.open=other===group;
      outlineCategory=entry.category;
    }
    const container=outline.getBoundingClientRect();
    const row=entry.button.getBoundingClientRect();
    if(row.top<container.top)outline.scrollTop+=row.top-container.top;
    else if(row.bottom>container.bottom)outline.scrollTop+=row.bottom-container.bottom;
  };
  catalog.onscroll=()=>{
    const top=catalog.getBoundingClientRect().top;
    let active=entries[0];
    for(const entry of entries) {
      if(entry.block.getBoundingClientRect().top>top+12)break;
      active=entry;
    }
    if(catalog.scrollHeight>catalog.clientHeight &&
      catalog.scrollTop+catalog.clientHeight>=catalog.scrollHeight-1)active=entries.at(-1);
    follow(active);
  };
  for(const entry of entries)entry.button.onclick=()=>{
    follow(entry);
    catalog.scrollTop+=entry.block.getBoundingClientRect().top-catalog.getBoundingClientRect().top;
  };
}
function draw() {
  hidePointerDot();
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
  const outlineEntries=[];
  outlineCategory ??= categories[0];
  for (const section of sections) {
    const families = section.families.filter(family =>
      !query.length || query.every(word => section.name.toLowerCase().includes(word) ||
        family.label?.toLowerCase().includes(word) ||
        family.ids.some(id => library.get(id).search.includes(word))));
    if (!families.length) continue;
    const category = section.id === "unclassified" ? "無分類" : section.category || "未分類";
    if (!categoryNodes.has(category)) {
      const details = element("details");
      details.open = category===outlineCategory;
      const summary=element("summary",category);
      summary.onclick=event=>{
        event.preventDefault();
        const opening=!details.open;
        for(const item of categoryNodes.values())item.open=false;
        details.open=opening;
        outlineCategory=opening?category:undefined;
      };
      details.append(summary);
      $("outline").append(details);
      categoryNodes.set(category, details);
    }
    const block = element("section");
    block.dataset.section = section.id;
    const jump = element("button", section.name);
    outlineEntries.push({block,button:jump,category});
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
        const representative=IconPickerVariants.catalogRepresentative(layout,family);
        const button=iconButton(representative,event=>family.ids.length>1 ? openVariants(family,button,event,query) : choose(family.ids[0]));
        if(family.label)button.dataset.iconName=family.label;
        tile.append(button);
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
  connectOutline(outlineEntries);
  if(query.length && ![...categoryNodes.values()].some(group=>group.open))categoryNodes.values().next().value?.setAttribute("open","");
  $("status").textContent = $("catalog").childElementCount ? "" : "一致するアイコンがありません";
}
window.addEventListener("message", event => {
  const message = event.data;
  if (message.type !== "load") return;
  try {
    const existing = message.layout ?? model.initial(library.icons, library.groups);
    model.validate(existing, library.icons);
    IconPickerVariants.validate(existing);
    layout = model.prepareLayout(existing, library.icons, library.groups, IconPickerClassification);
    pickerMatrix=model.matrix(layout);
    selected = message.selected && library.get(message.selected) ? message.selected : undefined;
    updateSelectionPreview();
    history = [...new Set(message.history ?? [])].filter(id => library.get(id)).slice(0,14);
    draw();
  } catch (error) {
    $("status").textContent = String(error);
  }
});
$("search").oninput = () => { if (layout) draw(); };
$("cancel").onclick = () => host.postMessage({type:"cancel"});
$("confirm-selection").onclick = confirmSelection;
document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    if (activeCharacterKind && !$("variants").hidden) {activeCharacterKind=undefined;renderVariants();}
    else if (!$("variants").hidden) closeVariants();
    else host.postMessage({type:"cancel"});
  }
});
host.postMessage({type:"ready"});
