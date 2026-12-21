// ============================================================
//  V2 · L6 GEDÄCHTNIS · LECTEUR EN LECTURE SEULE (T-D, vague 2).
//  Lit le registre réel des décisions, la trace Autopilot et les semaines de la chaîne, puis imprime des AGRÉGATS PAR
//  PROFIL (jamais par personne) : « was du entschieden hast und was daraus wurde », le rejeu Q6 aligné, les indicateurs 18.6.
//  RÈGLES :
//   · nurLesend : chaque requête est UNE instruction SELECT/WITH, aucun mot d'écriture — sinon refus avant tout envoi ;
//   · colonnes minimales : ni `grund`, ni `von` (textes libres / personnes) ; le registre est assaini EN MÉMOIRE par
//     src/modules/v2/gedaechtnis/lesen/register.js et rien de nominatif n'est imprimé ; aucun montant imprimé ;
//   · n'imprime JAMAIS l'environnement, une adresse de projet ni une clé ; n'écrit aucun fichier ;
//   · sans adresse de production lisible (.env ou environnement) : « Prod nicht gelesen: <raison> », rien n'est contourné.
//  Usage :
//    node scripts/v2-gedaechtnis/gedaechtnis-lesen.mjs --lesen-aus=<fixture.json> [--zeitpunkt=ISO] [--glied=3]
//    node scripts/v2-gedaechtnis/gedaechtnis-lesen.mjs --prod [--zeitpunkt=ISO] [--glied=3]
//  Fixture : { register: <valeur app_state (texte JSON ou objet)>, spur: [...], kette: [...], verlauf: [...] }
// ============================================================
import { readFileSync } from "node:fs";
import { registerLesen, registerAusTabelle, spurLesen } from "../../src/modules/v2/gedaechtnis/lesen/register.js";
import { profilGedaechtnis } from "../../src/modules/v2/gedaechtnis/profil.js";
import { wochenRejeu } from "../../src/modules/v2/gedaechtnis/nachspielen.js";
import { nutzenMessen } from "../../src/modules/v2/gedaechtnis/nutzen.js";

