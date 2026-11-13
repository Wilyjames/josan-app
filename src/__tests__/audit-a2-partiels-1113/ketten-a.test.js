// AUDIT A2-partiels (13.11) — FAUTE-A2-partiels-01 (ketten).
// Après l'étape 1 (plan écrit), choisir un autre remplaçant : la porte rend
// `unveraendert` sans `refus`, l'hôte n'affiche rien → le Dispo croit que
// l'autre personne est prévue. Exigence : kette.js:345 (« il refuse le
// changement dès qu'une étape est partie, et il le TRACE ») ; repository.js:640.
// Monde inventé.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { _resetDemo } from "../../modules/notifications/repository.js";
import { planungRepository } from "../../data/repositories/planung.js";
import { setSchreibRechteAktuell } from "../../lib/roles.js";
import { kettenRepository as K, ketteId } from "../../lib/ketten/repository.js";
import { KETTE_ABWESENHEIT } from "../../lib/ketten/abwesenheit.js";

const TAG = "KW40-26", DATUM = "2026-10-02";
const KONTEXT = { block: 0, tag: 4, pi: 0, weekTag: TAG, sid: "sid-x-1", baustelle: "Musterstadt",
  abwesender: "Karim Muster", ersatz: "Adel Muster", ersatzMaId: "ma-adel", funktion: "150 SA", datum: DATUM };
const welt = () => ({ tag: TAG, monday: "2026-09-28", blocks: [{
  titles: ["", "", "", "", "Musterstadt", "", ""],
  days: [{}, {}, {}, {}, { uhrzeit: "22:00-06:00", kunde: "Musterbahn", anr: "A-1", sid: "sid-x-1" }, {}, {}],
  pers: [
    { perDay: [{}, {}, {}, {}, { gemeldet: "Karim Muster", maId: "ma-karim", funktion: "150 SA" }, {}, {}] },
    { perDay: [{}, {}, {}, {}, { gemeldet: "Nora Beispiel", maId: "ma-nora", funktion: "100 SiPO" }, {}, {}] },
  ] }] });
const LAGE = { darfEingeplant: () => true, kundenregelGeprueft: true };
const ID = ketteId(KETTE_ABWESENHEIT, KONTEXT);

beforeEach(async () => {
  setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; _resetDemo();
  await planungRepository.writeWeek(TAG, welt());
  await sSet("state:antraege", [{ id: "a1", typ: "Urlaub", name: "Karim Muster", von: DATUM, bis: DATUM, status: "genehmigt" }]);
  setVerlaufAkteur({ name: "Test Dispo", drole: "einsatzleiter" });
});
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); setDemo(false); });

describe("FAUTE-A2-partiels-01 · autre remplaçant après l'étape 1", () => {
  it("la porte refuse (refus nommé) ou trace, elle ne rend pas un succès muet", async () => {
    await K.vorbereiten({ kette: KETTE_ABWESENHEIT, kontext: KONTEXT });
    await K.freigeben({ ketteId: ID, schritte: ["plan_ersetzen"] });
    const w = await planungRepository.readWeek(TAG);
    const e = await K.schrittAusfuehren({ ketteId: ID, schritt: "plan_ersetzen", woche: w, ...LAGE });
    expect(e.refus, "étape 1 doit passer (prémisse)").toBeFalsy();
    const r = await K.vorbereiten({ kette: KETTE_ABWESENHEIT, kontext: { ...KONTEXT, ersatz: "Nora Beispiel", ersatzMaId: "ma-nora" } });
    // Le geste le DIT : un refus que l'hôte affiche (refusText lit r.refus.text) …
    expect(r.refus, "avant la correction : unveraendert:true, aucun refus").toBeTruthy();
    expect(r.refus.code).toBe("ersatz_gesperrt");
    expect(r.refus.text).toBeTruthy();
    expect(r.unveraendert, "et le récit reste « rien n'a changé » (F47 ⑤)").toBe(true);
    // … et le remplaçant du dossier n'a pas changé.
    const k = (await sGet("state:ketten", [])).find((x) => x.id === ID);
    expect(k.kontext.ersatz).toBe("Adel Muster");
  });
  it("rejouer le MÊME remplaçant après l'étape 1 reste un no-op nommé (pas de refus)", async () => {
    await K.vorbereiten({ kette: KETTE_ABWESENHEIT, kontext: KONTEXT });
    await K.freigeben({ ketteId: ID, schritte: ["plan_ersetzen"] });
    const w = await planungRepository.readWeek(TAG);
    await K.schrittAusfuehren({ ketteId: ID, schritt: "plan_ersetzen", woche: w, ...LAGE });
    const r = await K.vorbereiten({ kette: KETTE_ABWESENHEIT, kontext: KONTEXT });
    expect(r.refus).toBeFalsy();
  });
  it("avant toute étape partie, changer de remplaçant reste permis", async () => {
    await K.vorbereiten({ kette: KETTE_ABWESENHEIT, kontext: KONTEXT });
    const r = await K.vorbereiten({ kette: KETTE_ABWESENHEIT, kontext: { ...KONTEXT, ersatz: "Nora Beispiel", ersatzMaId: "ma-nora" } });
    expect(r.refus).toBeFalsy();
    expect(r.kette.kontext.ersatz).toBe("Nora Beispiel");
  });
});
