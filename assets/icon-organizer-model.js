/* Temporary classification editor. IDs always refer to bundled Tabler icons. */
(function (root) {
  const clone = (value) => JSON.parse(JSON.stringify(value));
  function initial(icons, groups) {
    const sections = [];
    for (const icon of icons) {
      let section = sections.find((s) => s.name === icon.section);
      if (!section) {
        section = {
          id: "section-" + sections.length,
          name: icon.section,
          category: groups.find((g) => g.id === icon.group)?.name ?? "",
          families: [],
        };
        sections.push(section);
      }
      let family = section.families.find((f) =>
        f.ids.includes("tabler:outline:" + icon.family),
      );
      if (!family) {
        family = { ids: ["tabler:outline:" + icon.family] };
        section.families.push(family);
      }
      if (!family.ids.includes(icon.id)) family.ids.push(icon.id);
    }
    sections.sort((a, b) => a.name.localeCompare(b.name, "ja"));
    return { version: 1, sections };
  }
  function validateLayout(layout, hasIcon, expectedCount) {
    if (layout?.version !== 1 || !Array.isArray(layout.sections))
      throw Error("分類データの形式が不正です");
    const seen = new Set(),
      sections = new Set();
    for (const s of layout.sections) {
      if (
        typeof s.id !== "string" ||
        sections.has(s.id) ||
        typeof s.name !== "string" ||
        !s.name.trim() ||
        !Array.isArray(s.families)
      )
        throw Error("セクションが不正です");
      sections.add(s.id);
      for (const f of s.families) {
        if (!Array.isArray(f.ids) || !f.ids.length)
          throw Error("同型グループが空です");
        for (const id of f.ids) {
          if (typeof id !== "string" || !hasIcon(id) || seen.has(id))
            throw Error("アイコンの重複または不明なIDです");
          seen.add(id);
        }
      }
    }
    if (expectedCount !== undefined && seen.size !== expectedCount)
      throw Error("分類に含まれないアイコンがあります");
    return seen;
  }
  function validate(layout, icons) {
    const known = new Set(icons.map(icon => icon.id));
    validateLayout(layout, id => known.has(id), known.size);
    return true;
  }
  // A host-supplied picker layout may predate the bundled icon update.
  // Resolve legacy IDs, but leave its curated subset and emitted IDs intact.
  function validatePickerLayout(layout, library) {
    let allCanonical = true;
    const seen = validateLayout(layout, id => {
      const icon = id.startsWith("tabler:outline:") ? library.get(id) : undefined;
      if (icon?.id !== id) allCanonical = false;
      return Boolean(icon);
    });
    return { complete: allCanonical && seen.size === library.icons.length };
  }
  function move(layout, source, target) {
    const next = clone(layout),
      from = next.sections.find((s) => s.id === source.section),
      to = next.sections.find((s) => s.id === target.section);
    if (!from || !to) return layout;
    if (source.kind === "section") {
      if (from === to) return layout;
      next.categories ??= [
        ...new Set(next.sections.map((s) => s.category || "未分類")),
      ];
      from.category = to.category;
      next.sections.splice(next.sections.indexOf(from), 1);
      next.sections.splice(
        next.sections.indexOf(to) + (target.after ? 1 : 0),
        0,
        from,
      );
      return next;
    }
    const family = from.families.find((f) => f.ids.includes(source.id));
    if (!family) return layout;
    const destination = target.id
      ? to.families.find((f) => f.ids.includes(target.id))
      : null;
    if (
      source.id === target.id ||
      (destination === family && !(target.member && source.kind === "member"))
    )
      return layout;
    const ids = source.kind === "member" ? [source.id] : [...family.ids];
    family.ids = family.ids.filter((id) => !ids.includes(id));
    if (!family.ids.length)
      from.families.splice(from.families.indexOf(family), 1);
    if (target.member && destination)
      destination.ids.splice(
        destination.ids.indexOf(target.id) + (target.after ? 1 : 0),
        0,
        ...ids,
      );
    else if (target.merge && destination) destination.ids.push(...ids);
    else
      to.families.splice(
        destination
          ? to.families.indexOf(destination) + (target.after ? 1 : 0)
          : to.families.length,
        0,
        { ...family, ids },
      );
    return next;
  }
  function moveSelected(layout, ids, target) {
    const selected = new Set(ids);
    if (target.id && selected.has(target.id) && (target.merge || target.member))
      return layout;
    const next = clone(layout),
      to = next.sections.find((s) => s.id === target.section);
    if (!to) return layout;
    const destination = target.id
        ? to.families.find((f) => f.ids.includes(target.id))
        : null,
      chunks = [],
      destinationIndex = destination
        ? to.families.indexOf(destination)
        : to.families.length;
    for (const section of next.sections)
      for (const f of [...section.families]) {
        const moving = f.ids.filter((id) => selected.has(id));
        if (!moving.length) continue;
        chunks.push({ ...f, ids: moving });
        f.ids = f.ids.filter((id) => !selected.has(id));
        if (!f.ids.length)
          section.families.splice(section.families.indexOf(f), 1);
      }
    if (destination && (target.merge || target.member)) {
      const moving = chunks.flatMap((f) => f.ids);
      destination.ids.splice(
        target.member
          ? destination.ids.indexOf(target.id) + (target.after ? 1 : 0)
          : destination.ids.length,
        0,
        ...moving,
      );
    } else
      to.families.splice(
        destination
          ? to.families.includes(destination)
            ? to.families.indexOf(destination) + (target.after ? 1 : 0)
            : destinationIndex
          : to.families.length,
        0,
        ...chunks,
      );
    return next;
  }
  function moveSectionToCategory(layout, id, category) {
    const next = clone(layout),
      from = next.sections.find((s) => s.id === id);
    if (!from) return layout;
    next.categories = [
      ...new Set([
        ...(next.categories ?? []),
        ...next.sections.map((s) => s.category || "未分類"),
        category,
      ]),
    ];
    next.sections.splice(next.sections.indexOf(from), 1);
    from.category = category;
    const last = next.sections.findLastIndex(
      (s) => (s.category || "未分類") === category,
    );
    next.sections.splice(last < 0 ? next.sections.length : last + 1, 0, from);
    return next;
  }
  function removeCategory(layout, category) {
    const removed = layout.sections.filter(section =>
      section.id !== "unclassified" && (section.category || "未分類") === category);
    const listed = layout.categories?.includes(category);
    if (!removed.length && !listed) return layout;
    const next = clone(layout);
    const removedIds = new Set(removed.map(section => section.id));
    const families = next.sections.filter(section => removedIds.has(section.id))
      .flatMap(section => section.families);
    next.sections = next.sections.filter(section => !removedIds.has(section.id));
    if (families.length) {
      let unclassified = next.sections.find(section => section.id === "unclassified");
      if (!unclassified) {
        unclassified = {id:"unclassified", name:"無分類", category:"", families:[]};
        next.sections.push(unclassified);
      }
      unclassified.families.push(...families);
    }
    next.categories = [...new Set([
      ...(next.categories ?? []),
      ...next.sections.filter(section => section.id !== "unclassified")
        .map(section => section.category || "未分類"),
    ])].filter(name => name !== category);
    if (next.categoryIcons && Object.hasOwn(next.categoryIcons,category)) {
      delete next.categoryIcons[category];
      if (!Object.keys(next.categoryIcons).length) delete next.categoryIcons;
    }
    return next;
  }
  const api = { initial, validate, validatePickerLayout, move, moveSelected, moveSectionToCategory, removeCategory };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.IconPickerOrganizer = api;
})(typeof window !== "undefined" ? window : this);

