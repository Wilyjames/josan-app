// F27 (revue 09, src/modules/dateien/__tests__/REV-1111-RAPPORT.md « Hors périmètre ») — part de src/lib/storage.js.
// LE FAIT : `sGet`, quand la lecture tombe (hors ligne, réseau, session morte), rend le repli — `null` pour
// `file:<id>`, qui n'a pas de miroir — sans que l'APPELANT puisse le savoir : `getFile` (src/lib/files.js:195)
// ne distingue pas « ce fichier n'existe pas » de « je n'ai pas pu le lire », et l'écran dit
// « Datei nicht gefunden (evtl. gelöscht) » à quelqu'un qui est seulement dans un tunnel.
// LA CORRECTION (storage.js) : une lecture sœur `sGetStand(key, fb)` → `{ wert, gefallen }` ;
// `gefallen` vaut `null` (lue), `"netz"` (lecture tombée) ou `"sitzung"` (session morte).
// `sGet` ne change pas pour ses appelants. La part de files.js (getFile) va à son propriétaire.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { welt, platte, ladeStorage } from "../h2/_fusion-welt.js";

let W, P, S;
beforeEach(async () => {
  W = welt(); P = platte(); S = await ladeStorage(W, P);
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
});
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

describe("F27 · sGetStand dit si la lecture est tombée", () => {
  it("① fichier présent, lecture passée : la valeur, gefallen null", async () => {
    W.legeAn("file:a1", { name: "plan.pdf", data: "data:application/pdf;base64,AAAA" });
    const r = await S.sGetStand("file:a1", null);
    expect(r.gefallen).toBeNull();
    expect(r.wert && r.wert.name).toBe("plan.pdf");
  });
  it("② fichier ABSENT, lecture passée : null, et gefallen null — « n'existe pas » est un fait", async () => {
    const r = await S.sGetStand("file:gibtsnicht", null);
    expect(r).toEqual({ wert: null, gefallen: null });
  });
  it("③ réseau tombé : le repli null, et gefallen « netz » — « je n'ai pas pu lire »", async () => {
    W.legeAn("file:a1", { name: "plan.pdf", data: "x" });
    W.wirf(new TypeError("Failed to fetch"));
    const r = await S.sGetStand("file:a1", null);
    W.heile();
    expect(r).toEqual({ wert: null, gefallen: "netz" });
  });
  it("④ hors ligne (navigator.onLine false) : gefallen « netz » sans attendre le réseau", async () => {
    W.legeAn("file:a1", { name: "plan.pdf", data: "x" });
    vi.stubGlobal("navigator", { onLine: false });
    const r = await S.sGetStand("file:a1", null);
    expect(r).toEqual({ wert: null, gefallen: "netz" });
  });
  it("⑤ session morte (401) : gefallen « sitzung »", async () => {
    W.legeAn("file:a1", { name: "plan.pdf", data: "x" });
    W.wirf(Object.assign(new Error("JWT expired"), { status: 401, code: "PGRST301" }));
    const r = await S.sGetStand("file:a1", null);
    W.heile();
    expect(r.wert).toBeNull();
    expect(r.gefallen).toBe("sitzung");
  });
  it("⑥ clé à miroir, réseau tombé : le miroir est servi ET il est dit tombé", async () => {
    W.legeAn("state:hinweise", [{ id: 1 }]);
    await S.sGet("state:hinweise", []);
    W.wirf(new TypeError("Failed to fetch"));
    const r = await S.sGetStand("state:hinweise", []);
    W.heile();
    expect(r.wert).toEqual([{ id: 1 }]);
    expect(r.gefallen).toBe("netz");
  });
  it("⑦ la lecture suivante, réseau revenu, ne garde rien de la chute", async () => {
    W.legeAn("file:a1", { name: "plan.pdf", data: "x" });
    W.wirf(new TypeError("Failed to fetch")); await S.sGetStand("file:a1", null); W.heile();
    const r = await S.sGetStand("file:a1", null);
    expect(r.gefallen).toBeNull();
    expect(r.wert && r.wert.name).toBe("plan.pdf");
  });
  it("⑧ sGet reste ce qu'il était : la valeur nue, et un 3ᵉ argument étranger (index d'un map) ne casse rien", async () => {
    W.legeAn("file:a1", { name: "plan.pdf", data: "x" });
    W.wirf(new TypeError("Failed to fetch"));
    expect(await S.sGet("file:a1", null)).toBeNull();
    expect(await S.sGet("file:a1", null, 3)).toBeNull();
    W.heile();
  });
});
