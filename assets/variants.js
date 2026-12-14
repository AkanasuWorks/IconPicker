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
  function assignedDirection(layout,id) {
    const detail=layout.iconDetails?.[id];
    if(detail && Object.prototype.hasOwnProperty.call(detail,"direction"))return detail.direction;
    const rowId=layout.matrix?.rowByIcon?.[id];
    const label=layout.matrix?.rows?.find(row=>row.id===rowId)?.label?.trim().toLowerCase();
    return sideDirections[label] ?? sideDirections[rowId] ?? (suggestDirection(rowId ?? "") || undefined);
  }
  function direction(layout,id) {
    return assignedDirection(layout,id) ?? suggestDirection(id);
  }
  function representative(layout, family) {
    if (family.representativeKind === "letter") return "tabler:outline:abc";
    if (family.representativeKind === "number") return "tabler:outline:numbers";
    if (family.ids.includes(family.representative)) return family.representative;
    if (family.ids.every(id => symbol(id,layout.iconDetails?.[id])?.kind === "letter")) return "tabler:outline:abc";
    if (family.ids.every(id => symbol(id,layout.iconDetails?.[id])?.kind === "number")) return "tabler:outline:numbers";
    const original=family.basicIcon ?? family.ids.find(id=>layout.matrix?.rowByIcon?.[id]==="base");
    return original ?? family.ids.find(id => direction(layout,id) === "right") ?? family.ids[0];
  }
  function catalogRepresentative(layout,family) {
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
  function addAppearance(layout, familyId, id, name) {
    if (!name.trim()) return layout;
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
  function bindModifier(layout, id, modifierId, keepInOther=true) {
    const next = clone(layout);
    next.matrix ??= {};
    next.matrix.rowByIcon = {...next.matrix.rowByIcon, [id]:modifierId || "other"};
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
      if(detail.direction && detail.direction!=="center" && !(detail.direction in directions)) throw Error("方向が不正です");
      if(detail.symbolKind && !["none","letter","number"].includes(detail.symbolKind)) throw Error("文字・数字の種類が不正です");
      if(detail.symbolKind==="letter" && detail.symbolValue && !/^[A-Z]$/.test(detail.symbolValue)) throw Error("アルファベットを指定してください");
      if(detail.symbolKind==="number" && detail.symbolValue && !/^\d+$/.test(detail.symbolValue)) throw Error("数字を指定してください");
    }
    return true;
  }
  const api = {validate,appearances,symbol,suggestDirection,assignedDirection,direction,representative,catalogRepresentative,reconcile,editFamily,
    addAppearance,moveToAppearance,mergeAppearance,modifier,bindModifier,promoteModifier,radialPositions};
  if (typeof module !== "undefined" && module.exports) module.exports=api;
  else root.IconPickerVariants=api;
})(typeof window !== "undefined" ? window : this);
