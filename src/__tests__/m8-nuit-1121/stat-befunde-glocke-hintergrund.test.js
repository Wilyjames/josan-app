// ============================================================
//  NUIT 21.11.2026 (M8.material, n°158) — STATISTIK · BEFUNDE : LES GESTES ATTENDAIENT LEURS CLOCHES.
//
//  RÈGLE DU TRAIN n°1 : un geste n'attend jamais un appel annexe. Dans statistik/befunde.js, les six portes
//  (anlegen, zurücknehmen, abschließen, wiedereröffnen, Aufgabe verknüpfen / trennen) posaient leur cloche par
//  `await melde(…)`. `melde` avale un REFUS (try/catch), pas un SILENCE : quand le réseau ne répond ni oui ni
//  non, le Befund est ÉCRIT, la ligne du Verlauf est partie, mais le geste ne revient pas — le formulaire reste
//  ouvert, et la file du magasin (les gestes de la clé sont sériels) reste bloquée derrière lui.
//  « Porte muette » : la cloche ne répond jamais → le geste rend quand même, et le suivant passe.
//  « Porte qui lève » : la cloche refuse → le geste rend, l'acte est écrit, le refus est avalé comme avant.
//  Le vrai storage.js en démo. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

// Chaque cas charge un graphe de modules NEUF : un geste figé bloque la file sérielle du magasin, il ne doit
// pas retenir le cas suivant.
let B, notificationsRepository, sende, warn;
const frist = (ms) => new Promise((r) => { setTimeout(() => r("FIGÉ"), ms); });
const BORNE_MS = 4000;
const BEFUND = { baustelle: "BAU-BANK", titel: "Kran doppelt", besitzerRolle: "teamleiter", frist: "2026-12-10",
  nachweis: "Storno liegt vor.", betrag: 500, vorherWert: -1000, monat: "2026-11", ursacheArt: "bestaetigt",
  belege: [{ art: "kostenposition", id: "KP-BANK" }] };
const stumm = () => { sende = vi.spyOn(notificationsRepository, "sende").mockImplementation(() => new Promise(() => {})); };
const wirft = () => { sende = vi.spyOn(notificationsRepository, "sende").mockImplementation(() => Promise.reject(new Error("42501"))); };
const titel = () => sende.mock.calls.map(([n]) => n && n.titel);
const ruhe = async () => { await B._befundGlockenRuhe?.(); };
const befund = async () => (await B.befundRepository.liste())[0];
const anlegen = () => B.befundRepository.befundAnlegen(BEFUND, "Probe Bank");
// La seconde cloche d'un geste sort DERRIÈRE la première : la file garde l'ordre, une cloche muette retient la
// suivante pendant la borne (4 s). La lecture attend 2 × la borne aux horloges factices ; la garde « FIGÉ »
// reste à l'horloge vraie (posée avant).
const mitFalscherUhr = async (geste) => { const grenze = frist(1500); vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
  try { const r = await Promise.race([geste(), grenze]); await vi.advanceTimersByTimeAsync(2 * BORNE_MS); return r; } finally { vi.useRealTimers(); } };

/** Les gestes : [nom, décor (portes vraies), geste, l'acte est-il écrit ?, le titre de la cloche attendue]. */
const GESTEN = [
  ["befundAnlegen (Statistik → porteur)", async () => null, () => anlegen(),
    async () => (await befund())?.status === "offen", "Befund BAU-BANK: Kran doppelt"],
  ["befundZuruecknehmen", async () => (await anlegen()).id, (id) => B.befundRepository.befundZuruecknehmen({ id, grund: "Irrtum", akteur: "Probe Bank" }),
    async () => (await befund()).status === "zurueckgenommen", "Befund zurückgenommen: Kran doppelt"],
  ["befundAbschliessen", async () => (await anlegen()).id, (id) => B.befundRepository.befundAbschliessen({ id, nachherWert: -200, grund: "Storno gebucht", akteur: "Probe Bank" }),
    async () => (await befund()).status === "abgeschlossen", "Befund abgeschlossen: Kran doppelt"],
  ["befundWiedereroeffnen", async () => { const { id } = await anlegen(); await B.befundRepository.befundAbschliessen({ id, nachherWert: -200, grund: "Storno gebucht", akteur: "Probe Bank" }); return id; },
    (id) => B.befundRepository.befundWiedereroeffnen({ id, grund: "Storno war falsch", akteur: "Probe Bank" }),
    async () => (await befund()).status !== "abgeschlossen", null],
];

