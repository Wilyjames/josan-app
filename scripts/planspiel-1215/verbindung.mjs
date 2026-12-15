// Planspiel 1215 · maquette — la couche « verbindung » : les interactions de l'inventaire dont les DEUX bouts sont dessinés
// dans la ville mais que nulle autre couche ne reliait. Entrée : verbinden.json écrit par stadt-pruefen.cjs
// (défaut : $TMPDIR/stadt-pruefen/verbinden.json). Sortie : docs/planspiel-1215/stadt/schicht-verbindung.js.
// Rien n'est calculé : chaque lien vient de inventar.json (id I-…), cité dans le Verlauf de l'élément.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
const WURZEL = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const quelle = process.argv[2] || path.join(os.tmpdir(), "stadt-pruefen", "verbinden.json");
const neu = JSON.parse(fs.readFileSync(quelle, "utf8"));
const ziel = path.join(WURZEL, "docs/planspiel-1215/stadt/schicht-verbindung.js");
// garder les paires déjà écrites (un lien relié ne figure plus dans verbinden.json au passage suivant)
let alt = [];
if (fs.existsSync(ziel)) { const m = /const PAARE = (\[[\s\S]*?\]);\n/.exec(fs.readFileSync(ziel, "utf8")); if (m) alt = JSON.parse(m[1]); }
const map = new Map(alt.map((p) => [p.inv, p]));
for (const p of neu) map.set(p.inv, { inv: p.inv, gruppe: p.gruppe, was: p.was, von: p.von, nach: p.nach });
const PAARE = [...map.values()].sort((a, b) => a.inv.localeCompare(b.inv));
const js = `// Planspiel 1215 · Stadt 3D — couche « verbindung » (GÉNÉRÉE par scripts/planspiel-1215/verbindung.mjs, ne pas éditer à la main).
// ${PAARE.length} interactions de l'inventaire (inventar.json, ids I-…) dont les deux bouts sont dans la ville : reliées ici dans
// les deux sens (un clic sur un bout allume l'autre) et dessinées en UNE seule ligne fusionnée, visible en vue « Abhängigkeiten ».
(function () {
  const Z = window.ZS; if (!Z) return;
  const PAARE = ${JSON.stringify(PAARE)};
  const BEZ = new Map(); const add = (a, b, p) => { if (!BEZ.has(a)) BEZ.set(a, []); BEZ.get(a).push([b, p]); };
  for (const p of PAARE) { add(p.von, p.nach, p); add(p.nach, p.von, p); }
  Z.schicht({
    name: "verbindung",
    bauen(ctx) {
      const T = window.THREE, pts = [];
      for (const p of PAARE) { const a = Z.wo(p.von), b = Z.wo(p.nach); if (!a || !b) continue; pts.push(a.x, a.y + 0.6, a.z, b.x, b.y + 0.6, b.z); }
      if (!pts.length) return;
      const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pts, 3));
      const l = new T.LineSegments(g, Z.linienMat(Z.farbe ? Z.farbe("z-blau") : "#6FA8DC", { deckkraft: 0.55 }));
      Z.ebene(l, "abh"); ctx.gruppe.add(l);
    },
    bezug(id) { return (BEZ.get(id) || []).map(([b]) => b); },
  });
})();
`;
fs.writeFileSync(ziel, js);
console.log("schicht-verbindung.js :", PAARE.length, "paires");
