// ============================================================
//  LA VORLAGE, CELLULE PAR CELLULE — Bloc 15b (Wortlaut 65/66)
//
//  « comprend cela en profondeur prceque tu dois le remplir de cette
//    facon » — la structure de l'exemple d'Abdullahi et du template vide
//    est VERROUILLÉE ici : ordre des sections, ordre des lignes du
//    panneau Lohnkosten, damier complet, sommes du tableau journalier.
// ============================================================
import { describe, it, expect } from "vitest";
import { normSd, statusWirkung } from "../../../lib/lohn.js";
import { nachweisMonat } from "../nachweis.js";
import { nachweisVorlageDaten } from "../nachweisVorlage.js";
import { FUNKTIONS_KATALOG } from "../../../lib/funktionen.js";

const MONTAG = new Date("2026-08-10T00:00:00.000Z").toISOString();
const sd = normSd({
  mitarbeiter: [{ id: "m1", name: "Lili Muster", vertrag: "teilzeit_80" }],
  loehne: { m1: { std: 15 } },
  funktionsZusaetze: { "250": 1 },
});
const einsatz = (over = {}) => ({
  name: "Lili Muster", monday: MONTAG, tag: 0, funktion: "100 SI",
  von: "07:00", bis: "15:00", net: 450, baustelle: "Speyer Bf", anr: "A-1",
  wirk: statusWirkung(""), uhrzeit: "07:00-15:00", ...over,
});

const n = nachweisMonat({
  monat: "2026-08", name: "Lili Muster", sd,
  einsaetze: [einsatz(), einsatz({ tag: 1, funktion: "250 BAE", net: 480 })],
  kategorien: [{ datum: "2026-08-12", kuerzel: "Krank", stunden: 8 }],
  azkVormonat: 10,
});
const d = nachweisVorlageDaten(n);

describe("Bloc 15b — la structure du template, section par section", () => {
  it("① l'en-tête : firma, titel, Mitarbeiter/Monat/Jahr/Vertrag + les trois compteurs", () => {
    expect(d.kopf.firma).toBe("Josan GmbH");
    expect(d.kopf.titel).toContain("Stundenzettel");
    expect(d.kopf.mitarbeiter).toBe("Lili Muster");
    expect(d.kopf.jahr).toBe("2026");
    expect(d.kopf.standArbeitsvertrag).toContain("Teilzeit 80");
    expect(d.kopf.zaehlerRechts.map((z) => z.label))
      .toEqual(["Grundlohn", "Zus. Lohnk.", "Ges. Lohn"]);
    expect(d.kopf.zaehlerRechts.every((z) => z.einheit === "Stunden")).toBe(true);
  });

  it("② le damier : les 13 codes puis Krank/Urlaub/Feiertag/UP puis le bloc AZK — dans l'ordre", () => {
    const labels = d.damier.map((c) => c.label);
    expect(labels.slice(0, 13)).toEqual(FUNKTIONS_KATALOG.map((f) => f.code));
    expect(labels.slice(13)).toEqual(["Krank", "Urlaub", "Feiertag", "UP", "Büro",
      "AZK Aufbau (-)", "AZK Abbau (+)", "AZK Vormonat", "AZK NEU"]);
    expect(d.damier.find((c) => c.label === "100").wert).toBe(7.5);
    expect(d.damier.find((c) => c.label === "Krank").wert).toBe(8);
    expect(d.damier.find((c) => c.label === "Krank").farbe, "jaune du template").toBe("#F2D24B");
    expect(d.damier.find((c) => c.label === "AZK NEU").farbe, "vert du template").toBe("#93C47D");
  });

  it("③ le tableau journalier : les 13 colonnes du template et la ligne Gesamt sommée", () => {
    expect(d.tabelle.spalten).toEqual(["Tag", "Datum", "als", "von", "bis", "Pause",
      "Std.", "ÜZ", "NZ", "SZ", "FZ", "Baustelle", "VMA"]);
    expect(d.tabelle.zeilen).toHaveLength(3); // 2 Einsätze + Krank
    expect(d.tabelle.gesamt[6], "Gesamt Std. = 7,5 + 8 + 8").toBe(23.5);
    expect(d.tabelle.gesamt[12], "VMA total : la journée de 8 h").toBe(14);
  });

  it("④ Lohnkosten : Grundlohn → 13 codes → 4 catégories → AZK Auf/Ab → 4 Zuschläge, puis les 3 totaux", () => {
    const labels = d.lohnkosten.zeilen.map((z) => z.label);
    expect(labels[0]).toBe("Grundlohn");
    expect(labels.slice(1, 14)).toEqual(FUNKTIONS_KATALOG.map((f) => `${f.code} - ${f.kuerzel}`));
    expect(labels.slice(14, 19)).toEqual(["Unproduktiv", "Krank", "Urlaub", "Feiertag", "Büro"]);
    expect(labels.slice(19, 21)).toEqual(["AZK Auf", "AZK Ab"]);
    // Décision le propriétaire 07.08 : FZ = la règle de la paie (125 %), une seule source.
    expect(labels.slice(21)).toEqual(["ÜZ - 25%", "NZ - 25%", "SZ - 50%", "FZ - 125%"]);
    const be = d.lohnkosten.zeilen.find((z) => z.label === "250 - BAE");
    expect(be.total, "la ligne de code ne porte que le ZUSATZ").toBe(8);
    expect(be.menge).toBe(1);
    const azkAuf = d.lohnkosten.zeilen.find((z) => z.label === "AZK Auf");
    expect(azkAuf.summe, "AZK = compteur, jamais une ligne de paie").toBeNull();
    // n°64 : le Krank en Teilzeit — documenté (8 h), payé 0.
    const krank = d.lohnkosten.zeilen.find((z) => z.label === "Krank");
    expect(krank.total).toBe(8);
    expect(krank.summe).toBe(0);
    // 05.09.2026 · BEFUND LNS-005 — le total ne compte que le VMA VERSÉ. En
    // régime « hinweis » (le défaut), la ligne s'imprime et l'étiquette le
    // dit ; le Gesamt, lui, reste ce que la fiche de paie porte.
    expect(d.lohnkosten.gesamt, "Lohnkosten-Gesamt = Std.+Zulagen + VMA versé")
      .toBe(Math.round((d.lohnkosten.stdUndZulagen + d.lohnkosten.vmaAusgezahlt) * 100) / 100);
    expect(d.lohnkosten.vmaHinweis).toBe(true);
  });

  it("⑤ l'AZK complet (Bloc 12) et les contrôles du générateur traversent", () => {
    expect(d.azk).toMatchObject({ soll: 80, vormonat: 10 });
    expect(d.azk.ueberschreitung).toBe(0);
    expect(d.kontrollen.zeilenGleichZaehler).toBe(true);
    expect(d.kontrollen.azkKette).toBe(true);
    expect(d.kontrollen.keinZusatzAufKategorien).toBe(true);
  });
});
