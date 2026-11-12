// ============================================================
//  11.08 · DÉFAUT n°72 — LE MONTANT « APRÈS RETENUES » N'EN CONNAISSAIT
//  QU'UNE SEULE.
//
//  le propriétaire, en mesurant S-108 : « que ce soit le carburant ou le Vorschuss ?
//  où est-ce que c'est coupé ? » — puis sa décision : « on doit voir le
//  montant général et le montant avec les Abzüge ».
//
//  Les deux retenues sont coupées au MÊME endroit, l'onglet Abzüge du module
//  Lohn. `lohnZeilenAus` construit d'ailleurs les deux, ligne par ligne :
//  `vorschussOffen` ET `kraftstoffAbzugOffen`. Mais la simulation ne
//  déduisait que la première :
//
//      auszahlung: R2(brutto - vorschuesse)
//
//  Un Mitarbeiter avec une retenue carburant lisait donc une
//  « voraussichtliche Auszahlung » TROP HAUTE — et c'est le seul chiffre de
//  l'app qui prétend dire ce qui sera réellement versé.
//
//  Même famille que le n°31 et le n°52 : *une valeur construite, et personne
//  pour la consommer.*
// ============================================================
import { describe, it, expect } from "vitest";
import { lohnSimulation } from "../pruefassistent.js";

const zeile = (o = {}) => ({ name: "MA-01", brutto: 1000, stunden: 40,
  vorschussOffen: 0, kraftstoffAbzugOffen: 0, schichten: [], ...o });

describe("n°72 · la Auszahlung retire TOUTES les retenues", () => {
  it("① un Vorschuss seul se déduit — comme avant", () => {
    const s = lohnSimulation({ zeilen: [zeile({ vorschussOffen: 300 })] });
    expect(s.auszahlung).toBe(700);
  });

  it("② une retenue carburant SEULE se déduit aussi — le défaut, reproduit", () => {
    const s = lohnSimulation({ zeilen: [zeile({ kraftstoffAbzugOffen: 120 })] });
    expect(s.auszahlung, "l'ancien calcul rendait 1000 — 120 € de trop").toBe(880);
  });

  it("③ les deux ensemble s'additionnent", () => {
    const s = lohnSimulation({ zeilen: [zeile({ vorschussOffen: 300, kraftstoffAbzugOffen: 120 })] });
    expect(s.abzuege).toBe(420);
    expect(s.auszahlung).toBe(580);
  });

  it("④ chaque retenue reste NOMMÉE — un total ne dit pas d'où il vient", () => {
    const s = lohnSimulation({ zeilen: [zeile({ vorschussOffen: 300, kraftstoffAbzugOffen: 120 })] });
    expect(s.vorschuesse).toBe(300);
    expect(s.kraftstoff).toBe(120);
  });

  it("⑤ sans retenue, la Auszahlung égale le Brutto", () => {
    const s = lohnSimulation({ zeilen: [zeile()] });
    expect(s.abzuege).toBe(0);
    expect(s.auszahlung).toBe(s.brutto);
  });

  it("⑥ plusieurs Mitarbeiter : les retenues se cumulent sur le mois", () => {
    const s = lohnSimulation({ zeilen: [
      zeile({ vorschussOffen: 300 }),
      zeile({ name: "MA-02", kraftstoffAbzugOffen: 50 }),
    ] });
    expect(s.brutto).toBe(2000);
    expect(s.abzuege).toBe(350);
    expect(s.auszahlung).toBe(1650);
  });

  it("⑦ le Brutto ne bouge pas — c'est le montant GÉNÉRAL, il doit rester lisible", () => {
    const s = lohnSimulation({ zeilen: [zeile({ vorschussOffen: 300, kraftstoffAbzugOffen: 120 })] });
    expect(s.brutto, "les deux montants coexistent, on n'en cache aucun").toBe(1000);
  });
});
