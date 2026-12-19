const host = window.IconPickerHost,
  M = IconPickerOrganizer,
  icons = IconPickerIcons.icons;
const $ = (id) => document.getElementById(id),
  byId = new Map(icons.map((i) => [i.id, i]));
let layout,
  undo = [],
  redo = [],
  expanded = new Set(),
  drag,
  revision = 0,
  selectedIds = new Set(),
  modifierPicker,
  selectionAnchor;
const collapsedLooks = new Set();
const recentIcons = new Set(IconPickerIcons.recentIds);
const collapsedRecent = new Set();
const recentOnly = $("recentOnly");
if (recentOnly) {
  recentOnly.disabled = !recentIcons.size;
  recentOnly.checked = !recentOnly.disabled && new URLSearchParams(location.search).get("new") === "1";
  $("recentFilter").hidden = !recentIcons.size;
  $("recentFilterLabel").textContent = "追加があるグループのみ（" + recentIcons.size + "個）";
  recentOnly.onchange = () => {
    if (location.protocol === "http:" || location.protocol === "https:") {
      const url = new URL(location.href);
      if (recentOnly.checked) url.searchParams.set("new", "1");
      else url.searchParams.delete("new");
      history.replaceState(history.state, "", url);
    }
    if (layout) render();
  };
}
const editors = IconPickerEditors({getSelectedIds:()=>[...selectedIds],getLayout:()=>layout,commit:next=>commit(next),chooseModifierIcon:(row,anchor,after)=>openModifierPicker(row,anchor,after),choosePairedIcon:openPairedIconPicker,choosePairMark:openPairMarkPicker});
const el = (tag, text, cls) => {
  const n = document.createElement(tag);
  if (text) n.textContent = text;
  if (cls) n.className = cls;
  return n;
};
function svg(id) {
  const n = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  n.setAttribute("viewBox", "0 0 24 24");
  n.setAttribute("aria-hidden", "true");
  for (const [tag, attrs] of byId.get(id).nodes) {
    const p = document.createElementNS(n.namespaceURI, tag);
    for (const [k, v] of Object.entries(attrs)) p.setAttribute(k, v);
    n.append(p);
  }
  return n;
}
let sectionIconDialog;
function sectionIconButton(kind, key, name, icon) {
  if (!icon) return null;
  const control = button("", () => openSectionIconEditor(kind,key,name,icon.id,control));
  control.type = "button";
  control.className = "section-icon-edit";
  control.dataset.sectionIconKind = kind;
  control.dataset.sectionIconTarget = key;
  control.title = "「" + name + "」のアイコンを変更";
  control.setAttribute("aria-label",control.title);
  control.setAttribute("aria-haspopup","dialog");
  const glyph = svg(icon.id);
  glyph.classList.add("section-symbol");
  glyph.dataset.sectionIcon = icon.id;
  control.append(glyph);
  return control;
}
function openSectionIconEditor(kind, key, name, current, anchor) {
  const fromOutline = anchor.closest("#organizerOutline")!==null;
  const dialog = el("dialog", null, "section-icon-dialog");
  sectionIconDialog = dialog;
  const title = el("h1", "「" + name + "」のアイコン");
  title.id = "section-icon-title";
  dialog.setAttribute("aria-labelledby",title.id);

  const label = el("label","アイコンを検索");
  label.htmlFor = "section-icon-search";
  const search = el("input");
  search.id = "section-icon-search";
  search.type = "search";
  search.placeholder = "名前やキーワード…";
  search.autofocus = true;
  const status = el("p",null,"section-icon-result-status");
  status.setAttribute("role","status");
  const results = el("div",null,"section-icon-results");
  const actions = el("div",null,"section-icon-actions");
  const more = button("もっと表示",()=>{
    const firstNew = matches[cursor]?.id;
    append();
    if (firstNew) [...results.children].find(node=>node.dataset.icon===firstNew)?.focus();
  });
  const reset = button("既定のアイコンに戻す",()=>choose());
  const close = button("キャンセル",()=>dialog.close());
  const overrides = layout.categoryIcons ?? {};
  reset.hidden = kind==="category" ? !Object.hasOwn(overrides,key)
    : !layout.sections.find(section=>section.id===key)?.iconId;
  actions.append(more,reset,close);
  dialog.append(title,label,search,status,results,actions);
  let matches=[],cursor=0;
  function append() {
    for (const icon of matches.slice(cursor,cursor+48)) {
      const option = button("",()=>choose(icon.id));
      option.type = "button";
      option.dataset.icon = icon.id;
      option.setAttribute("aria-pressed",String(icon.id===current));
      option.append(svg(icon.id),el("span",icon.name));
      results.append(option);
    }
    cursor = results.children.length;
    more.hidden = cursor>=matches.length;
    status.textContent = matches.length ? matches.length+"件中 "+cursor+"件を表示" : "一致するアイコンがありません";
  }
  function draw() {
    const query=search.value.trim().toLowerCase();
    const words=query.split(/\s+/).filter(Boolean);
    matches=icons.filter(icon=>words.every(word=>icon.search.includes(word)));
    const first = matches.findIndex(icon=>query ? icon.name===query : icon.id===current);
    if (first>0) matches.unshift(...matches.splice(first,1));
    cursor=0;
    results.replaceChildren();
    results.scrollTop=0;
    append();
  }
  function choose(id) {
    const next = structuredClone(layout);
    if (kind==="category") {
      if (id) next.categoryIcons={...next.categoryIcons,[key]:id};
      else if (next.categoryIcons) {
        delete next.categoryIcons[key];
        if (!Object.keys(next.categoryIcons).length) delete next.categoryIcons;
      }
    } else {
      const section = next.sections.find(item=>item.id===key);
      if (!section) { dialog.close(); return; }
      if (id) section.iconId=id;
      else delete section.iconId;
    }
    dialog.close();
    commit(next);
    if (!anchor.isConnected) {
      const candidates = [...document.querySelectorAll(".section-icon-edit")].filter(node=>
        node.dataset.sectionIconKind===kind && node.dataset.sectionIconTarget===key);
      (candidates.find(node=>Boolean(node.closest("#organizerOutline"))===fromOutline) ?? candidates[0])?.focus();
    }
  }
  dialog.addEventListener("close",()=>{
    if (sectionIconDialog===dialog) sectionIconDialog=undefined;
    dialog.remove();
  },{once:true});
  search.oninput=draw;
  draw();
  document.body.append(dialog);
  dialog.showModal();
}
function save() {
  revision++;
  $("status").textContent = "保存中…";
  host.postMessage({ type: "save", layout, revision });
}
function commit(next) {
  try {
    next = IconPickerVariants.reconcile(layout,next);
    next = M.keepNewModifiersInOther(layout,next);
    M.validate(next, icons);
    IconPickerVariants.validate(next);
  } catch (error) {
    $("status").textContent=String(error);
    return;
  }
  if (JSON.stringify(next) === JSON.stringify(layout)) return;
  undo.push(layout);
  if (undo.length > 80) undo.shift();
  redo = [];
  layout = next;
  save();
  render();
}
function button(text, fn) {
  const n = el("button", text);
  n.onclick = fn;
  return n;
}
function draggable(node, source) {
  node.draggable = true;
  node.ondragstart = (e) => {
    if (e.target !== node && e.target.closest?.('[draggable="true"]') !== node)
      return;
    if (source.id && node.dataset.selectIds && !selectedIds.has(source.id)) {
      selectedIds = new Set(JSON.parse(node.dataset.selectIds));
      updateSelection();
    }
    hideMatrixPreview();
    drag = { ...source };
    if (!source.fromPair && source.id && selectedIds.has(source.id))
      drag.selected = [...selectedIds];
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", source.id ?? source.section);
    node.classList.add("dragging");
    e.stopPropagation();
  };
  node.ondragend = () => {
    drag = undefined;
    document
      .querySelectorAll(
        ".drop-before,.drop-after,.drop-merge,.drop-section,.dragging,.drop-category-before,.drop-category-after",
      )
      .forEach((n) =>
        n.classList.remove(
          "drop-before",
          "drop-after",
          "drop-merge",
          "drop-section",
          "dragging",
          "drop-category-before",
          "drop-category-after",
        ),
      );
  };
}
function droppable(node, target, card = false) {
  node.ondragover = (e) => {
    if (!drag) return;
    e.preventDefault();
    e.stopPropagation();
    node.classList.remove("drop-before", "drop-after", "drop-merge");
    if (card) {
      const r = node.getBoundingClientRect(),
        x = (e.clientX - r.left) / r.width;
      node.classList.add(
        x < 0.22 ? "drop-before" : x > 0.78 ? "drop-after" : "drop-merge",
      );
    } else node.classList.add("drop-section");
  };
  node.ondragleave = (e) => {
    if (!node.contains(e.relatedTarget))
      node.classList.remove(
        "drop-before",
        "drop-after",
        "drop-merge",
        "drop-section",
      );
  };
  node.ondrop = (e) => {
    if (!drag) return;
    e.preventDefault();
    e.stopPropagation();
    let destination = { ...target };
    if (drag.kind === "section") {
      const r = node.getBoundingClientRect();
      destination.after = e.clientY > r.top + r.height / 2;
    }
    if (card) {
      const r = node.getBoundingClientRect(),
        x = (e.clientX - r.left) / r.width;
      destination.merge = x >= 0.22 && x <= 0.78;
      destination.after = x > 0.78;
    }
    commit(moveIcons(layout, drag, destination));
    drag = undefined;
  };
}
let activeScreen = "sections";
const skippedChanges=new Set();
function renderChangeReview() {
  const root=$("changeReview");
  const V=IconPickerVariants;
  const pending=[];
  const matrix=M.matrix(layout);
  const displayedRows=new Set(matrix.rows.flatMap(row=>row.singleton ? row.members ?? [] : [row.id]));
  const held=new Set(layout.matrix?.heldInOther ?? []);
  for(const {families} of layout.sections)for(const family of families) {
    for(const appearance of V.appearances(family)) {
      const original=V.appearanceOriginal(layout,family,appearance);
      for(const id of appearance.ids) {
        const row=matrix.rowFor(id,family.ids[0]);
        const inDifferenceTable=displayedRows.has(row) || row==="other" || held.has(id);
        const movedToPair=M.pairedWith(layout,id).includes(layout.matrix?.movedToPair?.[id]);
        if(id!==original && row!=="base" && row!=="off" && !id.endsWith("-off") &&
          inDifferenceTable && !movedToPair && !V.hasDirectionalPlacement(layout,family,id) && !V.hasNumericValue(layout,family,id) &&
          !V.appearanceChangeKind(layout,IconPickerIcons,family,appearance,id,row)) {
          pending.push({id,original});
        }
      }
    }
  }
  const item=pending.find(entry=>!skippedChanges.has(entry.id));
  const heading=el("h2","未判定の差分");
  const progress=el("p","残り "+pending.length.toLocaleString("ja-JP")+" 件");
  progress.setAttribute("role","status");
  root.replaceChildren(heading,progress);
  if(!item) {
    root.append(el("p",pending.length ? "スキップした差分が残っています。" : "すべての差分を判定しました。"));
    if(pending.length)root.append(button("スキップした差分を確認",()=>{
      skippedChanges.clear();
      renderChangeReview();
    }));
    return;
  }
  const comparison=el("div",null,"review-comparison");
  for(const [label,id] of [["基本形",item.original],["判定する差分",item.id]]) {
    const picture=el("figure");
    picture.append(el("span",label),svg(id),el("figcaption",byId.get(id).name));
    comparison.append(picture);
  }
  const choices=el("div",null,"review-choices");
  for(const [kind,label] of Object.entries(V.changeKinds)) {
    choices.append(button(label,()=>{
      const next=structuredClone(layout);
      next.iconDetails={...next.iconDetails,[item.id]:{...next.iconDetails?.[item.id],changeKind:kind}};
      commit(next);
    }));
  }
  root.append(comparison,choices,button("あとで判定",()=>{
    skippedChanges.add(item.id);
    renderChangeReview();
  }));
}

