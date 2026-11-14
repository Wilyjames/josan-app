#!/usr/bin/env node
// ============================================================
//  L5 · MONDES INVENTÉS pour tester l5-paie-aus-ein.mjs en local (aucune donnée réelle :
//  personnes « Fiktiv … », taux 15 €, comme src/__tests__/allumage-c6/c6-preuve-avant-apres.test.js).
//  Écrit deux exports au format de export.sql :
//    monde-a.json : nurBestaetigt AUS — Minijob 6 h de chantier (+ témoin Vollzeit 6 h ; la fonction 999 Büro n'existe pas dans le plan), Feiertag (nuit 24→25.12 + témoin),
//                   Urlaub sans Vertragsart (+ témoin Vollzeit) ;
//    monde-b.json : nurBestaetigt AN — Schicht confirmée sous l'ancienne graphie de clé (+ témoin).
//  Aufruf : node test/monde-invente.mjs --app <checkout> --dans <dossier>
// ============================================================
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const args = process.argv.slice(2);
const opt = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const app = opt("--app"), dans = opt("--dans");
if (!app || !dans) { console.error("Aufruf : --app <checkout> --dans <dossier>"); process.exit(2); }
const imp = (p) => import(pathToFileURL(join(app, p)).href);
const { weekEinsaetze, schnappschuss, fingerprint, setBestaetigungsTor } = await imp("src/lib/woche.js");
const { wKey, sKey } = await imp("src/modules/bestaetigung/logic.js");

const LEER = { uhrzeit: "", kunde: "", anr: "", pnr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "" };
/** Une semaine : `schichten` = [{ name, tag (0 = lundi), uhrzeit, funktion }], un bloc par Schicht. */
const woche = (tag, monday, schichten) => ({ tag, monday, blocks: schichten.map((s, i) => ({ addr: "", rechnr: "", titles: ["BS-L5-" + i, "", "", "", "", "", ""],
  days: [0, 1, 2, 3, 4, 5, 6].map((d) => (d === s.tag ? { ...LEER, uhrzeit: s.uhrzeit, kunde: "OT", anr: "A-" + i, pnr: "P-" + i } : {})),
  pers: [{ perDay: [0, 1, 2, 3, 4, 5, 6].map((d) => (d === s.tag ? { funktion: s.funktion || "100 SI", gemeldet: s.name, abgerechnet: "", auto: "" } : {})) }], mat: [] })) });
const lohn = (ids) => Object.fromEntries(ids.map((id) => [id, { std: 15 }]));

// ---------------- monde A ----------------
const MA_A = [
  { id: "l5-mj", name: "Fiktiv Minijob", vertrag: "geringfuegig_40" },
  { id: "l5-vz6", name: "Fiktiv Vollzeit Kurz", vertrag: "vollzeit_168" },
  { id: "l5-f", name: "Fiktiv Feiertag", vertrag: "vollzeit_168" },
  { id: "l5-ft", name: "Fiktiv Normaltag", vertrag: "vollzeit_168" },
  { id: "l5-o", name: "Fiktiv Ohne Vertrag", vertrag: "" },
  { id: "l5-v", name: "Fiktiv Vollzeit", vertrag: "vollzeit_168" },
];
const KW46 = woche("KW46", new Date(2026, 10, 9).toISOString(), [
  { name: "Fiktiv Minijob", tag: 1, uhrzeit: "07:00-13:00" },
  { name: "Fiktiv Vollzeit Kurz", tag: 1, uhrzeit: "07:00-13:00" },
]);
const KW51 = woche("KW51", new Date(2026, 11, 14).toISOString(), [{ name: "Fiktiv Normaltag", tag: 2, uhrzeit: "07:00-15:30" }]);
const KW52 = woche("KW52", new Date(2026, 11, 21).toISOString(), [{ name: "Fiktiv Feiertag", tag: 3, uhrzeit: "20:00-04:00" }]);
const urlaub = (ma) => ({ id: "U-" + ma.id, typ: "urlaub", name: ma.name, maId: ma.id, status: "genehmigt", von: "2026-11-10", bis: "2026-11-11" });
const mondeA = { typ: "l5-export", le: "monde-invente-A", read_from: {}, keys: {
  "app:stammdaten": { mitarbeiter: MA_A, funktionsZusaetze: {} }, "state:lohnsaetze": { loehne: lohn(MA_A.map((m) => m.id)) },
  "state:lohnkonfig": { nurBestaetigt: false }, "state:antraege": [urlaub(MA_A[4]), urlaub(MA_A[5])],
  "plan:index": ["KW46", "KW51", "KW52"], "plan:week:KW46": KW46, "plan:week:KW51": KW51, "plan:week:KW52": KW52 } };

// ---------------- monde B ----------------
const MA_B = [{ id: "l5-b", name: "Fiktiv Bestaetigt Alt", vertrag: "vollzeit_168" }, { id: "l5-bt", name: "Fiktiv Bestaetigt Neu", vertrag: "vollzeit_168" }];
const MONTAG = new Date(2026, 10, 9).toISOString();
const KW46B = woche("KW46", MONTAG, [{ name: MA_B[0].name, tag: 0, uhrzeit: "07:00-16:00" }, { name: MA_B[1].name, tag: 0, uhrzeit: "07:00-16:00" }]);
setBestaetigungsTor(null);
const conf2 = {};
for (const [i, e] of weekEinsaetze(KW46B).entries()) {
  const snap = schnappschuss(e, MONTAG);
  const eintrag = { schichten: { [sKey(e)]: { st: "bestaetigt", ts: "2026-11-09T18:00:00Z", v: fingerprint(snap), snap } } };
  conf2[e.name === MA_B[0].name ? `KW46_${e.name}` : wKey("KW46", e.name)] = eintrag;   // l'un sous la graphie d'avant le n°345
  void i;
}
const mondeB = { typ: "l5-export", le: "monde-invente-B", read_from: {}, keys: {
  "app:stammdaten": { mitarbeiter: MA_B, funktionsZusaetze: {} }, "state:lohnsaetze": { loehne: lohn(MA_B.map((m) => m.id)) },
  "state:lohnkonfig": { nurBestaetigt: true }, "state:conf": {}, "state:conf2": conf2,
  "plan:index": ["KW46"], "plan:week:KW46": KW46B } };

mkdirSync(dans, { recursive: true });
writeFileSync(join(dans, "monde-a.json"), JSON.stringify(mondeA));
writeFileSync(join(dans, "monde-b.json"), JSON.stringify(mondeB));
console.log("mondes inventés écrits : monde-a.json, monde-b.json");
