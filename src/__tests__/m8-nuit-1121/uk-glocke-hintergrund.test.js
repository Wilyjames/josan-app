// ============================================================
//  NUIT 21.11.2026 (M8.material, n°158) — UNTERKUNFT : LES GESTES ATTENDAIENT LEURS CLOCHES.
//
//  RÈGLE DU TRAIN n°1 : un geste n'attend jamais un appel annexe. Dans unterkunft/repository.js, les cloches
//  partaient par `await melde(…)` / `await meldeAlle(…)` et se retiraient par `await …zurueckziehen(…)`. Ces
//  portes avalent un REFUS (try/catch), pas un SILENCE : quand le réseau ne répond ni oui ni non, la Belegung,
//  l'Auszug, la journée, le signalement du Mitarbeiter sont ÉCRITS mais le geste ne revient pas — le bouton
//  reste figé, et la file du magasin (les gestes de la clé sont sériels) reste bloquée derrière lui.
//  « Porte muette » : la cloche ne répond jamais → le geste rend quand même, et le suivant passe.
//  « Porte qui lève » : la cloche refuse → le geste rend, l'acte est écrit, le refus est avalé comme avant.
//  Le vrai storage.js en démo. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

// Chaque cas charge un graphe de modules NEUF : un geste figé bloque la file sérielle du magasin, il ne doit
// pas retenir le cas suivant.
let sGet, sSet, U, notificationsRepository, sende, zurueck, warn;
const frist = (ms) => new Promise((r) => { setTimeout(() => r("FIGÉ"), ms); });
const BORNE_MS = 4000;
const PORTES = ["sende", "sendeAlle", "zurueckziehen", "zurueckziehenAlle"];
const tor = (wie) => { const sp = {}; for (const p of PORTES) sp[p] = vi.spyOn(notificationsRepository, p).mockImplementation(wie); sende = sp.sende; zurueck = sp.zurueckziehen; return sp; };
const stumm = () => tor(() => new Promise(() => {}));
const wirft = () => tor(() => Promise.reject(new Error("42501")));
const typen = () => sende.mock.calls.map(([n]) => n && n.typ);
const ruhe = async () => { await U._ukGlockenRuhe?.(); };
const haus = async () => (await U.unterkunftRepository.liste()).find((x) => x.id === "u1");
const beleg = async (bid) => ((await haus()).belegungen || []).find((b) => b.id === bid);
const HAUS = () => ({ unterkuenfte: [{ id: "u1", name: "P-Bank-Haus", plaetze: 4, status: "Aktiv", adresse: "Bankweg 1, 67059 Ludwigshafen",
  belegungen: [{ id: "b1", maId: "M1", name: "P-Bank-Eins", von: "2026-12-07", bis: "2026-12-18" }], zahlungen: [] }] });
// La lecture d'une cloche qui sort DERRIÈRE des cloches muettes attend n × la borne aux horloges factices ; la
// garde « FIGÉ » reste à l'horloge vraie (posée avant).
const mitFalscherUhr = async (geste, n) => { const grenze = frist(1500); vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
  try { const r = await Promise.race([geste(), grenze]); await vi.advanceTimersByTimeAsync(n * BORNE_MS); return r; } finally { vi.useRealTimers(); } };

/** Les gestes du circuit : [nom, geste, l'acte est-il écrit ?, la cloche attendue (typ) ou null]. */
const GESTEN = [
  ["belegen (Disposition → Mitarbeiter)", () => U.unterkunftRepository.belegen("u1", { maId: "M2", name: "P-Bank-Zwei", von: "2026-12-07", bis: "2026-12-11" }, "Dispo-Bank"),
    async () => (await haus()).belegungen.some((b) => b.maId === "M2"), "unterkunft_zugewiesen"],
  ["belegen ohne Mitarbeiter-Konto (→ Disposition)", () => U.unterkunftRepository.belegen("u1", { name: "P-Bank-Gast", von: "2026-12-07", bis: "2026-12-11" }, "Dispo-Bank"),
    async () => (await haus()).belegungen.some((b) => b.name === "P-Bank-Gast"), "unterkunft_belegung_ohne_konto"],
  ["belegungAendern (✎)", () => U.unterkunftRepository.belegungAendern("u1", "b1", { von: "2026-12-09", bis: "2026-12-20" }, "Dispo-Bank"),
    async () => (await beleg("b1")).von === "2026-12-09", "unterkunft_zugewiesen"],
  ["freigeben (Auszug)", () => U.unterkunftRepository.freigeben("u1", "b1", "2026-12-10", "Dispo-Bank"),
    async () => (await beleg("b1")).bis === "2026-12-10", "unterkunft_beendet"],
  ["tagSetzen (la journée retirée)", () => U.unterkunftRepository.tagSetzen({ maId: "M1", name: "P-Bank-Eins", datum: "2026-12-07", unterkunftId: null }, "Dispo-Bank"),
    async () => (await beleg("b1")).von === "2026-12-08", null],
  ["Zuordnung anlegen (→ Disposition)", () => U.unterkunftZuordnungRepository.anlegen({ unterkunftId: "u1", baustelle: "BS-Bank", von: "2026-12-07", bis: "2026-12-18", geplant: 2 }, "Dispo-Bank"),
    async () => ((await sGet(U.UNTERKUNFT_ZUORDNUNG_KEY, null))?.zuordnungen || []).some((z) => z.baustelle === "BS-Bank"), null],   // le retrait « Kapazität » sort d'abord : la cloche « zugeordnet » ne part que derrière lui
  ["« Problem melden » du Mitarbeiter", () => U.unterkunftProblemMelden({ unterkunftId: "u1", text: "Heizung kalt", maId: "M1" }, "P-Bank-Eins"),
    async () => true, "unterkunft_problem"],
];

