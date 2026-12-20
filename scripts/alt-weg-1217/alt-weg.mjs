#!/usr/bin/env node
// =============================================================================
// C8 K8 (REPRISE, 17.12.2026) — Chefin : « les anciens Abläufe périmés, qui n'étaient pas fonctionnels, doivent être
// complètement effacés ». Les « Modelle » v1 (48 du 28.11 + 5 du 04.12 : src/lib/zwilling/katalogModelle*.gen.json) ne sont
// PLUS au catalogue (jumeau_katalog_1216, porte katalog-sql.mjs zeilen()) : aucun n'y est, ni par id, ni par id moteur.
// Écrit, depuis ces sources seules :
//   · src/lib/altWeg1217.gen.json — la liste lue par le client (clé hotfix:alt_weg_1217) ;
//   · supabase/migrations/20261217201900_alt_ablaeufe_weg.sql et son inverse (supabase/rollback/…_inverse.sql).
// Paie : monatsabschluss_lohn est MASQUÉ (client) mais jamais effacé (données gardées, aucun calcul touché).
// Usage : node scripts/alt-weg-1217/alt-weg.mjs [--check]
// =============================================================================
import fs from "node:fs";
import path from "node:path";
import { zeilen } from "../adapt-jumeau-1216/katalog-sql.mjs";
import { motorId } from "../../src/lib/zwilling/motorId1217.js";

const W = process.cwd();
const lies = (p) => JSON.parse(fs.readFileSync(path.join(W, p), "utf8"));
export const SCHALTER = "hotfix:alt_weg_1217";
export const PAIE_MASKIERT = Object.freeze(["monatsabschluss_lohn"]);
// K8b (17.12, décision de la coordination) : chaque sorte de demande de la MA-App (src/modules/zwillingMa/kette.js ABLAUF_ZU,
// ancien Modell v1) → l'Ablauf ACTUEL du bureau qui la reprend (catalogue tiré du code). null : aucun Ablauf au catalogue.
// vorschuss et tankbeleg touchent la paie : ré-étiquetage seulement (le nom et les pas lus), aucun calcul.
export const MA_ZU = Object.freeze({
  urlaub: "d1_app_antrag_entscheidung", krank: "d1_app_krankmeldung", vorschuss: "d4_antraege_vorschuss",
  tausch: "d4_antraege_tausch_entscheiden", gespraech: "d1_abwesenheit_gespraech_termin",
  tankbeleg: "kraftstoff_ablauf_leitstand_belegverfolgung", panne: "fuhrpark_ablauf_schaden", bussgeld: null,
  verlust: "material_ablauf_verlust", unterkunft: "unterkunft_ablauf_belegung", ln: "d2_ln_pruefung", schicht: "d1_bestaetigung_erinnern",
});

export const TABELLEN = Object.freeze(["netz_motor_aktionen", "netz_motor_vorgaenge", "tagesbericht_netz_vorschlaege"]);

export function altIds() {
  const kat = new Set(zeilen().map((r) => r.ablauf_id));
  const namen = new Map();
  for (const q of ["src/lib/zwilling/katalogModelle.gen.json", "src/lib/zwilling/katalogModelle-1204.gen.json"]) {
    for (const m of lies(q).modelle) if (!namen.has(m.id)) namen.set(m.id, m.name || null);
  }
  const ids = [...namen.keys()].sort();
  const imKatalog = ids.filter((id) => kat.has(id) || kat.has(motorId(id)));
  return { ids: ids.filter((id) => !imKatalog.includes(id)), imKatalog };
}

const lit = (s) => `'${String(s).replace(/'/g, "''")}'`;

export function maZu() {
  const gen = lies("src/modules/planspiel1215/lesen/ablaeufeV2_1216.gen.json");
  const nach = new Map(gen.ablaeufe.map((a) => [a.id, a]));
  return Object.fromEntries(Object.entries(MA_ZU).map(([sorte, id]) => {
    if (id == null) return [sorte, null];
    const a = nach.get(id);
    if (!a) throw new Error(`alt-weg : ${sorte} → ${id} absent du catalogue`);
    return [sorte, { id: a.id, name: a.name, schritte: (a.schritte || []).map((x) => ({ nr: x.nr, titel: x.titel, profil: x.profil || null })) }];
  }));
}

