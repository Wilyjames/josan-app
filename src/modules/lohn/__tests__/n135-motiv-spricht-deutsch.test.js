// ============================================================
//  14.08 · DÉFAUT n°135 — LE MOTIF PARLAIT UNE AUTRE LANGUE QUE SON TABLEAU.
//
//  Mesuré au TEST 27, en production, sur `T4-MA-STORNO` (contrat Teilzeit
//  80 h, 7,5 h faites en août). Ligne du AZK-Journal, telle qu'affichée :
//
//    DATUM   BEWEGUNG    STD.    GRUND                                SALDO
//    2026-08 AZK Abbau   −72,5   Ist 7.5 h unter Soll 80 h (Vertrag)  0 → −72,5
//                        ^^^^^        ^^^
//                        virgule      POINT
//
//  Le même nombre d'heures s'écrit « 7,5 » dans sa colonne et « 7.5 » dans le
//  motif, à deux colonnes d'écart, sur la même ligne. Les colonnes passent par
//  le formateur de l'écran (`toLocaleString("de-DE")`) ; le motif est la seule
//  chose que le CALCUL écrit en toutes lettres, et il interpolait le nombre brut.
//
//  Sur un Stundenzettel allemand, le point décimal n'est pas une coquille :
//  c'est un séparateur de milliers. « 7.5 h » se lit comme un autre nombre.
//  Le document part au Steuerberater — il doit être lisible sans traduction.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const SRC = readFileSync(new URL("../nachweis.js", import.meta.url), "utf8");

describe("n°135 · le motif du journal AZK écrit en allemand", () => {
  // 30.10.2026 · K1-AZK, FEHLER 6 (K3-PRÜFER-E #36 6525957829) : le motif nomme désormais la SOURCE du Soll —
  //  « (Vertrag) » comme avant, « (AZK-Einstellung) » quand le Lohnmanager l'a réglé. Le pin admet les deux
  //  écritures, et garde « (Vertrag) » comme mot par défaut ; ② et ③ restent inchangés.
  it("① les deux motifs passent par le formateur, plus par l'interpolation nue", () => {
    const quelle = String.raw`(?:\(Vertrag\)|\$\{sollWort\})`;
    expect(SRC, "l'Aufbau").toMatch(new RegExp(String.raw`grund: \`Ist \$\{hDe\(n\.azk\.ist\)\} h über Soll \$\{hDe\(n\.azk\.soll\)\} h ` + quelle + "`"));
    expect(SRC, "l'Abbau").toMatch(new RegExp(String.raw`grund: \`Ist \$\{hDe\(n\.azk\.ist\)\} h unter Soll \$\{hDe\(n\.azk\.soll\)\} h ` + quelle + "`"));
    if (SRC.includes("${sollWort}")) {   // la source du Soll : « (Vertrag) » par défaut ; A5 23.12 : sans contrat, « (Standard-Referenz) » comme le tableau du dessus
      expect(SRC).toMatch(/const sollWort = n\.azk\.sollQuelle === "azk-einstellung" \? "\(AZK-Einstellung\)" : n\.azk\.sollQuelle === "standard-referenz" \? "\(Standard-Referenz\)" : "\(Vertrag\)";/);
    }
  });

  it("② plus aucun nombre brut dans un motif de mouvement", () => {
    expect(SRC).not.toMatch(/grund: `Ist \$\{n\.azk\.ist\} h/);
    expect(SRC).not.toMatch(/h über Soll \$\{n\.azk\.soll\} h/);
    expect(SRC).not.toMatch(/h unter Soll \$\{n\.azk\.soll\} h/);
  });

  it("③ le formateur est celui de l'écran — une seule convention, pas deux", () => {
    expect(SRC).toMatch(/const hDe = \(x\) => R\(\+x \|\| 0\)\.toLocaleString\("de-DE"\)/);
  });
});

describe("n°135 · ce que le formateur rend, mesuré", () => {
  const R = (x) => Math.round(x * 100) / 100;
  const hDe = (x) => R(+x || 0).toLocaleString("de-DE");

  it("④ la virgule décimale, celle de la colonne d'à côté", () => {
    expect(hDe(7.5)).toBe("7,5");
    expect(hDe(72.5)).toBe("72,5");
  });

  it("⑤ un entier reste un entier — « 80 », pas « 80,0 »", () => {
    expect(hDe(80)).toBe("80");
    expect(hDe(0)).toBe("0");
  });

  it("⑥ une valeur illisible ne casse pas le motif d'un document officiel", () => {
    expect(hDe(undefined)).toBe("0");
    expect(hDe("abc")).toBe("0");
  });

  it("⑦ le motif complet, tel qu'il s'imprimera", () => {
    expect(`Ist ${hDe(7.5)} h unter Soll ${hDe(80)} h (Vertrag)`)
      .toBe("Ist 7,5 h unter Soll 80 h (Vertrag)");
  });
});
