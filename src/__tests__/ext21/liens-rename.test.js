// ============================================================
//  EXT-21 · 28.10.2026 — 3.5.5 · LE RELEVÉ DES LIENS SUIT « alter function … rename to ».
//
//  Koordinator #20 6479627749 (Weg a) : 20261030340000 renomme, dans un bloc
//  do, plan_woche_schreiben en plan_woche_schreiben_kern et pose une
//  enveloppe du même nom. scripts/v10/lauf4/liens.mjs ne connaissait pas le
//  renommage : le noyau n'avait pas de corps dans la carte du serveur, et les
//  liens tabelle:* de planungRepository.writeWeek (et des autres appelants)
//  disparaissaient. La migration reste telle quelle ; le relevé suit.
//  ① une racine synthétique : rename au niveau fichier, dans un bloc do, et
//    par execute ; le corps suit le nouveau nom, l'ancien nom est l'enveloppe ;
//  ② le dépôt : plan_woche_schreiben (enveloppe) atteint par le noyau les
//    tables de la semaine, papierkorb_wiederherstellen atteint app_state.
//  ROUGE SANS LE FIX : serverKarteVon n'existe pas / le noyau n'a pas de corps.
// ============================================================
import { describe, it, expect, afterAll } from "vitest";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import * as LIENS from "../../../scripts/v10/lauf4/liens.mjs";

const karteVon = (racine) => {
  expect(typeof LIENS.serverKarteVon, "liens.mjs expose la carte du serveur").toBe("function");
  return LIENS.serverKarteVon(racine);
};

const RACINEN = [];
function racineMit(sql) {
  const r = mkdtempSync(join(tmpdir(), "ext21-liens-"));
  RACINEN.push(r);
  mkdirSync(join(r, "supabase", "migrations"), { recursive: true });
  mkdirSync(join(r, "src"), { recursive: true });
  writeFileSync(join(r, "supabase", "migrations", "20260101000000_a.sql"), `
create table public.woche (id int);
create table public.korb (id int);
create or replace function public.schreiben(p_a text, p_b jsonb default null) returns int language plpgsql as $$
begin insert into public.woche (id) values (1); return 1; end $$;
`);
  writeFileSync(join(r, "supabase", "migrations", "20260102000000_b.sql"), sql);
  return r;
}
afterAll(() => { for (const r of RACINEN) rmSync(r, { recursive: true, force: true }); });

const HUELLE = `
create or replace function public.schreiben(p_a text, p_b jsonb default null) returns int language plpgsql as $$
begin insert into public.korb (id) values (1); return public.schreiben_kern(p_a, p_b); end $$;
`;

describe("① une racine synthétique", () => {
  for (const [wie, umbenennen] of [
    ["au niveau du fichier", "alter function public.schreiben(text, jsonb) rename to schreiben_kern;"],
    ["dans un bloc do", "do $$ begin if to_regprocedure('public.schreiben_kern(text, jsonb)') is null then alter function public.schreiben(text, jsonb) rename to schreiben_kern; end if; end $$;"],
    ["par execute", "do $$ begin execute 'alter function public.schreiben(text, jsonb) rename to schreiben_kern'; end $$;"],
  ]) {
    it(`rename ${wie} : le corps suit le nouveau nom, l'enveloppe l'atteint`, () => {
      const k = karteVon(racineMit(umbenennen + "\n" + HUELLE));
      const kern = k.funktionen.filter((f) => f.name === "schreiben_kern" && !f.entfernt);
      expect(kern.length, "le noyau a un corps").toBe(1);
      expect(kern[0].schreibt).toEqual(["woche"]);
      const huelle = k.funktionen.filter((f) => f.name === "schreiben" && !f.entfernt);
      expect(huelle.length, "l'ancien nom = l'enveloppe seule").toBe(1);
      expect(huelle[0].ruft).toContain("schreiben_kern");
      expect(k.tabellenVonRpc("schreiben").schreibt).toEqual(["korb", "woche"]);
      expect(k.grenzen.unbekannteDrops).toEqual([]);
    });
  }
  it("un rename d'une fonction inconnue est nommé, jamais tu", () => {
    const k = karteVon(racineMit("alter function public.gibtsnicht(text) rename to auch_nicht;"));
    expect(k.grenzen.unbekannteDrops).toEqual([expect.objectContaining({ name: "gibtsnicht", umbenennung: "auch_nicht" })]);
  });
});

describe("② le dépôt", () => {
  it("plan_woche_schreiben (enveloppe) atteint les tables de la semaine par le noyau", () => {
    const k = karteVon(LIENS.RACINE);
    const kern = k.funktionen.filter((f) => f.name === "plan_woche_schreiben_kern" && !f.entfernt);
    expect(kern.length).toBe(1);
    // 30.10.2026 · W1-h 05-H1 : le noyau est redéfini (pas de saut de version à égalité).
    // 03.11.2026 · Kollision : redéfini à nouveau (corps W1-h + Baustelle mitnehmen).
    expect(kern[0].datei).toBe("supabase/migrations/20261103120600_kollision_plan_baustelle_mitnehmen.sql");
    const t = k.tabellenVonRpc("plan_woche_schreiben");
    for (const tb of ["plan_wochen", "plan_bloecke", "schichten", "schicht_zeilen", "baustellen", "papierkorb"]) expect(t.schreibt, tb).toContain(tb);
    expect(k.tabellenVonRpc("papierkorb_wiederherstellen").schreibt).toEqual(expect.arrayContaining(["app_state", "papierkorb", "event_log"]));
  }, 300000);
});
