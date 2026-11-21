// ============================================================
//  NUIT 21.11.2026 (M8.material, suite du n°15 reportée sur le lot n°64 e195a4b21d) — DURCHFÜHRUNG : LE RETRAIT
//  D'UNE CLOCHE ATTEND L'ENVOI ENCORE EN ROUTE DU MÊME ID.
//
//  La file du n°64 ne retient un appel que 4 s. Scénario réel : constat « nicht durchgeführt » (la cloche
//  durchfuehrung:<tag>:<sk> part chez la MA, envoi LENT 5 s), puis la Schicht est rétablie aussitôt (statut
//  « offen ») → retrait du même id. Sans le remède, le retrait passe AVANT l'envoi lent : la cloche « Sie wird
//  nicht vergütet » RESTE pour un fait démenti. Clé `glocke:retrait_attend_envoi_1121` ("an" seul allume).
//  Backend KV réel (démo) ; seul l'envoi est ralenti, il écrit pour de bon. Horloge réelle. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { setDemo, setGlobalDemo, MEM } from "../../lib/storage.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";

const LANGSAM_MS = 5000;
const langsam = new Set();
vi.mock("../../modules/notifications/repository.js", async (orig) => {
  const reel = await orig();
  const R = reel.notificationsRepository;
  const lent = (id) => [...langsam].some((p) => String(id || "").startsWith(p));
  return { ...reel, notificationsRepository: { ...R,
    async sende(n) { if (lent(n && n.id)) await new Promise((r) => { setTimeout(r, LANGSAM_MS); }); return R.sende(n); } } };
});

const { durchfuehrungRepository, _dfGlockenRuhe } = await import("../../modules/durchfuehrung/repository.js");
const { notificationsRepository: N, _resetDemo } = await import("../../modules/notifications/repository.js");
const lade = () => import("../../lib/glockeUnterwegs.js").catch(() => ({}));

const KLE = "glocke:retrait_attend_envoi_1121";
const TAG = "16.11-22.11.26", NAME = "Erfunden, Berta", KEY = "b0:t2:p0";
const ID = `durchfuehrung:${TAG}:${KEY}`;
const negativ = { tag: TAG, name: NAME, maId: "ma-erfunden", schichtKey: KEY, status: "nicht_durchgefuehrt", grundId: "nicht_erschienen",
  akteur: "Erfunden, Dispo", rolle: "einsatzplaner", baustelle: "ERFUNDEN-NORD", schichtDatum: "2026-11-18" };
const glocken = async () => (await N.list({ art: "ma", id: "ma-erfunden" })).filter((n) => n.id === ID).map((n) => n.id);
const schlaf = (ms) => new Promise((r) => { setTimeout(r, ms); });
const ausgelaufen = async () => { await _dfGlockenRuhe(); await schlaf(LANGSAM_MS + 1500); await _dfGlockenRuhe(); };

beforeEach(() => { setDemo(true); setGlobalDemo(false); Object.keys(MEM).forEach((k) => delete MEM[k]); _resetDemo(); langsam.clear();
  vi.spyOn(console, "warn").mockImplementation(() => {}); });
afterEach(() => { vi.restoreAllMocks(); _readFromFuerBank(null); });

async function lentPuisRetabli() {
  langsam.add("durchfuehrung:");
  await durchfuehrungRepository.setzen(negativ);
  await durchfuehrungRepository.setzen({ ...negativ, status: "offen", grundId: "" });
  await ausgelaufen();
}

describe("NUIT 21.11 · suite n°15 → DF n°64 : le retrait attend l'envoi en route", () => {
  it("témoin du décor : envoi lent SANS retrait → la cloche du constat arrive bien", async () => {
    langsam.add("durchfuehrung:");
    await durchfuehrungRepository.setzen(negativ);
    await ausgelaufen();
    expect(await glocken()).toEqual([ID]);
  }, 30000);

  it("clé AN : envoi LENT (> 4 s) puis Schicht rétablie → la cloche du constat NE RESTE PAS", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    await lentPuisRetabli();
    expect(await glocken(), "le retrait est passé AVANT l'envoi lent : la cloche reste").toEqual([]);
  }, 30000);

  it("clé AN : le geste n'attend toujours pas sa cloche (règle du train n°1)", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    langsam.add("durchfuehrung:");
    const t0 = Date.now();
    await durchfuehrungRepository.setzen(negativ);
    await durchfuehrungRepository.setzen({ ...negativ, status: "offen", grundId: "" });
    expect(Date.now() - t0).toBeLessThan(1500);
    await ausgelaufen();
  }, 30000);

  it("TÉMOIN — clé ÉTEINTE (absente) : la course d'aujourd'hui — la cloche RESTE après le retrait", async () => {
    _readFromFuerBank({});
    await lentPuisRetabli();
    expect(await glocken()).toEqual([ID]);
  }, 30000);

  for (const [name, wert] of [['""', ""], ['"aus"', "aus"], ['"ein"', "ein"], ["true", true], ['"AN"', "AN"]])
    it(`TÉMOIN — clé ÉTEINTE (${name}) : la garde est fermée, rien n'est noté, le retrait part tout de suite`, async () => {
      _readFromFuerBank({ [KLE]: wert });
      const M = await lade();
      expect(M.rueckzugWartetAn ? M.rueckzugWartetAn() : false).toBe(false);
      if (M.glockenUnterwegs) {
        const g = M.glockenUnterwegs("[banc]");
        g.unterwegsMerken("x:1", new Promise(() => {}));
        let gerufen = false;
        await g.nachUnterwegs("x:1", () => { gerufen = true; });
        expect(gerufen, "rien n'attend sous AUS").toBe(true);
      }
    });
});
