// ============================================================
//  NUIT 21.11.2026 (M8.material, n°212) — UNTERKUNFT, LE RESTE : QUATRE ENDROITS ATTENDAIENT ENCORE LEUR CLOCHE.
//
//  Suite du n°158 (unterkunft/repository.js). Hors de ce fichier, le même motif restait à quatre endroits :
//   · aufenthaltEntfernen.js — la cloche de l'homme (« Aufenthalt entfernt ») et les retraits qui suivent ;
//   · elPrime.js — l'avis « Unterkunft abgewählt » au manager, quand l'Einsatzleiter décoche ;
//   · kautionSchluessel.js — l'avis « Lohnabzug vorgeschlagen » d'une Kaution retenue.
//  Ces portes avalent un REFUS (try/catch), pas un SILENCE : quand le réseau ne répond ni oui ni non, l'acte
//  est ÉCRIT mais le geste ne revient pas, et la file sérielle du magasin reste bloquée derrière lui.
//  « Porte muette » : la cloche ne répond jamais → le geste rend quand même.
//  « Porte qui lève » : la cloche refuse → le geste rend, l'acte est écrit, le refus est avalé comme avant.
//  UNE SEULE FILE pour tout le module : ces cloches sortent dans l'ordre, derrière celles de repository.js.
//  Le vrai storage.js en démo. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const S = vi.hoisted(() => ({ an: {} }));
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => S.an[k] === "an" }));

// Chaque cas charge un graphe de modules NEUF : un geste figé bloque la file sérielle du magasin, il ne doit
// pas retenir le cas suivant.
let sGet, sSet, U, A, EP, KS, notificationsRepository, sende, warn;
const frist = (ms) => new Promise((r) => { setTimeout(() => r("FIGÉ"), ms); });
const PORTES = ["sende", "sendeAlle", "zurueckziehen", "zurueckziehenAlle"];
const tor = (wie) => { const sp = {}; for (const p of PORTES) sp[p] = vi.spyOn(notificationsRepository, p).mockImplementation(wie); sende = sp.sende; return sp; };
const stumm = () => tor(() => new Promise(() => {}));
const wirft = () => tor(() => Promise.reject(new Error("42501")));
const titel = () => sende.mock.calls.map(([n]) => n && n.titel);
const ruhe = async () => { await U._ukGlockenRuhe(); };
const haus = async () => (await U.unterkunftRepository.liste()).find((x) => x.id === "u1");
const HAUS = () => ({ unterkuenfte: [{ id: "u1", name: "P-Bank-Haus", plaetze: 4, status: "Aktiv", adresse: "Bankweg 1, 67059 Ludwigshafen",
  belegungen: [{ id: "b1", maId: "M1", name: "P-Bank-Eins", von: "2099-12-07", bis: "2099-12-18" },
    { id: "b2", name: "P-Bank-Gast", von: "2099-12-07", bis: "2099-12-18" }], zahlungen: [] }] });
// elPrime : la case de l'Einsatzleiter, avec deux magasins de banc (le geste reçoit ses dépôts en paramètre).
const DOSSIER = () => ({ id: "d1", wahl: "unterkunft", schritt: "bedarf_bestaetigt", baustelle: "BS-Bank", mitarbeiterId: "M1", mitarbeiterName: "P-Bank-Eins" });
const elWelt = () => { const w = { marken: [], dossiers: [DOSSIER()], geschlossen: [] };
  w.markeRepo = { liste: async () => w.marken, setzen: async () => true };
  w.entscheidungRepo = { liste: async () => w.dossiers, entscheidungZuruecknehmen: async ({ id }) => { w.geschlossen.push(id); w.dossiers = w.dossiers.map((d) => (d.id === id ? { ...d, zurueckgenommen: true } : d)); } };
  return w; };
const abwaehlen = (w) => EP.elMarkeSchalten({ markeRepo: w.markeRepo, entscheidungRepo: w.entscheidungRepo, maId: "M1", name: "P-Bank-Eins", baustelle: "BS-Bank", gesetzt: false, akteur: "EL-Bank" });
const vertrag = async () => (await sGet(KS.UK_VERTRAG_KEY, {})).vertraege[0];
const einbehalten = () => KS.kautionBuchen("v1", { art: "einbehalten", betrag: 200, datum: "2026-12-31", grund: "Wand beschädigt", lohnabzug: { maId: "M1", name: "P-Bank-Eins" } }, "Verwaltung-Bank");

/** Les quatre endroits : [nom, décor, geste, l'acte est-il écrit ?, le titre de la cloche attendue ou null]. */
const GESTEN = [
  ["aufenthaltEntfernen.js — la cloche de l'homme (l.44)", async () => null,
    () => A.aufenthaltRepository.aufenthaltEntfernen("u1", "b1", "Plan geändert", "Dispo-Bank", { heute: "2099-11-21" }),
    async () => !(await haus()).belegungen.some((b) => b.id === "b1"), "Aufenthalt entfernt"],
  ["aufenthaltEntfernen.js — les retraits d'un séjour sans compte (l.50)", async () => null,
    () => A.aufenthaltRepository.aufenthaltEntfernen("u1", "b2", "Plan geändert", "Dispo-Bank", { heute: "2099-11-21" }),
    async () => !(await haus()).belegungen.some((b) => b.id === "b2"), null],
  ["elPrime.js — « Unterkunft abgewählt » (l.152)", async () => elWelt(),
    (w) => abwaehlen(w), async (w) => w.geschlossen.includes("d1"), "Unterkunft abgewählt: BS-Bank"],
  ["kautionSchluessel.js — « Lohnabzug vorgeschlagen » (l.83)", async () => null,
    () => einbehalten(), async () => ((await vertrag()).kautionBuchungen || []).some((b) => b.art === "einbehalten"), "Lohnabzug vorgeschlagen (Kaution einbehalten)"],
];