export function dateien() {
  const { ids, imKatalog } = altIds();
  const weg = ids.filter((x) => !PAIE_MASKIERT.includes(x));
  const json = JSON.stringify({
    _quelle: "node scripts/alt-weg-1217/alt-weg.mjs — ne pas modifier à la main",
    schalter: SCHALTER, alt: ids, paie_maskiert: PAIE_MASKIERT.filter((x) => ids.includes(x)), im_katalog: imKatalog, ma_zu: maZu(),
  }, null, 1) + "\n";
  const arr = `array[${weg.map(lit).join(", ")}]::text[]`;
  const mig = `-- =============================================================================
-- 20261217201900 · C8 K8 (REPRISE, 17.12.2026) — GÉNÉRÉ par node scripts/alt-weg-1217/alt-weg.mjs (ne pas modifier à la main).
-- Chefin (relayée par la coordination) : « les anciens Abläufe périmés, qui n'étaient pas fonctionnels, doivent être complètement
-- effacés ». Les ${ids.length} « Modelle » v1 (katalogModelle*.gen.json) ne sont plus au catalogue jumeau_katalog_1216 ; leurs traces
-- du moteur v1 restent dans ${TABELLEN.join(", ")}.
-- CLÉ hotfix:alt_weg_1217 (read_from, AUS par défaut). Ordre : allumer la clé, PUIS jouer cette migration ; clé AUS au moment
-- où elle tourne → elle pose seulement la sauvegarde et la porte (qui ne filtre rien tant que la clé est AUS), n'efface rien.
--  ① public.alt_ablaeufe_weg_sicherung(tabelle, id, zeile jsonb, gesichert_am) — la SAUVEGARDE ligne à ligne (to_jsonb) ;
--  ② clé AN : pour chacune des 3 tables, les lignes dont ablauf_id est un de ces ${weg.length} ids ET absent du catalogue sont
--     copiées dans ① puis effacées (rejouable : une ligne déjà sauvée n'est pas recopiée) ;
--  ③ la porte alt_ablauf_weg_tor() (BEFORE INSERT sur les 3 tables) : clé AN, une ligne neuve sur un de ces ids, absent du
--     catalogue, n'est pas écrite (le moteur v1 ne les recrée pas).
-- Paie : monatsabschluss_lohn n'est PAS dans la liste (masqué côté client seulement ; rien d'effacé, aucun calcul touché).
-- Monde partiel (pas de catalogue) : rien n'est effacé, la porte laisse tout passer.
-- Inverse : supabase/rollback/20261217201900_alt_ablaeufe_weg_inverse.sql (remet chaque ligne sauvée, retire la porte).
-- =============================================================================

create table if not exists public.alt_ablaeufe_weg_sicherung (
  tabelle      text not null check (tabelle in (${TABELLEN.map(lit).join(", ")})),
  id           uuid not null,
  zeile        jsonb not null,
  gesichert_am timestamptz not null default now(),
  primary key (tabelle, id)
);
alter table public.alt_ablaeufe_weg_sicherung enable row level security;
revoke all on public.alt_ablaeufe_weg_sicherung from public, anon, authenticated;
do $altwegklasse$
begin
  if to_regclass('public.tabellen_klassen') is null then return; end if;
  insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung)
  values ('alt_ablaeufe_weg_sicherung', 'system', 'C8 K8 (17.12) : Sicherung der gelöschten Spuren alter Abläufe (jsonb), für die Rücknahme; nie gelöscht.', null, 0)
  on conflict do nothing;
end
$altwegklasse$;

create or replace function public.alt_ablauf_weg_an()
returns boolean language sql stable security definer set search_path to 'public', 'pg_temp' as $$
  select coalesce((select value ->> ${lit(SCHALTER)} from public.app_config where key = 'read_from'), '') = 'an';
$$;

-- vrai : un ancien Modell v1 (liste générée), absent du catalogue posé ; faux sans catalogue (monde partiel)
create or replace function public.alt_ablauf_weg(p_ablauf text)
returns boolean language sql stable security definer set search_path to 'public', 'pg_temp' as $$
  select to_regclass('public.jumeau_katalog_1216') is not null
     and p_ablauf = any (${arr})
     and not exists (select 1 from public.jumeau_katalog_1216 k where k.ablauf_id = p_ablauf);
$$;
revoke all on function public.alt_ablauf_weg_an(), public.alt_ablauf_weg(text) from public, anon, authenticated;

create or replace function public.alt_ablauf_weg_tor()
returns trigger language plpgsql security definer set search_path to 'public', 'pg_temp' as $$
begin
  if public.alt_ablauf_weg_an() and public.alt_ablauf_weg(new.ablauf_id) then return null; end if;
  return new;
end;
$$;
do $altwegtor$
begin
${TABELLEN.map((t) => `  if to_regclass('public.${t}') is not null then
    drop trigger if exists trg_alt_ablauf_weg on public.${t};
    create trigger trg_alt_ablauf_weg before insert on public.${t} for each row execute function public.alt_ablauf_weg_tor();
  end if;`).join("\n")}
end
$altwegtor$;

do $altweg$
declare n int;
begin
  if not public.alt_ablauf_weg_an() then raise notice 'alt_ablaeufe_weg : clé hotfix:alt_weg_1217 AUS, rien effacé'; return; end if;
${TABELLEN.map((t) => `  if to_regclass('public.${t}') is not null then
    insert into public.alt_ablaeufe_weg_sicherung (tabelle, id, zeile)
      select ${lit(t)}, x.id, to_jsonb(x) from public.${t} x where public.alt_ablauf_weg(x.ablauf_id)
      on conflict (tabelle, id) do nothing;
    delete from public.${t} x where public.alt_ablauf_weg(x.ablauf_id)
      and exists (select 1 from public.alt_ablaeufe_weg_sicherung s where s.tabelle = ${lit(t)} and s.id = x.id);
    get diagnostics n = row_count; raise notice 'alt_ablaeufe_weg : % → % effacée(s)', ${lit(t)}, n;
  end if;`).join("\n")}
end
$altweg$;
`;
  const inv = `-- =============================================================================
-- INVERSE de 20261217201900_alt_ablaeufe_weg (GÉNÉRÉ par node scripts/alt-weg-1217/alt-weg.mjs).
-- Remet chaque ligne sauvée à l'identique (jsonb_populate_record ; une ligne déjà présente n'est pas touchée), retire la porte et
-- ses fonctions. La table de sauvegarde reste (la trace ; rien n'y est effacé).
-- =============================================================================
do $altwegzurueck$
begin
${TABELLEN.map((t) => `  if to_regclass('public.${t}') is not null then drop trigger if exists trg_alt_ablauf_weg on public.${t}; end if;`).join("\n")}
  if to_regclass('public.alt_ablaeufe_weg_sicherung') is null then return; end if;
${TABELLEN.map((t) => `  if to_regclass('public.${t}') is not null then
    insert into public.${t} select (jsonb_populate_record(null::public.${t}, s.zeile)).*
      from public.alt_ablaeufe_weg_sicherung s where s.tabelle = ${lit(t)} on conflict do nothing;
  end if;`).join("\n")}
end
$altwegzurueck$;
drop function if exists public.alt_ablauf_weg_tor();
drop function if exists public.alt_ablauf_weg(text);
drop function if exists public.alt_ablauf_weg_an();
`;
  return {
    "src/lib/altWeg1217.gen.json": json,
    "supabase/migrations/20261217201900_alt_ablaeufe_weg.sql": mig,
    "supabase/rollback/20261217201900_alt_ablaeufe_weg_inverse.sql": inv,
  };
}

const istHaupt = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname);
if (istHaupt) {
  const d = dateien();
  if (process.argv.includes("--check")) {
    const alt = Object.entries(d).filter(([p, t]) => !fs.existsSync(path.join(W, p)) || fs.readFileSync(path.join(W, p), "utf8") !== t).map(([p]) => p);
    if (alt.length) { console.error(`alt-weg : périmé : ${alt.join(", ")}`); process.exit(1); }
    console.log("alt-weg : à jour");
  } else {
    for (const [p, t] of Object.entries(d)) fs.writeFileSync(path.join(W, p), t);
    const { ids, imKatalog } = altIds();
    console.log(`alt-weg : ${ids.length} anciens Modelle hors catalogue, ${imKatalog.length} au catalogue`);
  }
}
