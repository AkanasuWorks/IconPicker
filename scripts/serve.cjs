const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.resolve(__dirname, "..");
const variants = require("../assets/variants.js");
const {renderPage, model} = require("../src/index.cjs");
const context = {};
vm.runInNewContext(fs.readFileSync(path.join(root,"assets/tabler-icons.js"),"utf8"),context);
const icons = context.IconPickerIcons.icons;
const layoutFile = path.join(root,"data/layout.json");
let saves = Promise.resolve();
const server = http.createServer(async (request,response) => {
  try {
    const address = new URL(request.url,"http://localhost");
    const previewAssets={"/preview":["preview.html","text/html; charset=utf-8"],"/preview.js":["preview.js","application/javascript"],"/preview.css":["preview.css","text/css"]};
    if(previewAssets[address.pathname]) {
      const [file,type]=previewAssets[address.pathname];response.setHeader("Content-Type",type);response.end(fs.readFileSync(path.join(__dirname,file)));return;
    }
    if (address.pathname === "/layout" && request.method === "GET") {
      await saves;
      response.setHeader("Content-Type","application/json");
      response.end(fs.readFileSync(layoutFile));
      return;
    }
    if (address.pathname === "/layout" && request.method === "POST") {
      const origin = request.headers.origin;
      if (origin && new URL(origin).host !== request.headers.host) {
        response.writeHead(403);response.end();return;
      }
      if (!request.headers["content-type"]?.startsWith("application/json")) {
        response.writeHead(415);response.end();return;
      }
      let body = "";
      for await (const chunk of request) {
        body += chunk;
        if (body.length > 4_000_000) throw new Error("Layout is too large");
      }
      const layout = JSON.parse(body);
      model.validate(layout,icons);
      variants.validate(layout);
      const write = saves.then(async () => {
        await fs.promises.writeFile(layoutFile+".tmp",JSON.stringify(layout,null,2)+"\n");
        await fs.promises.rename(layoutFile+".tmp",layoutFile);
      });
      saves = write.catch(()=>{});
      await write;
      response.end("{}");
      return;
    }
    if (address.pathname === "/" || address.pathname === "/organizer" || address.pathname === "/picker") {
      response.setHeader("Content-Type","text/html; charset=utf-8");
      response.end(renderPage(address.pathname === "/picker" ? "picker" : "organizer",{
        nonce:"local-development",cspSource:"'self'",asset:name=>"/assets/"+name,bridgeAsset:"/browser-host.js",
      }).replace("default-src 'none';", "default-src 'none'; connect-src 'self';"));
      return;
    }
    const name = path.basename(address.pathname);
    const asset = address.pathname === "/browser-host.js" ? path.join(__dirname,name) :
      address.pathname === "/assets/"+name ? path.join(root,"assets",name) : undefined;
    if (asset && fs.existsSync(asset) && fs.statSync(asset).isFile()) {
      response.setHeader("Content-Type",name.endsWith(".css")?"text/css":"application/javascript");
      response.end(fs.readFileSync(asset));
      return;
    }
    response.writeHead(404);response.end();
  } catch (error) {
    response.writeHead(400,{"Content-Type":"text/plain"});
    response.end(String(error));
  }
});
server.listen(Number(process.env.PORT ?? 4173),"127.0.0.1",() => {
  console.log("Organizer: http://127.0.0.1:"+server.address().port+"/organizer");
  console.log("Picker preview: http://127.0.0.1:"+server.address().port+"/preview");
});
