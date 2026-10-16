// ============================================================
//  BUGS-947 · L13 · S189-4 (HIGH) — LE ZERO QUI PASSAIT POUR UNE MESURE.
//
//  `abschlussBild` chiffrait par `R2(x)` = `Math.round((+x||0)*100)/100`.
//  « 1.150,50 » comme « 1150,50 » donnent `+x = NaN`, donc 0, donc
//  `messbar: true` — et `befundAbschliessen` enregistrait 0 € comme
//  resultat d'apres, sans un mot d'erreur.
//
//  LA REGLE : une absence et un zero ne disent pas la meme chose. Ce qui
//  n'est pas un nombre rend `null`, jamais 0.
// ============================================================
import { describe, it, expect } from "vitest";
import { abschlussBild } from "../../../modules/statistik/wirtschaft.js";
// L13 — l analyseur a demenage dans `lib/format.js` : une seule lecture.
import { zahlAusDe } from "../../../lib/format.js";

describe("zahlAusDe — un nombre allemand se lit avec un analyseur", () => {
  it("lit les deux ecritures du meme montant", () => {
    expect(zahlAusDe("1.150,50")).toBe(1150.5);
    expect(zahlAusDe("1150,50")).toBe(1150.5);
    expect(zahlAusDe("1 150,50")).toBe(1150.5);
  });

  it("un point SEUL separateur decimal reste une decimale", () => {
    expect(zahlAusDe("1.5")).toBe(1.5);
    expect(zahlAusDe("1500.50")).toBe(1500.5);
  });

  it("des points en groupes de trois sont des milliers", () => {
    expect(zahlAusDe("1.200")).toBe(1200);
    expect(zahlAusDe("1.234.567")).toBe(1234567);
  });

  it("ce qui n'est pas un nombre rend null, JAMAIS 0", () => {
    for (const x of ["", "   ", "abc", "12,34,56", null, undefined, "-", NaN])
      expect(zahlAusDe(x)).toBe(null);
    expect(zahlAusDe("0")).toBe(0);
    expect(zahlAusDe("0,00")).toBe(0);
  });
});

describe("abschlussBild — « 1.150,50 » n'est plus zero", () => {
  it("le montant allemand entre comme sa valeur", () => {
    const b = abschlussBild({ vorher: -2400, nachher: "1.150,50" });
    expect(b.nachher).toBe(1150.5);
    expect(b.messbar).toBe(true);
  });

  it("sans separateur de milliers, le MEME resultat", () => {
    expect(abschlussBild({ vorher: -2400, nachher: "1150,50" }).nachher).toBe(1150.5);
  });

  it("un texte illisible n'est PAS mesurable — plus de zero enregistre", () => {
    const b = abschlussBild({ vorher: -2400, nachher: "ungefähr tausend" });
    expect(b.messbar).toBe(false);
    expect(b.nachher).toBe(null);
    expect(b.satz).toContain("Nachher noch nicht gemessen");
  });

  it("un vrai zero reste un vrai zero", () => {
    const b = abschlussBild({ vorher: -2400, nachher: "0" });
    expect(b.messbar).toBe(true);
    expect(b.nachher).toBe(0);
    expect(b.veraenderung).toBe(2400);
  });

  it("les nombres nus ne changent pas de sens", () => {
    const b = abschlussBild({ vorher: -2400, nachher: -1440 });
    expect(b).toMatchObject({ vorher: -2400, nachher: -1440, veraenderung: 960, messbar: true });
  });
});
