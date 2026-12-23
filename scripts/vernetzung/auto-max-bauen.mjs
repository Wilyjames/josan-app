#!/usr/bin/env node
// ============================================================
//  LOT 51 AUTO-MAX (17.12.2026, ordre de la Chefin : « Tout doit se faire selon l'autonomie la plus élevée, sauf la paie »).
//  Écrit supabase/migrations/20261217202000_auto_max.sql et supabase/rollback/20261217202000_auto_max_inverse.sql depuis
//  (et 20261217202100_auto_max_katalog.sql + son inverse : le catalogue du Zwilling, LOT 51b)
//  src/lib/vernetzung/autoMax.gen.json (plafonds calculés depuis le code par src/lib/vernetzung/__tests__/auto-max-deckel.test.js).
//  LOT 53 (18.12.2026) : 202000 est POSÉE en prod — elle est désormais écrite depuis le gel src/lib/vernetzung/autoMax.202000.json
//  (copie à l'octet de autoMax.gen.json @ 17d1cc9495, jamais régénérée) ; ce qui a bougé depuis dans le code (LOT 52 et suivants)
//  part dans le delta 20261217202200_auto_max_nachzug.sql (+ inverse exact), calculé gel → autoMax.gen.json.
//  Usage : node scripts/vernetzung/auto-max-bauen.mjs [--deckel] [--check]
//    --deckel : régénère d'abord autoMax.gen.json (lance le banc avec AUTO_MAX_BAUEN=1) ; --check : code 1 si un fichier dérive.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const MIG = "supabase/migrations/20261217202000_auto_max.sql";
const INV = "supabase/rollback/20261217202000_auto_max_inverse.sql";
const GEN = "src/lib/vernetzung/autoMax.gen.json";
const MIG2 = "supabase/migrations/20261217202100_auto_max_katalog.sql";
const INV2 = "supabase/rollback/20261217202100_auto_max_katalog_inverse.sql";
const GEL = "src/lib/vernetzung/autoMax.202000.json";
const MIG3 = "supabase/migrations/20261217202200_auto_max_nachzug.sql";
const INV3 = "supabase/rollback/20261217202200_auto_max_nachzug_inverse.sql";
// LOT projekte-deckel (18.12.2026, ordre COORD) : 202200 est POSÉE — figée sur le gel GEL2 (copie à l'octet de autoMax.gen.json
// au moment de la pose, jamais régénérée) ; ce qui a bougé depuis dans le code part dans le delta MIG4 (+ inverse exact).
const GEL2 = "src/lib/vernetzung/autoMax.202200.json";
const MIG4 = "supabase/migrations/20261218600000_projekte_deckel.sql";
// C2-ROUGES-SUITE p14 (22.12.2026, accord COORD2) : 600000 est POSÉE — figée sur le gel GEL3 (autoMax.gen.json à la pose,
// 48e8da908d ; h77 9aa9461332 a régénéré autoMax.gen.json après coup, « plafonds retirés, P6 », et le script réécrivait alors le
// fichier posé). Les Abläufe NOUVEAUX depuis (D1 réassemblé) partent dans le delta MIG5 (+ inverse exact), rien d'autre.
const GEL3 = "src/lib/vernetzung/autoMax.600000.json";
const MIG5 = "supabase/migrations/20261222124100_auto_max_d1_nachtrag_1222.sql";
const INV5 = "supabase/rollback/20261222124100_auto_max_d1_nachtrag_1222_inverse.sql";
const MIG6 = "supabase/migrations/20261222124200_auto_max_p6_nachzug_1222.sql";
const INV6 = "supabase/rollback/20261222124200_auto_max_p6_nachzug_1222_inverse.sql";
// P3-PROJEKT-AUTO (23.12.2026) : 124100 et 124200 figées sur le gel GEL4 (copie à l'octet de autoMax.gen.json @ c8df5beecde) ; ce qui a bougé
// depuis (projekte : nachtragKreislauf 3 → 4, pruefung 4 → 3) part dans les migrations écrites à la main 20261223421000 et 20261223422000 (nachtragBeantragen, nouveau : 3), 20261223423000 (anschlaege.erinnern 1 → 2).
const GEL4 = "src/lib/vernetzung/autoMax.124200.json";
const INV4 = "supabase/rollback/20261218600000_projekte_deckel_inverse.sql";
const CHECK = process.argv.includes("--check");
const sq = (v) => (v == null ? "null" : `'${String(v).replace(/'/g, "''")}'`);
const GRUND = "AUTO-MAX 1217 (Chefin): Stufe = Grenze des Codes";

if (process.argv.includes("--deckel")) {
  const r = spawnSync("npx", ["vitest", "run", "src/lib/vernetzung/__tests__/auto-max-deckel.test.js"], { cwd: RACINE, stdio: "inherit", env: { ...process.env, AUTO_MAX_BAUEN: "1" } });
  if (r.status !== 0) process.exit(r.status || 1);
}
const gen = JSON.parse(fs.readFileSync(path.join(RACINE, GEL), "utf8"));   // 202000 : le gel (posée en prod)
const neu = JSON.parse(fs.readFileSync(path.join(RACINE, GEL2), "utf8"));   // 202200 : le gel (posée en prod, LOT projekte-deckel)
const heute = JSON.parse(fs.readFileSync(path.join(RACINE, GEN), "utf8"));   // le code d'aujourd'hui (124100 : ses Abläufe nouveaux)
const gel1242 = JSON.parse(fs.readFileSync(path.join(RACINE, GEL4), "utf8"));   // 124200 : le gel (P3, 23.12)
const gel600 = JSON.parse(fs.readFileSync(path.join(RACINE, GEL3), "utf8"));   // 600000 : le gel (posée en prod)
const alle = Object.entries(gen.ablaeufe);
const ohnePaie = alle.filter(([, a]) => !a.paie);
const ziel = ohnePaie.filter(([, a]) => a.deckel >= 2);
const paie = alle.filter(([, a]) => a.paie);
const werte = (liste) => liste.map(([id, a]) => `  (${sq(id)}, ${a.deckel}, ${sq(a.domaene)})`).join(",\n");

