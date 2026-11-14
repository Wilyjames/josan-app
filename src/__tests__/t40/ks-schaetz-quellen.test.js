// ============================================================
//  T40 · #6 — LES SOURCES DU GARDIEN = LES PORTES DE L'ÉCRAN (M2.t-serveur, 12.11.2026). DONNÉES INVENTÉES.
//   ① chaque source appelle la porte que l'écran/l'app appellent (repositories simulés, appels comptés) ;
//      preisEurL = +stammdaten.preis || null (App.jsx l.15059) ; stammdaten et leitstand lus UNE fois ;
//   ② nahe() : les tags réels « JJ.MM-JJ.MM.AA » qui finissent entre J−21 et J+7 ; doublon lu une fois ;
//      tag illisible gardé (prudence, comme wochenFenster) ;
//   ③ un index illisible (listWeeks → null) ou une semaine en échec → la source LÈVE (le gardien ne fait rien) ;
//   ④ bout à bout : schaetzLauf(schaetzQuellen) sur ces portes rend le lot de verbrauchAlarmGlocken.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const zaehler = {};
const zaehle = (n) => { zaehler[n] = (zaehler[n] || 0) + 1; };
const W = {};
vi.mock("../../data/repositories/planung.js", () => ({
  planungRepository: { listWeeks: async () => { zaehle("listWeeks"); return W.idx; } },
  wochenLesen: async (tags, opt) => { zaehle("wochenLesen"); W.gelesen = { tags, opt }; if (W.wocheFehler) throw new Error("woche"); return tags.map((t) => W.wochen[t] || null); },
}));
vi.mock("../../lib/lohnsaetze.js", () => ({ stammdatenLesen: async () => { zaehle("stammdatenLesen"); return W.sd; } }));
vi.mock("../../modules/kraftstoff/repository.js", () => ({ kraftstoffRepository: {
  leitstand: async () => { zaehle("leitstand"); return { anfragen: W.anfragen, bewegungen: [] }; },
  verbrauchRegeln: async () => { zaehle("verbrauchRegeln"); return W.regeln; },
  fahrzeuge: async () => { zaehle("fahrzeuge"); return W.fz; },
} }));
vi.mock("../../modules/einsatzsteuerung/repository.js", async (orig) => ({ ...(await orig()), distanzRepository: { lesen: async () => { zaehle("distanz"); return W.matrix; } } }));
vi.mock("../../modules/unterkunft/repository.js", async (orig) => ({ ...(await orig()), unterkunftRepository: { liste: async () => { zaehle("unterkunft"); return W.uk; } } }));

const { schaetzQuellen, nahe } = await import("../../modules/kraftstoff/schaetzQuellen.js");
const { schaetzLauf } = await import("../../modules/kraftstoff/schaetzLauf.js");
const { verbrauchAlarmGlocken } = await import("../../modules/kraftstoff/verbrauchSchaetzung.js");
const { verbrauchsWochen, alarmWochenWahl } = await import("../../modules/kraftstoff/schaetzLauf.js");
const { matrixSchreiben, MATRIX_ART, LAGE } = await import("../../modules/einsatzsteuerung/logic.js");

const BAU = "Bahnhofstr. 5, 76131 Karlsruhe";
const MA = [{ id: "ma-1", name: "Anna Fahrer", start: "Hauptstr. 1, 67346 Speyer" }];
const woche = (tag, monday) => ({ tag, monday, blocks: [{ titles: ["Karlsruhe Hbf", "", "", "", "", "", ""], addr: BAU,
  days: [{ uhrzeit: "06:00-14:00", status: "Erfolgreich" }, { uhrzeit: "06:00-14:00", status: "Erfolgreich" }, {}, {}, {}, {}, {}],
  pers: [{ perDay: [{ gemeldet: "Anna Fahrer", maId: "ma-1", auto: "X", funktion: "SAKRA" }, { gemeldet: "Anna Fahrer", maId: "ma-1", auto: "X", funktion: "SAKRA" }, {}, {}, {}, {}, {}] }] }] });
const T44 = "26.10-01.11.26", T45 = "02.11-08.11.26", T46 = "09.11-15.11.26", T40 = "28.09-04.10.26", T50 = "07.12-13.12.26";

