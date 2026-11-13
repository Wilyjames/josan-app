// FAUTE-A2-partiels-13 (audit 13.11, mineure ; décision M1 07:48Z) — changer de remplaçant efface les oui. Monde inventé.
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

describe("FAUTE-A2-partiels-13 · un oui se donne pour UNE personne", () => {
  it("oui pour A, puis B choisi avant l'étape 1 → les oui sont effacés, l'étape redevient offen", async () => {
    await K.vorbereiten({ kette: KETTE_ABWESENHEIT, kontext: KONTEXT });
    const f = await K.freigeben({ ketteId: ID, schritte: ["plan_ersetzen"] });
    expect(f.gegeben, "prémisse : le oui est posé").toEqual(["plan_ersetzen"]);
    const r = await K.vorbereiten({ kette: KETTE_ABWESENHEIT, kontext: { ...KONTEXT, ersatz: "Nora Beispiel", ersatzMaId: "ma-nora" } });
    expect(r.refus).toBeFalsy();
    expect(r.kette.kontext.ersatz).toBe("Nora Beispiel");
    const s = r.kette.schritte.find((x) => x.code === "plan_ersetzen");
    expect(s.freigabe, "le oui donné pour Adel ne vaut pas pour Nora").toBeFalsy();
    expect(s.stand).toBe("offen");
  });
  it("témoin : rejouer le MÊME remplaçant garde le oui", async () => {
    await K.vorbereiten({ kette: KETTE_ABWESENHEIT, kontext: KONTEXT });
    await K.freigeben({ ketteId: ID, schritte: ["plan_ersetzen"] });
    await K.vorbereiten({ kette: KETTE_ABWESENHEIT, kontext: KONTEXT });
    const k = (await sGet("state:ketten", [])).find((x) => x.id === ID);
    expect(k.schritte.find((x) => x.code === "plan_ersetzen").freigabe).toBeTruthy();
  });
});