const mig = `-- ============================================================
--  LOT 51 AUTO-MAX (17.12.2026, B) — DONNÉES, sous la clé read_from['vernetzung:auto_max_1217'] (AUS par défaut).
--  FICHIER GÉNÉRÉ par scripts/vernetzung/auto-max-bauen.mjs (--check).
--  Ordre de la Chefin : « Tout doit se faire selon l'autonomie la plus élevée, sauf la paie. »
--  ① public.zwilling_ablauf_deckel : le plafond de chaque Ablauf hors paie, CALCULÉ DEPUIS LE CODE (le plus haut plafond de
--     ses gestes : V6.reprise + V9a/b/c ; ${GEN}). ${ohnePaie.length} Abläufe. public.vernetzung_auto_max_an() lit la clé.
--  ② LE SERVEUR APPLIQUE LE PLAFOND (clé AN) : trigger sur public.zwilling_ablauf_stufe — un niveau au-dessus du plafond est
--     RABATTU au plafond (insert et update, toutes les portes : zwilling_ablauf_stufe_setzen, zwilling_kette_stufe_setzen).
--     Clé AUS : le trigger ne fait rien (comme avant).
--  ③ CLÉ AN AU MOMENT DU PASSAGE : niveau réglé = plafond — ligne « eigen » de zwilling_ablauf_stufe pour les ${ziel.length} Abläufe
--     hors paie dont le plafond est ≥ 2 (un plafond 1 reste « Standard » : rien de ce qui tourne aujourd'hui n'est coupé) ;
--     une ligne déjà au-dessus de son plafond est rabattue. Clé AUS au passage : AUCUNE donnée écrite (rejouer la migration
--     après avoir posé la clé).
--  ④ PAIE : AUCUNE ligne touchée (${paie.length} Abläufe : drapeau paie du catalogue ou pas sur une porte de paie). Le code des calculs
--     de paie n'est pas touché. Le catalogue du Zwilling (zwilling_autonomie) : 20261217202100_auto_max_katalog (même clé).
--  SAUVEGARDE : public.zwilling_auto_max_vorher garde chaque ligne telle qu'avant le PREMIER passage AN (rejouable : un second
--  passage ne la réécrit pas). Inverse exact : ${INV}.
-- ============================================================

create or replace function public.vernetzung_auto_max_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select (c.value ->> 'vernetzung:auto_max_1217') = 'an' from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.vernetzung_auto_max_an() from public, anon, authenticated;
grant execute on function public.vernetzung_auto_max_an() to service_role;

create table if not exists public.zwilling_auto_max_vorher (
  art          text not null check (art in ('ablauf')),
  id           text not null,
  vorher       jsonb,
  gesichert_am timestamptz not null default now(),
  primary key (art, id)
);
comment on table public.zwilling_auto_max_vorher is 'LOT 51 AUTO-MAX (17.12.2026) : la ligne d''avant (null = absente), pour l''inverse exact.';
alter table public.zwilling_auto_max_vorher enable row level security;
revoke all on table public.zwilling_auto_max_vorher from public, anon, authenticated;

create table if not exists public.zwilling_ablauf_deckel (
  ablauf_id text primary key references public.zwilling_ablauf_kette (ablauf_id),
  deckel    int not null check (deckel between 0 and 4),
  domaene   text
);
comment on table public.zwilling_ablauf_deckel is 'LOT 51 AUTO-MAX (17.12.2026) : plafond d''un Ablauf hors paie, calculé depuis le code. Généré.';
alter table public.zwilling_ablauf_deckel enable row level security;
revoke all on table public.zwilling_ablauf_deckel from public, anon, authenticated;
insert into public.zwilling_ablauf_deckel (ablauf_id, deckel, domaene)
select v.id, v.deckel, v.domaene from (values
${werte(ohnePaie)}
) v(id, deckel, domaene)
join public.zwilling_ablauf_kette k on k.ablauf_id = v.id and not k.paie
on conflict (ablauf_id) do update set deckel = excluded.deckel, domaene = excluded.domaene;

-- la classe des deux tables (même forme que 20261217201300)
do $kl$
begin
  if to_regclass('public.tabellen_klassen') is null then return; end if;
  insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung)
  select t, k, b, null, 0 from (values
    ('zwilling_ablauf_deckel', 'referenz', 'AUTO-MAX (17.12) : Grenze je Ablauf außerhalb des Lohns, aus dem Code berechnet, Saat der Migration.'),
    ('zwilling_auto_max_vorher', 'system', 'AUTO-MAX (17.12) : Zeilen vor dem ersten Lauf, für die genaue Umkehr.')
  ) v(t, k, b)
  on conflict (tabelle) do nothing;
end $kl$;

-- ② le plafond, appliqué par le serveur (clé AN) ----------------------------------------------------------------------------
create or replace function public.zwilling_ablauf_stufe_deckeln()
returns trigger language plpgsql security definer set search_path = '' as $$
declare d int;
begin
  if not public.vernetzung_auto_max_an() then return new; end if;
  select z.deckel into d from public.zwilling_ablauf_deckel z where z.ablauf_id = new.ablauf_id;
  if d is not null and new.stufe > d then new.stufe := d; end if;
  return new;
end;
$$;
revoke all on function public.zwilling_ablauf_stufe_deckeln() from public, anon, authenticated;
drop trigger if exists zwilling_ablauf_stufe_deckel on public.zwilling_ablauf_stufe;
create trigger zwilling_ablauf_stufe_deckel before insert or update on public.zwilling_ablauf_stufe
  for each row execute function public.zwilling_ablauf_stufe_deckeln();

-- ③ clé AN : sauvegarde (premier passage seulement), puis le niveau = le plafond ----------------------------------------------
do $am$
begin
  if not public.vernetzung_auto_max_an() then
    raise notice 'AUTO-MAX : clé vernetzung:auto_max_1217 AUS — aucune donnée écrite';
    return;
  end if;
  insert into public.zwilling_auto_max_vorher (art, id, vorher)
  select 'ablauf', d.ablauf_id, (select to_jsonb(s) from public.zwilling_ablauf_stufe s where s.ablauf_id = d.ablauf_id)
    from public.zwilling_ablauf_deckel d
   where d.deckel >= 2
      or exists (select 1 from public.zwilling_ablauf_stufe s where s.ablauf_id = d.ablauf_id and s.stufe > d.deckel)
  on conflict (art, id) do nothing;
  update public.zwilling_ablauf_stufe s set stufe = d.deckel
    from public.zwilling_ablauf_deckel d where d.ablauf_id = s.ablauf_id and s.stufe > d.deckel;
  insert into public.zwilling_ablauf_stufe (ablauf_id, stufe, quelle, gesetzt_von, gesetzt_am, grund)
  select d.ablauf_id, d.deckel, 'eigen', null, now(), ${sq(GRUND)}
    from public.zwilling_ablauf_deckel d where d.deckel >= 2
  on conflict (ablauf_id) do update set stufe = excluded.stufe, quelle = 'eigen', gesetzt_von = null, gesetzt_am = excluded.gesetzt_am, grund = excluded.grund
    where public.zwilling_ablauf_stufe.stufe is distinct from excluded.stufe or public.zwilling_ablauf_stufe.quelle <> 'eigen';
end $am$;
`;

