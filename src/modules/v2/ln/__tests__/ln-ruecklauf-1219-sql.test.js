// ============================================================
//  K-LN-RUECKLAUF (compte 3, 19.12.2026) — banc STATIQUE du SQL de 20261219693000_v2_ln_ruecklauf (ÉCRITE SEULEMENT).
//  Règle COORD3 12:13Z : aucun nouveau banc PGlite (les mondes de banc appliquent des migrations « …lohn… ») ; le rejeu en base
//  de cette migration est donc NON PROUVÉ, et ce banc lit le SQL comme texte :
//   ① additif : aucune table, aucune donnée, aucune suppression ; deux fonctions seulement, celles que l'inverse retire ;
//   ② la lecture : SECURITY INVOKER (les droits existants de leistungsnachweise / schichten s'appliquent), search_path vide,
//      clé lue d'abord (55000), aucun identifiant ni personne ni chantier rendu, borne de lignes ; droits : ni public ni anon ;
//   ③ le JSON rendu = exactement les champs que lit ruecklauf.js (stueck) ;
//   ④ aucune paie : le texte, et aucune table ou colonne de paie.
//  Les LN sont les pièces de prestation (Leistungsnachweise), PAS la paie.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { PAIE_NAME } from "../../../../../docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs";
import { LN_RUECKLAUF_SCHALTER, stueck } from "../ruecklauf.js";

const WURZEL = path.resolve(__dirname, "../../../../..");
const lies = (rel) => { if (PAIE_NAME.test(rel) || /lohn/i.test(rel)) throw new Error(`paie : ${rel} n'est jamais lu`); return fs.readFileSync(path.join(WURZEL, rel), "utf8"); };
const ohneKommentar = (s) => s.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
const MIG = ohneKommentar(lies("supabase/migrations/20261219693000_v2_ln_ruecklauf.sql"));
const INV = ohneKommentar(lies("supabase/rollback/20261219693000_v2_ln_ruecklauf_inverse.sql"));
const fn = (name) => { const i = MIG.indexOf(`create or replace function public.${name}(`); return i < 0 ? "" : MIG.slice(i, MIG.indexOf("$$;", MIG.indexOf("$$", i) + 2) + 3); };

describe("① additif, inverse exact", () => {
  it("aucune table, aucune donnée, aucune suppression ; deux fonctions, retirées par l'inverse (et rien d'autre)", () => {
    expect(MIG).not.toMatch(/\b(create table|alter table|create policy|drop |truncate|insert into|update public\.|delete from)\b/i);
    const neu = [...MIG.matchAll(/create or replace function public\.(\w+)\(/g)].map((m) => m[1]).sort();
    expect(neu).toEqual(["v2_ln_ruecklauf_an", "v2_ln_ruecklauf_lesen"]);
    expect([...INV.matchAll(/drop function if exists public\.(\w+)\(/g)].map((m) => m[1]).sort()).toEqual(neu);
    expect(INV.replace(/drop function if exists public\.\w+\([^)]*\);/g, "").trim()).toBe("");
  });
});

describe("② la lecture", () => {
  const L = fn("v2_ln_ruecklauf_lesen");
  it("SECURITY INVOKER, search_path vide, clé d'abord (55000), borne de lignes, droits ni public ni anon", () => {
    expect(L).toMatch(/returns jsonb language plpgsql stable security invoker set search_path = ''/);
    expect(L).not.toMatch(/security definer/);
    const corps = L.slice(L.indexOf("begin"));
    expect(corps.indexOf("v2_ln_ruecklauf_an()")).toBeGreaterThan(-1);
    expect(corps.indexOf("v2_ln_ruecklauf_an()")).toBeLessThan(corps.indexOf("from public.leistungsnachweise"));
    expect(corps).toMatch(/errcode = '55000'/);
    expect(L).toMatch(/limit 5000/);
    expect(MIG).toContain("revoke all on function public.v2_ln_ruecklauf_lesen(date) from public, anon;");
    expect(MIG).toContain("grant execute on function public.v2_ln_ruecklauf_lesen(date) to authenticated, service_role;");
    expect(fn("v2_ln_ruecklauf_an")).toContain(`'${LN_RUECKLAUF_SCHALTER}'`);
  });
  it("tables lues : leistungsnachweise et schichten seulement ; aucun identifiant, personne ni chantier rendu", () => {
    expect([...L.matchAll(/(?:from|join) public\.(\w+)/g)].map((m) => m[1]).sort()).toEqual(["leistungsnachweise", "schichten"]);
    const json = [...L.matchAll(/jsonb_build_object\(([\s\S]*?)\)(?: order by|\s*;)/g)].map((m) => m[1]).join(" ");
    const schluessel = [...json.matchAll(/'([a-z_]+)'/g)].map((m) => m[1]);
    expect(schluessel).toEqual(["tag", "status", "version", "angefordert_am", "eingereicht_am", "zeilen", "seit", "stand"]);
    expect(L).not.toMatch(/sakra_mitarbeiter_id|geprueft_von|created_by|datei_id|baustelle_id\s*,|l\.id\b/);
  });
});

describe("③ le contrat avec ruecklauf.js", () => {
  it("les 5 champs d'une pièce sont ceux que stueck() lit", () => {
    const z = { tag: "2026-12-01", status: "eingereicht", version: 1, angefordert_am: "2026-12-01T00:00:00Z", eingereicht_am: "2026-12-03T10:00:00Z" };
    expect(stueck(z)).toMatchObject({ tag: "2026-12-01", eingang: "2026-12-03", verzug: 2, version: 1, status: "eingereicht" });
  });
});

describe("④ aucune paie", () => {
  it("ni mot de paie ni table de paie dans la migration et l'inverse ; contre-épreuve de lies()", () => {
    for (const s of [MIG, INV]) expect(s).not.toMatch(/lohn|gehalt|stundensatz|betrag|abrechnung/i);
    for (const p of ["src/lib/woche.js", "src/modules/lohn/x.js", "supabase/migrations/20261030310000_r354_buero_zeilen_lohn.sql"]) expect(() => lies(p), p).toThrow(/paie/);
  });
});
