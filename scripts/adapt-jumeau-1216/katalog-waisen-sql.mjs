#!/usr/bin/env node
// =============================================================================
// C8 · lot K1 (REPRISE, 17.12.2026) — les lignes ORPHELINES de jumeau_katalog_1216 en prod et staging (Abläufe absents du
// code, gardés par la coordination le 17.12 parce qu'encore cités) : chaque renvoi est rattaché à l'Ablauf du code qui l'a
// remplacé, puis la ligne orpheline est retirée. Écrit supabase/migrations/20261217201400_jumeau_katalog_waisen.sql et son
// inverse. Usage : node scripts/adapt-jumeau-1216/katalog-waisen-sql.mjs [--check]
//
// L'état prod est RECONSTRUIT, sans lecture de la prod : le relevé figé katalog-prod-1217.json (aux ids moteur, 200800)
// ∪ les lignes posées par 20261217201000 (figée, appliquée) − les 162 lignes retirées par la coordination le 17.12
// (sauvegarde katalog-entfernt-1217.json, copie de reprise/plan-1217 docs/plan-1217/katalog-entfernt-1217.json).
// Contrôle : 1 442 lignes, 534 Abläufe — les chiffres que la coordination a relevés en prod après son retrait.
// Orphelines = état prod − catalogue du code (katalog-sql.mjs zeilen(), la même porte que 20261216400000).
// =============================================================================
import fs from "node:fs";
import path from "node:path";
import { motorId } from "../../src/lib/zwilling/motorId1217.js";
import { zeilenGepostet as zeilen } from "./katalog-sql.mjs";   // ROUGES 1218 : 201400 est posée : le code DE SON TEMPS (code + lignes retirées depuis par un delta)

const WURZEL = process.cwd();
const NAME = "20261217201400_jumeau_katalog_waisen";
const ZIEL = path.join(WURZEL, "supabase/migrations", `${NAME}.sql`);
const INVERS = path.join(WURZEL, "supabase/rollback", `${NAME}_inverse.sql`);
const lies = (f) => fs.readFileSync(path.join(WURZEL, f), "utf8");
const RELEVE = JSON.parse(lies("scripts/adapt-jumeau-1216/katalog-prod-1217.json")).zeilen;
const ENTFERNT = JSON.parse(lies("scripts/adapt-jumeau-1216/katalog-entfernt-1217.json"));
const ANGLEICH = lies("supabase/migrations/20261217201000_jumeau_katalog_angleich.sql");

const txt = (v) => (v == null ? "" : String(v).trim());
const q = (s) => `'${txt(s).replace(/'/g, "''")}'`;
const arr = (xs) => (xs.length ? `array[${xs.map(q).join(", ")}]::text[]` : "'{}'::text[]");
const tupel = (r) => `(${q(r.ablauf_id)}, ${q(r.ablauf_name)}, ${r.nr}, ${q(r.titel)}, ${q(r.profil)}, ${arr(r.auch)}, ${r.frist_werktage == null ? "null" : r.frist_werktage})`;
const schluessel = (r) => `${r.ablauf_id}#${r.nr}`;
const S = "'((?:[^']|'')*)'";
const ent = (s) => s.replace(/''/g, "'");

/** Les lignes que 201000 a posées (figée), relues dans son texte. */
export function angleichZeilen() {
  const re = new RegExp(`^\\s*\\(${S}, ${S}, (\\d+), ${S}, ${S}, (array\\[(.*?)\\]::text\\[\\]|'\\{\\}'::text\\[\\]), (null|\\d+)\\)[,\\n]?`, "gm");
  return [...ANGLEICH.matchAll(re)].map((m) => ({ ablauf_id: ent(m[1]), ablauf_name: ent(m[2]), nr: Number(m[3]), titel: ent(m[4]), profil: ent(m[5]),
    auch: m[7] == null ? [] : [...m[7].matchAll(new RegExp(S, "g"))].map((x) => ent(x[1])), frist_werktage: m[8] === "null" ? null : Number(m[8]) }));
}

