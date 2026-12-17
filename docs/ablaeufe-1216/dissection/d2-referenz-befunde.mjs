// B1 (17.12) · verse les stufen_befunde des lots D2 (D2.json) dans d2-stufen-referenz.json, rangés par domaine,
// et pose les deux constats de structure relevés par les lots tagesbericht : le domaine komm (exécuteur réel)
// et les deux échelles du Netz. Idempotent. Usage : node docs/ablaeufe-1216/dissection/d2-referenz-befunde.mjs
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const D2 = JSON.parse(readFileSync(path.join(HIER, "D2.json"), "utf8"));
const P = path.join(HIER, "d2-stufen-referenz.json");
const REF = JSON.parse(readFileSync(P, "utf8"));

// domaine d'un constat : komm s'il parle du bereich kommunikation, sinon celui du lot
const domaine = (b) => {
  const t = b.text || b.befund || "";
  if (/\bkomm\b|kommunikation/i.test(t)) return "komm";
  if (/^ln/.test(b.lot)) return "ln";
  if (/^(projekte|projektierung|anschlaege)/.test(b.lot)) return "projekte";
  if (/^tagesbericht/.test(b.lot)) return "netz";
  return "keiner";   // notation : aucun niveau lu
};

REF.domaenen.komm = {
  regler: "selbststaendigkeit_bereich « kommunikation » (autopilot_bereich('komm'), supabase/migrations/20261214120200_autopilot_autonomie.sql:178)",
  schalter: "komm_autopilot_1214 (tic pg_cron '11,41 * * * *', supabase/migrations/20261214190000_komm_autopilot_1214.sql:523)",
  befund_start: "Seul domaine du périmètre D2 avec un EXÉCUTEUR réel : komm_autopilot_1214_regel_an(p_id) lit autopilot_darf('komm', noetig) avec un niveau requis par geste (supabase/migrations/20261214190000_komm_autopilot_1214.sql:107-131). Les lignes anschlaege portent pourtant la domaene « leistung » et le Sakra-Kanal ni le Zielgespräch n'y sont branchés (constats ci-dessous).",
  "1": { tut: "Cloche", pfad: "supabase/migrations/20261214190000_komm_autopilot_1214.sql:107-113 (niveau requis par geste)" },
  "2": { tut: "Vorschlag", pfad: "Regler ohne Wirkung — aucun chemin de proposition dans komm" },
  "3": { tut: "Nach Ja ausführen", pfad: "Regler ohne Wirkung — le niveau 3 ne fait que sonner (weitergabe_erinnern, 20261214190000_komm_autopilot_1214.sql:110), aucun Ja attendu" },
  "4": { tut: "Agit seul", pfad: "supabase/migrations/20261214190000_komm_autopilot_1214.sql:120-131" },
  "5": { tut: "Apprentissage", pfad: "Regler ohne Wirkung (stand.js:100)" },
};
REF.netz_skalen = {
  befund: "Le Netz a DEUX échelles qui ne se parlent pas : la Steuerung 0–3 par élément (signal, Ablauf, pas, fonction ; 0 Aus, 1 Vorschlagen, 2 Automatisch mit Einspruch, 3 Automatisch — src/modules/tagesbericht/netzSteuerung.js:22, plafonds paie 0 / protégé 1 / sinon 3 schrittSteuerung.js:181-191) et le curseur 1–5 « Selbstständigkeit » (bereich ablaeufe). Le 3 du Netz est « automatique », le 3 de la référence est « nach Ja » (stand.js:98).",
  belege: ["src/modules/tagesbericht/netzSteuerung.js:22", "src/modules/tagesbericht/schrittSteuerung.js:56, 181-191", "src/modules/tagesbericht/stufe3Vorschlag.js:2-10, 107", "src/modules/zwillingRegler/etape7/stand.js:95-101"],
};
const sb = {};
for (const b of D2.stufen_befunde) { const d = domaine(b); (sb[d] || (sb[d] = [])).push({ lot: b.lot, text: b.text || b.befund, ...(b.ou ? { ou: b.ou } : {}), ...(b.beleg ? { beleg: b.beleg } : {}), ...(b.ref ? { ref: b.ref } : {}) }); }
REF.stufen_befunde = Object.fromEntries(Object.keys(sb).sort().map((k) => [k, sb[k]]));
REF._stufen_befunde = "Versés par d2-referenz-befunde.mjs depuis D2.json (constats des 14 lots sur les niveaux), rangés par domaine.";
writeFileSync(P, JSON.stringify(REF, null, 1) + "\n");
console.log(`référence : ${D2.stufen_befunde.length} stufen_befunde → ${Object.entries(sb).map(([k, v]) => `${k} ${v.length}`).join(", ")}`);
