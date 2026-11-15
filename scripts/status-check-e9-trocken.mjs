#!/usr/bin/env node
// =============================================================================
// AUDIT 05.11.2026 · LOT E9 · AUD-BACK-G6-013 — TROCKEN (lecture seule) :
// pour chacun des 4 CHECK … NOT VALID de
// supabase/migrations/20261105090000_audit_e9_status_check_4.sql, combien de
// lignes EXISTANTES le violeraient (donc empêcheraient son VALIDATE). Même forme
// que scripts/status-check-12-trocken.mjs (E8) : le script n'imprime que du SQL
// qui COMPTE (« begin transaction read only; … rollback; »), rien n'est réécrit.
// L'expression comptée est EXACTEMENT celle du CHECK (banc e9-status-check-4-pglite).
//
// Mesure déjà faite par le coordinateur le 05.11.2026 (requête du README E9) :
// aucune valeur hors liste, en staging comme en prod.
//
// USAGE
//   node scripts/status-check-e9-trocken.mjs              → SQL de comptage
//   node scripts/status-check-e9-trocken.mjs --validate   → VALIDATE commentés
// =============================================================================
import process from "node:process";
import { fileURLToPath } from "node:url";

const lit = (s) => "'" + String(s).replace(/'/g, "''") + "'";
const inListe = (spalte, werte) => `${spalte} in (${werte.map(lit).join(", ")})`;

/** Les 4 contraintes, dans l'ordre de la migration (docs/BUSINESS-AUDIT-20261104-E9/README.md). */
export const PRUEFUNGEN = Object.freeze([
  // FG_PROBLEM_TYPEN (fahrgemeinschaft/repository.js) ; colonne NOT NULL default 'sonstiges'
  { tabelle: "fahrgemeinschaft_probleme", spalte: "typ",
    werte: ["sonstiges", "adresse_pruefen", "passagier_offen", "fahrer_ausgefallen", "fahrzeug_problem"] },
  // KASKADE_ART_BAUSTELLE (lib/baustelleCascade.js) ET KASKADE_ART_AUSTRITT
  // (verwaltung/repository.js:4013), l'art du RETRAIT d'un Mitarbeiter : depuis
  // VW-05 part 3, absichtSchreiben a DEUX appelants qui posent un art, plus
  // lib/kaskade-journal.js — « seul appelant » n'est plus vrai et a été retiré.
  // 15.11.2026, train 41, migration 20261113433312 : UNE RÈGLE EN SQL = LA MÊME
  // EN JS. Le CHECK kaskaden_art_liste admet les deux arts, cette liste aussi.
  // NULL = `clean(art) || null`
  { tabelle: "kaskaden", spalte: "art", nullErlaubt: true, werte: ["baustelle_geloescht", "mitarbeiter_entfernt"] },
  // exportSpur (lohn/components/LohnBereich.jsx), seul appelant de lohnExportAblegen ; NULL admis (colonne sans NOT NULL)
  { tabelle: "lohn_exporte", spalte: "art", nullErlaubt: true, werte: ["csv", "datev", "gesamt", "pdf", "excel"] },
  // PERIODEN (dokumentation/logic.js#periodeSpanne) + '?' (reprise : coalesce(nullif(art, ''), '?')) ; NOT NULL
  { tabelle: "dokumentationen", spalte: "art", werte: ["tag", "woche", "monat", "jahr", "?"] },
].map((p) => Object.freeze({
  ...p,
  name: `${p.tabelle}_${p.spalte}_liste`,
  ausdruck: p.nullErlaubt ? `${p.spalte} is null or ${inListe(p.spalte, p.werte)}` : inListe(p.spalte, p.werte),
})));

/** Le SQL de comptage (lecture seule). */
export function trockenSql() {
  const teile = PRUEFUNGEN.map((p) => `  select ${lit(p.tabelle)}::text as tabelle, ${lit(p.spalte)}::text as spalte, ${lit(p.name)}::text as constraint_name,
         count(*)::int as zeilen,
         count(*) filter (where e.${p.spalte} is null)::int as null_zeilen,
         count(*) filter (where e.${p.spalte} = '')::int as leer_zeilen,
         count(*) filter (where not (${p.ausdruck}))::int as verstoesse,
         coalesce(array_agg(distinct e.${p.spalte}) filter (where not (${p.ausdruck})), '{}') as werte_ausserhalb
    from public.${p.tabelle} e`);
  return `begin transaction read only;
-- AUD-BACK-G6-013 (LOT E9) : lignes existantes qui violeraient les 4 CHECK NOT VALID — COMPTE seulement
with e9_trocken as (
${teile.join("\n  union all\n")}
)
select *, (verstoesse = 0) as validierbar from e9_trocken order by tabelle, spalte;
rollback;

${validateSql()}`;
}

/** Les VALIDATE, COMMENTÉS : à décommenter un par un, seulement à verstoesse = 0. */
export function validateSql() {
  return `-- AUD-BACK-G6-013 (LOT E9) — VALIDATE, À NE LANCER QU'APRÈS une mesure à verstoesse = 0
-- (staging puis prod) ET la décision du propriétaire. Une contrainte à la fois.
${PRUEFUNGEN.map((p) => `-- alter table public.${p.tabelle} validate constraint ${p.name};`).join("\n")}
`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.stdout.write(process.argv.includes("--validate") ? validateSql() : trockenSql());
}
