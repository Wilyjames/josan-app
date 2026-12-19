#!/usr/bin/env node
// C 1219d (ordre COORD2) : fait passer l'import `node:fs` d'un banc par gardeFsStreng (scripts/paie-garde.mjs) — PAIE_NAME /i ||
// /(^|\/)lohn/i appliqué par NOM avant toute lecture : ses parcours ne voient aucune entrée de paie, toute lecture de paie lève.
// Usage : node scripts/c2-paie/bancs-garde-fs.mjs <banc> … — n'ouvre jamais un fichier de paie (refus par istPaieStreng avant lecture).
import fs from "node:fs"; import path from "node:path";
import { istPaieStreng } from "../paie-garde.mjs";
const IMP = /^import\s+([^;"']*?)\s+from\s+["'](node:)?fs["'];?[ \t]*$/m;
const MARKE = "gardeFsStreng(";
const MIG = process.argv.includes("--mig");   // + migrations *lohn* invisibles et illisibles (bancs qui balaient le texte des migrations)
for (const datei of process.argv.slice(2).filter((a) => a !== "--mig")) {
  if (istPaieStreng(datei)) { console.log(`PAIE (non ouvert) ${datei}`); continue; }
  let s = fs.readFileSync(datei, "utf8");
  if (s.includes(MARKE)) { if (MIG && s.includes("gardeFsStreng(__fsRoh)")) { fs.writeFileSync(datei, s.replace("gardeFsStreng(__fsRoh)", "gardeFsStreng(__fsRoh, { migrationen: true })")); console.log(`mig ${datei}`); } else console.log(`déjà ${datei}`); continue; }
  const m = s.match(IMP); if (!m) { console.log(`SANS-IMPORT ${datei}`); continue; }
  if (s.match(new RegExp(IMP.source, "gm")).length > 1) { console.log(`MULTI ${datei}`); continue; }
  let rel = path.relative(path.dirname(datei), "scripts/paie-garde.mjs").split(path.sep).join("/"); if (!rel.startsWith(".")) rel = `./${rel}`;
  const klausel = m[1].trim(); const teile = [];
  const def = klausel.match(/^(\*\s+as\s+)?([A-Za-z_$][\w$]*)\s*(,|$)/); const ben = klausel.match(/\{([^}]*)\}/);
  if (def) teile.push(`const ${def[2]} = __paieFs;`);
  if (ben) teile.push(`const { ${ben[1].split(",").map((x) => x.trim()).filter(Boolean).map((x) => x.replace(/\s+as\s+/, ": ")).join(", ")} } = __paieFs;`);
  if (!teile.length) { console.log(`FORME ${datei}`); continue; }
  const neu = `import __fsRoh from "node:fs"; import { gardeFsStreng } from "${rel}"; const __paieFs = gardeFsStreng(__fsRoh${MIG ? ", { migrationen: true }" : ""}); ${teile.join(" ")}   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\\/)lohn/i écartés par NOM avant toute lecture`;
  s = s.replace(IMP, neu); fs.writeFileSync(datei, s); console.log(`ok ${datei}`);
}