const SCHREIBEND = /\b(insert|update|delete|drop|alter|create|grant|revoke|truncate|copy|call|do|set|comment|vacuum|refresh|lock|merge|reindex|cluster|execute|perform)\b/i;
/** Vrai seulement pour UNE instruction de lecture. */
export function nurLesend(q) {
  const s = String(q || "").trim().replace(/;\s*$/, "");
  return /^(select|with)\b/i.test(s) && !s.includes(";") && !SCHREIBEND.test(s.replace(/'[^']*'/g, "''"));
}

const PROFIL_SQL = "case when lower(verantwortlich) ~ '^(dispo:)?(einsatzleiter|chefin|kraftstoff|fuhrpark|verwaltung|statistiker)$' then lower(verantwortlich) end";
export const ABFRAGEN = Object.freeze({
  // le registre serveur (20260912220000:449) : aucune colonne de texte libre ni de nom ; la paie seulement comptée
  tabelle: `select id::text as id, bereich, status, ${PROFIL_SQL} as verantwortlich_profil, potenzial_kosten, potenzial_erloes, erreicht, wirkung, vertrauen, created_at from public.statistik_entscheidungen where bereich <> 'lohn' order by created_at`,
  tabelleVerlauf: "select v.entscheidung_id::text as entscheidung_id, v.status, v.ts, (v.notiz is not null) as mit_grund from public.statistik_entscheidung_verlauf v join public.statistik_entscheidungen e on e.id = v.entscheidung_id where e.bereich <> 'lohn' order by v.ts",
  tabelleLohn: "select count(*)::int as n from public.statistik_entscheidungen where bereich = 'lohn'",
  // l'ancienne clé (state:statistik_entscheidungen) : lue si la table est vide, assainie en mémoire, jamais imprimée
  register: "select value from public.app_state where key = 'state:statistik_entscheidungen'",
  spur: "select id, am, art, profil, anzahl, objekt from public.autopilot_planung_spur where am >= now() - interval '180 days' order by am",
  kette: "select montag::text as montag, glied, stunden, geschrieben_am from public.zwilling_kette_woche where montag >= current_date - 182 order by montag, glied",
  verlauf: "select montag::text as montag, glied, vorher, nachher, am from public.zwilling_kette_woche_verlauf where montag >= current_date - 182 order by am",
});
for (const [k, q] of Object.entries(ABFRAGEN)) if (!nurLesend(q)) throw new Error(`Abfrage ${k} ist nicht nur lesend`);

/** Les agrégats imprimables — aucun id, aucun nom, aucun montant. */
export function auswerten({ register, tabelle, tabelleVerlauf, tabelleLohn, spur, kette, verlauf }, { zeitpunkt, glied = 3 } = {}) {
  const ausTabelle = Array.isArray(tabelle) && (tabelle.length || tabelleLohn) ? registerAusTabelle(tabelle, tabelleVerlauf, tabelleLohn || 0) : null;
  const ausKv = registerLesen(register);
  const reg = ausTabelle || ausKv;
  const sp = spurLesen(spur);
  const g = profilGedaechtnis({ register: reg, spur: sp });
  const profile = Object.fromEntries(Object.entries(g.profile).map(([p, x]) => [p, {
    entscheidungen: x.entscheidungen, offen: x.offen, abgelehnt: x.abgelehnt, alsUmgesetztGemeldet: x.gemeldetUmgesetzt, ergebnisGemeldet: x.ergebnisGemeldet,
    geschlossen: x.geschlossen, unbekannterStatus: x.unbekannterStatus, jeStufe: x.jeStufe,
    automatisch: Object.fromEntries(Object.entries(x.automatisch).map(([a, v]) => [a, { anzahl: v.anzahl, einheit: v.einheit, faelle: v.faelle }])),
    zugeschriebenerGewinn: x.zugeschriebenerGewinn === null ? "keiner" : x.zugeschriebenerGewinn,
  }]));
  const q6 = Array.isArray(kette) ? (() => {
    const r = wochenRejeu({ zeilen: kette, verlauf: Array.isArray(verlauf) ? verlauf : [], zeitpunkt, nr: glied });
    return { wochen: r.wochen, ausgerichtetMessbar: r.heute.neu.gemessen, korrigiert: r.korrigiert, eingangUnbekannt: r.unsicher, damalsZuPruefen: r.damals.zuPruefen.map((z) => ({ glied: z.nr, grund: z.grund })),
      heuteZuPruefen: r.heute.zuPruefen.map((z) => ({ glied: z.nr, grund: z.grund })), text: r.text };
  })() : "nicht gelesen";
  const n = nutzenMessen({ spur: sp, register: reg });
  const registerText = ausTabelle ? `${reg.text} (Tabelle)` : ausKv.gelesen ? `${reg.text} (app_state)` : Array.isArray(tabelle) ? "Entscheidungsregister gelesen: Tabelle leer, Schlüssel app_state fehlt" : reg.text;
  return { register: registerText, spur: sp.text, lohn: reg.lohnNichtGelesen ? `${reg.lohnNichtGelesen} nicht gelesen (Lohn)` : "nicht gelesen (Lohn)", profile, q6,
    nutzen: n.indikatoren.map((i) => ({ key: i.key, stand: i.stand })) };
}

async function prodLesen() {
  const { refs, sql } = await import("../v10/balayage/sql-mondes.mjs");
  if (!refs.production) return { grund: "kein VITE_SUPABASE_URL_PRODUKTION (.env oder Umgebung) in dieser Sitzung — nicht umgangen" };
  const lies = async (k) => { if (!nurLesend(ABFRAGEN[k])) throw new Error("nicht lesend"); return sql("production", ABFRAGEN[k]); };
  try {
    const d = {};
    for (const k of Object.keys(ABFRAGEN)) d[k] = await lies(k);
    return { daten: { ...d, register: d.register && d.register[0] ? d.register[0].value : null, tabelleLohn: d.tabelleLohn && d.tabelleLohn[0] ? d.tabelleLohn[0].n : 0 } };
  } catch (e) {
    return { grund: `Lesefehler (${String(e && e.message || e).replace(/[a-z0-9]{20}\.supabase\.co|https?:\/\/\S+|Bearer\s+\S+/gi, "…").slice(0, 120)})` };
  }
}

const args = Object.fromEntries(process.argv.slice(2).map((a) => { const m = /^--([a-z-]+)(?:=(.*))?$/.exec(a); return m ? [m[1], m[2] ?? true] : [a, true]; }));
const istHaupt = process.argv[1] && process.argv[1].replace(/\\/g, "/").endsWith("gedaechtnis-lesen.mjs");
if (istHaupt) {
  const zeitpunkt = typeof args.zeitpunkt === "string" ? args.zeitpunkt : new Date(Date.now() - 7 * 864e5).toISOString();
  const glied = Number(args.glied) || 3;
  let daten = null, quelle;
  if (typeof args["lesen-aus"] === "string") { daten = JSON.parse(readFileSync(args["lesen-aus"], "utf8")); quelle = "Testdaten (Datei)"; }
  else if (args.prod) {
    const p = await prodLesen();
    if (p.grund) { console.log(`Prod nicht gelesen: ${p.grund}`); process.exit(0); }
    daten = p.daten; quelle = "Produktion (nur lesend)";
  } else { console.log("Aufruf: --lesen-aus=<datei.json> oder --prod"); process.exit(2); }
  console.log(JSON.stringify({ quelle, zeitpunkt, glied, ...auswerten(daten, { zeitpunkt, glied }) }, null, 1));
}
