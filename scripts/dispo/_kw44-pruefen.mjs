//  VÉRIFICATION champ par champ, LECTURE SEULE : la KW 44 telle que la porte
//  de lecture de l'app la rend (plan_woche_lesen) contre le classeur repassé
//  par le MÊME pipeline que la pose. Les tampons `stand` (date de pose) sont
//  les seuls champs ignorés : ils datent le geste, pas le contenu.
import { readFileSync } from "node:fs";
import * as XLSX from "xlsx";
import { refs, sql } from "../v10/balayage/sql-mondes.mjs";
import { dispoLesen } from "../../src/lib/dispoImport.js";
import { packWeek, unpackWeek } from "../../src/lib/woche.js";
import { namenAnwenden, namenZuordnen, sidsUebernehmen, wocheZaehlen, alleNamenAufloesen } from "../../src/lib/dispo/wocheErsetzenPlan.js";
import { artikelZuName, einheitlicherName } from "../../src/modules/material/materialName.js";
import { uid, clean } from "../../src/lib/format.js";

const welt = { prod: "production", staging: "staging" }[process.argv[2]];
const klassor = process.argv[3];
const tag = "26.10-01.11.26";
if (!welt || !refs[welt] || !klassor) { console.error("usage : _kw44-pruefen.mjs prod|staging <xlsx>"); process.exit(2); }
const sqlText = (s) => `'${String(s).replace(/'/g, "''")}'`;
const CLAIMS = JSON.stringify({ user_role: "administrator", user_roles: ["administrator"] });
const j = (v) => (typeof v === "object" ? v : JSON.parse(v));
const lesen = async (key) => { const l = await sql(welt, `select value, version from public.app_state where key = ${sqlText(key)}`); return l.length ? l[0] : null; };
const rpc = async (a) => { const l = await sql(welt, `select set_config('request.jwt.claims', ${sqlText(CLAIMS)}, false); select (${a})::text as r;`); return JSON.parse(l[0].r); };

//  ① LA SEMAINE DU SERVEUR, par la porte que l'app lit.
const server = await rpc(`public.plan_woche_lesen(${sqlText(tag)})`);
if (!server || !server.woche) { console.error("ROUGE : le serveur ne rend aucune semaine."); process.exit(1); }

//  ② L'ATTENDU : le classeur, repassé par le même pipeline (déterministe
//     hors tampons de date).
const wb = XLSX.read(readFileSync(klassor), { type: "buffer" });
const lese = dispoLesen(wb, { von: "2026-10-26", bis: "2026-11-01" });
const ausKlassor = lese.wochen.find((w) => w.montag === "2026-10-26");
const sdActuel = j((await lesen("app:stammdaten")).value);
const inventar = (j((await lesen("state:material")).value) || {}).inventar || [];
const neu = unpackWeek(packWeek(ausKlassor.week));
if (!neu.monday) neu.monday = "2026-10-26";
namenAnwenden(neu);
alleNamenAufloesen(neu, sdActuel.mitarbeiter, uid, { anlegen: false });
namenZuordnen(neu, sdActuel.mitarbeiter);
const ENTSCHIEDEN = { "fa": "std-fa-normal", "atws": "std-atws-zollner" };
for (const b of neu.blocks || []) for (const mm of b.mat || []) {
  if (!mm || !clean(mm.name)) continue;
  const d = ENTSCHIEDEN[clean(mm.name).toLowerCase()];
  const t = d && !mm.artikelId ? artikelZuName(mm.name, inventar, d) : artikelZuName(mm.name, inventar, mm.artikelId);
  if (t.artikel) { mm.name = einheitlicherName(mm.name, t.artikel); mm.artikelId = t.artikel.id; }
}

//  ③ LA COMPARAISON : sans les tampons, et sans les sid (le serveur en forge
//     pour les Schichten neuves ; l'identité comparée est le CONTENU).
const ohneStempel = (w) => JSON.parse(JSON.stringify(w, (k, v) => (k === "stand" || k === "sid" ? undefined : v)));
const ist = ohneStempel(unpackWeek(server.woche));
const soll = ohneStempel(unpackWeek(packWeek(unpackWeek(packWeek(neu)))));
const zi = wocheZaehlen(packWeek(ist)), zs = wocheZaehlen(packWeek(soll));
console.log(`serveur : ${zi.kaesten} Kästen, ${zi.schichten} Schichten, ${zi.personen} affectations, ${zi.material} matériels`);
console.log(`classeur: ${zs.kaesten} Kästen, ${zs.schichten} Schichten, ${zs.personen} affectations, ${zs.material} matériels`);
let rot = 0;
const sag = (wo, a, b) => { rot++; if (rot <= 25) console.log(`  ROUGE ${wo}\n    serveur : ${JSON.stringify(a)}\n    classeur: ${JSON.stringify(b)}`); };
if (ist.blocks.length !== soll.blocks.length) sag("nombre de Kästen", ist.blocks.length, soll.blocks.length);
const n = Math.min(ist.blocks.length, soll.blocks.length);
for (let bi = 0; bi < n; bi++) {
  const A = ist.blocks[bi], B = soll.blocks[bi];
  for (const feld of ["titles", "days", "zusatz", "mat", "pers", "ap", "tp", "artDerArbeit", "hinweis"]) {
    const a = JSON.stringify(A[feld] ?? null), b = JSON.stringify(B[feld] ?? null);
    if (a !== b) sag(`Kasten ${bi}, champ ${feld}`, A[feld], B[feld]);
  }
}
//  Les affectations une à une, à plat : jour|baustelle|nom|fonction|id.
const flach = (w) => { const out = [];
  (w.blocks || []).forEach((b, bi) => (b.pers || []).forEach((p) => (p.perDay || []).forEach((x, d) => {
    if (!x || (!clean(x.gemeldet) && !clean(x.funktion))) return;
    out.push(`${bi}|${d}|${clean((b.titles || []).find(Boolean))}|${clean(x.funktion)}|${clean(x.gemeldet)}|${clean(x.maId)}|${clean(x.abgerechnet)}|${clean(x.abMaId)}`);
  }))); return out.sort(); };
const fi = flach(ist), fs = flach(soll);
const si = new Set(fi), ss = new Set(fs);
const nurServer = fi.filter((x) => !ss.has(x)), nurKlassor = fs.filter((x) => !si.has(x));
console.log(`affectations à plat : serveur ${fi.length}, classeur ${fs.length}`);
for (const x of nurServer) { rot++; console.log(`  ROUGE seulement au serveur : ${x}`); }
for (const x of nurKlassor) { rot++; console.log(`  ROUGE seulement au classeur : ${x}`); }
console.log(rot === 0 ? "\nVERT : la semaine du serveur EST le classeur, champ par champ (hors tampons de date et sid)." : `\n${rot} ROUGE(S).`);
process.exit(rot === 0 ? 0 : 1);
