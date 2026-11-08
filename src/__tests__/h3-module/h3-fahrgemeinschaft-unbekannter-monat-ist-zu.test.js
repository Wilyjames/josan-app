// ============================================================
//  H3 · AUDIT PROD (06.11.2026), lot « écritures automatiques des modules »
//  — fahrgemeinschaft/repository.js `monatGeschlossen` : POUR UN ÉCRIVAIN DE
//  FOND, « INCONNU » VAUT « FERMÉ ».
//
//  Déclencheurs, sans geste : `aktualitaetPruefen` (l'écran FG l'appelle dans
//  un useEffect à chaque ouverture) et `stornoKaskade` (sur une annulation de
//  poste). Avant : quand la lecture du Monatsabschluss tombait, le mois passait
//  pour OUVERT (« indulgence devant l'inconnu »), et des Fahrgemeinschaften
//  d'un mois payé étaient réécrites (`Problem`, `Beendet`), avec toute la clé.
//  Maintenant : pour ces écrivains, un mois qu'on n'a pas pu lire est sauté
//  comme un mois clos. Les GESTES gardent leur règle (inconnu = ouvert, la
//  porte du serveur peut encore refuser) : ce banc les épingle aussi.
//  Ce banc ne parle à aucun serveur : un faux `window.storage` (mode équipe).
//  Données inventées.
// ============================================================
import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";

vi.mock("../../supabase.js", () => ({
  supabase: {
    rpc: () => ({ then: (ok) => ok({ data: null, error: null }) }),
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null }) }) }) }),
  },
}));

const { MEM, setDemo, setGlobalDemo } = await import("../../lib/storage.js");
const { abschlussRepository, ABSCHLUSS_KEY } = await import("../../modules/abschluss/repository.js");
const { fahrgemeinschaftenRepository } = await import("../../modules/fahrgemeinschaft/repository.js");
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { _leseFehlerVergessen } = await import("../../lib/leseFehler.js");

const CHEFIN = "P-DP-CH Chefin";
const TAG = "2026-04-15";
const FAHRER = { maId: "ma-a", name: "Anna Muster" };
const MITFAHRER = [{ maId: "ma-b", name: "Bernd Klein" }];
const fgDaten = (datum) => ({ id: null, datum, baustelle: "Speyer Bf", treffpunkt: "Netto Speyer",
  abfahrtZeit: "05:30", fahrer: { ...FAHRER }, mitfahrer: MITFAHRER.map((m) => ({ ...m })),
  fahrzeugId: null, privatAuto: true, kmGesamt: 80, ersparnis: 24 });
const eintraege = [{ name: FAHRER.name, baustelle: "Speyer Bf", status: "Storniert" },
  { name: MITFAHRER[0].name, baustelle: "Speyer Bf", status: "Storniert" }];

const SERVER = new Map();
let GESCHRIEBEN = [];
let KAPUTT_LESEN = new Set();
let echterWindow;
let FG_ID = null;
let FG_KEYS = [];

/** Le monde, fabriqué par les vraies portes en démo : une FG confirmée en avril, avril CLOS. */
async function weltInDemo() {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  const fg = await fahrgemeinschaftenRepository.bestaetigen(fgDaten(TAG), CHEFIN);
  FG_ID = fg.id;
  await abschlussRepository.schliessen({ monat: "2026-04", akteur: CHEFIN, rolle: "chefin", notiz: "H3 · banc" });
  const kopie = Object.fromEntries(Object.entries(MEM).map(([k, v]) => [k, JSON.stringify(v)]));
  FG_KEYS = Object.keys(kopie).filter((k) => /fahrgemeinschaft/i.test(k));
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  return kopie;
}

