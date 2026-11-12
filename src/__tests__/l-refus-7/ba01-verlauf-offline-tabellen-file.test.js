// ============================================================
//  L-REFUS-7 · BA01-LIB-1 (11.11.2026, TERRAIN) — Krankmeldung d'un Mitarbeiter HORS LIGNE.
//  Le verdict « journal KV fermé à ce compte » ne se demande pas sans réseau (kvJournalOffen → « ouvert »),
//  l'écriture de state:eventlog partait dans la file KV de storage ; à la reconnexion : écriture directe →
//  403 → verweigertBeiseitelegen → « 1 Eingabe vom Server abgelehnt … Papierkorb ».
//  ROUGE AVANT : ① (sSet(state:eventlog) hors ligne). VERT : la ligne attend dans la file DU JOURNAL,
//  et au retour du réseau elle part à la table (KV fermé à ce compte), une fois, sans aucune écriture KV.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const w = vi.hoisted(() => ({ kvSchreib: [], tabelle: [], online: false }));
vi.mock("../../lib/storage.js", async (orig) => ({ ...(await orig()),
  istTeamModus: () => true, DEMO: false, frischGelesen: () => true,
  sGet: async (_k, d) => d, sSeriell: async (_k, fn) => fn(),
  sSet: async (k) => { if (String(k).startsWith("state:eventlog")) w.kvSchreib.push(k); return { ok: true }; } }));
vi.mock("../../lib/verlaufTabelle.js", async (orig) => ({ ...(await orig()),
  verlaufModus: () => "kv", verlaufNurEinfuegen: () => false,
  // sans réseau, le verdict ne se demande pas : « ouvert » (comme verlaufTabelle.kvJournalOffen sur erreur) ;
  // en ligne, le serveur dit la vérité pour un Mitarbeiter : FERMÉ.
  kvJournalOffen: async () => !w.online || false,
  tabelleAnhaengen: async (ev) => { if (!w.online) throw new TypeError("Failed to fetch"); w.tabelle.push(ev.id); return [ev]; } }));
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), konfigAusstehend: () => false, konfigZuletzt: () => ({ verlauf: "kv" }), verlaufKvAus: () => false }));

function speicher() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); },
    removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; } };
}
let ls, V;
const offen = () => JSON.parse(ls.getItem("verlauf:offen") || "[]");
beforeEach(async () => {
  vi.resetModules(); w.kvSchreib = []; w.tabelle = []; w.online = false;
  globalThis.window = globalThis.window || { storage: {} };
  ls = speicher(); vi.stubGlobal("localStorage", ls);
  vi.stubGlobal("navigator", { get onLine() { return w.online; } });
  vi.spyOn(console, "warn").mockImplementation(() => {});
  V = await import("../../lib/verlauf.js");
});
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe("BA01-LIB-1 · hors ligne, le Verlauf d'un geste MA attend dans la file du journal", () => {
  it("① hors ligne : le geste réussit, la ligne attend sur l'appareil, AUCUNE écriture KV de state:eventlog", async () => {
    const e = await V.logEreignis({ aktion: "krank_gemeldet", akteur: "Bank Person", rolle: "mitarbeiter", domaene: "abwesenheit", ref: "k1" });
    expect(e && e.aktion).toBe("krank_gemeldet");
    expect(w.kvSchreib, "rien dans la file KV (elle serait rejouée en écriture directe → 403)").toEqual([]);
    expect(offen().length).toBe(1);
  });
  it("② au retour du réseau : la ligne part à la TABLE (journal KV fermé), une fois, sans écriture KV", async () => {
    const e = await V.logEreignis({ aktion: "krank_gemeldet", akteur: "Bank Person", rolle: "mitarbeiter", domaene: "abwesenheit", ref: "k2" });
    w.online = true;
    expect(await V.verlaufNachholen()).toBe(1);
    expect(w.tabelle).toEqual([e.id]);
    expect(w.kvSchreib).toEqual([]);
    expect(offen().length).toBe(0);
  });
  it("③ contre-preuve : en ligne, rien ne change (le KV fermé renvoie à la table tout de suite)", async () => {
    w.online = true;
    const e = await V.logEreignis({ aktion: "krank_gemeldet", akteur: "Bank Person", rolle: "mitarbeiter", domaene: "abwesenheit", ref: "k3" });
    expect(w.tabelle).toEqual([e.id]);
    expect(w.kvSchreib).toEqual([]);
  });
});
