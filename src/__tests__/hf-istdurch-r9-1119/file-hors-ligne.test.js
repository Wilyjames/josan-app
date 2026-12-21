// 19.11.2026 · HF ist-durch R9, défaut ② — LA VRAIE FILE (mode équipe, lib/storage.js) pour la clé de la Durchführung.
// Ce que l'Istzeit du Lohn lit après `durchfuehrungRepository.setzen` (`stempel` avant, `nichtGesendet` après,
// lib/nichtGesendet.js) dit-il vrai sur la file réelle ? Un 500 ou une coupure : l'écriture attend (sSet se résout),
// `nichtGesendet` le voit ; au retour du réseau elle part SEULE (l'envoi automatique reste). Un 403 : sSet rejette
// (le message d'échec existant). Le chemin heureux : rien n'attend. MONDE INVENTÉ.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const KEY = "state:durchfuehrung";
function stubWelt() {
  const lager = new Map(); const schreibungen = []; let wirft = null;
  const teamSpeicher = {
    kontoId: () => "konto-r9", sitzungBeenden() {},
    async get(k) { return lager.has(k) ? { value: lager.get(k), version: 1, da: true } : null; },
    async set(k, v, erw) { if (wirft) throw wirft; schreibungen.push({ k, v, erw }); lager.set(k, v); return { version: 2 }; },
    subscribe() { return () => {}; },
  };
  return { schreibungen, teamSpeicher, wirf: (e) => { wirft = e; }, heile: () => { wirft = null; } };
}
function stubLocalStorage() { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; }
const fehler = (status, message, code) => Object.assign(new Error(message), { status, ...(code ? { code } : {}) });
const WERT = { "02.11-08.11.26_testperson gamma": { schichten: { "b0:t0:p0": { st: "durchgefuehrt", notiz: "erfunden" } } } };

describe("défaut ② — la file réelle de state:durchfuehrung, lue comme l'Istzeit la lit", () => {
  let welt, S, NG;
  beforeEach(async () => {
    welt = stubWelt();
    vi.stubGlobal("window", {}); vi.stubGlobal("localStorage", stubLocalStorage());
    vi.resetModules();
    S = await import("../../lib/storage.js");
    NG = await import("../../lib/nichtGesendet.js");
    S.setDemo(false);
    window.storage = welt.teamSpeicher;
    vi.spyOn(console, "warn").mockImplementation(() => {}); vi.spyOn(console, "info").mockImplementation(() => {});
  });
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

  for (const [wie, e] of [["erreur 500", fehler(500, "Schreibpanne (erfunden)")], ["coupure (Failed to fetch)", new TypeError("Failed to fetch")]]) {
    it(`${wie} : sSet se résout, l'écriture attend, nichtGesendet le voit ; au retour du réseau elle part seule`, async () => {
      const vor = NG.stempel(KEY);
      welt.wirf(e);
      await S.sSet(KEY, WERT);   // se résout : la saisie est en file, pas perdue
      expect(NG.nichtGesendet(KEY, vor)).toBe(true);
      expect(S.ausstehendeSchreibungen().map((x) => [x.key, x.grund])).toEqual([[KEY, "netz"]]);
      expect(welt.schreibungen).toHaveLength(0);
      welt.heile();
      const r = await S.ausstandSenden();
      expect(r.gesendet).toBe(1);
      expect(S.ausstehendeSchreibungen()).toHaveLength(0);
      expect(JSON.parse(welt.schreibungen[0].v)).toEqual(WERT);
    });
  }
  it("refus 403 : sSet rejette — l'Istzeit garde son message d'échec existant", async () => {
    welt.wirf(fehler(403, "permission denied (erfunden)", "42501"));
    await expect(S.sSet(KEY, WERT)).rejects.toThrow();
  });
  it("chemin heureux : l'écriture passe, rien n'attend (pas de faux « wartet »)", async () => {
    const vor = NG.stempel(KEY);
    await S.sSet(KEY, WERT);
    expect(NG.nichtGesendet(KEY, vor)).toBe(false);
    expect(welt.schreibungen).toHaveLength(1);
  });
});
