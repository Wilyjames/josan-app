#!/usr/bin/env node
// ============================================================
//  VERNETZUNG V8 · SOCLE (17.12.2026, B5) — LES TROUS QUI SONT DES DONNÉES. Lit docs/ablaeufe-1217/VERNETZUNG-ZUORDNUNG.json
//  (« luecken », hors paie V11) et KATALOG.json ; écrit :
//   - src/lib/vernetzung/luecken.gen.js :
//       E1 avec cible : une suite de plus au registre de V7 (A → B), sous la clé du domaine du trou
//         (vernetzung:luecken_<domaine>_1217). Écartés, et dits : cible hors catalogue, A = B, suite déjà au catalogue
//         (« weiter »), paie d'un côté ou de l'autre (V11), échange de service (TAUSCH_AUTO_FREIGEGEBEN = false, décision
//         de la propriétaire), et toute paire qui refermerait une boucle (de B, un chemin mène déjà à A, au catalogue ou par
//         une suite V8 acceptée ; ou l'inverse est aussi proposé) : au niveau 4, avec des exécuteurs, elle tournerait sans fin ;
//       E4 : la fin de chaîne confirmée (KETTENENDE), quand l'Ablauf n'a aucune suite au catalogue ni par un E1 ;
//   - supabase/migrations/20261217120700_vernetzung_luecken.sql et son inverse : les mêmes suites dans vernetzung_folgen
//     (colonne luecke = domaine), la table vernetzung_kettenende, vernetzung_luecken_an(domaine), et
//     vernetzung_ereignis_melden redéfinie (une suite V8 ne compte que sous la clé de son domaine) ;
//   - docs/ablaeufe-1217/V8-LUECKEN.md : par lot, ce qui est fait ici et ce qui reste (E1 sans cible, E2, E3), trou par trou.
//  Usage : node scripts/vernetzung/luecken-bauen.mjs [--check]
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { folgen as v7folgen } from "./ereignisse-bauen.mjs";

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const lies = (f) => fs.readFileSync(path.join(RACINE, f), "utf8");
const GEN = "src/lib/vernetzung/luecken.gen.js";
const MIG = "supabase/migrations/20261217120700_vernetzung_luecken.sql";
const INV = "supabase/rollback/20261217120700_vernetzung_luecken_inverse.sql";
const DOC = "docs/ablaeufe-1217/V8-LUECKEN.md";
const V7 = "supabase/migrations/20261217120600_vernetzung_ereignis.sql";
export const DOMAENEN = ["verw", "plan", "terrain", "ln", "projekte", "res", "komm", "netz", "geld", "notation"];
const sq = (v) => (v == null ? "null" : `'${String(v).replace(/'/g, "''")}'`);
const md = (s) => String(s || "").replace(/\s+/g, " ").replace(/\|/g, "/").trim();

