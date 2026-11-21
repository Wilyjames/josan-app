// ============================================================
//  NUIT 21.11.2026 (M8.fuhrpark, n°85) — FAHRGEMEINSCHAFT : LES GESTES ATTENDAIENT LEURS CLOCHES.
//
//  RÈGLE DU TRAIN n°1 : un geste n'attend jamais un appel annexe. Dans fahrgemeinschaft/repository.js, les
//  cloches partaient par `await melde(…)` / `await meldeTeilnehmer(…)` / `await zieheZurueck(…)`. `melde` avale
//  un REFUS (try/catch), pas un SILENCE : quand le réseau ne répond ni oui ni non, la Zusage, le retrait, l'Absage
//  sont ÉCRITS mais le geste ne revient pas — le Mitarbeiter regarde un bouton figé, et la file du module (les
//  gestes de la clé sont sériels) reste bloquée derrière lui : le geste SUIVANT ne part plus.
//  « Porte muette » : la cloche ne répond jamais → le geste rend quand même, et le suivant passe.
//  « Porte qui lève » : la cloche refuse → le geste rend, l'acte est écrit.
//  Backend KV réel. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

// Chaque cas charge un graphe de modules NEUF : un geste figé bloque la file sérielle du module, il ne doit pas
// retenir le cas suivant.
let sGet, R, notificationsRepository, FAHRGN_KEY;
const TAG = "2026-11-25", BS = "BS-Nord";
const MIT = { maId: "M1", name: "P-Bank-Mit" };
const WELT = () => ({ fahrgemeinschaften: [{ id: "fg1", datum: TAG, status: "Bestätigt", baustelle: BS, fahrzeugId: "privat",
  fahrer: { maId: "F1", name: "P-Bank-Fahrer" }, mitfahrer: [{ ...MIT }, { maId: "M2", name: "P-Bank-Zwei" }] }] });
const PLAN = (...wer) => wer.map(([maId, name]) => ({ name, maId, baustelle: BS, status: "geplant" }));
const frist = (ms) => new Promise((r) => { setTimeout(() => r("FIGÉ"), ms); });
const fg = async () => (await sGet(FAHRGN_KEY, null)).fahrgemeinschaften[0];
let sende;
const stumm = () => { sende = vi.spyOn(notificationsRepository, "sende").mockImplementation(() => new Promise(() => {})); vi.spyOn(notificationsRepository, "zurueckziehenAlle").mockImplementation(() => new Promise(() => {})); };
const wirft = () => { sende = vi.spyOn(notificationsRepository, "sende").mockImplementation(() => Promise.reject(new Error("42501"))); vi.spyOn(notificationsRepository, "zurueckziehenAlle").mockImplementation(() => Promise.reject(new Error("42501"))); };
const typen = () => sende.mock.calls.map(([n]) => n && n.typ);
// VERDICT DE M6 (evso, 21.11 03:59Z) — DEUX cas lisent une cloche qui sort DERRIÈRE une cloche muette : la file garde l'ordre, une muette
// retient la suivante pendant la borne (4 s). Dans ces deux cas seulement, la lecture attend 3 × la borne aux horloges factices (l'Absage
// émet QUATRE cloches : dispo:fahrgemeinschaft, dispo:einsatzleiter, le conducteur, l'autre passager — la dernière sort après trois muettes) ; la
// garde « FIGÉ » reste à l'horloge vraie (posée avant) ; les assertions sont mot pour mot celles du banc rouge.
const BORNE_MS = 4000;
const mitFalscherUhr = async (geste) => { const grenze = frist(1500); vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
  try { const r = await Promise.race([geste(), grenze]); await vi.advanceTimersByTimeAsync(3 * BORNE_MS); return r; } finally { vi.useRealTimers(); } };

/** Les gestes du circuit : [nom, geste, l'acte est-il écrit ?, la cloche attendue]. */
const GESTEN = [
  ["Zusage du Mitarbeiter (empfangBestaetigen)", () => R.empfangBestaetigen("fg1", MIT, MIT.name),
    async () => !!(await fg()).empfangen.M1, "fahrgemeinschaft_empfang"],
  ["Absage du Mitarbeiter (mitfahrtAbsagen)", () => R.mitfahrtAbsagen("fg1", MIT, "Krank", MIT.name),
    async () => (await fg()).status === "Problem", "fahrgemeinschaft_geaendert"],
  ["cascade d'annulation de la Disposition (stornoKaskade)", () => R.stornoKaskade({ datum: TAG, baustelle: BS, eintraege: PLAN(["M1", MIT.name], ["M2", "P-Bank-Zwei"]) }, "Dispo-Bank"),
    async () => (await fg()).status === "Problem", "fahrgemeinschaft_fahrer_ausgefallen"],
  ["ronde d'actualité (aktualitaetPruefen)", () => R.aktualitaetPruefen({ datum: TAG, eintraege: PLAN(["M1", MIT.name], ["M2", "P-Bank-Zwei"]) }, "System"),
    async () => (await fg()).status === "Problem", "fahrgemeinschaft_fahrer_ausgefallen"],
];

