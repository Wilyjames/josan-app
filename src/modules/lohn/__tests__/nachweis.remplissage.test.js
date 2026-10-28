// ============================================================
//  LE MOIS DE CHARGE MAXIMALE — « que le nachweis dans lohn se remplie
//  tres bien » (06.08). UN mois qui cumule TOUT en même temps :
//  deux codes de fonction, une nuit, un samedi férié, un dimanche,
//  Krank + Urlaub + UP + Büro validé, une garde ouvrant le VMA,
//  et un solde AZK de départ. Si le gabarit se remplit sans la
//  moindre contradiction ICI, il se remplit partout.
// ============================================================
import { describe, it, expect } from "vitest";
import { normSd, statusWirkung } from "../../../lib/lohn.js";
import { nachweisMonat } from "../nachweis.js";
import { nachweisVorlageDaten } from "../nachweisVorlage.js";

const R2 = (x) => Math.round(x * 100) / 100;
const sd = normSd({
  mitarbeiter: [{ id: "m1", name: "Malick", vertrag: "vollzeit_168" }],
  loehne: { m1: { std: 18 } },
  zuschlaege: { feiertage: ["2026-08-15"] }, // le samedi 15.08 est FÉRIÉ ici
});
// Août 2026 : lundis 03/10/17/24/31 ; le 16 est un dimanche.
const E = (monday, tag, over = {}) => ({
  name: "Malick", monday: new Date(monday + "T00:00:00.000Z").toISOString(), tag,
  funktion: "100 SI", von: "07:00", bis: "15:00", net: 450, baustelle: "Speyer Bf",
  anr: "A-9", wirk: statusWirkung(""), uhrzeit: "07:00-15:00", ...over,
});
const einsaetze = [
  E("2026-08-03", 0),                                             // lundi normal 7,5 h
  E("2026-08-03", 1, { funktion: "150 SA" }),                     // 2e code
  E("2026-08-03", 3, { von: "22:00", bis: "06:00", uhrzeit: "22:00-06:00" }), // nuit → NZ
  E("2026-08-10", 5),                                             // samedi 15.08 FÉRIÉ → FZ
  E("2026-08-10", 6),                                             // dimanche 16.08 → SZ
  E("2026-08-17", 2, { von: "06:00", bis: "18:30", net: 690, uhrzeit: "06:00-18:30" }), // 11,5 h → VMA
];
const kategorien = [
  { datum: "2026-08-20", kuerzel: "Krank", stunden: 8 },
  { datum: "2026-08-21", kuerzel: "Urlaub", stunden: 8 },
  { datum: "2026-08-24", kuerzel: "UP", stunden: 8 },
  { datum: "2026-08-25", kuerzel: "Büro", stunden: 6, von: "09:00", bis: "15:00" },
];

const n = nachweisMonat({ monat: "2026-08", name: "Malick", sd, einsaetze, kategorien, azkVormonat: 4.25 });
const d = nachweisVorlageDaten(n);