export function luecken() {
  const Z = JSON.parse(lies("docs/ablaeufe-1217/VERNETZUNG-ZUORDNUNG.json")).luecken.filter((e) => e.lot !== "V11");
  const A = JSON.parse(lies("docs/ablaeufe-1217/KATALOG.json")).ablaeufe;
  const by = new Map(A.map((a) => [a.id, a]));
  const weiter = (id) => (by.get(id).weiter || []).filter((w) => by.has(w) && w !== id);
  const erster = (id) => by.get(id).schritte[0].geste;
  const letzter = (id) => { const s = by.get(id).schritte; return s[s.length - 1].geste; };
  const folgen = new Map(); const ende = {}; const ab = []; const kettenende = {}; const rest = [];
  // B atteint-il A, par le catalogue et les suites V8 déjà acceptées ? Alors A → B refermerait une boucle.
  const erreicht = (von, ziel) => { const seen = new Set([von]); const st = [von]; while (st.length) { const x = st.pop(); if (x === ziel) return true;
    const nx = [...weiter(x), ...[...folgen.values()].filter((f) => f.von === x).map((f) => f.nach)];
    for (const y of nx) if (!seen.has(y)) { seen.add(y); st.push(y); } } return false; };
  const kandidaten = new Set(Z.filter((e) => e.art.startsWith("E1") && e.ziel).map((e) => `${e.ablauf}→${e.ziel}`));
  for (const e of Z) {
    const art = e.art.slice(0, 2);
    if (art === "E1" && e.ziel) {
      const a = e.ablauf; const b = e.ziel; const k = `${a}→${b}`;
      const grund = !by.has(b) ? "Ziel nicht im Katalog" : a === b ? "Ablauf = Ziel" : weiter(a).includes(b) ? "schon im Katalog (weiter)"
        : (by.get(a).paie || by.get(b).paie) ? "Lohn (V11)"
        : /tausch/i.test(b) ? "Tausch: TAUSCH_AUTO_FREIGEGEBEN = false (Entscheidung der Eigentümerin)"
        : (kandidaten.has(`${b}→${a}`) || erreicht(b, a)) ? "Kreis (von B führt schon ein Weg zu A): wartet auf eine Regel gegen Endlosschleifen" : null;
      if (grund) { ab.push({ ...e, grund }); continue; }
      if (!folgen.has(k)) folgen.set(k, { von: a, nach: b, schritt: erster(b), domaene: e.domaene, lot: e.lot });
      ende[a] = letzter(a);
    }
  }
  const mitE1 = new Set([...folgen.values()].map((f) => f.von));
  for (const e of Z) {
    const art = e.art.slice(0, 2);
    if (art === "E4") {
      if (!weiter(e.ablauf).length && !mitE1.has(e.ablauf)) kettenende[e.ablauf] = e.domaene;
      else rest.push({ ...e, art: "E1 Endsignal als Ereignis (aus E4)" });
    } else if (!(art === "E1" && e.ziel)) rest.push(e);
  }
  const F = [...folgen.values()].sort((x, y) => (`${x.von}→${x.nach}` < `${y.von}→${y.nach}` ? -1 : 1));
  return { Z, F, ende, ab, kettenende, rest };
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
  const { Z, F, ende, ab, kettenende, rest } = luecken();
  const roh = {};
  for (const f of F) (roh[f.von] = roh[f.von] || []).push([f.nach, f.schritt, f.domaene]);
  const KE = Object.fromEntries(Object.keys(kettenende).sort().map((k) => [k, kettenende[k]]));
  const ENDE_V8 = Object.fromEntries(Object.keys(ende).sort().map((k) => [k, ende[k]]));
  const gen = `// GÉNÉRÉ par scripts/vernetzung/luecken-bauen.mjs depuis docs/ablaeufe-1217/VERNETZUNG-ZUORDNUNG.json et KATALOG.json — ne pas éditer à la main.
// VERNETZUNG V8 · socle (17.12.2026) : ${F.length} suites de plus (trous E1 avec cible), ${Object.keys(KE).length} fins de chaîne confirmées (E4).
// Chaque entrée ne compte que sous la clé de son domaine, vernetzung:luecken_<domaine>_1217 (avec vernetzung:ereignis_1217).
// FOLGEN_V8 : Ablauf → [[Ablauf suivant, son premier pas, domaine du trou]] ; ENDE_V8 : dernier pas de ces Abläufe ;
// KETTENENDE : Ablauf → domaine (sa fin de chaîne est confirmée : aucune suite au catalogue).
export const FOLGEN_V8 = Object.freeze(${JSON.stringify(roh)});
export const ENDE_V8 = Object.freeze(${JSON.stringify(ENDE_V8)});
export const KETTENENDE = Object.freeze(${JSON.stringify(KE)});
`;
  const meldenAlt = funktion(lies(V7), "vernetzung_ereignis_melden");
  const meldenNeu = ersetzen(meldenAlt, [
    ["  for f in select * from public.vernetzung_folgen where von = p_ablauf order by nach loop",
      "  for f in select * from public.vernetzung_folgen where von = p_ablauf\n                 and (luecke is null or public.vernetzung_luecken_an(luecke)) order by nach loop", 1],
    ["      v_w := coalesce((public.vernetzung_stufe(f.nach, f.schritt, null, v_dom, p_ablauf) ->> 'wirksam')::int, 0);",
      "      v_w := coalesce((public.vernetzung_stufe(f.nach, f.schritt, null, v_dom, p_ablauf) ->> 'wirksam')::int, 0);\n      if f.kreis and v_w > 3 then v_w := 3; end if;   -- V8 : une suite « kreis » ne part jamais seule", 1],
  ]);
  const kreis = Object.entries(v7folgen().FOLGEN).flatMap(([a, l]) => l.filter((f) => f.kreis).map((f) => [a, f.nach]));
  const werte = F.map((f) => `  (${sq(f.von)}, ${sq(f.nach)}, ${sq(f.schritt)}, false, ${sq(`V8 ${f.lot} (E1)`)}, ${sq(f.domaene)})`).join(",\n");
  const keWerte = Object.entries(KE).map(([a, d]) => `  (${sq(a)}, ${sq(d)})`).join(",\n");
  const schluessel = DOMAENEN.map((d) => `vernetzung:luecken_${d}_1217`);
  const mig = `-- ============================================================
--  VERNETZUNG V8 · SOCLE (17.12.2026, B5) — LES TROUS QUI SONT DES DONNÉES. FICHIER GÉNÉRÉ par
--  scripts/vernetzung/luecken-bauen.mjs (--check). ÉCRITE, PAS APPLIQUÉE : la coordination l'applique, APRÈS 20261217120600.
--  Clés : read_from['vernetzung:luecken_<domaine>_1217'] = 'an' (une par domaine : ${DOMAENEN.join(", ")}), avec
--  vernetzung:ereignis_1217 (V7), les exécuteurs (V5) et la maîtresse. La paie n'a pas de clé ici (V11).
--  ① vernetzung_folgen : colonne luecke (domaine du trou) ; ${F.length} suites de plus (trous E1 avec cible).
--  ② vernetzung_kettenende : ${Object.keys(KE).length} fins de chaîne confirmées (trous E4 sans suite au catalogue).
--  ③ vernetzung_luecken_an(p_domaine) → boolean ; colonne kreis : ${kreis.length} suites du catalogue qui reviennent vers leur
--     déclencheur, plafonnées à 3 (le même plafond que le client, ereignis.js).
--  ④ vernetzung_ereignis_melden redéfinie (corps de 20261217120600) : une suite V8 ne compte que sous la clé de son domaine.
--  Aucun DELETE. Inverse : supabase/rollback/20261217120700_vernetzung_luecken_inverse.sql : le corps de V7, avec la seule
--  garde « luecke is null » (les suites V8 restent en table mais ne comptent plus) ; tables et colonnes gardées.
-- ============================================================

alter table public.vernetzung_folgen add column if not exists luecke text;
comment on column public.vernetzung_folgen.luecke is 'VERNETZUNG V8 (17.12.2026) : domaine du trou E1 qui a ajouté cette suite (null : suite du catalogue).';
insert into public.vernetzung_folgen (von, nach, schritt, paie, signal, luecke) values
${werte}
on conflict (von, nach) do update set schritt = excluded.schritt, signal = excluded.signal, luecke = excluded.luecke;

alter table public.vernetzung_folgen add column if not exists kreis boolean not null default false;
comment on column public.vernetzung_folgen.kreis is 'VERNETZUNG V8 (17.12.2026) : la suite revient vers son déclencheur par le catalogue ; plafonnée à 3 (jamais seule).';
update public.vernetzung_folgen set kreis = true where (von, nach) in (
${kreis.map(([a, b]) => `  (${sq(a)}, ${sq(b)})`).join(",\n")}
);

create table if not exists public.vernetzung_kettenende (
  ablauf_id text primary key,
  domaene   text not null
);
comment on table public.vernetzung_kettenende is 'VERNETZUNG V8 (17.12.2026) : fins de chaîne confirmées (trous E4 sans suite au catalogue). Généré.';
alter table public.vernetzung_kettenende enable row level security;
revoke all on table public.vernetzung_kettenende from public, anon, authenticated;
insert into public.vernetzung_kettenende (ablauf_id, domaene) values
${keWerte}
on conflict (ablauf_id) do update set domaene = excluded.domaene;

create or replace function public.vernetzung_luecken_an(p_domaene text)
returns boolean language sql stable security definer set search_path = '' as $$
  select public.vernetzung_ereignis_an() and case p_domaene
${schluessel.map((k, i) => `    when ${sq(DOMAENEN[i])} then coalesce((select (c.value ->> ${sq(k)}) = 'an' from public.app_config c where c.key = 'read_from'), false)`).join("\n")}
    else false end;
$$;
revoke all on function public.vernetzung_luecken_an(text) from public, anon, authenticated;
grant execute on function public.vernetzung_luecken_an(text) to service_role;

${meldenNeu}
revoke all on function public.vernetzung_ereignis_melden(text, text, text, text) from public, anon;
grant execute on function public.vernetzung_ereignis_melden(text, text, text, text) to authenticated;
`;
  const meldenInv = ersetzen(meldenAlt, [
    ["  for f in select * from public.vernetzung_folgen where von = p_ablauf order by nach loop",
      "  for f in select * from public.vernetzung_folgen where von = p_ablauf and luecke is null order by nach loop", 1],
  ]);
  const inv = `-- ============================================================
--  INVERSE de 20261217120700_vernetzung_luecken.sql (VERNETZUNG V8 · socle). FICHIER GÉNÉRÉ par scripts/vernetzung/luecken-bauen.mjs.
--  vernetzung_ereignis_melden reprend le corps de V7, avec la seule garde « luecke is null » : les suites V8 restent en table
--  mais ne comptent plus. vernetzung_luecken_an retirée. Tables et colonne gardées (aucun DELETE).
-- ============================================================
${meldenInv}
revoke all on function public.vernetzung_ereignis_melden(text, text, text, text) from public, anon;
grant execute on function public.vernetzung_ereignis_melden(text, text, text, text) to authenticated;
drop function if exists public.vernetzung_luecken_an(text);
`;
  const lots = [...new Set(Z.map((e) => e.lot))].sort();
  const zeile = (e) => `| ${md(e.ablauf)} | ${e.nr} | ${md(e.art)} | ${md(e.text).slice(0, 220)} |`;
  const doc = [
    "# V8 — les trous (Lücken) : ce qui est fait par le socle, ce qui reste",
    "",
    "GÉNÉRÉ par `scripts/vernetzung/luecken-bauen.mjs` depuis `VERNETZUNG-ZUORDNUNG.json` (« luecken », hors paie V11) et `KATALOG.json`. Ne pas éditer à la main.",
    "",
    `- Trous hors paie : ${Z.length}.`,
    `- **Socle (données)** : ${F.length} suites de plus (E1 avec cible, sous la clé du domaine) ; ${Object.keys(KE).length} fins de chaîne confirmées (E4).`,
    `- **Écartés** (E1 avec cible) : ${ab.length}, raison dite plus bas.`,
    `- **Restent** (code, trou par trou, un lot par domaine) : ${rest.length} — E1 sans cible ${rest.filter((e) => e.art.startsWith("E1 Endsignal als Ereignis") && !e.art.includes("aus E4")).length}, E2 ${rest.filter((e) => e.art.startsWith("E2")).length}, E3 ${rest.filter((e) => e.art.startsWith("E3")).length}.`,
    "",
    "## Par lot",
    "",
    "| Lot | Trous | Suites (E1) | Fins (E4) | Restent |",
    "|---|---|---|---|---|",
    ...lots.map((l) => `| ${l} | ${Z.filter((e) => e.lot === l).length} | ${F.filter((f) => f.lot === l).length} | ${Object.keys(KE).filter((a) => Z.some((e) => e.lot === l && e.ablauf === a && e.art.startsWith("E4"))).length} | ${rest.filter((e) => e.lot === l).length} |`),
    "",
    "## Suites ajoutées (E1 avec cible)",
    "",
    "| Von | Nach | Domaine | Lot |",
    "|---|---|---|---|",
    ...F.map((f) => `| ${f.von} | ${f.nach} | ${f.domaene} | ${f.lot} |`),
    "",
    "## Écartés",
    "",
    "| Ablauf | Ziel | Raison |",
    "|---|---|---|",
    ...[...new Set(ab.map((e) => `| ${md(e.ablauf)} | ${md(e.ziel)} | ${e.grund} |`))],
    "",
    "## Restent, par lot",
    "",
    ...lots.flatMap((l) => { const r = rest.filter((e) => e.lot === l); return r.length ? [`### ${l} (${r.length})`, "", "| Ablauf | Nr | Art | Trou |", "|---|---|---|---|", ...r.map(zeile), ""] : []; }),
  ].join("\n") + "\n";
  return { gen, mig, inv, doc };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { gen, mig, inv, doc } = bauen();
  const dateien = [[GEN, gen], [MIG, mig], [INV, inv], [DOC, doc]];
  if (process.argv.includes("--check")) {
    const alt = dateien.filter(([f, t]) => !fs.existsSync(path.join(RACINE, f)) || lies(f) !== t).map(([f]) => f);
    if (alt.length) { console.error(`pas à jour : ${alt.join(", ")}`); process.exit(1); }
    console.log("luecken : à jour");
  } else {
    for (const [f, t] of dateien) fs.writeFileSync(path.join(RACINE, f), t);
    console.log(`luecken : ${dateien.map(([f]) => f).join(", ")}`);
  }
}
