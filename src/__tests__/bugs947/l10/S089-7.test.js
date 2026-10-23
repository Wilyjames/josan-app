// ============================================================
//  BUGS-947 / L10 · S089-7 — LA RELANCE DES 14 JOURS ARRIVAIT UN JOUR TROP
//  TARD QUAND UN CHANGEMENT D'HEURE S'ETAIT GLISSE ENTRE TEMPS.
//
//  Le fait : `(h - ab) / 86400000` ne compte pas des jours, il compte des
//  tranches de 24 heures. La nuit du passage a l'heure d'ete dure 23 heures :
//  `Math.floor` retranche alors un jour entier pendant la premiere heure qui
//  suit minuit. Mesure du rapport : `von` au 20.03.2026, l'instant au
//  03.04.2026 a 00h30 de Berlin — 13 jours au lieu de 14, donc l'etage qui
//  previent la Verwaltung et le Lohn (« passe deux semaines ce n'est plus un
//  oubli, c'est un dossier ») attendait encore.
//
//  Fixtures inventees, aucune donnee personnelle.
// ============================================================
import { describe, it, expect } from "vitest";
import { krankOhneAU } from "../../../modules/abwesenheit/logic.js";
import { berlinTageDiff } from "../../../lib/dates.js";

const ANTRAG = Object.freeze({ id: "AN-1", name: "Anna Beispiel", typ: "krank",
  status: "genehmigt", von: "2026-03-20", bis: "2026-03-24" });

// 00h30 a Berlin le 03.04.2026 (heure d'ete, UTC+2) : 22h30 UTC le 02.04.
const NACH_UMSTELLUNG = new Date("2026-04-02T22:30:00.000Z");

describe("S089-7 · des jours de calendrier, pas des tranches de 24 heures", () => {
  it("le cas mesure du rapport : quatorze jours, pas treize", () => {
    const [f] = krankOhneAU([ANTRAG], NACH_UMSTELLUNG);
    expect(f.tage).toBe(14);
    expect(f.stufe).toBeTruthy();
    expect(f.stufe.tage).toBe(14);
  });

  it("l'ancien calcul donnait bien treize", () => {
    const ab = new Date("2026-03-20T00:00:00");
    expect(Math.floor((NACH_UMSTELLUNG - ab) / 86400000)).toBe(13);
  });

  it("l'autorite de la maison compte la meme chose", () => {
    expect(berlinTageDiff("2026-03-20", NACH_UMSTELLUNG)).toBe(14);
  });

  it("les etages inferieurs restent justes, et au bon moment", () => {
    // Le 23.03.2026 Berlin est encore en heure d'hiver (UTC+1) : l'heure
    // d'ete ne commence que le 29.03. 23h30 UTC le 22 = 00h30 le 23.
    const le23 = new Date("2026-03-22T23:30:00.000Z");
    expect(krankOhneAU([ANTRAG], le23)[0].tage).toBe(3);
    const le20 = new Date("2026-03-19T23:30:00.000Z");  // 20.03 a 00h30 Berlin, UTC+1
    const f = krankOhneAU([ANTRAG], le20)[0];
    expect(f.tage).toBe(0);
    expect(f.stufe).toBeNull();
  });

  it("le compte apres la fin de l'arret suit la meme regle", () => {
    const [f] = krankOhneAU([ANTRAG], NACH_UMSTELLUNG);
    expect(f.tageNachEnde).toBe(berlinTageDiff("2026-03-24", NACH_UMSTELLUNG));
    expect(f.tageNachEnde).toBe(10);
  });

  it("un jour illisible ne devient pas zero jour de retard par accident", () => {
    const [f] = krankOhneAU([{ ...ANTRAG, von: "61005-02-" }], NACH_UMSTELLUNG);
    expect(f.tage).toBe(0);
    expect(f.stufe).toBeNull();
  });

  it("jamais de retard negatif : un arret qui commence demain n'a aucun retard", () => {
    const [f] = krankOhneAU([{ ...ANTRAG, von: "2026-05-01", bis: "2026-05-05" }], NACH_UMSTELLUNG);
    expect(f.tage).toBe(0);
  });
});
