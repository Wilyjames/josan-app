// =============================================================================
// supabase/nur-produktion/20261027_dokumente_zusammen.mjs — DOKUMENTE & BEFÄHIGUNGEN
// =============================================================================
// UNE REPRISE DE DONNÉES, PAS UNE MIGRATION. Décision du Inhaber (27.10.2026),
// transmise par la coordination : le permis (`state:fuhrpark.fuehrerscheine`) et
// les attestations libres (`state:qualis`) rejoignent le magasin typé
// (`state:verwaltung.dokumentTypen/maDokumente`, fichiers dans
// `state:personalakte`). La règle est celle du client, `zusammenfuehren`
// (src/lib/befaehigungen.js) : le banc et ce script lisent la même fonction.
//
//  · RIEN N'EST EFFACÉ : `state:fuhrpark` et `state:qualis` ne sont pas écrits ;
//    l'application les lit encore en repli (lib/befaehigungen.js, vues).
//  · L'ÉCRITURE : un CAS sur la version de `state:verwaltung` et de
//    `state:personalakte`, comme l'application ; les quatre blocs d'avant sont
//    sauvegardés (befaehigung_sicherung."<lauf>"), une ligne de journal
//    (event_log) par document repris, par conflit et par type créé.
//  · IDEMPOTENT : un document dont l'id existe déjà n'est pas recréé ; un second
//    passage sans nouvelle entrée ne trouve rien à faire et n'écrit rien.
//  · CONFLIT (même personne, même type, deux échéances) : la plus récente gagne,
//    l'autre est nommée au journal (voir `zusammenfuehren`).
//  · --erwartet N : N = documents à créer + échéances à reprendre, tel que le
//    trockenlauf l'a dit. Un autre nombre au moment d'écrire : rien n'est écrit.
//
//   node supabase/nur-produktion/20261027_dokumente_zusammen.mjs --ref <ref>                       trockenlauf
//   node supabase/nur-produktion/20261027_dokumente_zusammen.mjs --ref <ref> --ja --erwartet <N>   écrire (Deploy-Agent)
//   node supabase/nur-produktion/20261027_dokumente_zusammen.mjs --ref <ref> --rollback            trockenlauf du retour
//   node supabase/nur-produktion/20261027_dokumente_zusammen.mjs --ref <ref> --rollback --ja       retour du dernier passage
// La sortie ne porte que des comptes : aucun nom, aucun identifiant de personne.
// Le jeton (SUPABASE_ACCESS_TOKEN) ne s'imprime jamais. Staging d'abord.
// =============================================================================
import process from "node:process";
import { pathToFileURL } from "node:url";
import { zusammenfuehren } from "../../src/lib/befaehigungen.js";

const PRODUKTION = "uvtruhrykxkvjutbzkup";
const STAGING = "sbiwnyrmfroabvnbjslj";
export const SCHEMA = "befaehigung_sicherung";
export const QUELLE_KEY = "befaehigung_zusammen";
export const SCHLUESSEL = ["state:verwaltung", "state:personalakte", "state:fuhrpark", "state:qualis"];
const GELESEN = [...SCHLUESSEL, "app:stammdaten"];   // les fiches : qui a une personne (le reste n'est pas repris)
export const GRUND = "Dokumente & Befähigungen: Führerschein und Nachweise zusammengeführt, Entscheidung Inhaber 27.10.";

