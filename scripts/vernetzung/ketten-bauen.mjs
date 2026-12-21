#!/usr/bin/env node
// ============================================================
//  VERNETZUNG V4 (17.12.2026, B5) — LES CHAÎNES. Écrit, depuis docs/ablaeufe-1217/KATALOG.json :
//   - src/lib/vernetzung/ketten.gen.js : chaîne de chaque Ablauf (composantes connexes du graphe « weiter »), ses membres
//     (titre allemand, paie) et leurs prédécesseurs ;
//   - supabase/migrations/20261217120300_vernetzung_kette.sql et son inverse (vernetzung_stufe recopiée de sa dernière
//     migration, 20261217120200, avec la ligne propre de l'Ablauf et l'héritage sous la clé).
//  Une chaîne = au moins deux Abläufe reliés ; son id = « kette:<plus petit id membre> ». Les Abläufe seuls n'en ont pas.
//  Usage : node scripts/vernetzung/ketten-bauen.mjs [--check]
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const lies = (f) => fs.readFileSync(path.join(RACINE, f), "utf8");
const GEN = "src/lib/vernetzung/ketten.gen.js";
const MIG = "supabase/migrations/20261217120300_vernetzung_kette.sql";
const INV = "supabase/rollback/20261217120300_vernetzung_kette_inverse.sql";
const STUFE_QUELLE = "supabase/migrations/20261217120200_vernetzung_schutz_regler.sql";
const sq = (v) => (v == null ? "null" : `'${String(v).replace(/'/g, "''")}'`);

export function ketten() {
  const A = JSON.parse(lies("docs/ablaeufe-1217/KATALOG.json")).ablaeufe;
  const ids = new Set(A.map((a) => a.id));
  const nachbarn = new Map(A.map((a) => [a.id, new Set()]));
  for (const a of A) for (const w of a.weiter || []) if (ids.has(w) && w !== a.id) { nachbarn.get(a.id).add(w); nachbarn.get(w).add(a.id); }
  const gesehen = new Set();
  const kette = {};
  const glieder = {};
  for (const id of [...ids].sort()) {
    if (gesehen.has(id)) continue;
    const comp = []; const st = [id]; gesehen.add(id);
    while (st.length) { const x = st.pop(); comp.push(x); for (const y of nachbarn.get(x)) if (!gesehen.has(y)) { gesehen.add(y); st.push(y); } }
    if (comp.length < 2) continue;
    comp.sort();
    const k = `kette:${comp[0]}`;
    glieder[k] = comp;
    for (const m of comp) kette[m] = k;
  }
  const info = Object.fromEntries(A.map((a) => [a.id, { titel: a.titel_de, paie: !!a.paie,
    von: (a.von || []).filter((v) => ids.has(v) && v !== a.id).sort() }]));
  return { A, kette, glieder, info };
}
function funktion(text, name) {
  const i = text.indexOf(`create or replace function public.${name}(`);
  if (i < 0) throw new Error(`${name} introuvable`);
  const j = text.indexOf("$$;", text.indexOf("$$", i) + 2);
  return text.slice(i, j + 3);
}
function ersetzen(body, paare) {
  let out = body;
  for (const [alt, neu, n] of paare) {
    const zahl = out.split(alt).length - 1;
    if (zahl !== n) throw new Error(`« ${alt.slice(0, 60)} » : ${zahl} fois, attendu ${n}`);
    out = out.split(alt).join(neu);
  }
  return out;
}

