// ============================================================
//  n°34 (nuit 21.11.2026, M8.personal) — LE DÉPÔT N'INTERROGE PAS L'HÔTE SANS PORTE DE LIGNE.
//  Ancienne tête fix/r3636-lohnkosten @77bbe3f0c2 (r363.6 FEHLER-1 Nr. 1), livrée SANS banc.
//
//  Défaut décrit par la tête : `zeilenTuerFuer`, `zeileGelesen` et `zeileBlobGeschrieben` (lib/storage.js)
//  appelaient `window.storage.alsTeilGelesen(key)` pour CHAQUE clé lue ou écrite, même quand aucune porte de
//  ligne ne la concerne, ou que son interrupteur est AUS — à l'ouverture du dépôt des Lohnkosten, une question
//  à l'hôte par clé, pour rien. Attendu : l'hôte n'est interrogé que pour une clé dont une porte est ANNONCÉE
//  (lecture, blob écrit) et, pour la porte d'écriture, annoncée ET ouverte.
//  Vrai storage.js + schreibZeile.js, carte réelle (backendFlag), magasin de banc en mémoire. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";

const ZEILE = "state:n34zeile";      // clé d'une porte de ligne annoncée (domaine n34zeile)
const ANDERE = "state:n34andere";    // clé qu'aucune porte ne concerne
const werte = new Map([[ZEILE, { a: "1" }], [ANDERE, { x: 1 }]]);
const versionen = new Map([[ZEILE, 1], [ANDERE, 1]]);
const gefragt = [];
const ls = new Map();
let S, B, Z;

beforeAll(async () => {
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; } });
  vi.stubGlobal("window", { storage: {
    async get(key) { return werte.has(key) ? { value: JSON.stringify(werte.get(key)), version: versionen.get(key), updated_at: "2026-11-21T00:00:00Z" } : null; },
    async set(key, value, erwartung) { const v = (versionen.get(key) || 0) + 1; werte.set(key, JSON.parse(value)); versionen.set(key, v); return { version: v }; },
    alsTeilGelesen(key) { gefragt.push(key); return false; },
  } });
  for (const m of ["warn", "log", "info"]) vi.spyOn(console, m).mockImplementation(() => {});
  B = await import("../../data/backendFlag.js");
  S = await import("../../lib/storage.js"); S.setDemo(false);
  Z = await import("../../lib/schreibZeile.js");
  Z.zeilenDomaeneAnmelden({ domaene: "n34zeile", re: /^state:n34zeile$/, teile: [{ teil: "", pfad: null, form: "objekt" }] });
});
afterAll(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); B._readFromFuerBank(null); });

const fuer = (key) => gefragt.filter((k) => k === key).length;

describe("n°34 · l'hôte (alsTeilGelesen) n'est pas interrogé pour une clé sans porte", () => {
  it("interrupteur AUS : lire puis écrire une clé qu'aucune porte ne concerne → 0 question à l'hôte", async () => {
    B._readFromFuerBank({});
    gefragt.length = 0;
    const w = await S.sGet(ANDERE, {});
    await S.sSet(ANDERE, { ...w, x: 2 });
    await S.sGet(ANDERE, {});
    expect(fuer(ANDERE), "questions à l'hôte pour une clé sans porte").toBe(0);
  });

  it("TÉMOIN : porte annoncée ET ouverte (« ein ») → l'hôte EST interrogé (le banc voit les questions)", async () => {
    B._readFromFuerBank({ "schreib_zeile.n34zeile": "ein" });
    gefragt.length = 0;
    const w = await S.sGet(ZEILE, {});
    await S.sSet(ZEILE, { ...w, a: "3" }).catch(() => {});
    expect(fuer(ZEILE)).toBeGreaterThan(0);
    gefragt.length = 0;
    const w2 = await S.sGet(ANDERE, {});
    await S.sSet(ANDERE, { ...w2, x: 3 });
    expect(fuer(ANDERE), "même porte ouverte ailleurs : la clé sans porte reste sans question").toBe(0);
  });
});
