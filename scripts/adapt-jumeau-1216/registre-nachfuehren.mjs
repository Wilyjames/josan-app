// ADAPT JUMEAU 16.12 — après une modification d'un fichier DÉJÀ lu en entier (par ADAPT JUMEAU), étire sa dernière tranche
// au nouveau nombre de lignes et y ajoute le constat de la modification. Usage : node … <fichier> "<constat de la modification>"
import fs from "node:fs";
const [f, constat] = process.argv.slice(2);
const REG = "docs/adapt-jumeau-1216/registre.json";
const r = JSON.parse(fs.readFileSync(REG, "utf8"));
const t = fs.readFileSync(f, "utf8"); const n = t.split("\n").length - (t.endsWith("\n") ? 1 : 0);
const e = r.fichiers[f]; if (!e) { console.error("absent du registre"); process.exit(1); }
const last = e.tranches[e.tranches.length - 1]; last[1] = n; if (constat && !last[2].includes(constat)) last[2] += ` — ADAPT : ${constat}`;
e.lignes = n; fs.writeFileSync(REG, JSON.stringify(r, null, 1) + "\n"); console.log(f, n);