beforeEach(async () => {
  vi.resetModules();
  const ST = await import("../../lib/storage.js");
  const V = await import("../../lib/verlauf.js");
  const N = await import("../../modules/notifications/repository.js");
  U = await import("../../modules/unterkunft/repository.js");
  sGet = ST.sGet; sSet = ST.sSet; notificationsRepository = N.notificationsRepository;
  for (const k of Object.keys(ST.MEM)) delete ST.MEM[k];
  ST.setDemo(true); ST.setGlobalDemo(false); N._resetDemo();
  V.setVerlaufAkteur({ name: "Dispo-Bank", rolle: "Unterkunft", drole: "unterkunft" });
  await sSet(U.UNTERKUNFT_KEY, HAUS());
  warn = vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => { vi.restoreAllMocks(); });

describe("NUIT 21.11 · Unterkunft — un geste n'attend pas sa cloche", () => {
  for (const [name, geste, geschrieben, typ] of GESTEN) {
    it(`porte muette — ${name} : la cloche ne répond jamais, le geste rend quand même`, async () => {
      const sp = stumm();
      const r = await Promise.race([geste(), frist(1500)]);
      expect(await geschrieben(), "l'acte est écrit").toBe(true);
      if (typ) expect(typen(), "la cloche est bien partie").toContain(typ);
      else expect(PORTES.some((p) => sp[p].mock.calls.length > 0), "l'appel annexe est bien parti").toBe(true);
      expect(r, "le geste ne reste pas figé derrière la cloche").not.toBe("FIGÉ");
    });
    it(`porte qui lève — ${name} : la cloche refuse, le geste rend, l'acte reste écrit, le refus est avalé`, async () => {
      wirft();
      const r = await Promise.race([geste(), frist(1500)]);
      expect(r).not.toBe("FIGÉ");
      expect(await geschrieben()).toBe(true);
      await ruhe();
      expect(warn.mock.calls.some(([e]) => String(e).startsWith("[unterkunft]")), "le refus va à la console, sous l'étiquette du module").toBe(true);
    });
  }

  it("porte muette — la file du magasin n'est pas bloquée : après une Belegung, l'Auszug passe", async () => {
    stumm();
    await Promise.race([GESTEN[0][1](), frist(1500)]);
    const r = await Promise.race([GESTEN[3][1](), frist(1500)]);
    expect(r, "le geste suivant ne reste pas derrière la cloche du premier").not.toBe("FIGÉ");
    expect((await beleg("b1")).bis).toBe("2026-12-10");
  });

  it("porte muette — toutes les cloches du geste partent (une cloche muette ne retient la suivante que 4 s) : les trois profils de « Belegung ohne Mitarbeiter-Konto »", async () => {
    stumm();
    const r = await mitFalscherUhr(GESTEN[1][1], 6);
    expect(r).not.toBe("FIGÉ");
    expect(sende.mock.calls.map(([n]) => n.an).filter((a) => a.startsWith("dispo:"))).toEqual(
      expect.arrayContaining(U.UNTERKUNFT_BELEGUNG_EMPFAENGER.map((d) => "dispo:" + d)));
  });

  it("témoin — l'ordre des cloches est celui d'aujourd'hui : chaque appel part quand le précédent a fini (porte lente, puis rapide), d'un geste au suivant", async () => {
    const lauf = [];
    const spur = (art) => (x) => { const was = `${art} ${typeof x === "string" ? x : Array.isArray(x) ? x.length : x.id || x.typ}`; lauf.push("début " + was);
      return new Promise((r) => { setTimeout(() => { lauf.push("fin " + was); r(); }, lauf.length === 1 ? 60 : 0); }); };
    for (const p of PORTES) vi.spyOn(notificationsRepository, p).mockImplementation(spur(p));
    await GESTEN[1][1]();
    await GESTEN[3][1]();
    await ruhe(); await new Promise((r) => { setTimeout(r, 200); });
    const gast = (await haus()).belegungen.find((b) => b.name === "P-Bank-Gast").id;
    const paare = (...l) => l.flatMap((w) => ["début " + w, "fin " + w]);
    expect(lauf.filter((z) => !/uk-(bett|haus)-doppelt/.test(z))).toEqual(paare(
      ...U.UNTERKUNFT_BELEGUNG_EMPFAENGER.map((d) => `sende uk-belegt-namenlos:${d}:${gast}`),
      "sende uk-belegt:M1:b1"));
    for (let i = 0; i < lauf.length; i += 2) expect(lauf[i + 1], "aucun appel ne chevauche le précédent").toBe(lauf[i].replace("début", "fin"));
  });
});
