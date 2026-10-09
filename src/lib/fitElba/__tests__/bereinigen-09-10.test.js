// 09.10.2026 · après l'import FIT_ELBA : retirer les 20 fiches partout, et
// mettre les FIT de 2026 au 31.12.2026.
import { describe, it, expect } from "vitest";
import { fichesEntfernen, fitAufJahresende, vomFitImport } from "../bereinigen.js";

const IMPORT = { status: "geprueft", wer: "Wilfrid", am: "2026-10-09T13:01:09.791Z" };
const ALT = { status: "geprueft", wer: "wilfried_r@yahoo.fr", am: "2026-09-07T13:03:43.326Z" };
const TYPEN = [
  { id: "si", name: "Prüfungsschein 100 SI Sicherungsposten" },
  { id: "ba", name: "Bahnarzt-Untersuchung" },
  { id: "ps", name: "Psychologische Untersuchung" },
];

describe("① les fiches retirées ne laissent rien derrière elles", () => {
  it("pièces, fonctions, trace de départ et avis de la cloche partent ; le reste demeure", () => {
    const verwaltung = {
      dokumentTypen: TYPEN,
      maDokumente: [
        { id: "d1", mitarbeiterId: "weg1", typId: "si", deletedAt: "2026-10-09T18:00:00Z" },
        { id: "d2", mitarbeiterId: "weg1", typId: "si", deletedAt: null },
        { id: "d3", mitarbeiterId: "bleibt", typId: "si", deletedAt: null },
      ],
      maFunktionen: { weg1: ["100 SI"], bleibt: ["150 SA"] },
    };
    const stammdaten = { mitarbeiter: [{ id: "bleibt", name: "Lulzim Krasnici", notfallName: "Tugce Krasnici" }], austritte: { weg1: { name: "Tugce Krasnici" }, alt: { name: "Früher" } } };
    const notifv2 = [
      { id: "n1", titel: "Dokument läuft ab", text: "Tugce Krasnici · Prüfungsschein" },
      { id: "n2", titel: "Dein Dokument läuft ab", an: "ma:weg1" },
      { id: "n3", titel: "Baustelle entfernt", text: "Testbaustelle" },
    ];
    const r = fichesEntfernen({ verwaltung, stammdaten, notifv2 }, [{ id: "weg1", name: "Tugce Krasnici" }]);
    expect(r.verwaltung.maDokumente.map((d) => d.id)).toEqual(["d3"]);
    expect(r.verwaltung.maFunktionen).toEqual({ bleibt: ["150 SA"] });
    expect(r.stammdaten.austritte).toEqual({ alt: { name: "Früher" } });
    // La fiche qui NOMME la personne (contact d'urgence) n'est pas touchée.
    expect(r.stammdaten.mitarbeiter).toEqual(stammdaten.mitarbeiter);
    expect(r.notifv2.map((n) => n.id)).toEqual(["n3"]);
    expect(r.zaehler).toEqual({ dokumente: 2, funktionen: 1, austritte: 1, notifikationen: 2 });
  });
});

describe("② les FIT de 2026 valent jusqu'au 31.12.2026", () => {
  const vw = {
    dokumentTypen: TYPEN,
    maDokumente: [
      { id: "f1", mitarbeiterId: "a", typId: "si", ablaufAm: "2026-09-07", pruefung: IMPORT },
      { id: "f2", mitarbeiterId: "a", typId: "si", ablaufAm: "2027-05-22", pruefung: IMPORT },
      { id: "f3", mitarbeiterId: "a", typId: "ba", ablaufAm: "2026-10-10", pruefung: IMPORT },
      { id: "f4", mitarbeiterId: "a", typId: "si", ablaufAm: "2026-06-01", pruefung: ALT },
      { id: "f5", mitarbeiterId: "a", typId: "si", ablaufAm: "2026-03-01", pruefung: IMPORT, deletedAt: "2026-10-09T18:00:00Z" },
      { id: "f6", mitarbeiterId: "a", typId: "ps", ablaufAm: "2026-11-01", pruefung: IMPORT },
    ],
  };
  it("seules les pièces FIT de l'import datées de 2026 bougent", () => {
    const r = fitAufJahresende(vw);
    expect(r.geaendert.map((g) => g.id)).toEqual(["f1"]);
    const nach = Object.fromEntries(r.verwaltung.maDokumente.map((d) => [d.id, d.ablaufAm]));
    expect(nach).toEqual({ f1: "2026-12-31", f2: "2027-05-22", f3: "2026-10-10", f4: "2026-06-01", f5: "2026-03-01", f6: "2026-11-01" });
  });
  it("rejouer ne change plus rien", () => {
    const einmal = fitAufJahresende(vw).verwaltung;
    expect(fitAufJahresende(einmal).geaendert).toEqual([]);
  });
  it("une pièce de l'import se reconnaît à sa signature du 09.10", () => {
    expect(vomFitImport({ pruefung: IMPORT })).toBe(true);
    expect(vomFitImport({ pruefung: ALT })).toBe(false);
  });
});