function switchScreen(screen) {
  activeScreen = screen;
  document.body.dataset.organizerScreen = screen;
  $("showSections")?.setAttribute("aria-pressed", String(screen === "sections"));
  $("showMatrix")?.setAttribute("aria-pressed", String(screen === "matrix"));
  $("showReview")?.setAttribute("aria-pressed", String(screen === "review"));
  if($("changeReview"))$("changeReview").hidden=screen!=="review";
  if($("recentFilter"))$("recentFilter").hidden=screen!=="sections" || !recentIcons.size;
  const search=$("search");
  const label=screen==="matrix" ? "差分表を検索" : "分類一覧を検索";
  search.placeholder=label+"…";
  search.setAttribute("aria-label",label);
  hideMatrixPreview();
  if (screen === "sections") $("matrixCanvas")?.replaceChildren();
  if (layout) render();
}
if ($("showSections")) {
  $("showSections").onclick = () => switchScreen("sections");
  $("showMatrix").onclick = () => switchScreen("matrix");
  if($("showReview"))$("showReview").onclick=()=>switchScreen("review");
  document.body.dataset.organizerScreen = activeScreen;
}
function render() {
  if(activeScreen==="review") {
    renderChangeReview();
    $("undo").disabled=!undo.length;
    $("redo").disabled=!redo.length;
    return;
  }
  if (activeScreen === "matrix" && $("showMatrix")) {
    $("sections").replaceChildren();
    renderMatrix();
    $("undo").disabled = !undo.length;
    $("redo").disabled = !redo.length;
    return;
  }
  const root = $("sections");
  root.replaceChildren();
  $("unclassifiedPanel")?.replaceChildren();
  const q = $("search").value.trim().toLowerCase();
  const filtered = recentIcons.size > 0 && recentOnly?.checked;
  const visibleSections = new Set();
  const visibleFamilies = M.familyViews(layout);
  if (filtered) $("expand").textContent = collapsedRecent.size ? "すべて展開" : "すべて折りたたむ";
  else $("expand").textContent = expanded.size ? "すべて折りたたむ" : "すべて展開";
  const owners = new Map(layout.sections.flatMap(s => s.families.map(f => [f,s.id])));
  for (const section of [...sectionsInOutlineOrder(), ...($("unclassifiedPanel") ? layout.sections.filter(s => s.id === "unclassified") : [])]) {
    const listed = visibleFamilies.get(section.id);
    const families = listed.filter(
      (f) =>
        (!filtered || f.ids.some(id => recentIcons.has(id))) &&
        (!q || section.name.toLowerCase().includes(q) ||
          f.ids.some((id) => byId.get(id).search.includes(q))),
    );
    if ((q || filtered) && !families.length) continue;
    visibleSections.add(section.id);
    const block = el("section", null, "organizer-section"),
      head = el("div", null, "section-head");
    block.dataset.section = section.id;
    const grip = el("span", "⠿", "section-grip");
    grip.title = "セクションをドラッグして並べ替え";
    draggable(grip, { kind: "section", section: section.id });
    const name = el("input");
    name.value = section.name;
    if (section.id === "unclassified") name.readOnly = true;
    name.setAttribute("aria-label", "セクション名");
    name.onchange = () => {
      if (!name.value.trim()) {
        name.value = section.name;
        return;
      }
      const next = structuredClone(layout);
      next.sections.find((s) => s.id === section.id).name = name.value.trim();
      commit(next);
    };
    const category = el(
      "span",
      section.category || "追加セクション",
      "category",
    );
    head.append(
      grip,
      ...(window.IconPickerSectionIcons ? [sectionIconButton("section",section.id,section.name,window.IconPickerSectionIcons.forSection(section,IconPickerIcons))] : []),
      name,
      category,
      el(
        "span",
        filtered ? "追加 " + families.reduce((n, f) => n + f.ids.filter(id => recentIcons.has(id)).length, 0) + "個"
          : listed.reduce((n, f) => n + f.ids.length, 0) + "個",
        "count",
      ),
    );
    if (!listed.length && section.id !== "unclassified")
      head.append(
        button("削除", () =>
          commit({
            ...layout,
            sections: layout.sections.filter((s) => s.id !== section.id),
          }),
        ),
      );
    droppable(head, { section: section.id });
    head.ondrop = (e) => {
      if (!drag) return;
      e.preventDefault();
      e.stopPropagation();
      commit(
        moveIcons(layout, drag, {
          section: section.id,
          after:
            drag.kind === "section" &&
            e.clientY >
              head.getBoundingClientRect().top +
                head.getBoundingClientRect().height / 2,
        }),
      );
      drag = undefined;
    };
    const grid = el("div", null, "families");
    droppable(grid, { section: section.id });
    for (const family of families) {
      const id = family.ids[0],
        icon = byId.get(IconPickerVariants.catalogRepresentative(layout,family)),
        card = el("article", null, "family-card");
      const owner = owners.get(family);
      card.dataset.icon = id;
      const representative = el("div", null, "representative");
      representative.append(svg(icon.id), el("span", family.label || icon.name, "icon-name"));
      const additions = family.ids.filter(id => recentIcons.has(id)).length;
      const open = filtered ? !collapsedRecent.has(id) : expanded.has(id);
      bindIconSelection(representative, family.ids);
      draggable(representative, { kind: "family", section: owner, id });
      if (family.ids.length > 1) {
        const toggle = button(
          (open ? "▾ " : "▸ ") + family.ids.length,
          () => {
            if (filtered) open ? collapsedRecent.add(id) : collapsedRecent.delete(id);
            else open ? expanded.delete(id) : expanded.add(id);
            render();
          },
        );
        toggle.setAttribute("aria-label", icon.name + "の同型");
        toggle.setAttribute("aria-expanded", String(open));
        representative.append(toggle);
      }
      const edit=button("⋯",()=>editors.family(id));
      edit.title="同型を編集";edit.setAttribute("aria-label","同型を編集");
      representative.append(edit);
      card.append(representative);
      if (additions) {
        const badgeRow = el("div", null, "recent-icon-row");
        badgeRow.append(el("span", family.ids.length === 1 ? "追加" : "追加 " + additions, "recent-icon-badge"));
        card.append(badgeRow);
      }
      droppable(card, { section: owner, id }, true);
      if (open && family.ids.length > 1) {
        const members = el("div", null, "members");
        for (const member of family.ids) {
          const item = el("div", null, "member");
          item.dataset.memberIcon = member;
          item.append(svg(member), el("span", byId.get(member).name));
          bindIconSelection(item, [member]);
          draggable(item, { kind: "member", section: owner, id: member });
          item.ondragover = (e) => {
            if (!drag) return;
            e.preventDefault();
            e.stopPropagation();
            const r = card.getBoundingClientRect(),
              x = (e.clientX - r.left) / r.width;
            if (x < 0.22 || x > 0.78) card.ondragover(e);
            else item.classList.add("drop-section");
          };
          item.ondragleave = () => {
            item.classList.remove("drop-section");
            card.classList.remove("drop-before", "drop-after", "drop-merge");
          };
          item.ondrop = (e) => {
            if (!drag) return;
            e.preventDefault();
            e.stopPropagation();
            const cardRect = card.getBoundingClientRect(),
              x = (e.clientX - cardRect.left) / cardRect.width;
            commit(
              moveIcons(
                layout,
                drag,
                x < 0.22 || x > 0.78
                  ? { section: owner, id, after: x > 0.78, merge: false }
                  : {
                      section: owner,
                      id: member,
                      member: true,
                      after:
                        e.clientY >
                        item.getBoundingClientRect().top +
                          item.getBoundingClientRect().height / 2,
                    },
              ),
            );
            drag = undefined;
          };

          const separate = button("↗", () =>
            commit(
              moveIcons(
                layout,
                { kind: "member", section: owner, id: member },
                { section: owner },
              ),
            ),
          );
          separate.title = "同型から外して独立させる";
          item.append(separate);
          if (recentIcons.has(member)) {
            item.classList.add("has-recent-icon");
            item.append(el("span", "追加", "recent-icon-badge"));
          }
          members.append(item);
        }
        card.append(members);
      }
      grid.append(card);
    }
    const zone = el(
      "div",
      "ここへドロップ：独立したグループとして配置",
      "section-drop",
    );
    droppable(zone, { section: section.id });
    grid.append(zone);
    block.append(head, grid);
    (section.id === "unclassified" && $("unclassifiedPanel") ? $("unclassifiedPanel") : root).append(block);
  }
  renderOutline(filtered ? visibleSections : undefined);
  if (filtered && !visibleSections.size) {
    const status = el("p", "条件に一致する追加アイコンはありません。", "recent-empty");
    status.setAttribute("role", "status");
    root.append(status);
  }
  if (!$("showMatrix")) renderMatrix();
  updateSelection();
  $("undo").disabled = !undo.length;
  $("redo").disabled = !redo.length;
}
$("search").oninput = () => {
  if (!layout) return;
  if (activeScreen==="matrix") $("matrixViewport").scrollTop=0;
  render();
};
document.addEventListener("keydown",event=>{
  if (sectionIconDialog?.open) return;
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase()==="f" && !modifierPicker && !document.querySelector(".editor-overlay")) {
    event.preventDefault();
    $("search").focus();
    $("search").select();
  }
});
$("add").onclick = () => {
  const id = "section-" + crypto.randomUUID();
  commit({
    ...layout,
    sections: [
      { id, name: "新しいセクション", category: "", families: [] },
      ...layout.sections,
    ],
  });
  const input = document.querySelector(
    `#sections [data-section="${id}"] input`,
  );
  input.focus();
  input.select();
};
$("undo").onclick = () => {
  if (!undo.length) return;
  editors.close();
  redo.push(layout);
  layout = undo.pop();
  save();
  render();
};
$("redo").onclick = () => {
  if (!redo.length) return;
  editors.close();
  undo.push(layout);
  layout = redo.pop();
  save();
  render();
};
$("expand").onclick = () => {
  if (recentOnly?.checked) {
    if (collapsedRecent.size) collapsedRecent.clear();
    else for (const {families} of layout.sections) {
      for (const family of families)
        if (family.ids.length > 1 && family.ids.some(id=>recentIcons.has(id))) collapsedRecent.add(family.ids[0]);
    }
    render();
    return;
  }
  const open = expanded.size === 0;
  expanded = new Set(
    open
      ? layout.sections.flatMap((s) =>
          s.families.filter((f) => f.ids.length > 1).map((f) => f.ids[0]),
        )
      : [],
  );
  $("expand").textContent = open ? "すべて折りたたむ" : "すべて展開";
  render();
};
$("export").onclick = () => host.postMessage({ type: "export", layout });
function prepareLayout(existing) {
  return M.prepareLayout(existing, icons, IconPickerIcons.groups, IconPickerClassification);
}
$("reset").onclick = () => {
  if (confirm("整理内容を初期分類に戻しますか？ 元に戻すこともできます。"))
    commit(prepareLayout(M.initial(icons, IconPickerIcons.groups)));
};
document.addEventListener("keydown", (e) => {
  if (sectionIconDialog?.open) return;
  if (e.target.matches("input,textarea")) return;
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
    e.preventDefault();
    $(e.shiftKey ? "redo" : "undo").click();
  }
});
window.addEventListener("message", (e) => {
  const m = e.data;
  if (m.type === "load") {
    try {
      layout = m.layout ?? M.initial(icons, IconPickerIcons.groups);
      M.validate(layout, icons);
      const ordered = prepareLayout(layout);
      const reordered = ordered !== layout;
      if (m.layout && reordered) undo.push(layout);
      layout = ordered;
      render();
      $("status").textContent = m.layout
        ? "整理内容を復元しました"
        : "初期分類";
      if (reordered) save();
    } catch (err) {
      $("status").textContent = String(err);
    }
  }
  if (m.type === "saved" && m.revision === revision)
    $("status").textContent = "保存済み";
  if (m.type === "error") $("status").textContent = m.message;
  if (m.type === "exported") $("status").textContent = "JSONを書き出しました";
});
if ($("matrixViewport")) {
  let frame;
  $("matrixViewport").onscroll = () => {
    if (frame) return;
    frame = requestAnimationFrame(() => { frame = undefined; renderMatrixCells(); });
  };
  if ($("sortMatrixRows")) $("sortMatrixRows").onclick = () => {
    if (!matrixView) renderMatrix();
    const next = structuredClone(layout);
    next.matrix = {...next.matrix, baseRowOrder:[...matrixView.groups]
      .sort((a,b) => b.score - a.score).map(entry => entry.base.id)};
    commit(next);
  };
  $("addModifier").onclick = () => {
    const next = structuredClone(layout),
      view = M.matrix(next),
      id = "custom-" + crypto.randomUUID();
    next.matrix = {
      ...next.matrix,
      rows: [{ id, label: "", symbol: "·" }, ...view.allRows],
      rowOrder: [id, ...view.allRows.map((r) => r.id)],
    };
    commit(next);
    $("matrixViewport").scrollLeft = 0;
    renderMatrixCells();
    const input = document.querySelector(`[data-modifier="${id}"]`);
    if (input) {
      input.focus();
      input.select();
    }
  };
  if (typeof ResizeObserver !== "undefined")
    new ResizeObserver(() => renderMatrixCells()).observe($("matrixViewport"));
}
host.postMessage({ type: "ready" });