const inv = `-- ============================================================
--  INVERSE de 20261217202000_auto_max (LOT 51 AUTO-MAX). FICHIER GÉNÉRÉ par scripts/vernetzung/auto-max-bauen.mjs.
--  Remet EXACTEMENT les lignes d'avant le premier passage (public.zwilling_auto_max_vorher) : une ligne absente avant est
--  retirée, une ligne présente est réécrite telle quelle (niveau, source, auteur, date, motif). Le trigger part AVANT, pour
--  qu'une valeur d'avant au-dessus du plafond revienne intacte. Puis les tables et la fonction du lot sont retirées.
-- ============================================================
drop trigger if exists zwilling_ablauf_stufe_deckel on public.zwilling_ablauf_stufe;
drop function if exists public.zwilling_ablauf_stufe_deckeln();

do $$
begin
  if to_regclass('public.zwilling_auto_max_vorher') is null then return; end if;
  delete from public.zwilling_ablauf_stufe s using public.zwilling_auto_max_vorher v
   where v.art = 'ablauf' and v.id = s.ablauf_id and v.vorher is null;
  insert into public.zwilling_ablauf_stufe (ablauf_id, stufe, quelle, gesetzt_von, gesetzt_am, grund)
  select r.ablauf_id, r.stufe, r.quelle, r.gesetzt_von, r.gesetzt_am, r.grund
    from public.zwilling_auto_max_vorher v, jsonb_populate_record(null::public.zwilling_ablauf_stufe, v.vorher) r
   where v.art = 'ablauf' and v.vorher is not null
  on conflict (ablauf_id) do update set stufe = excluded.stufe, quelle = excluded.quelle, gesetzt_von = excluded.gesetzt_von,
    gesetzt_am = excluded.gesetzt_am, grund = excluded.grund;
end $$;

drop table if exists public.zwilling_ablauf_deckel;
drop table if exists public.zwilling_auto_max_vorher;
drop function if exists public.vernetzung_auto_max_an();
do $kl$
begin
  if to_regclass('public.tabellen_klassen') is null then return; end if;
  delete from public.tabellen_klassen where tabelle in ('zwilling_ablauf_deckel', 'zwilling_auto_max_vorher');
end $kl$;
`;


const mig2 = `-- ============================================================
--  LOT 51b AUTO-MAX · CATALOGUE DU ZWILLING (17.12.2026, B) — DONNÉES, sous la clé read_from['vernetzung:auto_max_1217'] (AUS).
--  FICHIER GÉNÉRÉ par scripts/vernetzung/auto-max-bauen.mjs (--check). À appliquer APRÈS 20261217202000 (sa fonction de clé).
--  Décision du 17.12 (Chefin, relayée par la coordination) : « tout selon l'autonomie la plus élevée, sauf la paie » REMPLACE les
--  décisions d'avant (lignes Projekte qui gardaient leur niveau, lignes posées par la Leitung gardées).
--  Clé AN au passage : chaque ligne de public.zwilling_katalog HORS PAIE reçoit dans public.zwilling_autonomie sa grenze
--  (public.zwilling_autonomie_grenze : le plafond du serveur ; la lecture le reprend par least(…, grenze), le setter refuse
--  au-dessus, 23514), Projekte et lignes de la Leitung comprises. Paie exclue : module ou domaine lohn, ancres de paie
--  (lohn_ist_abweichung, monat_nicht_abschliessbar, lohn_abrechnung_ungesehen, abwesenheit_offen) — aucune ligne touchée.
--  NB : l'écriture directe passe outre l'exigence « historique mesuré » du setter (23P01), comme l'ordre le veut.
--  Clé AUS au passage : AUCUNE donnée écrite. SAUVEGARDE : public.zwilling_auto_max_katalog_vorher (premier passage AN ;
--  rejouable). Inverse exact : ${INV2}.
-- ============================================================

create table if not exists public.zwilling_auto_max_katalog_vorher (
  katalog_id   text primary key,
  vorher       jsonb,
  gesichert_am timestamptz not null default now()
);
comment on table public.zwilling_auto_max_katalog_vorher is 'LOT 51b AUTO-MAX (17.12.2026) : la ligne zwilling_autonomie d''avant (null = absente), pour l''inverse exact.';
alter table public.zwilling_auto_max_katalog_vorher enable row level security;
revoke all on table public.zwilling_auto_max_katalog_vorher from public, anon, authenticated;

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is null then return; end if;
  insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung)
  select t, k, b, null, 0 from (values
    ('zwilling_auto_max_katalog_vorher', 'system', 'AUTO-MAX (17.12) : Katalogzeilen vor dem ersten Lauf, für die genaue Umkehr.')
  ) v(t, k, b)
  on conflict (tabelle) do nothing;
end $kl$;

do $am$
begin
  if not public.vernetzung_auto_max_an() then
    raise notice 'AUTO-MAX Katalog : clé vernetzung:auto_max_1217 AUS — aucune donnée écrite';
    return;
  end if;
  insert into public.zwilling_auto_max_katalog_vorher (katalog_id, vorher)
  select k.id, (select to_jsonb(a) from public.zwilling_autonomie a where a.katalog_id = k.id)
    from public.zwilling_katalog k
   where coalesce(k.modul, '') <> 'lohn' and coalesce(k.domaene, '') <> 'lohn'
       and not exists (select 1 from public.zwilling_anker n where n.katalog_id = k.id and n.art = 'regel'
                        and n.element in ('lohn_ist_abweichung', 'monat_nicht_abschliessbar', 'lohn_abrechnung_ungesehen', 'abwesenheit_offen'))
     and public.zwilling_autonomie_grenze(k.id) between 1 and 5
  on conflict (katalog_id) do nothing;
  insert into public.zwilling_autonomie (katalog_id, stufe, geaendert_am, geaendert_von)
  select v.katalog_id, public.zwilling_autonomie_grenze(v.katalog_id), now(), null
    from public.zwilling_auto_max_katalog_vorher v
  on conflict (katalog_id) do update set stufe = excluded.stufe, geaendert_am = excluded.geaendert_am, geaendert_von = null
    where public.zwilling_autonomie.stufe is distinct from excluded.stufe;
end $am$;
`;

const inv2 = `-- ============================================================
--  INVERSE de 20261217202100_auto_max_katalog (LOT 51b). FICHIER GÉNÉRÉ par scripts/vernetzung/auto-max-bauen.mjs.
--  Remet EXACTEMENT les lignes zwilling_autonomie d'avant le premier passage (absente → retirée ; présente → réécrite telle
--  quelle : niveau, date, auteur), puis retire la table de sauvegarde. À jouer AVANT l'inverse de 20261217202000.
-- ============================================================
do $$
begin
  if to_regclass('public.zwilling_auto_max_katalog_vorher') is null then return; end if;
  delete from public.zwilling_autonomie a using public.zwilling_auto_max_katalog_vorher v
   where v.katalog_id = a.katalog_id and v.vorher is null;
  insert into public.zwilling_autonomie (katalog_id, stufe, geaendert_am, geaendert_von)
  select r.katalog_id, r.stufe, r.geaendert_am, r.geaendert_von
    from public.zwilling_auto_max_katalog_vorher v, jsonb_populate_record(null::public.zwilling_autonomie, v.vorher) r
   where v.vorher is not null
  on conflict (katalog_id) do update set stufe = excluded.stufe, geaendert_am = excluded.geaendert_am, geaendert_von = excluded.geaendert_von;
end $$;
drop table if exists public.zwilling_auto_max_katalog_vorher;
do $kl$
begin
  if to_regclass('public.tabellen_klassen') is null then return; end if;
  delete from public.tabellen_klassen where tabelle = 'zwilling_auto_max_katalog_vorher';
end $kl$;
`;

