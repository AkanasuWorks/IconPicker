const demoPalette=[
  {id:"red",label:"赤",value:"#e15b64"},
  {id:"orange",label:"橙",value:"#dc873a"},
  {id:"green",label:"緑",value:"#51a66b"},
  {id:"blue",label:"青",value:"#568ee0"},
  {id:"purple",label:"紫",value:"#a47add"},
  {id:"gray",label:"灰",value:"#939aa6"},
];
let layoutTag, layoutWrites=Promise.resolve();
const params=new URLSearchParams(location.search);
const embeddedPicker=window.parent!==window && params.has("embedded");
const locale=params.get("lang")==="en" ? "en" : "ja";
const isPicker=!!document.getElementById("selection-name");
if (isPicker) document.documentElement.lang=locale;
if(embeddedPicker) {
  window.addEventListener("message", event=>{
    if (event.source!==window.parent || event.origin!==location.origin ||
        event.data?.type!=="icon-picker-color-result") return;
    window.dispatchEvent(new MessageEvent("message",{data:{...event.data,type:"color-picker-result"}}));
  });
  document.body.classList.add("embedded-picker");
  document.body.addEventListener("click",event=>{
    if(event.target===document.body)window.IconPickerHost.postMessage({type:"cancel"});
  });
}
window.IconPickerHost = {
  async postMessage(message) {
    try {
      if (message.type === "ready") {
        const response = await fetch("/layout");
        if (!response.ok) throw new Error(await response.text());
        layoutTag=response.headers.get("ETag");
        const saved=JSON.parse(localStorage.getItem("iconPickerHistory") ?? "[]");
        const history=saved.map(item=>typeof item==="string" ? item : {...item,
          colorValue:item.colorValue ?? demoPalette.find(color=>color.id===item.colorId)?.value});
        window.dispatchEvent(new MessageEvent("message",{data:{type:"load",layout:await response.json(),locale,
          ...(embeddedPicker ? {colorPicker:params.get("color")!=="0"} : isPicker ? {
            palette:demoPalette.map(color=>({...color,label:window.IconPickerSectionLabels.colorLabel(locale,color.id)})),
          } : {palette:demoPalette}),history}}));
      } else if (message.type === "open-color-picker" && embeddedPicker) {
        window.parent.postMessage({...message,type:"icon-picker-open-color"},location.origin);
      } else if (message.type === "save") {
        const write=layoutWrites.then(async()=>{
          const response=await fetch("/layout",{method:"POST",headers:{
            "Content-Type":"application/json",...(layoutTag ? {"If-Match":layoutTag} : {}),
          },body:JSON.stringify(message.layout)});
          if(!response.ok)throw new Error(await response.text());
          layoutTag=response.headers.get("ETag");
        });
        layoutWrites=write.catch(()=>{});
        await write;
        window.dispatchEvent(new MessageEvent("message",{data:{type:"saved",revision:message.revision}}));
      } else if (message.type === "export") {
        const link = document.createElement("a");
        const url = URL.createObjectURL(new Blob([JSON.stringify(message.layout,null,2)],{type:"application/json"}));
        link.href = url; link.download = "icon-classification.json"; link.click();
        URL.revokeObjectURL(url);
        window.dispatchEvent(new MessageEvent("message",{data:{type:"exported"}}));
      } else if (message.type === "clear-history") {
        let type="history-cleared";
        try { localStorage.removeItem("iconPickerHistory"); }
        catch { type="clear-history-failed"; }
        window.dispatchEvent(new MessageEvent("message",{data:{type}}));
      } else if (message.type === "selected") {
        const recent=JSON.parse(localStorage.getItem("iconPickerHistory") ?? "[]");
        const entry={id:message.id,colorId:message.colorId,colorValue:message.colorValue};
        const history=recent.map(value=>typeof value==="string" ? {id:value} : value);
        localStorage.setItem("iconPickerHistory",JSON.stringify([entry,...history.filter(item=>
          item && (item.id!==entry.id || item.colorId!==entry.colorId))].slice(0,16)));
        if(embeddedPicker)window.parent.postMessage({...message,type:"icon-picker-selected"},location.origin);
        else document.getElementById("status").textContent=message.id;
      } else if (message.type === "cancel") {
        if(embeddedPicker)window.parent.postMessage({type:"icon-picker-cancel"},location.origin);
        else location.href="/organizer";
      }
    } catch (error) {
      if (isPicker && (message.type==="ready" || message.type==="selected")) {
        const key=message.type==="ready" ? "loadFailed" : "selectionSaveFailed";
        document.getElementById("status").textContent=window.IconPickerSectionLabels.text(locale,key);
        console.error(error);
        return;
      }
      window.dispatchEvent(new MessageEvent("message",{data:{type:"error",message:String(error)}}));
      document.getElementById("status").textContent=String(error);
    }
  }
};
