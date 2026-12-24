// Order of the tool pages, taken from the Tools page so there is one list to maintain
const fs = require("fs");
const path = require("path");
const matter = require("gray-matter");
module.exports = function () {
  const fm = matter(fs.readFileSync(path.join(__dirname, "..", "tools.md"), "utf8")).data;
  return (fm.tool || []).filter(t => t.link && !/^https?:/.test(t.link)).map(t => ({ name: t.name, url: "/" + String(t.link).replace(/^\/|\/$/g, "") + "/" }));
};