export function bauen() {
  const { A, kette, glieder, info } = ketten();
  const KETTEN = Object.fromEntries(Object.entries(glieder).map(([k, m]) => [k, m.map((id) => ({ id, titel: info[id].titel, paie: info[id].paie, von: info[id].von.filter((v) => kette[v] === k) }))]));
  const gen = `// GÉNÉRÉ par scripts/vernetzung/ketten-bauen.mjs depuis docs/ablaeufe-1217/KATALOG.json — ne pas éditer à la main.
// VERNETZUNG V4 (17.12.2026) : ${Object.keys(glieder).length} chaînes (graphe « weiter » du catalogue unique), ${Object.keys(kette).length} Abläufe membres.
// KETTEN : chaîne → membres { id, titel (allemand), paie, von (prédécesseurs dans la chaîne) } ; ABLAUF_KETTE : Ablauf → chaîne.
export const KETTEN = Object.freeze(${JSON.stringify(KETTEN, null, 1)});
export const ABLAUF_KETTE = Object.freeze(${JSON.stringify(kette, null, 1)});
`;
  const zeilen = A.map((a) => a.id).sort().map((id) => `  (${sq(id)}, ${sq(kette[id] || null)}, ${info[id].paie ? "true" : "false"})`);
  const stufeAlt = funktion(lies(STUFE_QUELLE), "vernetzung_stufe");
  const stufeNeu = ersetzen(stufeAlt, [
    [`  -- 3 · l'Ablauf (Netz-Steuerung de l'Ablauf ; sa ligne propre viendra avec V4)
  if v_stufe is null and p_ablauf is not null then`,
    `  -- 3 · l'Ablauf : sa ligne propre (V4, zwilling_ablauf_stufe, clé vernetzung:kette_1217), sinon sa Netz-Steuerung
  if v_stufe is null and p_ablauf is not null and public.vernetzung_kette_an() then
    select s.stufe into v_stufe from public.zwilling_ablauf_stufe s where s.ablauf_id = p_ablauf;
    if v_stufe is not null then v_quelle := 'ablauf'; end if;
  end if;
  if v_stufe is null and p_ablauf is not null then`, 1],
    ["  if v_stufe is null and p_ausgeloest_von is not null and p_tiefe < 10 and p_ausgeloest_von is distinct from p_ablauf then",
      "  if v_stufe is null and p_ausgeloest_von is not null and p_tiefe < 10 and p_ausgeloest_von is distinct from p_ablauf and public.vernetzung_kette_an() then", 1],
  ]);
  const mig = `-- ============================================================
--  VERNETZUNG V4 (17.12.2026, B5) — HÉRITAGE LE LONG D'UNE CHAÎNE. FICHIER GÉNÉRÉ par scripts/vernetzung/ketten-bauen.mjs (--check).
--  Clé : read_from['vernetzung:kette_1217'] = 'an' ET la maîtresse read_from['concept:vernetzung_1217'] = 'an'.
--  ① public.zwilling_ablauf_kette : les ${A.length} Abläufe du catalogue unique, leur chaîne (${Object.keys(glieder).length} chaînes, null pour un Ablauf seul) et
--     leur drapeau paie. public.zwilling_ablauf_stufe : la ligne propre d'un Ablauf (stufe 0–5, quelle 'eigen' ou 'kette').
--  ② public.vernetzung_kette_an() ; public.vernetzung_stufe redéfinie (corps de 20261217120200) : sous la clé, la ligne de
--     zwilling_ablauf_stufe passe avant la Netz-Steuerung de l'Ablauf, et l'héritage du déclencheur (p_ausgeloest_von)
--     s'applique ; clé AUS : ni ligne propre, ni héritage.
--  ③ public.zwilling_kette_stufe_setzen(p_kette, p_stufe, p_grund) : Geschäftsführung (42501), Grund 3–300 (22023), clé AUS
--     55000 ; pose la ligne « kette » de chaque membre HORS PAIE, sans toucher une ligne « eigen ». Verlauf (art 'autonomie',
--     ziel 'kette:…'). public.zwilling_ablauf_stufe_setzen(p_ablauf, p_stufe, p_grund) : la ligne « eigen » d'un Ablauf hors
--     paie (paie : 0A000, V11). public.zwilling_ablauf_stufen_lesen() : Büro.
--  Aucun DELETE. Inverse : supabase/rollback/20261217120300_vernetzung_kette_inverse.sql (les tables restent).
-- ============================================================

create table if not exists public.zwilling_ablauf_kette (
  ablauf_id text primary key,
  kette     text,
  paie      boolean not null default false
);
comment on table public.zwilling_ablauf_kette is 'VERNETZUNG V4 (17.12.2026) : chaque Ablauf du catalogue unique et sa chaîne (graphe weiter). Généré.';
alter table public.zwilling_ablauf_kette enable row level security;
revoke all on table public.zwilling_ablauf_kette from public, anon, authenticated;
insert into public.zwilling_ablauf_kette (ablauf_id, kette, paie) values
${zeilen.join(",\n")}
on conflict (ablauf_id) do update set kette = excluded.kette, paie = excluded.paie;

create table if not exists public.zwilling_ablauf_stufe (
  ablauf_id   text primary key references public.zwilling_ablauf_kette (ablauf_id),
  stufe       int not null check (stufe between 0 and 5),
  quelle      text not null check (quelle in ('eigen', 'kette')),
  gesetzt_von uuid,
  gesetzt_am  timestamptz not null default now(),
  grund       text
);
comment on table public.zwilling_ablauf_stufe is 'VERNETZUNG V4 (17.12.2026) : niveau propre (eigen) ou de chaîne (kette) d''un Ablauf. Nie löschen.';
alter table public.zwilling_ablauf_stufe enable row level security;
revoke all on table public.zwilling_ablauf_stufe from public, anon, authenticated;

create or replace function public.vernetzung_kette_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select (c.value ->> 'concept:vernetzung_1217') = 'an' from public.app_config c where c.key = 'read_from'), false)
     and coalesce((select (c.value ->> 'vernetzung:kette_1217') = 'an' from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.vernetzung_kette_an() from public, anon, authenticated;
grant execute on function public.vernetzung_kette_an() to service_role;

create or replace function public.zwilling_ablauf_stufen_lesen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid;
begin
  if not public.vernetzung_kette_an() then raise exception 'Ketten-Regler ist aus' using errcode = '55000'; end if;
  ich := public.zwilling_regler_garde();
  return jsonb_build_object(
    'stufen', coalesce((select jsonb_object_agg(s.ablauf_id, jsonb_build_object('stufe', s.stufe, 'quelle', s.quelle)) from public.zwilling_ablauf_stufe s), '{}'::jsonb),
    'darf', coalesce(public.zwilling_regler_leitung(ich) = 'chefin', false));
end;
$$;
revoke all on function public.zwilling_ablauf_stufen_lesen() from public, anon;
grant execute on function public.zwilling_ablauf_stufen_lesen() to authenticated, service_role;

create or replace function public.zwilling_kette_stufe_setzen(p_kette text, p_stufe int, p_grund text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  g text := btrim(coalesce(p_grund, ''));
  v_vorher jsonb;
  v_n int;
  v_eigen int;
  v_paie int;
begin
  if not public.vernetzung_kette_an() then raise exception 'Ketten-Regler ist aus' using errcode = '55000'; end if;
  ich := public.zwilling_regler_garde();
  if public.zwilling_regler_leitung(ich) is distinct from 'chefin' then
    raise exception 'Nur die Geschäftsführung stellt eine Kette ein' using errcode = '42501';
  end if;
  if char_length(g) < 3 or char_length(g) > 300 then raise exception 'Grund fehlt (3 bis 300 Zeichen)' using errcode = '22023'; end if;
  if p_kette is null or not exists (select 1 from public.zwilling_ablauf_kette where kette = p_kette) then
    raise exception 'Unbekannte Kette' using errcode = '22023';
  end if;
  if p_stufe is null or p_stufe < 0 or p_stufe > 5 then raise exception 'Ungültige Stufe' using errcode = '22023'; end if;
  select coalesce(jsonb_object_agg(k.ablauf_id, s.stufe), '{}'::jsonb) into v_vorher
    from public.zwilling_ablauf_kette k left join public.zwilling_ablauf_stufe s on s.ablauf_id = k.ablauf_id
   where k.kette = p_kette and not k.paie and coalesce(s.quelle, 'kette') = 'kette';
  insert into public.zwilling_ablauf_stufe (ablauf_id, stufe, quelle, gesetzt_von, gesetzt_am, grund)
  select k.ablauf_id, p_stufe, 'kette', ich, now(), g from public.zwilling_ablauf_kette k
   where k.kette = p_kette and not k.paie
  on conflict (ablauf_id) do update set stufe = excluded.stufe, gesetzt_von = excluded.gesetzt_von, gesetzt_am = excluded.gesetzt_am, grund = excluded.grund
   where public.zwilling_ablauf_stufe.quelle = 'kette';
  get diagnostics v_n = row_count;
  select count(*) into v_eigen from public.zwilling_ablauf_kette k join public.zwilling_ablauf_stufe s on s.ablauf_id = k.ablauf_id
   where k.kette = p_kette and s.quelle = 'eigen';
  select count(*) into v_paie from public.zwilling_ablauf_kette k where k.kette = p_kette and k.paie;
  insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
  values ('autonomie', p_kette, v_vorher, jsonb_build_object('stufe', p_stufe), g, ich, 'chefin');
  return jsonb_build_object('kette', p_kette, 'stufe', p_stufe, 'gesetzt', v_n, 'eigen', v_eigen, 'lohn', v_paie);
end;
$$;
revoke all on function public.zwilling_kette_stufe_setzen(text, int, text) from public, anon;
grant execute on function public.zwilling_kette_stufe_setzen(text, int, text) to authenticated, service_role;

create or replace function public.zwilling_ablauf_stufe_setzen(p_ablauf text, p_stufe int, p_grund text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  g text := btrim(coalesce(p_grund, ''));
  k record;
  v_alt int;
begin
  if not public.vernetzung_kette_an() then raise exception 'Ketten-Regler ist aus' using errcode = '55000'; end if;
  ich := public.zwilling_regler_garde();
  if public.zwilling_regler_leitung(ich) is distinct from 'chefin' then
    raise exception 'Nur die Geschäftsführung stellt einen Ablauf ein' using errcode = '42501';
  end if;
  if char_length(g) < 3 or char_length(g) > 300 then raise exception 'Grund fehlt (3 bis 300 Zeichen)' using errcode = '22023'; end if;
  select * into k from public.zwilling_ablauf_kette where ablauf_id = p_ablauf;
  if not found then raise exception 'Unbekannter Ablauf' using errcode = '22023'; end if;
  if k.paie then raise exception 'Lohn bleibt beim Menschen' using errcode = '0A000'; end if;
  if p_stufe is null or p_stufe < 0 or p_stufe > 5 then raise exception 'Ungültige Stufe' using errcode = '22023'; end if;
  select stufe into v_alt from public.zwilling_ablauf_stufe where ablauf_id = p_ablauf;
  insert into public.zwilling_ablauf_stufe (ablauf_id, stufe, quelle, gesetzt_von, gesetzt_am, grund) values (p_ablauf, p_stufe, 'eigen', ich, now(), g)
  on conflict (ablauf_id) do update set stufe = excluded.stufe, quelle = 'eigen', gesetzt_von = excluded.gesetzt_von, gesetzt_am = excluded.gesetzt_am, grund = excluded.grund;
  insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
  values ('autonomie', 'ablauf:' || p_ablauf, jsonb_build_object('stufe', v_alt), jsonb_build_object('stufe', p_stufe, 'quelle', 'eigen'), g, ich, 'chefin');
  return jsonb_build_object('ablauf', p_ablauf, 'stufe', p_stufe, 'vorher', v_alt, 'quelle', 'eigen');
end;
$$;
revoke all on function public.zwilling_ablauf_stufe_setzen(text, int, text) from public, anon;
grant execute on function public.zwilling_ablauf_stufe_setzen(text, int, text) to authenticated, service_role;

-- ② le lecteur unique : corps de 20261217120200, la ligne propre et l'héritage sous la clé ----------------------------------
${stufeNeu}
`;
  const inv = `-- Inverse de 20261217120300_vernetzung_kette.sql (VERNETZUNG V4). FICHIER GÉNÉRÉ par scripts/vernetzung/ketten-bauen.mjs.
-- Rend à vernetzung_stufe son corps de 20261217120200, puis retire les cinq fonctions de V4. Les tables zwilling_ablauf_kette et
-- zwilling_ablauf_stufe RESTENT (réglages de la Geschäftsführung : nie löschen).
${stufeAlt}

drop function if exists public.zwilling_ablauf_stufe_setzen(text, int, text);
drop function if exists public.zwilling_kette_stufe_setzen(text, int, text);
drop function if exists public.zwilling_ablauf_stufen_lesen();
drop function if exists public.vernetzung_kette_an();
`;
  return { gen, mig, inv, anzahl: { ketten: Object.keys(glieder).length, glieder: Object.keys(kette).length, ablaeufe: A.length } };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { gen, mig, inv, anzahl } = bauen();
  const ziele = [[GEN, gen], [MIG, mig], [INV, inv]];
  if (process.argv.includes("--check")) {
    const alt = ziele.filter(([f, t]) => !fs.existsSync(path.join(RACINE, f)) || lies(f) !== t).map(([f]) => f);
    if (alt.length) { console.error(`ketten : pas à jour : ${alt.join(", ")}`); process.exit(1); }
    console.log("ketten : à jour");
  } else {
    for (const [f, t] of ziele) fs.writeFileSync(path.join(RACINE, f), t);
    console.log(`ketten : ${anzahl.ketten} chaînes, ${anzahl.glieder} membres, ${anzahl.ablaeufe} Abläufe → ${GEN}, ${MIG}`);
  }
}
