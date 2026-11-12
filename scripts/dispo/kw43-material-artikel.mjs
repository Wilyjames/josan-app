// ============================================================
//  16.10.2026 · ORDRE DE LE PROPRIÉTAIRE — « en appliquant l'Excel dans le plan tu
//  dois faire attention à l'orthographe... l'orthographe doit correspondre à
//  quelque chose qui existe surtout au niveau du matériel ».
//
//  La KW 43 (plan:week:19.10-25.10.26) vient d'être posée depuis le classeur
//  « _friday ». Le rattachement plan → inventaire passe par l'ÉGALITÉ du nom
//  (normName, modules/material/logic.js) ou par `artikelId` (lib/woche.js,
//  index 5 de la ligne compacte). Le classeur écrit « Sh2 scheiben »,
//  « El6 Tafel », « FA » — l'inventaire de production porte « SH2 Scheibe »,
//  « EL6 Signal », « FA Normal/Magnet/Weiche ».
//
//  CE QUE FAIT CET OUTIL : pour chaque ligne de matériel de la semaine,
//  il pose l'`artikelId` de l'article d'inventaire ET met le nom à
//  l'orthographe de l'inventaire, en GARDANT la précision du classeur
//  entre parenthèses (« mit Schienenbefestigung », « mit Befestigung »).
//  « FA » n'est PAS touché : l'inventaire porte trois variantes (Normal,
//  Magnet, Weiche) et le classeur ne dit pas laquelle — c'est à le propriétaire.
//
//  PATRON DE SÛRETÉ (celui de woche-ersetzen.mjs) : sans --anwenden rien ne
//  s'écrit ; sauvegarde datée écrite puis RELUE ; compare-and-swap sur la
//  version lue ; trace au Verlauf ; relecture après écriture.
//
//  USAGE
//    node scripts/dispo/kw43-material-artikel.mjs --welt=prod [--anwenden]
// ============================================================
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { sicherungZiel } from "../lib/sicherungAblage.mjs";   // QCM F8 (Inhaber 30.10.2026) : eine Produktions-Sicherung liegt AUSSERHALB des Depots
import { sql } from "../v10/balayage/sql-mondes.mjs";
import { packWeek, unpackWeek } from "../../src/lib/woche.js";
import { EVENTLOG_KEY, eventlogAnhaengen, verlaufEintrag } from "../v10/balayage/excel-import-zuruecknehmen.mjs";
import { historischGesperrt } from "../lib/historisch.mjs";
historischGesperrt("kw43-material-artikel");   // 06.11.2026 : fermé (écrivait state:eventlog en direct) — avant toute lecture

const APP_STATE = "public.app_state";
//  16.10.2026 : « planifie bien egalement le KW42 » — la semaine devient un
//  parametre (--woche=12.10-18.10.26), la KW43 reste le defaut historique.
const KEY = "plan:week:" + ((process.argv.slice(2).find((x) => x.startsWith("--woche=")) || "").slice(8) || "19.10-25.10.26");
const sqlText = (s) => `'${String(s).replace(/'/g, "''")}'`;
const jsonOderNull = (v) => { if (v == null) return null; if (typeof v === "object") return v; try { return JSON.parse(v); } catch { return null; } };
const hatFlag = (nom) => process.argv.slice(2).includes(`--${nom}`);
const argOf = (nom) => { const a = process.argv.slice(2).find((x) => x.startsWith(`--${nom}=`)); return a ? a.slice(nom.length + 3) : ""; };

console.log(`argv : ${process.argv.slice(2).join(" ")}`);
const weltKurz = argOf("welt");
if (weltKurz !== "prod" && weltKurz !== "staging") { console.error("REFUS : --welt=prod|staging obligatoire."); process.exit(2); }
const welt = weltKurz === "prod" ? "production" : "staging";
const anwenden = hatFlag("anwenden");

const norm = (s) => String(s == null ? "" : s).trim().toLowerCase().replace(/\s+/g, " ");

