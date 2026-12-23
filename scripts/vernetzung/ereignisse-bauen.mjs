#!/usr/bin/env node
// ============================================================
//  VERNETZUNG V7 (17.12.2026, B5) — L'ÉVÉNEMENT DE FIN DEVIENT UN DÉPART. Écrit, depuis docs/ablaeufe-1217/KATALOG.json :
//   - src/lib/vernetzung/ereignisse.gen.js : pour chaque Ablauf qui a une suite (« weiter »), son dernier pas (ENDE) et ses
//     suites (FOLGEN_ROH : Ablauf suivant, son premier pas, paie), en tableaux pour rester léger. Les textes des signaux de fin restent au serveur (table vernetzung_folgen), pas dans le client ;
//   - supabase/migrations/20261217120600_vernetzung_ereignis.sql et son inverse : table vernetzung_folgen (les mêmes
//     données, avec le signal de fin), journal vernetzung_ereignis, vernetzung_ereignis_an(), vernetzung_ereignis_melden().
//   - SPRACHE 1218 : supabase/migrations/20261218530000_vernetzung_folgen_deutsch.sql et son inverse (voir POSE_120600).
//  Usage : node scripts/vernetzung/ereignisse-bauen.mjs [--check]
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const lies = (f) => fs.readFileSync(path.join(RACINE, f), "utf8");
const GEN = "src/lib/vernetzung/ereignisse.gen.js";
const MIG = "supabase/migrations/20261217120600_vernetzung_ereignis.sql";
const INV = "supabase/rollback/20261217120600_vernetzung_ereignis_inverse.sql";
const MIG_DE = "supabase/migrations/20261218530000_vernetzung_folgen_deutsch.sql";
const INV_DE = "supabase/rollback/20261218530000_vernetzung_folgen_deutsch_inverse.sql";
// SPRACHE 1218 : 20261217120600 est POSÉE (appliquée) avec ces quatre signaux de fin en français ; le catalogue les dit
// désormais en allemand. Une migration posée ne se réécrit pas : 120600 se régénère à l'octet avec le texte posé, et
// 20261218530000 met les lignes concernées de vernetzung_folgen à jour (UPDATE seul ; inverse = le texte posé).
// Paires [texte allemand du catalogue, texte posé dans 120600].
export const POSE_120600 = Object.freeze([
  ["Mitteilung in der App « dein Plan » (from: dispo) an jede eingeplante Person, in der Sprache ihrer Akte",
   "Mitteilung in-app « dein Plan » (from: dispo) à chaque homme servi, dans la langue de sa fiche"],
  ["fahrgemeinschaft_bestaetigt an Mitfahrer und Fahrer (meldeTeilnehmer)",
   "fahrgemeinschaft_bestaetigt aux passagers et au conducteur (meldeTeilnehmer)"],
  ["Mitteilung in der App (planErinnerung) an jeden erreichbaren MA",
   "Mitteilung in-app (planErinnerung) à chaque MA joignable"],
  ["Glocke « Rechnung einer Baustelle zugeordnet » an chefin und projektmanager, RE im Plan gesetzt",
   "cloche « Rechnung einer Baustelle zugeordnet » à chefin et projektmanager, RE posé au plan"],
]);
const gepostet = (s) => POSE_120600.reduce((t, [de, fr]) => (t == null ? t : t.split(de).join(fr)), s);
const sq = (v) => (v == null ? "null" : `'${String(v).replace(/'/g, "''")}'`);
const kurz = (s, n = 300) => { const t = String(s || "").replace(/\s+/g, " ").trim(); return t.length > n ? `${t.slice(0, n - 1)}…` : t; };