/** L'état prod reconstruit (après le retrait de la coordination), par clé. */
export function prodZustand() {
  const m = new Map();
  for (const r of RELEVE) { const z = { ...r, ablauf_id: motorId(r.ablauf_id) }; m.set(schluessel(z), z); }
  for (const r of angleichZeilen()) m.set(schluessel(r), r);   // 201000 : upsert (une ligne changée prend la valeur du code)
  for (const r of ENTFERNT) m.delete(schluessel(r));
  return m;
}

// Le remplaçant de chaque Ablauf orphelin, lu dans le code (dissections D2/D4 et catalogue de la pose). null : aucun.
export const ERSATZ = {
  ln_klaerung: "d2_ln_klaerung",                                  // Klärung stellen / abschließen (ln/klaerung.js)
  ln_roh: "d2_ln_dossier_phase",                                  // Phase, Zuordnen, Fragen/Antworten : dossier LN (+ d2_ln_klaerung, d2_ln_pruefung)
  notation_kv__3: "d2_notation_vorschlag_entscheiden",            // Fakt vorschlagen, Ereignis entscheiden (+ schuldfrage, stellungnahme_*)
  projekte_projekterepositoryroh: "projekte_ablauf_projekt_aufsetzen",   // anlegen, ändern, Variante (+ lv_lose_fuehren)
  statistik_befunde: "d4_statistik_befund",                       // Befund anlegen, abschließen, Aufgabe verknüpfen
  statistik_entscheidungen: "d4_statistik_entscheidung_vorschlag",   // vorschlagen, korrigieren (+ _umsetzen : Wirkung)
  tagesbericht_tagesberichtrepository: "d2_tagesbericht_tagesbericht_schreiben",   // Stamm schreiben (profil mitarbeiter, pas « jedes »)
  verwaltung_kv: "d4_verwaltung_personalakte_dokument",           // Personalakte (+ dokument_typen, schulung, kosten, psa_bestand, urlaub_konto, medizinisch)
  d4_verwaltung_einsatz_freigabe: null,                           // retiré du catalogue : citait AbwesenheitenView.jsx (paie) ; aucun remplaçant hors paie
};

// Les renvois de signale_v2_plan (prod : 12 lignes) : le pas du code, même profil (signalPlan.js, 20261217201200).
// null : le signal reste sans pas (ohneAblauf dans signalPlan.js).
export const PLAN = [
  ["ln_abgelehnt", "ln_klaerung#1", "d2_ln_klaerung#1"],
  ["ln_abgelehnt_eskalation", "ln_klaerung#1", "d2_ln_klaerung#1"],
  ["ln_digital_zurueckgesetzt", "ln_roh#4", "d2_ln_dossier_phase#1"],
  ["ln_klaerung_ueberfaellig", "ln_klaerung#1", "d2_ln_klaerung#1"],
  ["ma_nachweis_eingereicht", "verwaltung_kv#6", "d4_verwaltung_personalakte_dokument#2"],
  ["nachweis_eingereicht", "verwaltung_kv#6", "d4_verwaltung_personalakte_dokument#2"],
  ["notenvorschlag_offen", "notation_kv__3#2", "d2_notation_vorschlag_entscheiden#2"],
  ["plan_lv", "projekte_projekterepositoryroh#2", "projekte_ablauf_lv_lose_fuehren#2"],
  ["statistik_daten_unvollstaendig", "statistik_befunde#1", "d4_statistik_befund#1"],
  ["stellungnahme_erinnerung", "notation_kv__3#4", "d2_notation_schuldfrage#1"],
  ["stellungnahme_ohne_antwort", "notation_kv__3#4", "d2_notation_schuldfrage#1"],
  ["tagesbericht_erinnerung", "tagesbericht_tagesberichtrepository#1", null],
];

/** Les lignes orphelines de la prod, triées ; `ganz` : l'Ablauf entier est absent du code. */
export function waisen() {
  const code = zeilen();
  const ck = new Set(code.map(schluessel));
  const ca = new Set(code.map((r) => r.ablauf_id));
  return [...prodZustand().values()].filter((r) => !ck.has(schluessel(r)))
    .map((r) => ({ ...r, ganz: !ca.has(r.ablauf_id) }))
    .sort((a, b) => (a.ablauf_id < b.ablauf_id ? -1 : a.ablauf_id > b.ablauf_id ? 1 : a.nr - b.nr));
}