beforeEach(async () => {
  vi.resetModules();
  const ST = await import("../../lib/storage.js");
  const V = await import("../../lib/verlauf.js");
  const N = await import("../../modules/notifications/repository.js");
  B = await import("../../modules/statistik/befunde.js");
  notificationsRepository = N.notificationsRepository;
  for (const k of Object.keys(ST.MEM)) delete ST.MEM[k];
  ST.setDemo(true); N._resetDemo();
  V.setVerlaufAkteur({ name: "Probe Bank", rolle: "Statistiker", drole: "statistiker" });
  warn = vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => { vi.restoreAllMocks(); });

describe("NUIT 21.11 · Statistik-Befunde — un geste n'attend pas sa cloche", () => {
  for (const [name, dekor, geste, geschrieben, glocke] of GESTEN) {
    it(`porte muette — ${name} : la cloche ne répond jamais, le geste rend quand même`, async () => {
      const id = await dekor(); await ruhe();
      stumm();
      const r = await Promise.race([geste(id), frist(1500)]);
      expect(await geschrieben(), "l'acte est écrit").toBe(true);
      expect(sende.mock.calls.length, "la cloche est bien partie").toBeGreaterThan(0);
      if (glocke) expect(titel()).toContain(glocke);
      expect(r, "le geste ne reste pas figé derrière la cloche").not.toBe("FIGÉ");
    });
    it(`porte qui lève — ${name} : la cloche refuse, le geste rend, l'acte reste écrit, le refus est avalé`, async () => {
      const id = await dekor(); await ruhe();
      wirft();
      const r = await Promise.race([geste(id), frist(1500)]);
      expect(r).not.toBe("FIGÉ");
      expect(await geschrieben()).toBe(true);
      await ruhe();
      expect(warn.mock.calls.some(([e]) => e === "[statistik/befunde] notification"), "même étiquette à la console").toBe(true);
    });
  }

  it("porte muette — la file du magasin n'est pas bloquée : après le Befund, son retrait passe", async () => {
    stumm();
    const b = await Promise.race([anlegen(), frist(1500)]);
    const id = b === "FIGÉ" ? (await befund()).id : b.id;
    const r = await Promise.race([B.befundRepository.befundZuruecknehmen({ id, grund: "Irrtum", akteur: "Probe Bank" }), frist(1500)]);
    expect(r, "le geste suivant ne reste pas derrière la cloche du premier").not.toBe("FIGÉ");
    expect((await befund()).status).toBe("zurueckgenommen");
  });

  it("porte muette — toutes les cloches du geste partent (une cloche muette ne retient la suivante que 4 s) : Statistiker ET Geschäftsführung à la clôture", async () => {
    const { id } = await anlegen(); await ruhe();
    stumm();
    const r = await mitFalscherUhr(() => B.befundRepository.befundAbschliessen({ id, nachherWert: -200, grund: "Storno gebucht", akteur: "Probe Bank" }));
    expect(r).not.toBe("FIGÉ");
    expect(sende.mock.calls.map(([n]) => n.an)).toEqual(["dispo:statistiker", "dispo:chefin"]);
  });

  it("témoin — l'ordre des cloches est celui d'aujourd'hui : chacune part quand la précédente a fini (porte lente, puis rapide), d'un geste au suivant", async () => {
    const lauf = [];
    vi.spyOn(notificationsRepository, "sende").mockImplementation((n) => { lauf.push("début " + n.titel + " " + n.an);
      return new Promise((r) => { setTimeout(() => { lauf.push("fin " + n.titel + " " + n.an); r(); }, lauf.length === 1 ? 60 : 0); }); });
    const { id } = await anlegen();
    await B.befundRepository.befundAbschliessen({ id, nachherWert: -200, grund: "Storno gebucht", akteur: "Probe Bank" });
    await new Promise((r) => { setTimeout(r, 400); });
    const paare = (...l) => l.flatMap((w) => ["début " + w, "fin " + w]);
    expect(lauf).toEqual(paare("Befund BAU-BANK: Kran doppelt dispo:teamleiter",
      "Befund abgeschlossen: Kran doppelt dispo:statistiker", "Befund abgeschlossen: Kran doppelt dispo:chefin"));
  });
});
