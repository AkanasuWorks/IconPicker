const demoPalette=[
  {id:"red",label:"赤",value:"#e15b64"},
  {id:"orange",label:"橙",value:"#dc873a"},
  {id:"green",label:"緑",value:"#51a66b"},
  {id:"blue",label:"青",value:"#568ee0"},
  {id:"purple",label:"紫",value:"#a47add"},
  {id:"gray",label:"灰",value:"#939aa6"},
];
let layoutTag, layoutWrites=Promise.resolve();
const embeddedPicker=window.parent!==window && new URLSearchParams(location.search).has("embedded");
if(embeddedPicker) {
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
        window.dispatchEvent(new MessageEvent("message",{data:{type:"load",layout:await response.json(),palette:demoPalette,history:JSON.parse(localStorage.getItem("iconPickerHistory") ?? "[]")}}));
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
      } else if (message.type === "selected") {
        const recent=JSON.parse(localStorage.getItem("iconPickerHistory") ?? "[]");
        const entry={id:message.id,colorId:message.colorId};
        const history=recent.map(value=>typeof value==="string" ? {id:value} : value);
        localStorage.setItem("iconPickerHistory",JSON.stringify([entry,...history.filter(item=>
          item && (item.id!==entry.id || item.colorId!==entry.colorId))].slice(0,14)));
        if(embeddedPicker)window.parent.postMessage({type:"icon-picker-selected",id:message.id,colorId:message.colorId},location.origin);
        else document.getElementById("status").textContent=message.id;
      } else if (message.type === "cancel") {
        if(embeddedPicker)window.parent.postMessage({type:"icon-picker-cancel"},location.origin);
        else location.href="/organizer";
      }
    } catch (error) {
      window.dispatchEvent(new MessageEvent("message",{data:{type:"error",message:String(error)}}));
      document.getElementById("status").textContent=String(error);
    }
  }
};
