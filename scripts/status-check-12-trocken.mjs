#!/usr/bin/env node
// =============================================================================
// AUDIT 05.11.2026 · LOT E8 · AUD-BACK-G6-013 — TROCKEN (lecture seule) :
// pour chacun des 13 CHECK … NOT VALID de
// supabase/migrations/20261105070000_audit_e8_status_check_12.sql, combien de
// lignes EXISTANTES le violeraient (donc empêcheraient son VALIDATE). Rien
// n'est écrit, nulle part : le script n'imprime que du SQL, qui ne fait que
// COMPTER (« begin transaction read only; … rollback; »). Aucune ligne fautive
// n'est réécrite — ce serait une décision du propriétaire.
//
// L'expression comptée est EXACTEMENT celle du CHECK (même texte, ci-dessous
// PRUEFUNGEN[].ausdruck ; le banc e8-status-check-12-pglite prouve que
// pg_get_constraintdef rend la même définition pour les deux). Une ligne NULL
// ne viole jamais un CHECK (NULL → accepté) : elle est comptée à part
// (null_zeilen), comme la chaîne vide (leer_zeilen, refusée par les listes KV4).
//
// USAGE
//   node scripts/status-check-12-trocken.mjs
//       → imprime le SQL à coller dans l'éditeur SQL Supabase / psql (staging
//         puis prod) : par contrainte et, pour les tables KV4, par (quelle, teil) :
//         zeilen, null_zeilen, leer_zeilen, verstoesse, werte_ausserhalb ; puis
//         un total par contrainte ; puis, EN COMMENTAIRE, les VALIDATE.
//   node scripts/status-check-12-trocken.mjs --validate
//       → imprime seulement la liste COMMENTÉE des « alter table … validate
//         constraint … ; » — à décommenter un par un, et seulement pour une
//         contrainte dont le total « verstoesse » mesuré est 0 (staging ET prod).
// =============================================================================
import process from "node:process";
import { fileURLToPath } from "node:url";

