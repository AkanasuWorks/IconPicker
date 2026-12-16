const fs = require("node:fs");
const path = require("node:path");
const {randomBytes} = require("node:crypto");
const {renderPage} = require("../src/index.cjs");

const root = path.resolve(__dirname, "..");
const output = path.resolve(process.argv[2] ?? path.join(root, "dist"));
const nonce = randomBytes(24).toString("hex");
const bridge = `window.IconPickerHost = typeof acquireVsCodeApi === "function"
  ? acquireVsCodeApi()
  : {postMessage(message) { if (parent !== window) parent.postMessage(message, "*"); }};`;
const markup = renderPage("picker", {
  nonce,
  cspSource: `'nonce-${nonce}'`,
  bridgeAsset: "host.js",
  asset: name => name,
}).replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, name) =>
  `<style nonce="${nonce}">${fs.readFileSync(path.join(root, "assets", name), "utf8")}</style>`
).replace(/<script nonce="[^"]+" src="([^"]+)"><\/script>/g, (_, name) => {
  const source = name === "host.js" ? bridge : fs.readFileSync(path.join(root, "assets", name), "utf8");
  return `<script nonce="${nonce}">${source.replace(/<\/script/gi, "<\\/script")}</script>`;
});

fs.mkdirSync(output, {recursive:true});
const license = ["LICENSE", "licenses/Tabler-MIT.txt"].map(name=>
  fs.readFileSync(path.join(root,name),"utf8")).join("\n");
fs.writeFileSync(path.join(output, "picker.html"),
  markup.replace("</head>", "<!-- IconPicker and Tabler Icons\n" + license.replaceAll("--", "—") + "\n--></head>"));
fs.copyFileSync(path.join(root, "data", "layout.json"), path.join(output, "layout.json"));
console.log(output);
