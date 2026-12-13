const templates = require("./templates.cjs");
const icons = require("../assets/icon-organizer-model.js");
function escapeAttribute(value) {
  return String(value).replaceAll("&", "&amp;").replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}
function renderPage(kind, options) {
  if (!templates[kind]) throw new Error("Unknown icon picker page");
  return templates[kind]
    .replaceAll("{{nonce}}", escapeAttribute(options.nonce))
    .replaceAll("{{cspSource}}", escapeAttribute(options.cspSource))
    .replaceAll("{{bridge}}", escapeAttribute(options.bridgeAsset))
    .replace(/\{\{asset:([^}]+)\}\}/g, (_, name) => escapeAttribute(options.asset(name)));
}
module.exports = {renderPage, model: icons, variants: require("../assets/variants.js"), defaultLayout: require("../data/layout.json")};
