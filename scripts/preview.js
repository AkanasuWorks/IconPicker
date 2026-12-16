const popup=document.getElementById("popup"),frame=popup.querySelector("iframe"),open=document.getElementById("open");
open.onclick=()=>{frame.src="/picker?embedded=1";popup.showModal();};
window.addEventListener("message",event=>{if(event.origin!==location.origin||event.source!==frame.contentWindow)return;if(event.data?.type==="icon-picker-selected"){document.getElementById("selection").textContent=event.data.id;popup.close();}else if(event.data?.type==="icon-picker-cancel")popup.close();});
