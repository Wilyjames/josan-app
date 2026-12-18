#!/usr/bin/env node
// =============================================================================
// ADAPT-JUMEAU-2 (16.12) — le catalogue tiré du code (ablaeufeV2_1216.gen.json, session ABL), côté serveur.
// Écrit supabase/migrations/20261216400000_jumeau_katalog_1216.sql et son inverse (supabase/rollback/…_inverse.sql).
// Usage : node scripts/adapt-jumeau-1216/katalog-sql.mjs [--check]
//
// La migration :
//   ① table public.jumeau_katalog_1216 (ablauf_id, nr) : un Schritt par ligne, porté par UN profil (jamais une personne) ;
//      les pas de paie (profil « lohn », nicht_anwendbar) n'y entrent pas : titre seul, jamais joué, jamais lu ici ;
//   ② la graine : vidée puis réécrite (idempotente) ;
//   ③ les lecteurs, sous la clé concept:jumeau_ablaeufe_1216 (app_config.read_from ; AUS = la réponse d'hier) :
//      jumeau_ablaeufe_an(), jumeau_nr_max(ablauf) (8 ; 40 pour un Ablauf du catalogue, clé AN — miroir de katalogTor.nrMax),
//      jumeau_katalog_profile(ablauf) (null AUS), jumeau_schritt_profil(ablauf, nr) (null AUS ; jamais jedes, jamais lohn).
// Aucune écriture hors de ces objets ; aucune donnée de paie ; aucun nom de personne (les titres sont ceux du catalogue).
// =============================================================================
import fs from "node:fs";
import path from "node:path";

import { katalogGepostet } from "./deltas-1218.mjs";   // ROUGES 1218
const WURZEL = process.cwd();
import { motorKatalog } from "../../src/lib/zwilling/motorId1217.js";
const NEU = motorKatalog(JSON.parse(fs.readFileSync(path.join(WURZEL, "src/modules/planspiel1215/lesen/ablaeufeV2_1216.gen.json"), "utf8")));   // C8 17.12 : ids moteur (≤ 40) pour les 8 ids longs
const NAME = "20261216400000_jumeau_katalog_1216";
const ZIEL = path.join(WURZEL, "supabase/migrations", `${NAME}.sql`);
const INVERS = path.join(WURZEL, "supabase/rollback", `${NAME}_inverse.sql`);
export const NR_MAX_NEU = 40;

const txt = (v) => (v == null ? "" : String(v).trim());
const q = (s) => `'${txt(s).replace(/'/g, "''")}'`;
const arr = (xs) => (xs.length ? `array[${xs.map(q).join(", ")}]::text[]` : "'{}'::text[]");

export function zeilen() {
  const out = [];
  for (const a of NEU.ablaeufe) for (const s of a.schritte || []) {
    const p = txt(s.profil);
    if (!p || p === "lohn") continue;
    out.push({ ablauf_id: txt(a.id), ablauf_name: txt(a.name) || txt(a.id), nr: Number(s.nr), titel: txt(s.titel), profil: p,
      auch: (Array.isArray(s.auch) ? s.auch : []).map(txt).filter((x) => x && x !== "lohn"),
      frist_werktage: Number.isFinite(s.frist_werktage) ? s.frist_werktage : null });
  }
  return out;
}

/** ROUGES 1218 : le catalogue tel que 20261216400000 (EN PROD) l'a posé = le code + les lignes retirées depuis par un delta
 *  (scripts/adapt-jumeau-1216/deltas-1218.mjs). Le générateur de cette migration posée le lit ; une base neuve porte le code
 *  (zeilen()) une fois les deltas joués. */
export function zeilenGepostet() { return katalogGepostet(zeilen()).zeilen; }

