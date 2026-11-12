// ============================================================
//  AUDIT MÉTIER 12.11.2026 · FAUTE-lohn-02 (M1.ba-17) — BANC ROUGE, ne corrige rien.
//  Planung (PlanEdit, panneau « frei » d'un jour) : chaque candidat porte son taux « 18,50 €/h »
//  et la bande du jour la somme « 💶 Team … € » — SANS garde de rôle. Le bandeau de semaine, lui,
//  est réservé par `rechtOderStandard("sonder.plan_lohnschaetzung", drole, ["master","chefin"])`,
//  avec la note « G40 Wilfrid 09.11 : EL sans salaires ». Les taux viennent de `rateFor(data.stammdaten…)`,
//  donc s'affichent dès que `stammdaten.loehne` arrive chez un profil (bloc app:stammdaten encore
//  porteur de taux : `verschmelzen` le garde tel quel quand `ls` est null, lohnsaetze.js:143).
//  Attendu : la même garde que le bandeau (ou darfLohnsaetze) avant d'afficher un taux individuel.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { verschmelzen } from "../../lib/lohnsaetze.js";
import { rateFor, normSd } from "../../lib/lohn.js";

const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
const GARDE = /plan_lohnschaetzung|darfLohnsaetze|siehtLohnJePerson|geldSicht/;
const bedingung = (marke) => { const i = APP.indexOf(marke); return i < 0 ? null : APP.slice(Math.max(0, i - 40), i + marke.length + 120); };

describe("FAUTE-lohn-02 · Planung : taux individuels et coût d'équipe affichés sans droit", () => {
  it("le chemin des données : sans droit (ls = null), un bloc porteur de taux les rend tels quels", () => {
    const blob = { mitarbeiter: [{ id: "a-1", name: "Fiktiv A" }], loehne: { "a-1": { std: 18.5 } } };
    const sd = normSd(verschmelzen(blob, null));
    expect(rateFor(sd, "a-1", null, new Date("2026-11-10T12:00:00"))).toBeGreaterThan(0);
  });
  it("le bandeau de semaine est gardé (G40 : EL sans salaires)", () => {
    expect(APP).toMatch(/rechtOderStandard\("sonder\.plan_lohnschaetzung",drole\|\|"",\["master","chefin"\]/);
  });
  it("le taux par candidat ({euro(satz)}/h) est gardé comme le bandeau", () => {
    const b = bedingung("{satz>0&&");
    expect(b).not.toBeNull();
    expect(b).toMatch(GARDE);
  });
  it("le coût d'équipe du jour (💶 Team) est gardé comme le bandeau", () => {
    const b = bedingung("{teamKost>0&&");
    expect(b).not.toBeNull();
    expect(b).toMatch(GARDE);
  });
});
