// PLANSPIEL-3 · 18.12.2026 — banc de l'intérieur Verwaltung / Dokumente (lesen/innen/verwaltung.js).
import { describe, it, expect } from "vitest";
import { lesenInnenVerwaltung, INNEN_SCHLUESSEL, INNEN_VERWALTUNG_SCHALTER } from "../verwaltung.js";
import { NICHT_GELESEN } from "../_innen.js";
import { VERTRAG, quellePur, daten } from "./_domaenen-hilfe.js";

const Q = {
  verwaltung: {
    typen: [{ id: "t1", name: "Führerschein", pflicht: true }, { id: "t2", name: "Lohnsteuerbescheinigung" }, { id: "t3", name: "G25 Eignung", medizinisch: true },
      { id: "t4", name: "Erste-Hilfe-Nachweis" }, { id: "t5", name: "Arbeitsvertrag" }],
    dokumente: [
      { id: "d1", mitarbeiterId: "m1", typId: "t1", status: "geprueft", ausgestelltAm: "2020-01-01", ablaufAm: "2026-12-17", fname: "fs_anna.pdf", notiz: "Klasse B" },
      { id: "d2", mitarbeiterId: "m1", typId: "t2", ausgestelltAm: "2026-12-15", ablaufAm: "2026-12-16" },
      { id: "d3", mitarbeiterId: "m2", typId: "t3", ausgestelltAm: "2026-12-15", ablaufAm: "2026-12-16" },
      { id: "d4", mitarbeiterId: "m2", typId: "t4", status: "eingereicht", ausgestelltAm: "2026-12-16" },
      { id: "d5", mitarbeiterId: "m2", typId: "t5", ausgestelltAm: "2026-12-16" },
      { id: "d6", mitarbeiterId: "m2", typId: "t1", ausgestelltAm: "2019-01-01", ablaufAm: "2030-01-01" },
    ],
  },
  mitarbeiter: [{ id: "m1", name: "Anna Muster", eintritt: "2026-12-14" }, { id: "m2", name: "Bert Beispiel", austritt: "2026-12-31" }],
  signale: [{ code: "nachweis_laeuft_ab", objektId: "dokument:d1" }],
};
const O = { heute: "2026-12-18", rechte: ["dokumente"] };

describe("Verwaltung / Dokumente", () => {
  it("contrat, clé ; Nachweis qui expire, document de la KW, Neueinstellung ; jamais paie / santé / Vertrag", () => {
    expect(INNEN_VERWALTUNG_SCHALTER).toBe(INNEN_SCHLUESSEL);
    const r = lesenInnenVerwaltung(Q, { ...O, profil: "verwaltung" });
    for (const k of VERTRAG) expect(r).toHaveProperty(k);
    expect(r.objekte.map((o) => o.id)).toEqual(["dokument:d1", "dokument:d4", "eintritt:m1"]);
    expect(r.objekte[0]).toMatchObject({ titel: "Führerschein", zustandText: "abgelaufen", werte: { typ: "Führerschein", pflicht: true, ablaufAm: "2026-12-17" } });
    expect(r.objekte[1]).toMatchObject({ zustandText: "eingereicht", werte: { ablaufAm: "unbefristet" } });
    expect(r.namen).toEqual({ "mitarbeiter:m1": "Anna Muster", "mitarbeiter:m2": "Bert Beispiel" });
    expect(r.ablaeufe.find((a) => a.ablaufId === "d1_app_nachweis_verwaltung").laufend).toBe(1);
  });
  it("aucun contenu, fichier, note, ni type interdit", () => {
    const s = daten(lesenInnenVerwaltung(Q, { ...O, profil: "chefin" }));
    expect(s).not.toMatch(/fs_anna|Klasse B|Lohnsteuer|G25|Eignung|Arbeitsvertrag|d2|d3|d5|fname|notiz/i);
  });
  it("Austritt en KW 53", () => {
    expect(lesenInnenVerwaltung(Q, { ...O, heute: "2026-12-30", profil: "verwaltung" }).objekte.map((o) => o.id)).toContain("austritt:m2");
  });
  it("sans écran : verweigert", () => {
    expect(lesenInnenVerwaltung(Q, { ...O, profil: "kraftstoff", rechte: ["fuel"] })).toEqual({ domaene: "verwaltung", verweigert: true });
  });
  it("sources absentes : « nicht gelesen »", () => {
    const r = lesenInnenVerwaltung({}, { ...O, profil: "verwaltung" });
    expect(r.objekte).toEqual([]);
    expect(r.ablaeufe.every((a) => a.laufend === NICHT_GELESEN)).toBe(true);
  });
  it("source pure", () => quellePur("verwaltung.js"));
});