export function migration() {
  const z = zeilenGepostet();
  const werte = z.map((r) => `  (${q(r.ablauf_id)}, ${q(r.ablauf_name)}, ${r.nr}, ${q(r.titel)}, ${q(r.profil)}, ${arr(r.auch)}, ${r.frist_werktage == null ? "null" : r.frist_werktage})`).join(",\n");
  return `-- =============================================================================
-- ADAPT-JUMEAU-2 (16.12.2026) — le catalogue des Abläufe tiré du code, côté serveur (clé concept:jumeau_ablaeufe_1216).
-- GÉNÉRÉ par node scripts/adapt-jumeau-1216/katalog-sql.mjs — ne pas modifier à la main.
-- Source : src/modules/planspiel1215/lesen/ablaeufeV2_1216.gen.json (${NEU.version || "v2-1216"}, ${NEU.ablaeufe.length + katalogGepostet(zeilen()).ablaeufeDazu} Abläufe, ${z.length} Schritte hors paie).
-- AUS (clé absente ou autre valeur) : chaque lecteur rend la réponse d'hier (8, null) ; rien d'autre ne lit cette table.
-- Paie : aucun pas de paie n'est écrit (titre seul côté client, jamais joué). Inverse : supabase/rollback/${NAME}_inverse.sql
-- =============================================================================
create table if not exists public.jumeau_katalog_1216 (
  ablauf_id       text not null check (ablauf_id ~ '^[a-z0-9_]{2,60}$'),
  ablauf_name     text not null,
  nr              int  not null check (nr between 1 and ${NR_MAX_NEU}),
  titel           text not null,
  profil          text not null check (profil ~ '^[a-z_]{2,40}$' and profil <> 'lohn'),
  auch            text[] not null default '{}',
  frist_werktage  int check (frist_werktage is null or frist_werktage >= 0),
  primary key (ablauf_id, nr)
);
alter table public.jumeau_katalog_1216 enable row level security;
revoke all on public.jumeau_katalog_1216 from public, anon, authenticated;
grant select on public.jumeau_katalog_1216 to service_role;

delete from public.jumeau_katalog_1216;
insert into public.jumeau_katalog_1216 (ablauf_id, ablauf_name, nr, titel, profil, auch, frist_werktage) values
${werte};

create or replace function public.jumeau_ablaeufe_an()
returns boolean language sql stable security definer set search_path = public, pg_temp as $$
  select public.app_state_schalter_an('concept:jumeau_ablaeufe_1216');
$$;

-- La borne d'un pas : 8 (hier) ; ${NR_MAX_NEU} pour un Ablauf du catalogue tiré du code, clé AN. Un ancien id garde 8.
create or replace function public.jumeau_nr_max(p_ablauf text)
returns int language sql stable security definer set search_path = public, pg_temp as $$
  select case when public.jumeau_ablaeufe_an() and exists (select 1 from public.jumeau_katalog_1216 k where k.ablauf_id = p_ablauf)
              then ${NR_MAX_NEU} else 8 end;
$$;

-- Les profils qui portent un pas de l'Ablauf (jamais jedes : droit de chacun ; jamais lohn). AUS ou id inconnu : null.
create or replace function public.jumeau_katalog_profile(p_ablauf text)
returns text[] language sql stable security definer set search_path = public, pg_temp as $$
  select case when public.jumeau_ablaeufe_an() then
    (select array_agg(distinct k.profil order by k.profil) from public.jumeau_katalog_1216 k where k.ablauf_id = p_ablauf and k.profil <> 'jedes') end;
$$;

-- Le profil du pas nr de l'Ablauf (jedes : null). AUS ou pas inconnu : null.
create or replace function public.jumeau_schritt_profil(p_ablauf text, p_nr int)
returns text language sql stable security definer set search_path = public, pg_temp as $$
  select case when public.jumeau_ablaeufe_an() then
    (select k.profil from public.jumeau_katalog_1216 k where k.ablauf_id = p_ablauf and k.nr = p_nr and k.profil <> 'jedes') end;
$$;

revoke all on function public.jumeau_ablaeufe_an() from public, anon;
revoke all on function public.jumeau_nr_max(text) from public, anon;
revoke all on function public.jumeau_katalog_profile(text) from public, anon;
revoke all on function public.jumeau_schritt_profil(text, int) from public, anon;
grant execute on function public.jumeau_ablaeufe_an() to authenticated, service_role;
grant execute on function public.jumeau_nr_max(text) to authenticated, service_role;
grant execute on function public.jumeau_katalog_profile(text) to authenticated, service_role;
grant execute on function public.jumeau_schritt_profil(text, int) to authenticated, service_role;
`;
}

export function invers() {
  return `-- =============================================================================
-- INVERSE de ${NAME}.sql (ADAPT-JUMEAU-2). GÉNÉRÉ par node scripts/adapt-jumeau-1216/katalog-sql.mjs.
-- À jouer APRÈS les inverses de 20261216400200 puis 20261216400100 (ils appellent ces fonctions).
-- =============================================================================
drop function if exists public.jumeau_schritt_profil(text, int);
drop function if exists public.jumeau_katalog_profile(text);
drop function if exists public.jumeau_nr_max(text);
drop function if exists public.jumeau_ablaeufe_an();
drop table if exists public.jumeau_katalog_1216;
`;
}

const istHaupt = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname);
if (istHaupt) {
  const paare = [[ZIEL, migration()], [INVERS, invers()]];
  if (process.argv.includes("--check")) {
    const falsch = paare.filter(([f, t]) => !fs.existsSync(f) || fs.readFileSync(f, "utf8") !== t).map(([f]) => path.relative(WURZEL, f));
    if (falsch.length) { console.error(`katalog-sql : périmé : ${falsch.join(", ")}`); process.exit(1); }
    console.log("katalog-sql : à jour");
  } else {
    for (const [f, t] of paare) fs.writeFileSync(f, t);
    console.log(`katalog-sql : ${zeilen().length} Schritte écrits dans ${path.relative(WURZEL, ZIEL)}`);
  }
}
