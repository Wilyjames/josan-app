// ============================================================
//  12.08 · DÉFAUT n°100 — LE PANNEAU QUI ARGUMENTE EN EUROS DISAIT ZÉRO.
//
//  Mesuré à l'écran sur FINALTEST-UK-01, contrat ACTIF de 3 000 €/Monat :
//
//      MIETE GESAMT / MONAT   3000,00 €        ← passe par sollKostenMonat
//      LEERSTAND              2491,94 €        ← idem
//      KOSTET FÜR NICHTS      « 3/12 geplant — 0,00 € je Kopf »   ← lisait
//                                                `u.kostenMonat` en direct
//
//  Or `kostenMonat` n'est renseignable QU'À LA CRÉATION : la carte d'une
//  maison existante n'offre que statut, km, einquartieren, Zahlung, Löschen.
//  Le loyer se saisit donc par un Vertrag — et le seul panneau dont
//  l'argument EST l'argent affichait zéro.
//
//  Une alerte qui chiffre à 0 € ne se lit pas comme une alerte : elle se lit
//  comme « ça ne coûte rien ». C'est l'inverse de ce qu'elle veut dire.
//
//  Cinq lecteurs vivaient sur `kostenMonat` : kostenJeKopf, verschwendung,
//  zahlungsStand, unterkunftImpakt, sollKostenMonat. Ils passent tous par
//  `monatsKostenAm`. Le repli legacy reste — une base sans contrat ne perd
//  rien — mais il n'est plus la porte d'entrée de personne.
// ============================================================
import { describe, it, expect } from "vitest";
import { monatsKostenAm, kostenJeKopf, verschwendung, zahlungsStand,
  unterkunftImpakt, sollKostenMonat } from "../logic.js";

const HEUTE = "2026-08-12";
const UK = { id: "u1", name: "FINALTEST-UK-01", plaetze: 12, kostenMonat: 0, status: "Aktiv" };
const ZUO = [{ id: "z1", unterkunftId: "u1", baustelle: "BAU-1",
  von: "2026-08-11", bis: "", geplant: 3, tatsaechlich: 0, beendet: false }];
const VERTRAG = [{ id: "v1", unterkunftId: "u1", partner: "FINALTEST-VERMIETER-01",
  von: "2026-08-01", bis: "", betrag: 3000, nebenkosten: 0, status: "Aktiv" }];

describe("n°100 · le contrat fait le prix, partout ou nulle part", () => {
  it("① le cas du défaut : 3 000 € au contrat, 0 € dans `kostenMonat`", () => {
    expect(UK.kostenMonat, "le champ legacy est vide — et non renseignable").toBe(0);
    expect(monatsKostenAm(UK, VERTRAG, HEUTE)).toBe(3000);
    expect(monatsKostenAm(UK, null, HEUTE), "sans contrat : le repli legacy").toBe(0);
  });

  it("② « je Kopf » cesse d'annoncer zéro sur une maison à 3 000 €", () => {
    expect(kostenJeKopf(UK, HEUTE, ZUO), "l'ancien chemin, pour mémoire").toBe(0);
    expect(kostenJeKopf(UK, HEUTE, ZUO, VERTRAG), "3000 / 3 têtes").toBe(1000);
  });

  it("③ le panneau « kostet für nichts » chiffre enfin", () => {
    const f = verschwendung([UK], { datum: HEUTE, zuordnungen: ZUO, vertraege: VERTRAG })
      .find((x) => x.typ === "unterbelegt");
    expect(f.kostenJeKopf).toBe(1000);
    expect(f.text).toContain("1.000,00 € je Kopf");
    expect(f.text, "et le n°97 tient toujours").toContain("3/12 geplant");
  });

  it("④ une maison VIDE et payée : le montant est celui du contrat", () => {
    const f = verschwendung([UK], { datum: HEUTE, vertraege: VERTRAG })
      .find((x) => x.typ === "leer");
    expect(f.kostenMonat).toBe(3000);
    expect(f.text).toContain("3.000,00 €/Monat für niemanden");
  });

  it("⑤ quand des mois existent, leur Soll vaut le CONTRAT, pas le champ mort", () => {
    // Une maison où quelqu'un a dormi : ses mois de vie sont connus.
    const bewohnt = { ...UK, belegungen: [{ id: "b1", name: "MA-07", von: "2026-08-01", bis: "" }] };
    const ohne = zahlungsStand(bewohnt, "2026-08", []);
    expect(ohne.summeOffen, "sans contrat, `kostenMonat` vaut 0 : rien à réclamer").toBe(0);

    const mit = zahlungsStand(bewohnt, "2026-08", [], VERTRAG);
    expect(mit.zeilen).toHaveLength(1);
    expect(mit.zeilen[0].soll, "l'attendu du mois vient du contrat").toBe(3000);
    expect(mit.summeOffen, "3 000 € dus, rien de payé").toBe(3000);
  });

  it("⑤bis on n'invente PAS une dette que personne n'a planifiée", () => {
    // Sans date de vie legacy et sans plan d'échéances généré (le bouton
    // « Zahlungsplan bis heute » est un ACTE), il n'y a aucune ligne — et
    // c'est voulu. Réclamer d'office serait l'erreur inverse du n°100 :
    // afficher un chiffre que personne n'a décidé.
    const stand = zahlungsStand(UK, "2026-08", [], VERTRAG);
    expect(stand.zeilen, "aucun mois de vie connu").toHaveLength(0);
    expect(stand.summeOffen).toBe(0);
  });

  it("⑥ l'Impakt compte le même loyer que le reste de l'écran", () => {
    const i = unterkunftImpakt([UK], HEUTE, ZUO, VERTRAG);
    expect(i.gesamtMiete).toBe(3000);
  });

  it("⑦ Nebenkosten comprises — c'est ce que promet l'aide de l'écran", () => {
    const v = [{ ...VERTRAG[0], betrag: 3000, nebenkosten: 150 }];
    expect(monatsKostenAm(UK, v, HEUTE)).toBe(3150);
    expect(sollKostenMonat(UK, v, "2026-08"), "la même porte").toBe(3150);
  });

  it("⑧ un contrat BEENDET ne facture plus rien", () => {
    const v = [{ ...VERTRAG[0], status: "Beendet" }];
    expect(monatsKostenAm(UK, v, HEUTE)).toBe(0);
  });

  it("⑨ un contrat hors période ne facture pas non plus", () => {
    const v = [{ ...VERTRAG[0], von: "2026-09-01", bis: "2026-12-31" }];
    expect(monatsKostenAm(UK, v, HEUTE)).toBe(0);
    expect(monatsKostenAm(UK, v, "2026-09-15")).toBe(3000);
  });

  it("⑩ le repli legacy survit — aucune base ancienne ne perd son loyer", () => {
    const alt = { ...UK, kostenMonat: 1200 };
    expect(monatsKostenAm(alt, [], HEUTE)).toBe(1200);
    expect(kostenJeKopf(alt, HEUTE, ZUO, []), "1200 / 3").toBe(400);
    // …et le contrat l'emporte dès qu'il existe.
    expect(monatsKostenAm(alt, VERTRAG, HEUTE)).toBe(3000);
  });
});

// 04.11.2026 · AUD-D17-301 (Business-Audit, lot C) — `euro()` écrit désormais le format
// allemand avec point de milliers (« 1.234,56 € », lib/format.js) : les montants attendus de
// quatre chiffres et plus de ce banc sont réécrits sous cette forme ; la garde (virgule
// décimale, deux décimales, même arrondi) reste entière.