//  La règle, nom du classeur → article d'inventaire. La précision du
//  classeur (MIT ...) survit entre parenthèses, en minuscules d'écran.
//  « MIT SCHIENENBEFESTIGUNG » → « mit Schienenbefestigung » : la précision
//  garde sa lisibilité d'écran, « mit » reste bas de casse.
const zusatzForm = (s) => s.toLowerCase().replace(/\b([a-zäöüß])([a-zäöüß]*)/g,
  (t, a, b, i) => (s.toLowerCase().slice(i, i + 3) === "mit" && t === "mit") ? "mit" : a.toUpperCase() + b);
function artikelVon(name) {
  const n = norm(name);
  if (n === "erdungsgarnitur") return { id: "std-erdungsgarnitur", name: "Erdungsgarnitur" };
  //  16.10.2026, tranché par le propriétaire après la pose : « Rattache les 7 FA à
  //  FA Normal » et « Rattache les 2 ATWS de la KW42 à ATWS Zollner ».
  //  Joué en prod (KW43 v29, KW42 v492-493) par la copie scratchpad ;
  //  les règles restent ici pour les prochains classeurs.
  if (n === "fa") return { id: "std-fa-normal", name: "FA Normal" };
  if (n === "atws") return { id: "std-atws-zollner", name: "ATWS Zollner" };
  //  16.10.2026, KW42 : le classeur ecrit parfois le nom d inventaire entier —
  //  il recoit alors son artikelId, rien d autre ne change.
  if (n === "atws zollner") return { id: "std-atws-zollner", name: "ATWS Zollner" };
  if (n === "atws se") return { id: "std-atws-se", name: "ATWS SE" };
  //  « Sh2 Sheiben » (c manquant) est la faute du classeur de la KW42 : la
  //  regle de le propriétaire est que l orthographe corresponde a l inventaire.
  let m = /^sh2 sc?heiben?(?: (mit .+))?$/.exec(n);
  if (m) return { id: "std-sh2-scheibe", name: "SH2 Scheibe" + (m[1] ? ` (${zusatzForm(m[1])})` : "") };
  m = /^el6 tafel(?: (mit .+))?$/.exec(n);
  if (m) return { id: "std-el6-signal", name: "EL6 Signal" + (m[1] ? ` (${zusatzForm(m[1])})` : "") };
  return null; //  « FA » et tout le reste : pas touché.
}

async function lesen(key) {
  const l = await sql(welt, `select value, version from ${APP_STATE} where key = ${sqlText(key)}`);
  if (!Array.isArray(l)) throw new Error(`lecture de ${key} illisible`);
  return l.length ? { value: l[0].value, version: l[0].version } : null;
}
async function schreiben(key, value, version) {
  const l = await sql(welt, `update ${APP_STATE} set value = ${sqlText(value)}, version = ${Number(version) + 1}, updated_at = now()
     where key = ${sqlText(key)} and version = ${Number(version)} returning key`);
  if (!Array.isArray(l) || l.length !== 1) throw new Error(`COLLISION sur ${key} : la version ${version} n'est plus celle de la base. Rien n'est écrasé.`);
}

const jetzt = await lesen(KEY);
if (!jetzt) { console.error(`REFUS : ${KEY} est absente de la base.`); process.exit(2); }
const woche = unpackWeek(jsonOderNull(jetzt.value) || {});

const umbenannt = [], gelassen = [];
for (const b of woche.blocks || []) {
  for (const m of b.mat || []) {
    if (!m || !String(m.name || "").trim()) continue;
    const ziel = artikelVon(m.name);
    if (!ziel) { gelassen.push(m.name); continue; }
    umbenannt.push({ von: m.name, nach: ziel.name, artikelId: ziel.id });
    m.name = ziel.name;
    m.artikelId = ziel.id;
  }
}
const kompakt = packWeek(woche);