// ---- LOT 53 · 202200 : le delta gel → code d'aujourd'hui ---------------------------------------------------------------------
const delta = Object.entries(neu.ablaeufe).filter(([id, a]) => !a.paie && (!gen.ablaeufe[id] || gen.ablaeufe[id].deckel !== a.deckel || gen.ablaeufe[id].domaene !== a.domaene));
const paieNeu = Object.entries(neu.ablaeufe).filter(([id, a]) => a.paie && gen.ablaeufe[id] && !gen.ablaeufe[id].paie);
if (paieNeu.length) { console.error("Ablauf passé en paie depuis 202000 (décision à la coordination) : " + paieNeu.map(([id]) => id).join(", ")); process.exit(1); }
const deltaZeilen = delta.map(([id, a]) => `    (${sq(id)}, ${a.deckel}, ${sq(a.domaene)})`).join(",\n");
const deltaVals = `(values\n${deltaZeilen}\n  ) v(id, deckel, domaene) join public.zwilling_ablauf_kette k on k.ablauf_id = v.id and not k.paie`;
const deltaListe = delta.map(([id, a]) => `--    ${id} : ${gen.ablaeufe[id] ? gen.ablaeufe[id].deckel : "(neu)"} → ${a.deckel}`).join("\n");

const mig3 = `-- ============================================================
--  LOT 53 AUTO-MAX · NACHZUG (18.12.2026, B) — DONNÉES, sous la clé read_from['vernetzung:auto_max_1217'] (AN en prod).
--  FICHIER GÉNÉRÉ par scripts/vernetzung/auto-max-bauen.mjs (--check). À appliquer APRÈS 20261217202000 et 202100 (posées).
--  202000 est figée (gel ${GEL}) ; les pas ajoutés depuis par le code (LOT 52 : V9b ln et projekte, et tout lot ultérieur
--  rejoué par --deckel) montent ici au nouveau plafond. ${delta.length} Abläufe hors paie (plafond du gel → plafond du code) :
${deltaListe}
--  Clé AUS au passage, ou 202000 absente : AUCUNE donnée écrite (rejouer après avoir posé la clé).
--  Clé AN : ① sauvegarde (premier passage seulement) des lignes zwilling_ablauf_deckel et zwilling_ablauf_stufe de ces Abläufe
--  dans public.zwilling_auto_max_nachzug_vorher ; ② zwilling_ablauf_deckel = le nouveau plafond (le trigger de 202000 rabat
--  désormais à celui-ci) ; ③ niveau réglé = plafond (ligne « eigen », plafond ≥ 2 ; une ligne au-dessus est rabattue).
--  PAIE : AUCUNE ligne touchée (drapeau paie du code ET de zwilling_ablauf_kette) ; aucun calcul de paie touché.
--  Inverse exact : ${INV3} (à jouer AVANT les inverses de 202100 et 202000).
-- ============================================================

create table if not exists public.zwilling_auto_max_nachzug_vorher (
  art          text not null check (art in ('deckel', 'stufe')),
  id           text not null,
  vorher       jsonb,
  gesichert_am timestamptz not null default now(),
  primary key (art, id)
);
comment on table public.zwilling_auto_max_nachzug_vorher is 'LOT 53 AUTO-MAX Nachzug (18.12.2026) : la ligne d''avant (null = absente), pour l''inverse exact.';
alter table public.zwilling_auto_max_nachzug_vorher enable row level security;
revoke all on table public.zwilling_auto_max_nachzug_vorher from public, anon, authenticated;

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is null then return; end if;
  insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung)
  select t, k, b, null, 0 from (values
    ('zwilling_auto_max_nachzug_vorher', 'system', 'AUTO-MAX Nachzug (18.12) : Zeilen vor dem ersten Lauf, für die genaue Umkehr.')
  ) v(t, k, b)
  on conflict (tabelle) do nothing;
end $kl$;

do $nz$
begin
  if to_regclass('public.zwilling_ablauf_deckel') is null or to_regprocedure('public.vernetzung_auto_max_an()') is null then
    raise notice 'AUTO-MAX Nachzug : 20261217202000 absente — aucune donnée écrite';
    return;
  end if;
  if not public.vernetzung_auto_max_an() then
    raise notice 'AUTO-MAX Nachzug : clé vernetzung:auto_max_1217 AUS — aucune donnée écrite';
    return;
  end if;
  insert into public.zwilling_auto_max_nachzug_vorher (art, id, vorher)
  select 'deckel', v.id, (select to_jsonb(d) from public.zwilling_ablauf_deckel d where d.ablauf_id = v.id)
    from ${deltaVals}
  on conflict (art, id) do nothing;
  insert into public.zwilling_auto_max_nachzug_vorher (art, id, vorher)
  select 'stufe', v.id, (select to_jsonb(s) from public.zwilling_ablauf_stufe s where s.ablauf_id = v.id)
    from ${deltaVals}
  on conflict (art, id) do nothing;
  insert into public.zwilling_ablauf_deckel (ablauf_id, deckel, domaene)
  select v.id, v.deckel, v.domaene
    from ${deltaVals}
  on conflict (ablauf_id) do update set deckel = excluded.deckel, domaene = excluded.domaene;
  update public.zwilling_ablauf_stufe s set stufe = d.deckel
    from public.zwilling_ablauf_deckel d, public.zwilling_auto_max_nachzug_vorher n
   where d.ablauf_id = s.ablauf_id and n.art = 'stufe' and n.id = s.ablauf_id and s.stufe > d.deckel;
  insert into public.zwilling_ablauf_stufe (ablauf_id, stufe, quelle, gesetzt_von, gesetzt_am, grund)
  select d.ablauf_id, d.deckel, 'eigen', null, now(), ${sq(GRUND)}
    from public.zwilling_ablauf_deckel d join public.zwilling_auto_max_nachzug_vorher n on n.art = 'stufe' and n.id = d.ablauf_id
   where d.deckel >= 2
  on conflict (ablauf_id) do update set stufe = excluded.stufe, quelle = 'eigen', gesetzt_von = null, gesetzt_am = excluded.gesetzt_am, grund = excluded.grund
    where public.zwilling_ablauf_stufe.stufe is distinct from excluded.stufe or public.zwilling_ablauf_stufe.quelle <> 'eigen';
end $nz$;
`;

