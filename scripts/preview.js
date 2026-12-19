const $=id=>document.getElementById(id);
const popup=$("popup"), frame=popup.querySelector("iframe"), colorDialog=$("color-dialog");
const colors=[
  {label:"標準",value:"#88939c"},
  {id:"gray",label:"灰",value:"#939aa6"}, {id:"brown",label:"茶",value:"#a67c59"},
  {id:"orange",label:"橙",value:"#dc873a"}, {id:"yellow",label:"黄",value:"#c9b64a"},
  {id:"green",label:"緑",value:"#51a66b"}, {id:"blue",label:"青",value:"#568ee0"},
  {id:"purple",label:"紫",value:"#a47add"}, {id:"pink",label:"桃",value:"#d18dac"},
  {id:"red",label:"赤",value:"#e15b64"},
];
let colorRequest, result;
$("english").checked=new URLSearchParams(location.search).get("lang")==="en";
$("open").onclick=()=>{
  const params=new URLSearchParams({embedded:"1",color:$("enable-color").checked?"1":"0",
    lang:$("english").checked?"en":"ja"});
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
    button.title=color.label;
    button.setAttribute("aria-label",color.label);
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