export function migration() {
  const w = waisen();
  const abl = [...new Set(w.map((r) => r.ablauf_id))];
  const p = prodZustand();
  return `-- =============================================================================
-- ${NAME} · C8 lot K1 (REPRISE, 17.12.2026) — les ${w.length} lignes ORPHELINES de jumeau_katalog_1216 (${abl.length} Abläufe absents
-- du code, ou pas en trop d'un Ablauf vivant) : renvois rattachés au remplaçant du code, puis lignes retirées.
-- GÉNÉRÉ par node scripts/adapt-jumeau-1216/katalog-waisen-sql.mjs. Retrait décidé par la coordination avec l'accord de la
-- Chefin (17.12) ; à jouer APRÈS 20261217201000 et 20261217201200.
-- État prod reconstruit : ${p.size} lignes, ${new Set([...p.values()].map((r) => r.ablauf_id)).size} Abläufe ; après : le catalogue du code exactement (${zeilen().length} lignes).
-- ① signale_v2_plan.ablauf : ${PLAN.length} signaux, par égalité sur (typ, ancien pas) — une valeur déjà rattachée ou réglée à la
--    main n'est pas touchée. tagesbericht_erinnerung : sans pas (aucun pas « jedes » ; signalPlan.js ohneAblauf).
-- ② retrait : la liste EXPLICITE des ${w.length} clés (ablauf_id, nr), chaque ligne seulement si plus rien ne la cite :
--    signale_v2_plan.ablauf, netz_motor_stufen.element, netz_schutz_klassen.element (art schritt « id#nr » ; art ablauf « id »
--    quand l'Ablauf entier part). Une ligne encore citée RESTE (notice) : rien ne pointe jamais dans le vide.
--    Les éléments « glocke:ln_klaerung » (art signal) et le texte « state:statistik_entscheidungen » de vernetzung_folgen sont
--    des noms de cloche et de table, pas des renvois au catalogue : non touchés.
-- Remplaçants (Ablauf orphelin → Ablauf du code) :
${abl.map((a) => `--   ${a}${w.filter((r) => r.ablauf_id === a && !r.ganz).length ? " (pas en trop)" : ""} → ${a in ERSATZ ? (ERSATZ[a] ?? "aucun") : a}`).join("\n")}
-- Paie : aucun pas de paie lu ni écrit. Idempotente. Inverse : supabase/rollback/${NAME}_inverse.sql (les lignes reviennent).
-- =============================================================================
do $waisen$
declare
  n_plan int := 0;
  n_weg int := 0;
  n_bleibt int := 0;
  w_abl text[];
  w_nr int[];
  w_ganz boolean[];
  w_key text[];
  zit text[] := '{}';
begin
  if to_regclass('public.jumeau_katalog_1216') is null then return; end if;

  -- ① les renvois du plan des signaux
  if to_regclass('public.signale_v2_plan') is not null then
    update public.signale_v2_plan as p set ablauf = v.neu
      from (values
${PLAN.map(([t, a, n]) => `        (${q(t)}, ${q(a)}, ${n == null ? "null" : q(n)}::text)`).join(",\n")}
      ) as v (typ, alt, neu)
     where p.typ = v.typ and p.ablauf = v.alt;
    get diagnostics n_plan = row_count;
  end if;

  -- ② les lignes orphelines, une à une par la clé ; seulement si plus rien ne les cite. Chaque table citante est lue dans
  --    son propre « if » : une table absente n'est jamais nommée dans une requête exécutée (to_regclass seul dans un where
  --    ne protège pas : la relation est résolue avant).
  select array_agg(v.ablauf_id), array_agg(v.nr), array_agg(v.ganz), array_agg(v.ablauf_id || '#' || v.nr)
    into w_abl, w_nr, w_ganz, w_key
    from (values
${w.map((r) => `    (${q(r.ablauf_id)}, ${r.nr}, ${r.ganz})`).join(",\n")}
  ) as v (ablauf_id, nr, ganz);
  if to_regclass('public.signale_v2_plan') is not null then
    zit := zit || array(select u.key from unnest(w_abl, w_ganz, w_key) as u (abl, ganz, key)
      where exists (select 1 from public.signale_v2_plan p where p.ablauf = u.key or (u.ganz and split_part(p.ablauf, '#', 1) = u.abl)));
  end if;
  if to_regclass('public.netz_motor_stufen') is not null then
    zit := zit || array(select u.key from unnest(w_abl, w_ganz, w_key) as u (abl, ganz, key)
      where exists (select 1 from public.netz_motor_stufen s where (s.art = 'schritt' and s.element = u.key) or (u.ganz and s.art = 'ablauf' and s.element = u.abl)));
  end if;
  if to_regclass('public.netz_schutz_klassen') is not null then
    zit := zit || array(select u.key from unnest(w_abl, w_ganz, w_key) as u (abl, ganz, key)
      where exists (select 1 from public.netz_schutz_klassen s where (s.art = 'schritt' and s.element = u.key) or (u.ganz and s.art = 'ablauf' and s.element = u.abl)));
  end if;
  delete from public.jumeau_katalog_1216 as k using unnest(w_abl, w_nr, w_key) as v (ablauf_id, nr, key)
   where k.ablauf_id = v.ablauf_id and k.nr = v.nr
     and not (v.key = any (zit));
  get diagnostics n_weg = row_count;
  select count(*) into n_bleibt from public.jumeau_katalog_1216 k where (k.ablauf_id || '#' || k.nr) = any (zit);
  raise notice 'C8 K1 : % renvoi(s) du plan rattaché(s), % ligne(s) orpheline(s) retirée(s), % encore citée(s) gardée(s)', n_plan, n_weg, n_bleibt;
end
$waisen$;
`;
}