let matrixView;
function renderMatrix() {
  if (!$("matrixViewport")) return;
  matrixView = M.matrix(layout);
  const pairs = layout.matrix?.pairedIcons ?? {};
  const searching=Boolean($("search").value.trim());
  const included = new Set(matrixView.bases.map(base=>base.id));
  for (const section of layout.sections) for (const family of section.families) {
    if (included.has(family.ids[0]) || !(searching && family.ids.length>1 || family.ids.some(id=>pairs[id]))) continue;
    matrixView.bases.push({id:family.ids[0], section:section.id, ids:family.ids});
  }
  const columnFor = new Map();
  for (const column of matrixView.rows)
    for (const id of column.members ?? [column.id]) columnFor.set(id, column.id);
  if ((layout.matrix?.heldInOther?.length ?? 0) && !matrixView.rows.some(row=>row.singleton))
    matrixView.rows.splice(2,0,{id:"__singletons__",singleton:true,members:[],label:"その他"});
  const otherIndex=matrixView.rows.findIndex(row=>row.singleton || row.id==="other");
  matrixView.rows.splice(otherIndex<0 ? matrixView.rows.length : otherIndex,0,{id:"__paired__",label:"対になる形"});
  const aggregate=matrixView.rows.find(row=>row.singleton)?.id;
  const held=new Set(layout.matrix?.heldInOther ?? []);
  const allFamilies=layout.sections.flatMap(section=>section.families);
  const familiesById=new Map(allFamilies.map(family=>[family.ids[0],family]));
  function entryFor(base,ids,appearance) {
    const family=familiesById.get(base.id);
    const cells=new Map();let score=0;
    for(const id of M.orderMatrixMembers(layout,base.id,ids)) {
      const raw=matrixView.rowFor(id,base.id);
      const column=raw!=="base" && held.has(id)?aggregate:columnFor.get(raw);
      const movedToPair=M.pairedWith(layout,id).includes(layout.matrix?.movedToPair?.[id]);
      if(movedToPair && (column===aggregate || column==="other"))continue;
      if(!cells.has(column))cells.set(column,[]);
      cells.get(column).push(id);
      if(raw!=="base" && raw!=="other" && column!=="__singletons__")score++;
    }
    const rowIds=new Set(ids);
    const original=appearance ? (appearance.basicIcon ?? ids[0]) : base.id;
    const displayedPairs=ids.flatMap(id=>M.pairedWith(layout,id)
      .filter(partner=>byId.has(partner) && (!rowIds.has(partner) ||
        (partner!==original && (id===original || id<partner))))
      .map(partner=>({id,partner})));
    cells.set("__paired__",displayedPairs);
    const maximum=Math.max(1,...[...cells.values()].map(values=>values.length));
    return {base,cells,score,appearance,height:Math.max(48,Math.ceil(maximum/2)*24+12)};
  }
  const groups=matrixView.bases.map(base=>{
    const family=familiesById.get(base.id);
    const parent=entryFor(base,base.ids);
    parent.family=family;
    return parent;
  });
  const order=layout.matrix?.baseRowOrder??[];
  const rank=entry=>{
    const index=order.findIndex(id=>entry.base.ids.includes(id));
    return index<0?order.length:index;
  };
  groups.sort((a,b)=>rank(a)-rank(b));
  matrixView.groups=groups;
  const words=$("search").value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const visibleGroups=words.length ? groups.filter(({base})=>{
    const ids=base.ids.flatMap(id=>[id,...M.pairedWith(layout,id)]);
    return ids.some(id=>words.every(word=>byId.get(id)?.search.includes(word)));
  }) : groups;
  matrixView.entries=[];
  for(const parent of visibleGroups) {
    const looks=IconPickerVariants.appearances(parent.family);
    const open=looks.length>1 && !collapsedLooks.has(parent.base.id);
    parent.groupHeader=open;
    if(!open)matrixView.entries.push(parent);
    else for(const look of looks) {
      const child=entryFor(parent.base,look.ids,look);
      child.family=parent.family;child.group=parent;
      matrixView.entries.push(child);
    }
  }
  let top = 56;
  for (const entry of matrixView.entries) { entry.top = top; top += entry.height; }
  matrixView.groupHeaders=visibleGroups.filter(group=>group.groupHeader).map(group=>{
    const children=matrixView.entries.filter(entry=>entry.group===group);
    return {...group,top:children[0].top,height:children.reduce((sum,entry)=>sum+entry.height,0)};
  });
  matrixView.totalHeight = top;
  renderMatrixCells();
}
function moveIcons(data, source, target) {
  const next = source.selected?.length
    ? M.moveSelected(data, source.selected, target)
    : M.move(data, source, target);
  if (!target.merge || !target.id || next === data) return next;
  const previousFamilies = data.sections.flatMap(section => section.families);
  const destination = next.sections.flatMap(section => section.families)
    .find(family => family.ids.includes(target.id));
  if (!destination) return next;

  const members = new Set(destination.ids);
  const original = previousFamilies.find(family => family.ids.includes(target.id));
  const incoming = previousFamilies.filter(family =>
    family !== original && family.ids.some(id => members.has(id)));
  if (!incoming.length) return next;

  const used = new Set();
  destination.appearances = [original, ...incoming].flatMap(family => {
    const looks = IconPickerVariants.appearances(family);
    return looks.flatMap(look => {
      const ids = look.ids.filter(id => members.has(id));
      if (!ids.length && family !== original) return [];
      let id = look.id;
      if (family !== original || used.has(id)) id = "look-" + crypto.randomUUID();
      used.add(id);
      const name = family !== original && !family.appearances?.length
        ? byId.get(family.ids[0]).name : look.name;
      const basic = look.basicIcon !== undefined ? look.basicIcon : family.basicIcon ?? family.ids[0];
      return [{...look,id,name,ids,basicIcon:ids.includes(basic) ? basic : null}];
    });
  });
  return next;
}
function bindIconSelection(node, ids) {
  node.classList.add("selectable-icon");
  node.dataset.selectIds = JSON.stringify(ids);
  node.tabIndex = 0;
  node.onmousedown = (e) => {
    if (e.shiftKey) e.preventDefault();
  };
  node.onclick = (e) => {
    if (e.target.closest("button,input")) return;
    e.stopPropagation();
    const scope = node.closest("#matrixViewport")
      ? "#matrixViewport"
      : "#sections";
    if (e.shiftKey && selectionAnchor?.scope === scope) {
      const nodes = [...document.querySelectorAll(scope + " .selectable-icon")],
        a = nodes.findIndex(
          (n) =>
            n === selectionAnchor.node ||
            (!selectionAnchor.node.isConnected &&
              n.dataset.selectIds === selectionAnchor.ids),
        ),
        b = nodes.indexOf(node);
      if (!e.metaKey && !e.ctrlKey) selectedIds.clear();
      if (a >= 0)
        for (const n of nodes.slice(Math.min(a, b), Math.max(a, b) + 1))
          for (const id of JSON.parse(n.dataset.selectIds)) selectedIds.add(id);
      else for (const id of ids) selectedIds.add(id);
    } else {
      if (e.metaKey || e.ctrlKey) {
        const remove = ids.every((id) => selectedIds.has(id));
        for (const id of ids)
          remove ? selectedIds.delete(id) : selectedIds.add(id);
      } else selectedIds = new Set(ids);
      selectionAnchor = { node, ids: node.dataset.selectIds, scope };
    }
    updateSelection();
  };
  node.onkeydown = (e) => {
    if (e.target === node && (e.key === " " || e.key === "Enter")) {
      e.preventDefault();
      node.onclick(e);
    }
  };
  node.classList.toggle(
    "selected-icon",
    ids.some((id) => selectedIds.has(id)),
  );
}
function updateSelection() {
  if ($("selectionStatus"))
    $("selectionStatus").textContent = selectedIds.size
      ? selectedIds.size + "個選択中"
      : "";
  if ($("clearSelection")) $("clearSelection").disabled = !selectedIds.size;
  document.querySelectorAll(".selectable-icon").forEach((node) => {
    const ids = JSON.parse(node.dataset.selectIds),
      selected = ids.some((id) => selectedIds.has(id));
    node.classList.toggle("selected-icon", selected);
    node.setAttribute("aria-selected", String(selected));
  });
}
if ($("clearSelection"))
  $("clearSelection").onclick = () => {
    selectedIds.clear();
    selectionAnchor = undefined;
    updateSelection();
  };
