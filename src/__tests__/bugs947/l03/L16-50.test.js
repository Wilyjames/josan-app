// BUGS-947 / L03 — DEFAUT 50 (route par le lot L16)
// « storniert » EN MINUSCULES ETAIT PAYE AU SALARIE ET FACTURE AU CLIENT.
//
// `statusWirkung` comparait la CASSE EXACTE, et `clean` (format.js) ne touche
// pas a la casse. Un classeur ou un import qui ecrit « storniert »,
// « STORNIERT » ou « Ausfallschicht Bezahlt » tombait dans la branche finale
// et rendait `{zaehlt:true, lohn:true, zuschl:true, fuel:true}` : une
// prestation ANNULEE etait payee, facturee et comptee en carburant — dans les
// deux sens de la caisse — parce qu un mot avait perdu sa majuscule. Aucun
// controle ne l attrapait : le chiffre est plausible, c est une Schicht
// normale de plus.
//
// LE COMPTE A LA MAIN : une Schicht annulee de 8 h a 14,00 EUR vaut 112,00 EUR
// de Grundlohn. Avec le defaut, c est 112,00 EUR verses pour un service qui n a
// pas eu lieu, plus le carburant et le poste d erlos cote client.
import { describe, it, expect } from "vitest";
import { statusWirkung, lohnVoll } from "../../../lib/lohn.js";

const ANNULE = { zaehlt: false, lohn: false, zuschl: false, fuel: false, pending: false, label: "Storniert" };

describe("Defaut 50 — la casse du statut ne decide pas d un euro", () => {
  it("les trois graphies de « Storniert » rendent le MEME verdict", () => {
    for (const graphie of ["Storniert", "storniert", "STORNIERT", "  storniert  ", "StOrNiErT"]) {
      expect(statusWirkung(graphie), graphie).toEqual(ANNULE);
    }
  });

  it("le libelle rendu reste celui de la maison, pas la casse de l entree", () => {
    expect(statusWirkung("STORNIERT").label).toBe("Storniert");
  });

  it("« Ausfallschicht unbezahlt » ne se paie pas, quelle que soit la casse", () => {
    for (const g of ["Ausfallschicht unbezahlt", "ausfallschicht unbezahlt", "AUSFALLSCHICHT UNBEZAHLT"]) {
      expect(statusWirkung(g).lohn, g).toBe(false);
      expect(statusWirkung(g).zaehlt, g).toBe(false);
    }
  });

  it("la graphie des classeurs « Ausfallschicht nicht bezahlt » ne se paie pas non plus", () => {
    // excel.js la traduit a l IMPORT, mais une donnee entree par une autre
    // porte ne passe pas par la : elle tombait dans la branche qui paie TOUT.
    const w = statusWirkung("Ausfallschicht nicht bezahlt");
    expect(w.lohn).toBe(false);
    expect(w.zuschl).toBe(false);
    expect(w.fuel).toBe(false);
    expect(w.label).toBe("Ausfall · unbezahlt");
  });

  it("« Ausfallschicht bezahlt » garde son Grundlohn et perd ses majorations", () => {
    for (const g of ["Ausfallschicht bezahlt", "ausfallschicht bezahlt"]) {
      expect(statusWirkung(g), g).toEqual({
        zaehlt: true, lohn: true, zuschl: false, fuel: false, pending: false, label: "Ausfall · bezahlt",
      });
    }
  });

  it("« Ausfallschicht » seul reste une decision OUVERTE", () => {
    expect(statusWirkung("ausfallschicht").pending).toBe(true);
    expect(statusWirkung("ausfallschicht").lohn).toBe(false);
  });

  it("un statut normal paie toujours", () => {
    for (const g of ["", "Erfolgreich", "Problem"]) {
      expect(statusWirkung(g).lohn, g).toBe(true);
      expect(statusWirkung(g).zuschl, g).toBe(true);
    }
  });

  it("et la paie elle-meme ne verse plus un euro sur « storniert »", () => {
    const sd = {
      mitarbeiter: [{ id: "ma-p50", name: "P-Anna Muster" }],
      loehne: { "ma-p50": { std: 14 } },
    };
    const e = { name: "P-Anna Muster", funktion: "100 SI", von: "08:00", bis: "16:00", net: 480, status: "storniert" };
    const L = lohnVoll(sd, e, "2026-10-07", null);
    expect(L.grund).toBe(0);
    expect(L.total).toBe(0);
    // Et le temoin positif : la meme Schicht non annulee vaut 8 h × 14,00 EUR.
    const ok = lohnVoll(sd, { ...e, status: "Erfolgreich" }, "2026-10-07", null);
    expect(ok.grund).toBeCloseTo(112, 10);
  });
});
