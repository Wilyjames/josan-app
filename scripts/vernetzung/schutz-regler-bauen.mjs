#!/usr/bin/env node
// ============================================================
//  VERNETZUNG V3 (17.12.2026, B5) — écrit la migration 20261217120200_vernetzung_schutz_regler.sql et son inverse.
//  Source : docs/ablaeufe-1217/VERNETZUNG-ZUORDNUNG.json (« schutz », 388 lignes) + les 6 plafonds LUS par les lecteurs
//  (PLAFONDS ci-dessous). Les corps redéfinis (zwilling_autonomie_grenze, vernetzung_stufe) sont recopiés depuis leur
//  dernière migration, seules les constantes de plafond sont remplacées par public.vernetzung_schutz_wert(id, constante).
//  Usage : node scripts/vernetzung/schutz-regler-bauen.mjs [--check]
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const lies = (f) => fs.readFileSync(path.join(RACINE, f), "utf8");
const MIG = "supabase/migrations/20261217120200_vernetzung_schutz_regler.sql";
const INV = "supabase/rollback/20261217120200_vernetzung_schutz_regler_inverse.sql";
const GRENZE_QUELLE = "supabase/migrations/20261214120200_autopilot_autonomie.sql";
const STUFE_QUELLE = "supabase/migrations/20261217120000_vernetzung_stufe.sql";

/** Les plafonds que lisent les lecteurs (échelle 0–5). Défaut = la constante d'aujourd'hui. */
export const PLAFONDS = Object.freeze([
  { id: "V3.netz.paie", standard: 0, paie: true, beleg: "src/modules/tagesbericht/netzSteuerung.js:64 · src/lib/vernetzung/stufe.js (netzDeckel) · 20261217120000 (vernetzung_stufe)", was: "Netz-Steuerung : plafond d'un élément de paie (0–5 ; 0 = Netz 0)", leser: "stufenGrenze, netzDeckel, vernetzung_stufe" },
  { id: "V3.netz.schutz", standard: 2, paie: false, beleg: "src/modules/tagesbericht/netzSteuerung.js:64 · src/lib/vernetzung/stufe.js (netzDeckel) · 20261217120000 (vernetzung_stufe)", was: "Netz-Steuerung : plafond d'un élément protégé (0–5 ; 2 = Netz 1)", leser: "stufenGrenze, netzDeckel, vernetzung_stufe" },
  { id: "V3.katalog.schutz", standard: 2, paie: false, beleg: "src/lib/zwilling/katalog.js:359 (niveauMax, NIVEAU_SCHUTZ_MAX)", was: "catalogue des modèles : plafond d'un pas avec garde-fou (0–5 ; 2 = niveau 1)", leser: "niveauMax" },
  { id: "V3.zeile.lohn", standard: 1, paie: true, beleg: "20261214120200_autopilot_autonomie.sql:111 (zwilling_autonomie_grenze, modul lohn)", was: "Katalogzeile du module lohn", leser: "zwilling_autonomie_grenze" },
  { id: "V3.zeile.lohn_anker", standard: 2, paie: true, beleg: "20261214120200_autopilot_autonomie.sql:113 (ancres lohn_ist_abweichung, monat_nicht_abschliessbar, lohn_abrechnung_ungesehen, abwesenheit_offen)", was: "Katalogzeile ancrée à une règle de paie", leser: "zwilling_autonomie_grenze" },
  { id: "V3.zeile.geld", standard: 3, paie: false, beleg: "20261214120200_autopilot_autonomie.sql:122 (domaine geld, hors autopilote)", was: "Katalogzeile du domaine geld, clé de l'autopilote AUS", leser: "zwilling_autonomie_grenze" },
]);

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
    if (zahl !== n) throw new Error(`« ${alt} » : ${zahl} fois, attendu ${n}`);
    out = out.split(alt).join(neu);
  }
  return out;
}

