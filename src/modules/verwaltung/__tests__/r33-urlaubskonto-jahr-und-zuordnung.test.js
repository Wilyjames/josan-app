// ============================================================
//  r33 · VERWALTUNG › Urlaub — drei Fehler aus dem Lohn-Audit (Agent B,
//  über den Koordinator), je mit dem Weg Nutzer → falscher Wert.
//
//  V1 RESTURLAUB ZU HOCH. `verdraengteUrlaubstage` zählte verdrängte Tage
//     (Krank mit AU, Feiertag) aus ALLEN gebuchten Jahren gegen das Konto:
//     ein Krank im Dezember 2026 gab dem Konto 2027 Tage zurück, die es nie
//     abgebucht hatte → Rest 23 statt 21.
//  V2 DAS KONTOJAHR SPRANG. Ohne gespeichertes `konto.jahr` setzte der erste
//     genehmigte Urlaub das Jahr DES URLAUBS: ein Antrag für Januar 2027,
//     im Oktober 2026 genehmigt, machte aus dem Konto ein 2027er — die
//     2026er Urlaube fielen aus `genommen`. Entscheid: Standard = laufendes Jahr.
//  V3 FREMDER ANTRAG. Die Urlaub-Akte filterte Anträge mit
//     `clean(a.name) === clean(m.name)` (Groß/Klein entscheidet), der
//     Verdrängungs-Zähler nach Namen — ein gleichnamiger Kollege gab seinen
//     Krank weiter. Jetzt die maId zuerst, der Name nur als Rückfall.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verwaltungRepository, VERWALTUNG_KEY } from "../repository.js";
import { verdraengteUrlaubstage, urlaubGenommenEffektiv, belegteTageAusFakten } from "../logic.js";
import { antragGehoertZu } from "../antragZuordnung.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-10-27T10:00:00Z"));
});
afterEach(() => { vi.useRealTimers(); });

describe("V1 · nur Tage des Kontojahres zählen als verdrängt", () => {
  const konto = {
    jahr: 2027, genommen: 3,
    gebuchteAntraege: {
      a26: { tage: 2, tageListe: ["2026-12-28", "2026-12-29"], von: "2026-12-28", bis: "2026-12-29" },
      a27: { tage: 3, tageListe: ["2027-02-01", "2027-02-02", "2027-02-03"], von: "2027-02-01", bis: "2027-02-03" },
    },
  };
  const belegt = { "2026-12-28": "Krank", "2026-12-29": "Krank", "2027-02-02": "Krank" };

  it("ein Krank im Dezember 2026 gibt dem Konto 2027 nichts zurück", () => {
    expect(verdraengteUrlaubstage(konto, belegt)).toEqual([{ tag: "2027-02-02", statt: "Krank" }]);
    expect(urlaubGenommenEffektiv(konto, belegt).effektiv).toBe(2);
  });

  it("ohne Kontojahr gilt das laufende Jahr", () => {
    const ohne = { ...konto, jahr: undefined, genommen: 2 };
    expect(verdraengteUrlaubstage(ohne, belegt).map((x) => x.tag)).toEqual(["2026-12-28", "2026-12-29"]);
  });
});

describe("V2 · das Kontojahr ist das laufende Jahr, nicht das Jahr des ersten Urlaubs", () => {
  it("Januar-Urlaub 2027, genehmigt im Oktober 2026: das Konto bleibt 2026, die Tage warten in 2027", async () => {
    MEM[VERWALTUNG_KEY] = { urlaubKonto: { m1: { anspruch: 24, genommen: 5, uebertrag: 0 } } };
    await verwaltungRepository.urlaubVerbuchen({ maId: "m1", antragId: "u1", von: "2027-01-04", bis: "2027-01-05", akteur: "Verwaltung" });
    const k = MEM[VERWALTUNG_KEY].urlaubKonto.m1;
    expect(k.jahr).toBe(2026);
    expect(k.genommen, "die fünf Tage von 2026 bleiben").toBe(5);
    expect(k.genommenJahre).toEqual({ 2027: 2 });
    // …und der Storno gibt sie dem richtigen Jahr zurück
    await verwaltungRepository.urlaubStornieren({ maId: "m1", antragId: "u1", akteur: "Verwaltung", grund: "zurückgezogen" });
    const s = MEM[VERWALTUNG_KEY].urlaubKonto.m1;
    expect(s.genommen).toBe(5);
    expect(s.genommenJahre).toEqual({ 2027: 0 });
  });
});

describe("V3 · ein Antrag gehört dem, dessen maId er trägt", () => {
  const milan = { id: "m1", name: "Sverre Morgental" };
  const namensvetter = { id: "m9", name: "Sverre Morgental" };

  it("die maId entscheidet, der Name ist nur Rückfall (ohne Groß/Klein)", () => {
    expect(antragGehoertZu({ maId: "m1", name: "Sverre Morgental" }, milan)).toBe(true);
    expect(antragGehoertZu({ maId: "m1", name: "Sverre Morgental" }, namensvetter)).toBe(false);
    expect(antragGehoertZu({ name: "sverre  morgental" }, milan), "alter Antrag ohne maId").toBe(true);
    expect(antragGehoertZu({ name: "Linus Tannreich" }, milan)).toBe(false);
  });

  it("der Krank des Namensvetters verdrängt keinen Urlaub", () => {
    const antraege = [{ typ: "krank", status: "genehmigt", maId: "m9", name: "Sverre Morgental",
      von: "2026-11-02", bis: "2026-11-03", auVorgelegt: true, fileId: "au" }];
    expect(belegteTageAusFakten({ ma: milan, antraege })).toEqual({});
  });

  it("die Urlaub-Akte filtert über dieselbe Regel", () => {
    const ECRAN = readFileSync(new URL("../components/VerwaltungBereich.jsx", import.meta.url), "utf8");
    expect(ECRAN).toContain('.filter((a) => a.typ === "urlaub" && antragGehoertZu(a, m))');
    expect(ECRAN).not.toContain('a.typ === "urlaub" && clean(a.name) === clean(m.name)');
  });
});