const inv3 = `-- ============================================================
--  INVERSE de 20261217202200_auto_max_nachzug (LOT 53). FICHIER GÉNÉRÉ par scripts/vernetzung/auto-max-bauen.mjs.
--  Remet EXACTEMENT, pour les Abläufe du delta, les lignes zwilling_ablauf_deckel (plafond du gel) PUIS zwilling_ablauf_stufe
--  d'avant le premier passage (absente → retirée ; présente → réécrite telle quelle), puis retire la table de sauvegarde.
--  À jouer AVANT les inverses de 202100 et de 202000.
-- ============================================================
do $$
begin
  if to_regclass('public.zwilling_auto_max_nachzug_vorher') is null then return; end if;
  if to_regclass('public.zwilling_ablauf_deckel') is not null then
    delete from public.zwilling_ablauf_deckel d using public.zwilling_auto_max_nachzug_vorher v
     where v.art = 'deckel' and v.id = d.ablauf_id and v.vorher is null;
    insert into public.zwilling_ablauf_deckel (ablauf_id, deckel, domaene)
    select r.ablauf_id, r.deckel, r.domaene
      from public.zwilling_auto_max_nachzug_vorher v, jsonb_populate_record(null::public.zwilling_ablauf_deckel, v.vorher) r
     where v.art = 'deckel' and v.vorher is not null
    on conflict (ablauf_id) do update set deckel = excluded.deckel, domaene = excluded.domaene;
  end if;
  delete from public.zwilling_ablauf_stufe s using public.zwilling_auto_max_nachzug_vorher v
   where v.art = 'stufe' and v.id = s.ablauf_id and v.vorher is null;
  insert into public.zwilling_ablauf_stufe (ablauf_id, stufe, quelle, gesetzt_von, gesetzt_am, grund)
  select r.ablauf_id, r.stufe, r.quelle, r.gesetzt_von, r.gesetzt_am, r.grund
    from public.zwilling_auto_max_nachzug_vorher v, jsonb_populate_record(null::public.zwilling_ablauf_stufe, v.vorher) r
   where v.art = 'stufe' and v.vorher is not null
  on conflict (ablauf_id) do update set stufe = excluded.stufe, quelle = excluded.quelle, gesetzt_von = excluded.gesetzt_von,
    gesetzt_am = excluded.gesetzt_am, grund = excluded.grund;
end $$;
drop table if exists public.zwilling_auto_max_nachzug_vorher;
do $kl$
begin
  if to_regclass('public.tabellen_klassen') is null then return; end if;
  delete from public.tabellen_klassen where tabelle = 'zwilling_auto_max_nachzug_vorher';
end $kl$;
`;

// ---- LOT projekte-deckel · 600000 : le delta gel 202200 → code d'aujourd'hui (baisses : Projekte et Nachtrag nur von Hand) --
const delta4 = Object.entries(gel600.ablaeufe).filter(([id, a]) => !a.paie && neu.ablaeufe[id] && !neu.ablaeufe[id].paie && neu.ablaeufe[id].deckel !== a.deckel);
const hoch4 = delta4.filter(([id, a]) => a.deckel > neu.ablaeufe[id].deckel);   // (sur le gel 600000)
if (hoch4.length) { console.error("600000 ne fait que BAISSER ; plafond monté depuis 202200 (nouveau delta à décider) : " + hoch4.map(([id]) => id).join(", ")); process.exit(1); }
const neu4 = Object.entries(gel600.ablaeufe).filter(([id, a]) => !a.paie && !neu.ablaeufe[id]);
if (neu4.length) { console.error("Ablauf absent du gel 202200 (nouveau delta à décider) : " + neu4.map(([id]) => id).join(", ")); process.exit(1); }
const vals4 = `(values\n${delta4.map(([id, a]) => `    (${sq(id)}, ${a.deckel}, ${sq(a.domaene)})`).join(",\n")}\n  ) v(id, deckel, domaene) join public.zwilling_ablauf_kette k on k.ablauf_id = v.id and not k.paie`;
const liste4 = delta4.map(([id, a]) => `--    ${id} (${a.domaene}) : ${neu.ablaeufe[id].deckel} → ${a.deckel}`).join("\n");

const mig4 = `-- ============================================================
--  LOT projekte-deckel (18.12.2026, B, ordre COORD) — DÉFENSE EN PROFONDEUR : « tout automatique SAUF la paie et les projets ».
--  FICHIER GÉNÉRÉ par scripts/vernetzung/auto-max-bauen.mjs (--check). À appliquer APRÈS 20261217202000 et 202200 (posées).
--  Le code client plafonne déjà chaque pas pj.* à 2 (brouillon, jamais de départ sans Ja) et ln.nachtragAbrechnen à 2
--  (src/lib/vernetzung/wirkung/projekte.js, ln.js). Ici, le SERVEUR suit : pour ${delta4.length} Abläufe hors paie (gel ${GEL2} → code) :
${liste4}
--  ① sauvegarde (premier passage seulement) des lignes zwilling_ablauf_deckel et zwilling_ablauf_stufe de ces Abläufe dans
--     public.zwilling_projekte_deckel_vorher ; ② zwilling_ablauf_deckel = le nouveau plafond (le trigger de 202000 rabat à
--     celui-ci quand la clé vernetzung:auto_max_1217 est AN) ; ③ un niveau stocké au-dessus est RABATTU au plafond, quelle que
--     soit la clé (baisser ne fait jamais partir un pas). Aucune ligne créée : un Ablauf sans niveau propre garde « Standard ».
--  Sans 202000 (table zwilling_ablauf_deckel absente) : AUCUNE donnée écrite.
--  PAIE : AUCUNE ligne touchée (drapeau paie du code ET de zwilling_ablauf_kette) ; aucun calcul de paie touché, aucune clé lue.
--  Inverse exact : ${INV4} (remet les lignes sauvegardées telles quelles ; à jouer AVANT l'inverse de 202200).
-- ============================================================

create table if not exists public.zwilling_projekte_deckel_vorher (
  art          text not null check (art in ('deckel', 'stufe')),
  id           text not null,
  vorher       jsonb,
  gesichert_am timestamptz not null default now(),
  primary key (art, id)
);
comment on table public.zwilling_projekte_deckel_vorher is 'LOT projekte-deckel (18.12.2026) : la ligne d''avant (null = absente), pour l''inverse exact.';
alter table public.zwilling_projekte_deckel_vorher enable row level security;
revoke all on table public.zwilling_projekte_deckel_vorher from public, anon, authenticated;

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is null then return; end if;
  insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung)
  select t, k, b, null, 0 from (values
    ('zwilling_projekte_deckel_vorher', 'system', 'Projekte-Deckel (18.12) : Zeilen vor dem ersten Lauf, für die genaue Umkehr.')
  ) v(t, k, b)
  on conflict (tabelle) do nothing;
end $kl$;

do $pd$
begin
  if to_regclass('public.zwilling_ablauf_deckel') is null then
    raise notice 'Projekte-Deckel : 20261217202000 absente — aucune donnée écrite';
    return;
  end if;
  insert into public.zwilling_projekte_deckel_vorher (art, id, vorher)
  select 'deckel', v.id, (select to_jsonb(d) from public.zwilling_ablauf_deckel d where d.ablauf_id = v.id)
    from ${vals4}
  on conflict (art, id) do nothing;
  insert into public.zwilling_projekte_deckel_vorher (art, id, vorher)
  select 'stufe', v.id, (select to_jsonb(s) from public.zwilling_ablauf_stufe s where s.ablauf_id = v.id)
    from ${vals4}
  on conflict (art, id) do nothing;
  insert into public.zwilling_ablauf_deckel (ablauf_id, deckel, domaene)
  select v.id, v.deckel, v.domaene
    from ${vals4}
  on conflict (ablauf_id) do update set deckel = excluded.deckel, domaene = excluded.domaene;
  update public.zwilling_ablauf_stufe s set stufe = d.deckel
    from public.zwilling_ablauf_deckel d, public.zwilling_projekte_deckel_vorher n
   where d.ablauf_id = s.ablauf_id and n.art = 'stufe' and n.id = s.ablauf_id and s.stufe > d.deckel;
end $pd$;
`;

