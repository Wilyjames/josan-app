// ============================================================
//  T44 · P1 P17 · ZF-m2 — UN KRANK SUR UN SAMEDI PLANIFIÉ SE PAIE (§ 4 EFZG,
//  Entgeltausfallprinzip), sous la clé `zeit:zf_mineurs` (fiche
//  docs/schalter/zeit-zf-mineurs.md). Code : `kategorienAusDaten`
//  (src/modules/lohn/nachweis.js, `geplantWE` → `jeTag(…, auchAm)`), lecteur
//  `zfMineursAn` (src/lib/lohnSchalter1114.js).
//   · AUS : le samedi planifié couvert par un Krank n'est pas payé (Werktage seuls).
//   · AN  : il l'est — la ligne Krank du Nachweis monte d'UN jour (8 h × Grundlohn).
//   · Samedi/dimanche NON planifié, ou jours de semaine seuls : identique AUS/AN.
//  Personnes et taux inventés.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { normSd, statusWirkung } from "../../../lib/lohn.js";
import { lohnEntscheidSetzen } from "../../../lib/lohnEntscheide1111.js";
import { LOHN_SCHALTER_1114 } from "../../../lib/lohnSchalter1114.js";
import { kategorienAusDaten, nachweisMonat } from "../nachweis.js";

const MONAT = "2026-11";
const M1 = { id: "m1", name: "Mitarbeiter 1", vertrag: "vollzeit_168" };   // Krank ven. 06.11 → lun. 09.11, PLANIFIÉ le samedi 07.11
const M2 = { id: "m2", name: "Mitarbeiter 2", vertrag: "vollzeit_168" };   // Krank sam. 14.11 → dim. 15.11, rien de planifié
const M3 = { id: "m3", name: "Mitarbeiter 3", vertrag: "vollzeit_168" };   // Krank mar. 17.11 → mer. 18.11 (semaine seule), planifié le samedi 21.11 hors Krank
const SD = () => normSd({ mitarbeiter: [M1, M2, M3].map((m) => ({ ...m })),
  loehne: { m1: { std: 15 }, m2: { std: 15 }, m3: { std: 15 } }, funktionsZusaetze: {}, vertragStunden: {} });

const lundi = (iso) => { const d = new Date(iso + "T00:00:00"); const wd = (d.getDay() + 6) % 7; d.setDate(d.getDate() - wd);
  const p = (n) => String(n).padStart(2, "0"); return { monday: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`, tag: wd }; };
let lauf = 0;
const geplant = (ma, iso) => ({ id: "zfm2-" + (++lauf), name: ma.name, funktion: "100 SI", ...lundi(iso), date: iso,
  von: "07:00", bis: "15:30", uhrzeit: "07:00-15:30", net: 480, status: "", wirk: statusWirkung(""), baustelle: "BV-FIKTIV" });
const EINSAETZE = [
  geplant(M1, "2026-11-07"),   // samedi PLANIFIÉ, couvert par le Krank de M1
  geplant(M3, "2026-11-21"),   // samedi planifié de M3, HORS de son Krank
  geplant(M1, "2026-11-14"),   // samedi planifié de M1 — PAS de M2 : ne doit rien ouvrir chez M2
];
const ANTRAEGE = [
  { id: "k1", typ: "krank", status: "genehmigt", name: M1.name, maId: M1.id, von: "2026-11-06", bis: "2026-11-09" },
  { id: "k2", typ: "krank", status: "genehmigt", name: M2.name, maId: M2.id, von: "2026-11-14", bis: "2026-11-15" },
  { id: "k3", typ: "krank", status: "genehmigt", name: M3.name, maId: M3.id, von: "2026-11-17", bis: "2026-11-18" },
];

const krankTage = (ma) => kategorienAusDaten({ monat: MONAT, ma, antraege: ANTRAEGE, einsaetze: EINSAETZE, sd: SD(), heute: "2026-11-30" })
  .filter((k) => k.kuerzel === "Krank").map((k) => `${k.datum}:${k.stunden}`);
const nachweisVon = (ma) => {
  const sd = SD(); const eigene = EINSAETZE.filter((e) => e.name === ma.name);
  const kategorien = kategorienAusDaten({ monat: MONAT, ma, antraege: ANTRAEGE, einsaetze: eigene, sd, heute: "2026-11-30" });
  return nachweisMonat({ monat: MONAT, name: ma.name, sd, einsaetze: eigene, kategorien, ist: {} });
};
const unter = (an, f) => { lohnEntscheidSetzen(LOHN_SCHALTER_1114.zfMineurs, an); try { return f(); } finally { lohnEntscheidSetzen(LOHN_SCHALTER_1114.zfMineurs, null); } };

afterEach(() => { lohnEntscheidSetzen(LOHN_SCHALTER_1114.zfMineurs, null); });

describe("ZF-m2 · Krank sur un samedi PLANIFIÉ (Mitarbeiter 1)", () => {
  it("AUS : le samedi 07.11 n'est pas un jour Krank (ven. 06 + lun. 09 seulement)", () => {
    expect(unter(false, () => krankTage(M1))).toEqual(["2026-11-06:8", "2026-11-09:8"]);
  });
  it("AN : le samedi 07.11 planifié devient un jour Krank payé ; le dimanche 08.11 non planifié reste dehors", () => {
    expect(unter(true, () => krankTage(M1))).toEqual(["2026-11-06:8", "2026-11-07:8", "2026-11-09:8"]);
  });
  it("Nachweis : la ligne Krank monte d'un jour (8 h, 8 × 15,00 = 120,00 €), le total aussi", () => {
    const aus = unter(false, () => nachweisVon(M1));
    const an = unter(true, () => nachweisVon(M1));
    expect(aus.lohnkosten.kategorien.krank).toMatchObject({ stunden: 16, summe: 240 });
    expect(an.lohnkosten.kategorien.krank).toMatchObject({ stunden: 24, summe: 360 });
    expect(Math.round((an.lohnkosten.gesamt - aus.lohnkosten.gesamt) * 100) / 100).toBe(120);
  });
});

describe("ZF-m2 · sans planification, ou en semaine : identique AUS/AN", () => {
  it("Mitarbeiter 2 : Krank sam.–dim. sans Schicht → aucun jour, sous AUS comme sous AN (le plan de Mitarbeiter 1 ne compte pas pour lui)", () => {
    expect(unter(false, () => krankTage(M2))).toEqual([]);
    expect(unter(true, () => krankTage(M2))).toEqual([]);
  });
  it("Mitarbeiter 3 : Krank mar.–mer. → les deux jours, sous AUS comme sous AN ; son samedi planifié hors Krank n'ajoute rien", () => {
    expect(unter(false, () => krankTage(M3))).toEqual(["2026-11-17:8", "2026-11-18:8"]);
    expect(unter(true, () => krankTage(M3))).toEqual(["2026-11-17:8", "2026-11-18:8"]);
  });
  it("Nachweis de Mitarbeiter 2 et 3 : ligne Krank et total identiques au centime", () => {
    for (const ma of [M2, M3]) {
      const aus = unter(false, () => nachweisVon(ma));
      const an = unter(true, () => nachweisVon(ma));
      expect(an.lohnkosten.kategorien.krank, ma.name).toEqual(aus.lohnkosten.kategorien.krank);
      expect(an.lohnkosten.gesamt, ma.name).toBe(aus.lohnkosten.gesamt);
    }
  });
});
