//  24.10.2026 · NACHTRAG KW 44, trois décisions de Wilfrid (« 1- à rattacher
//  2- mets séparément comme 2 matériels 3- laisse tel quel ») :
//  ① trois noms rattachés à leur fiche (la seule proche, jumeau le plus
//     riche pour Zuntin) ; les trois sans aucune fiche restent tels quels ;
//  ② « Erdungsgarniture + 2 Seilen » scindé en DEUX matériels :
//     Erdungsgarnitur (article du Lager) + Seilen ×2 (nommé, sans article) ;
//  ③ la fiche « Kein Bestellung » n'est pas touchée.
//  Chemin d'écriture = celui de l'app (RPC plan_woche_schreiben + copie KV),
//  patron de sûreté de woche-ersetzen-tabellen.mjs. --anwenden pour écrire.
import { refs, sql } from "../v10/balayage/sql-mondes.mjs";
import { packWeek, unpackWeek } from "../../src/lib/woche.js";
import { EVENTLOG_KEY, eventlogAnhaengen, verlaufEintrag } from "../v10/balayage/excel-import-zuruecknehmen.mjs";
import { planStandStempeln } from "../../src/lib/planStand.js";
import { clean, namensSchluessel } from "../../src/lib/format.js";

const welt = "production"; const tag = "26.10-01.11.26";
if (!refs[welt]) { console.error("pas de référence production"); process.exit(2); }
const anwenden = process.argv.includes("--anwenden");
const CLAIMS = JSON.stringify({ user_role: "administrator", user_roles: ["administrator"] });
const sqlText = (s) => `'${String(s).replace(/'/g, "''")}'`;
const j = (v) => (typeof v === "object" ? v : JSON.parse(v));
const lesen = async (key) => { const l = await sql(welt, `select value, version from public.app_state where key = ${sqlText(key)}`); return l.length ? l[0] : null; };
const schreiben = async (key, value, version) => { const l = await sql(welt, `update public.app_state set value = ${sqlText(value)}, version = ${Number(version) + 1}, updated_at = now() where key = ${sqlText(key)} and version = ${Number(version)} returning key`); if (l.length !== 1) throw new Error("COLLISION sur " + key); };
const anlegen = async (key, value) => { await sql(welt, `insert into public.app_state (key, value, version, updated_at) values (${sqlText(key)}, ${sqlText(value)}, 1, now())`); };
const rpc = async (a) => { const l = await sql(welt, `select set_config('request.jwt.claims', ${sqlText(CLAIMS)}, false); select (${a})::text as r;`); return JSON.parse(l[0].r); };

//  ① Les rattachements tranchés (fiche = la seule proche ; Zuntin = le
//  jumeau RICHE, tel + adresse, déjà tranché « Artem, Zuentin » par la 432).
const RATTACHEN = [
  { von: "Medard Keitchoum Nyanda", nach: "Medard Nyanda", maId: "ioucze1" },
  { von: "Franck Manga Ndi", nach: "Franck Manga", maId: "v7entnk" },
  { von: "Artem Zuntin", nach: "Artem Zuentin", maId: "artem-zuentin" },
];
const OHNE_FICHE = ["Tchapda Lafortune", "Patrick fandio", "Pat fandio"];
const MAT_VON = "Erdungsgarniture + 2 Seilen";

