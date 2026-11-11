// ============================================================
//  LOT K 6 (11.11.2026) — trois fautes de l'audit Dokumentation, dans les
//  fichiers tenus par le lot paie (buecher/lohn.js, buecher/verwaltung.js,
//  repository.js).
//
//  entrée → avant → après (attendu) :
//   · n°14  pièce échue hier ............ « abgelaufen seit 1 Tagen » → « abgelaufen seit 1 Tag »
//           pièce qui échoit demain ...... « läuft ab in 1 Tagen »    → « läuft ab in 1 Tag »
//           (deux jours : « 2 Tagen », inchangé)
//   · n°15  Büro 7,5 h au livre « Lohn » . « 7.5 h »                  → « 7,5 h » (Kennzahl, colonne, fiche)
//   · n°16  deux Anlagen au même dateiId . le Beleg deux fois au ZIP   → une fois, une ligne à l'inventaire
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { unzipSync } from "fflate";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { personalbuch } from "../buecher/verwaltung.js";
import { lohnbuch } from "../buecher/lohn.js";
import { dokumentationRepository } from "../repository.js";
import { normSd } from "../../../lib/lohn.js";

describe("audit n°14 — « 1 Tag », jamais « 1 Tagen »", () => {
  const LEUTE = [{ id: "k6-1", name: "P-K6 Eins" }];
  const spanne = { art: "monat", von: "2026-11-01", bis: "2026-11-30" };
  const buch = (dokumente) => JSON.stringify(personalbuch({ verwaltung: { maDokumente: dokumente }, antraege: [], sonstige: [], verf: {}, mitarbeiter: LEUTE, feiertage: () => [] },
    { spanne, jetzt: new Date("2026-11-10T10:00:00") }).buch);
  const dok = (id, ablauf) => ({ id, name: "P-K6 Eins", maId: "k6-1", typ: "G25", ablauf, ts: "2026-11-02T08:00:00Z" });
  it("Personalbuch : échue hier / échoit demain", () => {
    const t = buch([dok("d1", "2026-11-09"), dok("d2", "2026-11-11")]);
    expect(t).not.toMatch(/\b1 Tagen\b/);
    expect(t).toContain("abgelaufen seit 1 Tag");
    expect(t).toContain("läuft ab in 1 Tag");
    expect(t).toContain("Seit 1 Tag abg");
    expect(t).toContain("Läuft in 1 Tag ab");
  });
  it("deux jours : le pluriel d'hier", () => {
    const t = buch([dok("d1", "2026-11-08"), dok("d2", "2026-11-12")]);
    expect(t).toContain("abgelaufen seit 2 Tagen");
    expect(t).toContain("läuft ab in 2 Tagen");
  });
});

describe("audit n°15 — les heures Büro du livre « Lohn » se lisent à la virgule", () => {
  it("7,5 h : Kennzahl, colonne du mois et fiche", () => {
    const MA = { id: "k6-b", name: "P-K6 Bau", vertrag: "vollzeit_168" };
    const sd = normSd({ mitarbeiter: [MA], loehne: { [MA.id]: { std: 15 } }, funktionsZusaetze: {}, vertragStunden: {} });
    const res = { monat: "2026-10", rows: [{ name: MA.name, maId: MA.id, count: 1, netMin: 480, grund: 120, zuschlagSum: 0, brutto: 120, zuschlaege: {}, rows: [], katStunden: 0, katBetrag: 0 }],
      summe: { count: 1, netMin: 480, grund: 120, zuschlagSum: 0, brutto: 120 } };
    const welt = { monate: { "2026-10": res }, freigaben: {}, klaerung: [], abschluss: {}, bueroAbschluss: {}, mitarbeiter: sd.mitarbeiter, sd,
      buero: [{ id: "b1", maId: MA.id, name: MA.name, datum: "2026-10-06", stunden: 7.5, geprueft: true }] };
    const { buch } = lohnbuch(welt, { spanne: { art: "monat", von: "2026-10-01", bis: "2026-10-31" }, jetzt: new Date("2026-11-10T10:00:00") });
    const t = JSON.stringify(buch);
    expect(buch.kennzahlen.find((k) => k.label === "Büro-Stunden").wert).toBe("7,5 h");
    expect(t).not.toContain("7.5 h");
    expect(t.match(/7,5 h/g).length, "Kennzahl + fiche (au moins)").toBeGreaterThanOrEqual(2);
  });
});

describe("audit n°16 — un Beleg nommé deux fois entre une fois dans le ZIP", () => {
  beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });
  const URL1 = "data:text/plain;base64," + btoa("Beleg eins");
  const URL2 = "data:text/plain;base64," + btoa("Beleg zwei");
  const dok = { titel: "Doku K6", dateiname: "Josan_Doku_K6.pdf", bloecke: [] };
  it("trois Anlagen dont deux au même dateiId : 2 Belege au ZIP, 2 lignes à l'inventaire", async () => {
    await sSet("file:k6-f1", { name: "beleg-eins.txt", data: URL1 });
    await sSet("file:k6-f2", { name: "beleg-zwei.txt", data: URL2 });
    const anlagen = [{ dateiId: "k6-f1", name: "beleg-eins.txt", art: "Beleg" }, { dateiId: "k6-f2", name: "beleg-zwei.txt", art: "Beleg" }, { dateiId: "k6-f1", name: "beleg-eins.txt", art: "Beleg" }];
    const r = await dokumentationRepository.archivMitBelegen({ dok, anlagen, akteur: "P-K6 Bank", drole: "master" });
    const namen = Object.keys(unzipSync(new Uint8Array(r.daten)));
    expect(namen.filter((n) => /beleg-eins/.test(n)), namen.join(",")).toHaveLength(1);
    expect(namen.filter((n) => /beleg-zwei/.test(n))).toHaveLength(1);
    expect(r.anzahl, "PDF du livre + 2 Belege + inventaire").toBe(4);
    expect(r.fehlend).toBe(0);
  }, 180000);
  it("deux Anlagen SANS dateiId (pièces disparues) restent deux lignes : la garde ne confond pas les inconnues", async () => {
    const r = await dokumentationRepository.archivMitBelegen({ dok, anlagen: [{ name: "a.txt" }, { name: "b.txt" }], akteur: "P-K6 Bank", drole: "master" });
    expect(r.fehlend).toBe(2);
  }, 180000);
  it("deux dateiId différents au même NOM : les deux fichiers restent (ce sont deux pièces)", async () => {
    await sSet("file:k6-f1", { name: "gleich.txt", data: URL1 });
    await sSet("file:k6-f2", { name: "gleich.txt", data: URL2 });
    const r = await dokumentationRepository.archivMitBelegen({ dok, anlagen: [{ dateiId: "k6-f1", name: "gleich.txt" }, { dateiId: "k6-f2", name: "gleich.txt" }], akteur: "P-K6 Bank", drole: "master" });
    expect(r.anzahl).toBe(4);
  }, 180000);
});