export function folgen() {
  const A = JSON.parse(lies("docs/ablaeufe-1217/KATALOG.json")).ablaeufe;
  const byId = new Map(A.map((a) => [a.id, a]));
  const erster = (a) => (a.schritte && a.schritte.length ? a.schritte[0].geste : null);
  const letzter = (a) => (a.schritte && a.schritte.length ? a.schritte[a.schritte.length - 1].geste : null);
  const FOLGEN = {}; const ENDE = {}; const EREIGNISSE = {}; const zeilen = [];
  for (const a of [...A].sort((x, y) => (x.id < y.id ? -1 : 1))) {
    const nach = [...new Set((a.weiter || []).filter((w) => byId.has(w) && w !== a.id))].sort();
    if (!nach.length) continue;
    ENDE[a.id] = letzter(a);
    FOLGEN[a.id] = nach.map((n) => ({ nach: n, schritt: erster(byId.get(n)), paie: !!byId.get(n).paie }));
    for (const n of nach) {
      (EREIGNISSE[n] = EREIGNISSE[n] || []).push(a.id);
      zeilen.push({ von: a.id, nach: n, schritt: erster(byId.get(n)), paie: !!byId.get(n).paie || !!a.paie, signal: kurz(a.endSignal && a.endSignal.was) });
    }
  }
  for (const n of Object.keys(EREIGNISSE)) EREIGNISSE[n].sort();
  // une suite « kreis » revient vers son déclencheur par le catalogue (B atteint A) : sans plafond, un niveau 4 avec
  // exécuteurs tournerait sans fin. ereignis.js la plafonne à 3 (un Ja humain casse la boucle).
  const erreicht = (von, ziel) => { const seen = new Set([von]); const st = [von]; while (st.length) { const x = st.pop(); if (x === ziel) return true;
    for (const f of FOLGEN[x] || []) if (!seen.has(f.nach)) { seen.add(f.nach); st.push(f.nach); } } return false; };
  for (const [a, l] of Object.entries(FOLGEN)) for (const f of l) f.kreis = erreicht(f.nach, a);
  return { FOLGEN, ENDE, EREIGNISSE: Object.fromEntries(Object.keys(EREIGNISSE).sort().map((k) => [k, EREIGNISSE[k]])), zeilen };
}

