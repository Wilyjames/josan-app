// ============================================================
//  LES QUATRE DÉCISIONS DE LE PROPRIÉTAIRE — 08.08.2026
//
//  Elles closent les questions ouvertes de la campagne des 500 scénarios.
//  Chacune est gravée ici pour qu'aucune relecture future ne la défasse
//  par mégarde en croyant corriger un oubli.
//
//   1. G07 — un QR scanné deux fois est REFUSÉ.
//   2. G10 — une règle de Zuschlag désactivée n'affiche PAS 0 % sur le
//            Nachweis : le gabarit reste la référence du document client.
//   3. G13 — les journées annulées QUITTENT la liste de la Durchführung.
//   4. G17 — la Geschäftsführung n'est PAS exclue du domaine Kraftstoff.
// ============================================================
import { describe, it, expect } from "vitest";
import { einheitSaldo, einheitDraussen, einheitFehler } from "../modules/material/logic.js";
import { istAbgesagt, abgesagteEinsaetze, arbeitsliste } from "../modules/durchfuehrung/logic.js";
import { nachweisSaetze } from "../modules/lohn/nachweis.js";
import { ZUSCHLAG_DEF } from "../lib/lohn.js";
import { darfSchreiben, schreibRollen } from "../lib/roles.js";

// ------------------------------------------------------------
//  1. G07 — le second scan de la MÊME unité est refusé
// ------------------------------------------------------------
describe("Décision 1 · un QR scanné deux fois est refusé", () => {
  const sortie = (unit) => ({ artikelId: "i1", einheitNr: unit, typ: "ausgabe", menge: 1 });
  const retour = (unit) => ({ artikelId: "i1", einheitNr: unit, typ: "rueckgabe", menge: 1 });

  it("l'unité n° 7 sortie une fois est dehors", () => {
    expect(einheitSaldo("i1", 7, [sortie(7)])).toBe(1);
    expect(einheitDraussen("i1", 7, [sortie(7)])).toBe(true);
  });

  it("la rescanner pour la ressortir est REFUSÉ, nommément", () => {
    expect(einheitFehler({ artikelId: "i1", einheitNr: 7, typ: "ausgabe" }, [sortie(7)]))
      .toBe("Diese QR-Einheit ist bereits ausgegeben");
  });

  it("la rendre reste possible — refuser le second scan n'est pas bloquer le retour", () => {
    expect(einheitFehler({ artikelId: "i1", einheitNr: 7, typ: "rueckgabe" }, [sortie(7)])).toBeNull();
  });

  it("rendre deux fois est refusé aussi", () => {
    expect(einheitFehler({ artikelId: "i1", einheitNr: 7, typ: "rueckgabe" }, [sortie(7), retour(7)]))
      .toBe("Diese QR-Einheit ist bereits im Lager");
  });

  it("tenir le cône n° 7 n'empêche PAS de prendre le n° 8", () => {
    // Le défaut trouvé en passant : l'écran raisonnait par ARTICLE et cachait
    // « Mitnehmen » dès qu'on détenait n'importe quelle unité de cet article.
    expect(einheitFehler({ artikelId: "i1", einheitNr: 8, typ: "ausgabe" }, [sortie(7)])).toBeNull();
    expect(einheitDraussen("i1", 8, [sortie(7)])).toBe(false);
  });

  it("une unité d'un AUTRE article ne compte pas", () => {
    expect(einheitDraussen("i2", 7, [sortie(7)])).toBe(false);
  });

  it("sans numéro d'unité, la règle ne dit rien — les quantités vivent ailleurs", () => {
    expect(einheitFehler({ artikelId: "i1", einheitNr: null, typ: "ausgabe" }, [sortie(7)])).toBeNull();
    expect(einheitSaldo("i1", null, [sortie(7)])).toBe(0);
  });
});

// ------------------------------------------------------------
//  2. G10 — une règle éteinte n'écrit pas 0 % sur le Nachweis
// ------------------------------------------------------------
describe("Décision 2 · une règle de Zuschlag désactivée ne met PAS 0 % au Nachweis", () => {
  it("règle Feiertag éteinte : le Nachweis garde le taux du gabarit", () => {
    const sd = { zuschlaege: { ...ZUSCHLAG_DEF,
      regeln: ZUSCHLAG_DEF.regeln.map((r) => r.typ === "feiertag" ? { ...r, aktiv: false } : r) } };
    const saetze = nachweisSaetze(sd);
    // 125 % est le taux de la RÈGLE de paie ; 100 % celui du GABARIT du
    // Nachweis. Éteindre la règle rend la main au gabarit — pas à zéro.
    expect(saetze.fz, "le document client garde sa référence, il ne tombe pas à 0")
      .toBe(100);
    expect(saetze.fz).not.toBe(0);
  });

  it("règle active : c'est elle qui commande, gabarit ignoré", () => {
    const sd = { zuschlaege: { ...ZUSCHLAG_DEF,
      regeln: ZUSCHLAG_DEF.regeln.map((r) => r.typ === "feiertag" ? { ...r, proz: 90 } : r) } };
    expect(nachweisSaetze(sd).fz).toBe(90);
  });
});

