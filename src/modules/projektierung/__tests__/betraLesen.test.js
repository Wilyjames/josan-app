// Banc de betraLesen.js : ce qu'un texte de Betra / La dit SÛREMENT.
// Les textes sont fabriqués pour le banc, d'après la structure publique de
// ces documents (en-tête, validité, Sperrungen par voie, Langsamfahrstellen) :
// aucune Betra réelle, aucun lieu réel.
import { describe, expect, it } from "vitest";
import { betraAusText, betraPdfLesen, betraZeilen } from "../betraLesen.js";
import { betraAbgleich, betraNormal } from "../betra.js";
import { siplaModell } from "../siplaModell.js";
import { planen } from "../logic.js";
import { schulfall } from "./siplaFixture.js";

const BETRA = `
Betriebs- und Bauanweisung (Betra)
Betra Nr. B-4711/26
gültig vom 09.03.2026, 06:00 Uhr bis 20.03.2026, 18:00 Uhr
1 Arbeiten
Gleiserneuerung zwischen Musterstadt und Beispielheim
3 Sperrungen
Gleis 9999-1 täglich gesperrt vom 09.03.2026, 22:00 Uhr bis 20.03.2026, 05:00 Uhr
Gleis 9998-1 gesperrt durchgehend von 09.03.2026 08:00 Uhr bis zum 20.03.2026 17:00 Uhr
Gleis 9997-3 gesperrt am 11.03.2026 von 23:10 bis 04:40 Uhr
4 Geschwindigkeiten
Nachbargleis: Gleis 9999-2 wird mit höchstens 110 km/h befahren
Lf 1/2 Gleis 9999-2 km 12,200 bis km 13,300 v = 70 km/h
Seite 1 von 4, Betra Nr. B-4711/26
`;

describe("les lignes", () => {
  it("un texte, une liste, ou le rendu de siplaSeiten()", () => {
    expect(betraZeilen("a  b\r\n\n c ")).toEqual(["a b", "c"]);
    expect(betraZeilen(["a", { text: "b" }, null])).toEqual(["a", "b"]);
    expect(betraZeilen({ seiten: [{ zeilen: [{ text: "a" }] }, { zeilen: [{ text: "b" }, { text: " " }] }] })).toEqual(["a", "b"]);
    expect(betraZeilen(42)).toEqual([]);
  });
});

describe("une Betra bien formée", () => {
  const r = betraAusText(BETRA);
  it("numéro et validité", () => {
    expect(r.art).toBe("betra");
    expect(r.betra.nummer).toBe("B-4711/26");
    expect(r.betra).toMatchObject({ gueltigVon: "2026-03-09", gueltigVonZeit: "06:00", gueltigBis: "2026-03-20", gueltigBisZeit: "18:00" });
  });
  it("les trois Sperrungen, avec leur genre", () => {
    expect(r.betra.sperrungen).toEqual([
      { gleis: "9999-1", planGleis: null, art: "taeglich", vonDatum: "2026-03-09", vonZeit: "22:00", bisDatum: "2026-03-20", bisZeit: "05:00", wochentage: [] },
      { gleis: "9998-1", planGleis: null, art: "durchgehend", vonDatum: "2026-03-09", vonZeit: "08:00", bisDatum: "2026-03-20", bisZeit: "17:00", wochentage: [] },
      // Une nuit donnée sur un seul jour finit le lendemain.
      { gleis: "9997-3", planGleis: null, art: "durchgehend", vonDatum: "2026-03-11", vonZeit: "23:10", bisDatum: "2026-03-12", bisZeit: "04:40", wochentage: [] },
    ]);
  });
  it("la voie voisine ouverte et la Langsamfahrstelle", () => {
    expect(r.betra.gleise).toEqual([{ gleis: "9999-2", planGleis: null, vKmh: 110 }]);
    expect(r.betra.langsamfahrstellen).toEqual([{ gleis: "9999-2", planGleis: null, kmVon: 12.2, kmBis: 13.3, vKmh: 70 }]);
  });
  it("rien d'ouvert, rien d'incompris", () => {
    expect(r.offen).toEqual([]);
    expect(r.unklar).toEqual([]);
    expect(r.hinweise).toEqual([]);
    expect(r.erkannt).toBe(7);
  });
  it("ce qui est lu a la forme que le calcul garde, et se confronte au plan d'école", () => {
    expect(betraNormal(r.betra)).toEqual({ ...r.betra, besonderheiten: null });
    const modell = siplaModell(schulfall({ kopf: { betra: "B-4711/26" } }));
    const a = betraAbgleich(modell, planen(modell), r.betra);
    expect(a.nummer.gleich).toBe(true);
    // La voie 9997-3 n'est pas dans le plan ; la La (70) est sous la vitesse du plan (110).
    expect(a.hinweise.map((h) => h.code)).toEqual(expect.arrayContaining(["betra_gleis_nicht_zugeordnet", "plan_v_ueber_betra"]));
  });
});

