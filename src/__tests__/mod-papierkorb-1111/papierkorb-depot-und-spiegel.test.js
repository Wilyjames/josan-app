// ============================================================
//  11.11.2026 · AUDIT MODUL papierkorb — DAS DEPOT UND DER SPIEGEL.
//  ① DIE ENDGÜLTIGE LÖSCHUNG STEHT IM VERLAUF, IN JEDEM MODUS. In « tables »
//    (Prod : read_from.verlauf = "tables") kehrte
//    `papierkorbEndgueltigVerlaufNachziehen` leer zurück — « der Server hat die
//    Zeile schon geschrieben ». Er schreibt sie nicht : `papierkorb_leeren`
//    (20261030270000) ist ein nacktes DELETE, ohne event_log. Die einzige Tat
//    ohne Weg zurück war die einzige ohne Spur. (Die WIEDERHERSTELLUNG bleibt,
//    wie sie war : dort schreibt der Server, und der Posten doppelt nicht.)
//  ② DIE LESUNG NIMMT DIE TIEFE, die der Schirm verlangt (« Ältere Einträge
//    laden »), begrenzt ; ohne Zahl die 200 von immer.
//  ③ DIE ZEILE NENNT SICH : die Geste der Listen (`eintraege_entfernen`)
//    erschien als roher Schlüssel ; ein Nachtrag (betreff, nr) und ein Projekt
//    (pnr) nur mit ihrer uuid.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const LOG = [];
let MODUS = "tables";
let NUR_EINFUEGEN = false;
vi.mock("../../lib/verlaufTabelle.js", () => ({ verlaufModus: () => MODUS, verlaufNurEinfuegen: () => NUR_EINFUEGEN }));
vi.mock("../../lib/verlauf.js", () => ({ logEreignis: async (e) => { LOG.push(e); return e; } }));
const ABFRAGEN = [];
vi.mock("../../supabase.js", () => ({
  supabase: {
    from: (tabelle) => {
      const a = { tabelle, spalten: null, ordnung: [], grenze: null };
      const kette = {
        select: (s) => { a.spalten = s; return kette; },
        order: (spalte, o) => { a.ordnung.push([spalte, !!(o && o.ascending)]); return kette; },
        limit: (n) => { a.grenze = n; ABFRAGEN.push(a); return Promise.resolve({ data: [], error: null }); },
      };
      return kette;
    },
    rpc: async () => ({ data: true, error: null }),
  },
}));
import { papierkorbEndgueltigVerlaufNachziehen, papierkorbVerlaufNachziehen, papierkorbLesen, PAPIERKORB_LIMIT } from "../../modules/papierkorb/repository.js";
import { papierkorbZeile } from "../../modules/papierkorb/logic.js";

const ROH = { id: "pk-9", domaene: "nachtraege", eintrag_id: "n-1", grund: "Projekt gelöscht" };

beforeEach(() => { LOG.length = 0; ABFRAGEN.length = 0; NUR_EINFUEGEN = false; });

describe("① die endgültige Löschung steht im Verlauf", () => {
  for (const modus of ["tables", "dual", "kv"]) {
    it(`Modus ${modus} : eine Zeile papierkorb_endgueltig_geloescht`, async () => {
      MODUS = modus;
      await papierkorbEndgueltigVerlaufNachziehen(ROH, "Mehrmenge Schotter · N-03");
      expect(LOG).toHaveLength(1);
      expect(LOG[0]).toMatchObject({ aktion: "papierkorb_endgueltig_geloescht", domaene: "verwaltung", ref: "pk-9",
        vorher: "im Papierkorb", nachher: "endgültig gelöscht: Mehrmenge Schotter · N-03", grund: "Projekt gelöscht",
        details: { papierkorb_id: "pk-9", domaene: "nachtraege", eintrag_id: "n-1" } });
    });
  }
  it("dual + insert seul : auch dort", async () => {
    MODUS = "dual"; NUR_EINFUEGEN = true;
    await papierkorbEndgueltigVerlaufNachziehen(ROH, "x");
    expect(LOG).toHaveLength(1);
  });
  it("ohne Zeile : nichts, kein Wurf", async () => {
    MODUS = "tables";
    expect(await papierkorbEndgueltigVerlaufNachziehen(null, "x")).toBeNull();
    expect(LOG).toHaveLength(0);
  });
  it("die Wiederherstellung bleibt : in « tables » schreibt der Server, der Posten doppelt nicht", async () => {
    MODUS = "tables";
    expect(await papierkorbVerlaufNachziehen(ROH, "x")).toBeNull();
    expect(LOG).toHaveLength(0);
  });
});

