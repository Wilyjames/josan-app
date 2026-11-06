import { describe, it, expect } from "vitest";
globalThis.window = globalThis.window || { addEventListener() {}, removeEventListener() {}, location: { href: "http://localhost/", search: "" } };
globalThis.document = globalThis.document || { addEventListener() {}, removeEventListener() {}, hidden: false, documentElement: { style: {}, classList: { add() {}, remove() {} } } };
globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem() {}, removeItem() {}, key: () => null, length: 0 };
const PS = await import("../../modules/einsatzsteuerung/planSenden.js");
const { wKey } = await import("../../modules/bestaetigung/logic.js");
const { planNachricht, planEmpfaenger } = await import("../../lib/planNachricht.js");
const { deckendeAbwesenheit } = await import("../../modules/abwesenheit/deckung.js");
const tp = () => ({ uhrzeit: "07:00-15:00", kunde: "K", status: "" });
const z = (gm, maId) => ({ funktion: "SAKRA", gemeldet: gm, maId });
const STAMM = { mitarbeiter: [{ id: "ma-7", name: "John Doe" }] };
for (const [TAG, MON] of [["09.11-15.11.26", "2026-11-08T23:00:00.000Z"], ["30.11-06.12.26", "2026-11-29T23:00:00.000Z"]]) {
  const W = { tag: TAG, monday: MON, blocks: [{ addr: "S", titles: ["B", "B", "", "", "", "", ""], days: [tp(), tp(), {}, {}, {}, {}, {}],
    pers: [{ perDay: [z("Jon Doe", "ma-7"), z("John Doe", "ma-7"), {}, {}, {}, {}, {}] }] }] };
  describe(`PROBE wa.me (${TAG})`, () => {
    it("WhatsAppExport : eins brut, message de « Jon Doe » = lundi seul, mais clés des DEUX noms", () => {
      const eins = PS.planSendenEinsaetze(W);                      // = App.jsx WhatsAppExport `eins`
      console.log("PROBE names(wa.me)", JSON.stringify(planEmpfaenger(eins)));
      const msg = planNachricht("Jon Doe", W, eins, 0, {}, STAMM, {});
      const keys = PS.waSchluesselDerPerson(W, eins, "Jon Doe");
      const ws = Object.fromEntries(keys.map((k) => [k, "2026-11-05T10:00:00Z"]));
      const lage = PS.planSendenLage({ week: W, waState: ws, stammdaten: STAMM });
      const ng = PS.nichtGesendeteSchichten({ week: W, waState: ws, stammdaten: STAMM });
      console.log("PROBE", TAG, "einsaetzeImText=", (msg.match(/(\d+) Einsätze?/) || [])[0], "dienstag=", /Dienstag/.test(msg), "keys=", keys.length, "zuSenden=", JSON.stringify(lage.zuSenden), "marken=", ng.size);
      expect(/Dienstag/.test(msg)).toBe(false);
      expect(lage.zuSenden).toEqual([]);   // le mardi n'est jamais parti, et rien ne le dit
    });
  });
}
describe("PROBE deckung.js (client) — cas limites", () => {
  const base = { id: "u1", typ: "urlaub", mitarbeiterId: "h1", name: "Max Muster", von: "2026-11-09", bis: "2026-11-09", status: "genehmigt" };
  const c = (a, freigaben = null, iso = "2026-11-09", maId = "h1", name = "Max Muster") => !!deckendeAbwesenheit({ antraege: [a], freigaben, maId, name, iso });
  it("table", () => {
    const t = {
      halbtag_meme_jour: c({ ...base, von: "2026-11-09T12:00", bis: "2026-11-09T18:00" }),
      abgelehnt: c({ ...base, status: "abgelehnt" }),
      offen: c({ ...base, status: "offen" }),
      chevauche_mois: c({ ...base, von: "2026-11-28", bis: "2026-12-02" }, null, "2026-12-01"),
      sans_maid_par_nom: c({ ...base, mitarbeiterId: "" }, null, "2026-11-09", "", "max  muster"),
      freigabe_null: c(base, { u1: null }),
      bis_texte: c({ ...base, bis: "offen" }, null, "2026-11-12"),
      deletedAt_false: c({ ...base, deletedAt: false }),
      date_invalide: c({ ...base, von: "2026-02-30", bis: "2026-02-30" }, null, "2026-11-09"),
    };
    console.log("PROBE-CLIENT", JSON.stringify(t));
  });
});