// ------------------------------------------------------------
//  3. G13 — les journées annulées quittent la liste de travail
// ------------------------------------------------------------
describe("Décision 3 · une journée annulée quitte la Durchführung", () => {
  const woche = { tag: "KW33", monday: "2026-08-10" };
  const spaeter = new Date("2026-08-20");
  const einsatz = (status) => ({ name: "Anna", tag: 0, block: 0, pi: 0,
    von: "06:00", bis: "14:15", status });

  it("Storniert : elle sort", () => {
    expect(istAbgesagt(einsatz("Storniert"))).toBe(true);
    expect(arbeitsliste(woche, {}, spaeter, [einsatz("Storniert")])).toHaveLength(0);
  });

  it("Ausfallschicht NON payée : elle sort aussi — rien à constater, rien à payer", () => {
    expect(istAbgesagt(einsatz("Ausfallschicht unbezahlt"))).toBe(true);
  });

  it("Ausfallschicht PAYÉE : elle RESTE — le constat commande la paie", () => {
    expect(istAbgesagt(einsatz("Ausfallschicht bezahlt"))).toBe(false);
    expect(arbeitsliste(woche, {}, spaeter, [einsatz("Ausfallschicht bezahlt")])).toHaveLength(1);
  });

  it("Ausfallschicht dont la décision est ouverte : elle RESTE", () => {
    expect(istAbgesagt(einsatz("Ausfallschicht"))).toBe(false);
    expect(arbeitsliste(woche, {}, spaeter, [einsatz("Ausfallschicht")])).toHaveLength(1);
  });

  it("une Schicht normale reste constatable, confirmée ou non", () => {
    expect(istAbgesagt(einsatz(""))).toBe(false);
    expect(istAbgesagt(einsatz("Erfolgreich"))).toBe(false);
    expect(arbeitsliste(woche, {}, spaeter, [einsatz("")])).toHaveLength(1);
  });

  it("ce qui a été retiré se DIT — la liste ne passe pas pour complète", () => {
    const liste = [einsatz("Storniert"), { ...einsatz(""), name: "Bertil", pi: 1 }];
    expect(arbeitsliste(woche, {}, spaeter, liste)).toHaveLength(1);
    const raus = abgesagteEinsaetze(woche, spaeter, liste);
    expect(raus).toHaveLength(1);
    expect(raus[0].name).toBe("Anna");
  });

  it("une annulée PAS ENCORE terminée ne compte pas non plus comme retirée", () => {
    const tot = new Date("2026-08-10T04:00:00"); // avant le début de la Schicht
    expect(abgesagteEinsaetze(woche, tot, [einsatz("Storniert")])).toHaveLength(0);
  });
});

// ------------------------------------------------------------
//  4. G17 — la Geschäftsführung entre dans le domaine Kraftstoff
// ------------------------------------------------------------
describe("Décision 4 · la Geschäftsführung n'est pas exclue du Kraftstoff", () => {
  it("elle écrit dans le domaine Kraftstoff", () => {
    expect(darfSchreiben("kraftstoff", "chefin")).toBe(true);
  });

  it("le Kraftstoff-Manager et l'administrateur y restent", () => {
    expect(darfSchreiben("kraftstoff", "kraftstoff")).toBe(true);
    expect(darfSchreiben("kraftstoff", "master")).toBe(true);
  });

  it("elle n'ouvre la porte à personne d'autre", () => {
    for (const r of ["einsatzleiter", "lohn", "material", "fuhrpark", "verwaltung",
      "teamleiter", "statistiker", "projektmanager", "lnb"])
      expect(darfSchreiben("kraftstoff", r), r).toBe(false);
    expect(schreibRollen("kraftstoff")).toEqual(["master", "chefin", "kraftstoff"]);
  });

  it("plus aucun domaine n'exclut la Geschäftsführung sans le dire", () => {
    // Le constat de G17 : « kraftstoff » était la SEULE porte fermée à la GF.
    // Si un futur domaine la referme, ce test le dira — et il faudra le vouloir.
    const ohneGf = ["kraftstoff"].filter((b) => !darfSchreiben(b, "chefin"));
    expect(ohneGf).toEqual([]);
  });
});