beforeEach(async () => {
  setGlobalDemo(false);
  const welt = await weltInDemo();
  setDemo(false);
  SERVER.clear(); GESCHRIEBEN = []; KAPUTT_LESEN = new Set();
  for (const [k, v] of Object.entries(welt)) SERVER.set(k, { value: v, version: 1 });
  try { _leseFehlerVergessen(); } catch { /* rien */ }
  setVerlaufAkteur({ name: CHEFIN, drole: "chefin" });
  echterWindow = globalThis.window;
  globalThis.window = { ...(echterWindow || {}), addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
    storage: {
      get: async (key) => {
        if (KAPUTT_LESEN.has(key)) throw Object.assign(new Error("Netzabbruch (Bank): " + key), { status: 503 });
        const r = SERVER.get(key);
        return r ? { value: r.value, version: r.version } : null;
      },
      set: async (key, json) => {
        GESCHRIEBEN.push(key);
        const v = ((SERVER.get(key) || {}).version || 0) + 1;
        if (json == null || json === "null") SERVER.delete(key); else SERVER.set(key, { value: json, version: v });
        return { version: v };
      },
    } };
});
afterEach(() => {
  globalThis.window = echterWindow; setVerlaufAkteur(null); setDemo(false);
  try { _leseFehlerVergessen(); } catch { /* rien */ }
});

const statusDerFg = () => {
  for (const k of FG_KEYS) {
    const r = SERVER.get(k); if (!r) continue;
    const v = JSON.parse(r.value);
    const liste = Array.isArray(v) ? v : Object.values(v || {}).flat();
    const fg = liste.find((x) => x && x.id === FG_ID);
    if (fg) return fg.status;
  }
  return undefined;
};

describe("H3 FG · le mois illisible est un mois clos pour les écrivains de fond", () => {
  it("témoin du monde : la FG est confirmée, sa clé est connue", () => {
    expect(FG_KEYS.length).toBeGreaterThan(0);
    expect(statusDerFg()).toBe("Bestätigt");
  });
  it("① stornoKaskade : Monatsabschluss illisible → la FG d'avril n'est PAS réécrite", async () => {
    KAPUTT_LESEN.add(ABSCHLUSS_KEY);
    const r = await fahrgemeinschaftenRepository.stornoKaskade({ datum: TAG, baustelle: "Speyer Bf", eintraege }, CHEFIN);
    expect(r, "elle s'abstient").toEqual([]);
    expect(GESCHRIEBEN.filter((k) => FG_KEYS.includes(k)), "aucune écriture des FG").toEqual([]);
    expect(statusDerFg()).toBe("Bestätigt");
  });
  it("② aktualitaetPruefen : Monatsabschluss illisible → la FG d'avril n'est PAS réécrite", async () => {
    KAPUTT_LESEN.add(ABSCHLUSS_KEY);
    await fahrgemeinschaftenRepository.aktualitaetPruefen({ datum: TAG, eintraege, fahrzeuge: [] }, "System");
    expect(GESCHRIEBEN.filter((k) => FG_KEYS.includes(k)), "aucune écriture des FG").toEqual([]);
    expect(statusDerFg()).toBe("Bestätigt");
  });
  it("④ le GESTE garde sa règle : Monatsabschluss illisible → confirmer une FG n'est pas refusé par ce garde", async () => {
    KAPUTT_LESEN.add(ABSCHLUSS_KEY);
    const e = await fahrgemeinschaftenRepository.bestaetigen(fgDaten("2026-04-16"), CHEFIN).then(() => null, (x) => x);
    expect(String((e && e.message) || ""), "pas de « Monat … ist geschlossen » sur un mois qu'on n'a pas pu lire").not.toMatch(/ist geschlossen/);
  });
  it("③ témoin : avril LISIBLE et OUVERT → la cascade agit (le garde ne fige pas tout)", async () => {
    SERVER.delete(ABSCHLUSS_KEY);
    const r = await fahrgemeinschaftenRepository.stornoKaskade({ datum: TAG, baustelle: "Speyer Bf", eintraege }, CHEFIN);
    expect(r.length).toBeGreaterThan(0);
  });
});
