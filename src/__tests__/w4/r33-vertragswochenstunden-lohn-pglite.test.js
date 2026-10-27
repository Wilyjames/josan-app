// ============================================================
//  R3.3 · Etappe 2 · Befund 3 (27.10.2026) — die Lohnbuchhaltung pflegt die
//  Wochenstunden laut Vertrag (Stundenkonto, Entscheid des Inhabers: „ce
//  réglage est à laisser au Lohnmanager“; Recht lohn.vertragsstunden_pflegen,
//  Migration 20261028040000). Der Schirm (lohn/components/
//  VertragsWochenstunden.jsx) schreibt sd.vertragsWochenstunden in
//  app:stammdaten — die Feldprojektion von 20261028020400 kannte das Feld
//  nicht, es fiel in „rest“ = Gruppe stamm (Plan/Verwaltung): der Server wies
//  die Lohnbuchhaltung ab, Einsatzleitung und Verwaltung hätten es schreiben
//  können.
//
//  Spielt die Basis OHNE die Migration (das Rot, gemessen) und MIT ihr.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { setzen, lesen, aendern } from "./_ma-schreiben.js";
import { r32Base, PROFILE, ok, abgewiesen } from "./_r32.js";

const MIGRATION = "20261029110200_r33_vertragswochenstunden_lohn.sql";
const SD = () => ({
  firma: "Josan", schreibrechte: {}, kunden: ["Kunde A"],
  mitarbeiter: [{ id: "anna-a", name: "Anna Arndt", tel: "1", vertrag: "vollzeit" }],
  austritte: {}, vertragStunden: 40, vertragsWochenstunden: { "anna-a": [{ ab: "2026-10-01", stunden: 40 }] },
});
const setzeWochen = (s) => ({ ...s, vertragsWochenstunden: { "anna-a": [{ ab: "2026-10-01", stunden: 40 }, { ab: "2026-11-01", stunden: 30 }] } });
const HALTEN = ["master", "chefin", "lohn"];

let vorher, nachher;
beforeAll(async () => {
  vorher = await r32Base({ ohne: [MIGRATION] });
  nachher = await r32Base();
}, 600000);
afterAll(async () => { if (vorher) await vorher.close(); if (nachher) await nachher.close(); });

describe("R3.3 E2 · vertragsWochenstunden gehört der Lohn-Gruppe", () => {
  it("das Rot von vorher: die Lohnbuchhaltung wird abgewiesen, die Einsatzleitung nicht", async () => {
    await setzen(vorher, "app:stammdaten", SD());
    abgewiesen(await aendern(vorher, "lohn", "app:stammdaten", setzeWochen), "lohn");
    await setzen(vorher, "app:stammdaten", SD());
    ok(await aendern(vorher, "einsatzleiter", "app:stammdaten", setzeWochen), "einsatzleiter");
  });

  for (const p of PROFILE) {
    const soll = HALTEN.includes(p);
    it(`${p} · Wochenstunden laut Vertrag setzen → ${soll ? "passe" : "refusé"}`, async () => {
      await setzen(nachher, "app:stammdaten", SD());
      const r = await aendern(nachher, p, "app:stammdaten", setzeWochen);
      if (!soll) { abgewiesen(r, p); expect((await lesen(nachher, "app:stammdaten")).value).toEqual(SD()); return; }
      ok(r, p);
      expect((await lesen(nachher, "app:stammdaten")).value).toEqual(setzeWochen(SD()));
    });
  }

  it("die Lohnbuchhaltung aus einem veralteten Stand: nur ihr Feld zieht, die Fiche der Basis bleibt", async () => {
    const basis = { ...SD(), mitarbeiter: [{ id: "anna-a", name: "Anna Arndt", tel: "99", vertrag: "vollzeit" }] };
    await setzen(nachher, "app:stammdaten", basis);
    ok(await aendern(nachher, "lohn", "app:stammdaten", () => setzeWochen(SD())), "lohn");
    expect((await lesen(nachher, "app:stammdaten")).value).toEqual(setzeWochen(basis));
  });
});
