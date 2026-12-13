const popup=document.getElementById("popup"),frame=popup.querySelector("iframe"),open=document.getElementById("open");
open.onclick=()=>{frame.src="/picker?embedded=1";popup.showModal();};
popup.addEventListener("click",event=>{const r=popup.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)popup.close();});
window.addEventListener("message",event=>{if(event.origin!==location.origin||event.source!==frame.contentWindow)return;if(event.data?.type==="icon-picker-selected"){document.getElementById("selection").textContent=event.data.id;popup.close();}else if(event.data?.type==="icon-picker-cancel")popup.close();});
