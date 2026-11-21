// ============================================================
//  NUIT 21.11.2026 (M8.material, n°158) — QM-FREIGABE : LES DEUX GESTES ATTENDAIENT LEURS CLOCHES.
//
//  RÈGLE DU TRAIN n°1 : un geste n'attend jamais un appel annexe. Dans projekte/qmFreigabe.js,
//  `freigabeErteilen` et `freigabeZurueckziehen` posaient leurs cloches par `await melde(…)`. `melde` avale un
//  REFUS (try/catch), pas un SILENCE : quand le réseau ne répond ni oui ni non, la libération est ÉCRITE (ou
//  retirée), la ligne du Verlauf est partie, mais le geste ne revient pas — le bouton « ✓ Vorlage freigeben »
//  reste figé, et la file du magasin (les gestes de la clé sont sériels) reste bloquée derrière lui : le
//  retrait qui suit ne part plus.
//  « Porte muette » : la cloche ne répond jamais → le geste rend quand même, et le suivant passe.
//  « Porte qui lève » : la cloche refuse → le geste rend, l'acte est écrit, le refus est avalé comme avant.
//  Le vrai storage.js en démo, comme le banc du Wortlaut 270. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

// Chaque cas charge un graphe de modules NEUF : un geste figé bloque la file sérielle du magasin, il ne doit
// pas retenir le cas suivant.
let sGet, QF, K, notificationsRepository, sende, warn;
const frist = (ms) => new Promise((r) => { setTimeout(() => r("FIGÉ"), ms); });
const BORNE_MS = 4000;
const stumm = () => { sende = vi.spyOn(notificationsRepository, "sende").mockImplementation(() => new Promise(() => {})); };
const wirft = () => { sende = vi.spyOn(notificationsRepository, "sende").mockImplementation(() => Promise.reject(new Error("42501"))); };
const an = () => sende.mock.calls.map(([n]) => n && n.an);
const titel = () => sende.mock.calls.map(([n]) => n && n.titel);
const freigabe = async () => QF.freigabeVon(await sGet(QF.QM_FREIGABEN_KEY, null), K.KONTROLLE_VORLAGE_ID);
const erteilen = () => QF.qmFreigabeRepository.freigabeErteilen({
  vorlage: K.KONTROLLE_VORLAGE_ID, version: K.KONTROLLE_INTERNE_VERSION, von: "Gerda Beispiel" });
const zurueck = () => QF.qmFreigabeRepository.freigabeZurueckziehen({
  vorlage: K.KONTROLLE_VORLAGE_ID, grund: "Kopf und Fuß werden neu gesetzt", von: "Gerda Beispiel" });
// La seconde cloche d'un geste sort DERRIÈRE la première : la file garde l'ordre, une cloche muette retient la
// suivante pendant la borne (4 s). La lecture attend 2 × la borne aux horloges factices ; la garde « FIGÉ »
// reste à l'horloge vraie (posée avant).
const mitFalscherUhr = async (geste) => { const grenze = frist(1500); vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
  try { const r = await Promise.race([geste(), grenze]); await vi.advanceTimersByTimeAsync(2 * BORNE_MS); return r; } finally { vi.useRealTimers(); } };

