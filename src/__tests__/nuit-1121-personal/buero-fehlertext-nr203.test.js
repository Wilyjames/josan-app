// ============================================================
//  n°203 (nuit 21.11.2026, M8.personal) — LE BUREAU NE LIT PLUS DE CLÉ
//  TECHNIQUE À L'ÉCRAN. Texte seul, sans interrupteur (règle de M6).
//
//  Deux erreurs d'écriture montaient telles quelles jusqu'aux toasts et
//  messages des écrans (`e.message`) avec le nom interne de la clé :
//    · lib/storage.js:824  « Kollision (mehrdeutig): state:… — Eintrag <id> wurde gerade … »
//    · lib/kvEigen.js:170  « Nicht gespeichert: state:… — der Server hat … »
//  Attendu : une phrase allemande en clair, sans « state: » ni identifiant ;
//  le nom technique reste sur l'erreur (`schluessel`) et dans la console.
//  Drapeaux inchangés (`kollision`, `mehrdeutig`, `zeilenKonflikt`,
//  `nichtUebernommen`). Aucun réseau, magasin de banc. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { eigenGedaechtnis, eigenSchreiben } from "../../lib/kvEigen.js";

const TECHNISCH = /state:|u1conf|\(mehrdeutig\)/;

describe("n°203 · kvEigen — « Nicht gespeichert » sans nom de clé", () => {
  it("un changement que le serveur n'a pas pris : phrase en clair, clé gardée sur l'erreur", async () => {
    const KONTO = "konto-1"; const KEY = "state:verwaltung";
    const TEIL = '{"maDokumente": [], "dokumentTypen": [{"id": "t1"}]}';
    const server = () => ({ rpc: () => Promise.resolve({ data: { unveraendert: true, version: 1 }, error: null, status: 200 }) });
    const merk = eigenGedaechtnis(); merk.merken(KONTO, KEY, { value: TEIL, version: 1 });
    const neu = JSON.stringify({ dokumentTypen: [{ id: "t1" }], maDokumente: [], psaArtikel: [{ id: "p1" }] });
    let fehler = null;
    try { await eigenSchreiben(server(), KEY, neu, { v: 1 }, { merk, konto: KONTO }); } catch (e) { fehler = e; }
    expect(fehler, "le refus reste un refus").toBeTruthy();
    expect(fehler.nichtUebernommen).toBe(true);
    expect(fehler.message).toBe("Nicht gespeichert — der Server hat die Änderung nicht übernommen. Bitte erneut speichern.");
    expect(fehler.message).not.toMatch(TECHNISCH);
    expect(fehler.schluessel, "le nom technique reste pour le diagnostic").toBe(KEY);
  });
});

describe("n°203 · storage — collision ambiguë sur une ligne, sans nom de clé ni identifiant", () => {
  const CK = "state:u1conf";
  let wert = { a: "1", b: "1" }; let version = 1;
  const ls = new Map();
  beforeAll(() => {
    vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; } });
    vi.stubGlobal("window", { storage: {
      async get(key) { return key === CK ? { value: JSON.stringify(wert), version, updated_at: "2026-11-21T00:00:0" + version + "Z" } : null; },
      async set() { throw new Error("banc : aucune écriture ne doit partir"); },
    } });
  });
  afterAll(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

  it("React garde v1, la ligne b a changé (v2), A écrit { ...v1, a } → collision nommée en clair", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const B = await import("../../data/backendFlag.js"); B._readFromFuerBank({ "schreib_zeile.u1conf": "ein" });
    const S = await import("../../lib/storage.js"); S.setDemo(false);
    const Z = await import("../../lib/schreibZeile.js");
    Z.zeilenDomaeneAnmelden({ domaene: "u1conf", re: /^state:u1conf$/, teile: [{ teil: "", pfad: null, form: "objekt" }] });
    const react = await S.sGet(CK, {});
    wert = { a: "1", b: "B" }; version = 2;
    await S.sGet(CK, {});
    let fehler = null;
    try { await S.sSet(CK, { ...react, a: "A" }); } catch (e) { fehler = e; }
    expect(fehler && fehler.kollision, "collision, comme avant").toBe(true);
    expect(fehler.mehrdeutig, "l'identifiant reste sur l'erreur").toBeTruthy();
    expect(fehler.zeilenKonflikt).toEqual({ teil: "", id: fehler.mehrdeutig });
    expect(fehler.message).toBe("Kollision: Ein Eintrag wurde gerade von jemand anderem geändert — nichts wurde überschrieben. Bitte den aktuellen Stand ansehen und erneut eintragen.");
    expect(fehler.message).not.toMatch(TECHNISCH);
    expect(fehler.schluessel).toBe(CK);
    expect(warn.mock.calls.some((c) => c.join(" ").includes(CK)), "le nom technique part à la console").toBe(true);
  });
});