beforeEach(async () => {
  vi.resetModules();
  S.an = { "unterkunft:kaution_schluessel": "an" };
  const ST = await import("../../lib/storage.js");
  const V = await import("../../lib/verlauf.js");
  const N = await import("../../modules/notifications/repository.js");
  U = await import("../../modules/unterkunft/repository.js");
  A = await import("../../modules/unterkunft/aufenthaltEntfernen.js");
  EP = await import("../../modules/unterkunft/elPrime.js");
  KS = await import("../../modules/unterkunft/kautionSchluessel.js");
  sGet = ST.sGet; sSet = ST.sSet; notificationsRepository = N.notificationsRepository;
  for (const k of Object.keys(ST.MEM)) delete ST.MEM[k];
  ST.setDemo(true); ST.setGlobalDemo(false); N._resetDemo();
  V.setVerlaufAkteur({ name: "Dispo-Bank", rolle: "Unterkunft", drole: "unterkunft" });
  await sSet(U.UNTERKUNFT_KEY, HAUS());
  await sSet(KS.UK_VERTRAG_KEY, { vertraege: [{ id: "v1", unterkunftId: "u1", partner: "Vermieter Bank", von: "2026-01-01", betrag: 900, kaution: 1800,
    kautionBuchungen: [{ id: "k0", art: "gezahlt", betrag: 1800, datum: "2026-01-02", grund: "" }] }] });
  warn = vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => { vi.restoreAllMocks(); });

describe("NUIT 21.11 · Unterkunft, le reste — un geste n'attend pas sa cloche", () => {
  for (const [name, dekor, geste, geschrieben, glocke] of GESTEN) {
    it(`porte muette — ${name} : la cloche ne répond jamais, le geste rend quand même`, async () => {
      const w = await dekor();
      const sp = stumm();
      const r = await Promise.race([geste(w), frist(1500)]);
      expect(await geschrieben(w), "l'acte est écrit").toBe(true);
      if (glocke) expect(titel(), "la cloche est bien partie").toContain(glocke);
      else expect(PORTES.some((p) => sp[p].mock.calls.length > 0), "l'appel annexe est bien parti").toBe(true);
      expect(r, "le geste ne reste pas figé derrière la cloche").not.toBe("FIGÉ");
    });
    it(`porte qui lève — ${name} : la cloche refuse, le geste rend, l'acte reste écrit, le refus est avalé`, async () => {
      const w = await dekor();
      wirft();
      const r = await Promise.race([geste(w), frist(1500)]);
      expect(r).not.toBe("FIGÉ");
      expect(await geschrieben(w)).toBe(true);
      await ruhe(); await new Promise((z) => { setTimeout(z, 20); });
      expect(warn.mock.calls.some(([e]) => String(e).startsWith("[unterkunft]")), "le refus va à la console, sous l'étiquette du module").toBe(true);
    });
  }

  it("porte muette — la file du magasin n'est pas bloquée : après « Aufenthalt entfernen », une Belegung passe", async () => {
    stumm();
    await Promise.race([GESTEN[0][2](), frist(1500)]);
    const r = await Promise.race([U.unterkunftRepository.belegen("u1", { maId: "M3", name: "P-Bank-Drei", von: "2099-12-07", bis: "2099-12-11" }, "Dispo-Bank"), frist(1500)]);
    expect(r, "le geste suivant ne reste pas derrière la cloche du premier").not.toBe("FIGÉ");
    expect((await haus()).belegungen.some((b) => b.maId === "M3")).toBe(true);
  });

  it("témoin — UNE file pour le module, l'ordre est celui d'aujourd'hui : chaque appel part quand le précédent a fini, d'un fichier à l'autre (porte lente, puis rapide)", async () => {
    const lauf = [];
    const spur = (art) => (x) => { const was = `${art} ${typeof x === "string" ? x : Array.isArray(x) ? x.length : x.id || x.typ}`; lauf.push("début " + was);
      return new Promise((r) => { setTimeout(() => { lauf.push("fin " + was); r(); }, lauf.length === 1 ? 60 : 0); }); };
    for (const p of PORTES) vi.spyOn(notificationsRepository, p).mockImplementation(spur(p));
    await U.unterkunftRepository.freigeben("u1", "b1", "2099-12-10", "Dispo-Bank");            // repository.js
    await A.aufenthaltRepository.aufenthaltEntfernen("u1", "b1", "Plan geändert", "Dispo-Bank", { heute: "2099-11-21" });   // aufenthaltEntfernen.js
    await abwaehlen(elWelt());                                                                // elPrime.js
    await einbehalten();                                                                      // kautionSchluessel.js
    await ruhe(); await new Promise((r) => { setTimeout(r, 300); });
    const kaution = (await vertrag()).kautionBuchungen.find((b) => b.art === "einbehalten").id;
    const paare = (...l) => l.flatMap((w) => ["début " + w, "fin " + w]);
    expect(lauf.filter((z) => !/uk-(bett|haus)-doppelt/.test(z))).toEqual(paare(
      "sende uk-belegt:M1:b1",                                                                // « Aufenthalt beendet » (freigeben)
      "sende uk-belegt:M1:b1",                                                                // « Aufenthalt entfernt »
      ...U.UNTERKUNFT_BELEGUNG_EMPFAENGER.map((d) => `zurueckziehen uk-belegt-namenlos:${d}:b1`),
      "sende uk-abwahl:d1", `sende uk-kaution-lohnabzug:${kaution}`));
    for (let i = 0; i < lauf.length; i += 2) expect(lauf[i + 1], "aucun appel ne chevauche le précédent").toBe(lauf[i].replace("début", "fin"));
  });
});
