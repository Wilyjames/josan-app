// ============================================================
//  NUIT 21.11.2026 (M8.material, suite du n°15 reportée sur le lot n°212 c4b129b563) — UNTERKUNFT, LA FILE
//  UNIQUE DU MODULE (glockenReihe.js) : LE RETRAIT D'UNE CLOCHE ATTEND L'ENVOI ENCORE EN ROUTE DU MÊME ID.
//
//  La file ne retient un appel que 4 s. Scénario réel propre au n°212 : une Belegung SANS compte est posée
//  (« Belegung ohne Konto » part chez chaque profil, envoi LENT 5 s), puis elle est retirée aussitôt
//  (aufenthaltEntfernen.js l.50 : les retraits passent maintenant par la file). Sans le remède, le retrait
//  passe AVANT l'envoi lent : la cloche « ohne Konto » RESTE pour une Belegung qui n'existe plus.
//  Second scénario (repository.js, même file) : la maison d'UNE place déborde puis la Zuordnung est close.
//  Clé `glocke:retrait_attend_envoi_1121` ("an" seul allume). Backend KV réel (démo) ; seul l'envoi est
//  ralenti, il écrit pour de bon. Horloge réelle. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { setDemo, setGlobalDemo, MEM, sSet } from "../../lib/storage.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";

const LANGSAM_MS = 5000;
const langsam = new Set();
vi.mock("../../modules/notifications/repository.js", async (orig) => {
  const reel = await orig();
  const R = reel.notificationsRepository;
  const lent = (id) => [...langsam].some((p) => String(id || "").startsWith(p));
  const warte = () => new Promise((r) => { setTimeout(r, LANGSAM_MS); });
  return { ...reel, notificationsRepository: { ...R,
    async sende(n) { if (lent(n && n.id)) await warte(); return R.sende(n); },
    async sendeAlle(l) { if ((l || []).some((n) => lent(n && n.id))) await warte(); return R.sendeAlle(l); } } };
});

const U = await import("../../modules/unterkunft/repository.js");
const { aufenthaltRepository } = await import("../../modules/unterkunft/aufenthaltEntfernen.js");
const { _ukGlockenRuhe } = await import("../../modules/unterkunft/glockenReihe.js");
const { notificationsRepository: N, _resetDemo } = await import("../../modules/notifications/repository.js");
const lade = () => import("../../lib/glockeUnterwegs.js").catch(() => ({}));

const KLE = "glocke:retrait_attend_envoi_1121";
const HEUTE = new Date().toISOString().slice(0, 10);
const schlaf = (ms) => new Promise((r) => { setTimeout(r, ms); });
const ausgelaufen = async (n) => { await _ukGlockenRuhe(); await schlaf(LANGSAM_MS * n + 1500); await _ukGlockenRuhe(); };
const glocken = async (praefix, suffix) => { const out = []; for (const d of U.UNTERKUNFT_BELEGUNG_EMPFAENGER.concat(U.UNTERKUNFT_KAPAZITAET_EMPFAENGER || []))
  out.push(...(await N.list({ art: "dispo", drole: d })).filter((n) => String(n.id).startsWith(praefix) && n.id.endsWith(suffix)).map((n) => n.id));
  return [...new Set(out)].sort(); };
const haus = async () => (await U.unterkunftRepository.liste()).find((x) => x.id === "u1");