function renameCategory(old, name) {
  name = name.trim();
  if (!name || name === old) return;
  const next = structuredClone(layout);
  next.categories = categoryNames().map((n) => (n === old ? name : n));
  if (next.categoryIcons && Object.hasOwn(next.categoryIcons,old)) {
    if (!Object.hasOwn(next.categoryIcons,name)) next.categoryIcons={...next.categoryIcons,[name]:next.categoryIcons[old]};
    delete next.categoryIcons[old];
  }
  for (const s of next.sections)
    if ((s.category || "未分類") === old) s.category = name;
  commit(next);
}
function categoryNames() {
  return [
    ...new Set([
      ...(layout.categories ?? []),
      ...layout.sections.filter(s => s.id !== "unclassified").map((s) => s.category || "未分類"),
    ]),
  ];
}
function jumpToSection(id) {
  if (!id) return;
  if ($("search").value) {
    $("search").value = "";
    render();
  }
  const pane = $("sections"),
    target = [...pane.querySelectorAll("[data-section]")].find(
      (n) => n.dataset.section === id,
    );
  if (!target) return;
  pane.scrollTop +=
    target.getBoundingClientRect().top - pane.getBoundingClientRect().top;
  document
    .querySelectorAll(".outline-section")
    .forEach((n) =>
      n.classList.toggle("active-outline", n.dataset.section === id),
    );
}
function bindOutlineNavigation(input, jump) {
  input.readOnly = true;
  input.title = "クリックで移動・ダブルクリックで名前を編集";
  input.onclick = () => {
    if (input.readOnly) jump();
  };
  const edit = () => {
    input.readOnly = false;
    input.focus();
    input.select();
  };
  input.ondblclick = (e) => {
    e.stopPropagation();
    edit();
  };
  input.onblur = () => {
    input.readOnly = true;
  };
  input.onkeydown = (e) => {
    if (e.key === "F2") {
      e.preventDefault();
      edit();
    } else if (e.key === "Enter") {
      e.preventDefault();
      input.readOnly ? jump() : input.blur();
    } else if (e.key === "Escape") {
      input.value = input.defaultValue;
      input.readOnly = true;
      input.blur();
    }
  };
  input.defaultValue = input.value;
}
function sectionsInOutlineOrder() {
  return categoryNames().flatMap((category) =>
    layout.sections.filter((s) => s.id !== "unclassified" && (s.category || "未分類") === category),
  );
}
function renderOutline(visibleSections) {
  const outline = $("organizerOutline");
  if (!outline) return;
  outline.replaceChildren();
  for (const category of categoryNames()) {
    const sections = layout.sections.filter(s => s.id !== "unclassified" &&
      (s.category || "未分類") === category && (!visibleSections || visibleSections.has(s.id)));
    if (visibleSections && !sections.length) continue;
    const group = el("div", null, "outline-group"),
      head = el("div", null, "outline-category"),
      name = el("input");
    name.value = category;
    name.setAttribute("aria-label", "大セクション名");
    name.onchange = () => renameCategory(category, name.value);
    const jumpCategory = () => jumpToSection(sections[0]?.id);
    bindOutlineNavigation(name, jumpCategory);
    head.onclick = (e) => {
      if (e.target === head) jumpCategory();
    };
    const grip = el("span", "⠿", "category-grip");
    grip.title = "大セクションを並べ替え";
    grip.setAttribute("aria-label", "大セクションを並べ替え");
    draggable(grip, { kind: "category", id: category });
    const remove = button("×", event => {
      event.stopPropagation();
      const count = layout.sections.filter(section =>
        section.id !== "unclassified" && (section.category || "未分類") === category).length;
      const message = count
        ? "「" + category + "」と中の小セクションを削除しますか？ アイコンは同型ごと無分類へ移します。"
        : "「" + category + "」を削除しますか？";
      if (confirm(message)) commit(M.removeCategory(layout, category));
    });
    remove.className = "category-remove";
    remove.title = "大セクションを削除";
    remove.setAttribute("aria-label", category + "を削除");
    head.append(grip,
      ...(window.IconPickerSectionIcons ? [sectionIconButton("category",category,category,
        window.IconPickerSectionIcons.forCategory(category,IconPickerIcons,layout))] : []),
      name, remove);
    group.dataset.category = category;
    const afterAt = (e) =>
      e.clientY >
      group.getBoundingClientRect().top +
        group.getBoundingClientRect().height / 2;
    group.addEventListener(
      "dragover",
      (e) => {
        if (drag?.kind === "section" && !e.target.closest(".outline-section")) {
          e.preventDefault();
          e.stopPropagation();
          group.classList.add("drop-section");
          return;
        }
        if (drag?.kind !== "category") return;
        e.preventDefault();
        e.stopPropagation();
        group.classList.toggle("drop-category-after", afterAt(e));
        group.classList.toggle("drop-category-before", !afterAt(e));
      },
      true,
    );
    group.addEventListener(
      "drop",
      (e) => {
        if (drag?.kind === "section" && !e.target.closest(".outline-section")) {
          e.preventDefault();
          e.stopPropagation();
          commit(M.moveSectionToCategory(layout, drag.section, category));
          drag = undefined;
          return;
        }
        if (drag?.kind !== "category") return;
        e.preventDefault();
        e.stopPropagation();
        if (drag.id !== category) {
          const order = categoryNames().filter((n) => n !== drag.id);
          order.splice(
            order.indexOf(category) + (afterAt(e) ? 1 : 0),
            0,
            drag.id,
          );
          commit({ ...layout, categories: order });
        }
        drag = undefined;
      },
      true,
    );
    group.ondragleave = (e) => {
      if (!group.contains(e.relatedTarget))
        group.classList.remove(
          "drop-category-before",
          "drop-category-after",
          "drop-section",
        );
    };
    group.append(head);
    for (const section of sections) {
      const row = el("div", null, "outline-section"),
        input = el("input");
      input.value = section.name;
      input.setAttribute("aria-label", "目次の小セクション名");
      row.dataset.section = section.id;
      bindOutlineNavigation(input, () => jumpToSection(section.id));
      row.onclick = (e) => {
        if (e.target === row) jumpToSection(section.id);
      };
      input.onchange = () => {
        if (!input.value.trim()) return;
        const next = structuredClone(layout);
        next.sections.find((s) => s.id === section.id).name =
          input.value.trim();
        commit(next);
      };
      const symbol = window.IconPickerSectionIcons?.forSection(section, IconPickerIcons);
      const control = sectionIconButton("section",section.id,section.name,symbol)
        ?? button("↳",()=>jumpToSection(section.id));
      row.append(control, input);
      draggable(row, { kind: "section", section: section.id });
      draggable(control, { kind: "section", section: section.id });
      droppable(row, { section: section.id });
      group.append(row);
    }
    outline.append(group);
  }
}
if ($("addCategory"))
  $("addCategory").onclick = () => {
    let name = "新しい大セクション",
      n = 2;
    while (categoryNames().includes(name)) name = "新しい大セクション " + n++;
    commit({ ...layout, categories: [...categoryNames(), name] });
    const input = [
      ...document.querySelectorAll(
        '#organizerOutline input[aria-label="大セクション名"]',
      ),
    ].at(-1);
    if (input) input.readOnly = false;
    input?.focus();
    input?.select();
  };