// C2-ROUGES p13 (22.12) : la migration est POSÉE (staging + prod depuis le 17.12) — ses renvois « fichier:ligne » restent
// (règle COORD 18.12, comme d5bis/reancrer-1220.py#POSEE). Le catalogue peut suivre le code (ex. DL.garde.bestaetigungsTor :
// woche.js:928 → schichtKern.js:289 après L9/L9b) ; la ligne d'une migration posée garde le beleg qu'elle porte.
function posierteBelege() {
  const m = new Map();
  if (!fs.existsSync(path.join(RACINE, MIG))) return m;
  for (const mo of lies(MIG).matchAll(/^  \('((?:[^']|'')+)', '(?:stufe|heute|[^']*)', '[^']*', '[^']*', '[^']*', '((?:[^']|'')*)', /gm)) m.set(mo[1].replace(/''/g, "'"), mo[2].replace(/''/g, "'"));
  return m;
}

export function bauen() {
  const z = JSON.parse(lies("docs/ablaeufe-1217/VERNETZUNG-ZUORDNUNG.json"));
  const POSIERT = posierteBelege();
  const inventar = z.schutz;
  if (inventar.length !== 388) throw new Error(`schutz : ${inventar.length} lignes, attendu 388`);
  const ids = new Set();
  const zeilen = [];
  for (const s of inventar) {
    if (ids.has(s.id)) throw new Error(`id en double : ${s.id}`);
    ids.add(s.id);
    const standard = s.art === "stufe" ? String(Number.parseInt(s.standard, 10)) : "heute";
    if (s.art === "stufe" && !/^[0-5]$/.test(standard)) throw new Error(`${s.id} : standard ${s.standard}`);
    zeilen.push(`  (${sq(s.id)}, ${sq(s.art)}, ${sq(standard)}, ${sq(standard)}, ${sq(s.quelle)}, ${sq(POSIERT.has(s.id) ? POSIERT.get(s.id) : s.beleg)}, ${s.paie ? "true" : "false"}, null, ${sq(s.was)})`);
  }
  for (const p of PLAFONDS) {
    if (ids.has(p.id)) throw new Error(`id en double : ${p.id}`);
    zeilen.push(`  (${sq(p.id)}, 'stufe', ${sq(String(p.standard))}, ${sq(String(p.standard))}, 'vernetzung', ${sq(p.beleg)}, ${p.paie}, ${sq(p.leser)}, ${sq(p.was)})`);
  }
  const grenzeAlt = funktion(lies(GRENZE_QUELLE), "zwilling_autonomie_grenze");
  const grenzeNeu = ersetzen(grenzeAlt, [
    ["when k.modul = 'lohn' then 1", "when k.modul = 'lohn' then public.vernetzung_schutz_wert('V3.zeile.lohn', 1)", 2],
    ["'abwesenheit_offen')) then 2", "'abwesenheit_offen')) then public.vernetzung_schutz_wert('V3.zeile.lohn_anker', 2)", 2],
    ["when k.domaene = 'geld' then 3", "when k.domaene = 'geld' then public.vernetzung_schutz_wert('V3.zeile.geld', 3)", 1],
  ]);
  const stufeAlt = funktion(lies(STUFE_QUELLE), "vernetzung_stufe");
  const stufeNeu = ersetzen(stufeAlt, [
    ["case when v_schutz = 'paie' then 0 when v_schutz is not null then 2 else 4 end",
      "case when v_schutz = 'paie' then public.vernetzung_schutz_wert('V3.netz.paie', 0) when v_schutz is not null then public.vernetzung_schutz_wert('V3.netz.schutz', 2) else 4 end", 2],
  ]);
  const KOPF = `-- ============================================================
--  VERNETZUNG V3 (17.12.2026, B5) — CHAQUE SCHUTZ DEVIENT UN REGLER. FICHIER GÉNÉRÉ par scripts/vernetzung/schutz-regler-bauen.mjs
--  (ne pas éditer à la main : --check le compare).
--  Clé : read_from['vernetzung:schutz_regler_1217'] = 'an' ET la maîtresse read_from['concept:vernetzung_1217'] = 'an'.
--  ① table public.zwilling_schutz_regler : ${inventar.length} lignes de l'inventaire (VERNETZUNG-ZUORDNUNG.json « schutz » : ${inventar.filter((s) => s.art === "stufe").length} plafonds,
--     ${inventar.filter((s) => s.art === "grenze").length} limites « grenze » seulement affichées) + ${PLAFONDS.length} plafonds LUS par les lecteurs (quelle 'vernetzung', colonne leser).
--     standard = wert = la valeur d'aujourd'hui. Aucun DELETE ; RLS, fermée à anon et authenticated (lecture par la RPC).
--  ② public.vernetzung_schutz_an() ; public.vernetzung_schutz_wert(p_id, p_standard) : clé AN → wert de la ligne « stufe »,
--     sinon (clé AUS, ligne absente, valeur illisible) → p_standard. Clé AUS : chaque lecteur rend sa constante d'aujourd'hui.
--  ③ public.zwilling_schutz_regler_lesen() (Büro) et public.zwilling_schutz_regler_setzen(p_id, p_wert, p_grund)
--     (Geschäftsführung seule 42501 ; clé AUS 55000 ; Grund 3–300 caractères 22023 ; « grenze » : 0A000, seulement affichée ;
--     plafond 0–5, paie comprise) ; chaque réglage écrit zwilling_regler_verlauf (art 'autonomie', ziel 'schutz:<id>').
--  ④ zwilling_autonomie_grenze (corps de 20261214120200) et vernetzung_stufe (corps de 20261217120000) redéfinis : seules
--     leurs constantes de plafond passent par vernetzung_schutz_wert.
--  Inverse : supabase/rollback/20261217120200_vernetzung_schutz_regler_inverse.sql (les corps d'avant ; la table reste).
-- ============================================================
`;
  const mig = `${KOPF}
create table if not exists public.zwilling_schutz_regler (
  id          text primary key,
  art         text not null check (art in ('stufe', 'grenze')),
  standard    text not null,
  wert        text not null,
  quelle      text not null,
  beleg       text,
  paie        boolean not null default false,
  leser       text,
  was         text,
  gesetzt_von uuid,
  gesetzt_am  timestamptz,
  grund       text
);
comment on table public.zwilling_schutz_regler is 'VERNETZUNG V3 (17.12.2026) : chaque Schutz est un Regler (standard = aujourd''hui). Nie löschen.';
alter table public.zwilling_schutz_regler enable row level security;
revoke all on table public.zwilling_schutz_regler from public, anon, authenticated;

insert into public.zwilling_schutz_regler (id, art, standard, wert, quelle, beleg, paie, leser, was) values
${zeilen.join(",\n")}
on conflict (id) do nothing;

create or replace function public.vernetzung_schutz_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select (c.value ->> 'concept:vernetzung_1217') = 'an' from public.app_config c where c.key = 'read_from'), false)
     and coalesce((select (c.value ->> 'vernetzung:schutz_regler_1217') = 'an' from public.app_config c where c.key = 'read_from'), false);
$$;

create or replace function public.vernetzung_schutz_wert(p_id text, p_standard int)
returns int language sql stable security definer set search_path = '' as $$
  select case when public.vernetzung_schutz_an()
    then coalesce((select case when r.wert ~ '^[0-5]$' then r.wert::int end from public.zwilling_schutz_regler r
                    where r.id = p_id and r.art = 'stufe'), p_standard)
    else p_standard end;
$$;
revoke all on function public.vernetzung_schutz_an() from public, anon, authenticated;
revoke all on function public.vernetzung_schutz_wert(text, int) from public, anon, authenticated;
grant execute on function public.vernetzung_schutz_an() to service_role;
grant execute on function public.vernetzung_schutz_wert(text, int) to service_role;

create or replace function public.zwilling_schutz_regler_lesen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid;
begin
  if not public.vernetzung_schutz_an() then raise exception 'Schutz-Regler ist aus' using errcode = '55000'; end if;
  ich := public.zwilling_regler_garde();
  return jsonb_build_object(
    'zeilen', coalesce((select jsonb_agg(jsonb_build_object('id', r.id, 'art', r.art, 'standard', r.standard, 'wert', r.wert, 'quelle', r.quelle,
                  'beleg', r.beleg, 'paie', r.paie, 'leser', r.leser, 'gesetzt_am', r.gesetzt_am) order by r.quelle, r.id)
                  from public.zwilling_schutz_regler r), '[]'::jsonb),
    'darf', coalesce(public.zwilling_regler_leitung(ich) = 'chefin', false));
end;
$$;
revoke all on function public.zwilling_schutz_regler_lesen() from public, anon;
grant execute on function public.zwilling_schutz_regler_lesen() to authenticated, service_role;

create or replace function public.zwilling_schutz_regler_setzen(p_id text, p_wert int, p_grund text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  r record;
  g text := btrim(coalesce(p_grund, ''));
begin
  if not public.vernetzung_schutz_an() then raise exception 'Schutz-Regler ist aus' using errcode = '55000'; end if;
  ich := public.zwilling_regler_garde();
  if public.zwilling_regler_leitung(ich) is distinct from 'chefin' then
    raise exception 'Nur die Geschäftsführung stellt einen Schutz ein' using errcode = '42501';
  end if;
  if char_length(g) < 3 or char_length(g) > 300 then raise exception 'Grund fehlt (3 bis 300 Zeichen)' using errcode = '22023'; end if;
  select * into r from public.zwilling_schutz_regler where id = p_id for update;
  if not found then raise exception 'Unbekannter Schutz' using errcode = '22023'; end if;
  if r.art <> 'stufe' then raise exception 'Diese Grenze wird nur angezeigt' using errcode = '0A000'; end if;
  if p_wert is null or p_wert < 0 or p_wert > 5 then raise exception 'Ungültige Stufe' using errcode = '22023'; end if;
  update public.zwilling_schutz_regler set wert = p_wert::text, gesetzt_von = ich, gesetzt_am = now(), grund = g where id = p_id;
  insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
  values ('autonomie', 'schutz:' || p_id, jsonb_build_object('wert', r.wert), jsonb_build_object('wert', p_wert::text), g, ich, 'chefin');
  return jsonb_build_object('id', p_id, 'wert', p_wert, 'vorher', r.wert, 'standard', r.standard, 'paie', r.paie);
end;
$$;
revoke all on function public.zwilling_schutz_regler_setzen(text, int, text) from public, anon;
grant execute on function public.zwilling_schutz_regler_setzen(text, int, text) to authenticated, service_role;

-- ④ les lecteurs : corps recopiés, constantes de plafond remplacées --------------------------------------------------------
${grenzeNeu}

${stufeNeu}
`;
  const inv = `-- Inverse de 20261217120200_vernetzung_schutz_regler.sql (VERNETZUNG V3). FICHIER GÉNÉRÉ par scripts/vernetzung/schutz-regler-bauen.mjs.
-- Rend leur corps d'avant V3 à zwilling_autonomie_grenze (20261214120200) et vernetzung_stufe (20261217120000), puis retire les quatre
-- fonctions de V3. La table public.zwilling_schutz_regler RESTE (réglages et Verlauf de la Geschäftsführung : nie löschen).
${grenzeAlt}

${stufeAlt}

drop function if exists public.zwilling_schutz_regler_setzen(text, int, text);
drop function if exists public.zwilling_schutz_regler_lesen();
drop function if exists public.vernetzung_schutz_wert(text, int);
drop function if exists public.vernetzung_schutz_an();
`;
  return { mig, inv, anzahl: { inventar: inventar.length, plafonds: PLAFONDS.length } };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { mig, inv, anzahl } = bauen();
  if (process.argv.includes("--check")) {
    const ok = fs.existsSync(path.join(RACINE, MIG)) && lies(MIG) === mig && fs.existsSync(path.join(RACINE, INV)) && lies(INV) === inv;
    if (!ok) { console.error("schutz-regler : migration ou inverse pas à jour (relancer le script)"); process.exit(1); }
    console.log("schutz-regler : à jour");
  } else {
    fs.writeFileSync(path.join(RACINE, MIG), mig);
    fs.writeFileSync(path.join(RACINE, INV), inv);
    console.log(`schutz-regler : ${anzahl.inventar} lignes d'inventaire + ${anzahl.plafonds} plafonds lus → ${MIG}`);
  }
}