beforeEach(async () => {
  setDemo(true); setGlobalDemo(false); Object.keys(MEM).forEach((k) => delete MEM[k]); _resetDemo(); langsam.clear();
  await sSet(U.UNTERKUNFT_KEY, { unterkuenfte: [
    { id: "u1", name: "P-Bank-Haus", plaetze: 4, status: "Aktiv", adresse: "Bankweg 1, 67059 Ludwigshafen", belegungen: [], zahlungen: [] },
    { id: "u15", name: "P-BANC-UK-15", plaetze: 1, status: "Aktiv", adresse: "Teststr. 1", belegungen: [], zahlungen: [] }] });
  MEM["state:unterkunft_zuordnungen"] = { zuordnungen: [] };
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => { vi.restoreAllMocks(); _readFromFuerBank(null); });

/** Une Belegung SANS compte (envoi lent de « ohne Konto »), retirée aussitôt. Rend son id. */
async function ohneKontoLentPuisEntfernt() {
  langsam.add("uk-belegt-namenlos:");
  await U.unterkunftRepository.belegen("u1", { name: "P-Bank-Gast", von: "2099-12-07", bis: "2099-12-11" }, "Dispo-Bank");
  const b = (await haus()).belegungen.find((x) => x.name === "P-Bank-Gast");
  await aufenthaltRepository.aufenthaltEntfernen("u1", b.id, "Plan geändert", "Dispo-Bank", { heute: "2099-11-21" });
  await ausgelaufen(U.UNTERKUNFT_BELEGUNG_EMPFAENGER.length);
  return b.id;
}

describe("NUIT 21.11 · suite n°15 → uk n°212 : le retrait attend l'envoi en route (file unique du module)", () => {
  it("témoin du décor : envoi lent SANS retrait → « ohne Konto » arrive chez chaque profil", async () => {
    langsam.add("uk-belegt-namenlos:");
    await U.unterkunftRepository.belegen("u1", { name: "P-Bank-Gast", von: "2099-12-07", bis: "2099-12-11" }, "Dispo-Bank");
    const b = (await haus()).belegungen.find((x) => x.name === "P-Bank-Gast");
    await ausgelaufen(U.UNTERKUNFT_BELEGUNG_EMPFAENGER.length);
    expect(await glocken("uk-belegt-namenlos:", ":" + b.id)).toEqual(U.UNTERKUNFT_BELEGUNG_EMPFAENGER.map((d) => `uk-belegt-namenlos:${d}:${b.id}`).sort());
  }, 40000);

  it("clé AN — aufenthaltEntfernen.js (n°212) : envoi LENT puis retrait de la Belegung → AUCUNE cloche « ohne Konto » ne reste", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    const bid = await ohneKontoLentPuisEntfernt();
    expect(await glocken("uk-belegt-namenlos:", ":" + bid), "le retrait est passé AVANT l'envoi lent : la cloche reste").toEqual([]);
  }, 40000);

  it("clé AN — repository.js : la maison déborde (envoi LENT) puis `beenden` → AUCUNE cloche « Kapazität » ne reste", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    langsam.add("uk-kap:");
    const z = await U.unterkunftZuordnungRepository.anlegen({ unterkunftId: "u15", baustelle: "P-BANC-BAU", von: HEUTE, geplant: 3, tatsaechlich: 0 }, "Unterkunft");
    await U.unterkunftZuordnungRepository.beenden(z.id, HEUTE, "Unterkunft", "Banc n212");
    await ausgelaufen(U.UNTERKUNFT_KAPAZITAET_EMPFAENGER.length);
    expect(await glocken("uk-kap:", ":u15")).toEqual([]);
  }, 40000);

  it("clé AN : le geste n'attend toujours pas sa cloche (règle du train n°1)", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    langsam.add("uk-belegt-namenlos:");
    const t0 = Date.now();
    await U.unterkunftRepository.belegen("u1", { name: "P-Bank-Gast", von: "2099-12-07", bis: "2099-12-11" }, "Dispo-Bank");
    const b = (await haus()).belegungen.find((x) => x.name === "P-Bank-Gast");
    await aufenthaltRepository.aufenthaltEntfernen("u1", b.id, "Plan geändert", "Dispo-Bank", { heute: "2099-11-21" });
    expect(Date.now() - t0).toBeLessThan(1500);
    await ausgelaufen(U.UNTERKUNFT_BELEGUNG_EMPFAENGER.length);
  }, 40000);

  it("TÉMOIN — clé ÉTEINTE (absente) : la course d'aujourd'hui — au moins une cloche « ohne Konto » RESTE après le retrait", async () => {
    _readFromFuerBank({});
    const bid = await ohneKontoLentPuisEntfernt();
    expect((await glocken("uk-belegt-namenlos:", ":" + bid)).length).toBeGreaterThan(0);
  }, 40000);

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
