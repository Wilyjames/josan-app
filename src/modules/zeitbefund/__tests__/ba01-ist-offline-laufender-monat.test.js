// 11.11.2026 · M1.ba-01 — BLOQUANT TERRAIN « pointer (Ist-Zeit) hors ligne puis reconnexion » (Mitarbeiter, téléphone).
// Mesuré au banc local (docs/BA01-MA-1111/outils/g10.mjs, SW actif) : réseau coupé, Plan › nuit 20:00 › Zeiten erfassen ›
// speichern → refus immédiat « Stand des Monatsabschlusses nicht lesbar — wie geschlossen behandelt … Grund ist Pflicht »,
// rien en file, rien au serveur après reconnexion. Cause : `abschlussKontext` (zeitbefund/repository.js) traite le mois
// EN COURS comme clos dès que la lecture du Monatsabschluss tombe — et hors ligne, elle tombe toujours.
// Décision M1 (22:37Z) : un mois futur ne se ferme jamais (abschluss/repository.js Q15, `zukunftFehler`) ; le mois COURANT,
// lui, PEUT être fermé (même règle Q15) : il n'est relâché que si l'APPAREIL se dit hors ligne ET que la dernière valeur
// connue ne le dit pas clos. Le reste de H3 (06.11, décision b) ne bouge pas : mois passé illisible, ou lecture tombée
// alors que l'appareil se croit en ligne (panne du serveur) → règle du mois clos, comme le garde
// src/__tests__/parcours-012-1111/p012-3-ist-offline-meldung.test.js. Harnais repris de ce banc. Personnes inventées.
import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";

vi.mock("../../../supabase.js", () => ({
  supabase: {
    rpc: () => ({ then: (ok) => ok({ data: null, error: null }) }),
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null }) }) }) }),
  },
}));

const { MEM, setDemo, setGlobalDemo, sGet } = await import("../../../lib/storage.js");
const { heuteIso } = await import("../../../lib/dates.js");
const { ABSCHLUSS_KEY } = await import("../../abschluss/repository.js");
const { zeitbefundRepository } = await import("../repository.js");
const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");
const { _leseFehlerVergessen } = await import("../../../lib/leseFehler.js");
const { sitzungWiederDa } = await import("../../../lib/sitzung-tot.js");

const SERVER = new Map();
let KAPUTT = new Set();
let GESCHRIEBEN = [];
let echterWindow;
const AKTEUR = "P-Mitarbeiter (erfunden)";

const LS = new Map();   // le localStorage du navigateur : le MIROIR de la dernière lecture serveur y vit (storage.js spiegelLesen)
const lsStub = { getItem: (k) => (LS.has(k) ? LS.get(k) : null), setItem: (k, v) => { LS.set(k, String(v)); }, removeItem: (k) => { LS.delete(k); }, clear: () => LS.clear(), key: (i) => [...LS.keys()][i] ?? null, get length() { return LS.size; } };
const netz = (an) => vi.stubGlobal("navigator", { ...(globalThis.navigator || {}), onLine: an });

beforeEach(() => {
  setDemo(false); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  SERVER.clear(); KAPUTT = new Set(); GESCHRIEBEN = []; LS.clear(); vi.stubGlobal("localStorage", lsStub);
  try { _leseFehlerVergessen(); } catch { /* rien */ }
  setVerlaufAkteur({ name: AKTEUR, drole: "mitarbeiter" });
  echterWindow = globalThis.window;
  globalThis.window = { ...(echterWindow || {}), addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
    storage: {
      get: async (key) => {
        if (KAPUTT.has(key)) throw Object.assign(new TypeError("Failed to fetch"), { status: 0 });
        const r = SERVER.get(key);
        return r ? { value: r.value, version: r.version } : null;
      },
      set: async (key, json) => {
        GESCHRIEBEN.push(key);
        const v = ((SERVER.get(key) || {}).version || 0) + 1;
        SERVER.set(key, { value: json, version: v });
        return { version: v };
      },
    } };
  netz(true);
});
afterEach(() => {
  globalThis.window = echterWindow; setVerlaufAkteur(null); sitzungWiederDa(); vi.unstubAllGlobals();
  try { _leseFehlerVergessen(); } catch { /* rien */ }
});

