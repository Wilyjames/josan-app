// AUDIT2-1113 · A2-gestes-07 et -08 — décisions du propriétaire (13.11 04:40Z, choix a), sous interrupteurs AUS.
import { it, expect, vi, beforeEach, afterEach } from "vitest";
const meldungen = new Map();
vi.mock("../../../modules/notifications/repository.js", () => ({
  notificationsRepository: {
    async sende(m) { meldungen.set(m.id, m); return m; },
    async zurueckziehen(id) { meldungen.delete(id); return { id }; },
  },
}));
const { MEM, setDemo } = await import("../../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");
const { _readFromFuerBank } = await import("../../../data/backendFlag.js");
const { notationRepository, BITTE_ZUR_KARTE_SCHALTER } = await import("../../../modules/notation/repository.js");
const { objektivAnzeige, OBJEKTIV_MIT_PUNKTEN_SCHALTER } = await import("../../../modules/notation/logic.js");
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); meldungen.clear();
  setVerlaufAkteur({ name: "EL", rolle: "einsatzleiter", drole: "einsatzleiter" }); });
afterEach(() => _readFromFuerBank(null));
const bitte = async () => { const s = await notationRepository.stellungnahmeSpeichern({ baustelle: "B", betreff: "X", verursacher: ["m1"], erstelltVon: "einsatzleiter" }); return meldungen.get("stellungnahme:" + s.id + ":m1"); };

it("07 AUS : la cloche ouvre le modal Gespräch (n°205, aujourd'hui)", async () => {
  expect((await bitte()).ziel).toEqual({ tab: "antr", modal: "gespraech" });
});
it("07 EIN : la cloche mène à l'onglet de la carte du dossier, sans modal", async () => {
  _readFromFuerBank({ [BITTE_ZUR_KARTE_SCHALTER]: "an" });
  expect((await bitte()).ziel).toEqual({ tab: "antr" });
});

const n = { objektiv: 90, ereignisse: [
  { quelle: "tankbeleg_fehlt", delta: -2 }, { quelle: "tankbeleg_fehlt", delta: -2 }, { quelle: "ln_verspaetung", delta: -3 },
  { quelle: "bestaetigungs_quote", delta: -5 }, { quelle: "stellungnahme", delta: -10 }] };
it("08 AUS : le taux seul (aujourd'hui)", () => {
  expect(objektivAnzeige(100, n)).toBe(100);
  expect(objektivAnzeige(null, n)).toBe(90);
});
it("08 EIN : taux + points objectifs posés (LN, Tankbeleg, Dokument), borné", () => {
  _readFromFuerBank({ [OBJEKTIV_MIT_PUNKTEN_SCHALTER]: "an" });
  expect(objektivAnzeige(100, n)).toBe(93);
  expect(objektivAnzeige(null, n)).toBe(90);
  expect(objektivAnzeige(2, n)).toBe(0);
});