describe("une La", () => {
  const r = betraAusText([
    "Zusammenstellung der vorübergehenden Langsamfahrstellen und anderen Besonderheiten (La)",
    "gültig vom 13.03.2026 bis 19.03.2026",
    "La 9999 Gleis 2 km 12,2 - 13,3 Lf-Signale, v = 50 km/h, Grund: Bauarbeiten",
    "La 9999 km 48,150 bis 48,900 vmax = 30 km/h",
  ]);
  it("est reconnue, avec ses deux Langsamfahrstellen", () => {
    expect(r.art).toBe("la");
    expect(r.betra.langsamfahrstellen).toEqual([
      { gleis: "2", planGleis: null, kmVon: 12.2, kmBis: 13.3, vKmh: 50 },
      { gleis: null, planGleis: null, kmVon: 48.15, kmBis: 48.9, vKmh: 30 },
    ]);
    expect(r.betra).toMatchObject({ gueltigVon: "2026-03-13", gueltigVonZeit: null, gueltigBis: "2026-03-19" });
  });
  it("laisse ouvert ce qu'une La ne porte pas", () => {
    expect(r.offen).toEqual(["nummer", "sperrungen"]);
  });
});

describe("la prudence : ce qui n'est pas sûr reste vide", () => {
  it("deux numéros différents : aucun", () => {
    const r = betraAusText("Betra Nr. B-4711/26\nÄnderung zur Betra-Nr. B-4700/26");
    expect(r.betra.nummer).toBeNull();
    expect(r.hinweise).toContainEqual({ code: "betra_nummer_mehrdeutig", werte: ["B-4711/26", "B-4700/26"] });
    expect(r.offen).toContain("nummer");
  });
  it("le même numéro répété, avec un point final : un seul", () => {
    expect(betraAusText("Betra Nr.: 12345/2026.\nBetra Nr. 12345/2026").betra.nummer).toBe("12345/2026");
  });
  it("un « Betra Nr. » sans chiffre n'est pas un numéro", () => {
    expect(betraAusText("Betra Nr. siehe Deckblatt").betra.nummer).toBeNull();
  });
  it("deux validités différentes : aucune", () => {
    const r = betraAusText("Betra Nr. 1/26\ngültig vom 09.03.2026 bis 20.03.2026\nGeltungsdauer: 10.03.2026 bis 21.03.2026");
    expect(r.betra.gueltigVon).toBeNull();
    expect(r.hinweise).toContainEqual({ code: "betra_geltung_mehrdeutig" });
  });
  it("une date qui n'existe pas, ou une fin avant le début : la ligne est montrée, rien n'est pris", () => {
    const r = betraAusText("Betra Nr. 1/26\nGleis 3 gesperrt vom 31.02.2026 bis 05.03.2026\nGleis 4 gesperrt vom 10.03.2026 bis 05.03.2026\ngültig vom 20.03.2026 bis 09.03.2026");
    expect(r.betra.sperrungen).toEqual([]);
    expect(r.betra.gueltigVon).toBeNull();
    expect(r.unklar).toHaveLength(3);
    expect(r.hinweise).toContainEqual({ code: "betra_zeilen_nicht_erkannt", anzahl: 3 });
  });
  it("une Sperrung sans « täglich » ni « durchgehend » : le genre reste à dire", () => {
    const r = betraAusText("Betra Nr. 1/26\nGleis 301 gesperrt von 09.03.2026 bis 20.03.2026");
    expect(r.betra.sperrungen[0]).toMatchObject({ gleis: "301", art: null, vonZeit: null, bisZeit: null });
    expect(r.hinweise).toContainEqual({ code: "betra_sperrart_offen" });
  });
  it("une ligne de vitesse à deux valeurs, ou une Sperrung en prose : montrées, pas lues", () => {
    const r = betraAusText("Betra Nr. 1/26\nGleis 2 wird mit 80 km/h, bei Nebel mit 40 km/h befahren\nDas Gleis 5 bleibt in den Nächten gesperrt\nLf 1 ab km 12,4+50 v = 50 km/h");
    expect(r.betra.gleise).toEqual([]);
    expect(r.betra.langsamfahrstellen).toEqual([]);
    expect(r.unklar).toHaveLength(3);
  });
  it("le mot « La » dans un autre mot ne fait pas une Langsamfahrstelle", () => {
    const r = betraAusText("Betra Nr. 1/26\nLage km 12,400 bis km 13,000 v = 70 km/h");
    expect(r.betra.langsamfahrstellen).toEqual([]);
  });
  it("un texte étranger, un texte vide", () => {
    const fremd = betraAusText("Lieferschein 12\nSchotter 32 t");
    expect(fremd.art).toBeNull();
    expect(fremd.hinweise.map((h) => h.code)).toEqual(["betra_dokument_unbekannt", "betra_nichts_erkannt"]);
    expect(fremd.offen).toEqual(["nummer", "geltung", "sperrungen", "langsamfahrstellen"]);
    expect(betraAusText("").hinweise).toEqual([{ code: "betra_text_leer" }]);
  });
});