let dragScrollFrame, dragPoint;
function scrollDrag() {
  if (!drag || !dragPoint) {
    dragScrollFrame = undefined;
    return;
  }
  for (const pane of [
    $("sections"),
    $("matrixViewport"),
    $("organizerOutline"),
    $("unclassifiedPanel"),
  ].filter(Boolean)) {
    const r = pane.getBoundingClientRect(),
      [x, y] = dragPoint;
    if (x < r.left || x > r.right || y < r.top - 48 || y > r.bottom + 48)
      continue;
    const edge = 48,
      dy =
        y < r.top + edge
          ? -Math.ceil((r.top + edge - y) / 4)
          : y > r.bottom - edge
            ? Math.ceil((y - r.bottom + edge) / 4)
            : 0;
    if (drag.kind !== "matrix-column") pane.scrollTop += dy;
    if (pane.id === "matrixViewport")
      pane.scrollLeft += x < r.left + 36 ? -12 : x > r.right - 36 ? 12 : 0;
  }
  dragScrollFrame = requestAnimationFrame(scrollDrag);
}
document.addEventListener(
  "dragover",
  (e) => {
    if (!drag) return;
    dragPoint = [e.clientX, e.clientY];
    if (!dragScrollFrame) dragScrollFrame = requestAnimationFrame(scrollDrag);
  },
  true,
);
for (const event of ["drop", "dragend"])
  document.addEventListener(
    event,
    () => {
      dragPoint = undefined;
      if (dragScrollFrame) cancelAnimationFrame(dragScrollFrame);
      dragScrollFrame = undefined;
    },
    true,
  );

