// ============================================================
//  L1 · 30.11.2026 (C03-ERSATZ) — la demande de confirmation au remplaçant.
//   ① la cloche « Ersatzschicht — bitte bestätigen » porte la Schicht (ziel) — rouge sur eab71a3d38 : aucun ziel ;
//   ② sous read_from["ketten:bestaetigung_nach_senden_1130"] = "an", l'étape 2 attend que la case du
//      remplaçant lui soit VISIBLE (Plan senden) — rouge sur eab71a3d38 : la demande part sur une case invisible.
//   AUS : l'étape 2 part comme hier. Monde inventé (aucun vrai nom).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi, beforeAll, afterAll } from "vitest";   // M13 décision 139 : + vi, beforeAll, afterAll
import { MEM, setDemo, sSet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { _resetDemo, notificationsRepository } from "../../modules/notifications/repository.js";
import { planungRepository } from "../../data/repositories/planung.js";
import { setSchreibRechteAktuell } from "../../lib/roles.js";
import { kettenRepository as K } from "../../lib/ketten/repository.js";
import { KETTE_ABWESENHEIT } from "../../lib/ketten/abwesenheit.js";
import { wKey } from "../../modules/bestaetigung/logic.js";

const SCHALTER = "ketten:bestaetigung_nach_senden_1130";
const ABWESEND = "Karim Muster", ERSATZ = "Adel Muster";
const TAG = "07.12-13.12.26", DATUM = "2026-12-11", SID = "sid-musterstadt-1";
const KONTEXT = { block: 0, tag: 4, pi: 0, weekTag: TAG, sid: SID, baustelle: "Musterstadt", abwesender: ABWESEND,
  ersatz: ERSATZ, ersatzMaId: "ma-adel", funktion: "150 SA", datum: DATUM };
const LAGE = { darfEingeplant: () => true, kundenregelGeprueft: true };
const welt = () => ({
  tag: TAG, monday: "2026-12-07",
  blocks: [{
    titles: ["", "", "", "", "Musterstadt", "", ""],
    days: [{}, {}, {}, {}, { uhrzeit: "22:00-06:00", kunde: "Musterbahn Beispiel", anr: "A-9001", sid: SID }, {}, {}],
    pers: [{ perDay: [{}, {}, {}, {}, { gemeldet: ABWESEND, maId: "ma-karim", funktion: "150 SA" }, {}, {}] }],
  }],
});
const woche = () => planungRepository.readWeek(TAG);
const cloches = async () => (await notificationsRepository.list({ art: "ma", id: "ma-adel" })).filter((n) => n && n.typ === "schicht_bestaetigung");

async function bisPlan() {
  await planungRepository.writeWeek(TAG, welt());
  await sSet("app:stammdaten", { mitarbeiter: [{ id: "ma-adel", name: ERSATZ }, { id: "ma-karim", name: ABWESEND }] });
  const a = await K.vorbereiten({ kette: KETTE_ABWESENHEIT, kontext: KONTEXT });
  await K.freigeben({ ketteId: a.kette.id, schritte: ["plan_ersetzen", "bestaetigung_anfordern"] });
  const s1 = await K.schrittAusfuehren({ ketteId: a.kette.id, schritt: "plan_ersetzen", woche: await woche(), ...LAGE });
  expect(s1.art, JSON.stringify(s1.refus || s1.fehler || null)).toBe("erledigt");
  return a.kette.id;
}
const schritt2 = async (id) => K.schrittAusfuehren({ ketteId: id, schritt: "bestaetigung_anfordern", woche: await woche(), ...LAGE });

beforeEach(async () => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  _resetDemo();
  await sSet("state:antraege", [{ id: "antrag-muster-1", typ: "Urlaub", name: ABWESEND, von: DATUM, bis: DATUM, status: "genehmigt" }]);
  setVerlaufAkteur({ name: "Gerda Muster", drole: "master" });
});
afterEach(() => { _readFromFuerBank(null); setVerlaufAkteur(null); setSchreibRechteAktuell(null); setDemo(false); });

// M13 (06.12) décision 139 : le banc a été écrit le 30.11 pour la semaine du 07.12 (DATUM 11.12) ; l'état de la case dépend de
// l'horloge (vert jusqu'au 11.12, rouge à partir du 12.12 : C03 ②). L'horloge du banc est FIGÉE au 30.11 12:00 Berlin (Date simulée).
const JETZT = "2026-11-30T11:00:00.000Z";   // M13 décision 139
beforeAll(() => {   // M13 décision 139 : horloge figée + garde
  vi.useFakeTimers({ toFake: ["Date"], now: new Date(JETZT), shouldAdvanceTime: true });
  expect(new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" }), "horloge du banc figée au 30.11 (Berlin)").toBe("2026-11-30");
});
afterAll(() => { vi.useRealTimers(); });   // M13 décision 139

describe("C03 ① · la cloche du remplaçant ouvre sa Schicht", () => {
  it("AUS : l'étape 2 part comme hier, et la cloche porte { tab: plan, weekTag, block, tag }", async () => {
    _readFromFuerBank({});
    const id = await bisPlan();
    const s2 = await schritt2(id);
    expect(s2.art, JSON.stringify(s2.refus || s2.fehler || null)).toBe("erledigt");
    const [c] = await cloches();
    expect(c && c.ziel).toEqual({ tab: "plan", weekTag: TAG, block: 0, tag: 4 });
  });
});

describe("C03 ② · sous AN (envoi d'AVANT la pose)", () => {
  it("AN, semaine envoyée au remplaçant AVANT que la chaîne pose sa case : l'étape 2 attend", async () => {
    _readFromFuerBank({ [SCHALTER]: "an" });
    const id = await bisPlan();
    await sSet("state:wa", { [wKey(TAG, ERSATZ)]: "2026-11-01T00:00:00.000Z" });
    const s2 = await schritt2(id);
    expect(s2.art).not.toBe("erledigt");
    expect(await cloches()).toHaveLength(0);
  });
});

describe("C03 ② · sous AN, pas de demande sur une case que le remplaçant ne voit pas", () => {
  it("AN, semaine jamais envoyée au remplaçant : l'étape 2 attend `ersatz_plan_gesendet`, aucune cloche", async () => {
    _readFromFuerBank({ [SCHALTER]: "an" });
    const id = await bisPlan();
    const s2 = await schritt2(id);
    expect(s2.art).not.toBe("erledigt");
    expect(JSON.stringify(s2)).toContain("ersatz_plan_gesendet");
    expect(await cloches()).toHaveLength(0);
  });
  it("AN, plan envoyé au remplaçant (state:wa) : l'étape 2 part", async () => {
    _readFromFuerBank({ [SCHALTER]: "an" });
    const id = await bisPlan();
    await sSet("state:wa", { [wKey(TAG, ERSATZ)]: new Date(Date.now() + 60000).toISOString() });   // Plan senden APRÈS la pose de l'étape 1
    const s2 = await schritt2(id);
    expect(s2.art, JSON.stringify(s2.refus || s2.fehler || null)).toBe("erledigt");
    expect(await cloches()).toHaveLength(1);
  });
});