describe("② die Lesung nimmt die Tiefe des Schirms", () => {
  it("ohne Zahl : 200, neueste zuerst", async () => {
    await papierkorbLesen();
    expect(PAPIERKORB_LIMIT).toBe(200);
    expect(ABFRAGEN[0]).toMatchObject({ tabelle: "papierkorb", grenze: 200 });
    expect(ABFRAGEN[0].ordnung[0]).toEqual(["entfernt_am", false]);
  });
  it("400 verlangt : 400 gelesen", async () => {
    await papierkorbLesen(400);
    expect(ABFRAGEN[0].grenze).toBe(400);
  });
  it("Unsinn (Objekt, 0, negativ, NaN, Text) : die 200 ; riesig : begrenzt", async () => {
    for (const x of [{ queryKey: ["papierkorb"] }, 0, -5, NaN, "abc", null]) await papierkorbLesen(x);
    expect(ABFRAGEN.map((a) => a.grenze)).toEqual([200, 200, 1, 200, 200, 200]);
    ABFRAGEN.length = 0;
    await papierkorbLesen(10 ** 9);
    expect(ABFRAGEN[0].grenze).toBe(5000);
  });
  it("die Lesung trägt die Namen von Nachtrag und Projekt", async () => {
    await papierkorbLesen();
    for (const s of ["betreff:daten->>betreff", "nr:daten->>nr", "pnr:daten->>pnr", "bezeichnung", "titel:daten->>titel"]) expect(ABFRAGEN[0].spalten, s).toContain(s);
    expect(ABFRAGEN[0].spalten, "nie die ganze Fiche").not.toMatch(/(^|, )daten(,|$)/);
  });
});

describe("③ die Zeile nennt sich", () => {
  const Z = (o) => ({ id: "x", entfernt_am: "2026-11-10T10:00:00Z", rolle: "geschaeftsfuehrung", grund: null, quelle: "eintraege_entfernen", wiederhergestellt_am: null, ...o });
  it("die Geste der Listen heißt « gelöscht », nicht ihr Schlüssel", () => {
    expect(papierkorbZeile(Z({ domaene: "antraege", eintrag_id: "a-1", name: "Erika Beispiel" })).art).toBe("gelöscht");
  });
  it("ein Nachtrag : Betreff · Nr.", () => {
    expect(papierkorbZeile(Z({ domaene: "nachtraege", eintrag_id: "7f3c0f6e-uuid", betreff: "Mehrmenge Schotter", nr: "N-03" })).was).toBe("Mehrmenge Schotter · N-03");
  });
  it("ein Projekt : Titel · Projektnummer", () => {
    expect(papierkorbZeile(Z({ domaene: "projekte", eintrag_id: "9a1b-uuid", titel: "Gleiserneuerung Nordkopf", pnr: "P-2026-014" })).was).toBe("Gleiserneuerung Nordkopf · P-2026-014");
  });
  it("was vorher galt, gilt weiter : titel · id, nummer, vorlage · akte, bezeichnung, nackte id, nichts", () => {
    expect(papierkorbZeile(Z({ domaene: "antraege", eintrag_id: "a-17", titel: "Urlaub KW45" })).was).toBe("Urlaub KW45 · a-17");
    expect(papierkorbZeile(Z({ domaene: "akten", eintrag_id: "AKTE-2026-0042", nummer: "AKTE-2026-0042" })).was).toBe("AKTE-2026-0042");
    expect(papierkorbZeile(Z({ domaene: "dokumente", eintrag_id: "d-1", vorlage: "LNW-FWD", akte: "AKTE-2026-0007", nr: "egal" })).was).toBe("LNW-FWD · AKTE-2026-0007");
    expect(papierkorbZeile(Z({ domaene: "plan", teil: "kasten", eintrag_id: "sid-1", bezeichnung: "Baustelle Nord · 2026-W45", nr: "egal" })).was).toBe("Baustelle Nord · 2026-W45");
    expect(papierkorbZeile(Z({ domaene: "ln", eintrag_id: "2026-W45|3" })).was).toBe("2026-W45|3");
    expect(papierkorbZeile(Z({ domaene: "dokumente", eintrag_id: null })).was).toBe("—");
  });
  it("eine unbekannte Quelle von morgen bleibt lesbar (ihr Schlüssel), eine fehlende leer", () => {
    expect(papierkorbZeile(Z({ domaene: "ln", quelle: "neu_von_morgen" })).art).toBe("neu_von_morgen");
    expect(papierkorbZeile(Z({ domaene: "ln", quelle: null })).art).toBe("");
  });
});