export function invers() {
  const w = waisen();
  return `-- =============================================================================
-- INVERSE de ${NAME}.sql (C8 lot K1). GÉNÉRÉ par node scripts/adapt-jumeau-1216/katalog-waisen-sql.mjs.
-- Les ${w.length} lignes orphelines reviennent, à l'identique de l'état prod (insert, une ligne présente n'est pas touchée).
-- Le plan des signaux reste sur les pas du code : ils existent dans les deux états (l'inverse de 20261217201200 les ramène,
-- s'il le faut, aux anciens renvois).
-- =============================================================================
insert into public.jumeau_katalog_1216 (ablauf_id, ablauf_name, nr, titel, profil, auch, frist_werktage) values
${w.map((r) => `  ${tupel(r)}`).join(",\n")}
on conflict (ablauf_id, nr) do nothing;
`;
}

const istHaupt = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname);
if (istHaupt) {
  const p = prodZustand();
  const nAbl = new Set([...p.values()].map((r) => r.ablauf_id)).size;
  if (p.size !== 1442 || nAbl !== 534) { console.error(`katalog-waisen : état prod reconstruit ${p.size} lignes / ${nAbl} Abläufe, attendu 1442 / 534`); process.exit(1); }
  const fehlt = Object.keys(ERSATZ).filter((a) => !waisen().some((r) => r.ablauf_id === a && r.ganz));
  const ohne = [...new Set(waisen().filter((r) => r.ganz).map((r) => r.ablauf_id))].filter((a) => !(a in ERSATZ));
  if (fehlt.length || ohne.length) { console.error(`katalog-waisen : ERSATZ ne couvre pas les orphelins : en trop ${fehlt}, manquants ${ohne}`); process.exit(1); }
  const paare = [[ZIEL, migration()], [INVERS, invers()]];
  if (process.argv.includes("--check")) {
    const falsch = paare.filter(([f, t]) => !fs.existsSync(f) || fs.readFileSync(f, "utf8") !== t).map(([f]) => path.relative(WURZEL, f));
    if (falsch.length) { console.error(`katalog-waisen : périmé : ${falsch.join(", ")}`); process.exit(1); }
    console.log("katalog-waisen : à jour");
  } else {
    for (const [f, t] of paare) fs.writeFileSync(f, t);
    console.log(`katalog-waisen : ${waisen().length} lignes orphelines, ${PLAN.length} renvois du plan`);
  }
}
