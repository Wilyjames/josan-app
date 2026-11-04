// ============================================================
//  Q13b (04.11.2026, décision du propriétaire) · AUD-D11-411 (g3b.json) —
//  « avertir à l'Annahme si aucun véhicule n'est planifié (sans bloquer) ».
//  Mesuré : deux Tankgelder de Schicht versés en KW 45, découverts ensuite au
//  Verbrauch sous « AUSGEZAHLT (OHNE AUTO) · keine Fahrt im Plan » — aucune
//  alerte à l'Annahme.
//   ① la règle : une Schicht « mit Auto » de ce Mitarbeiter ce jour-là ?
//      (même donnée que la ventilation du Verbrauch : la case « Auto ») ;
//   ② l'inconnu (plan non lu, semaine absente) ne crie pas ;
//   ③ la carte du Leitstand le dit (chip + phrase dans le formulaire) et
//      « Annehmen » reste offert ; l'Annahme elle-même n'est pas bloquée.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { fahrzeugGeplant } from "../../modules/kraftstoff/verbrauchSchaetzung.js";
import LeitstandAnfragen from "../../modules/kraftstoff/components/LeitstandAnfragen.jsx";
import { queryClient } from "../../data/queryClient.js";
import { MEM, setDemo } from "../../lib/storage.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../../modules/kraftstoff/repository.js";

const tag = (gemeldet, maId, auto) => ({ gemeldet, maId, auto, funktion: "SAKRA" });
// KW 45 : lundi 02.11.2026. Bloc 0 : Andrei mardi SANS Auto, Kamil mardi AVEC Auto ; Andrei jeudi AVEC Auto.
const WEEK = {
  tag: "KW45-2026", monday: "2026-11-02",
  blocks: [{ titles: ["Mannheim Rbf", "Mannheim Rbf", "", "Mannheim Rbf", "", "", ""], addr: "Mannheim",
    days: [{ uhrzeit: "06:00-14:00" }, { uhrzeit: "06:00-14:00" }, {}, { uhrzeit: "06:00-14:00" }, {}, {}, {}],
    pers: [
      { perDay: [{}, tag("Andrei Popescu", "m-andrei", ""), {}, tag("Andrei Popescu", "m-andrei", "X"), {}, {}, {}] },
      { perDay: [{}, tag("Kamil Nowak", "m-kamil", "X"), {}, {}, {}, {}, {}] },
    ] }],
};
const ANFRAGE = (extra = {}) => ({ id: "k1", status: "eingereicht", maId: "m-andrei", name: "Andrei Popescu",
  schichtId: "KW45-2026_0_1_0", schichtInfo: { datum: "03.11.26", baustelle: "Mannheim Rbf" },
  betragVorschlag: 23.05, kmBerechnet: 80, createdAt: "2026-11-02T18:00:00Z", ...extra });

describe("Q13b · ① die Regel", () => {
  it("Schicht ohne « Auto » (Andrei, Di 03.11) : geplant=false", () => {
    expect(fahrzeugGeplant(ANFRAGE(), [WEEK])).toEqual({ geplant: false, datumIso: "2026-11-03" });
  });
  it("Schicht mit « Auto » (Kamil, Di 03.11) : geplant=true", () => {
    expect(fahrzeugGeplant(ANFRAGE({ maId: "m-kamil", name: "Kamil Nowak", schichtId: "KW45-2026_0_1_1" }), [WEEK]).geplant).toBe(true);
  });
  it("Besonderheit am Do 05.11, an dem Andrei mit Auto eingeplant ist : geplant=true ; am Mi : false", () => {
    expect(fahrzeugGeplant(ANFRAGE({ besonderheit: true, schichtId: null, createdAt: "2026-11-05T09:00:00Z" }), [WEEK]).geplant).toBe(true);
    expect(fahrzeugGeplant(ANFRAGE({ besonderheit: true, schichtId: null, createdAt: "2026-11-04T09:00:00Z" }), [WEEK]).geplant).toBe(false);
  });
});

describe("Q13b · ② Unbekanntes schreit nicht", () => {
  it("Plan nicht gelesen, Woche fehlt, Schicht-Id unlesbar : geplant=null", () => {
    expect(fahrzeugGeplant(ANFRAGE(), []).geplant).toBe(null);
    expect(fahrzeugGeplant(ANFRAGE({ schichtId: "KW46-2026_0_1_0" }), [WEEK]).geplant).toBe(null);
    expect(fahrzeugGeplant(ANFRAGE({ schichtId: "kaputt", createdAt: "x" }), [WEEK]).geplant).toBe(null);
  });
});

describe("Q13b · ③ der Leitstand warnt, sperrt aber nicht", () => {
  const lt = (anfragen) => ({ laedt: false, anfragen, schreibRechte: null,
    annehmen: async () => {}, ablehnen: async () => {}, anfrageWiederOeffnen: async () => {}, freigabeKorrigieren: async () => {} });
  const rendern = (anfragen, weeks) => renderToStaticMarkup(createElement(LeitstandAnfragen,
    { lt: lt(anfragen), fahrzeuge: [], toast: null, weeks, drole: "kraftstoff" }));
  afterEach(() => queryClient.removeQueries({ queryKey: ["fuhrpark", "uebersicht"] }));
  it("ohne Fahrzeug : der Hinweis steht auf der Karte, « Annehmen » bleibt", () => {
    const html = rendern([ANFRAGE()], [WEEK]);
    expect(html).toContain('data-anker="kraftstoff.anfrage.kein-fahrzeug"');
    expect(html).toContain("Kein Fahrzeug im Plan");
    expect(html).toContain("Für diesen Tag ist im Wochenplan kein Fahrzeug eingeplant (03.11.2026) — Freigabe trotzdem möglich.");
    expect(html).toContain('data-anker="kraftstoff.anfrage.annehmen"');
  });
  it("mit Fahrzeug, oder Plan nicht gelesen : kein Hinweis", () => {
    expect(rendern([ANFRAGE({ maId: "m-kamil", name: "Kamil Nowak", schichtId: "KW45-2026_0_1_1" })], [WEEK])).not.toContain("kraftstoff.anfrage.kein-fahrzeug");
    expect(rendern([ANFRAGE()], [])).not.toContain("kraftstoff.anfrage.kein-fahrzeug");
  });
  it("eine entschiedene Anfrage trägt den Hinweis nicht mehr", () => {
    expect(rendern([ANFRAGE({ status: "angenommen", betragFreigegeben: 23.05 })], [WEEK])).not.toContain("kraftstoff.anfrage.kein-fahrzeug");
  });
  describe("die Annahme selbst bleibt offen", () => {
    beforeEach(() => {
      setDemo(true);
      MEM[FUELREQ_KEY] = { anfragen: [ANFRAGE()], transaktionen: [], belege: [], bewegungen: [], konten: {} };
    });
    afterEach(() => setDemo(false));
    it("annehmen geht durch, auch ohne Fahrzeug im Plan", async () => {
      await kraftstoffRepository.annehmen({ anfrageId: "k1", betragFreigegeben: 23.05, notiz: "ok", bearbeiter: "km", rolle: "kraftstoff" });
      expect(MEM[FUELREQ_KEY].anfragen[0].status).toBe("angenommen");
    });
  });
});