function closeModifierPicker() {
  if (!modifierPicker) return;
  modifierPicker.cleanup();
  modifierPicker.node.remove();
  modifierPicker = undefined;
}
function openPairMarkPicker(source, anchor, afterChange, partner) {
  const key=M.iconPairKey(source,partner);
  openModifierPicker({
    icon:layout.matrix?.pairMarks?.[key] ?? layout.matrix?.pairMarks?.[source],
    onChoose:mark=>{
      const pairMarks={...layout.matrix?.pairMarks,[key]:mark ?? null};
      commit({...layout,matrix:{...layout.matrix,pairMarks}});
      afterChange?.();
    },
  },anchor);
}
function openPairedIconPicker(source, anchor, afterChange) {
  openModifierPicker({
    icon:undefined,
    exclude:source,
    onChoose:target=>{
      if(target)commit(M.editIconPair(layout,source,target));
      afterChange?.();
    },
  },anchor);
}
function openModifierPicker(row, anchor, afterChange) {
  closeModifierPicker();
  const panel = el("section", null, "modifier-icon-picker"),
    search = el("input"),
    list = el("div", null, "modifier-icon-list");
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "差分マークを選択");
  search.type = "search";
  search.placeholder = "検索…";
  search.setAttribute("aria-label", "マークを検索");
  function choose(id) {
    if(row.onChoose) {
      closeModifierPicker();
      row.onChoose(id);
      return;
    }
    const view = M.matrix(layout),
      next = structuredClone(layout);
    next.matrix = {
      ...next.matrix,
      ...(row.singleton
        ? {
            singletonStyle: {
              ...next.matrix?.singletonStyle,
              icon: id,
              symbol: "",
            },
          }
        : {
            rows: view.allRows.map((r) =>
              r.id === row.id ? { ...r, icon: id, symbol: "" } : r,
            ),
          }),
    };
    closeModifierPicker();
    commit(row.singleton?next:M.assignModifierIcon(layout,row.id,id));
    afterChange?.();
  }
  panel.append(
    search,
    button("なし", () => choose(undefined)),
    list,
  );
  let matches = [],
    cursor = 0;
  function append() {
    for (const icon of matches.slice(cursor, cursor + 70)) {
      const choice = button("", () => choose(icon.id));
      choice.title = icon.name;
      choice.setAttribute("aria-label", icon.name);
      choice.setAttribute("aria-pressed", String(row.icon === icon.id));
      choice.append(svg(icon.id));
      list.append(choice);
    }
    cursor += 70;
  }
  function draw() {
    const words = search.value
      .toLowerCase()
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    matches = icons.filter((i) => i.id!==row.exclude && words.every((w) => i.search.includes(w)));
    cursor = 0;
    list.replaceChildren();
    list.scrollTop = 0;
    append();
  }
  search.oninput = draw;
  list.onscroll = () => {
    if (
      list.scrollTop + list.clientHeight >= list.scrollHeight - 30 &&
      cursor < matches.length
    )
      append();
  };
  document.body.append(panel);
  const r = anchor.getBoundingClientRect();
  panel.style.left =
    Math.max(8, Math.min(r.right + 5, window.innerWidth - 308)) + "px";
  panel.style.top =
    Math.max(8, Math.min(r.top, window.innerHeight - 368)) + "px";
  const outside = (e) => {
      if (!panel.contains(e.target) && e.target !== anchor)
        closeModifierPicker();
    },
    escape = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        closeModifierPicker();
      }
    };
  document.addEventListener("pointerdown", outside, true);
  document.addEventListener("keydown", escape, true);
  modifierPicker = {
    node: panel,
    cleanup: () => {
      document.removeEventListener("pointerdown", outside, true);
      document.removeEventListener("keydown", escape, true);
    },
  };
  draw();
  search.focus();
}