const inv4 = `-- ============================================================
--  INVERSE de 20261218600000_projekte_deckel (LOT projekte-deckel). FICHIER GÉNÉRÉ par scripts/vernetzung/auto-max-bauen.mjs.
--  Remet EXACTEMENT, pour les Abläufe du delta, les lignes zwilling_ablauf_deckel PUIS zwilling_ablauf_stufe d'avant le premier
--  passage (lues dans la sauvegarde, jamais recalculées ; absente → retirée ; présente → réécrite telle quelle). Le trigger de
--  202000 lit le plafond remis d'abord, donc un niveau d'avant revient intact. Puis retire la table de sauvegarde.
--  À jouer AVANT l'inverse de 202200.
-- ============================================================
do $$
begin
  if to_regclass('public.zwilling_projekte_deckel_vorher') is null then return; end if;
  if to_regclass('public.zwilling_ablauf_deckel') is not null then
    delete from public.zwilling_ablauf_deckel d using public.zwilling_projekte_deckel_vorher v
     where v.art = 'deckel' and v.id = d.ablauf_id and v.vorher is null;
    insert into public.zwilling_ablauf_deckel (ablauf_id, deckel, domaene)
    select r.ablauf_id, r.deckel, r.domaene
      from public.zwilling_projekte_deckel_vorher v, jsonb_populate_record(null::public.zwilling_ablauf_deckel, v.vorher) r
     where v.art = 'deckel' and v.vorher is not null
    on conflict (ablauf_id) do update set deckel = excluded.deckel, domaene = excluded.domaene;
  end if;
  delete from public.zwilling_ablauf_stufe s using public.zwilling_projekte_deckel_vorher v
   where v.art = 'stufe' and v.id = s.ablauf_id and v.vorher is null;
  insert into public.zwilling_ablauf_stufe (ablauf_id, stufe, quelle, gesetzt_von, gesetzt_am, grund)
  select r.ablauf_id, r.stufe, r.quelle, r.gesetzt_von, r.gesetzt_am, r.grund
    from public.zwilling_projekte_deckel_vorher v, jsonb_populate_record(null::public.zwilling_ablauf_stufe, v.vorher) r
   where v.art = 'stufe' and v.vorher is not null
  on conflict (ablauf_id) do update set stufe = excluded.stufe, quelle = excluded.quelle, gesetzt_von = excluded.gesetzt_von,
    gesetzt_am = excluded.gesetzt_am, grund = excluded.grund;
end $$;
drop table if exists public.zwilling_projekte_deckel_vorher;
do $kl$
begin
  if to_regclass('public.tabellen_klassen') is null then return; end if;
  delete from public.tabellen_klassen where tabelle = 'zwilling_projekte_deckel_vorher';
end $kl$;
`;