console.log(`\nMONDE « ${weltKurz} » : ${KEY} (version ${jetzt.version}) — rattachement du matériel à l'inventaire`);
const compte = {};
for (const u of umbenannt) { const c = `« ${u.von} » → « ${u.nach} » (${u.artikelId})`; compte[c] = (compte[c] || 0) + 1; }
for (const [c, n] of Object.entries(compte)) console.log(`  · ${n}× ${c}`);
const resteCompte = {};
for (const g of gelassen) resteCompte[g] = (resteCompte[g] || 0) + 1;
for (const [c, n] of Object.entries(resteCompte)) console.log(`  ! ${n}× « ${c} » LAISSÉ TEL QUEL (variante à trancher par le propriétaire)`);
console.log(`  ${umbenannt.length} ligne(s) rattachée(s), ${gelassen.length} laissée(s).`);

if (!anwenden) { console.log("\nJEU À BLANC : rien n'est écrit. Relancer avec --anwenden."); process.exit(0); }

const ts = new Date().toISOString().replace(/[:.]/g, "-");
const sicherung = sicherungZiel(`KW43-MATERIAL-SAUVEGARDE-${weltKurz}-${ts}.json`);   // QCM F8 : hors du dépôt
mkdirSync(dirname(sicherung), { recursive: true });
writeFileSync(sicherung, JSON.stringify({ am: new Date().toISOString(), welt: weltKurz, key: KEY, version: jetzt.version, value: jetzt.value }), "utf8");
const relu = JSON.parse(readFileSync(sicherung, "utf8"));
if (relu.version !== jetzt.version || JSON.stringify(relu.value) !== JSON.stringify(jetzt.value)) {
  console.error("REFUS : la sauvegarde ne se relit pas à l'identique. Rien n'est touché."); process.exit(1);
}
console.log(`sauvegarde fichier : ${sicherung}`);

try { await schreiben(KEY, JSON.stringify(kompakt), jetzt.version); console.log(`  · ${KEY} réécrite`); }
catch (e) { console.error(`ÉCHEC : ${e && e.message ? e.message : e}`); process.exit(1); }

try {
  const log = await lesen(EVENTLOG_KEY);
  if (!log) console.log(`ATTENTION : ${EVENTLOG_KEY} absente, la trace n'est pas posée.`);
  else {
    const eintrag = verlaufEintrag({ aktion: "plan_material_artikel", ref: { tags: ["19.10-25.10.26"] },
      details: `KW 43 : ${umbenannt.length} ligne(s) de matériel rattachée(s) à l'inventaire (SH2 Scheibe, EL6 Signal, Erdungsgarnitur) ; ${gelassen.length} « FA » laissée(s), variante à trancher`,
      grund: "Ordre de le propriétaire du 16.10.2026 : l'orthographe du matériel doit correspondre à l'inventaire",
      vorher: `${KEY}:v${jetzt.version}`, nachher: `${KEY}:v${Number(jetzt.version) + 1}` });
    const log2 = eventlogAnhaengen(Array.isArray(jsonOderNull(log.value)) ? jsonOderNull(log.value) : [], eintrag).neu;
    await schreiben(EVENTLOG_KEY, JSON.stringify(log2), log.version);
    console.log("  · trace posée au Verlauf");
  }
} catch (e) { console.log(`ATTENTION : la trace a échoué (${e && e.message ? e.message : e}). La semaine EST écrite.`); }

const nachLesen = await lesen(KEY);
const w2 = unpackWeek(jsonOderNull(nachLesen && nachLesen.value) || {});
const relecture = {};
for (const b of w2.blocks || []) for (const m of b.mat || []) { if (!m || !String(m.name || "").trim()) continue;
  const c = `${m.name}${m.artikelId ? ` [${m.artikelId}]` : ""}`; relecture[c] = (relecture[c] || 0) + 1; }
console.log(`\nrelu en base (version ${nachLesen && nachLesen.version}) :`);
for (const [c, n] of Object.entries(relecture).sort()) console.log(`  · ${n}× ${c}`);
console.log(`\nRetour : la sauvegarde ${sicherung} porte la version ${jetzt.version} telle quelle.`);