beforeEach(async () => {
  vi.resetModules();
  const ST = await import("../../lib/storage.js");
  const F = await import("../../modules/fahrgemeinschaft/repository.js");
  const N = await import("../../modules/notifications/repository.js");
  const V = await import("../../lib/verlauf.js");
  sGet = ST.sGet; R = F.fahrgemeinschaftenRepository; FAHRGN_KEY = F.FAHRGN_KEY; notificationsRepository = N.notificationsRepository;
  for (const k of Object.keys(ST.MEM)) delete ST.MEM[k];
  ST.setDemo(false); ST.setGlobalDemo(false); N._resetDemo();
  V.setVerlaufAkteur({ name: "Dispo-Bank", rolle: "disposition", drole: "einsatzleiter" });
  await ST.sSet(FAHRGN_KEY, WELT());
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => { vi.restoreAllMocks(); });

describe("NUIT 21.11 · Fahrgemeinschaft — un geste n'attend pas sa cloche", () => {
  for (const [name, geste, geschrieben, typ] of GESTEN) {
    it(`porte muette — ${name} : la cloche ne répond jamais, le geste rend quand même`, async () => {
      stumm();
      const r = name.startsWith("Absage") ? await mitFalscherUhr(geste) : await Promise.race([geste(), frist(1500)]);
      expect(await geschrieben(), "l'acte est écrit").toBe(true);
      expect(typen(), "la cloche est bien partie").toContain(typ);
      expect(r, "le geste ne reste pas figé derrière la cloche").not.toBe("FIGÉ");
    });
    it(`porte qui lève — ${name} : la cloche refuse, le geste rend et l'acte reste écrit`, async () => {
      wirft();
      const r = await Promise.race([geste(), frist(1500)]);
      expect(r).not.toBe("FIGÉ");
      expect(await geschrieben()).toBe(true);
    });
  }

  it("porte muette — la file du module n'est pas bloquée : après une Zusage, le retrait de la Zusage passe", async () => {
    stumm();
    await Promise.race([R.empfangBestaetigen("fg1", MIT, MIT.name), frist(1500)]);
    const r = await Promise.race([R.empfangZurueckziehen("fg1", MIT, "Arzttermin", MIT.name), frist(1500)]);
    expect(r, "le geste suivant ne reste pas derrière la cloche du premier").not.toBe("FIGÉ");
    expect((await fg()).empfangen.M1).toBeUndefined();
  });

  it("porte muette — toutes les cloches du geste partent (une cloche muette ne retient la suivante que 4 s) : l'Absage prévient le conducteur ET l'autre passager", async () => {
    stumm();
    await mitFalscherUhr(() => R.mitfahrtAbsagen("fg1", MIT, "Krank", MIT.name));
    await new Promise((r) => { setTimeout(r, 50); });
    const an = sende.mock.calls.map(([n]) => n && n.an);
    expect(an).toContain("ma:F1");
    expect(an).toContain("ma:M2");
  });

  it("témoin — l'ordre des cloches est celui d'aujourd'hui : chacune part quand la précédente a fini (porte lente, puis rapide)", async () => {
    const lauf = [];
    vi.spyOn(notificationsRepository, "sende").mockImplementation((n) => { lauf.push("début " + n.an);
      return new Promise((r) => { setTimeout(() => { lauf.push("fin " + n.an); r(); }, lauf.length === 1 ? 60 : 0); }); });
    await R.mitfahrtAbsagen("fg1", MIT, "Krank", MIT.name);
    await new Promise((r) => { setTimeout(r, 400); });
    expect(lauf).toEqual(["début dispo:fahrgemeinschaft", "fin dispo:fahrgemeinschaft", "début dispo:einsatzleiter", "fin dispo:einsatzleiter",
      "début ma:F1", "fin ma:F1", "début ma:M2", "fin ma:M2"]);
  });
});