// ---- C2-ROUGES-SUITE p14 · 124100 : les Abläufe NOUVEAUX du code (absents des gels 202200 et 600000), hors paie ----------------
const neu5 = Object.entries(gel1242.ablaeufe).filter(([id, a]) => !a.paie && !neu.ablaeufe[id] && !gel600.ablaeufe[id]);
const paie5 = Object.entries(gel1242.ablaeufe).filter(([id, a]) => a.paie && !neu.ablaeufe[id] && !gel600.ablaeufe[id]);
const vals5 = `(values\n${neu5.map(([id, a]) => `    (${sq(id)}, ${a.deckel}, ${sq(a.domaene)})`).join(",\n")}\n  ) v(id, deckel, domaene) join public.zwilling_ablauf_kette k on k.ablauf_id = v.id and not k.paie`;
const liste5 = neu5.map(([id, a]) => `--    ${id} (${a.domaene}) : (neu) → ${a.deckel}`).join("\n");
const mig5 = neu5.length ? `-- ============================================================
--  C2-ROUGES-SUITE p14-sql (22.12.2026, accord COORD2) — AUTO-MAX des Abläufe NOUVEAUX de D1 réassemblé, sous la clé
--  read_from['vernetzung:auto_max_1217'] (comme 202200). FICHIER GÉNÉRÉ par scripts/vernetzung/auto-max-bauen.mjs (--check).
--  À appliquer APRÈS 20261222124000_vernetzung_d1_nachtrag_1222 (leurs lignes zwilling_ablauf_kette) et 20261217202000.
--  ${neu5.length} Abläufe hors paie, absents des gels 202200 et 600000 (plafond du code) :
${liste5}${paie5.length ? `\n--  Paie, intouchés : ${paie5.map(([id]) => id).join(", ")}` : ""}
--  Clé AUS au passage, ou 202000 absente : AUCUNE donnée écrite. Clé AN : ① sauvegarde (premier passage seulement) des lignes
--  zwilling_ablauf_deckel et zwilling_ablauf_stufe de ces Abläufe dans public.zwilling_auto_max_d1_vorher ; ② zwilling_ablauf_deckel
--  = le plafond du code ; ③ niveau réglé = plafond seulement si le plafond est ≥ 2 (ligne « eigen ») — un plafond 1 ne pose aucun niveau.
--  Rejouable : sauvegarde « do nothing », écritures en upsert. Aucune fonction, aucune paie.
--  Inverse exact : ${INV5} (à jouer AVANT l'inverse de 20261222124000).
-- ============================================================

create table if not exists public.zwilling_auto_max_d1_vorher (
  art          text not null check (art in ('deckel', 'stufe')),
  id           text not null,
  vorher       jsonb,
  gesichert_am timestamptz not null default now(),
  primary key (art, id)
);
comment on table public.zwilling_auto_max_d1_vorher is 'C2-ROUGES p14 (22.12.2026) : AUTO-MAX der neuen D1-Abläufe — die Zeile davor (null = keine), für die genaue Umkehr.';
alter table public.zwilling_auto_max_d1_vorher enable row level security;
revoke all on table public.zwilling_auto_max_d1_vorher from public, anon, authenticated;

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is null then return; end if;
  insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung)
  select t, k, b, null, 0 from (values
    ('zwilling_auto_max_d1_vorher', 'system', 'AUTO-MAX neue D1-Abläufe (22.12) : Zeilen vor dem ersten Lauf, für die genaue Umkehr.')
  ) v(t, k, b)
  on conflict (tabelle) do nothing;
end $kl$;

do $d1$
begin
  if to_regclass('public.zwilling_ablauf_deckel') is null or to_regprocedure('public.vernetzung_auto_max_an()') is null then
    raise notice 'AUTO-MAX D1 : 20261217202000 absente — aucune donnée écrite';
    return;
  end if;
  if not public.vernetzung_auto_max_an() then
    raise notice 'AUTO-MAX D1 : clé vernetzung:auto_max_1217 AUS — aucune donnée écrite';
    return;
  end if;
  insert into public.zwilling_auto_max_d1_vorher (art, id, vorher)
  select 'deckel', v.id, (select to_jsonb(d) from public.zwilling_ablauf_deckel d where d.ablauf_id = v.id)
    from ${vals5}
  on conflict (art, id) do nothing;
  insert into public.zwilling_auto_max_d1_vorher (art, id, vorher)
  select 'stufe', v.id, (select to_jsonb(s) from public.zwilling_ablauf_stufe s where s.ablauf_id = v.id)
    from ${vals5}
  on conflict (art, id) do nothing;
  insert into public.zwilling_ablauf_deckel (ablauf_id, deckel, domaene)
  select v.id, v.deckel, v.domaene
    from ${vals5}
  on conflict (ablauf_id) do update set deckel = excluded.deckel, domaene = excluded.domaene;
  update public.zwilling_ablauf_stufe s set stufe = d.deckel
    from public.zwilling_ablauf_deckel d, public.zwilling_auto_max_d1_vorher n
   where d.ablauf_id = s.ablauf_id and n.art = 'stufe' and n.id = s.ablauf_id and s.stufe > d.deckel;
  insert into public.zwilling_ablauf_stufe (ablauf_id, stufe, quelle, gesetzt_von, gesetzt_am, grund)
  select d.ablauf_id, d.deckel, 'eigen', null, now(), ${sq(GRUND)}
    from public.zwilling_ablauf_deckel d join public.zwilling_auto_max_d1_vorher n on n.art = 'stufe' and n.id = d.ablauf_id
   where d.deckel >= 2
  on conflict (ablauf_id) do update set stufe = excluded.stufe, quelle = 'eigen', gesetzt_von = null, gesetzt_am = excluded.gesetzt_am, grund = excluded.grund
    where public.zwilling_ablauf_stufe.stufe is distinct from excluded.stufe or public.zwilling_ablauf_stufe.quelle <> 'eigen';
end $d1$;
` : null;
const inv5 = neu5.length ? `-- ============================================================
--  INVERSE de 20261222124100_auto_max_d1_nachtrag_1222 (C2-ROUGES-SUITE p14-sql). FICHIER GÉNÉRÉ par scripts/vernetzung/auto-max-bauen.mjs.
--  Remet EXACTEMENT, pour ces Abläufe, les lignes zwilling_ablauf_deckel PUIS zwilling_ablauf_stufe d'avant le premier passage
--  (absente → retirée ; présente → réécrite telle quelle), puis retire la table de sauvegarde. À jouer AVANT l'inverse de 20261222124000.
-- ============================================================
do $$
begin
  if to_regclass('public.zwilling_auto_max_d1_vorher') is null then return; end if;
  if to_regclass('public.zwilling_ablauf_deckel') is not null then
    delete from public.zwilling_ablauf_deckel d using public.zwilling_auto_max_d1_vorher v
     where v.art = 'deckel' and v.id = d.ablauf_id and v.vorher is null;
    insert into public.zwilling_ablauf_deckel (ablauf_id, deckel, domaene)
    select r.ablauf_id, r.deckel, r.domaene
      from public.zwilling_auto_max_d1_vorher v, jsonb_populate_record(null::public.zwilling_ablauf_deckel, v.vorher) r
     where v.art = 'deckel' and v.vorher is not null
    on conflict (ablauf_id) do update set deckel = excluded.deckel, domaene = excluded.domaene;
  end if;
  delete from public.zwilling_ablauf_stufe s using public.zwilling_auto_max_d1_vorher v
   where v.art = 'stufe' and v.id = s.ablauf_id and v.vorher is null;
  insert into public.zwilling_ablauf_stufe (ablauf_id, stufe, quelle, gesetzt_von, gesetzt_am, grund)
  select r.ablauf_id, r.stufe, r.quelle, r.gesetzt_von, r.gesetzt_am, r.grund
    from public.zwilling_auto_max_d1_vorher v, jsonb_populate_record(null::public.zwilling_ablauf_stufe, v.vorher) r
   where v.art = 'stufe' and v.vorher is not null
  on conflict (ablauf_id) do update set stufe = excluded.stufe, quelle = excluded.quelle, gesetzt_von = excluded.gesetzt_von,
    gesetzt_am = excluded.gesetzt_am, grund = excluded.grund;
end $$;
drop table if exists public.zwilling_auto_max_d1_vorher;
do $kl$
begin
  if to_regclass('public.tabellen_klassen') is null then return; end if;
  delete from public.tabellen_klassen where tabelle = 'zwilling_auto_max_d1_vorher';
end $kl$;
` : null;
// ---- C2-ROUGES-SUITE p14 · 124200 (accord COORD2 22.12 : la base suit P6) : les Abläufe du gel 600000 dont le code a changé le plafond, hors paie --
const neu6 = Object.entries(gel1242.ablaeufe).filter(([id, a]) => !a.paie && gel600.ablaeufe[id] && !gel600.ablaeufe[id].paie && gel600.ablaeufe[id].deckel !== a.deckel);
const paie6 = Object.entries(gel1242.ablaeufe).filter(([id, a]) => gel600.ablaeufe[id] && a.paie !== gel600.ablaeufe[id].paie);
if (paie6.length) { console.error("Ablauf passé en paie (ou sorti) depuis 600000 (décision à la coordination) : " + paie6.map(([id]) => id).join(", ")); process.exit(1); }
const vals6 = `(values\n${neu6.map(([id, a]) => `    (${sq(id)}, ${a.deckel}, ${sq(a.domaene)})`).join(",\n")}\n  ) v(id, deckel, domaene) join public.zwilling_ablauf_kette k on k.ablauf_id = v.id and not k.paie`;
const liste6 = neu6.map(([id, a]) => `--    ${id} (${a.domaene}) : ${gel600.ablaeufe[id].deckel} → ${a.deckel}`).join("\n");
const mig6 = neu6.length ? `-- ============================================================
--  C2-ROUGES-SUITE p14-sql (22.12.2026, accord COORD2) — AUTO-MAX : la base suit P6 (h77 9aa9461332, « plafonds retirés », ordre du Chef), sous la clé
--  read_from['vernetzung:auto_max_1217'] (comme 202200). FICHIER GÉNÉRÉ par scripts/vernetzung/auto-max-bauen.mjs (--check).
--  À appliquer APRÈS 20261222124100 (ordre de pose : 124000, 124100, 124200) et 20261218600000 (posée).
--  ${neu6.length} Abläufe hors paie dont le plafond du code a changé depuis le gel 600000 (gel → code) :
${liste6}
--  Clé AUS au passage, ou 202000 absente : AUCUNE donnée écrite. Clé AN : ① sauvegarde (premier passage seulement) des lignes
--  zwilling_ablauf_deckel et zwilling_ablauf_stufe de ces Abläufe dans public.zwilling_auto_max_p6_vorher ; ② zwilling_ablauf_deckel
--  = le plafond du code ; ③ niveau réglé = plafond seulement si le plafond est ≥ 2 (ligne « eigen ») — un plafond 1 ne pose aucun niveau.
--  Rejouable : sauvegarde « do nothing », écritures en upsert. Aucune fonction, aucune paie.
--  Inverse exact : ${INV6} (à jouer AVANT l'inverse de 20261222124100).
-- ============================================================

create table if not exists public.zwilling_auto_max_p6_vorher (
  art          text not null check (art in ('deckel', 'stufe')),
  id           text not null,
  vorher       jsonb,
  gesichert_am timestamptz not null default now(),
  primary key (art, id)
);
comment on table public.zwilling_auto_max_p6_vorher is 'C2-ROUGES p14 (22.12.2026) : AUTO-MAX P6 (Grenzen des Codes) — die Zeile davor (null = keine), für die genaue Umkehr.';
alter table public.zwilling_auto_max_p6_vorher enable row level security;
revoke all on table public.zwilling_auto_max_p6_vorher from public, anon, authenticated;

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is null then return; end if;
  insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung)
  select t, k, b, null, 0 from (values
    ('zwilling_auto_max_p6_vorher', 'system', 'AUTO-MAX P6 (22.12) : Zeilen vor dem ersten Lauf, für die genaue Umkehr.')
  ) v(t, k, b)
  on conflict (tabelle) do nothing;
end $kl$;

do $p6$
begin
  if to_regclass('public.zwilling_ablauf_deckel') is null or to_regprocedure('public.vernetzung_auto_max_an()') is null then
    raise notice 'AUTO-MAX P6 : 20261217202000 absente — aucune donnée écrite';
    return;
  end if;
  if not public.vernetzung_auto_max_an() then
    raise notice 'AUTO-MAX P6 : clé vernetzung:auto_max_1217 AUS — aucune donnée écrite';
    return;
  end if;
  insert into public.zwilling_auto_max_p6_vorher (art, id, vorher)
  select 'deckel', v.id, (select to_jsonb(d) from public.zwilling_ablauf_deckel d where d.ablauf_id = v.id)
    from ${vals6}
  on conflict (art, id) do nothing;
  insert into public.zwilling_auto_max_p6_vorher (art, id, vorher)
  select 'stufe', v.id, (select to_jsonb(s) from public.zwilling_ablauf_stufe s where s.ablauf_id = v.id)
    from ${vals6}
  on conflict (art, id) do nothing;
  insert into public.zwilling_ablauf_deckel (ablauf_id, deckel, domaene)
  select v.id, v.deckel, v.domaene
    from ${vals6}
  on conflict (ablauf_id) do update set deckel = excluded.deckel, domaene = excluded.domaene;
  update public.zwilling_ablauf_stufe s set stufe = d.deckel
    from public.zwilling_ablauf_deckel d, public.zwilling_auto_max_p6_vorher n
   where d.ablauf_id = s.ablauf_id and n.art = 'stufe' and n.id = s.ablauf_id and s.stufe > d.deckel;
  insert into public.zwilling_ablauf_stufe (ablauf_id, stufe, quelle, gesetzt_von, gesetzt_am, grund)
  select d.ablauf_id, d.deckel, 'eigen', null, now(), ${sq(GRUND)}
    from public.zwilling_ablauf_deckel d join public.zwilling_auto_max_p6_vorher n on n.art = 'stufe' and n.id = d.ablauf_id
   where d.deckel >= 2
  on conflict (ablauf_id) do update set stufe = excluded.stufe, quelle = 'eigen', gesetzt_von = null, gesetzt_am = excluded.gesetzt_am, grund = excluded.grund
    where public.zwilling_ablauf_stufe.stufe is distinct from excluded.stufe or public.zwilling_ablauf_stufe.quelle <> 'eigen';
end $p6$;
` : null;
const inv6 = neu6.length ? `-- ============================================================
--  INVERSE de 20261222124200_auto_max_p6_nachzug_1222 (C2-ROUGES-SUITE p14-sql). FICHIER GÉNÉRÉ par scripts/vernetzung/auto-max-bauen.mjs.
--  Remet EXACTEMENT, pour ces Abläufe, les lignes zwilling_ablauf_deckel PUIS zwilling_ablauf_stufe d'avant le premier passage
--  (absente → retirée ; présente → réécrite telle quelle), puis retire la table de sauvegarde. À jouer AVANT l'inverse de 20261222124100.
-- ============================================================
do $$
begin
  if to_regclass('public.zwilling_auto_max_p6_vorher') is null then return; end if;
  if to_regclass('public.zwilling_ablauf_deckel') is not null then
    delete from public.zwilling_ablauf_deckel d using public.zwilling_auto_max_p6_vorher v
     where v.art = 'deckel' and v.id = d.ablauf_id and v.vorher is null;
    insert into public.zwilling_ablauf_deckel (ablauf_id, deckel, domaene)
    select r.ablauf_id, r.deckel, r.domaene
      from public.zwilling_auto_max_p6_vorher v, jsonb_populate_record(null::public.zwilling_ablauf_deckel, v.vorher) r
     where v.art = 'deckel' and v.vorher is not null
    on conflict (ablauf_id) do update set deckel = excluded.deckel, domaene = excluded.domaene;
  end if;
  delete from public.zwilling_ablauf_stufe s using public.zwilling_auto_max_p6_vorher v
   where v.art = 'stufe' and v.id = s.ablauf_id and v.vorher is null;
  insert into public.zwilling_ablauf_stufe (ablauf_id, stufe, quelle, gesetzt_von, gesetzt_am, grund)
  select r.ablauf_id, r.stufe, r.quelle, r.gesetzt_von, r.gesetzt_am, r.grund
    from public.zwilling_auto_max_p6_vorher v, jsonb_populate_record(null::public.zwilling_ablauf_stufe, v.vorher) r
   where v.art = 'stufe' and v.vorher is not null
  on conflict (ablauf_id) do update set stufe = excluded.stufe, quelle = excluded.quelle, gesetzt_von = excluded.gesetzt_von,
    gesetzt_am = excluded.gesetzt_am, grund = excluded.grund;
end $$;
drop table if exists public.zwilling_auto_max_p6_vorher;
do $kl$
begin
  if to_regclass('public.tabellen_klassen') is null then return; end if;
  delete from public.tabellen_klassen where tabelle = 'zwilling_auto_max_p6_vorher';
end $kl$;
` : null;
const nachGel = Object.entries(heute.ablaeufe).filter(([id, a]) => gel600.ablaeufe[id] && (gel600.ablaeufe[id].deckel !== a.deckel || gel600.ablaeufe[id].paie !== a.paie));
if (nachGel.length && !CHECK) console.log(`info : ${nachGel.length} Abläufe ont changé de plafond dans le code depuis le gel 600000 (delta 124200, accord COORD2) : ${nachGel.map(([id, a]) => `${id} ${gel600.ablaeufe[id].deckel}→${a.deckel}`).join(", ")}`);

let drift = false;
for (const [f, t] of [[MIG, mig], [INV, inv], [MIG2, mig2], [INV2, inv2], [MIG3, mig3], [INV3, inv3], [MIG4, mig4], [INV4, inv4], ...(mig5 ? [[MIG5, mig5], [INV5, inv5]] : []), ...(mig6 ? [[MIG6, mig6], [INV6, inv6]] : [])]) {
  const p = path.join(RACINE, f);
  if (CHECK) { if (!fs.existsSync(p) || fs.readFileSync(p, "utf8") !== t) { console.error("dérive : " + f); drift = true; } }
  else fs.writeFileSync(p, t);
}
if (!CHECK) console.log(`écrit : ${MIG}, ${INV} (gel) — ${ohnePaie.length} plafonds, ${ziel.length} niveaux posés, ${paie.length} Abläufe de paie intouchés ; ${MIG3} — ${delta.length} Abläufe au nouveau plafond ; ${MIG4} — ${delta4.length} Abläufe rabattus (projets / Nachtrag)`);
process.exit(drift ? 1 : 0);
