/* Selection metadata is explicit. Names are used only for editable suggestions. */
(function (root) {
  const clone = value => JSON.parse(JSON.stringify(value));
  const directions = {
    up: -90, "up-right": -45, right: 0, "down-right": 45,
    down: 90, "down-left": 135, left: 180, "up-left": 225,
  };
  function appearances(family) {
    return family.appearances?.length ? family.appearances :
      [{id:"default", name:"標準", ids:[...family.ids]}];
  }
  function symbol(id, details = {}) {
    if (details.symbolKind && details.symbolKind !== "none")
      return {kind:details.symbolKind, value:details.symbolValue ?? ""};
    if (details.symbolKind === "none") return undefined;
    const name = id.split(":").at(-1);
    const letter = name.match(/(?:^|-)letter-([a-z])(?:-small)?$/);
    const number = name.match(/(?:^|-)number-(\d+)(?:-small)?$/);
    if (letter) return {kind:"letter", value:letter[1].toUpperCase()};
    if (number) return {kind:"number", value:number[1]};
    return undefined;
  }
  function suggestDirection(id) {
    const name=id.split(":").at(-1);
    const matches=[...name.matchAll(/(?:^|-)(up-left|up-right|down-left|down-right|top-left|top-right|bottom-left|bottom-right|up|down|left|right|top|bottom|center)(?=-|$)/g)]
      .map(match=>match[1].replace("top","up").replace("bottom","down"));
    const unique=[...new Set(matches)];
    return unique.length===1?unique[0]:"";
  }
  const sideDirections={"top-side":"up","bottom-side":"down","left-side":"left","right-side":"right"};
  function assignedSide(layout,id) {
    const rowId=layout.matrix?.rowByIcon?.[id];
    const label=layout.matrix?.rows?.find(row=>row.id===rowId)?.label?.trim().toLowerCase();
    return sideDirections[label] ?? sideDirections[rowId];
  }
  const changeKinds={inside:"内側の変化",exterior:"外側の変化",shape:"別の形",none:"分類しない"};
  function changeKind(layout,id,rowId=layout.matrix?.rowByIcon?.[id]) {
    const explicit=layout.iconDetails?.[id]?.changeKind;
    if(explicit)return explicit==="outside" ? "shape" : explicit;
    const label=layout.matrix?.rows?.find(row=>row.id===rowId)?.label?.trim().toLowerCase();
    if (/^(?:alt|alternative)(?:-|$)/.test(label || rowId || ""))return "shape";
    return "";
  }
  const boundsCache=new Map();
  function svgBounds(node) {
    const key=JSON.stringify(node);
    if(boundsCache.has(key))return boundsCache.get(key);
    const ns="http://www.w3.org/2000/svg";
    const svg=document.createElementNS(ns,"svg");
    const part=document.createElementNS(ns,node[0]);
    if(typeof part.getBBox!=="function")return undefined;
    for(const [name,value] of Object.entries(node[1]))part.setAttribute(name,value);
    svg.style.cssText="position:fixed;left:-200px;top:0;visibility:hidden;pointer-events:none";
    svg.append(part);
    document.body.append(svg);
    try {
      const {x,y,width,height}=part.getBBox();
      const bounds={x,y,right:x+width,bottom:y+height,width,height};
      boundsCache.set(key,bounds);
      return bounds;
    } finally {svg.remove();}
  }
  function inferChangeKind(base,variant,measure=svgBounds) {
    if(!base?.nodes.length || !variant?.nodes.length || base.id===variant.id)return "";
    const keys=new Set(base.nodes.map(node=>JSON.stringify(node)));
    const added=variant.nodes.filter(node=>!keys.has(JSON.stringify(node)));
    if(!added.length)return "";
    const baseBounds=base.nodes.map(measure);
    const addedBounds=added.map(measure);
    if([...baseBounds,...addedBounds].some(box=>!box))return "";
    const area=box=>box.width*box.height;
    const body=baseBounds.reduce((largest,box)=>area(box)>area(largest)?box:largest);

    const near=(a,b)=>["x","y","right","bottom"].every(edge=>Math.abs(a[edge]-b[edge])<=0.5);
    const bodyIndex=addedBounds.findIndex(box=>near(box,body));
    const sharedBody=variant.nodes.some(node=>JSON.stringify(node)===JSON.stringify(base.nodes[baseBounds.indexOf(body)]));
    const marks=addedBounds.filter((_,index)=>index!==bodyIndex);
    if(body.width>=8 && body.height>=8 && (sharedBody || bodyIndex>=0) && marks.length && marks.every(box=>
      box.x>=body.x+0.5 && box.right<=body.right-0.5 && box.y>=body.y+0.5 && box.bottom<=body.bottom-0.5))return "inside";
    const lowerBadge=addedBounds.some(box=>box.x>=12 && box.y>=12 && box.width<=9 && box.height<=9 &&
      (box.right>=20 && box.bottom>=18 || box.right>=18 && box.bottom>=20));
    const retainedUpperBody=variant.nodes.some((node)=>{
      const box=measure(node);
      return box && box.x<=10 && box.y<=12 && (box.width>=6 || box.height>=6) &&
        baseBounds.some(original=>Math.abs(box.x-original.x)<=2 && Math.abs(box.y-original.y)<=2 &&
          (Math.min(box.width,original.width)>=6 || Math.min(box.height,original.height)>=6));
    });
    if(lowerBadge && retainedUpperBody && variant.name?.startsWith(base.name+"-"))return "exterior";
    if(body.width<8 || body.height<8)return "";
    // A small badge can replace a section of the outline on any side.
    const protrudes=box=>box.x<body.x-0.25 || box.right>body.right+0.25 ||
      box.y<body.y-0.25 || box.bottom>body.bottom+0.25;
    const reachesCorner=box=>box.x>=body.x+body.width*0.6 && box.y>=body.y+body.height*0.6 &&
      box.right>=body.right-2 && box.bottom>=body.bottom-2;
    const badges=addedBounds.filter(box=>box.width<=9 && box.height<=9 && (protrudes(box) || reachesCorner(box)));
    const overlap=addedBounds.some(box=>box.width>=body.width*0.6 && box.height>=body.height*0.55 &&
      box.x<body.right && box.right>body.x && box.y<body.bottom && box.bottom>body.y);
    if(badges.length && (sharedBody || overlap) && (sharedBody ? marks.every(box=>box.width<=9 && box.height<=9) :
      addedBounds.every(box=>box.width<=9 && box.height<=9 || box.width>=body.width*0.6 || box.height>=body.height*0.6 && box.x<=body.x+1)))return "exterior";
    return "";
  }
  function appearanceOriginal(layout,family,appearance) {
    const representative=catalogRepresentative(layout,family);
    return appearance.basicIcon ??
      (appearance.ids.includes(family.basicIcon) ? family.basicIcon : undefined) ??
      appearance.ids.find(member=>layout.matrix?.rowByIcon?.[member]==="base") ??
      (appearance.ids.includes(representative) ? representative : appearance.ids[0]);
  }
  function appearanceChangeKind(layout,icons,family,appearance,id,rowId) {
    const context=appearance.basicIcon ?? appearance.ids[0];
    const specified=layout.linkChangeKinds?.[context]?.[id] ?? layout.linkChangeKinds?.[family.ids[0]]?.[id];
    if(specified)return specified;
    const known=changeKind(layout,id,rowId);
    const legacyOutside=layout.iconDetails?.[id]?.changeKind==="outside";
    if(known && !legacyOutside)return known;
    if(rowId==="base" && id!==appearanceOriginal(layout,family,appearance) &&
      layout.matrix?.rowByIcon?.[id]==="base")return "shape";
    if(!legacyOutside && (id.endsWith("-off") || heightDirection(id) || assignedSide(layout,id)))return "";
    const original=appearanceOriginal(layout,family,appearance);
    const inferred=inferChangeKind(icons.get(original),icons.get(id));
    return legacyOutside ? (inferred==="exterior" ? inferred : known) : inferred;
  }
  function hasNumericValue(layout,family,id) {
    const name=id.split(":").at(-1);
    if(symbol(id,layout.iconDetails?.[id]))return true;
    if(family.ids.includes("tabler:outline:heading") && /^h-[1-6]$/.test(name))return true;
    return /^(?:(?:battery(?:-vertical)?|device-sim|columns|rows|wifi|antenna-bars|cell-signal|wash-temperature|wash-dry|ironing|car-fan|clock-hour|clock|hours|time-duration|rewind-forward|rewind-backward|box-multiple|play-card|dice|percentage|tallymark)-\d+|tallymarks|multiplier-[\d-]+x|math-(?:1|pi)-divide-\d+|exposure-(?:(?:plus|minus)-)?\d+|square-f\d)$/.test(name);
  }
  function isDirectionalFamily(id) {
    return /^(?:hand-finger|mood-look|swipe|bounce|arrow-wave|arrows?|chevrons?|caret|corner|u-turn|s-turn|trending|direction)(?:-|$)|^(?:circle|square|square-rounded)-(?:open-)?(?:arrow|chevrons?|caret)(?:-|$)/.test(id.split(":").at(-1));
  }
  function heightDirection(id) {
    const name=id.split(":").at(-1);
    if(name==="hourglass-high" || name==="sun-high")return "up";
    if(name==="hourglass-low" || name==="sun-low")return "down";
  }
  function inactiveBarDirection(id) {
    const bar=id.split(":").at(-1).match(/^layout-(navbar|bottombar|sidebar(?:-right)?)-inactive$/)?.[1];
    return {navbar:"up",bottombar:"down",sidebar:"left","sidebar-right":"right"}[bar];
  }
  function transferDirection(id) {
    const name=id.split(":").at(-1);
    if(name==="transfer-in")return "right";
    if(name==="transfer-out")return "left";
  }
  function sortDirection(id) {
    const name=id.split(":").at(-1);
    if (/^sort-(?:ascending(?:-(?:2|letters|numbers|shapes|small-big))?|0-9|a-z)$/.test(name))return "up";
    if (/^sort-(?:descending(?:-(?:2|letters|numbers|shapes|small-big))?|9-0|z-a)$/.test(name))return "down";
  }
  function turnAngle(id) {
    const name=id.split(":").at(-1);
    const viewport={tall:225,wide:315,narrow:45,short:135}[name.match(/^viewport-(tall|wide|narrow|short)$/)?.[1]];
    if(viewport!==undefined)return viewport;
    const wave=name.match(/^arrow-wave-(left|right)-(up|down)$/);
    if(wave)return (directions[wave[2]+"-"+wave[1]]+360)%360;
    const match=name.match(/^corner-(up|right|down|left)-(up|right|down|left)(?:-double)?$/);
    if(!match)return;
    const from=directions[match[1]], to=directions[match[2]];
    const turn=(from-to+360)%360;
    if(turn===90 || turn===270)return (to+(turn===90 ? -22.5 : 22.5)+360)%360;
  }
  function positionForName(id) {
    const name=id.split(":").at(-1);
    if(/^trending-up-down$/.test(name))return "center";
    const trend=name.match(/^trending-(up|down)(?:-\d+)?$/)?.[1];
    if(trend)return trend==="up" ? "left" : "right";
    const match=name.match(/^(?:float|transition|layout-align|box-align|radius|transform-point|app-window|row-insert|column-insert|border|arrow-sharp-turn|u-turn|arrow-ramp|arrow-bear|arrow-merge(?:-alt)?|arrow-autofit|arrow-big|arrow)-(center|top-left|top-right|bottom-left|bottom-right|top|bottom|left|right|up|down)(?:-to-arc|-plus|-lines?|-\d+)?$/);
    return match?.[1].replace("top","up").replace("bottom","down");
  }
  function hasDirectionalPlacement(layout,family,id) {
    if(isDirectionalFamily(family.ids[0]))return Boolean(matrixDirection(layout,id) ||
      layout.matrix?.rows?.find(row=>row.id===layout.matrix?.rowByIcon?.[id])?.placementAngle!==undefined);
    if(positionForName(id) || turnAngle(id)!==undefined || assignedDirection(layout,id) || sortDirection(id) || transferDirection(id) || inactiveBarDirection(id) || heightDirection(id))return true;
    const name=id.split(":").at(-1);
    const positionOnly=/^(?:(?:float|align|align-box|transition|layout-align|layout-distribute|box-align|radius|transform-point|inner-shadow|app-window|layers-selected|fold|toggle|border|rotate|row-insert|column-insert)-(?:center|top|bottom|left|right|up|down|clockwise|horizontal|vertical)(?:-(?:center|top|bottom|left|right|2))?|(?:flip|switch|grip|carousel|panorama|capsule|oval|rectangle|transfer|chart-arrows|direction|dots|dots-circle|minus|keyframe-align|arrows-move)-(?:horizontal|vertical)|layout-(?:navbar|bottombar|sidebar(?:-right)?))$/;
    if(positionOnly.test(name) ||
      /^arrow-autofit-(?:height|width)$/.test(name) ||
      /^border-(?:top|bottom|left|right)-plus$/.test(name) ||
      /^align-(?:left|center|right)-justified$/.test(name) ||
      /^align-box-(?:left|center|right)-(?:middle|stretch)$/.test(name) ||
      name==="layout-align-middle" ||
      /^stack-(?:back|backward|front|forward|middle|pop|push)$/.test(name))return true;
    return /^(?:(?:map|navigation)-(?:north|east|south|west|top)|tags-chevron-(?:up|right|down|left)|sign-(?:left|right)|route-alt-(?:left|right)|airpods-[lr]|pilcrow-(?:left|right)|playstation-(?:triangle|circle|x|square)|xbox-[abxy]|layout-(?:navbar|bottombar|sidebar-left|sidebar-right)-(?:collapse|expand))$/.test(name);
  }
  function matrixDirection(layout,id) {
    const rowId=layout.matrix?.rowByIcon?.[id];
    if(rowId==="center" || Object.hasOwn(directions,rowId))return rowId;
    const compassRow={ "top-left":"up-left","top-right":"up-right","bottom-left":"down-left","bottom-right":"down-right" }[rowId];
    return compassRow ?? assignedSide(layout,id);
  }
  function assignedDirection(layout,id) {
    const detail=layout.iconDetails?.[id];
    if(detail && Object.prototype.hasOwnProperty.call(detail,"direction"))return detail.direction;
    const rowId=layout.matrix?.rowByIcon?.[id];
    return assignedSide(layout,id) ?? (suggestDirection(rowId ?? "") || undefined);
  }
  function direction(layout,id) {
    return assignedDirection(layout,id) ?? positionForName(id) ?? sortDirection(id) ?? suggestDirection(id);
  }
  function representative(layout, family) {
    if (family.representativeKind === "letter") return "tabler:outline:abc";
    if (family.representativeKind === "number") return "tabler:outline:numbers";
    if (family.ids.includes(family.representative)) return family.representative;
    if (family.ids.every(id => symbol(id,layout.iconDetails?.[id])?.kind === "letter")) return "tabler:outline:abc";
    if (family.ids.every(id => symbol(id,layout.iconDetails?.[id])?.kind === "number")) return "tabler:outline:numbers";
    const original=family.basicIcon ?? family.ids.find(id=>layout.matrix?.rowByIcon?.[id]==="base");
    return original ?? family.ids.find(id => (layout.iconDetails?.[id]?.direction ?? matrixDirection(layout,id)) === "right") ?? family.ids[0];
  }
  function catalogRepresentative(layout,family) {
    const first=family.appearances?.find(look=>look.ids.length);
    if(first)return catalogRepresentative(layout,{...family,appearances:undefined,ids:first.ids,
      basicIcon:first.basicIcon ?? (first.ids.includes(family.basicIcon) ? family.basicIcon : undefined)});

    if(family.ids.includes(family.representative))return family.representative;
    if(family.representativeKind || family.ids.every(id=>symbol(id,layout.iconDetails?.[id])?.kind)) {
      return family.basicIcon ?? family.ids[0];
    }
    return representative(layout,family);
  }
  function reconcile(previous, next) {
    const prior = new Map();
    for (const section of previous.sections) for (const family of section.families)
      for (const appearance of appearances(family)) for (const id of appearance.ids)
        prior.set(id, appearance);
    for (const section of next.sections) for (const family of section.families) {
      if (!family.appearances && family.ids.some(id => prior.has(id) && prior.get(id).id !== "default"))
        family.appearances=[{id:"default",name:"標準",ids:[]}];
      if (!family.appearances) continue;
      family.appearances = family.appearances.map(appearance => ({...appearance}));
      const remaining = new Set(family.ids);
      for (const appearance of family.appearances) {
        appearance.ids = appearance.ids.filter(id => remaining.delete(id));
        if (appearance.basicIcon && !appearance.ids.includes(appearance.basicIcon))
          appearance.basicIcon = null;
      }
      for (const id of remaining) {
        const original = prior.get(id);
        let target = family.appearances.find(a => a.id === original?.id);
        if (!target && original && original.id !== "default") {
          target = {...original, ids:[]};
          family.appearances.push(target);
        }
        (target ?? family.appearances[0]).ids.push(id);
      }
      for (const appearance of family.appearances)
        if (appearance.basicIcon && !appearance.ids.includes(appearance.basicIcon)) appearance.basicIcon=null;
      if (family.basicIcon && !family.ids.includes(family.basicIcon)) family.basicIcon = null;
      if (family.representative && !family.ids.includes(family.representative))
        delete family.representative;
    }
    return next;
  }
  function editFamily(layout, familyId, edit) {
    const next = clone(layout);
    const family = next.sections.flatMap(s => s.families).find(f => f.ids.includes(familyId));
    if (!family) throw Error("同型が見つかりません");
    edit(family);
    return next;
  }
  function addAppearance(layout, familyId, id, name="系統") {
    return editFamily(layout, familyId, family => {
      family.appearances ??= appearances(family);
      family.appearances.push({id, name:name.trim(), ids:[], basicIcon:null});
    });
  }
  function moveToAppearance(layout, familyId, ids, targetId) {
    return editFamily(layout, familyId, family => {
      family.appearances ??= appearances(family);
      const target = family.appearances.find(a => a.id === targetId);
      if (!target) throw Error("見た目の系統が見つかりません");
      const selected = new Set(ids.filter(id => family.ids.includes(id)));
      const moving = family.appearances.flatMap(a => a.ids).filter(id => selected.has(id));
      for (const appearance of family.appearances) {
        appearance.ids = appearance.ids.filter(id => !selected.has(id));
        if (selected.has(appearance.basicIcon)) appearance.basicIcon = null;
      }
      target.ids.push(...moving);
    });
  }
  function mergeAppearance(layout, familyId, sourceId, targetId) {
    if (sourceId === targetId) return layout;
    return editFamily(layout, familyId, family => {
      const source = family.appearances?.find(a => a.id === sourceId);
      const target = family.appearances?.find(a => a.id === targetId);
      if (!source || !target) throw Error("見た目の系統が見つかりません");
      target.ids.push(...source.ids);
      family.appearances = family.appearances.filter(a => a !== source);
    });
  }
  function modifier(layout, id) {
    const row = layout.matrix?.rowByIcon?.[id];
    return row && row !== "other" && !row.startsWith("single-") ? row : undefined;
  }
  function setMatrixOriginal(layout,id,row) {
    const family=layout.sections.flatMap(section=>section.families).find(entry=>entry.ids.includes(id));
    if(!family)return;
    const look=family.appearances?.find(entry=>entry.ids.includes(id)) ?? family;
    const rows=layout.matrix.rowByIcon;
    if(row==="base") {
      const alt=layout.matrix.rows?.find(entry=>entry.label?.trim().toLowerCase()==="alt")?.id ?? "alt";
      for(const previous of look.ids)if(previous!==id && rows[previous]==="base") {
        const direction=layout.iconDetails?.[previous]?.direction ?? matrixDirection(layout,previous);
        rows[previous]=direction && direction!=="center" ? direction : alt;
      }
      look.basicIcon=id;
    } else if(look.basicIcon===id) {
      look.basicIcon=null;
    }
  }
  function bindModifier(layout, id, modifierId, keepInOther=true) {
    const next = clone(layout);
    next.matrix ??= {};
    next.matrix.rowByIcon = {...next.matrix.rowByIcon, [id]:modifierId || "other"};
    setMatrixOriginal(next,id,modifierId);
    next.matrix.heldInOther = keepInOther ? [...new Set([...(next.matrix.heldInOther ?? []), id])] : (next.matrix.heldInOther ?? []).filter(value=>value!==id);
    return next;
  }
  function promoteModifier(layout, modifierId) {
    const next = clone(layout);
    next.matrix.rows = (next.matrix.rows ?? []).map(row => row.id === modifierId ? {...row,inlineOnly:false} : row);
    next.matrix.hiddenColumns = (next.matrix.hiddenColumns ?? []).filter(id => id !== modifierId);
    next.matrix.smallRowMembers = (next.matrix.smallRowMembers ?? []).filter(id => id !== modifierId);
    next.matrix.visibleModifiers = [...new Set([...(next.matrix.visibleModifiers ?? []),modifierId])];
    next.matrix.heldInOther = (next.matrix.heldInOther ?? []).filter(id => modifier(next,id) !== modifierId);
    return next;
  }
  function radialPositions(items, innerRadius=47) {
    const ringRadius=ring=>innerRadius+23+ring*46;
    if (!items.some(item => item.outer || (item.direction && item.direction !== "center"))) {
      const result = items.filter(item => item.direction === "center").slice(0,1).map(item => ({...item,x:0,y:0}));
      const remaining = items.filter(item => item.direction !== "center");
      const capacities=[];
      let total=0;
      while(total<remaining.length) {
        const radius=ringRadius(capacities.length);
        const capacity=Math.floor(Math.PI/Math.asin(20/radius));
        capacities.push(capacity);
        total+=capacity;
      }
      let offset=0, cumulative=0;
      for(const [ring,capacity] of capacities.entries()) {
        cumulative+=capacity;
        const end=Math.round(remaining.length*cumulative/total);
        const count=end-offset, radius=ringRadius(ring);
        const fixed=remaining.slice(offset,end).findIndex(item=>item.off);
        const start=fixed<0 ? -90 : -fixed*360/count;
        for(let index=0;index<count;index++) {
          const angle=(start+index*360/count)*Math.PI/180;
          result.push({...remaining[offset+index],x:Math.cos(angle)*radius,y:Math.sin(angle)*radius});
        }
        offset=end;
      }
      return result;
    }
    const placed = [];
    const fits = (x,y) => placed.every(point => Math.hypot(point.x-x,point.y-y) >= 40);
    const ordered=[...items.filter(item=>item.direction && !item.outer),
      ...items.filter(item=>!item.direction && !item.outer),...items.filter(item=>item.outer)];
    for (const item of ordered) {
      if (item.direction === "center" && fits(0,0)) {
        placed.push({...item,x:0,y:0}); continue;
      }
      const directed = directions[item.direction];
      let found;
      for (let ring = item.outer ? 1 : 0; !found; ring++) {
        const radius = ringRadius(ring);
        const anchors=placed.filter(point=>Math.abs(Math.hypot(point.x,point.y)-radius)<1)
          .map(point=>(Math.atan2(point.y,point.x)*180/Math.PI+360)%360).sort((a,b)=>a-b);
        const gaps=anchors.map((start,index)=>({start,size:(anchors[index+1]??anchors[0]+360)-start}));
        gaps.sort((a,b)=>b.size-a.size);
        const angles=directed!==undefined ? [directed] : gaps.length
          ? gaps.map(gap=>gap.start+gap.size/2) : [-90];
        for (const angle of angles) {
          const x = Math.cos(angle*Math.PI/180)*radius, y = Math.sin(angle*Math.PI/180)*radius;
          if (fits(x,y)) { found={...item,x,y}; break; }
        }
      }
      placed.push(found);
    }
    if (!items.some(item=>item.outer)) {
      const radii=[...new Set(placed.map(point=>Math.round(Math.hypot(point.x,point.y))).filter(Boolean))].sort((a,b)=>a-b);
      const rings=radii.map(radius=>placed.filter(point=>Math.round(Math.hypot(point.x,point.y))===radius));
      const outer=rings.at(-1), inner=rings.at(-2);
      if(inner && outer.length<inner.length/2) {
        const count=rings.reduce((sum,ring)=>sum+ring.length,0);
        const circumference=radii.reduce((sum,radius)=>sum+radius,0);
        let cumulative=0, assigned=0;
        const goals=radii.map(radius=>{
          cumulative+=radius;
          const next=Math.round(count*cumulative/circumference);
          const goal=next-assigned;
          assigned=next;
          return goal;
        });
        for(let index=0;index<rings.length-1;index++) {
          const ring=rings[index];
          while(ring.length>goals[index]) {
            const movable=ring.findLastIndex(point=>!point.direction && !point.off);
            if(movable<0)break;
            rings[index+1].unshift(ring.splice(movable,1)[0]);
          }
        }
        const updated=rings.flatMap((ring,index)=>{
          const radius=radii[index];
          const pins=ring.filter(point=>point.direction || point.off);
          const free=ring.filter(point=>!point.direction && !point.off);
          const anchors=pins.map(point=>(Math.atan2(point.y,point.x)*180/Math.PI+360)%360).sort((a,b)=>a-b);
          const gaps=anchors.map((start,i)=>({start,size:(anchors[i+1]??anchors[0]+360)-start,count:0}));
          for(let i=0;i<free.length && gaps.length;i++) {
            const best=gaps.reduce((a,b)=>a.size/(a.count+2)>=b.size/(b.count+2)?a:b);
            best.count++;
          }
          const angles=anchors.length ? gaps.flatMap(gap=>Array.from({length:gap.count},(_,i)=>
            gap.start+(i+1)*gap.size/(gap.count+1))) : free.map((_,i)=>-90+i*360/free.length);
          return [...pins,...free.map((point,i)=>{
            const angle=angles[i]*Math.PI/180;
            return {...point,x:Math.cos(angle)*radius,y:Math.sin(angle)*radius};
          })];
        });
        if(updated.every((point,index)=>updated.slice(index+1).every(other=>Math.hypot(point.x-other.x,point.y-other.y)>=40)))
          return [...placed.filter(point=>point.x===0 && point.y===0),...updated];
      }
    }
    return placed;
  }
  function validate(layout) {
    const known=new Set(layout.sections.flatMap(s=>s.families.flatMap(f=>f.ids)));
    for(const section of layout.sections) for(const family of section.families) {
      if(family.representativeKind && !["letter","number"].includes(family.representativeKind)) throw Error("代表の種類が不正です");
      if(family.representative && !family.ids.includes(family.representative)) throw Error("代表が同型に含まれていません");
      if(family.basicIcon && !family.ids.includes(family.basicIcon)) throw Error("基本形が同型に含まれていません");
      if(!family.appearances) continue;
      if(!family.appearances.length) throw Error("見た目の系統がありません");
      const seen=new Set(),lookIds=new Set();
      for(const look of family.appearances) {
        if(!look.id || lookIds.has(look.id) || !look.name?.trim()) throw Error("見た目の系統が不正です");
        lookIds.add(look.id);
        for(const id of look.ids) {
          if(!family.ids.includes(id) || seen.has(id)) throw Error("系統内のアイコンが重複または不明です");
          seen.add(id);
        }
        if(look.basicIcon && !look.ids.includes(look.basicIcon)) throw Error("基本形が系統に含まれていません");
      }
      if(seen.size!==family.ids.length) throw Error("系統に含まれないアイコンがあります");
    }
    for(const [id,detail] of Object.entries(layout.iconDetails??{})) {
      if(!known.has(id)) throw Error("アイコン情報の参照先がありません");
      if(detail.changeKind && detail.changeKind!=="outside" && !Object.hasOwn(changeKinds,detail.changeKind)) throw Error("変更の種類が不正です");
      if(detail.direction && detail.direction!=="center" && !(detail.direction in directions)) throw Error("方向が不正です");
      if(detail.symbolKind && !["none","letter","number"].includes(detail.symbolKind)) throw Error("文字・数字の種類が不正です");
      if(detail.symbolKind==="letter" && detail.symbolValue && !/^[A-Z]$/.test(detail.symbolValue)) throw Error("アルファベットを指定してください");
      if(detail.symbolKind==="number" && detail.symbolValue && !/^\d+$/.test(detail.symbolValue)) throw Error("数字を指定してください");
    }
    return true;
  }
  const api = {matrixDirection,positionForName,turnAngle,heightDirection,inactiveBarDirection,transferDirection,sortDirection,hasNumericValue,isDirectionalFamily,hasDirectionalPlacement,changeKinds,changeKind,inferChangeKind,appearanceOriginal,appearanceChangeKind,validate,appearances,symbol,suggestDirection,assignedDirection,direction,representative,catalogRepresentative,reconcile,editFamily,
    addAppearance,moveToAppearance,mergeAppearance,modifier,bindModifier,promoteModifier,radialPositions,setMatrixOriginal};
  if (typeof module !== "undefined" && module.exports) module.exports=api;
  else root.IconPickerVariants=api;
})(typeof window !== "undefined" ? window : this);