const server = await rpc(`public.plan_woche_lesen(${sqlText(tag)})`);
if (!server || !server.woche) { console.error("semaine absente"); process.exit(1); }
const alt = unpackWeek(server.woche);
const neu = unpackWeek(JSON.parse(JSON.stringify(server.woche)));
const karte = new Map(RATTACHEN.map((r) => [namensSchluessel(r.von), r]));
let zellen = 0, matNeu = 0;
for (const b of neu.blocks || []) {
  for (const p of b.pers || []) for (const z of p.perDay || []) {
    if (!z) continue;
    for (const [feld, idFeld] of [["gemeldet", "maId"], ["abgerechnet", "abMaId"]]) {
      const r = karte.get(namensSchluessel(z[feld] || ""));
      if (r && !clean(z[idFeld])) { z[feld] = r.nach; z[idFeld] = r.maId; zellen += 1; }
    }
  }
  const mat = [];
  for (const m of b.mat || []) {
    if (m && clean(m.name) === MAT_VON) {
      mat.push({ ...m, name: "Erdungsgarnitur", artikelId: "std-erdungsgarnitur" });
      mat.push({ tag: m.tag, name: "Seilen", menge: "2", einheit: "", status: "", standort: "" });
      matNeu += 1;
    } else mat.push(m);
  }
  b.mat = mat;
}
const gestempelt = planStandStempeln(alt, neu, { jetzt: new Date().toISOString(), von: "Dispo (Nachtrag)" }).woche;
const kompakt = packWeek(gestempelt);
console.log(`cellules rattachées : ${zellen} (3 noms) ; lignes matériel scindées : ${matNeu}`);
console.log(`sans fiche, laissés tels quels : ${OHNE_FICHE.join(" ; ")}`);
if (!anwenden) { console.log("Jeu à blanc : rien n'est écrit. --anwenden pour appliquer."); process.exit(0); }

const kv = await lesen(`plan:week:${tag}`);
const ts = new Date().toISOString().replace(/[:.]/g, "-");
await anlegen(welt && `backup:woche-ersetzen:${ts}`, JSON.stringify({ am: new Date().toISOString(), welt: "prod", werkzeug: "kw44-nachtrag",
  grund: "Nachtrag KW44 : rattachements et scission matériel, décisions de Wilfrid du 24.10",
  schluessel: { [`plan:week:${tag}`]: kv ? { value: kv.value, version: kv.version } : null },
  tabellen: { tag, monday: "2026-10-26", woche: server.woche } }));
const r = await rpc(`public.plan_woche_schreiben(${sqlText(tag)}, ${sqlText(JSON.stringify(kompakt))}::jsonb, ${sqlText(JSON.stringify(server.gelesen))}::jsonb)`);
if (!r || r.ok !== true) { console.error(`REFUS du serveur : ${r && r.code} — rien au KV, relancer.`); process.exit(1); }
console.log(`tables : écrites (version ${r.version})`);
if (kv) await schreiben(`plan:week:${tag}`, JSON.stringify(r.woche || kompakt), kv.version);
console.log("copie KV : posée");
const log = await lesen(EVENTLOG_KEY);
if (log) {
  const e = verlaufEintrag({ aktion: "plan_woche_ersetzt", ref: { tags: [tag] },
    details: `Nachtrag KW44 : ${zellen} cellules rattachées (Medard Nyanda, Franck Manga, Artem Zuentin), ${matNeu} ligne(s) « ${MAT_VON} » scindée(s) en Erdungsgarnitur + Seilen ×2 ; photo backup:woche-ersetzen:${ts}`,
    grund: "Décisions de Wilfrid du 24.10.2026", vorher: tag, nachher: tag });
  await schreiben(EVENTLOG_KEY, JSON.stringify(eventlogAnhaengen(Array.isArray(j(log.value)) ? j(log.value) : [], e).neu), log.version);
  console.log("trace : posée au Verlauf");
}
const relu = await rpc(`public.plan_woche_lesen(${sqlText(tag)})`);
const w2 = unpackWeek(relu.woche);
let reste = 0; for (const b of w2.blocks || []) for (const p of b.pers || []) for (const z of p.perDay || []) {
  if (z && karte.get(namensSchluessel(z.gemeldet || "")) && !clean(z.maId)) reste += 1; }
console.log(`relu : cellules encore sans fiche parmi les rattachées : ${reste} (attendu 0) ; retour : --wiederherstellen via backup:woche-ersetzen:${ts}`);