describe("le PDF, avec pdf.js reçu en paramètre", () => {
  // Un faux pdf.js : il rend des morceaux de texte posés sur la page.
  const pdfjsVon = (seiten) => ({
    getDocument: (arg) => ({
      promise: Promise.resolve({
        numPages: seiten.length,
        arg,
        getPage: async (nr) => ({ getTextContent: async () => ({ items: seiten[nr - 1] }) }),
      }),
    }),
  });
  const stueck = (str, x, y, mehr = {}) => ({ str, width: str.length * 5, height: 10, transform: [10, 0, 0, 10, x, y], ...mehr });

  it("recolle les morceaux d'une ligne et lit le document", async () => {
    const pdfjs = pdfjsVon([
      [stueck("Betriebs- und Bauanweisung", 40, 800), stueck("Betra Nr.", 40, 780), stueck("B-4711/26", 90, 780),
        stueck("gültig vom 09.03.2026 bis 20.03.2026", 40, 760), stueck("   ", 40, 740),
        // Texte incliné (plan joint) : hors des lignes.
        { str: "Gleis 1 gesperrt vom 01.01.2026 bis 02.01.2026", width: 200, height: 10, transform: [0, 10, -10, 0, 300, 300] }],
      [stueck("Gleis 9999-1", 40, 800), stueck("täglich gesperrt vom 09.03.2026, 22:00 Uhr bis 20.03.2026, 05:00 Uhr", 400, 800)],
    ]);
    const r = await betraPdfLesen(pdfjs, new Uint8Array([1, 2, 3]));
    expect(r.seiten).toBe(2);
    expect(r.betra.nummer).toBe("B-4711/26");
    expect(r.betra.gueltigBis).toBe("2026-03-20");
    expect(r.betra.sperrungen).toHaveLength(1);
    expect(r.betra.sperrungen[0]).toMatchObject({ gleis: "9999-1", art: "taeglich", vonZeit: "22:00" });
  });
  it("un scan sans texte : tout se saisit à la main", async () => {
    const r = await betraPdfLesen(pdfjsVon([[], []]), new ArrayBuffer(4));
    expect(r.hinweise).toEqual([{ code: "betra_pdf_ohne_text" }]);
    expect(r.offen).toEqual(["nummer", "geltung", "sperrungen", "langsamfahrstellen"]);
    expect(r.seiten).toBe(2);
  });
});