(function (root) {
  const api =
    typeof module !== "undefined" && module.exports
      ? module.exports
      : root.IconPickerOrganizer;
  const suffix = (id, base) => {
    const name = id.split(":").at(-1),
      b = base.split(":").at(-1);
    return id === base
      ? "base"
      : name.startsWith(b + "-")
        ? name.slice(b.length + 1)
        : "other";
  };
  api.matrix = function (layout, sortByCount = false) {
    let bases = layout.sections.flatMap((s) =>
      s.families
        .filter((f) => f.ids.length > 1)
        .map((f) => ({ id: f.ids[0], section: s.id, ids: f.ids })),
    );
    const meta = layout.matrix ?? {},
      symbols = {
        plus: "＋",
        minus: "−",
        off: "╱",
        check: "✓",
        x: "×",
        other: "…",
      };
    const normalize=id=>({top:"up",bottom:"down","top-left":"up-left","top-right":"up-right","bottom-left":"down-left","bottom-right":"down-right"}[id]??id);
    const found = new Set(["plus", "minus", "off", "check", "x"]);
    for (const b of bases)
      for (const id of b.ids)
        found.add(normalize(meta.rowByIcon?.[id] ?? suffix(id, b.id)));
    found.delete("base");
    const rows = (meta.rows ?? []).filter((r,index,all)=>all.findIndex(other=>normalize(other.id)===normalize(r.id))===index).map((r) => ({
      ...r,id:normalize(r.id),
      label: meta.labelsEditable ? r.label : "",
      symbol: r.id === "base" ? "" : r.symbol,
    }));
    if (!rows.some((r) => r.id === "base"))
      rows.unshift({ id: "base", label: "", symbol: "" });
    for (const id of found)
      if (!rows.some((r) => r.id === id))
        rows.push({
          id,
          label: "",
          symbol: symbols[id] ?? "·",
        });
    // Only columns with an actual non-base assignment belong in the comparison.
    bases = bases.filter((b) =>
      b.ids.some(
        (id) =>
          id !== b.id && (meta.rowByIcon?.[id] ?? suffix(id, b.id)) !== "base",
      ),
    );
    const rowFor = (id, base) => normalize(meta.rowByIcon?.[id] ?? suffix(id, base));
    const counts = new Map();
    for (const b of bases)
      for (const id of b.ids) {
        const key = rowFor(id, b.id);
        counts.set(key, (counts.get(key) ?? 0) + 1);
      }
    const rowOrder = sortByCount ? [] : (meta.rowOrder ?? []);
    rows.sort((a, b) => {
      if (a.id === "base") return b.id === "base" ? 0 : -1;
      if (b.id === "base") return 1;
      const ai = rowOrder.indexOf(a.id),
        bi = rowOrder.indexOf(b.id);
      if (ai >= 0 || bi >= 0)
        return (
          (ai < 0 ? rowOrder.length : ai) - (bi < 0 ? rowOrder.length : bi)
        );
      return sortByCount
        ? (counts.get(b.id) ?? 0) - (counts.get(a.id) ?? 0)
        : 0;
    });
    bases.sort((a, b) => b.ids.length - a.ids.length);
    return {
      bases,
      allRows: rows,
      rows: (() => {
        const singles = rows.filter(
          (r) => r.id !== "base" && (r.inlineOnly || meta.hiddenColumns?.includes(r.id) || ((counts.get(r.id) === 1 || meta.smallRowMembers?.includes(r.id)) && !meta.visibleModifiers?.includes(r.id) && !r.id.startsWith("custom-"))),
        );
        const displayed = rows.filter((r) => !singles.includes(r));
        if (singles.length)
          displayed.splice(Math.min(2, displayed.length), 0, {
            id: "__singletons__",
            label: "",
            symbol: "…",
            ...meta.singletonStyle,
            singleton: true,
            members: singles.map((r) => r.id),
          });
        if (meta.columnOrder) displayed.sort((a,b) => {
          const ai = meta.columnOrder.indexOf(a.id), bi = meta.columnOrder.indexOf(b.id);
          return (ai < 0 ? meta.columnOrder.length : ai) - (bi < 0 ? meta.columnOrder.length : bi);
        });
        return displayed;
      })(),
      rowFor,
    };
  };
  api.orderMatrixMembers = function(layout,base,ids) {
    const order=new Map((layout.matrix?.memberOrder?.[base]??[]).map((id,index)=>[id,index]));
    return [...ids].sort((a,b)=>(order.get(a)??Infinity)-(order.get(b)??Infinity));
  };
  api.reorderMatrixMembers = function(layout,base,cell,selected,target,after) {
    const family=layout.sections.flatMap(section=>section.families).find(family=>family.ids[0]===base);
    if(!family || selected.includes(target))return layout;
    const order=api.orderMatrixMembers(layout,base,family.ids);
    const moving=cell.filter(id=>selected.includes(id));
    const nextCell=cell.filter(id=>!selected.includes(id));
    const index=target?nextCell.indexOf(target):nextCell.length;
    if(index<0 || !moving.length)return layout;
    nextCell.splice(index+(target && after?1:0),0,...moving);
    const inCell=new Set(cell);
    let cursor=0;
    const ids=order.map(id=>inCell.has(id)?nextCell[cursor++]:id);
    return {...layout,matrix:{...layout.matrix,memberOrder:{...layout.matrix?.memberOrder,[base]:ids}}};
  };
  api.keepNewModifiersInOther = function(previous, next) {
    if(previous===next)return next;
    const visible = new Set(api.matrix(previous).rows.map(row => row.id));
    const explicit = new Set(next.matrix?.visibleModifiers ?? []);
    const implicit = api.matrix(next).rows.filter(row =>
      !row.singleton && row.id!=="base" && row.id!=="other" &&
      !row.id.startsWith("custom-") && !visible.has(row.id) && !explicit.has(row.id));
    if(!implicit.length)return next;
    return {...next,matrix:{...next.matrix,smallRowMembers:[
      ...new Set([...(next.matrix?.smallRowMembers ?? []), ...implicit.map(row=>row.id)]),
    ]}};
  };
  api.pairedWith = function(layout,id) {
    const value=layout.matrix?.pairedIcons?.[id];
    return Array.isArray(value) ? value : value ? [value] : [];
  };
  api.editIconPair = function(layout,source,target,remove=false) {
    if(!target || source===target)return layout;
    const pairedIcons={...layout.matrix?.pairedIcons};
    for(const [id,partner] of [[source,target],[target,source]]) {
      const existing=api.pairedWith(layout,id);
      const updated=remove ? existing.filter(value=>value!==partner) : [...new Set([...existing,partner])];
      if(updated.length)pairedIcons[id]=updated;
      else delete pairedIcons[id];
    }
    const next={...layout,matrix:{...layout.matrix,pairedIcons}};
    next.matrix.movedToPair=Object.fromEntries(Object.entries(layout.matrix?.movedToPair??{})
      .filter(([id,partner])=>api.pairedWith(next,id).includes(partner)));
    if(remove) {
      next.matrix.pairMarks={...next.matrix.pairMarks};
      delete next.matrix.pairMarks[api.iconPairKey(source,target)];
    }
    return next;
  };
  api.iconPairKey = (a,b) => [a,b].sort().join("|");
  api.setPairedIcon = function (layout, source, target) {
    if (source === target) return layout;
    const pairedIcons = {...layout.matrix?.pairedIcons};
    function unlink(id) {
      const previous = pairedIcons[id];
      delete pairedIcons[id];
      if (previous && pairedIcons[previous] === id) delete pairedIcons[previous];
    }
    unlink(source);
    if (target) {
      unlink(target);
      pairedIcons[source] = target;
      pairedIcons[target] = source;
    }
    const movedToPair=Object.fromEntries(Object.entries(layout.matrix?.movedToPair ?? {})
      .filter(([id, partner])=>pairedIcons[id]===partner));
    return {...layout, matrix:{...layout.matrix, pairedIcons, movedToPair}};
  };
  api.deleteModifier = function(layout, rowId) {
    if(!rowId || rowId==="base" || rowId==="other")return layout;
    const next=JSON.parse(JSON.stringify(layout)),view=api.matrix(layout),affected=[];
    const assignments={...next.matrix?.rowByIcon};
    for(const section of layout.sections)for(const family of section.families)for(const id of family.ids)
      if(view.rowFor(id,family.ids[0])===rowId){assignments[id]="other";affected.push(id);}
    next.matrix={...next.matrix,rowByIcon:assignments,rows:view.allRows.filter(row=>row.id!==rowId),
      heldInOther:[...new Set([...(next.matrix?.heldInOther??[]),...affected])]};
    for(const key of ["rowOrder","columnOrder","hiddenColumns","smallRowMembers","visibleModifiers"])
      if(next.matrix[key])next.matrix[key]=next.matrix[key].filter(id=>id!==rowId);
    return next;
  };
  api.assignModifierIcon = function(layout, rowId, icon) {
    const next=JSON.parse(JSON.stringify(layout)), view=api.matrix(next);
    const source=view.allRows.find(row=>row.id===rowId);
    if(!source)return next;
    const target=icon && view.allRows.find(row=>row.id!==rowId && row.id!=="base" && row.icon===icon);
    const isVisible = id => view.rows.some(row => row.id === id && !row.singleton);
    const keepSource = target && isVisible(rowId) && !isVisible(target.id);
    const survivor = keepSource ? source : (target ?? source);
    const removed = target ? (keepSource ? target : source) : undefined;
    next.matrix = {
      ...next.matrix,
      rows: view.allRows.filter(row => row.id !== removed?.id).map(row =>
        row.id === survivor.id ? {...row, icon, symbol:"", label:row.label || removed?.label || ""} : row),
    };
    if (removed) {
      const assignments = {...next.matrix.rowByIcon};
      const moving = new Set();
      for (const section of next.sections) for (const family of section.families) for (const id of family.ids) {
        if (view.rowFor(id, family.ids[0]) !== removed.id) continue;
        assignments[id] = survivor.id;
        moving.add(id);
      }
      if (isVisible(survivor.id))next.matrix.heldInOther = (next.matrix.heldInOther ?? []).filter(id => !moving.has(id));
      next.matrix.rowByIcon = assignments;
      for (const key of ["rowOrder","columnOrder","hiddenColumns","smallRowMembers","visibleModifiers"])
        if (next.matrix[key])next.matrix[key] = next.matrix[key].filter(id => id !== removed.id);
    }
    return next;
  };
  api.initializeCountOrder = function (layout) {
    if (layout.matrix?.countOrderApplied === 1) return layout;
    const next = JSON.parse(JSON.stringify(layout)),
      view = api.matrix(next, true);
    next.matrix = {
      ...next.matrix,
      countOrderApplied: 1,
      baseOrder: view.bases.map((b) => b.id),
      rowOrder: view.allRows.map((r) => r.id),
    };
    return next;
  };
  api.resortRowsOnce = function (layout) {
    if (layout.matrix?.singletonSortApplied === 1) return layout;
    const next = JSON.parse(JSON.stringify(layout)),
      view = api.matrix(next, true);
    next.matrix = {
      ...next.matrix,
      singletonSortApplied: 1,
      rowOrder: view.allRows.map((r) => r.id),
    };
    return next;
  };
  api.groupSmallRowsOnce = function (layout) {
    if (layout.matrix?.smallRowsApplied === 1) return layout;
    const next = JSON.parse(JSON.stringify(layout)), view = api.matrix(next, true), counts = new Map();
    for (const base of view.bases) for (const id of base.ids) {
      const row = view.rowFor(id, base.id);
      counts.set(row, (counts.get(row) ?? 0) + 1);
    }
    next.matrix = {...next.matrix, smallRowsApplied: 1,
      smallRowMembers: view.allRows.filter(r => r.id !== "base" && (counts.get(r.id) ?? 0) <= 5).map(r => r.id),
      rowOrder: view.allRows.map(r => r.id)};
    return next;
  };
  api.curateClassificationOnce = function (layout, icons) {
    if (layout.classificationReview === 1) return layout;
    const next = JSON.parse(JSON.stringify(layout)), known = new Set(icons.map(i => i.id)), byId = new Map(icons.map(i => [i.id,i]));
    const prefix = 'tabler:outline:', name = id => id.slice(prefix.length);
    const categoryMap = {
      '動物':['人・生き物','動物・生き物'], '性別':['人・生き物','人物・ジェスチャー'],
      'ジェスチャー':['人・生き物','人物・ジェスチャー'], '表情':['人・生き物','表情'],
      '星座':['自然・科学','天体・星座'], '自然':['自然・科学','自然・植物'],
      '健康':['自然・科学','医療・健康'], '電気':['自然・科学','電気・回路'],
      '天気':['自然・科学','天気・気候'], '建物':['場所・移動','建物・施設'],
      '地図':['場所・移動','地図・案内'], '乗り物':['場所・移動','交通・乗り物'],
      '矢印':['操作・状態','矢印・移動'], '記号':['記号・装飾','記号・マーク'],
      'グラフ':['文書・情報','グラフ・可視化'], '図形':['記号・装飾','図形'], '数学':['記号・装飾','数学・論理'], '論理':['記号・装飾','数学・論理'],
      '数字':['記号・装飾','数字'], '文字':['文書・情報','文字・記号'],
      '通貨':['暮らし・道具','通貨・支払い'], '買い物':['暮らし・道具','買い物・商品'],
      '洗濯':['暮らし・道具','衣類・洗濯'], '食べ物':['暮らし・道具','食べ物・飲み物'],
      'スポーツ':['暮らし・道具','運動・スポーツ'], 'ゲーム':['暮らし・道具','ゲーム・遊び'],
      'ブランド':['制作・メディア','ブランド'], '写真':['制作・メディア','写真・画像'],
      'メディア':['制作・メディア','音楽・再生'], 'デザイン':['制作・メディア','制作・道具'],
      '文書':['文書・情報','文書・ファイル'], 'テキスト':['文書・情報','文章・書式'],
      'コミュニケーション':['文書・情報','会話・連絡'], 'バッジ':['記号・装飾','バッジ・認証'],
      'データベース':['開発・機器','データベース'], '開発':['開発・機器','コード・開発'],
      'バージョン管理':['開発・機器','バージョン管理'], 'コンピューター':['開発・機器','コンピューター'],
      '機器':['開発・機器','機器・接続'], '拡張':['操作・状態','操作・設定'],
      'システム':['操作・状態','操作・設定']
    };
    function sectionFor(icon) {
      const n=icon.name;
      if (/^(calendar|clock|alarm|hourglass|stopwatch|timeline)(-|$)/.test(n)) return ['暮らし・道具','日時・予定'];
      if (/^(arrow|arrows|chevron|chevrons|caret|corner|fold|rotate|refresh|reload|s-turn|download|upload|login|logout)(-|$)/.test(n)) return ['操作・状態','矢印・移動'];
      if (/^(shield|lock|key|password|fingerprint|security)(-|$)/.test(n)) return ['操作・状態','セキュリティ'];
      if (/^(alert|exclamation|info|help|question|check|checks|x|ban|forbid)(-|$)/.test(n)) return ['操作・状態','確認・警告'];
      if (/^(layout|app-window|window|viewport|browser|screen|maximize|minimize)(-|$)/.test(n)) return ['操作・状態','画面・レイアウト'];
      if (/^(file|folder|book|notebook|notes|clipboard)(-|$)/.test(n)) return ['文書・情報','文書・ファイル'];
      if (/^(link|unlink|anchor)(-|$)/.test(n) && icon.category !== '地図') return ['文書・情報','リンク・共有'];
      if (/^(user|users|man|woman|friends|people)(-|$)/.test(n)) return ['人・生き物','人物・ジェスチャー'];
      if (/^(player|music|volume|headphones|microphone|playlist)(-|$)/.test(n)) return ['制作・メディア','音楽・再生'];
      if (/^(chart|graph|trending)(-|$)/.test(n)) return ['文書・情報','グラフ・可視化'];
      if (/^(device|devices|cpu|gpu|server|router|printer|keyboard|mouse|usb|plug|battery|wifi|bluetooth|antenna)(-|$)/.test(n)) return ['開発・機器','機器・接続'];
      if (/^(paint|brush|pencil|pen|eraser|palette|color|droplet|bucket|spray|ballpen|highlight)(-|$)/.test(n)) return ['制作・メディア','描画・色'];
      if (/^(hammer|tool|tools|ruler|scissors|blade|chisel|compass|magnet|ladle|bulb|lamp|candle|bolt|barrel|barrier|briefcase|chair|coffin|container)(-|$)/.test(n)) return ['暮らし・道具','生活用品・道具'];
      if (/^(border|grid|layers|crop|resize|frame|perspective|transform|flip|rotate|shape|vector|bezier|polygon|line|ease)(-|$)/.test(n)) return ['制作・メディア','配置・図形編集'];
      if (/^(mail|message|phone|video|send|inbox|outbox|address|at)(-|$)/.test(n)) return ['文書・情報','会話・連絡'];
      if (/^(shopping|basket|cart|package|gift|truck|discount|receipt|invoice|tag|ticket|credit|cash|coin|wallet|building-store)(-|$)/.test(n)) return ['暮らし・道具','買い物・支払い'];
      return categoryMap[icon.category] ?? ['操作・状態','操作・設定'];
    }
    const families = new Map(), rowByIcon = {...next.matrix?.rowByIcon};
    for (const s of next.sections) for (const f of s.families) for (const id of f.ids) {
      const icon=byId.get(id), n=name(id);
      let key=f.ids[0];
      // Direction tokens are removed together, retaining all shape and stroke qualifiers.
      if (icon.category === '矢印' || /^(circle|square)-(arrow|chevron|chevrons|caret|open-arrow)-/.test(n)) {
        const tokens=n.split('-'), directions=tokens.filter(t=>/^(up|down|left|right|top|bottom|horizontal|vertical|ne|nw|se|sw)$/.test(t));
        key='arrow-family:'+tokens.filter(t=>!directions.includes(t) && t!=='2').join('-');
        rowByIcon[id]=directions.join('-') || 'base';
      } else {
        // A numbered alternative with its own off form is a separate silhouette.
        const match=n.match(/^(.*)-2(?:-|$)/), root=match?.[1];
        if (root && known.has(prefix+root) && icon.category !== '数字' && known.has(prefix+root+'-2-off')) {
          key=prefix+root+'-2';
          rowByIcon[id]=n===root+'-2'?'base':n.slice((root+'-2-').length);
        } else if (/-2$/.test(n) && known.has(prefix+n.slice(0,-2)) && icon.category !== '数字') {
          key=prefix+n.slice(0,-2); rowByIcon[id]='base';
        }
      }
      if (!families.has(key)) families.set(key,[]);
      families.get(key).push(id);
    }
    const sections=new Map();
    for (const [key,ids] of families) {
      // Prefer an unmodified representative when it exists.
      if (ids.includes(key)) ids.splice(0,0,...ids.splice(ids.indexOf(key),1));
      const [category,label]=sectionFor(byId.get(ids[0])), sectionKey=category+'/'+label;
      if (!sections.has(sectionKey)) sections.set(sectionKey,{id:'review-'+sections.size,name:label,category,families:[]});
      sections.get(sectionKey).families.push({ids});
    }
    next.sections=[...sections.values()];
    next.categories=[...new Set(next.sections.map(s=>s.category))];
    next.matrix={...next.matrix,rowByIcon};
    next.classificationReview=1;
    api.validate(next,icons);
    return next;
  };
  api.refineClassificationOnce = function (layout, icons) {
    if (layout.classificationConsistency === 1) return layout;
    const next=JSON.parse(JSON.stringify(layout)), prefix='tabler:outline:',
      byId=new Map(icons.map(i=>[i.id,i])), known=new Set(byId.keys()),
      name=id=>id.slice(prefix.length), rows={...next.matrix?.rowByIcon};
    const modifiers=['off','lock','shield','sparkles','sparkle','spark','check','x','plus','minus','cancel','search','heart','star','bolt','exclamation','question','info','cog','settings','code','key','pin','share','pause','play','dollar','flame','edit','scan','ai','discount'];
    const rank=n=>n==='base'?0:n==='off'?1000:modifiers.includes(n)?10+modifiers.indexOf(n):500;
    const sections=new Map();
    function context(icon, fallback) {
      const n=icon.name;
      if (/^(camera|photo|polaroid|aperture|exposure|focus|viewfinder)(-|$)/.test(n)) return ['表現','写真'];
      if (/^(badge|badges)(-2)?-(2k|4k|8k|3d|hd|sd|uhd|cc|ad|ar|vo|vr)(-|$)/.test(n) || /^(video|movie|player|clapperboard)(-|$)/.test(n)) return ['表現','映像'];
      if (/^(music|volume|headphone|microphone|playlist)(-|$)/.test(n)) return ['表現','音楽'];
      const labels={
        '日時・予定':'日時','ゲーム・遊び':'ゲーム','会話・連絡':'通信','食べ物・飲み物':'飲食',
        '人物・ジェスチャー':'人物','運動・スポーツ':'スポーツ','文章・書式':'書式',
        '制作・道具':'制作','文書・ファイル':'文書','音楽・再生':'音楽',
        '画面・レイアウト':'画面','写真・画像':'写真','操作・設定':'操作','リンク・共有':'共有',
        'コード・開発':'開発','確認・警告':'通知','機器・接続':'機器','医療・健康':'医療',
        '建物・施設':'建物','自然・植物':'植物','矢印・移動':'矢印','交通・乗り物':'交通',
        '天体・星座':'天文','衣類・洗濯':'衣類','地図・案内':'地図','通貨・支払い':'通貨',
        '天気・気候':'天気','動物・生き物':'動物','買い物・商品':'買い物',
        '文字・記号':'文字','数学・論理':'数学','電気・回路':'電気','グラフ・可視化':'グラフ',
        '描画・色':'描画','生活用品・道具':'道具','配置・図形編集':'配置','買い物・支払い':'買い物',
        'バッジ・認証':'認証'
      };
      let label=labels[fallback.name]??fallback.name;
      if (fallback.name==='記号・マーク') {
        label=/^(biohazard|radioactive)/.test(n)?'通知':/^(copyright|copyleft|registered|trademark|servicemark)/.test(n)?'認証':/^(rating|badge)/.test(n)?'認証':/^(recycle)/.test(n)?'環境':'文化';
      }
      const information=new Set(['通信','コンピューター','セキュリティ','データベース','書式','文書','画面','操作','共有','開発','通知','機器','バージョン管理','グラフ','認証','権利']);
      let category=information.has(label)?'情報': ['写真','音楽','映像','制作','描画','配置','ブランド'].includes(label)?'表現': ['人物','表情','動物'].includes(label)?'生命': ['医療','植物','天文','天気','電気','数学','環境'].includes(label)?'科学': ['交通','地図','建物'].includes(label)?'地理': ['図形','数字','文字'].includes(label)?'形状':'生活';
      return [category,label];
    }
    for (const section of next.sections) for (const family of section.families) {
      const partitions=new Map();
      for (const id of family.ids) {
        const n=name(id);
        // Each silhouette with its own off icon owns its descendants.
        const silhouettes=[...new Set(family.ids.filter(candidate=>candidate.endsWith('-off')).map(candidate=>candidate.slice(0,-4)))];
        const roots=silhouettes.filter(candidate=>id===candidate || n.startsWith(name(candidate)+'-'));
        roots.sort((a,b)=>b.length-a.length);
        const root=roots[0]??family.ids[0], key=root+'|'+context(byId.get(id),section).join('/');
        if (!partitions.has(key)) partitions.set(key,[]);
        partitions.get(key).push(id);
      }
      for (const [partition,ids] of partitions) {
        const root=partition.split("|")[0], key=ids.includes(root)?root:ids[0];
        for (const id of ids) {
          const n=name(id), base=name(key), ending=modifiers.find(m=>n.endsWith('-'+m));
          // Common decorations must stay visible even when previously folded into other.
          if (id===key) rows[id]='base';
          else if (ending) rows[id]=ending;
          else if (n===base+'-2' && !known.has(id+'-off') && byId.get(id).category!=='数字') rows[id]='base';
        }
        ids.sort((a,b)=>rank(rows[a]??'other')-rank(rows[b]??'other') || name(a).localeCompare(name(b),'en',{numeric:true}));
        if (ids.includes(key)) ids.unshift(...ids.splice(ids.indexOf(key),1));
        const [category,label]=context(byId.get(key),section), sk=category+'/'+label;
        if (!sections.has(sk)) sections.set(sk,{id:'consistent-'+sections.size,name:label,category,families:[]});
        sections.get(sk).families.push({ids});
      }
    }
    const categoryOrder=['情報','表現','生活','生命','地理','科学','形状'];
    next.sections=[...sections.values()].sort((a,b)=>categoryOrder.indexOf(a.category)-categoryOrder.indexOf(b.category)||a.name.localeCompare(b.name,'ja'));
    for (const s of next.sections) s.families.sort((a,b)=>name(a.ids[0]).localeCompare(name(b.ids[0]),'en',{numeric:true}));
    next.categories=categoryOrder;
    next.matrix={...next.matrix,rowByIcon:rows, visibleModifiers:modifiers,
      smallRowMembers:(next.matrix?.smallRowMembers??[]).filter(id=>!modifiers.includes(id))};
    next.classificationConsistency=1;
    api.validate(next,icons);
    return next;
  };
  api.reviewSemanticsOnce = function(layout, icons) {
    if (layout.semanticReview === 1) return layout;
    const next=JSON.parse(JSON.stringify(layout)), all=new Map(icons.map(i=>[i.id,i])), prefix='tabler:outline:', rows={...next.matrix?.rowByIcon}, sections=new Map();
    const dest=(n,s)=> {
      if (/^window(?:-off)?$/.test(n)) return ['地理','建物'];
      if (/^window-(maximize|minimize)/.test(n)) return ['情報','画面'];
      if (/^shield(?:-|$)/.test(n)) return ['生活','武具'];
      if (/^(wifi|network|router|wireless|bluetooth|world-www)(-|$)/.test(n)) return ['情報','ネットワーク'];
      if (/^(topology|binary-tree|hierarchy|sitemap)(-|$)/.test(n)) return ['情報','構造'];
      if (/^(binary|http|code|terminal)(-|$)/.test(n)) return ['情報','開発'];
      if (/^(device-gamepad|device-nintendo|playstation|xbox|brand-xbox|brand-playstation|console)(-|$)/.test(n)) return ['生活','ゲーム'];
      if (/^(signal|antenna-bars)(-|$)/.test(n)) return ['情報','通信信号'];
      if (/^(cpu|gpu|circuit|circuitry|device-sim|device-sd-card|device-usb|usb|plug|connector|chip)(-|$)/.test(n)) return ['情報','部品'];
      if (/^(antenna|satellite-dish)(-|$)/.test(n)) return ['情報','通信機器'];
      if (/^(device-computer-camera|device-3d-camera|device-camera|device-cctv)(-|$)/.test(n)) return ['表現','写真'];
      if (/^(device-airpods|device-speaker|device-audio|headphones)(-|$)/.test(n)) return ['表現','音響'];
      if (/^(device-tv|device-projector)(-|$)/.test(n)) return ['表現','映像'];
      if (/^(device-watch)(-|$)/.test(n)) return ['生活','時計'];
      if (/^(device-mobile|device-tablet|device-ipad|device-laptop|device-desktop|device-imac|devices|device-pc|keyboard|mouse)(-|$)/.test(n)) return ['情報','端末'];
      if (/^(device|devices)(-|$)/.test(n)) return ['情報','機器'];
      if (/^align-(box-)?(left|right|center|top|bottom|middle)/.test(n)) return ['表現','配置'];
      if (s.name==='コンピューター') return ['情報','開発'];
      return [s.category,s.name];
    };
    let align=new Map();
    for(const s of next.sections) for(const f of s.families) for(const id of f.ids) {
      const n=all.get(id).name, [category,label]=dest(n,s), sk=category+'/'+label;
      if(!sections.has(sk)) sections.set(sk,{id:'semantic-'+sections.size,name:label,category,families:[]});
      const target=sections.get(sk);
      let key=f.ids[0];
      if (/^align-(box-)?(left|right|center|top|bottom|middle)/.test(n)) {
        const shape=n.startsWith('align-box-')?'align-box':'align';
        key=prefix+shape; rows[id]=n.slice(shape.length+1);
      }
      const mapkey=sk+'|'+key;
      if(!align.has(mapkey)) { const family={ids:[]}; align.set(mapkey,family);target.families.push(family); }
      align.get(mapkey).ids.push(id);
    }
    for(const s of sections.values()) for(const f of s.families) {
      if(f.ids.length && !f.ids.some(id=>rows[id]==='base')) rows[f.ids[0]]='base';
    }
    next.sections=[...sections.values()];
    next.matrix={...next.matrix,rowByIcon:rows};
    next.semanticReview=1;
    api.validate(next,icons);
    return next;
  };
  api.auditMeaningsOnce = function(layout, icons) {
    if(layout.meaningAudit===1) return layout;
    const next=JSON.parse(JSON.stringify(layout)), byId=new Map(icons.map(i=>[i.id,i])), sections=new Map();
    const rules=[
      [/^(armchair|bath|desk|pillow|podium|rocking-chair|sofa|chair|bed|fence|door|wall|window)(-|$)/,'生活','家具'],
      [/^(air-conditioning|blender|fridge|lawn-mower|vacuum-cleaner|shredder|microwave|cooker|iron|ironing)(-|$)/,'生活','家電'],
      [/^(fire-extinguisher|lifebuoy|first-aid|sos|emergency)(-|$)/,'生活','防災'],
      [/^(sword|swords|axe|archery-arrow|bow|trident|helmet)(-|$)/,'生活','武具'],
      [/^(piano|guitar|clef|metronome|music|microphone|headset|volume|speakerphone)(-|$)/,'表現','音楽'],
      [/^(video|movie|player|capture|aspect-ratio|picture-in-picture|subtitles|keyframe|rewind|shareplay)(-|$)/,'表現','映像'],
      [/^(camera|photo|aperture|exposure|focus|viewfinder|polaroid|lens|hdr|panorama|screenshot)(-|$)/,'表現','写真'],
      [/^(comet|meteor|moon|planet|solar-system|galaxy|universe|orbit|orbits|star|stars|sun|sunrise|sunset|telescope|zodiac)(-|$)/,'科学','天文'],
      [/^(alien|bat|butterfly|dragon|fish|cat|dog|deer|horse|pig|snail|spider|paw)(-|$)/,'生命','動物'],
      [/^(flame|fire|candle|lighter|matchstick)(-|$)/,'生活','火'],
      [/^(mountain|iceberg|volcano|beach|flood|tree|trees|wood|seedling|plant|flower|leaf|acorn|cactus|cannabis|clover|twig)(-|$)/,'科学','自然'],
      [/^(trash|recycle|vacuum-cleaner|toilet-paper)(-|$)/,'生活','清掃'],
      [/^(building-store|cash|coin|credit-card|invoice|receipt|discount|shopping|basket|wallet|transaction)(-|$)/,'生活','買い物'],
      [/^(barcode|qrcode|nfc|wifi|bluetooth|network|router|access-point|broadcast)(-|$)/,'情報','通信'],
      [/^(battery|power|recharging|charging-pile|solar-panel|plug|usb|outlet|electric|circuit)(-|$)/,'科学','電気'],
      [/^(json|csv|html|sql|toml|svg|pdf|png|jpg|gif|bmp|txt|zip|file-type)(-|$)/,'情報','ファイル'],
      [/^(bell|notification|alert|urgent)(-|$)/,'情報','通知'],
      [/^(clock|calendar|alarm|hourglass|stopwatch|time-duration|timezone|hours)(-|$)/,'生活','日時'],
      [/^(link|unlink|external-link|share)(-|$)/,'情報','共有'],
      [/^(eye|view|search|zoom|filter)(-|$)/,'情報','検索'],
      [/^(copyright|copyleft|creative-commons|license|registered|servicemark|trademark|reserved|free-rights|no-copyright|no-derivatives)(-|$)/,'情報','権利'],
      [/^(key|lock|password|fingerprint|firewall|auth|face-id)(-|$)/,'情報','認証'],
      [/^(mood|thumb|hand|user|users|man|woman|friends|gender)(-|$)/,'生命','人物'],
      [/^(rocket|satellite|plane|helicopter|car|bus|train|ship|bike|truck|motorbike|scooter|submarine|tank|tractor)(-|$)/,'地理','交通'],
      [/^(badge-(2k|3k|3d|4k|8k|hd|sd|uhd|cc|vo)|badge-2-(2k|3d|hd|sd))/,'表現','映像'],
      [/^(command|option|alt|keyboard|backspace|space|tab)(-|$)/,'情報','入力'],
    ];
    for(const s of next.sections) for(const f of s.families) {
      const name=byId.get(f.ids[0]).name, rule=rules.find(([re])=>re.test(name));
      const category=rule?.[1]??s.category,label=rule?.[2]??s.name,key=category+'/'+label;
      if(!sections.has(key)) sections.set(key,{id:'audit-'+sections.size,name:label,category,families:[]});
      sections.get(key).families.push(f);
    }
    next.sections=[...sections.values()];next.meaningAudit=1;api.validate(next,icons);return next;
  };
  // Match the complete icon ID so that, for example, a WC badge and a military
  // badge can have different destinations even if they shared a family before.
  api.applyReviewedCatalog = function (layout, icons, catalog) {
    if (layout.catalogRevision === 1) return layout;
    const next = JSON.parse(JSON.stringify(layout));
    const destination = new Map();
    for (const [path, names] of Object.entries(catalog)) {
      for (const name of names.trim().split(/\s+/)) {
        const id = "tabler:outline:" + name;
        if (destination.has(id)) throw Error("分類が重複しています: " + name);
        destination.set(id, path);
      }
    }

    const sections = new Map();
    const families = new Map();
    const signals = next.matrix?.rowByIcon ?? {};
    for (const source of next.sections) {
      for (const family of source.families) {
        for (const id of family.ids) {
          const path = destination.get(id);
          if (!path) throw Error("アイコンの分類がありません: " + id);
          if (!sections.has(path)) {
            const [category, name] = path.split("/");
            sections.set(path, {id: "catalog-" + sections.size, category, name, families: []});
          }
          const name = id.slice("tabler:outline:".length);
          const mobileSignal = name.startsWith("signal-");
          const key = path + "/" + (mobileSignal ? "cellular-standard" : family.ids[0]);
          if (!families.has(key)) {
            const group = {ids: []};
            families.set(key, group);
            sections.get(path).families.push(group);
          }
          families.get(key).ids.push(id);
          if (mobileSignal) signals[id] = name.slice("signal-".length);
        }
      }
    }
    const cellular = families.get("情報/ネットワーク/cellular-standard");
    if (cellular) cellular.ids.sort((a,b) => a.localeCompare(b, "en", {numeric:true}));
    next.sections = [...sections.values()].sort((a,b) =>
      a.category.localeCompare(b.category, "ja") || a.name.localeCompare(b.name, "ja"));
    next.categories = [...new Set(next.sections.map(s => s.category))];
    next.matrix = {...next.matrix, rowByIcon: signals};
    next.catalogRevision = 1;
    api.validate(next, icons);
    return next;
  };
  // Revision 1 stored a separate piece of each family in each catalog section.
  // Only rejoin pieces that still match that partition. Keep hand-built families.
  api.shareCatalogFamilies = function (layout, reference, catalog) {
    if (layout.catalogRevision === 2) return layout;
    const next = JSON.parse(JSON.stringify(layout));
    const locations = new Map();
    for (const section of next.sections) {
      for (const family of section.families) {
        for (const id of family.ids) locations.set(id, { section, family });
      }
    }
    const paths = new Map();
    for (const [path, names] of Object.entries(catalog))
      for (const name of names.trim().split(/\s+/))
        paths.set("tabler:outline:" + name, path);

    for (const section of reference.sections) for (const original of section.families) {
      const partitions = new Map();
      for (const id of original.ids) {
        const path = paths.get(id);
        if (!partitions.has(path)) partitions.set(path, []);
        partitions.get(path).push(id);
      }
      if (partitions.size < 2) continue;
      const untouched = [...partitions.values()].every(ids => {
        const family = locations.get(ids[0])?.family;
        return family?.ids.length === ids.length && ids.every(id => locations.get(id)?.family === family);
      });
      if (!untouched) continue;
      const head = locations.get(original.ids[0]);
      const others = new Set();
      const joined = [];
      for (const ids of partitions.values()) {
        const piece = locations.get(ids[0]);
        joined.push(...piece.family.ids);
        if (piece.family === head.family) continue;
        piece.section.families.splice(piece.section.families.indexOf(piece.family), 1);
        if (piece.section !== head.section) others.add(piece.section.id);
      }
      const reordered = [...partitions.values()].some(ids =>
        ids.some((id, i) => locations.get(id).family.ids[i] !== id));
      head.family.ids = reordered ? joined : [...original.ids];
      head.family.extraSections = [...others];
    }
    next.catalogRevision = 2;
    return next;
  };
  api.familyViews = function (layout) {
    const result = new Map(layout.sections.map(s => [s.id, [...s.families]]));
    for (const section of layout.sections) for (const family of section.families)
      for (const id of family.extraSections ?? [])
        if (id !== section.id) result.get(id)?.push(family);
    return result;
  };
  api.placeInMatrix = function (layout, source, base, row) {
    const target = layout.sections.find((s) =>
      s.families.some((f) => f.ids[0] === base),
    );
    if (!target) return layout;
    let next = api.move(
      layout,
      { ...source, kind: "member" },
      { section: target.id, id: base, merge: true },
    );
    next = JSON.parse(JSON.stringify(next));
    next.matrix = {
      ...next.matrix,
      rowByIcon: { ...next.matrix?.rowByIcon, [source.id]: row },
      heldInOther: (next.matrix?.heldInOther ?? []).filter(id=>id!==source.id),
    };
    next.matrix.rows = api.matrix(next).allRows;
    return next;
  };
})(typeof window !== "undefined" ? window : this);

