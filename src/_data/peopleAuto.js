// Everyone in people.json who doesn't have a hand-written profile in src/people/ gets a generated page.
// Course Development and Media Production get a portfolio; everyone else gets a simple page.
const fs = require("fs");
const path = require("path");
module.exports = function () {
  const dir = path.join(__dirname, "..", "people");
  const written = new Set();
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith(".md") || f.startsWith("_")) continue;
    const m = fs.readFileSync(path.join(dir, f), "utf8").match(/^name:\s*(.+)$/m);
    if (m) written.add(m[1].trim().replace(/^['"]|['"]$/g, ""));
  }
  const people = require("./people.json").teamMembers;
  const email = n => {
    const parts = n.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z\s-]/g, "").split(/\s+/);
    return parts[0] + "." + parts[parts.length - 1] + "@adelaide.edu.au";
  };
  return people
    .filter(p => !written.has(p.name.trim()))
    .map(p => ({
      name: p.name.trim(),
      position: (p.position || "").trim(),
      team: p.team || "",
      portfolio: p.team === "devel" || p.team === "media",
      email: email(p.name),
      linkedin: p.linkedin || "",
      profile: p.profile || "",
      profileLabel: p.profileLabel || "",
      title: p.title || "",
      unit: p.unit || "",
      interests: p.interests || []
    }));
};
