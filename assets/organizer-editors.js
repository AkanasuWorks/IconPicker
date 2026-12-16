(function(root) {
  root.IconPickerEditors = function({getLayout,getSelectedIds=()=>[],commit,chooseModifierIcon,choosePairedIcon,choosePairMark}) {
    const V=IconPickerVariants, M=IconPickerOrganizer, library=IconPickerIcons;
    let overlay;
    const el=(tag,text)=>{const node=document.createElement(tag);if(text)node.textContent=text;return node;};
    const button=(text,action)=>{const node=el("button",text);node.onclick=action;return node;};
    function close(){overlay?.remove();overlay=undefined;}
    function shell(title) {
      close();
      overlay=el("div");overlay.className="editor-overlay";
      const panel=el("section");panel.className="organizer-editor";panel.setAttribute("role","dialog");
      panel.setAttribute("aria-label",title);
      const head=el("header");head.append(el("strong",title),button("閉じる",close));
      panel.append(head);overlay.append(panel);document.body.append(overlay);
      overlay.onpointerdown=event=>{if(event.target===overlay)close();};
      return panel;
    }
    function field(panel,labelText,control) {
      const label=el("label",labelText);label.className="editor-field";label.append(control);panel.append(label);
      control.setAttribute("aria-label",labelText);
      return control;
    }
    function select(options,value,change) {
      const node=el("select");
      for(const [id,label] of options){const option=el("option",label);option.value=id;node.append(option);}
      node.value=value;node.onchange=()=>change(node.value);return node;
    }
    function iconButton(id,action) {
      const icon=library.get(id),node=button("",action);node.className="editor-icon";node.title=icon.name;
      node.setAttribute("aria-label",icon.name);
      const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
      svg.setAttribute("viewBox","0 0 24 24");
      for(const [tag,attributes] of icon.nodes){const shape=document.createElementNS(svg.namespaceURI,tag);for(const [k,v] of Object.entries(attributes))shape.setAttribute(k,v);svg.append(shape);}
      node.append(svg);return node;
    }
    function familyEditor(familyId) {
      const layout=getLayout(), family=layout.sections.flatMap(s=>s.families).find(f=>f.ids.includes(familyId));
      if(!family)return;
      const panel=shell("同型を編集"),looks=V.appearances(family);
      const edit=change=>{commit(V.editFamily(getLayout(),familyId,change));familyEditor(familyId);};
      const icons=family.ids.map(id=>[id,library.get(id).name]);
      field(panel,"一覧の代表",select([["","自動"],["kind-letter","文字を選択（ABC）"],["kind-number","数字を選択（123）"],...icons],
        family.representativeKind?"kind-"+family.representativeKind:family.representative??"",value=>edit(f=>{
          delete f.representative;delete f.representativeKind;
          if(value.startsWith("kind-"))f.representativeKind=value.slice(5);
          else if(value)f.representative=value;
        })));
      field(panel,"基本形",select([["","自動"],["none","基本形なし"],...icons],family.basicIcon===null?"none":family.basicIcon??"",value=>edit(f=>{if(value==="")delete f.basicIcon;else f.basicIcon=value==="none"?null:value;})));
      panel.append(el("h3","見た目の系統"));
      looks.forEach((look,index)=>{
        const block=el("section");block.className="appearance-editor";
        const move=offset=>edit(f=>{f.appearances??=V.appearances(f);const [a]=f.appearances.splice(index,1);f.appearances.splice(index+offset,0,a);});
        const up=button("↑",()=>move(-1)),down=button("↓",()=>move(1));
        up.disabled=index===0;down.disabled=index===looks.length-1;
        up.title="系統を上へ";down.title="系統を下へ";
        const head=el("div");head.className="editor-row";head.append(up,down);block.append(head);
        field(block,"この系統の基本形",select([["","自動"],["none","基本形なし"],...look.ids.map(id=>[id,library.get(id).name])],
          look.basicIcon===null?"none":look.basicIcon??"",value=>edit(f=>{f.appearances??=V.appearances(f);const a=f.appearances.find(a=>a.id===look.id);if(value==="")delete a.basicIcon;else a.basicIcon=value==="none"?null:value;})));
        const grid=el("div");grid.className="appearance-icon-list";
        for(const id of look.ids){
          const icon=iconButton(id,()=>iconEditor(id,()=>familyEditor(familyId)));
          icon.draggable=true;
          icon.ondragstart=event=>{event.dataTransfer.setData("application/icon-picker-appearance",JSON.stringify({familyId,id}));event.stopPropagation();};
          grid.append(icon);
        }
        if(!look.ids.length)grid.append(el("span","アイコンをここへドラッグ"));
        block.append(grid);
        block.ondragover=event=>{if([...event.dataTransfer.types].includes("application/icon-picker-appearance"))event.preventDefault();};
        block.ondrop=event=>{
          const text=event.dataTransfer.getData("application/icon-picker-appearance");if(!text)return;
          event.preventDefault();event.stopPropagation();
          const source=JSON.parse(text);if(source.familyId!==familyId)return;
          commit(V.moveToAppearance(getLayout(),familyId,[source.id],look.id));familyEditor(familyId);
        };
        if(looks.length>1){
          const target=select(looks.filter(a=>a.id!==look.id).map(a=>[a.id,library.get(a.basicIcon ?? a.ids[0])?.name ?? "空の系統"]),looks.find(a=>a.id!==look.id).id,()=>{});
          target.setAttribute("aria-label","系統の統合先");
          const merge=button("統合",()=>{commit(V.mergeAppearance(getLayout(),familyId,look.id,target.value));familyEditor(familyId);});
          const row=el("div");row.className="editor-row";row.append(target,merge);block.append(row);
        }
        panel.append(block);
      });
      panel.append(button("系統を追加",()=>{
        commit(V.addAppearance(getLayout(),familyId,"look-"+crypto.randomUUID()));
        familyEditor(familyId);
      }));
    }
    function iconEditor(id,back,pairedOnly=false,partner) {
      const layout=getLayout(),panel=shell(library.get(id).name);
      if(back)panel.append(button("同型に戻る",back));
      panel.append(iconButton(id,()=>{}));
      if(pairedOnly) {
        const marks=layout.matrix?.pairMarks ?? {};
        const key=partner ? M.iconPairKey(id,partner) : "";
        const mark=key in marks ? marks[key] : partner ? marks[id] : undefined;
        const picker=partner?choosePairMark:choosePairedIcon;
        const target=button(mark ? library.get(mark).name : "アイコンを選択",()=>
          picker(id,target,()=>iconEditor(id,back,true,partner),partner));
        if(mark)target.prepend(iconButton(mark,()=>{}).firstChild);
        field(panel,partner ? "差分のマーク" : "対になるアイコン",target);
        if(partner)panel.append(button("この対応を解除",()=>{
          commit(M.editIconPair(getLayout(),id,partner,true));
          close();
        }));
        return;
      }
      const rows=M.matrix(layout).allRows.filter(row=>row.id!=="base"&&row.id!=="other"&&!row.id.startsWith("single-"));
      for(const [direction,label] of [["up","上"],["up-right","右上"],["right","右"],["down-right","右下"],["down","下"],["down-left","左下"],["left","左"],["up-left","左上"]]) {
        if(!rows.some(row=>row.id===direction))rows.push({id:direction,label,icon:"tabler:outline:arrow-"+direction});
      }
      const current=V.modifier(layout,id)??"";
      field(panel,"差分",select([["","未設定"],...rows.map(row=>[row.id,row.label||row.id]),["__paired__","対になるアイコン…"]],current,value=>{
        if(value==="__paired__"){iconEditor(id,()=>iconEditor(id,back),true);return;}
        const next=V.bindModifier(getLayout(),id,value,!M.matrix(getLayout()).rows.some(row=>row.id===value&&!row.singleton));
        const chosen=rows.find(row=>row.id===value);
        if(chosen && !(next.matrix.rows??[]).some(row=>row.id===value))next.matrix.rows=[...M.matrix(next).allRows.filter(row=>row.id!==value),chosen];
        commit(next);iconEditor(id,back);
      }));
      if (current) {
        const row=rows.find(row=>row.id===current);
        if(row) {
          const label=el("input");label.value=row.label??"";
          label.onchange=()=>{
            const next=structuredClone(getLayout());
            next.matrix={...next.matrix,labelsEditable:true,rows:M.matrix(next).allRows.map(item=>item.id===current?{...item,label:label.value}:item)};
            commit(next);iconEditor(id,back);
          };
          field(panel,"差分名",label);
          const mark=button("差分のマークを選択",()=>chooseModifierIcon(row,mark,()=>iconEditor(id,back)));
          if(row.icon)mark.prepend(iconButton(row.icon,()=>chooseModifierIcon(row,mark,()=>iconEditor(id,back))).firstChild);
          panel.append(mark);
          const remove=button("差分を削除",()=>{
            if(!confirm("この差分を削除しますか？ 紐づいているすべてのアイコンは未設定の「その他」に戻ります。"))return;
            commit(M.deleteModifier(getLayout(),current));iconEditor(id,back);
          });
          remove.className="delete-modifier";panel.append(remove);
        }
      }
      const createRow=el("div"),name=el("input");createRow.className="editor-row";name.placeholder="差分名（任意）";name.setAttribute("aria-label","新しい差分名");
      let draftIcon;
      const mark=button("アイコンを選択",()=>chooseModifierIcon({icon:draftIcon,onChoose:value=>{
        draftIcon=value;
        mark.replaceChildren();
        if(value)mark.append(iconButton(value,()=>{}).firstChild);
        else mark.textContent="アイコンを選択";
        create.disabled=!draftIcon&&!name.value.trim();
      }},mark));
      mark.setAttribute("aria-label","新しい差分のアイコンを選択");
      const create=button("差分を作成",()=>{
        const next=structuredClone(getLayout()),view=M.matrix(next);
        const existing=draftIcon && view.allRows.find(row=>row.id!=="base"&&row.icon===draftIcon);
        const modifierId=existing?.id??"custom-"+crypto.randomUUID();
        next.matrix={...next.matrix,rows:existing?view.allRows.map(row=>row.id===modifierId?{...row,label:row.label||name.value.trim()}:row):[...view.allRows,{id:modifierId,label:name.value.trim(),icon:draftIcon,symbol:draftIcon?"":"·",inlineOnly:true}]};
        commit(V.bindModifier(next,id,modifierId,!existing || !view.rows.some(row=>row.id===modifierId&&!row.singleton)));iconEditor(id,back);
      });
      create.disabled=true;name.oninput=()=>{create.disabled=!draftIcon&&!name.value.trim();};createRow.append(mark,name,create);panel.append(createRow);
      const assigned=Object.values(layout.matrix?.rowByIcon??{}).filter(value=>value===current).length;
      const promote=button("列にする",()=>{commit(V.promoteModifier(getLayout(),current));iconEditor(id,back);});
      promote.disabled=!current || assigned<2;
      promote.title="同じ差分が2個以上に紐付くと列にできます";
      panel.append(promote);
      const detail=layout.iconDetails?.[id]??{};
      const change=values=>{
        const next=structuredClone(getLayout());
        next.iconDetails={...next.iconDetails,[id]:{...next.iconDetails?.[id],...values}};
        commit(next);iconEditor(id,back);
      };
      const family=layout.sections.flatMap(section=>section.families).find(entry=>entry.ids.includes(id));
      const appearance=family && V.appearances(family).find(look=>look.ids.includes(id));
      const detected=appearance ? V.appearanceChangeKind(layout,library,family,appearance,id) : "";
      const ids=getSelectedIds();
      const changes=ids.includes(id) && ids.length>1 ? ids : [id];
      const changeKindLabel=changes.length>1 ? "変更の種類（選択中の"+changes.length+"件）" : "変更の種類";
      function setChangeKind(value) {
        const next=structuredClone(getLayout());
        next.iconDetails??={};
        for(const target of changes) {
          const updated={...next.iconDetails[target]};
          if(value)updated.changeKind=value;
          else delete updated.changeKind;
          if(Object.keys(updated).length)next.iconDetails[target]=updated;
          else delete next.iconDetails[target];
        }
        commit(next);iconEditor(id,back);
      }
      field(panel,changeKindLabel,select([["",!detail.changeKind && detected ? "自動（"+V.changeKinds[detected]+"）" : "自動判定"],
        ...Object.entries(V.changeKinds)],(detail.changeKind==="outside" ? detected : detail.changeKind)??"",setChangeKind));
      if(changes.some(target=>layout.iconDetails?.[target]?.changeKind)) {
        panel.append(button("手動判定を解除",()=>setChangeKind("")));
      }
      field(panel,"方向",select([["","未設定"],["center","中央"],["up","上"],["up-right","右上"],["right","右"],["down-right","右下"],["down","下"],["down-left","左下"],["left","左"],["up-left","左上"]],detail.direction ?? V.matrixDirection(layout,id),value=>change({direction:value})));
      const suggestion=V.suggestDirection(id);
      if(suggestion && !(detail.direction ?? V.matrixDirection(layout,id)))panel.append(button("方向の候補を使う（"+suggestion+"）",()=>change({direction:suggestion})));
      const token=V.symbol(id,detail);
      field(panel,"文字・数字",select([["","名前から候補"],["none","対象外"],["letter","アルファベット"],["number","数字"]],detail.symbolKind??"",value=>change({symbolKind:value,symbolValue:token?.value??""})));
      if(token){
        const value=el("input");value.value=token.value;
        value.onchange=()=>change({symbolKind:token.kind,symbolValue:value.value.toUpperCase()});
        field(panel,"文字・数字の値",value);
      }
    }
    document.addEventListener("keydown",event=>{if(event.key==="Escape")close();});
    return {family:familyEditor,icon:iconEditor,close};
  };
})(window);