(function (root) {
  const api =
    typeof module !== "undefined" && module.exports
      ? module.exports
      : root.IconPickerOrganizer;
  api.matrixGeometry = function (view) {
    const aggregate = new Map();
    for (const row of view.rows)
      for (const id of row.members ?? []) aggregate.set(id, row.id);
    const maxima = new Map();
    for (const base of view.bases) {
      const counts = new Map();
      for (const id of base.ids) {
        const raw = view.rowFor(id, base.id),
          row = aggregate.get(raw) ?? raw;
        counts.set(row, (counts.get(row) ?? 0) + 1);
      }
      for (const [row, n] of counts)
        maxima.set(row, Math.max(maxima.get(row) ?? 0, n));
    }
    const heights = view.rows.map((r) =>
        Math.max(48, Math.ceil((maxima.get(r.id) ?? 0) / 3) * 24 + 12),
      ),
      tops = [];
    let height = 44;
    for (const h of heights) {
      tops.push(height);
      height += h;
    }
    return { columnWidth: 96, heights, tops, height };
  };
})(typeof window !== "undefined" ? window : this);

(function (root) {
  const api = typeof module !== "undefined" && module.exports ? module.exports : root.IconPickerOrganizer;
  api.prepareLayout = function (existing, icons, groups, catalog) {
function legacyLayout(existing) {
  let layout = api.curateClassificationOnce(existing, icons);
  layout = api.refineClassificationOnce(layout, icons);
  layout = api.reviewSemanticsOnce(layout, icons);
  return api.auditMeaningsOnce(layout, icons);
}
function prepareLegacyLayout(existing) {
  if (existing.catalogRevision >= 2) {
    for (const section of existing.sections) for (const family of section.families) delete family.extraSections;
    existing.catalogRevision = 3;
    return existing;
  }
  const reference = legacyLayout(existing.catalogRevision === 1
    ? api.initial(icons, groups) : existing);
  const categorized = existing.catalogRevision === 1 ? existing :
    api.applyReviewedCatalog(api.groupSmallRowsOnce(api.resortRowsOnce(api.initializeCountOrder(reference))), icons, catalog);
  const shared=api.shareCatalogFamilies(categorized, reference, catalog);
  for(const section of shared.sections)for(const family of section.families)delete family.extraSections;
  shared.catalogRevision=3;
  return shared;
}
function prepareLayout(existing) {
  const next = prepareLegacyLayout(existing);
  if (next.sections.some(s => s.id === "unclassified") && next.matrix?.baseRowOrder) return next;
  const result = structuredClone(next);
  if (!result.sections.some(s => s.id === "unclassified"))
    result.sections.push({id:"unclassified",name:"無分類",category:"",families:[]});
  result.matrix = {...result.matrix, baseRowOrder: result.matrix?.baseRowOrder ?? api.matrix(result).bases.map(b => b.id)};
  return result;
}
    return prepareLayout(existing);
  };
})(typeof window !== "undefined" ? window : this);