let matrixPreview;
function hideMatrixPreview() {
  matrixPreview?.remove();
  matrixPreview = undefined;
}
function bindMatrixPreview(node, id) {
  node.onmouseenter = () => {
    hideMatrixPreview();
    const box = el("div", null, "matrix-icon-preview");
    box.setAttribute("role", "tooltip");
    box.append(svg(id), el("span", byId.get(id).name));
    document.body.append(box);
    const r = node.getBoundingClientRect(), b = box.getBoundingClientRect();
    box.style.left = Math.max(8, Math.min(innerWidth - b.width - 8, r.left + r.width / 2 - b.width / 2)) + "px";
    box.style.top = Math.max(8, r.top - b.height - 8) + "px";
    matrixPreview = box;
  };
  node.onmouseleave = hideMatrixPreview;

}
function revealIcon(id) {
  if ($("showSections")) switchScreen("sections");
  hideMatrixPreview();
  const section = layout.sections.find(s => s.families.some(f => f.ids.includes(id)));
  if (!section) return;
  const family = section.families.find(f => f.ids.includes(id));
  expanded.add(family.ids[0]);
  $("search").value = "";
  if (recentOnly?.checked) {
    recentOnly.checked = false;
    recentOnly.onchange();
  } else render();
  const pane = $("sections"), target = [...pane.querySelectorAll("[data-member-icon]")].find(n => n.dataset.memberIcon === id)
    ?? [...pane.querySelectorAll(".family-card")].find(n => n.dataset.icon === id);
  if (!target) return;
  pane.scrollTop += target.getBoundingClientRect().top - pane.getBoundingClientRect().top - 24;
  target.classList.add("revealed-icon");
}

