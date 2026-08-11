// ============================================================
//  11.08 · DÉFAUT n°78 — LA SAISIE MANUELLE EN DOUBLE N'ÉTAIT JAMAIS VUE.
//
//  `doppelVerdacht` rapprochait uniquement des positions VENUES D'UN MODULE :
//  ses trois passes s'appuient sur `quelle`/`quelleId` et écartent d'emblée
//  ce qui n'en a pas — « identité incomplète : rien à jurer ».
//
//  Prudence juste, mais elle laissait dehors le double comptage le PLUS
//  banal : quelqu'un saisit deux fois la même facture à la main.
//
//  Mesuré à l'écran : deux coûts `fremdleistung` de 777,00 €, même date, même
//  libellé, saisis coup sur coup dans Kostenmodell. Le cockpit n'a rien dit,
//  et les 1554 € sont partis dans la répartition comme deux charges
//  distinctes.
//
//  C'est un SOUPÇON, pas une certitude : une maison peut réellement payer
//  deux fois le même montant le même jour. On montre — on ne supprime pas.
// ============================================================
import { describe, it, expect } from "vitest";
import { doppelVerdacht } from "../wirtschaft.js";

const hand = (o) => ({ id: o.id, kategorie: "fremdleistung", betrag: 777,
  datum: "2026-08-07", bezeichnung: "TESTLAUF-8-doppel", ...o });

const typen = (positionen) => doppelVerdacht(positionen).map((x) => x.typ);

describe("n°78 · deux saisies manuelles identiques se signalent", () => {
  it("① le défaut, reproduit : sans source, les anciennes passes se taisent", () => {
    // Les trois passes historiques exigent toutes `quelle`/`quelleId`.
    const alt = doppelVerdacht([hand({ id: "a" }), hand({ id: "b" })])
      .filter((x) => x.typ !== "gleiche_handerfassung");
    expect(alt, "aucune des passes d'origine ne pouvait juger").toEqual([]);
  });

  it("② …et la nouvelle passe, elle, les voit", () => {
    expect(typen([hand({ id: "a" }), hand({ id: "b" })]))
      .toContain("gleiche_handerfassung");
  });

  it("③ le texte nomme le montant, le nombre et le jour", () => {
    const v = doppelVerdacht([hand({ id: "a" }), hand({ id: "b" })])
      .find((x) => x.typ === "gleiche_handerfassung");
    expect(v.text).toContain("777");
    expect(v.text).toContain("2×");
    expect(v.text).toContain("2026-08-07");
    expect(v.text, "un soupçon, pas un verdict").toContain("doppelt?");
    expect(v.positionen.sort()).toEqual(["a", "b"]);
  });

  it("④ une seule saisie ne déclenche rien", () => {
    expect(typen([hand({ id: "a" })])).toEqual([]);
  });

  it("⑤ un montant DIFFÉRENT le même jour n'est pas un double", () => {
    expect(typen([hand({ id: "a" }), hand({ id: "b", betrag: 778 })]))
      .not.toContain("gleiche_handerfassung");
  });

  it("⑥ un autre JOUR non plus — deux loyers mensuels ne sont pas un double", () => {
    expect(typen([hand({ id: "a" }), hand({ id: "b", datum: "2026-09-07" })]))
      .not.toContain("gleiche_handerfassung");
  });

  it("⑦ un libellé différent non plus : deux achats du même prix arrivent", () => {
    expect(typen([hand({ id: "a" }), hand({ id: "b", bezeichnung: "Anderes" })]))
      .not.toContain("gleiche_handerfassung");
  });

  it("⑧ ce qui VIENT d'un module reste jugé par les passes d'origine", () => {
    // On ne double pas le signalement : une position avec source ne passe
    // jamais par la nouvelle passe.
    const avecQuelle = [
      hand({ id: "a", quelle: "kraftstoff", quelleId: "t1" }),
      hand({ id: "b", quelle: "kraftstoff", quelleId: "t1" })];
    expect(typen(avecQuelle)).not.toContain("gleiche_handerfassung");
  });

  it("⑨ un montant nul n'est pas un double comptage", () => {
    expect(typen([hand({ id: "a", betrag: 0 }), hand({ id: "b", betrag: 0 })]))
      .not.toContain("gleiche_handerfassung");
  });

  it("⑩ trois fois la même saisie se disent trois, pas deux", () => {
    const v = doppelVerdacht([hand({ id: "a" }), hand({ id: "b" }), hand({ id: "c" })])
      .find((x) => x.typ === "gleiche_handerfassung");
    expect(v.positionen).toHaveLength(3);
    expect(v.text).toContain("3×");
  });
});