describe("le mois de charge maximale remplit le gabarit sans contradiction", () => {
  it("les 3 contrôles du générateur passent EN MÊME TEMPS", () => {
    expect(n.kontrollen.zeilenGleichZaehler).toBe(true);
    expect(n.kontrollen.azkKette).toBe(true);
    expect(n.kontrollen.keinZusatzAufKategorien).toBe(true);
  });

  it("chaque ligne du tableau journalier est complète (date, heures)", () => {
    expect(n.zeilen).toHaveLength(einsaetze.length + kategorien.length);
    for (const z of n.zeilen) {
      expect(z.datum, JSON.stringify(z)).toMatch(/^2026-08-\d\d$/);
      expect(z.std, z.datum).toBeGreaterThan(0);
    }
  });

  it("le damier porte les DEUX codes et les QUATRE catégories", () => {
    expect(n.zaehler.funktionen["100"]).toBeGreaterThan(0);
    expect(n.zaehler.funktionen["150"]).toBeGreaterThan(0);
    expect(n.zaehler.kategorien.krank).toBe(8);
    expect(n.zaehler.kategorien.urlaub).toBe(8);
    expect(n.zaehler.kategorien.up).toBe(8);
    expect(n.zaehler.kategorien.buero).toBe(6);
  });

  it("chaque cellule que le PDF dessine trouve sa valeur dans le décodage", () => {
    const labels = d.damier.map((c) => c.label);
    for (const l of ["100", "150", "Krank", "Urlaub", "Feiertag", "UP",
      "AZK Aufbau (-)", "AZK Abbau (+)", "AZK Vormonat", "AZK NEU"])
      expect(labels, l).toContain(l);
    // le mini-tableau de l'en-tête (Grundlohn / Zus. Lohnk. / Ges. Lohn)
    expect(d.kopf.zaehlerRechts).toHaveLength(3);
    for (const z of d.kopf.zaehlerRechts) expect(z.wert).toBeGreaterThanOrEqual(0);
  });

  it("nuit → NZ, dimanche → SZ, férié → FZ — chacun sur SA colonne, payé au taux du gabarit", () => {
    expect(n.lohnkosten.zuschlaege.nz.stunden).toBeGreaterThan(0);
    expect(n.lohnkosten.zuschlaege.sz.stunden).toBeGreaterThan(0);
    expect(n.lohnkosten.zuschlaege.fz.stunden).toBeGreaterThan(0);
    expect(n.lohnkosten.zuschlaege.sz.summe).toBe(R2(n.lohnkosten.zuschlaege.sz.stunden * 18 * 0.5));
    // Décision Wilfrid 07.08 : le FZ suit la règle de la PAIE (z-fei, 125 %) —
    // une seule source pour les deux documents.
    expect(n.lohnkosten.zuschlaege.fz.summe).toBe(R2(n.lohnkosten.zuschlaege.fz.stunden * 18 * 1.25));
  });

  it("la garde de 11,5 h ouvre UN VMA — les catégories n'en ouvrent aucun", () => {
    expect(n.zeilen.filter((z) => z.vma > 0)).toHaveLength(1);
    expect(n.lohnkosten.vma).toBe(14);
  });

  it("la chaîne AZK part du Vormonat 4,25 saisi et se ferme au centime", () => {
    expect(n.azk.vormonat).toBe(4.25);
    expect(n.azk.neu).toBe(R2(4.25 + n.azk.aufbau - n.azk.abbau));
  });

  // 05.09.2026 · BEFUND LNS-005 — le total du panneau ne compte que ce qui est
  // VERSÉ. En régime « hinweis » (le défaut de la maison), le VMA s'imprime
  // sur sa ligne et sort du Gesamt : le document remis à l'homme cesse
  // d'annoncer un montant qu'aucune fiche de paie ne suit.
  it("le total du panneau = Grundlohn + Zulagen + le VMA VERSÉ, au centime", () => {
    expect(n.lohnkosten.gesamt).toBe(R2(n.lohnkosten.stdUndZulagen + n.lohnkosten.vmaAusgezahlt));
    expect(n.lohnkosten.vmaHinweis, "défaut : imprimé, pas versé").toBe(true);
    expect(n.lohnkosten.vmaAusgezahlt).toBe(0);
  });
});

// ============================================================
//  Décision de Wilfrid, 09.08 (test final) — BÜRO FIGURE AU PANNEAU
//  LOHNKOSTEN DU PDF. La Vorlage n'a pas de ligne Büro (n°98), le PDF
//  l'excluait donc, et le document officiel ne montrait pas ce que l'écran
//  montrait. C'est son document : la ligne y entre.
//  Ce test verrouille les DEUX moitiés de la décision — la ligne existe, à sa
//  place ; et elle ne recompte pas un euro déjà payé au Grundlohn.
// ============================================================
describe("Büro au panneau Lohnkosten — présent, à sa place, sans double compte", () => {
  it("la ligne existe et porte les heures Büro du mois", () => {
    const zb = d.lohnkosten.zeilen.find((z) => z.label === "Büro");
    expect(zb, "le PDF ne filtre plus la ligne Büro").toBeTruthy();
    expect(zb.total).toBe(6);
  });

  it("elle se place après Feiertag et avant le bloc AZK — l'ordre du gabarit", () => {
    const i = (l) => d.lohnkosten.zeilen.findIndex((z) => z.label === l);
    expect(i("Feiertag")).toBeLessThan(i("Büro"));
    expect(i("Büro")).toBeLessThan(i("AZK Auf"));
  });

  it("le total = Grundlohn + lignes : les heures Büro ne sont comptées qu'une fois (G1)", () => {
    const zulagen = Object.values(n.lohnkosten.funktionen).reduce((s, x) => s + x.summe, 0)
      + Object.values(n.lohnkosten.zuschlaege).reduce((s, x) => s + x.summe, 0);
    const kats = Object.values(n.lohnkosten.kategorien).reduce((s, x) => s + (x.bezahlt ? x.summe : 0), 0);
    expect(n.lohnkosten.stdUndZulagen).toBe(R2(n.lohnkosten.grundlohn.summe + kats + zulagen));
    // …et la ligne Büro porte bien son argent : sa somme est non nulle.
    expect(n.lohnkosten.kategorien.buero.summe).toBeGreaterThan(0);
  });
});
