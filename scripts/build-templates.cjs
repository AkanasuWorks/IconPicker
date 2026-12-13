const fs = require("node:fs");
const pages = Object.fromEntries(["organizer","picker"].map(kind =>
  [kind, fs.readFileSync("assets/" + kind + ".html", "utf8")]));
fs.writeFileSync("src/templates.cjs", "module.exports = " + JSON.stringify(pages, null, 2) + ";\n");
