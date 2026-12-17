#!/usr/bin/env node
// ============================================================
//  VERNETZUNG V6 (17.12.2026, B5) — écrit supabase/migrations/20261217120500_vernetzung_wirkung.sql et son inverse :
//   - public.zwilling_ablauf_domaene : le domaine de chaque Ablauf du catalogue unique (= src/lib/vernetzung/domaenen.gen.js) ;
//   - public.vernetzung_wirkung_an(domaine) : la maîtresse, les exécuteurs (V5) et vernetzung:wirkung_<domaine>_1217 ;
//   - public.zwilling_auftrag_anlegen redéfinie (corps de 20261217120400) : le niveau est revérifié AVEC le domaine de
//     l'Ablauf, et un Ablauf d'un domaine dont la clé de branchement est AUS est refusé (55000).
//  Usage : node scripts/vernetzung/wirkung-bauen.mjs [--check]
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const lies = (f) => fs.readFileSync(path.join(RACINE, f), "utf8");
const MIG = "supabase/migrations/20261217120500_vernetzung_wirkung.sql";
const INV = "supabase/rollback/20261217120500_vernetzung_wirkung_inverse.sql";
const QUELLE = "supabase/migrations/20261217120400_vernetzung_auftraege.sql";
const DOMAENEN = ["verw", "plan", "terrain", "ln", "projekte", "res", "komm", "netz", "geld", "notation"];
const sq = (v) => (v == null ? "null" : `'${String(v).replace(/'/g, "''")}'`);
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

export async function bauen() {
  const { ABLAUF_DOMAENE } = await import(pathToFileURL(path.join(RACINE, "src/lib/vernetzung/domaenen.gen.js")).href);
  const ids = Object.keys(ABLAUF_DOMAENE).sort();
  const zeilen = ids.map((id) => `  (${sq(id)}, ${sq(ABLAUF_DOMAENE[id])})`);
  const alt = funktion(lies(QUELLE), "zwilling_auftrag_anlegen");
  const neu = ersetzen(alt, [
    ["  ich uuid;\n  v_w int;\n", "  ich uuid;\n  v_w int;\n  v_dom text;\n", 1],
    ["  v_w := (public.vernetzung_stufe(p_ablauf, p_schritt, null, null, null, 0) ->> 'wirksam')::int;",
      `  -- V6 : le domaine de l'Ablauf (catalogue unique) — sa clé de branchement doit être AN, et le niveau se lit avec lui
  select d.domaene into v_dom from public.zwilling_ablauf_domaene d where d.ablauf_id = p_ablauf;
  if v_dom is not null and not public.vernetzung_wirkung_an(v_dom) then raise exception 'Bereich ist aus' using errcode = '55000'; end if;
  v_w := (public.vernetzung_stufe(p_ablauf, p_schritt, null, v_dom, null, 0) ->> 'wirksam')::int;`, 1],
  ]);
  const mig = `-- ============================================================
--  VERNETZUNG V6 (17.12.2026, B5) — LE SOCLE SERVEUR DES BRANCHEMENTS PAR DOMAINE. FICHIER GÉNÉRÉ par
--  scripts/vernetzung/wirkung-bauen.mjs (--check).
--  Clés : read_from['vernetzung:wirkung_<domaine>_1217'] = 'an' (une par domaine : ${DOMAENEN.join(", ")}), avec la maîtresse
--  concept:vernetzung_1217 et vernetzung:ausfuehrer_1217. La paie n'a pas de clé ici (V11).
--  ① public.zwilling_ablauf_domaene : ${ids.length} Abläufe du catalogue unique et leur domaine (= src/lib/vernetzung/domaenen.gen.js).
--  ② public.vernetzung_wirkung_an(p_domaene) → boolean.
--  ③ public.zwilling_auftrag_anlegen redéfinie (corps de 20261217120400) : un ordre pour un Ablauf du catalogue exige la clé
--     de son domaine (55000 sinon) ; le niveau revérifié inclut le niveau du domaine (vernetzung_stufe, p_domaene).
--     Un Ablauf hors catalogue (sans domaine) garde la règle de V5.
--  Aucun DELETE. Inverse : supabase/rollback/20261217120500_vernetzung_wirkung_inverse.sql (la table reste).
-- ============================================================

create table if not exists public.zwilling_ablauf_domaene (
  ablauf_id text primary key,
  domaene   text not null
);
comment on table public.zwilling_ablauf_domaene is 'VERNETZUNG V6 (17.12.2026) : le domaine de chaque Ablauf du catalogue unique. Généré.';
alter table public.zwilling_ablauf_domaene enable row level security;
revoke all on table public.zwilling_ablauf_domaene from public, anon, authenticated;
insert into public.zwilling_ablauf_domaene (ablauf_id, domaene) values
${zeilen.join(",\n")}
on conflict (ablauf_id) do update set domaene = excluded.domaene;

create or replace function public.vernetzung_wirkung_an(p_domaene text)
returns boolean language sql stable security definer set search_path = '' as $$
  select public.vernetzung_ausfuehrer_an() and case p_domaene
${DOMAENEN.map((d) => `    when ${sq(d)} then coalesce((select (c.value ->> ${sq(`vernetzung:wirkung_${d}_1217`)}) = 'an' from public.app_config c where c.key = 'read_from'), false)`).join("\n")}
    else false end;
$$;
revoke all on function public.vernetzung_wirkung_an(text) from public, anon, authenticated;
grant execute on function public.vernetzung_wirkung_an(text) to service_role;

${neu}
`;
  const inv = `-- Inverse de 20261217120500_vernetzung_wirkung.sql (VERNETZUNG V6). FICHIER GÉNÉRÉ par scripts/vernetzung/wirkung-bauen.mjs.
-- Rend à zwilling_auftrag_anlegen son corps de 20261217120400, puis retire vernetzung_wirkung_an. La table zwilling_ablauf_domaene reste.
${alt}

drop function if exists public.vernetzung_wirkung_an(text);
`;
  return { mig, inv, n: ids.length };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { mig, inv, n } = await bauen();
  if (process.argv.includes("--check")) {
    const altes = [[MIG, mig], [INV, inv]].filter(([f, t]) => !fs.existsSync(path.join(RACINE, f)) || lies(f) !== t).map(([f]) => f);
    if (altes.length) { console.error(`wirkung : pas à jour : ${altes.join(", ")}`); process.exit(1); }
    console.log("wirkung : à jour");
  } else {
    fs.writeFileSync(path.join(RACINE, MIG), mig); fs.writeFileSync(path.join(RACINE, INV), inv);
    console.log(`wirkung : ${n} Abläufe → ${MIG}`);
  }
}
