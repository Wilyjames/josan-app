// ============================================================
//  NUIT 21.11.2026 (M8.fuhrpark, n°188 c) — KRAFTSTOFF · LA CLOCHE « Neue Kraftstoff-Anfrage » RESTAIT APRÈS LA DÉCISION.
//
//  einreichen pose chez le Kraftstoff-Manager ks-anfrage:<anfrage> (« Neue Kraftstoff-Anfrage » / « Nachträgliche
//  Tankung — zu prüfen »). annehmen et ablehnen écrivent la décision, préviennent le Mitarbeiter… et laissent la
//  cloche du Manager : il garde un avis « à traiter » pour une demande déjà tranchée. Le lot RETIRE une cloche
//  visible → clé neuve AUS kraftstoff:anfrage_glocke_weg_1121 ; le retrait part en tâche de fond (règle du train n°1).
//  Backend KV réel. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, setGlobalDemo, sSet, sGet } from "../../lib/storage.js";
import * as KR from "../../modules/kraftstoff/repository.js";
import { _kvBackend, _resetDemo, notificationsRepository } from "../../modules/notifications/repository.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";

const { kraftstoffRepository, FUELREQ_KEY } = KR;
const CLE = "kraftstoff:anfrage_glocke_weg_1121";
const KF = { art: "dispo", drole: "kraftstoff" };
const WER = { bearbeiter: "Kraftstoff-Bank", rolle: "kraftstoff" };
const LEER = () => ({ anfragen: [], transaktionen: [], belege: [], bewegungen: [], chats: [], rueckzahlungen: [], lohnabzuege: [], belegverluste: [], konten: {}, verbrauchRegeln: {} });
const pause = (ms = 30) => new Promise((r) => { setTimeout(r, ms); });
const offen = async (id) => (await _kvBackend.list(KF)).filter((n) => n.id === "ks-anfrage:" + id).length;
let n = 0;
const neu = () => { n += 1; return kraftstoffRepository.einreichen({ maId: "M" + n, name: "P-Bank-" + n, betragVorschlag: 30, datum: "2026-11-25", schichtId: "s" + n, baustelle: "BS" }); };
const GESTEN = [
  ["annehmen", (a) => kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 30, notiz: "ok", ...WER })],
  ["ablehnen", (a) => kraftstoffRepository.ablehnen({ anfrageId: a.id, grund: "keine Fahrt geplant", ...WER })]];

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); setGlobalDemo(false); _resetDemo(); _readFromFuerBank({ [CLE]: "an" });
  setVerlaufAkteur({ name: "Kraftstoff-Bank", rolle: "kraftstoff", drole: "kraftstoff" });
  await sSet(FUELREQ_KEY, LEER());
});
afterEach(() => { vi.restoreAllMocks(); });

describe("NUIT 21.11 · Kraftstoff — la demande tranchée quitte la cloche du Manager (sous clé)", () => {
  it("témoin : la demande déposée sonne chez le Manager", async () => {
    const a = await neu(); expect(await offen(a.id)).toBe(1);
  });
  it("la clé du lot : son nom, lue « an » seulement", () => {
    expect(KR.KS_ANFRAGE_GLOCKE_WEG_SCHALTER).toBe(CLE); expect(KR.ksAnfrageGlockeWegAn()).toBe(true);
    for (const k of [null, {}, { [CLE]: "" }, { [CLE]: "aus" }, { [CLE]: "ein" }, { [CLE]: true }, { [CLE]: "AN" }]) { _readFromFuerBank(k); expect(KR.ksAnfrageGlockeWegAn(), JSON.stringify(k)).toBe(false); }
  });
  for (const [name, geste] of GESTEN) {
    it(`clé ALLUMÉE — ${name} : la cloche « Neue Kraftstoff-Anfrage » part ; une AUTRE demande garde la sienne`, async () => {
      const a = await neu(), b = await neu();
      await geste(a); await pause();
      expect(await offen(a.id)).toBe(0);
      expect(await offen(b.id)).toBe(1);
    });
    for (const [nom, karte] of [["carte absente", null], ["clé absente", {}], ['""', { [CLE]: "" }], ['"aus"', { [CLE]: "aus" }], ['"ein"', { [CLE]: "ein" }], ["true", { [CLE]: true }], ['"AN"', { [CLE]: "AN" }]])
      it(`témoin des cartes — ${name}, ${nom} : éteint, la cloche reste (l'app d'hier)`, async () => {
        const a = await neu(); _readFromFuerBank(karte);
        await geste(a); await pause();
        expect(await offen(a.id)).toBe(1);
      });
    it(`${name} n'attend pas le retrait : porte muette → le geste rend la main et la décision est écrite`, async () => {
      const a = await neu();
      vi.spyOn(notificationsRepository, "zurueckziehen").mockImplementation(() => new Promise(() => {}));
      const r = await Promise.race([geste(a).then(() => "rendu", (e) => "levé: " + e.message), new Promise((x) => setTimeout(() => x("figé"), 1500))]);
      expect(r).toBe("rendu");
      expect((await sGet(FUELREQ_KEY, null)).anfragen.find((x) => x.id === a.id).status).toBe(name === "annehmen" ? "angenommen" : "abgelehnt");
    }, 10000);
  }
});
