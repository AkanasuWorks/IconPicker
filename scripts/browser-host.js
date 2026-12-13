window.IconPickerHost = {
  async postMessage(message) {
    try {
      if (message.type === "ready") {
        const response = await fetch("/layout");
        if (!response.ok) throw new Error(await response.text());
        window.dispatchEvent(new MessageEvent("message",{data:{type:"load",layout:await response.json(),history:JSON.parse(localStorage.getItem("iconPickerHistory") ?? "[]")}}));
      } else if (message.type === "save") {
        const response = await fetch("/layout",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(message.layout)});
        if (!response.ok) throw new Error(await response.text());
        window.dispatchEvent(new MessageEvent("message",{data:{type:"saved",revision:message.revision}}));
      } else if (message.type === "export") {
        const link = document.createElement("a");
        const url = URL.createObjectURL(new Blob([JSON.stringify(message.layout,null,2)],{type:"application/json"}));
        link.href = url; link.download = "icon-classification.json"; link.click();
        URL.revokeObjectURL(url);
        window.dispatchEvent(new MessageEvent("message",{data:{type:"exported"}}));
      } else if (message.type === "organize") {
        if(window.parent!==window && new URLSearchParams(location.search).has("embedded"))window.open("/organizer","_blank","noopener");
        else location.href="/organizer";
      } else if (message.type === "selected") {
        const recent=JSON.parse(localStorage.getItem("iconPickerHistory") ?? "[]");
        localStorage.setItem("iconPickerHistory",JSON.stringify([message.id,...recent.filter(id=>id!==message.id)].slice(0,14)));
        if(window.parent!==window && new URLSearchParams(location.search).has("embedded"))window.parent.postMessage({type:"icon-picker-selected",id:message.id},location.origin);
        else document.getElementById("status").textContent=message.id;
      } else if (message.type === "cancel") {
        if(window.parent!==window && new URLSearchParams(location.search).has("embedded"))window.parent.postMessage({type:"icon-picker-cancel"},location.origin);
        else location.href="/organizer";
      }
    } catch (error) {
      window.dispatchEvent(new MessageEvent("message",{data:{type:"error",message:String(error)}}));
      document.getElementById("status").textContent=String(error);
    }
  }
};