const TODO = ["offen", "zugewiesen", "in_arbeit", "blockiert", "erledigt", "unzureichend", "geprueft", "storniert", "verworfen"];
const lit = (s) => "'" + String(s).replace(/'/g, "''") + "'";
const inListe = (spalte, werte) => `${spalte} in (${werte.map(lit).join(", ")})`;

/** Une famille KV4 : la liste ne vaut que pour (quelle, teil). */
const kv4 = (spalte, familien) => `${spalte} is null or case\n`
  + familien.map((f) => `          when quelle = ${lit(f.quelle)}${f.teil == null ? "" : ` and teil = ${lit(f.teil)}`}\n`
    + `            then ${inListe(spalte, f.werte)}\n`).join("")
  + "          else true end";

const FAMILIEN = {
  kraftstoff: [
    { quelle: "state:fuelreq", teil: "anfragen", werte: ["eingereicht", "angenommen", "abgelehnt", "ausgezahlt", "beleg_erhalten", "abgeschlossen"] },
    { quelle: "state:fuelreq", teil: "belege", werte: ["fehlt", "eingereicht", "geprueft"] },
    { quelle: "state:fuelreq", teil: "rueckzahlungen", werte: ["offen", "erledigt"] },
    { quelle: "state:fuelreq", teil: "lohnabzuege", werte: ["vorgeschlagen", "bestaetigt", "abgelehnt", "storniert"] },
    { quelle: "state:tankbelegzuordnung", teil: null, werte: ["vorschlag", "freigegeben"] },
  ],
  antraegeStatus: [{ quelle: "state:sonstige_antraege", teil: "antraege",
    werte: ["beantragt", "kollege", "pruefung", "rueckfrage", "genehmigt", "abgelehnt", "abgezogen", "umgesetzt", "entfallen"] }],
  antraegeTyp: [{ quelle: "state:sonstige_antraege", teil: "antraege", werte: ["tausch", "vorschuss"] }],
  koordination: [
    { quelle: "state:koordination", teil: "todos", werte: TODO },
    { quelle: "state:koordination", teil: "ziele", werte: ["offen", "gemeldet", "unzureichend", "erreicht", "verfehlt"] },
    { quelle: "state:koordination", teil: "berichte", werte: ["neu", "gelesen", "in_bearbeitung", "erledigt"] },
  ],
  notation: [
    { quelle: "state:notation", teil: "notenVorschlaege", werte: ["vorgeschlagen", "angenommen", "abgelehnt"] },
    { quelle: "state:notation", teil: "stellungnahmen", werte: ["offen", "erledigt"] },
  ],
};

/** Les 13 contraintes, dans l'ordre de la migration. `familien` (KV4) ou `werte` (liste seule). */
export const PRUEFUNGEN = Object.freeze([
  { tabelle: "kraftstoff_kv_eintraege", spalte: "status", familien: FAMILIEN.kraftstoff },
  { tabelle: "antraege_kv_eintraege", spalte: "status", familien: FAMILIEN.antraegeStatus },
  { tabelle: "antraege_kv_eintraege", spalte: "typ", familien: FAMILIEN.antraegeTyp },
  { tabelle: "koordination_kv_eintraege", spalte: "status", familien: FAMILIEN.koordination },
  { tabelle: "ln_kv_anfragen", spalte: "status", kv4: true, nullErlaubt: true, werte: ["offen", "erledigt"] },
  { tabelle: "notation_kv_eintraege", spalte: "status", familien: FAMILIEN.notation },
  { tabelle: "fahrgemeinschaft_vorschlaege", spalte: "status",
    werte: ["Vorschlag", "Bestätigt", "Abgelehnt", "Änderung erforderlich", "Problem", "Beendet"] },
  { tabelle: "statistik_entscheidung_verlauf", spalte: "status",
    werte: ["Vorgeschlagen", "In Prüfung", "Entschieden", "In Umsetzung", "Umgesetzt", "Abgelehnt", "Wirkung bestätigt", "Ohne Wirkung", "offen", "?"] },
  { tabelle: "todo_status_verlauf", spalte: "von_status", nullErlaubt: true, werte: TODO },
  { tabelle: "todo_status_verlauf", spalte: "nach_status", werte: [...TODO, "?"] },
  { tabelle: "unterkuenfte", spalte: "status", werte: ["Aktiv", "Voll", "Nicht verfügbar", "Beendet"] },
  { tabelle: "steuerfall_antworten", spalte: "art", werte: ["abwesenheit", "unterkunft"] },
  { tabelle: "fahrzeug_dokumente", spalte: "art",
    werte: ["uebergabeprotokoll", "fahrzeugschein", "versicherung", "tuev", "adac", "rechnung", "sonstiges"] },
].map((p) => Object.freeze({
  ...p,
  name: `${p.tabelle}_${p.spalte}_liste`,
  kv4: !!(p.familien || p.kv4),
  ausdruck: p.familien ? kv4(p.spalte, p.familien)
    : p.nullErlaubt ? `${p.spalte} is null or ${inListe(p.spalte, p.werte)}`
      : inListe(p.spalte, p.werte),
})));

/** Le SQL de comptage (lecture seule). */
export function trockenSql() {
  const teile = PRUEFUNGEN.map((p) => {
    const gruppe = p.kv4 ? "e.quelle, e.teil" : "null::text, null::text";
    return `  select ${lit(p.tabelle)}::text as tabelle, ${lit(p.spalte)}::text as spalte, ${lit(p.name)}::text as constraint_name,
         ${gruppe},
         count(*)::int as zeilen,
         count(*) filter (where e.${p.spalte} is null)::int as null_zeilen,
         count(*) filter (where e.${p.spalte} = '')::int as leer_zeilen,
         count(*) filter (where not (${p.ausdruck.replace(/\n\s*/g, " ")}))::int as verstoesse,
         coalesce(array_agg(distinct e.${p.spalte}) filter (where not (${p.ausdruck.replace(/\n\s*/g, " ")})), '{}') as werte_ausserhalb
    from public.${p.tabelle} e${p.kv4 ? `\n   group by e.quelle, e.teil` : ""}`;
  });
  const mit = `with e8_trocken as (\n${teile.join("\n  union all\n")}\n)`;
  return `begin transaction read only;
-- AUD-BACK-G6-013 (LOT E8) : lignes existantes qui violeraient les 13 CHECK NOT VALID — COMPTE seulement
${mit}
select * from e8_trocken order by tabelle, spalte, quelle nulls first, teil nulls first;
-- total par contrainte : VALIDATE seulement là où verstoesse = 0 (staging ET prod)
${mit}
select constraint_name, sum(zeilen)::int as zeilen, sum(null_zeilen)::int as null_zeilen,
       sum(leer_zeilen)::int as leer_zeilen, sum(verstoesse)::int as verstoesse,
       (sum(verstoesse) = 0) as validierbar
  from e8_trocken group by constraint_name order by constraint_name;
rollback;

${validateSql()}`;
}

/** Les VALIDATE, COMMENTÉS : à décommenter un par un, seulement à verstoesse = 0. */
export function validateSql() {
  return `-- AUD-BACK-G6-013 (LOT E8) — VALIDATE, À NE LANCER QU'APRÈS une mesure à verstoesse = 0
-- (staging puis prod) ET la décision du propriétaire. Une contrainte à la fois.
${PRUEFUNGEN.map((p) => `-- alter table public.${p.tabelle} validate constraint ${p.name};`).join("\n")}
`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.stdout.write(process.argv.includes("--validate") ? validateSql() : trockenSql());
}
