const host = window.IconPickerHost;
const library = IconPickerIcons;
const model = IconPickerOrganizer;
const $ = id => document.getElementById(id);
let pickerMatrix;
let framedLinks, catalogIds;
const framedIcons=new Set();
let layout, selected, history = [], observers = [];
let catalogLocale = document.documentElement.lang === "en" ? "en" : "ja";
let generatedCatalog = false;
const pickerText = key => window.IconPickerSectionLabels.text(catalogLocale, key);
function localizePicker() {
  document.documentElement.lang = catalogLocale;
  $("search").placeholder = pickerText("search");
  $("search").setAttribute("aria-label", pickerText("searchIcons"));
  $("outline").setAttribute("aria-label", pickerText("catalog"));
  $("variants").setAttribute("aria-label", pickerText("variants"));
  $("confirm-selection").textContent = pickerText("confirm");
  $("cancel").textContent = pickerText("cancel");
}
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
  button.append(iconSvg(icon));
  button.onclick = choose;
  return button;
}
function iconSvg(icon) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  for (const [tag, attributes] of icon.nodes) {
    const node = document.createElementNS(svg.namespaceURI, tag);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
    svg.append(node);
  }
  return svg;
}
function decorateCatalogLabel(label, icon) {
  if (!icon) return;
  const svg = iconSvg(icon);
  svg.classList.add("section-symbol");
  svg.dataset.sectionIcon = icon.id;
  label.prepend(svg);
}
let palette=[],selectedColor,selectedColorValue;
let hostColorPicker=false, colorRequestId=0, pendingColorRequest;
const validColorValue=value=>typeof value==="string" && /^#[0-9a-f]{6}$/i.test(value);
function currentColorValue() {
  return hostColorPicker ? selectedColorValue : palette.find(color=>color.id===selectedColor)?.value;
}
function updateColorControl() {
  const trigger=$("icon-color").querySelector(".icon-color-trigger");
  if (!trigger) return;
  const value=currentColorValue();
  if (value) trigger.style.setProperty("--swatch",value);
  else trigger.style.removeProperty("--swatch");
  trigger.disabled=!selected;
}
function setColor(id,value) {
  selectedColor=id;
  selectedColorValue=validColorValue(value) ? value : undefined;
  updateSelectionPreview();
}
function updatePalette() {
  const control=$("icon-color");
  control.replaceChildren();
  control.hidden=!hostColorPicker && !palette.length;
  if (control.hidden) return;
  const trigger=element("button");
  trigger.className="icon-color-trigger";
  trigger.type="button";
  trigger.title=pickerText("chooseIconColor");
  trigger.setAttribute("aria-label",trigger.title);
  trigger.setAttribute("aria-expanded","false");
  control.append(trigger);
  if (hostColorPicker) {
    trigger.setAttribute("aria-haspopup","dialog");
    trigger.onclick=()=>{
      if (!selected || pendingColorRequest!==undefined) return;
      closeVariants();
      const rect=trigger.getBoundingClientRect();
      pendingColorRequest=++colorRequestId;
      trigger.setAttribute("aria-expanded","true");
      host.postMessage({type:"open-color-picker",requestId:pendingColorRequest,id:selected,
        colorId:selectedColor,anchor:{x:rect.x,y:rect.y,width:rect.width,height:rect.height}});
    };
  } else {
    const choices=element("div");
    choices.className="icon-color-palette";
    choices.id="legacy-icon-color-choices";
    choices.hidden=true;
    trigger.setAttribute("aria-controls",choices.id);
    const toggle=open=>{
      choices.hidden=!open;
      trigger.setAttribute("aria-expanded",String(open));
    };
    trigger.onclick=()=>toggle(choices.hidden);
    for (const color of [{label:pickerText("defaultColor")},...palette]) {
      const swatch=element("button",color.value ? "" : pickerText("defaultColorShort"));
      swatch.type="button";
      swatch.title=color.label;
      swatch.setAttribute("aria-label",color.label);
      swatch.setAttribute("aria-pressed",String(color.id===selectedColor));
      if (color.value) swatch.style.setProperty("--swatch",color.value);
      swatch.onclick=()=>{
        setColor(color.id);
        for (const item of choices.children) item.setAttribute("aria-pressed",String(item===swatch));
        toggle(false);
        trigger.focus();
      };
      choices.append(swatch);
    }
    control.append(choices);
    control.onfocusout=event=>{if (!control.contains(event.relatedTarget)) toggle(false);};
    control.onkeydown=event=>{
      if (event.key!=="Escape" || choices.hidden) return;
      event.stopPropagation();
      toggle(false);
      trigger.focus();
    };
  }
  updateColorControl();
}
function updateSelectionPreview() {
  const preview=$("selection-preview");
  const name=$("selection-name");
  preview.querySelector(":scope > svg")?.remove();
  $("confirm-selection").disabled=!selected;
  updateColorControl();
  if (!selected) {
    name.textContent=pickerText("noSelection");
    preview.removeAttribute("title");
    return;
  }
  const icon=library.get(selected);
  const previewIcon=iconButton(selected,()=>{}).firstChild;
  const color=currentColorValue();
  if (color) previewIcon.style.color=color;
  preview.prepend(previewIcon);
  name.textContent=icon.name;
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
  host.postMessage({type:"selected",id:selected,...(selectedColor ? {colorId:selectedColor} : {}),
    ...(hostColorPicker && selectedColorValue ? {colorValue:selectedColorValue} : {})});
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
  button.setAttribute("aria-label",pickerText(kind==="letter" ? "chooseLetter" : "chooseNumber"));
  button.setAttribute("aria-haspopup","dialog");
  button.setAttribute("aria-expanded","false");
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
  closeTimer=setTimeout(closeVariants,55);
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
  document.body.classList.remove("variants-open");
  openFamily=undefined;
  searchedIcon=undefined;
  approachingAppearance=false;
  previousCircle=displayedCircle=undefined;
  $("variants").classList.remove("approaching-appearance");
}
const frameNames=["square-rounded","circle-dashed","circle-dotted","square-dashed",
  "square-rotated","circle","square","pentagon","hexagon","octagon","triangle","diamond","rosette"];
