import fs from "node:fs"; import path from "node:path";
const [ROOT, IN, OUT] = process.argv.slice(2);
const j = JSON.parse(fs.readFileSync(IN, "utf8"));
const app = fs.readFileSync(path.join(ROOT, "src/legacy/App.jsx"), "utf8").split("\n");
const appLine = (k) => { const re = new RegExp(`["'\` ]${k.replace(/[-]/g, "\\-")}["'\` ]`); const i = app.findIndex((l) => re.test(l)); return i >= 0 ? i + 1 : null; };
const ecran = (f) => {
  const k = ((f.sel.split(",")[0].match(/\.[a-zA-Z][\w-]*/g) || []).pop() || "").slice(1);
  const d = f.dateien.map((x) => x.replace(/^src\//, "").replace(/\.jsx?$/, ""));
  const a = d.some((x) => /legacy\/App$/.test(x)) && k ? appLine(k) : null;
  return d.map((x) => (/legacy\/App$/.test(x) && a ? `App.jsx:${a}` : x.split("/").slice(-2).join("/"))).join(", ") || "— (classe absente du JSX)";
};
const effet = (f) => f.prop.startsWith("background") ? `aplat clair ${f.farbe.replace(/ \(.*/, "")} reste clair en sombre${f.sticky ? " (barre collée)" : ""}` : `trait clair ${f.farbe.replace(/ \(.*/, "")} en sombre`;
const T = { 1: "HAUTE — fond clair figé d'une surface (barre, carte, bloc, tableau) visible au téléphone",
  2: "MOYENNE — fond clair figé d'un petit élément (pastille, bouton, cellule, survol)",
  3: "BASSE — trait (bordure) clair figé", 4: "À CONFIRMER — classe introuvable dans le JSX (morte, ou posée dynamiquement)" };
let md = "";
for (const g of [1, 2, 3, 4]) {
  const L = j.funde.filter((f) => f.grav === g);
  md += `\n### ${g}. ${T[g]} — ${L.length}\n\n| fichier:ligne | sélecteur | propriété | couleur figée | écran (composant) | effet en sombre | note |\n|---|---|---|---|---|---|---|\n`;
  for (const f of L) md += `| ${f.f.replace(/^src\//, "")}:${f.line} | \`${f.sel.slice(0, 70).replace(/\|/g, "\\|")}\` | ${f.prop} | ${f.farbe} | ${ecran(f)} | ${effet(f)} | ${[f.vielleicht ? "à vérifier : règle sombre voisine" : "", f.media ? f.media.replace(/\|/g, "/") : ""].filter(Boolean).join(" · ")} |\n`;
}
fs.writeFileSync(OUT, md);
console.log("ok", md.split("\n").length, "lignes");