const lit = (s) => "'" + String(s).replace(/'/g, "''") + "'";
const json = (v) => lit(JSON.stringify(v));

export const LESEN_SQL = `select key, value, version from public.app_state where key in (${GELESEN.map(lit).join(", ")}) order by key`;

/** Les quatre blocs lus : { [key]: { wert, version } }. Un bloc illisible arrête tout. */
export function bloeckeAus(zeilen) {
  const aus = {};
  for (const z of zeilen || []) {
    let wert;
    try { wert = z.value == null ? null : JSON.parse(z.value); } catch { throw new Error(`${z.key} illisible — rien n'est écrit`); }
    aus[z.key] = { wert, version: z.version == null ? null : Number(z.version) };
  }
  return aus;
}

/** Le plan sur les blocs lus. */
export function planen(bloecke, am) {
  const w = (k) => (bloecke[k] ? bloecke[k].wert : null);
  const sd = w("app:stammdaten");
  const ids = sd && Array.isArray(sd.mitarbeiter) ? sd.mitarbeiter.map((m) => m && m.id).filter(Boolean) : null;
  if (!ids) throw new Error("app:stammdaten illisible — rien n'est écrit");
  const plan = zusammenfuehren({ verwaltung: w("state:verwaltung"), personalakte: w("state:personalakte"),
    fuhrpark: w("state:fuhrpark"), qualis: w("state:qualis"), am, mitarbeiterIds: ids });
  return { ...plan, aenderungen: plan.n.neu + plan.n.konflikt_neuer };
}

export function bericht(plan) {
  const n = plan.n;
  return [
    `Führerscheine gelesen: ${n.fuehrerscheine} · Nachweise gelesen: ${n.nachweise}`,
    `neu anzulegen: ${n.neu} · schon da: ${n.schon_da} · neue Typen: ${n.typen_neu} · Dateien: ${n.dateien}`,
    `Konflikte: neueres Datum übernommen ${n.konflikt_neuer} · älteres verworfen ${n.konflikt_aelter}`,
    `ohne Person: ${n.ohne_person} · ohne Fiche (bleiben im alten Feld): ${n.verwaist} · ohne Namen: ${n.ohne_name}`,
    `Änderungen (für --erwartet): ${plan.aenderungen}`,
  ].join("\n");
}

const CAS = (key, neu, version) => `
  update public.app_state set value = ${json(neu)}, version = coalesce(version, 0) + 1, updated_at = now()
   where key = ${lit(key)} and version is not distinct from ${version == null ? "null" : Number(version)};
  get diagnostics v_n = row_count;
  if v_n <> 1 then raise exception 'Befähigungen : % a bougé pendant la reprise — rien n''est écrit', ${lit(key)}; end if;`;

/** Le bloc d'écriture (une transaction). `lauf` nomme la sauvegarde. */
export function anwendenSql(bloecke, plan, { lauf, akteur = "Deploy-Agent (Dokumente & Befähigungen)" }) {
  if (!/^lauf_\d{8}_\d{6}$/.test(lauf)) throw new Error("lauf invalide");
  const tabelle = `${SCHEMA}.${lauf}`;
  const v = (k) => (bloecke[k] ? bloecke[k].version : null);
  const journal = plan.journal.map((z) => {
    const ref = z.dokId || z.id || (z.quelle && `${z.quelle.art}:${z.quelle.id}`) || "";
    const key = `befaehigung:${lauf}:${z.art}:${ref}`;
    return `
  insert into public.event_idempotenz (idempotenz_key) values (${lit(key)}) on conflict do nothing;
  insert into public.event_log (am, typ, domaene, aktion, akteur_name, ref_text, tabelle, grund, payload, demo, idempotenz_key, quelle_key)
  values (now(), ${lit("verwaltung.befaehigung_" + z.art)}, 'verwaltung', ${lit("befaehigung_" + z.art)}, ${lit(akteur)},
          ${lit(ref)}, 'app_state', ${lit(GRUND)}, ${json({ ...z, lauf, skript: "supabase/nur-produktion/20261027_dokumente_zusammen.mjs" })},
          false, ${lit(key)}, ${lit(QUELLE_KEY)});`;
  }).join("");
  return `do $bz$
declare v_n int;
begin
  if to_regclass(${lit(tabelle)}) is not null then raise exception 'Befähigungen : la sauvegarde % existe déjà', ${lit(tabelle)}; end if;
  ${SCHLUESSEL.slice(0, 2).map((k) => `if (select version from public.app_state where key = ${lit(k)}) is distinct from ${v(k) == null ? "null" : Number(v(k))} then
    raise exception 'Befähigungen : % a bougé depuis la lecture — relancer le trockenlauf', ${lit(k)}; end if;`).join("\n  ")}
  create schema if not exists ${SCHEMA};
  revoke all on schema ${SCHEMA} from public;
  execute 'create table ${tabelle} as select key, value, version, updated_at, now() as gesichert_am
             from public.app_state where key in (${SCHLUESSEL.map((k) => "''" + k + "''").join(", ")})';
  ${plan.verwaltung ? CAS("state:verwaltung", plan.verwaltung, v("state:verwaltung")) : "-- state:verwaltung : inchangé"}
  ${plan.personalakte ? CAS("state:personalakte", plan.personalakte, v("state:personalakte")) : "-- state:personalakte : inchangé"}
  ${journal}
  raise notice 'Befähigungen : % document(s) repris, % échéance(s) reprise(s), sauvegarde %', ${plan.n.neu}, ${plan.n.konflikt_neuer}, ${lit(tabelle)};
end $bz$;`;
}

/** Le dernier passage : sa sauvegarde et son journal. */
export const LETZTER_LAUF_SQL = `select c.relname as lauf from pg_class c join pg_namespace s on s.oid = c.relnamespace
  where s.nspname = ${lit(SCHEMA)} and c.relkind = 'r' and c.relname like 'lauf\\_%'
    and c.relname not like '%zurueckgenommen' order by c.relname desc limit 1`;
export const journalSql = (lauf) => `select payload from public.event_log
  where quelle_key = ${lit(QUELLE_KEY)} and payload ->> 'lauf' = ${lit(lauf)} order by id`;
export const sicherungSql = (lauf) => `select key, value, version from ${SCHEMA}.${lauf} order by key`;

/** LE RETOUR, sur les blocs TELS QU'ILS SONT : les documents créés par le passage
 *  sortent (et leur fichier de la Personalakte), les échéances reprises
 *  reviennent à la pièce sauvegardée, les types créés sortent s'ils ne servent
 *  plus. Ce qui a été fait depuis par l'application reste. */
export function zuruecknehmen({ verwaltung, personalakte, sicherung, journal }) {
  const V = { ...verwaltung };
  const A = { ...(personalakte || {}), dokumente: { ...((personalakte && personalakte.dokumente) || {}) } };
  const altV = (sicherung["state:verwaltung"] && sicherung["state:verwaltung"].wert) || {};
  const altA = (sicherung["state:personalakte"] && sicherung["state:personalakte"].wert) || {};
  const neu = new Set(journal.filter((z) => z.art === "neu").map((z) => z.dokId));
  const konflikt = new Set(journal.filter((z) => z.art === "konflikt_neuer").map((z) => z.dokId));
  const typenNeu = new Set(journal.filter((z) => z.art === "typ_neu").map((z) => z.id));
  const vorher = new Map((altV.maDokumente || []).map((d) => [d.id, d]));
  V.maDokumente = (V.maDokumente || []).filter((d) => !neu.has(d.id))
    .map((d) => (konflikt.has(d.id) && vorher.has(d.id) ? vorher.get(d.id) : d));
  const genutzt = new Set(V.maDokumente.map((d) => d.typId));
  V.dokumentTypen = (V.dokumentTypen || []).filter((t) => !(typenNeu.has(t.id) && !genutzt.has(t.id)));
  for (const id of neu) if (!(altA.dokumente && altA.dokumente[id])) delete A.dokumente[id];
  return { verwaltung: V, personalakte: A, n: { entfernt: neu.size, zurueckgesetzt: konflikt.size, typen: typenNeu.size } };
}

export function rueckwegSql(bloecke, ergebnis, lauf) {
  const v = (k) => (bloecke[k] ? bloecke[k].version : null);
  return `do $bzr$
declare v_n int;
begin
  ${CAS("state:verwaltung", ergebnis.verwaltung, v("state:verwaltung"))}
  ${CAS("state:personalakte", ergebnis.personalakte, v("state:personalakte"))}
  insert into public.event_log (am, typ, domaene, aktion, akteur_name, grund, payload, demo, quelle_key)
  values (now(), 'verwaltung.befaehigung_zurueckgenommen', 'verwaltung', 'befaehigung_zurueckgenommen', 'Deploy-Agent',
          'Dokumente & Befähigungen : retour en arrière', ${json({ lauf, ...ergebnis.n })}, false, ${lit(QUELLE_KEY + "_rueckweg")});
  execute 'alter table ${SCHEMA}.${lauf} rename to ${lauf}_zurueckgenommen';
end $bzr$;`;
}

export const laufName = (d = new Date()) => "lauf_" + d.toISOString().replace(/[-:T]/g, "").slice(0, 14).replace(/(\d{8})(\d{6})/, "$1_$2");

/** Le chemin complet, sur une `abfrage(sql) → lignes` injectable (le banc la joue). */
export async function ausfuehren({ abfrage, ja = false, erwartet = null, rollback = false, am = new Date(), log = console.log }) {
  if (rollback) {
    const [l] = await abfrage(LETZTER_LAUF_SQL);
    if (!l) { log("Kein Lauf zum Zurücknehmen."); return { rueckweg: null }; }
    const lauf = l.lauf;
    const journal = (await abfrage(journalSql(lauf))).map((z) => (typeof z.payload === "string" ? JSON.parse(z.payload) : z.payload));
    const sicherung = bloeckeAus(await abfrage(sicherungSql(lauf)));
    const bloecke = bloeckeAus(await abfrage(LESEN_SQL));
    const e = zuruecknehmen({ verwaltung: bloecke["state:verwaltung"].wert, personalakte: bloecke["state:personalakte"].wert, sicherung, journal });
    log(`Rückweg ${lauf}: ${e.n.entfernt} Dokument(e) entfernen, ${e.n.zurueckgesetzt} Datum/Daten zurücksetzen, ${e.n.typen} neue Typen prüfen.`);
    if (!ja) { log("Nichts geschrieben (ohne --ja)."); return { rueckweg: e, geschrieben: false }; }
    await abfrage(rueckwegSql(bloecke, e, lauf));
    log("Zurückgenommen.");
    return { rueckweg: e, geschrieben: true };
  }
  const bloecke = bloeckeAus(await abfrage(LESEN_SQL));
  if (!bloecke["state:verwaltung"]) throw new Error("state:verwaltung fehlt — rien n'est écrit");
  const plan = planen(bloecke, am.toISOString());
  log(bericht(plan));
  if (!ja) { log("Nichts geschrieben (ohne --ja)."); return { plan, geschrieben: false }; }
  if (erwartet == null || Number(erwartet) !== plan.aenderungen) {
    throw new Error(`--erwartet ${erwartet ?? "?"} ≠ ${plan.aenderungen} Änderungen — rien n'est écrit`);
  }
  if (!plan.aenderungen && !plan.n.typen_neu) { log("Nichts zu tun."); return { plan, geschrieben: false }; }
  const lauf = laufName(am);
  await abfrage(anwendenSql(bloecke, plan, { lauf }));
  log(`Geschrieben. Sicherung ${SCHEMA}.${lauf} · Rückweg: --rollback --ja`);
  return { plan, geschrieben: true, lauf };
}

async function sql(ref, query) {
  const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.SUPABASE_ACCESS_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
    signal: AbortSignal.timeout(300_000),
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`API ${r.status} : ${t.slice(0, 400)}`);
  return JSON.parse(t);
}

async function main() {
  const argv = process.argv.slice(2);
  const opt = (n) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : null; };
  const ref = opt("--ref");
  if (![PRODUKTION, STAGING].includes(ref)) {
    console.error("--ref <Projektreferenz> fehlt (Staging oder Produktion, ausgeschrieben).");
    process.exit(2);
  }
  if (!process.env.SUPABASE_ACCESS_TOKEN) { console.error("SUPABASE_ACCESS_TOKEN fehlt."); process.exit(2); }
  console.log(`${ref === PRODUKTION ? "PRODUKTION" : "STAGING"} · Dokumente & Befähigungen`);
  await ausfuehren({ abfrage: (q) => sql(ref, q), ja: argv.includes("--ja"), erwartet: opt("--erwartet"),
    rollback: argv.includes("--rollback") });
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  main().catch((e) => { console.error(String((e && e.message) || e)); process.exit(1); });
}