function indexFramedIcons() {
  const links=new Map();
  const nodeKey=node=>JSON.stringify(node).replace("a9 9 0 0 0 -18 0","a9 9 0 1 0 -18 0");
  for(const icon of library.icons) {
    if(icon.nodes.length<2)continue;
    for(const frame of frameNames) {
      const prefix=frame+"-", suffix="-"+frame;
      const name=icon.name.startsWith(prefix) ? icon.name.slice(prefix.length)
        : icon.name.endsWith(suffix) ? icon.name.slice(0,-suffix.length) : undefined;
      if(!name)continue;
      const plain=library.get(name==="dot"?"point":name);
      const outline=library.get(frame);
      const namedSymbol=icon.name.startsWith(prefix) && /^(?:letter-[a-z]|number-\d+)$/.test(name);
      const matchingOutline=outline?.nodes.every(node=>icon.nodes.some(part=>nodeKey(part)===nodeKey(node)));
      const photoFrame=(name==="photo" || name==="user") && ["square","square-rounded","pentagon","hexagon"].includes(frame);
      if(!plain || !outline || !namedSymbol && !photoFrame && !matchingOutline)continue;
      framedIcons.add(icon.id);
      const directions=icon.name==="circle-rectangle"
        ? [[plain.id,icon.id]] : [[icon.id,plain.id],[plain.id,icon.id]];
      for(const [source,target] of directions) {
        if(!links.has(source))links.set(source,new Set());
        links.get(source).add(target);
      }
      break;
    }
  }
  return links;
}
function relatedFrames(ids) {
  const own=new Set(ids);
  return [...new Set(ids.flatMap(id=>[...(layout.matrix?.componentLinks?.[id] ?? framedLinks.get(id) ?? [])]))]
    .filter(id=>!own.has(id) && catalogIds.has(id));
}
function framesForAppearance(family,ids) {
  const owned=new Set(family.ids);
  const explicit=ids.flatMap(id=>Object.keys(layout.linkChangeKinds?.[id] ?? {}))
    .filter(id=>!owned.has(id) && library.get(id));
  const enabledColumns=new Set((layout.matrix?.rows ?? [])
    .filter(row=>(row.showOnComponent || row.frameComponent) &&
      (row.componentSources ?? [row.frameComponent ?? row.icon]).some(source=>ids.includes(source)))
    .map(row=>row.id));
  if(enabledColumns.size)for(const [id,column] of Object.entries(layout.matrix?.rowByIcon ?? {})) {
    if(enabledColumns.has(column) && !owned.has(id) && isComponentColumnCandidate(ids,id))explicit.push(id);
  }
  const automatic=IconPickerVariants.isDirectionalFamily(family.ids[0]) || family.ids[0]==="tabler:outline:point"
    ? [] : relatedFrames(ids);
  const fromPairs=relatedFrames(pairedCandidates(ids)).filter(id=>framedIcons.has(id));
  const links=[...new Set([...explicit,...automatic,...fromPairs])].filter(id=>!owned.has(id));
  const bareLinks=links.filter(id=>!framedIcons.has(id));
  // A set of framed symbols already exposes its contents through its own choices.
  const frameFamily=frameNames.includes(family.ids[0].split(":").at(-1));
  return frameFamily || ids.length>1 && bareLinks.length>8 ? links.filter(id=>framedIcons.has(id) || explicit.includes(id)) : links;
}
function isEnclosedComponent(id) {
  if(framedIcons.has(id))return true;
  const icon=library.get(id);
  if(!icon)return false;
  for(const name of [...frameNames,"file"]) {
    if(!icon.name.startsWith(name+"-") && !icon.name.endsWith("-"+name))continue;
    const frame=library.get(name);
    if(!frame || icon.nodes.length<=frame.nodes.length)continue;
    const paths=new Set(icon.nodes.map(node=>JSON.stringify(node)));
    if(frame.nodes.every(node=>paths.has(JSON.stringify(node))))return true;
    if(IconPickerVariants.inferChangeKind(frame,icon)==="inside")return true;
  }
  return false;
}
function isComponentColumnCandidate(ids,id,frameOnly=false) {
  const column=layout.matrix?.rowByIcon?.[id];
  const row=(layout.matrix?.rows ?? []).find(row=>row.id===column);
  if(!row || !(row.frameComponent || (!frameOnly && row.showOnComponent)))return false;
  const sources=row.componentSources ?? [row.frameComponent ?? row.icon];
  return sources.some(source=>ids.includes(source)) &&
    (row.componentScope==="all" || row.componentIncludes?.includes(id) || isEnclosedComponent(id));
}
function framesUseTabs(family,frames) {
  return frames.length>8 || frames.length>0 && family.ids.includes("tabler:outline:forbid");
}
function pairNeighbors(ids) {
  const {pairedIcons:pairs={},pairMarks:marks={},movedToPair:moved={}}=layout.matrix ?? {};
  const sources=new Set(ids);
  const neighbors=new Set(ids.flatMap(id=>model.pairedWith(layout,id)));
  for(const [id,partners] of Object.entries(pairs)) {
    for(const partner of [partners].flat()) {
      if(sources.has(partner))neighbors.add(id);
      const key=model.iconPairKey(id,partner);
      const mark=Object.hasOwn(marks,key) ? marks[key] : marks[id];
      if(!mark)continue;
      const variant=moved[id]===partner ? id : partner;
      if(sources.has(mark))neighbors.add(variant);
    }
  }
  return [...neighbors].filter(id=>library.get(id));
}
function pairedCandidates(ids) {
  const own=new Set(ids);
  return pairNeighbors(ids).filter(id=>!own.has(id));
}
const currencyPriority=new Map([
  "bitcoin","ethereum","yuan","renminbi","won","rupee","ruble","dollar-canadian",
  "dollar-australian","dollar-singapore","real","peso","cent","taiwan-dollar",
  "baht","dirham","riyal","lira","shekel","dong","zloty","krone-swedish",
  "krone-danish","krone-czech","forint","hryvnia","bahraini","dinar","taka",
  "naira","rupee-nepalese","tether","solana","xrp","ripple","dogecoin","litecoin",
  "monero","zcash","nano","husd",
].map((name,index)=>[name,index]));
function currencyRank(id) {
  return currencyPriority.get(id.split(":").at(-1).replace(/^currency-/,"")) ?? Infinity;
}
function horizontalPairOrder(direction) {
  if(direction.includes("left"))return 0;
  if(direction.includes("right"))return 3;
  return direction==="up" ? 1 : 2;
}
const fileNeighbors=[
  ["neutral","natural","smile","sad","like","dislike","heart","star"],
  ["check","x","plus","minus","alert","unknown","info","lock"],
  ["arrow-left","arrow-right","move","import","export","download","upload","symlink","orientation"],
  ["dollar","bitcoin","euro","invoice","percent","certificate","cv"],
  ["code","code-2","function","lambda","delta","digit","3d","ai","diff","vector"],
  ["description","word","typography","excel","spreadsheet","chart","analytics","report","database"],
  ["music","phone","rss","signal","time","power"],
  ["settings","search","pencil","scissors","barcode","dots","infinity"],
];
const scanNeighbors=[
  ["body-scan","health-recognition","ear-scan","scan-eye"],
  ["scan-letter-a","scan-letter-t","text-scan-2","text-scan-ai","line-scan"],
  ["scan-cube","object-scan","scan-position","scan-traces"],
];
function groupIndex(groups,id,prefix="") {
  const name=id.split(":").at(-1).replace(prefix,"");
  const index=groups.findIndex(group=>group.includes(name));
  return index<0 ? groups.length : index;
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
  const characterOnly=characters.length===appearance.ids.length;
  const ordinaryCount=appearance.ids.length-characters.length;
  const mostlyCharacters=ordinaryCount<=2 && characters.length>=ordinaryCount*5;
  const directKind=groups.length===1 && (characterOnly || mostlyCharacters) ? groups[0] : undefined;
  const hidden=new Set(characters.filter(item=>groups.includes(item.kind)).map(item=>item.id));
  const base=family.ids[0];
  const ordinary=model.orderMatrixMembers(layout,base,appearance.ids.filter(id=>!hidden.has(id)));
  const frames=appearance.related ? [] : framesForAppearance(family,appearance.ids);
  const componentLinks=frames.filter(id=>isComponentColumnCandidate(appearance.ids,id));
  const otherFrames=frames.filter(id=>!componentLinks.includes(id));
  const inlineLinks=framesUseTabs(family,otherFrames) ? componentLinks : frames;
  ordinary.push(...new Set([...pairedCandidates(appearance.ids),...inlineLinks]
    .filter(id=>!ordinary.includes(id) && !hidden.has(id))));
  const rowFor=id=>pickerMatrix.rowFor(id,base);
  const ranks=new Map();
  pickerMatrix.rows.forEach((row,index)=>{
    if(!row.singleton && row.id!=="other")ranks.set(row.id,index);
  });
  const frameColumns=new Map((layout.matrix?.rows ?? []).filter(row=>row.frameComponent)
    .map(row=>[row.id,row.frameComponent]));
  const linkKind=id=>{
    const frame=frameColumns.get(layout.matrix?.rowByIcon?.[id]);
    if(frame)return appearance.ids.includes(frame) ? "inside" : "shape";
    return layout.linkChangeKinds?.[appearance.basicIcon ?? appearance.ids[0]]?.[id] ?? layout.linkChangeKinds?.[base]?.[id];
  };
  const reversedShapeLink=id=>linkKind(id)==="shape";
  const paired=new Set(pairNeighbors(appearance.ids));
  const pairedShape=id=>id!==(appearance.basicIcon ?? appearance.ids[0]) && paired.has(id);
  const linkedFrame=id=>frames.includes(id) && framedIcons.has(id) && !reversedShapeLink(id);
  const markRows=new Map((layout.matrix?.rows ?? []).map(row=>[row.id,row.icon]));
  const markRanks=new Map();
  for(const [row,rank] of ranks)if(markRows.get(row) && !markRanks.has(markRows.get(row)))markRanks.set(markRows.get(row),rank);
  const rank=id=>ranks.get(rowFor(id)) ?? markRanks.get(markRows.get(rowFor(id))) ?? Infinity;
  if(!/^tabler:outline:brand-(?:google|windows|meta)$/.test(base))ordinary.sort((a,b)=>rank(a)-rank(b));
  const currencyCenter=base==="tabler:outline:currency" && ordinary.length>24 &&
    ordinary.find(id=>id.endsWith(":currency-bitcoin"));
  if(currencyCenter)ordinary.sort((a,b)=>currencyRank(a)-currencyRank(b));
  const axis=/(?:^|[-:])(?:both|horizontal|vertical|up-down|down-up|left-right|right-left)(?=-|$)/;
  const directionalFamily=V.isDirectionalFamily(family.ids[0]) ||
    appearance.ids.every(id=>V.isDirectionalFamily(id));
  const rowLabels=new Map((layout.matrix?.rows ?? []).map(row=>[row.id,row.label?.trim().toLowerCase()]));
  const scanLayout=base==="tabler:outline:scan";
  const insideSides=new Set(ordinary.filter(id=>layout.iconDetails?.[id]?.changeKind==="inside")
    .map(id=>V.matrixDirection(layout,id)));
  const pairedInsideDirection=id=>{
    const direction=V.matrixDirection(layout,id);
    const opposite={left:"right",right:"left",up:"down",down:"up"}[direction];
    if(opposite && insideSides.has(opposite) && layout.iconDetails?.[id]?.changeKind==="inside")return direction;
  };
  const alignmentPositions=ordinary.every(id=>id.startsWith("tabler:outline:align-box-"));
  const fixedPosition=id=>directionalFamily || alignmentPositions ? V.matrixDirection(layout,id) :
    layout.iconDetails?.[id]?.direction || pairedInsideDirection(id);
  const rowAngles=new Map((layout.matrix?.rows ?? []).map(row=>[row.id,row.placementAngle]));
  const angularPosition=id=>directionalFamily ? rowAngles.get(rowFor(id)) : layout.iconDetails?.[id]?.placementAngle;
  const isAlt=id=>{
    const row=rowFor(id);
    const label=rowLabels.get(row);
    return /^(?:alt|alternative)(?:-|$)/i.test(label || row) &&
      (linkKind(id) ?? V.changeKind(layout,id,row))==="shape" && !scanLayout && !fixedPosition(id);
  };
  const brandCenter=/^tabler:outline:brand-(?:google|windows|meta)$/.test(base);
  const brandFamily=brandCenter || /^tabler:outline:brand-(?:apple|adobe)$/.test(base);
  const hasOrdinaryDifference=ordinary.some(id=>rowFor(id)!=="base" && !isAlt(id));
  const altChoices=ordinary.filter(id=>isAlt(id) && !linkedFrame(id));
  const originalWithOneAlt=ordinary.length===2 && altChoices.length===1 &&
    ordinary.some(id=>rowFor(id)==="base");
  const altFamily=altChoices.length>=3 && altChoices.length===ordinary.length-1 &&
    ordinary.some(id=>rowFor(id)==="base");
  const genderCenter=ordinary.find(id=>id.endsWith(":gender-agender"));
  const alternatives=!currencyCenter && !genderCenter && !brandFamily && (hasOrdinaryDifference || originalWithOneAlt || altFamily) ? altChoices : [];
  const creativeCommons=base==="tabler:outline:creative-commons";
  const centerAlternatives=creativeCommons ? [] : alternatives.length>24 ? alternatives.slice(0,4) : alternatives;
  const candidates=ordinary.filter(id=>!centerAlternatives.includes(id)).map(id=>{
    const row=rowFor(id);
    const label=rowLabels.get(row) || row;
    const side=label.endsWith("-side") ? label : undefined;
    const fixed=fixedPosition(id);
    const assigned=fixed ?? (side || /^(?:center|cneter|middle)$/.test(label)
      ? V.matrixDirection(layout,id) : undefined);
    const usePosition=Boolean(assigned);
    const outer=directionalFamily && !assigned && axis.test(row);
    const direction=(usePosition || Boolean(fixedPosition(id))) && !outer ? assigned : undefined;
    return {id,fixed:fixedPosition(id),changeKind:linkKind(id) ?? (pairedShape(id) ? "shape" : linkedFrame(id) ? "exterior" : V.appearanceChangeKind(layout,library,family,appearance,id,row)),outer,assigned,side,off:row==="off",direction};
  });
  const directional=candidates.filter(item=>item.direction && item.direction!=="center");
  const unique=new Set(directional.map(item=>item.direction));
  const turnRing=ordinary.length>1 && ordinary.every(id=>angularPosition(id)!==undefined);
  const turns=ordinary.filter(id=>/:corner-(?:up|down|left|right)-(?:up|down|left|right)(?:-|$)/.test(id));
  const hasAssignedPosition=candidates.some(item=>item.assigned);
  const compareShapes=!turnRing && !hasAssignedPosition && (turns.length>1 || (directional.length>=ordinary.length/2 && directional.length!==unique.size));
  const useCompass=!compareShapes && unique.size>=2 && directional.length>=ordinary.length/2;
  const fallbackBasic=!useCompass && !characters.some(item=>item.id===ordinary[0]) ? ordinary[0] : undefined;
  const allOriginal=ordinary.length>1 && ordinary.every(id=>rowFor(id)==="base");
  const original=allOriginal ? undefined : ordinary.find(id=>rowFor(id)==="base");
  const basic=currencyCenter || (genderCenter ?? appearance.basicIcon ?? original ??
    (appearance.basicIcon===null || family.basicIcon===null ? undefined : family.basicIcon ?? (allOriginal?undefined:fallbackBasic)));
  const items=candidates.map(item=>({...item,direction:item.fixed ? item.assigned :
    item.changeKind==="exterior" ? undefined : useCompass ? item.direction : item.assigned}));
  const center=items.find(item=>item.id===basic);
  if(center && (currencyCenter || !center.direction && !center.outer && !center.off)) {
    center.direction="center";
    const middle=items.find(item=>item!==center && item.direction==="center" && !item.fixed);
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
  const off=items.find(item=>item.off);
  if(off && !off.fixed) {
    if(items.length===2 && groups.length===0 && alternatives.length===0){
      for(const item of items){item.direction=item===off?"right":"left";item.outer=false;}
    } else if(useCompass || hasAssignedPosition) {
      off.direction="right";
      off.outer=off.id.endsWith(":hand-finger-off") || items.some(item=>item!==off && item.direction==="right");
    }
  }
  for(const kind of groups)items.push({id:"hub-"+kind,kind});
  const leftRightPair=items.length===2 && items.every(item=>item.direction && item.direction!=="center") &&
    items[0].direction!==items[1].direction;
  if(leftRightPair) {
    items.sort((a,b)=>horizontalPairOrder(a.direction)-horizontalPairOrder(b.direction));
    items[0].direction="left";
    items[1].direction="right";
  }
  const binary=Boolean(items.length===2 && (leftRightPair || off && alternatives.length===0));
  const inward=off && !binary && items.some(item=>!item.off && item.direction!=="center");
  const core=[...centerAlternatives,
    ...items.filter(item=>item.id!==basic && !item.fixed && (item.changeKind==="shape" && (reversedShapeLink(item.id) || pairedShape(item.id) || rowFor(item.id)==="base" || Boolean(layout.iconDetails?.[item.id]?.changeKind)))).map(item=>item.id)];
  if(inward && !off.fixed || core.length && off && !off.fixed && !binary)core.push(...items.filter(item=>item.off).map(item=>item.id));
  if(core.length) {
    const original=items.find(item=>item.direction==="center");
    if(original)core.unshift(original.id);
  }
  const compassOnly=!core.length && !binary && items.length===4 &&
    [["up","right","down","left"],["up-left","up-right","down-right","down-left"]]
      .some(directions=>directions.every(direction=>items.some(item=>item.direction===direction)));
  if(compassOnly || binary)core.push(...items.map(item=>item.id));
  const smallPair=ordinary.length===2 && !groups.length &&
    !items.some(item=>item.changeKind==="exterior" || item.outer || item.direction && item.direction!=="center");
  const allShapes=ordinary.length>1 && altChoices.length===ordinary.length;
  const mathematicalSet=ordinary.length>1 && ordinary.every(id=>
    /:(?:math-(?:1|pi)-divide-\d+|multiplier-[\d-]+x|tallymarks?(?:-\d+)?)$/.test(id));
  const compactTrio=items.length===3 && !groups.length && !core.length &&
    items.every(item=>!item.direction && !item.outer && item.changeKind!=="exterior");
  const insideTrio=ordinary.length===3 && basic && ordinary.includes(basic) &&
    ordinary.every(id=>id===basic || (!items.find(item=>item.id===id)?.direction &&
      ["inside","shape"].includes(V.appearanceChangeKind(layout,library,family,appearance,id,rowFor(id)))));
  if(allOriginal || smallPair || compactTrio || insideTrio || allShapes || mathematicalSet || turnRing) {
    core.splice(0,core.length,...ordinary);
  }
  const placedByChange=items.some(item=>item.changeKind==="inside" || item.changeKind==="exterior");
  if(placedByChange && !turnRing && !compassOnly && !binary) {
    for(const item of items) {
      if(item.direction==="center" || item.id===basic || item.off)core.push(item.id);
    }
    for(const changeKind of ["inside","exterior"]) {
      const group=items.filter(item=>item.changeKind===changeKind && !item.direction && !core.includes(item.id));
      if(group.length===1)core.push(group[0].id);
    }
  }
  if(creativeCommons) {
    core.splice(0,core.length,...items.filter(item=>item.id===base || item.id===base+"-off").map(item=>item.id));
    for(const item of items) {
      item.direction=undefined;
      item.changeKind="";
    }
  }
  const directBase=items.filter(item=>!item.kind);
  if(directKind && directBase.length===2 && directBase.every(item=>
    (!item.direction || item.direction==="center") && item.changeKind!=="exterior")) {
    core.push(...directBase.map(item=>item.id));
  }
  const compactAxes=!items.some(item=>item.fixed==="center") && ordinary.length===3 && ["horizontal","vertical"].every(axis=>
    ordinary.some(id=>id===base+"-"+axis));
  if(compactAxes)core.splice(0,core.length,...ordinary);
  const centerChoices=items.filter(item=>item.fixed==="center");
  if(centerChoices.length>1)core.push(...centerChoices.map(item=>item.id));
  if(scanLayout) {
    core.splice(0,core.length,base);
    for(const item of items)if(item.id!==base)item.direction=undefined;
  }
  const linkedOrder=model.orderMatrixMembers(layout,base,[
    ...layout.sections.flatMap(section=>section.families.flatMap(family=>family.ids))
      .filter(id=>frames.includes(id) || paired.has(id)),
  ]);
  const linkedRanks=new Map(linkedOrder.map((id,index)=>[id,index]));
  const linkedFamily=new Map(layout.sections.flatMap(section=>section.families)
    .flatMap(group=>group.ids.filter(id=>linkedRanks.has(id)).map(id=>[id,group.ids[0]])));
  const orderLinked=ids=>{
    const ordered=ids.filter(id=>linkedRanks.has(id)).sort((a,b)=>linkedRanks.get(a)-linkedRanks.get(b));
    const groups=new Map();
    for(const id of ordered) {
      const key=linkedFamily.get(id) ?? id;
      if(!groups.has(key))groups.set(key,[]);
      groups.get(key).push(id);
    }
    const queue=[...groups.values()];
    return ids.flatMap(id=>{
      if(!linkedRanks.has(id))return [id];
      return queue.shift() ?? [];
    });
  };
  core.splice(0,core.length,...orderLinked(core));
  if(base==="tabler:outline:info-small") {
    core.length=0;
    for(const item of items) {
      item.direction=item.id===base ? "center" : undefined;
      item.outer=false;
      item.changeKind="";
    }
  }
  const cardOrder=ordinary.length>1 && ordinary.every(id=>/:(?:play-card)/.test(id));
  if(cardOrder) {
    const value=id=>{
      const name=id.split(":").at(-1);
      const rank=name.match(/^play-card-(a|j|q|k|\d+)$/)?.[1];
      return ({a:11,j:12,q:13,k:14}[rank] ?? Number(rank)) || (name==="play-card" ? 0 : name.endsWith("-off") ? 99 : 90);
    };
    items.sort((a,b)=>value(a.id)-value(b.id));
    core.splice(0,core.length,...ordinary.filter(id=>/:play-card(?:-off)?$/.test(id)));
  }
  if(currencyCenter || brandCenter) {
    core.splice(0,core.length,...(currencyCenter ? ordinary.slice(0,5) : []));
    for(const item of items) {
      item.direction=brandCenter && item.id===base ? "center" : undefined;
      item.outer=false;
      item.changeKind="";
    }
  }
  const aiLayout=base==="tabler:outline:ai";
  if(aiLayout) {
    core.splice(0,core.length,...items.filter(item=>item.id===base || item.id==="tabler:outline:settings-ai").map(item=>item.id));
    for(const item of items) {
      item.direction=undefined;
      item.outer=false;
      item.changeKind="";
    }
  }
  const remainingItems=items.filter(item=>!core.includes(item.id));
  const byId=new Map(remainingItems.map(item=>[item.id,item]));
  const outerItems=orderLinked(remainingItems.map(item=>item.id)).map(id=>byId.get(id));
  if(base==="tabler:outline:file")outerItems.sort((a,b)=>groupIndex(fileNeighbors,a.id,"file-")-groupIndex(fileNeighbors,b.id,"file-"));
  if(scanLayout)outerItems.sort((a,b)=>groupIndex(scanNeighbors,a.id)-groupIndex(scanNeighbors,b.id));
  if(core.length && outerItems.length===1) {
    const lone=outerItems[0];
    if(!lone.kind && !lone.direction)core.push(outerItems.pop().id);
  }
  const surrounding=outerItems.filter(item=>item.direction!=="center");
  if((core.length || outerItems.some(item=>item.direction==="center")) &&
     surrounding.length===2 && surrounding.every(item=>!item.direction && !item.outer)) {
    surrounding[0].direction="left";
    surrounding[1].direction="right";
  }
  return {characters,valueSeries,directKind,singleOuterRing:aiLayout || brandCenter || cardOrder || base==="tabler:outline:info-small" || outerItems.some(item=>isComponentColumnCandidate(appearance.ids,item.id,true)),fileLayout:base==="tabler:outline:file",items:outerItems,core:[...new Set(core)],turnRing,angles:Object.fromEntries(ordinary.map(id=>[id,angularPosition(id)])),coreOriginal:aiLayout ? base : compassOnly || allOriginal || turnRing ? undefined : basic,coreOff:off?.id,compassOnly,coreDirections:Object.fromEntries(items.map(item=>[item.id,item.direction])),binary};
}
function selectionAppearances(family) {
  const looks=IconPickerVariants.appearances(family).filter(look=>look.ids.length);
  const related=new Set();
  for(const look of looks) {
    const otherFrames=framesForAppearance(family,look.ids)
      .filter(id=>!isComponentColumnCandidate(look.ids,id));
    if(framesUseTabs(family,otherFrames))for(const id of otherFrames)related.add(id);
  }
  const extraLooks=[];
  if(related.size)for(const section of layout.sections)for(const other of section.families) {
    for(const candidate of IconPickerVariants.appearances(other)) {
      const ids=candidate.ids.filter(id=>related.has(id));
      if(ids.length)extraLooks.push({id:"frame:"+ids[0],ids,basicIcon:null,related:true});
    }
  }
  return [...looks,...extraLooks];
}
function openVariants(family, anchor, event, query=[]) {
  openFamily=family;
  document.body.classList.add("variants-open");
  approachingAppearance=false;
  previousCircle=displayedCircle=undefined;
  openLooks=selectionAppearances(family);
  appearancePlans=openLooks.map(look=>appearanceChoices(family,look));
  const matches=query.length ? family.ids.filter(id=>
    query.every(word=>library.get(id).search.includes(word))) : [];
  searchedIcon=matches.find(id=>library.get(id).name===query.join("-")) ??
    (matches.length===1 ? matches[0] : undefined);
  const match=openLooks.find(look=>look.ids.includes(searchedIcon)) ??
    openLooks[0];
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
const innerIconPadding = 23;
const visualScale = 0.85;
const radialIconSize = 24;
function innerIconOrbit(count) {
  return count < 2 ? 0 : (radialIconSize + 7.5) / (2 * visualScale * Math.sin(Math.PI / count));
}
function innerRingRadius(count) {
  if (count < 2) return count ? 28 : 0;
  return Math.max(37, Math.ceil(innerIconOrbit(count) + innerIconPadding));
}
function groupedChangeGeometry(items,core,fileLayout=false) {
  const inside=items.filter(item=>item.changeKind==="inside" && !item.direction);
  const exterior=items.filter(item=>item.changeKind==="exterior" && !item.direction);
  if(!inside.length || !exterior.length || items.some(item=>item.direction==="center"))return;
  const outer=inside.length>exterior.length ? inside : exterior;
  const middle=outer===inside ? exterior : inside;
  const ungrouped=items.filter(item=>!inside.includes(item) && !exterior.includes(item));
  const third=[...outer,...ungrouped];
  let rings=[middle,third];
  if(fileLayout && third.length>2) {
    third.sort((a,b)=>groupIndex(fileNeighbors,a.id,"file-")-groupIndex(fileNeighbors,b.id,"file-"));
    const halfway=Math.ceil(third.length/2);
    const boundaries=third.flatMap((item,index)=>index>0 &&
      groupIndex(fileNeighbors,item.id,"file-")!==groupIndex(fileNeighbors,third[index-1].id,"file-") ? [index] : []);
    const split=boundaries.reduce((best,index)=>Math.abs(index-halfway)<Math.abs(best-halfway)?index:best,
      boundaries[0] ?? halfway);
    rings=[middle,third.slice(0,split),third.slice(split)];
  }
  const coreRadius=innerRingRadius(core.length);
  const innerBoundary=coreRadius || 28;
  const points=[];
  let previousOrbit=core.length>1 ? Math.max(coreRadius/2,innerIconOrbit(core.length)) : 0;
  let radius=innerBoundary;
  for(const group of rings.filter(group=>group.length)) {
    const orbit=Math.max(previousOrbit+36,innerIconOrbit(group.length));
    const slots=Array.from({length:group.length},(_,index)=>({angle:-90+index*360/group.length}));
    const directionAngles={up:-90,"up-right":-45,right:0,"down-right":45,down:90,
      "down-left":135,left:180,"up-left":225};
    for(const item of group.filter(item=>item.direction in directionAngles)) {
      const distance=slot=>Math.abs((slot.angle-directionAngles[item.direction]+540)%360-180);
      slots.filter(slot=>!slot.item).reduce((best,slot)=>distance(slot)<distance(best)?slot:best).item=item;
    }
    const remaining=group.filter(item=>!(item.direction in directionAngles));
    for(const slot of slots) {
      const angle=slot.angle*Math.PI/180;
      points.push({...slot.item ?? remaining.shift(),ringInner:radius,
        x:orbit*Math.cos(angle),y:orbit*Math.sin(angle)});
    }
    previousOrbit=orbit;
    radius=orbit+20;
  }
  return {coreRadius,innerBoundary,points,radius};
}
function ringGeometry(items,core,available,fileLayout=false,singleOuterRing=false) {
  if(items.length && items.every(item=>item.angle!==undefined)) {
    const coreRadius=innerRingRadius(core.length), innerBoundary=coreRadius || 25;
    const orbit=Math.max(innerBoundary+23,innerIconOrbit(16));
    return {coreRadius,innerBoundary,radius:orbit+23,points:items.map(item=>({
      ...item,ringInner:core.length?innerBoundary:0,
      x:orbit*Math.cos(item.angle*Math.PI/180),y:orbit*Math.sin(item.angle*Math.PI/180),
    }))};
  }
  const grouped=groupedChangeGeometry(items,core,fileLayout);
  if(grouped)return grouped;
  let coreRadius=innerRingRadius(core.length);
  const outside=items.filter(item=>item.direction!=="center");
  const positions={up:0,"up-right":1,right:2,"down-right":3,down:4,"down-left":5,left:6,"up-left":7};
  const slots=[...new Set(outside.map(item=>positions[item.direction]).filter(Number.isInteger))].sort((a,b)=>a-b);
  const angularGap=slots.length>1 ? Math.min(...slots.map((slot,index)=>
    (slots[index+1] ?? slots[0]+8)-slot)) : 4;
  const neededBoundary=Math.ceil(20/Math.sin(angularGap*Math.PI/8))-23;
  const minimumBoundary=Math.max(outside.length<items.length && outside.length>=55 ? 66 : 28,neededBoundary);
  if(coreRadius && coreRadius<neededBoundary)coreRadius=neededBoundary;
  if(outside.length>1 && outside.every(item=>!item.direction && !item.outer)) {
    const required=Math.max(coreRadius || minimumBoundary,Math.ceil(20/Math.sin(Math.PI/outside.length))-23);
    if((2*(required+46)+8)*visualScale<=available)coreRadius=required;
  }
  if(singleOuterRing || outside.length>20 && outside.length<55 && outside.every(item=>!item.outer)) {
    const orbit=Math.max((coreRadius || minimumBoundary)+23,innerIconOrbit(outside.length));
    if(singleOuterRing || (2*(orbit+23)+8)*visualScale<=available) {
      const slots=Array.from({length:outside.length},(_,index)=>({angle:-90+360*index/outside.length}));
      const cardinal={"up":-90,"up-right":-45,"right":0,"down-right":45,"down":90,
        "down-left":135,"left":180,"up-left":225};
      for(const item of outside.filter(item=>item.direction)) {
        const distance=slot=>Math.abs((slot.angle-cardinal[item.direction]+540)%360-180);
        slots.filter(slot=>!slot.item).reduce((best,slot)=>distance(slot)<distance(best)?slot:best).item=item;
      }
      const remaining=outside.filter(item=>!item.direction);
      const points=slots.map(({angle,item})=>({...item ?? remaining.shift(),
        x:orbit*Math.cos(angle*Math.PI/180),y:orbit*Math.sin(angle*Math.PI/180)}));
      points.push(...items.filter(item=>item.direction==="center").map(item=>({...item,x:0,y:0})));
      const innerBoundary=orbit-23;
      return {coreRadius:core.length?innerBoundary:0,innerBoundary,points,radius:orbit+23};
    }
  }
  const innerBoundary=coreRadius || minimumBoundary;
  const points=IconPickerVariants.radialPositions(items,innerBoundary);
  const radius=Math.max(coreRadius,30,...points.map(point=>Math.hypot(point.x,point.y)+23));
  return {coreRadius,innerBoundary,points,radius};
}
function characterGeometry(characters, kind, base) {
  const tokens=characters.filter(item=>item.kind===kind)
    .sort((a,b)=>kind==="number" ? Number(a.value)-Number(b.value) : String(a.value).localeCompare(String(b.value),"en"));
  const orbit=Math.max(52,innerIconOrbit(tokens.length),base ? base.radius+23 : 0);
  const loneCenter=base?.points.length===1 && Math.hypot(base.points[0].x,base.points[0].y)<1;
  const innerBoundary=loneCenter ? Math.max(base.innerBoundary,Math.min(orbit-23,orbit*0.56)) : base?.innerBoundary ?? 0;
  const ringInner=loneCenter ? innerBoundary : base?.radius ?? 0;
  const points=tokens.map((item,index)=>{
    const angle=(index/tokens.length-0.25)*2*Math.PI;
    return {...item,kind:undefined,character:item.value,ringInner,x:Math.cos(angle)*orbit,y:Math.sin(angle)*orbit};
  });
  return {coreRadius:base?.coreRadius ?? 0,innerBoundary,
    points:[...(base?.points ?? []),...points],radius:orbit+23};
}
function arrangeTwoChoicesHorizontally(points) {
  const rings=new Map();
  for(const point of points) {
    const radius=Math.hypot(point.x,point.y);
    if(radius<1)continue;
    const key=Math.round(radius);
    if(!rings.has(key))rings.set(key,[]);
    rings.get(key).push({point,radius});
  }
  for(const ring of rings.values()) {
    if(ring.length!==2)continue;
    ring.sort((a,b)=>Math.abs(a.point.x-b.point.x)>1
      ? a.point.x-b.point.x : a.point.y-b.point.y);
    for(const [index,{point,radius}] of ring.entries()) {
      point.x=index===0 ? -radius : radius;
      point.y=0;
    }
  }
}
function appendRadialChoice(container,button) {
  const source=button.querySelector("svg");
  const glyph=source.cloneNode(true);
  glyph.classList.add("radial-glyph");
  source.style.opacity="0";
  container.append(button,glyph);
}
function fadeRadialSeparator(separator, count) {
  if (count <= 4) return;
  const strength=Math.min(1,(count-4)/12);
  separator.style.background="linear-gradient(to right, color-mix(in srgb, var(--radial-line) "+
    (1-strength)*100+"%, transparent), var(--radial-line) "+(25+65*strength)+"%)";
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
    const representative=look.basicIcon ?? IconPickerVariants.catalogRepresentative(layout,{
      ...family,appearances:undefined,ids:look.ids,basicIcon:look.basicIcon,representativeKind:undefined,
    });
    const tab=representative ? iconButton(representative,()=>{}) : element("button","○");
    tab.setAttribute("aria-label",representative ? pickerText("switchAppearance")+" — "+library.get(representative).name : pickerText("emptyAppearance"));
    if(look.ids.length>1) {
      const count=element("span",String(look.ids.length));
      count.className="appearance-count";
      count.setAttribute("aria-hidden","true");
      tab.append(count);
    }
    tab.setAttribute("aria-pressed",String(look===appearance));
    tab.onclick=event=>{
      activeAppearance=look.id;
      activeCharacterKind=undefined;
      if(look.ids.length===1) {
        choose(look.ids[0]);
        closeVariants();
        return;
      }
      previousCircle=event.detail>0 ? displayedCircle : undefined;
      approachingAppearance=Boolean(previousCircle);
      renderVariants();
      if(!displayedCircle || displayedCircle.radius>=previousCircle?.radius) {
        approachingAppearance=false;
        previousCircle=undefined;
        panel.classList.remove("approaching-appearance");
      }
      if(!event.detail)$("variants").querySelector(".appearance-tabs [aria-pressed='true']")?.focus({preventScroll:true});
    };
    tabs.append(tab);
  }
  cancelRadialClose();
  const {characters,directKind,items,core,turnRing,angles,fileLayout,singleOuterRing,coreOriginal,coreOff,compassOnly,coreDirections,binary}=appearancePlans[looks.indexOf(appearance)];
  const characterKind=activeCharacterKind ?? directKind;
  if(looks.length>1)heading.append(tabs);
  const hasHeading=heading.childElementCount>0;
  heading.hidden=!hasHeading;
  const available=Math.max(1,Math.min(innerWidth-32,innerHeight-(looks.length>1?68:32)-20));
  const baseGeometry=ringGeometry(directKind ? items.filter(item=>!item.kind) : items,core,available,fileLayout,singleOuterRing);
  const characterBase=directKind && !core.length && !items.some(item=>!item.kind) ? undefined : baseGeometry;
  const expansions=new Map([...new Set([directKind,...items.map(item=>item.kind)].filter(Boolean))]
    .map(kind=>[kind,characterGeometry(characters,kind,characterBase)]));
  const {coreRadius,innerBoundary,points,radius}=expansions.get(characterKind) ?? baseGeometry;
  const largestRadius=Math.max(...[baseGeometry,...expansions.values()].map(geometry=>geometry.radius));
  const scale=Math.min(visualScale,available/(largestRadius*2+8));
  const reservedRadius=largestRadius*scale;
  arrangeTwoChoicesHorizontally(points);
  const frame=element("div");
  frame.className="variant-frame";
  const tabHalfWidth=21;
  const tabOrbitOffset=22;
  // Leave at least one tab-sized gap so the ends of the arc never overlap.
  const minimumTabOrbit=hasHeading ? tabHalfWidth/Math.sin(Math.PI/(looks.length+1)) : 0;
  const minimumPaintedRadius=Math.min(Math.max(0,available/2-4),
    Math.max(0,minimumTabOrbit-tabOrbitOffset,hasHeading && looks.length>=8 ? 52 : 0));
  const size=Math.max((radius*2+8)*scale,2*(minimumPaintedRadius+4));
  const stage=element("div");
  stage.className="radial-stage";
  stage.style.width=size+"px";stage.style.height=size+"px";
  const hasCenter=points.some(point=>Math.hypot(point.x,point.y)<1);
  const fillCenter=!hasCenter && !core.length;
  const singleton=hasCenter && points.length===1;
  const orbits=[...new Set(points.map(point=>Math.round(Math.hypot(point.x,point.y))).filter(r=>r>1))]
    .sort((a,b)=>a-b);
  const coreOrbit=core.length>1 ? Math.max(coreRadius/2,innerIconOrbit(core.length)) : 0;
  const ringEdges=orbits.map((orbit,index)=>({
    inner:index ? (orbits[index-1]+orbit)/2 : fillCenter ? 0 : Math.max(20,(coreOrbit+orbit)/2),
    outer:index+1<orbits.length ? (orbit+orbits[index+1])/2 : orbit+20,
  }));
  for(let index=ringEdges.length-1;index>0;index--) {
    const edge=ringEdges[index];
    const orbit=orbits[index];
    const reflected=2*orbit-edge.outer;
    // Keep enough space on each side for the neighboring glyphs.
    const padding=Math.min(16,(orbit-orbits[index-1])/2);
    edge.inner=Math.min(orbit-padding,Math.max(orbits[index-1]+padding,reflected));
    ringEdges[index-1].outer=edge.inner;
  }
  if(ringEdges.length && !fillCenter) {
    const first=ringEdges[0];
    const orbit=orbits[0];
    const clearance=Math.min(first.inner,coreOrbit+16);
    first.inner=Math.max(clearance,2*orbit-first.outer);
  }
  for(const point of points) {
    const button=point.kind ? characterHub(point.kind,characters) : iconButton(point.id,()=>choose(point.id));
    if(characterKind && point.kind===characterKind) {
      button.setAttribute("aria-label",pickerText(characterKind==="number" ? "closeNumbers" : "closeLetters"));
      button.setAttribute("aria-expanded","true");
      button.classList.add("character-hub-open");
      button.removeAttribute("aria-haspopup");
      delete button.dataset.iconId;
      delete button.dataset.searchMatch;
      button.querySelector(".character-hub-indicator").textContent="▴";
      button.onclick=()=>{activeCharacterKind=undefined;renderVariants();};
    }
    if(point.character!==undefined) {
      button.classList.add("character-ring-key");
      button.setAttribute("aria-label",String(point.character).toUpperCase()+" — "+library.get(point.id).name);
      if(point.id===searchedIcon)button.classList.add("character-search-match");
    }
    button.classList.add("radial-item");
    const distance=Math.hypot(point.x,point.y);
    if(distance<1) {
      button.classList.add("radial-center");
      const centerRadius=singleton ? Math.max(27*scale,minimumPaintedRadius) : (ringEdges[0]?.inner ?? innerBoundary)*scale;
      button.style.left=size/2-centerRadius+"px";button.style.top=size/2-centerRadius+"px";
      button.style.width=2*centerRadius+"px";button.style.height=2*centerRadius+"px";
    } else {
      const peers=points.filter(other=>Math.abs(Math.hypot(other.x,other.y)-distance)<1)
        .map(other=>({point:other,angle:(Math.atan2(other.y,other.x)*180/Math.PI+360)%360})).sort((a,b)=>a.angle-b.angle);
      const index=peers.findIndex(entry=>entry.point===point), angle=peers[index].angle;
      const previous=peers[(index+peers.length-1)%peers.length].angle;
      const next=peers[(index+1)%peers.length].angle;
      const before=peers.length===1?180:((angle-previous+360)%360)/2;
      const after=peers.length===1?180:((next-angle+360)%360)/2;
      const ringIndex=orbits.indexOf(Math.round(distance));
      const {inner,outer}=ringEdges[ringIndex];
      const polygon=[];
      if(peers.length>1){
        const separator=element("div");
        separator.className="radial-separator";
        if(inner===0)fadeRadialSeparator(separator,peers.length);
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
      const gap=Math.min(before,after)*Math.PI/180;
      const clearance=peers.length>1 && gap>0
        ? Math.min(distance,radialIconSize/(2*scale*Math.sin(Math.min(gap,Math.PI/2)))) : 0;
      const midpoint=ringIndex===orbits.length-1 ? distance : Math.max(clearance,(inner+outer)/2);
      const x=size/2+point.x/distance*midpoint*scale;
      const y=size/2+point.y/distance*midpoint*scale;
      icon.style.position="absolute";icon.style.left=x-radialIconSize/2+"px";icon.style.top=y-radialIconSize/2+"px";
      if(point.kind) {
        const indicator=button.querySelector(".character-hub-indicator");
        indicator.style.left=x+7+"px";
        indicator.style.top=y+5+"px";
      }
    }
    if(distance<1)stage.append(button);
    else appendRadialChoice(stage,button);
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
  stage.onpointermove=showPointerDot;
  tabs.onpointerenter=cancelRadialClose;
  tabs.onpointerleave=scheduleRadialClose;
  const diskRadius=core.length && !points.length ? Math.max(coreRadius*scale,minimumPaintedRadius) : (ringEdges[0]?.inner ?? coreRadius)*scale;
  let paintedRadius=size/2;
  {
    const circleRadius=points.length ? Math.max(coreRadius,0,...points.map(point=>Math.hypot(point.x,point.y)<1?27:Math.hypot(point.x,point.y)+20))*scale : diskRadius || size/2;
    paintedRadius=Math.max(circleRadius,minimumPaintedRadius);
    stage.style.clipPath="circle("+paintedRadius+"px)";
    stage.style.pointerEvents="auto";
  }
  const boundaries=new Set(ringEdges.map(edge=>edge.outer));
  if(ringEdges[0]?.inner)boundaries.add(ringEdges[0].inner);
  if(!orbits.length && core.length)boundaries.add(diskRadius/scale);
  for(const boundary of boundaries) {
    const line=element("div");line.className="radial-boundary";
    const diameter=boundary*2*scale;
    line.style.boxSizing="border-box";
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
  if(core.length) {
    const disk=element("div");
    disk.className="variant-inner-disk";
    disk.style.width=diskRadius*2+"px";
    disk.style.height=diskRadius*2+"px";
    const step=360/core.length;
    const original=coreOriginal!==coreOff && core.includes(coreOriginal) ? coreOriginal : undefined;
    const off=core.includes(coreOff) ? coreOff : undefined;
    const start=original || core.length===2 ? 180 : off ? 315 : 270;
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
    const cardinal={right:0,"down-right":45,down:90,"down-left":135,left:180,"up-left":225,up:270,"up-right":315};
    const ranked=(turnRing ? core.map(id=>({id,angle:angles[id]})) :
      compassOnly || binary ? core.map(id=>({id,angle:cardinal[coreDirections[id]]})) : slots)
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
        fadeRadialSeparator(separator,ranked.length);
        disk.append(separator);
      }
      const radians=piece.angle*Math.PI/180;
      const reach=ranked.length===1 ? 0 :
        Math.max(.5,Math.min(innerIconOrbit(ranked.length)*scale/diskRadius,coreRadius*scale/diskRadius));
      const icon=button.querySelector("svg");
      icon.style.left=(50+50*reach*Math.cos(radians))+"%";
      icon.style.top=(50+50*reach*Math.sin(radians))+"%";
      appendRadialChoice(disk,button);
    }
    stage.append(disk);
  }
  frame.append(content);
  panel.replaceChildren(heading,frame);
  panel.classList.toggle("approaching-appearance",approachingAppearance);
  panel.hidden=false;
  let frameSize=size;
  if(looks.length>1) {
    const largest=Math.max(...appearancePlans.map(plan=>{
      if(plan.directKind)return Math.min(308,available);
      const {radius}=ringGeometry(plan.items,plan.core,available,plan.fileLayout,plan.singleOuterRing);
      return Math.min(available,(radius*2+8)*visualScale);
    }));
    frameSize=largest;
    frame.style.width=frameSize+"px";
    frame.style.height=(frameSize+20)+"px";
  }
  if(looks.length>1) {
    const offset=Math.max(0,(frameSize-size)/2);
    content.style.marginTop=offset+"px";
    heading.classList.add("variant-heading-docked");
  }
  const width=Math.max(parseFloat(stage.style.width)+16,frameSize+16,Math.min(looks.length>1?240:190,innerWidth-16));
  panel.style.width=width+"px";
  stage.style.marginInline="auto";
  tabs.scrollLeft=tabScroll;
  // Reserve the expanded footprint so toggling a character ring keeps the same center.
  const anchorRadius=Math.max(minimumPaintedRadius,reservedRadius);
  const centerX=Math.max(anchorRadius,Math.min(menuAnchor.x,innerWidth-anchorRadius));
  const centerY=Math.max(anchorRadius,Math.min(menuAnchor.y,innerHeight-anchorRadius));
  const stageRect=stage.getBoundingClientRect();
  const panelRect=panel.getBoundingClientRect();
  const headingRect=heading.getBoundingClientRect();
  const centerOffsetX=stageRect.width ? stageRect.left+stageRect.width/2-panelRect.left : width/2;
  const centerOffset=stageRect.height ? stageRect.top+stageRect.height/2-panelRect.top :
    (hasHeading?56:8)+(looks.length>1?Math.max(frameSize,size):size)/2;
  const headingCenterY=stageRect.height ? stageRect.top+stageRect.height/2-headingRect.top : centerOffset-8;
  const headingCenterX=stageRect.width ? stageRect.left+stageRect.width/2-headingRect.left : undefined;
  if(hasHeading) {
    const buttons=[...tabs.children];
    const orbit=paintedRadius+tabOrbitOffset;
    const angleStep=Math.min(2*Math.PI/(buttons.length+1),2*Math.asin(Math.min(1,tabHalfWidth/orbit)));
    const positions=direction=>buttons.map((_,index)=>{
      const angle=direction+(index-(buttons.length-1)/2)*angleStep;
      return {x:Math.cos(angle)*orbit,y:Math.sin(angle)*orbit};
    });
    let best, movement=Infinity;
    // Prefer the top and rotate the arc without shifting the circle.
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
      if(shift<movement){best=points;movement=shift;}
      if(shift===0)break;
    }
    const placement=best ?? positions(-Math.PI/2);
    const outside=paintedRadius+38, inside=paintedRadius+5;
    const diameter=outside*2;
    buttons.forEach((button,index)=>{
      const position=placement[index];
      const angle=Math.atan2(position.y,position.x);
      const half=angleStep*0.48;
      const points=[];
      const edge=(radius,theta)=>(outside+Math.cos(theta)*radius)+"px "+(outside+Math.sin(theta)*radius)+"px";
      for(let step=0;step<=12;step++)points.push(edge(outside,angle-half+2*half*step/12));
      for(let step=12;step>=0;step--)points.push(edge(inside,angle-half+2*half*step/12));
      button.style.left=headingCenterX===undefined ? "50%" : headingCenterX+"px";
      button.style.top=headingCenterY+"px";
      button.style.width=diameter+"px";
      button.style.height=diameter+"px";
      button.style.clipPath="polygon("+points.join(",")+")";
      const icon=button.querySelector("svg");
      if(icon) {
        icon.style.left=(outside+position.x)+"px";
        icon.style.top=(outside+position.y)+"px";
        const count=button.querySelector(".appearance-count");
        if(!count)return;
        count.style.left=headingCenterX===undefined
          ? "calc(50% + "+(position.x+11)+"px)" : (headingCenterX+position.x+11)+"px";
        count.style.top=(headingCenterY+position.y+10)+"px";
        heading.append(count);
      }
    });
  }
  displayedCircle={x:centerX,y:centerY,radius:paintedRadius,hoverRadius:paintedRadius+(hasHeading?40:0)};
  panel.style.left=(centerX-centerOffsetX)+"px";
  panel.style.top=(centerY-centerOffset)+"px";
  // Keep the name outside the controls, even when the circle touches the bottom.
  const footprint = displayedCircle.hoverRadius;
  const below = centerY + footprint + 2;
  const above = centerY - footprint - 22;
  const nameTop = below + 20 <= innerHeight ? below : Math.max(0, above);
  const nameLeft = Math.max(4, Math.min(centerX - width / 2, innerWidth - width - 4));
  Object.assign(nameRow.style, {
    position: "fixed",
    left: nameLeft + "px",
    top: nameTop + "px",
    width: Math.min(width, innerWidth - 8) + "px",
  });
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
let historyResetDialog, historyBeforeReset;
function openHistoryReset() {
  if (!historyResetDialog) {
    historyResetDialog = element("dialog");
    historyResetDialog.id = "history-reset-dialog";
    historyResetDialog.setAttribute("aria-labelledby","history-reset-prompt");
    document.body.append(historyResetDialog);
    historyResetDialog.addEventListener("close",()=>{
      const confirmed = historyResetDialog.returnValue === "clear";
      historyResetDialog.returnValue = "";
      if (!confirmed) return;
      historyBeforeReset = history;
      history = [];
      draw();
      $("search").focus();
      $("status").textContent = pickerText("historyCleared");
      host.postMessage({type:"clear-history"});
    });
  }
  const title = element("h1", pickerText("clearHistoryConfirm"));
  title.id = "history-reset-prompt";
  const form = element("form");
  form.method = "dialog";
  const cancel = element("button", pickerText("cancel"));
  cancel.value = "cancel";
  cancel.autofocus = true;
  const clear = element("button", pickerText("clearHistory"));
  clear.value = "clear";
  form.append(cancel, clear);
  historyResetDialog.returnValue = "";
  historyResetDialog.replaceChildren(title, form);
  historyResetDialog.showModal();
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
    const historyHeader = element("div");
    historyHeader.className = "history-header";
    const reset = element("button",pickerText("clearHistory"));
    reset.id = "reset-history";
    reset.type = "button";
    reset.setAttribute("aria-haspopup","dialog");
    reset.onclick = openHistoryReset;
    historyHeader.append(element("h2",pickerText("history")),reset);
    recent.append(historyHeader);
    const grid = element("div");
    grid.className = "icons";
    for (const {id,colorId,colorValue} of history) {
      const color=hostColorPicker ? {id:colorId,value:colorValue,label:colorId}
        : palette.find(item=>item.id===colorId);
      const button=iconButton(id,()=>{
        selectedColor=color?.id;
        selectedColorValue=color?.value;
        updatePalette();
        choose(id);
      });
      if (color?.value) {
        button.style.color=color.value;
        button.setAttribute("aria-label",button.dataset.iconName+" · "+color.label);
      }
      grid.append(button);
    }
    recent.append(grid);
    $("catalog").append(recent);
  }
  const categoryNodes = new Map();
  const outlineEntries=[];
  outlineCategory ??= categories[0];
  for (const section of sections) {
    const englishName = window.IconPickerSectionLabels?.sectionEnglish(section, generatedCatalog);
    const translatedName = catalogLocale === "en" ? englishName : undefined;
    const sectionName = translatedName ?? section.name;
    const names = [section.name.toLowerCase(), englishName?.toLowerCase()];
    const families = section.families.filter(family =>
      !query.length || query.every(word => names.some(name => name?.includes(word)) ||
        family.label?.toLowerCase().includes(word) ||
        family.ids.some(id => library.get(id).search.includes(word))));
    if (!families.length) continue;
    const category = section.id === "unclassified" ? "無分類" : section.category || "未分類";
    const firstInCategory=!categoryNodes.has(category);
    if (firstInCategory) {
      const details = element("details");
      details.open = category===outlineCategory;
      const translatedCategory = catalogLocale === "en" ? window.IconPickerSectionLabels?.categoryEnglish(category) : undefined;
      const summary=element("summary",translatedCategory ?? category);
      if (translatedCategory) summary.lang = "en";
      else if (catalogLocale === "en" && /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u.test(category)) summary.lang = "ja";
      decorateCatalogLabel(summary, window.IconPickerSectionIcons?.forCategory(category, library, layout));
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
    block.classList.toggle("category-start",firstInCategory && categoryNodes.size>1);
    const jump = element("button", sectionName);
    const labelLang = translatedName ? "en" :
      catalogLocale === "en" && /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u.test(section.name) ? "ja" : "";
    if (labelLang) jump.lang = labelLang;
    const symbol = window.IconPickerSectionIcons?.forSection(section, library);
    decorateCatalogLabel(jump, symbol);
    outlineEntries.push({block,button:jump,category});
    categoryNodes.get(category).append(jump);
    const grid = element("div");
    grid.className = "icons";
    const heading = element("h2", sectionName);
    if (labelLang) heading.lang = labelLang;
    decorateCatalogLabel(heading, symbol);
    block.append(heading, grid);
    $("catalog").append(block);
    let cursor = 0;
    const sentinel = element("div");
    const append = () => {
      for (const family of families.slice(cursor, cursor + 50)) {
        const tile = element("div");
        tile.className = "tile";
        const representative=IconPickerVariants.catalogRepresentative(layout,family);
        const candidateCount=new Set([...family.ids,...pairedCandidates(family.ids),...IconPickerVariants.appearances(family).flatMap(look=>framesForAppearance(family,look.ids))]).size;
        const button=iconButton(representative,event=>candidateCount>1 ? openVariants(family,button,event,query) : choose(family.ids[0]));
        if(family.label)button.dataset.iconName=family.label;
        tile.append(button);
        if (candidateCount > 1) {
          const count = element("span", String(candidateCount));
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
  $("status").textContent = $("catalog").childElementCount ? "" : pickerText("noResults");
}
window.addEventListener("message", event => {
  const message = event.data;
  if (message?.type==="history-cleared") {
    historyBeforeReset = undefined;
    return;
  }
  if (message?.type==="clear-history-failed") {
    if (historyBeforeReset) {
      history = historyBeforeReset;
      historyBeforeReset = undefined;
      draw();
    }
    $("status").textContent = pickerText("clearHistoryFailed");
    return;
  }
  if (message?.type==="color-picker-result") {
    if (!hostColorPicker || pendingColorRequest===undefined || message.requestId!==pendingColorRequest) return;
    pendingColorRequest=undefined;
    if (message.color===null) setColor();
    else if (message.color && typeof message.color.id==="string" && message.color.id) {
      setColor(message.color.id,message.color.value);
    }
    const trigger=$("icon-color").querySelector(".icon-color-trigger");
    trigger.setAttribute("aria-expanded","false");
    trigger.focus();
    return;
  }
  if (message?.type !== "load") return;
  catalogLocale = message.locale === "en" ? "en" : "ja";
  localizePicker();
  try {
    const existing = message.layout ?? model.initial(library.icons, library.groups);
    const { complete } = model.validatePickerLayout(existing, library);
    IconPickerVariants.validate(existing);
    layout = complete ? model.prepareLayout(existing, library.icons, library.groups, IconPickerClassification) : existing;
    generatedCatalog = message.layout == null;
    pickerMatrix=model.matrix(layout);
    framedLinks ??= indexFramedIcons();
    catalogIds=new Set(layout.sections.flatMap(section=>section.families.flatMap(family=>family.ids)));
    selected = message.selected && library.get(message.selected) ? message.selected : undefined;
    pendingColorRequest=undefined;
    $("icon-color").onfocusout=null;
    $("icon-color").onkeydown=null;
    hostColorPicker=typeof message.colorPicker==="boolean" && message.colorPicker;
    palette=message.colorPicker===undefined && Array.isArray(message.palette) ? message.palette.filter(color=>color &&
      typeof color.id==="string" && typeof color.label==="string" &&
      typeof color.value==="string" && /^#[0-9a-f]{6}$/i.test(color.value)) : [];
    selectedColor=(hostColorPicker && typeof message.selectedColor==="string") ||
      palette.some(color=>color.id===message.selectedColor) ? message.selectedColor : undefined;
    selectedColorValue=selectedColor && validColorValue(message.selectedColorValue) ? message.selectedColorValue : undefined;
    updatePalette();
    updateSelectionPreview();
    historyBeforeReset = undefined;
    const recent=new Map();
    for(const value of message.history ?? []) {
      const item=typeof value==="string" ? {id:value} : value;
      if(!item || !library.get(item.id))continue;
      const colorId=typeof item.colorId==="string" ? item.colorId : undefined;
      const colorValue=colorId && validColorValue(item.colorValue) ? item.colorValue : undefined;
      const key=JSON.stringify([item.id,colorId]);
      if(!recent.has(key))recent.set(key,{id:item.id,colorId,colorValue});
      if(recent.size===16)break;
    }
    history=[...recent.values()];
    draw();
  } catch (error) {
    $("status").textContent = pickerText("loadFailed");
    console.error(error);
  }
});
$("search").oninput = () => { if (layout) draw(); };
$("cancel").onclick = () => host.postMessage({type:"cancel"});
$("confirm-selection").onclick = confirmSelection;
document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    if (historyResetDialog?.open || pendingColorRequest!==undefined) return;
    if (activeCharacterKind && !$("variants").hidden) {activeCharacterKind=undefined;renderVariants();}
    else if (!$("variants").hidden) closeVariants();
    else host.postMessage({type:"cancel"});
  }
});
localizePicker();
host.postMessage({type:"ready"});