beforeEach(() => {
  for (const k of Object.keys(zaehler)) delete zaehler[k];
  Object.assign(W, {
    idx: [T40, T44, T45, T46, T46, T50, "kaputt"], wocheFehler: false,
    wochen: { [T45]: woche(T45, "2026-11-02"), [T46]: woche(T46, "2026-11-09"), [T44]: woche(T44, "2026-10-26") },
    sd: { mitarbeiter: MA, preis: "2" }, anfragen: [{ id: "a1", maId: "ma-1", name: "Anna Fahrer", status: "angenommen", schichtId: `${T46}_0_0_0`, betragFreigegeben: 90 }],
    regeln: { schwelleProzent: 20, wegToleranzProzent: 5 }, fz: [{ id: "fz-1", kennzeichen: "SP-JS 1", mitarbeiterId: "ma-1", verbrauch: 6 }],
    matrix: matrixSchreiben({}, { art: MATRIX_ART.MA_BAU, von: MA[0].start, nach: BAU }, { km: 50, lage: LAGE.BERECHNET || "berechnet", quelle: "test", am: "2026-10-01" }),
    uk: [],
  });
});

describe("T40 · schaetzQuellen", () => {
  it("① chaque source par la porte de l'écran ; stammdaten et leitstand une fois", async () => {
    const q = schaetzQuellen("2026-11-10");
    expect(await q.mitarbeiter()).toEqual(MA);
    expect(await q.preisEurL()).toBe(2);
    expect(await q.anfragen()).toEqual(W.anfragen);
    expect(await q.regeln()).toEqual(W.regeln);
    expect(await q.fahrzeuge()).toEqual(W.fz);
    expect(await q.matrix()).toBe(W.matrix);
    expect(await q.unterkuenfte()).toBe(W.uk);
    expect(zaehler).toEqual({ stammdatenLesen: 1, leitstand: 1, verbrauchRegeln: 1, fahrzeuge: 1, distanz: 1, unterkunft: 1 });
    W.sd = { mitarbeiter: [], preis: "" };
    expect(await schaetzQuellen("2026-11-10").preisEurL()).toBe(null);           // +"" || null, comme App.jsx
  });

  it("② nahe() : J−21..J+7, doublon une fois, illisible gardé ; wochenLesen avec werfen", async () => {
    expect(nahe(W.idx, "2026-11-10")).toEqual([T44, T45, T46, "kaputt"]);
    const wochen = await schaetzQuellen("2026-11-10").weeks();
    expect(W.gelesen).toEqual({ tags: [T44, T45, T46, "kaputt"], opt: { werfen: true } });
    expect(wochen.map((w) => w.tag)).toEqual([T44, T45, T46]);
  });

  it("③ index illisible ou semaine en échec → la source lève", async () => {
    W.idx = null;
    await expect(schaetzQuellen("2026-11-10").weeks()).rejects.toThrow(/plan:index nicht lesbar/);
    W.idx = [T46]; W.wocheFehler = true;
    await expect(schaetzQuellen("2026-11-10").weeks()).rejects.toThrow(/woche/);
    const r = await schaetzLauf({ quellen: schaetzQuellen("2026-11-10"), heuteIsoTag: "2026-11-10" });
    expect(r).toMatchObject({ bereit: false, fehlt: ["weeks"], lot: [] });
  });

  it("④ bout à bout : le lot = verbrauchAlarmGlocken sur les mêmes données", async () => {
    const r = await schaetzLauf({ quellen: schaetzQuellen("2026-11-10"), heuteIsoTag: "2026-11-10" });
    expect(r.bereit).toBe(true);
    expect(r.wochen).toEqual([T45, T46]);
    const soll = verbrauchAlarmGlocken(verbrauchsWochen({ weeks: alarmWochenWahl([W.wochen[T44], W.wochen[T45], W.wochen[T46]], "2026-11-10"),
      mitarbeiter: MA, preisEurL: 2, anfragen: W.anfragen, matrix: W.matrix, unterkuenfte: [], fahrzeuge: W.fz, regeln: W.regeln }));
    expect(r.lot).toEqual(soll.lot);
    expect(r.lot.length).toBe(1);
    expect(r.lot[0].id).toBe(`ks-schaetzung:${T46}:ma-1`);
  });
});