function renderMatrixCells() {
  if (!matrixView || ($("showMatrix") && activeScreen !== "matrix")) return;
  hideMatrixPreview();
  const viewport = $("matrixViewport"), canvas = $("matrixCanvas");
  const columns = matrixView.rows;
  const left = Math.min(viewport.scrollLeft, Math.max(0, 180 + columns.length * 72 - (viewport.clientWidth || 900)));
  const top = Math.min(viewport.scrollTop, Math.max(0, matrixView.totalHeight - (viewport.clientHeight || 600)));
  const firstColumn = Math.max(0, Math.floor((left - 180) / 72) - 1);
  const lastColumn = Math.min(columns.length, Math.ceil((left + (viewport.clientWidth || 900)) / 72) + 1);
  const fixedCount = Math.max(1, columns.findIndex(c => c.singleton) + 1);
  const visibleColumns = columns.filter((column, index) =>
    index < fixedCount || (index >= firstColumn && index < lastColumn));
  const columnLeft = column => {
    const index = columns.indexOf(column);
    return 180 + index * 72 + (index < fixedCount ? left : 0);
  };
  const entries = matrixView.entries.filter(entry =>
    entry.top + entry.height >= top && entry.top <= top + (viewport.clientHeight || 600) + 80);
  canvas.replaceChildren();
  canvas.style.width = 180 + columns.length * 72 + "px";
  canvas.style.height = matrixView.totalHeight + "px";
  const table = el("div", null, "transposed-matrix");
  const header = el("div"), corner = el("div");
  header.className="virtual-header";
  header.style.top = top + "px";
  corner.className = "virtual-corner";
  corner.style.left = left + "px";
  header.append(corner);
  for (const column of visibleColumns) {
    const th = el("div"), input = el("input");
    th.className = "virtual-column";
    th.style.left = columnLeft(column) + "px";
    if (columns.indexOf(column) < fixedCount) th.classList.add("fixed-column");
    th.dataset.column = column.id;
    if (column.id==="__paired__") {
      th.textContent=column.label;
      header.append(th);
      continue;
    }
    th.draggable = true;
    th.ondragstart = event => {
      if (event.target.closest("input,button")) { event.preventDefault(); return; }
      drag = {kind:"matrix-column", id:column.id};
      event.dataTransfer.setData("text/plain", column.id);
      event.stopPropagation();
    };
    th.ondragover = event => {
      if (drag?.kind !== "matrix-column") return;
      event.preventDefault();
      th.classList.add("drop-before");
    };
    th.ondragleave = () => th.classList.remove("drop-before");
    th.ondragend = () => { drag=undefined; th.classList.remove("drop-before"); };
    th.ondrop = event => {
      if (drag?.kind !== "matrix-column") return;
      event.preventDefault(); event.stopPropagation();
      if (drag.id === column.id) { drag=undefined; return; }
      const order = columns.map(c=>c.id).filter(id=>id!==drag.id);
      const rect = th.getBoundingClientRect();
      order.splice(order.indexOf(column.id)+(event.clientX>rect.left+rect.width/2?1:0),0,drag.id);
      const next=structuredClone(layout);
      next.matrix={...next.matrix,columnOrder:order};
      drag=undefined;
      commit(next);
    };
    input.value = column.label || (column.singleton ? "その他" : column.id === "base" ? "基本形" : column.id.startsWith("custom-") ? "" : column.id);
    input.dataset.modifier = column.id;
    if(!column.singleton && input.value!==column.id)input.title="表示名の編集（列ID "+column.id+"）";
    input.onchange = () => {
      const next = structuredClone(layout);
      next.matrix = {...next.matrix, labelsEditable:true, rows:matrixView.allRows.map(r => r.id===column.id?{...r,label:input.value}:r)};
      commit(next);
    };
    const mark=button(column.symbol || "·",()=>openModifierPicker(column,mark));
    mark.className="matrix-symbol";
    if(column.icon) mark.replaceChildren(svg(column.icon));
    const grip=el("span","⠿","column-grip");
    grip.title="ドラッグして列を並び替え";
    th.append(grip,mark,input);
    if(column.icon && !column.singleton && column.id!=="base") {
      const backlink=button("↗",()=>{
        const next=structuredClone(layout);
        next.matrix={...next.matrix,rows:matrixView.allRows.map(row=>row.id===column.id
          ? {...row,showOnComponent:!column.showOnComponent} : row)};
        commit(next);
      });
      backlink.title="この列のアイコンを部品側から表示";
      backlink.setAttribute("aria-label",backlink.title);
      backlink.setAttribute("aria-pressed",String(Boolean(column.showOnComponent)));
      th.append(backlink);
    }
    if (!column.singleton && column.id !== "base") {
      const remove = button("×", () => {
        const next = structuredClone(layout);
        next.matrix = {...next.matrix, hiddenColumns:[...new Set([...(next.matrix?.hiddenColumns??[]),column.id])]};
        commit(next);
      });
      remove.title = "列を削除（アイコンはその他へ移動）";
      th.append(remove);
    }
    header.append(th);
  }
  table.append(header);
  if (!matrixView.entries.length && $("search").value.trim()) {
    const empty=el("p","一致するアイコンがありません","matrix-search-empty");
    empty.style.left=left+"px";
    table.append(empty);
  }
  for(const group of matrixView.groupHeaders??[]) {
    if(group.top+group.height<top || group.top>top+(viewport.clientHeight||600)+80)continue;
    const merged=el("div",null,"virtual-family merged-family");
    merged.style.left=left+"px";merged.style.top=group.top+"px";merged.style.height=group.height+"px";
    merged.dataset.family=group.base.id;
    const toggle=button("▾",()=>{collapsedLooks.add(group.base.id);renderMatrix();});toggle.title="見た目の系統を折りたたむ";
    const edit=button("⋯",()=>editors.family(group.base.id));edit.title="同型を編集";
    merged.append(toggle,svg(IconPickerVariants.catalogRepresentative(layout,group.family)),el("span",byId.get(group.base.id).name),edit);
    table.append(merged);
  }
  for (const entry of entries) {
    const {base, cells} = entry;
    const tr=el("div"), th=el("div");
    tr.className = "virtual-row";
    tr.style.top = entry.top + "px";
    tr.style.height = entry.height + "px";
    th.className = "virtual-family";
    th.style.left = left + "px";
    if (!entry.appearance) {
      if (IconPickerVariants.appearances(entry.family).length>1) {
        const toggle=button(collapsedLooks.has(base.id)?"▸":"▾",()=>{
          collapsedLooks.has(base.id)?collapsedLooks.delete(base.id):collapsedLooks.add(base.id);
          renderMatrix();
        });
        toggle.title=collapsedLooks.has(base.id)?"見た目の系統を展開":"見た目の系統を折りたたむ";th.append(toggle);
      }
      th.append(svg(IconPickerVariants.catalogRepresentative(layout,entry.family)),el("span",byId.get(base.id).name));
      const edit=button("⋯",()=>editors.family(base.id));edit.title="同型を編集";th.append(edit);
    }
    if(!entry.appearance)tr.append(th);
    else tr.dataset.appearance=entry.appearance.id;
    for (const column of visibleColumns) {
      const td=el("div"), content=el("div",null,"transposed-icons");
      td.className = "virtual-cell";
      td.style.left = columnLeft(column) + "px";
      if (columns.indexOf(column) < fixedCount) td.classList.add("fixed-column");
      if (column.id==="__paired__") {
        const linked=cells.get(column.id) ?? [];
        const source=entry.appearance ? (entry.appearance.basicIcon ?? entry.appearance.ids[0]) : base.id;
        for (const {id,partner} of linked) {
          const control=el("div",null,"matrix-icon");
          control.setAttribute("aria-label",byId.get(partner).name);
          control.append(svg(partner));
          const marks=layout.matrix?.pairMarks ?? {};
          const key=M.iconPairKey(id,partner);
          const mark=key in marks ? marks[key] : marks[id];
          if(mark) {
            const badge=el("span",null,"pair-mark");
            badge.append(svg(mark));control.append(badge);
          }
          bindIconSelection(control,[partner]);
          const select=control.onclick;
          control.onclick=event=>{
            select(event);
            if(!event.metaKey&&!event.ctrlKey&&!event.shiftKey)editors.icon(partner,undefined,true,id);
          };
          bindMatrixPreview(control,partner);
          const section=layout.sections.find(section=>section.families.some(family=>family.ids.includes(partner)));
          if(section)draggable(control,{kind:"member",section:section.id,id:partner,fromPair:id});
          content.append(control);
        }
        td.ondragover=event=>{
          if(drag?.section && drag.id!==source && (drag.selected?.length??0)<2 && source)event.preventDefault();
        };
        td.ondrop=event=>{
          if(!drag?.section || !source || drag.id===source || (drag.selected?.length??0)>1)return;
          event.preventDefault();
          const previous=drag.fromPair && drag.fromPair!==source ? M.editIconPair(layout,drag.id,drag.fromPair,true) : layout;
          const next=M.editIconPair(previous,source,drag.id);
          next.matrix.movedToPair={...next.matrix.movedToPair,[drag.id]:source};
          commit(next);
          drag=undefined;
        };
        td.append(content);
        tr.append(td);
        continue;
      }
      for(const id of entry.groupHeader?[]:cells.get(column.id) ?? []) {
        const icon=el("div",null,"matrix-icon");
        icon.append(svg(id)); icon.setAttribute("aria-label",byId.get(id).name);
        bindMatrixPreview(icon,id); bindIconSelection(icon,[id]);
        const V=IconPickerVariants;
        const appearance=V.appearances(entry.family).find(look=>look.ids.includes(id));
        const kind=appearance && V.appearanceChangeKind(layout,IconPickerIcons,entry.family,appearance,id,column.id);
        if(kind && kind!=="none") {
          const marker=el("span",{inside:"内",exterior:"外",shape:"形"}[kind],"matrix-change-kind");
          marker.title=V.changeKinds[kind];
          icon.append(marker);
        }
        icon.oncontextmenu=event=>{event.preventDefault();editors.icon(id);};
        const select=icon.onclick;
        icon.onclick=e=>{
          select(e);
          if(!e.metaKey&&!e.ctrlKey&&!e.shiftKey) {
            if(column.singleton || column.id==="other")editors.icon(id);
            else revealIcon(id);
          }
        };
        if((column.singleton || column.id==="other")&&!IconPickerVariants.modifier(layout,id)) {
          icon.classList.add("unmapped");icon.title="未設定 — "+byId.get(id).name;
        }
        icon.dataset.matrixMember=id;
        draggable(icon,{kind:"member",section:base.section,id,matrixCell:content});
        content.append(icon);
      }
      td.append(content);
      td.ondragover=e=>{if(drag?.section){e.preventDefault();}};
      td.ondrop=e=>{
        if(!drag?.section)return;e.preventDefault();
        if(drag.matrixCell===content) {
          const target=e.target.closest("[data-matrix-member]");
          const bounds=target?.getBoundingClientRect();
          commit(M.reorderMatrixMembers(layout,base.id,cells.get(column.id)??[],
            drag.selected??[drag.id],target?.dataset.matrixMember,bounds && e.clientX>bounds.left+bounds.width/2));
          drag=undefined;
          return;
        }
        let next=drag.fromPair ? M.editIconPair(layout,drag.id,drag.fromPair,true) : layout;
        for(const id of drag.selected??[drag.id]) next=M.placeInMatrix(next,{...drag,id},base.id,column.singleton?"other":column.id);
        if (entry.appearance) {
          next=IconPickerVariants.reconcile(layout,next);
          next=IconPickerVariants.moveToAppearance(next,base.id,drag.selected??[drag.id],entry.appearance.id);
        }
        for(const id of drag.selected??[drag.id]) {
          IconPickerVariants.setMatrixOriginal(next,id,column.singleton?"other":column.id);
        }
        commit(next);drag=undefined;
      };
      tr.append(td);
    }
    table.append(tr);
  }
  canvas.append(table);
}