beforeEach(async () => {
  vi.resetModules();
  const ST = await import("../../lib/storage.js");
  const V = await import("../../lib/verlauf.js");
  const Rq = await import("../../lib/roles.js");
  const N = await import("../../modules/notifications/repository.js");
  K = await import("../../lib/kontrolle.js");
  QF = await import("../../modules/projekte/qmFreigabe.js");
  sGet = ST.sGet; notificationsRepository = N.notificationsRepository;
  for (const k of Object.keys(ST.MEM)) delete ST.MEM[k];
  ST.setDemo(true); N._resetDemo();
  V.setVerlaufAkteur({ name: "Gerda Beispiel", rolle: Rq.DROLE_LABEL.chefin, drole: "chefin" });
  warn = vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => { vi.restoreAllMocks(); });

describe("NUIT 21.11 · QM-Freigabe — un geste n'attend pas sa cloche", () => {
  it("porte muette — freigabeErteilen : la cloche ne répond jamais, le geste rend quand même", async () => {
    stumm();
    const r = await Promise.race([erteilen(), frist(1500)]);
    expect(await freigabe(), "la libération est écrite").toMatchObject({ version: K.KONTROLLE_INTERNE_VERSION, rolle: "chefin" });
    expect(titel(), "la cloche est bien partie").toContain("QM-Freigabe erteilt");
    expect(r, "le geste ne reste pas figé derrière la cloche").not.toBe("FIGÉ");
    expect(r.art).toBe("erteilt");
  });

  it("porte muette — freigabeZurueckziehen : la cloche ne répond jamais, le geste rend quand même", async () => {
    await erteilen(); await QF._qmGlockenRuhe?.();
    stumm();
    const r = await Promise.race([zurueck(), frist(1500)]);
    expect(await freigabe(), "la libération est retirée").toBeNull();
    expect(titel(), "la cloche est bien partie").toContain("QM-Freigabe zurückgezogen");
    expect(r, "le geste ne reste pas figé derrière la cloche").not.toBe("FIGÉ");
    expect(r.art).toBe("zurueckgezogen");
  });

  it("porte muette — la file du magasin n'est pas bloquée : après la libération, le retrait passe", async () => {
    stumm();
    await Promise.race([erteilen(), frist(1500)]);
    const r = await Promise.race([zurueck(), frist(1500)]);
    expect(r, "le geste suivant ne reste pas derrière la cloche du premier").not.toBe("FIGÉ");
    expect(await freigabe()).toBeNull();
  });

  it("porte muette — toutes les cloches du geste partent (une cloche muette ne retient la suivante que 4 s) : Teamleiter ET Qualitätsmanagement", async () => {
    stumm();
    const r = await mitFalscherUhr(erteilen);
    expect(r).not.toBe("FIGÉ");
    expect(an()).toEqual(["dispo:teamleiter", "dispo:qm"]);
  });

  it("porte qui lève — freigabeErteilen : la cloche refuse, le geste rend, l'acte reste écrit, le refus est avalé comme avant", async () => {
    wirft();
    const r = await Promise.race([erteilen(), frist(1500)]);
    expect(r).not.toBe("FIGÉ");
    expect(r.art).toBe("erteilt");
    expect(await freigabe()).not.toBeNull();
    await QF._qmGlockenRuhe?.();
    expect(an(), "les deux cloches ont été tentées").toEqual(["dispo:teamleiter", "dispo:qm"]);
    expect(warn.mock.calls.filter(([e]) => e === "[qm-freigabe] notification"), "même étiquette à la console").toHaveLength(2);
  });

  it("porte qui lève — freigabeZurueckziehen : la cloche refuse, le geste rend, le retrait reste écrit", async () => {
    await erteilen(); await QF._qmGlockenRuhe?.();
    wirft();
    const r = await Promise.race([zurueck(), frist(1500)]);
    expect(r).not.toBe("FIGÉ");
    expect(r.art).toBe("zurueckgezogen");
    expect(await freigabe()).toBeNull();
    await QF._qmGlockenRuhe?.();
    expect(warn.mock.calls.filter(([e]) => e === "[qm-freigabe] notification")).toHaveLength(2);
  });

  it("témoin — l'ordre des cloches est celui d'aujourd'hui : chacune part quand la précédente a fini (porte lente, puis rapide), d'un geste au suivant", async () => {
    const lauf = [];
    vi.spyOn(notificationsRepository, "sende").mockImplementation((n) => { lauf.push("début " + n.titel + " " + n.an);
      return new Promise((r) => { setTimeout(() => { lauf.push("fin " + n.titel + " " + n.an); r(); }, lauf.length === 1 ? 60 : 0); }); });
    await erteilen();
    await zurueck();
    await new Promise((r) => { setTimeout(r, 400); });
    expect(lauf).toEqual([
      "début QM-Freigabe erteilt dispo:teamleiter", "fin QM-Freigabe erteilt dispo:teamleiter",
      "début QM-Freigabe erteilt dispo:qm", "fin QM-Freigabe erteilt dispo:qm",
      "début QM-Freigabe zurückgezogen dispo:teamleiter", "fin QM-Freigabe zurückgezogen dispo:teamleiter",
      "début QM-Freigabe zurückgezogen dispo:qm", "fin QM-Freigabe zurückgezogen dispo:qm"]);
  });
});