const monatPlus = (m, n) => { const d = new Date(Date.UTC(+m.slice(0, 4), +m.slice(5, 7) - 1 + n, 1)); return d.toISOString().slice(0, 7); };
const HEUTE = heuteIso();
const LAUFEND = HEUTE.slice(0, 7);
const speichern = (tag) => zeitbefundRepository.istSetzen({ sid: `W|0|0|1`, tag,
  person: { name: "Dora Probe (erfunden)" }, ort: { weekTag: "W", bi: 0, d: 0, pi: 1 },
  von: "20:15", bis: "04:50", abgleich: "offen", planNetto: 450,
  akteur: AKTEUR, rolle: "teamleiter", kanal: "einsatzleiter" });   // la porte du mois ne dépend pas du profil quand le mois est ouvert ; le chemin COMPLET du Mitarbeiter (sa case, canal sakra) est rejoué au navigateur (g10)
const istGeschrieben = () => GESCHRIEBEN.filter((k) => /state:ist|zeitbefund/.test(k));

describe("ba-01 · pointer hors ligne : le mois en cours n'est pas un mois clos", () => {
  it("ROUGE avant : appareil hors ligne, mois en cours, dernière valeur « offen » → la saisie s'écrit", async () => {
    SERVER.set(ABSCHLUSS_KEY, { value: JSON.stringify({ [monatPlus(LAUFEND, -1)]: { status: "geschlossen" } }), version: 3 });
    await sGet(ABSCHLUSS_KEY, {});                          // lu en ligne, au login
    netz(false); KAPUTT.add(ABSCHLUSS_KEY);                  // tunnel
    const e = await speichern(HEUTE).then(() => null, (x) => x);
    expect(e && e.message, "aucun refus « nicht lesbar » pour le mois en cours hors ligne").toBeNull();
    expect(istGeschrieben().length).toBeGreaterThan(0);
  });
  it("ROUGE avant : un mois FUTUR ne se ferme jamais — pas de refus, même hors ligne sans aucune lecture", async () => {
    netz(false); KAPUTT.add(ABSCHLUSS_KEY);
    const e = await speichern(monatPlus(LAUFEND, 1) + "-01").then(() => null, (x) => x);
    expect(String(e && e.message), "la porte du mois ne parle plus ; l'Ist d'un jour à venir garde son propre refus (IST_IN_DER_ZUKUNFT)").not.toMatch(/nicht lesbar|abgeschlossen|Grund ist Pflicht/);
  });
  it("garde : hors ligne, mois en cours que la dernière valeur dit CLOS → refusé, rien d'écrit", async () => {
    SERVER.set(ABSCHLUSS_KEY, { value: JSON.stringify({ [LAUFEND]: { status: "geschlossen" } }), version: 4 });
    await sGet(ABSCHLUSS_KEY, {});
    netz(false); KAPUTT.add(ABSCHLUSS_KEY);
    const e = await speichern(HEUTE).then(() => null, (x) => x);
    expect(e).toBeTruthy(); expect(istGeschrieben()).toEqual([]);
  });
  it("garde H3 : hors ligne, mois PASSÉ illisible → refusé « nicht lesbar », rien d'écrit", async () => {
    netz(false); KAPUTT.add(ABSCHLUSS_KEY);
    const e = await speichern(monatPlus(LAUFEND, -1) + "-15").then(() => null, (x) => x);
    expect(String(e && e.message)).toMatch(/nicht lesbar/); expect(istGeschrieben()).toEqual([]);
  });
  it("garde H3 : appareil EN LIGNE, lecture tombée (serveur), mois en cours → refusé « nicht lesbar »", async () => {
    KAPUTT.add(ABSCHLUSS_KEY);
    const e = await speichern(HEUTE).then(() => null, (x) => x);
    expect(String(e && e.message)).toMatch(/nicht lesbar/); expect(istGeschrieben()).toEqual([]);
  });
});
