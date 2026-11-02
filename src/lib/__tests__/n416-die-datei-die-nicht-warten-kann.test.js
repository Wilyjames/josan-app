// ------------------------------------------------------------
//  DÉFAUT n°416 (K-0263, 29.08) — HORS LIGNE, LA CARTE DU DOCUMENT REVENAIT
//  SANS SON FICHIER, ET PERSONNE N'AVAIT RIEN DIT.
//
//  MESURÉ EN PRODUCTION (page.setOfflineMode) : « Papier-Protokoll hochladen »
//  hors ligne → aucun toast ; après reconnexion, la carte du document APPARAÎT
//  seule — la file hors ligne a rejoué la MÉTADONNÉE (fahrzeugDokumentAnlegen)
//  pendant que le binaire, exclu de la file et du miroir (quota localStorage),
//  était perdu. Un rechargement complet le prouve : la carte persiste au
//  serveur, « Öffnen » n'a rien à ouvrir.
//
//  CE QUE CE BANC N'INVENTE PAS : la règle P8 (« rien n'est perdu ») reste
//  vraie pour ce qui PEUT attendre ; un binaire ne le peut pas — alors il ne
//  fait pas semblant : sSet jette, saveFile jette, l'écran ne pose pas la
//  métadonnée et dit l'erreur.
// ------------------------------------------------------------
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";

const TUNNEL = () => new TypeError("Failed to fetch");
function stubWelt() {
  const lager = new Map();
  const appels = { get: 0, set: 0, beendet: 0 };
  let wirft = null;
  const teamSpeicher = {
    async get(k) { appels.get++; if (wirft) throw wirft; return lager.has(k) ? { value: lager.get(k), version: 1, da: true } : null; },
    async set(k, v) { appels.set++; if (wirft) throw wirft; lager.set(k, v); return { version: 2 }; },
    sitzungBeenden() { appels.beendet++; },
    subscribe() { return () => {}; },
  };
  return { lager, appels, teamSpeicher, wirf: (e) => { wirft = e; }, heile: () => { wirft = null; } };
}
function stubLocalStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k), _m: m };
}

describe("n°416 — un binaire qui ne peut pas attendre ne fait pas semblant", () => {
  let welt, S;
  beforeEach(async () => {
    welt = stubWelt();
    vi.stubGlobal("window", {}); vi.stubGlobal("localStorage", stubLocalStorage());
    vi.resetModules();
    S = await import("../storage.js");
    S.setDemo(false);
    window.storage = welt.teamSpeicher;
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

  it("① hors ligne, sSet d'un file: JETTE — il n'entre ni dans la file ni dans le miroir", async () => {
    welt.wirf(TUNNEL());
    await expect(S.sSet("file:abc", { name: "papier.pdf", type: "application/pdf", data: "data:…" })).rejects.toThrow(/Failed to fetch/);
    expect(S.ausstehendeSchreibungen().map((x) => x.key), "K-0263 : la métadonnée repartait, le binaire jamais").toEqual([]);
    expect(localStorage.getItem("spiegel:file:abc")).toBeNull();
  });

  it("② une écriture ORDINAIRE hors ligne attend toujours, comme avant (P8)", async () => {
    welt.wirf(TUNNEL());
    await S.sSet("state:fuhrpark", { dokumente: [{ id: "d" }] });
    expect(S.ausstehendeSchreibungen().map((x) => x.key)).toEqual(["state:fuhrpark"]);
  });

  it("③ saveFile remonte l'erreur à l'écran, qui n'écrit pas la métadonnée", async () => {
    const F = await import("../files.js");
    welt.wirf(TUNNEL());
    await expect(F.saveFile("f1", { name: "p.pdf", type: "application/pdf", data: "x" })).rejects.toThrow();
    const jsx = readFileSync(new URL("../../modules/fuhrpark/components/FuhrparkBereich.jsx", import.meta.url), "utf8");
    const i = jsx.indexOf("await saveFile(dateiId, prep);");
    expect(i, "le fichier part AVANT la métadonnée").toBeGreaterThan(0);
    expect(jsx.indexOf("await fp.fahrzeugDokumentAnlegen(")).toBeGreaterThan(i);
    const src = readFileSync(new URL("../storage.js", import.meta.url), "utf8");
    expect(src).toContain('if(SPIEGEL_AUS(key)){console.warn("[storage] Datei nicht gesendet — kann nicht warten:",key);throw e;}');
  });
});
