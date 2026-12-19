const $=id=>document.getElementById(id);
const popup=$("popup"), frame=popup.querySelector("iframe"), colorDialog=$("color-dialog");
const colors=[
  {value:"#88939c"},
  {id:"gray",value:"#939aa6"}, {id:"brown",value:"#a67c59"},
  {id:"orange",value:"#dc873a"}, {id:"yellow",value:"#c9b64a"},
  {id:"green",value:"#51a66b"}, {id:"blue",value:"#568ee0"},
  {id:"purple",value:"#a47add"}, {id:"pink",value:"#d18dac"},
  {id:"red",value:"#e15b64"},
];
let colorRequest, result;
const language=$("language");
language.value=new URLSearchParams(location.search).get("lang")==="en" ? "en" : "ja";
const previewText=key=>window.IconPickerSectionLabels.text(language.value,key);
function localizePreview() {
  document.documentElement.lang=language.value;
  $("preview-description").textContent=previewText("preview");
  $("open").textContent=previewText("openPicker");
  $("enable-color-label").textContent=previewText("enableColor");
  $("language-label").textContent=previewText("language");
  frame.title=previewText("openPicker");
  $("color-title").textContent=previewText("chooseColor");
  $("cancel-color").textContent=previewText("cancel");
}
localizePreview();
language.addEventListener("change",()=>{
  localizePreview();
  const url=new URL(location.href);
  if (language.value==="en") url.searchParams.set("lang","en");
  else url.searchParams.delete("lang");
  history.replaceState(null,"",url);
});
$("open").onclick=()=>{
  const params=new URLSearchParams({embedded:"1",color:$("enable-color").checked?"1":"0",
    lang:language.value});
  frame.src="/picker?"+params;
  popup.showModal();
};
function openColor(message) {
  if (colorDialog.open) return;
  colorRequest=message;
  result=undefined;
  const choices=$("color-choices");
  choices.replaceChildren();
  for (const color of colors) {
    const button=document.createElement("button");
    button.type="button";
    const label=color.id ? window.IconPickerSectionLabels.colorLabel(language.value,color.id) : previewText("defaultColor");
    button.title=label;
    button.setAttribute("aria-label",label);
    button.setAttribute("aria-pressed",String(color.id===message.colorId));
    button.style.backgroundColor=color.value;
    button.onclick=()=>{
      result=color.id ? {id:color.id,value:color.value} : null;
      colorDialog.close();
    };
    choices.append(button);
  }
  colorDialog.showModal();
  positionColor();
  choices.querySelector('[aria-pressed="true"]')?.focus();
}
function positionColor() {
  if (!colorDialog.open || !colorRequest) return;
  const {anchor}=colorRequest;
  if (!anchor || !["x","y","width","height"].every(key=>Number.isFinite(anchor[key]))) return;
  const frameRect=frame.getBoundingClientRect(), box=colorDialog.getBoundingClientRect();
  const x=frameRect.left+anchor.x, y=frameRect.top+anchor.y;
  const below=y+anchor.height+6;
  const top=below+box.height+8<=innerHeight ? below : y-box.height-6;
  colorDialog.style.left=Math.max(8,Math.min(x,innerWidth-box.width-8))+"px";
  colorDialog.style.top=Math.max(8,Math.min(top,innerHeight-box.height-8))+"px";
}
window.addEventListener("resize",positionColor);
$("cancel-color").onclick=()=>colorDialog.close();
colorDialog.addEventListener("close",()=>{
  if (colorRequest && popup.open) frame.contentWindow.postMessage({
    type:"icon-picker-color-result",requestId:colorRequest.requestId,color:result,
  },location.origin);
  colorRequest=undefined;
});
if (!("closedBy" in HTMLDialogElement.prototype)) {
  colorDialog.addEventListener("click",event=>{
    if (event.target!==colorDialog) return;
    const bounds=colorDialog.getBoundingClientRect();
    if (event.clientX<bounds.left || event.clientX>bounds.right ||
        event.clientY<bounds.top || event.clientY>bounds.bottom) colorDialog.close();
  });
}
window.addEventListener("message",event=>{
  if (!popup.open || event.origin!==location.origin || event.source!==frame.contentWindow) return;
  const message=event.data;
  if (message?.type==="icon-picker-open-color") {
    if ($("enable-color").checked) openColor(message);
  } else if (message?.type==="icon-picker-selected") {
    $("selection").textContent=[message.id,message.colorId].filter(Boolean).join(" · ");
    popup.close();
  } else if (message?.type==="icon-picker-cancel") {
    popup.close();
  }
});
