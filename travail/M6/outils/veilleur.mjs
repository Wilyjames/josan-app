// Veilleur (COORD=M6 par défaut ; COORD=M4, M5… pour un autre annuaire) : liste les messages NON acquittés des adresses de annuaire/<COORD>.md,
// plus vieux que AGE_MIN minutes, plus jeunes que FENETRE_H heures,
// pas encore signalés (ou signalés il y a plus de RAPPEL_MIN). Lecture seule du bus.
// Sortie : une ligne par adresse à réveiller : "<adresse> <session> <n> <id1,id2,...>".
// État des signalements : $ETAT (JSON, hors du dépôt).
import { readFileSync, readdirSync, existsSync, writeFileSync } from "node:fs";
import path from "node:path";
const BUS = process.env.BUS_DIR || process.cwd();
const ETAT = process.env.ETAT || `/tmp/veilleur-etat-${process.env.COORD || "M6"}.json`;
const AGE_MIN = +(process.env.AGE_MIN || 3), FENETRE_H = +(process.env.FENETRE_H || 6), RAPPEL_MIN = +(process.env.RAPPEL_MIN || 30);
const iM = process.argv.indexOf("--marquer"), marquer = iM >= 0;
// --marquer <id1,id2,...> : ne marque QUE ces ids (ceux qu'on a vraiment transmis). Sans liste : refus.
const aMarquer = new Set(marquer ? (process.argv[iM + 1] || "").split(",").filter(Boolean) : []);
if (marquer && !aMarquer.size) { console.error("--marquer exige la liste des ids transmis"); process.exit(2); }
const COORD = process.env.COORD || "M6";
const ann = readFileSync(path.join(BUS, `annuaire/${COORD}.md`), "utf8").split("\n")
  .map((l) => l.match(/^\|\s*([A-Z]\d[\w.-]*)\s*\|\s*(session_\w+)\s*\|/)).filter(Boolean).map((m) => [m[1], m[2]]);
const ls = (d) => (existsSync(d) ? readdirSync(d).filter((f) => f.endsWith(".md")).map((f) => f.slice(0, -3)) : []);
const ts = (id) => { const m = id.match(/^(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)(\d\d)Z/); return m ? Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5], +m[6]) : NaN; };
let etat = {}; try { etat = JSON.parse(readFileSync(ETAT, "utf8")); } catch {}
const now = Date.now(), out = [];
for (const [adr, ses] of ann) {
  const acks = new Set(ls(path.join(BUS, "acks", adr)));
  const ids = ls(path.join(BUS, "inbox", adr)).filter((id) => {
    if (acks.has(id)) return false;
    const age = (now - ts(id)) / 60000;
    if (!(age >= AGE_MIN && age <= FENETRE_H * 60)) return false;
    const vu = etat[id]; return !vu || (now - vu) / 60000 >= RAPPEL_MIN;
  });
  if (ids.length) { out.push(`${adr} ${ses} ${ids.length} ${ids.join(",")}`); if (marquer) for (const id of ids) if (aMarquer.has(id)) etat[id] = now; }
}
if (marquer) writeFileSync(ETAT, JSON.stringify(etat));
if (out.length) console.log(out.join("\n"));