export function bauen() {
  const { FOLGEN, ENDE, EREIGNISSE, zeilen } = folgen();
  const kompakt = Object.fromEntries(Object.entries(FOLGEN).map(([a, l]) => [a, l.map((f) => [f.nach, f.schritt, f.paie ? 1 : 0, f.kreis ? 1 : 0])]));
  const gen = `// GÉNÉRÉ par scripts/vernetzung/ereignisse-bauen.mjs depuis docs/ablaeufe-1217/KATALOG.json — ne pas éditer à la main.
// VERNETZUNG V7 (17.12.2026) : ${zeilen.length} suites, depuis ${Object.keys(FOLGEN).length} Abläufe vers ${Object.keys(EREIGNISSE).length}.
// ENDE : Ablauf → son dernier pas (son signal de fin) ; FOLGEN_ROH : Ablauf → [[Ablauf suivant, son premier pas, paie 0|1,
// kreis 0|1 (la suite revient vers son déclencheur : plafonnée à 3 par ereignis.js)]].
// ${Object.values(FOLGEN).flat().filter((f) => f.kreis).length} suites « kreis ».
// Les prédécesseurs d'un Ablauf (« EREIGNISSE ») se lisent par ereignis.js#ereignisseFuer ; les textes restent au serveur.
export const ENDE = Object.freeze(${JSON.stringify(ENDE)});
export const FOLGEN_ROH = Object.freeze(${JSON.stringify(kompakt)});
`;
  const werte = zeilen.map((z) => `  (${sq(z.von)}, ${sq(z.nach)}, ${sq(z.schritt)}, ${z.paie ? "true" : "false"}, ${sq(gepostet(z.signal))})`).join(",\n");
  const mig = `-- ============================================================
--  VERNETZUNG V7 (17.12.2026, B5) — L'ÉVÉNEMENT DE FIN DEVIENT UN DÉPART. FICHIER GÉNÉRÉ par
--  scripts/vernetzung/ereignisse-bauen.mjs (--check). ÉCRITE, PAS APPLIQUÉE : la coordination l'applique.
--  Clé : read_from['vernetzung:ereignis_1217'] = 'an', avec la maîtresse concept:vernetzung_1217 et vernetzung:ausfuehrer_1217.
--  ① public.vernetzung_folgen : ${zeilen.length} suites du catalogue unique (= src/lib/vernetzung/ereignisse.gen.js), avec le
--     signal de fin de l'Ablauf qui les lance ; une suite touchant la paie est marquée (V11 : rien ne part).
--  ② public.vernetzung_ereignis : le journal des signaux de fin et de ce que chaque suite en a fait (une ligne par
--     Ablauf, référence et suite : un même signal rejoué n'écrit rien de plus).
--  ③ public.vernetzung_ereignis_melden(p_art, p_ref, p_ablauf, p_ausgeloest_von) : Geschäftsführung (zwilling_regler_garde) ;
--     clé AUS → { aus: true } sans rien écrire ; sinon, pour chaque suite, le niveau de vernetzung_stufe (hérité de
--     l'Ablauf qui finit) et ce qu'il commande : ≥ 4 starten · 3 fragen · 2 vorschlagen · 1 signal · 0 nichts ; paie : paie.
--     Le départ lui-même passe par l'exécuteur commun (zwilling_auftrag_anlegen, V5), qui revérifie le niveau.
--  Nom : la spécification disait zwilling_ereignis_melden(text, text, text, text) ; ce nom existe déjà (20261213661000,
--  (text, text, text, text, date default null)) et un appel à quatre textes serait ambigu. D'où vernetzung_ereignis_melden.
--  Aucun DELETE. Inverse : supabase/rollback/20261217120600_vernetzung_ereignis_inverse.sql (les tables restent).
-- ============================================================

create table if not exists public.vernetzung_folgen (
  von     text not null,
  nach    text not null,
  schritt text,
  paie    boolean not null default false,
  signal  text,
  primary key (von, nach)
);
comment on table public.vernetzung_folgen is 'VERNETZUNG V7 (17.12.2026) : les suites du catalogue unique (weiter) et le signal de fin qui les lance. Généré.';
alter table public.vernetzung_folgen enable row level security;
revoke all on table public.vernetzung_folgen from public, anon, authenticated;
insert into public.vernetzung_folgen (von, nach, schritt, paie, signal) values
${werte}
on conflict (von, nach) do update set schritt = excluded.schritt, paie = excluded.paie, signal = excluded.signal;

create table if not exists public.vernetzung_ereignis (
  id             bigint generated always as identity primary key,
  art            text not null,
  ref            text not null,
  ablauf_id      text not null,
  ausgeloest_von text,
  folge          text not null,
  stufe          int,
  tun            text not null check (tun in ('starten', 'fragen', 'vorschlagen', 'signal', 'nichts', 'paie')),
  melder         uuid,
  am             timestamptz not null default now(),
  unique (ablauf_id, ref, folge)
);
comment on table public.vernetzung_ereignis is 'VERNETZUNG V7 (17.12.2026) : journal des signaux de fin et de ce que chaque suite en a fait.';
alter table public.vernetzung_ereignis enable row level security;
revoke all on table public.vernetzung_ereignis from public, anon, authenticated;

create or replace function public.vernetzung_ereignis_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select public.vernetzung_ausfuehrer_an()
     and coalesce((select (c.value ->> 'vernetzung:ereignis_1217') = 'an' from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.vernetzung_ereignis_an() from public, anon, authenticated;
grant execute on function public.vernetzung_ereignis_an() to service_role;

create or replace function public.vernetzung_ereignis_melden(p_art text, p_ref text, p_ablauf text, p_ausgeloest_von text default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  f record;
  v_dom text;
  v_w int;
  v_tun text;
  v_out jsonb := '[]'::jsonb;
begin
  if not public.vernetzung_ereignis_an() then return jsonb_build_object('aus', true, 'folgen', '[]'::jsonb); end if;
  ich := public.zwilling_regler_garde();
  if btrim(coalesce(p_art, '')) = '' or btrim(coalesce(p_ref, '')) = '' or btrim(coalesce(p_ablauf, '')) = ''
     or char_length(p_art) > 60 or char_length(p_ref) > 200 or char_length(p_ablauf) > 200 then
    raise exception 'Ereignis unvollständig' using errcode = '22023';
  end if;
  for f in select * from public.vernetzung_folgen where von = p_ablauf order by nach loop
    if f.paie then
      v_tun := 'paie'; v_w := 0;
    else
      select d.domaene into v_dom from public.zwilling_ablauf_domaene d where d.ablauf_id = f.nach;
      v_w := coalesce((public.vernetzung_stufe(f.nach, f.schritt, null, v_dom, p_ablauf) ->> 'wirksam')::int, 0);
      v_tun := case when v_w >= 4 then 'starten' when v_w = 3 then 'fragen' when v_w = 2 then 'vorschlagen'
                    when v_w = 1 then 'signal' else 'nichts' end;
    end if;
    insert into public.vernetzung_ereignis (art, ref, ablauf_id, ausgeloest_von, folge, stufe, tun, melder)
    values (btrim(p_art), btrim(p_ref), p_ablauf, nullif(btrim(coalesce(p_ausgeloest_von, '')), ''), f.nach, v_w, v_tun, ich)
    on conflict (ablauf_id, ref, folge) do nothing;
    v_out := v_out || jsonb_build_array(jsonb_build_object('folge', f.nach, 'stufe', v_w, 'tun', v_tun));
  end loop;
  return jsonb_build_object('aus', false, 'folgen', v_out);
end;
$$;
revoke all on function public.vernetzung_ereignis_melden(text, text, text, text) from public, anon;
grant execute on function public.vernetzung_ereignis_melden(text, text, text, text) to authenticated;
`;
  const inv = `-- ============================================================
--  INVERSE de 20261217120600_vernetzung_ereignis.sql (VERNETZUNG V7). FICHIER GÉNÉRÉ par scripts/vernetzung/ereignisse-bauen.mjs.
--  Retire les fonctions ; les tables vernetzung_folgen et vernetzung_ereignis restent (aucun DELETE).
-- ============================================================
drop function if exists public.vernetzung_ereignis_melden(text, text, text, text);
drop function if exists public.vernetzung_ereignis_an();
`;
  const neu = zeilen.filter((z) => gepostet(z.signal) !== z.signal);
  const upd = (z, von, nach) => `update public.vernetzung_folgen set signal = ${sq(nach)}\n  where von = ${sq(z.von)} and nach = ${sq(z.nach)} and signal = ${sq(von)};`;
  const migDe = `-- ============================================================
--  SPRACHE 1218 — signaux de fin de vernetzung_folgen en allemand. FICHIER GÉNÉRÉ par
--  scripts/vernetzung/ereignisse-bauen.mjs (--check). ÉCRITE, PAS APPLIQUÉE : la coordination l'applique, APRÈS 20261217120600.
--  20261217120600 est posée avec ${POSE_120600.length} textes français (${neu.length} lignes) ; le catalogue les dit en allemand.
--  UPDATE de la seule colonne signal, ligne par ligne, et seulement si elle porte encore le texte posé.
--  Aucune fonction, aucune table, aucun DELETE. Inverse : supabase/rollback/20261218530000_vernetzung_folgen_deutsch_inverse.sql.
-- ============================================================
${neu.map((z) => upd(z, gepostet(z.signal), z.signal)).join("\n")}
`;
  const invDe = `-- ============================================================
--  INVERSE de 20261218530000_vernetzung_folgen_deutsch.sql (SPRACHE 1218). FICHIER GÉNÉRÉ par scripts/vernetzung/ereignisse-bauen.mjs.
--  Remet le texte posé par 20261217120600.
-- ============================================================
${neu.map((z) => upd(z, z.signal, gepostet(z.signal))).join("\n")}
`;
  return { gen, mig, inv, migDe, invDe };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { gen, mig: migNeu, inv, migDe, invDe } = bauen();
  // 120600 est posée : quand seuls les numéros de ligne cités (« repository.js:991, 1415 ») ont bougé dans le code, le texte posé reste tel quel.
  const ohneZeilen = (t) => t.replace(/(\.(?:jsx?|mjs|sql)):\d+(?:[-–, ]+\d+(?!\d*[.\w]))*/g, "$1:n").replace(/\(l\.\d+\)/g, "(l.n)");
  const posee = fs.existsSync(path.join(RACINE, MIG)) ? lies(MIG) : null, mig = posee !== null && ohneZeilen(posee) === ohneZeilen(migNeu) ? posee : migNeu;
  const DATEIEN = [[GEN, gen], [MIG, mig], [INV, inv], [MIG_DE, migDe], [INV_DE, invDe]];
  // 23.12.2026 : 20261217120600 est posée en production. Quand SEULS les numéros de ligne cités en motif ont bougé (« …/repository.js:991, 1415 »),
  // la migration posée reste telle quelle : le motif est un texte d'explication, le registre rendu est le même. Un autre mot → « veraltet », comme avant.
  const ohneZeilen = (t) => t.replace(/(\.(?:jsx?|mjs)):\d+(?:, \d+)*/g, "$1:_");
  for (const d of DATEIEN) if (d[0].endsWith(".sql") && fs.existsSync(path.join(RACINE, d[0])) && ohneZeilen(lies(d[0])) === ohneZeilen(d[1])) d[1] = lies(d[0]);
  if (process.argv.includes("--check")) {
    const alt = DATEIEN.filter(([f, t]) => !fs.existsSync(path.join(RACINE, f)) || lies(f) !== t).map(([f]) => f);
    if (alt.length) { console.error(`pas à jour : ${alt.join(", ")}`); process.exit(1); }
    console.log("ereignisse : à jour");
  } else {
    for (const [f, t] of DATEIEN) fs.writeFileSync(path.join(RACINE, f), t);
    console.log(`ereignisse : ${DATEIEN.map(([f]) => f).join(", ")}`);
  }
}
