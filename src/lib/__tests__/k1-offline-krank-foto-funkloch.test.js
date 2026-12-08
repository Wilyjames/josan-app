// ============================================================
//  30.10.2026 · K1-OFFLINE — Audit 02-H3 (GESAMT Nr. 12) : EINE
//  KRANKMELDUNG MIT AU-FOTO IM FUNKLOCH.
//
//  Au socle ad11ace5f (ROUGE) : `saveFile` lève hors ligne (n°416 : le binaire
//  ne peut pas attendre), et le dépôt du Mitarbeiter (App.jsx) n'écrit alors
//  PAS la Krankmeldung ; l'écran montre `err.message`. Avec le correctif
//  (VERT) : la Krankmeldung est écrite sans la photo (elle attend dans la file
//  comme toute saisie), le toast le dit en allemand, la cloche du décideur le
//  dit aussi. Un refus du serveur lève comme avant. Le binaire n'entre
//  toujours pas dans la file.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";

const TUNNEL = () => new TypeError("Failed to fetch");
function stubLocalStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k), _m: m };
}
const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");

describe("K1-OFFLINE 02-H3 · Krankmeldung mit Foto ohne Netz", () => {
  let S, F, wirft;
  beforeEach(async () => {
    wirft = null;
    vi.stubGlobal("window", {}); vi.stubGlobal("localStorage", stubLocalStorage());
    vi.resetModules();
    S = await import("../storage.js");
    S.setDemo(false);
    const lager = new Map();
    window.storage = {
      async get(k) { if (wirft) throw wirft; return lager.has(k) ? { value: lager.get(k), version: 1, da: true } : null; },
      async set(k, v) { if (wirft) throw wirft; lager.set(k, v); return { version: 2 }; },
      sitzungBeenden() {}, subscribe() { return () => {}; },
    };
    F = await import("../files.js");
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

  it("① kein Netz: der Anhang meldet „ohne Netz“, statt die Krankmeldung zu verhindern", async () => {
    expect(typeof F.anhangOderOhneNetz, "die Tür für die AU existiert").toBe("function");
    wirft = TUNNEL();
    const r = await F.anhangOderOhneNetz("f1", { name: "au.jpg", type: "image/jpeg", data: "data:image/jpeg;base64,AAAA" });
    expect(r).toEqual({ gespeichert: false, ohneNetz: true });
    expect(S.ausstehendeSchreibungen().map((x) => x.key), "n°416 bleibt: das Foto wartet nicht in der Schlange").toEqual([]);
  });

  it("② ein Refus des Servers (413) wirft wie vorher — nichts wird verschluckt", async () => {
    const e = new Error("Payload too large"); e.status = 413;
    wirft = e;
    await expect(F.anhangOderOhneNetz("f2", { name: "au.jpg", type: "image/jpeg", data: "data:x" })).rejects.toThrow(/Payload too large/);
  });

  it("③ mit Netz: der Anhang wird gespeichert wie bisher", async () => {
    const r = await F.anhangOderOhneNetz("f3", { name: "au.jpg", type: "image/jpeg", data: "data:image/jpeg;base64,AAAA" });
    expect(r.gespeichert).toBe(true);
  });

  it("④ der Dépôt des MA nutzt die Tür für die Krankmeldung, schreibt den Antrag ohne Foto und sagt es auf Deutsch", () => {
    // ma-audit-fix-1208 (G2, M3 08.12.2026) — BANC ADAPTÉ SUR SON MOTIF : la même porte sert aussi Sonstige et Vorschuss
    // (ANHANG_OHNE_NETZ_TYPEN) ; la Krankmeldung garde SON mot (auOhneNetz, KRANK_AU_OHNE_NETZ_TEXT) ; la porte rend un verdict.
    expect(APP).toMatch(/if\(ANHANG_OHNE_NETZ_TYPEN\.includes\(typ\)\)\{const an=await anhangOderOhneNetz\(fid0,payload\.fileAtt[^)]*\)\);if\(an\.gespeichert\)fid=an\.id\|\|fid0;else if\(typ==="krank"\)auOhneNetz=true;/);
    expect(APP).toMatch(/if\(!auOhneNetz&&!dokOhneNetz\)\{payload\.fileId=fid;payload\.fname=payload\.fileAtt\.name;\}delete payload\.fileAtt;/);
    expect(APP).toMatch(/if\(auOhneNetz\)return toast\(KRANK_AU_OHNE_NETZ_TEXT,"warn"\),\{ok:true\};/);
    // Der Toast kommt NACH dem Schreiben (Tor) und der Glocke — der Antrag ist geschrieben.
    const i = APP.indexOf("await anhangOderOhneNetz(fid0,");
    expect(i).toBeGreaterThan(0);
    expect(APP.indexOf("await abwesenheitTor.erfassen({neu,schreibe:setAntraege})", i)).toBeGreaterThan(i);
    expect(APP.indexOf("if(auOhneNetz)return toast(KRANK_AU_OHNE_NETZ_TEXT", i)).toBeGreaterThan(APP.indexOf("await abwesenheitTor.erfassen({neu,schreibe:setAntraege})", i));
    expect(F.KRANK_AU_OHNE_NETZ_TEXT).toMatch(/^Krankmeldung gespeichert — sie wird gesendet, sobald Netz da ist\./);
    expect(F.KRANK_AU_OHNE_NETZ_TEXT).toMatch(/AU nachreichen/);
    expect(F.KRANK_AU_OHNE_NETZ_GLOCKE).toMatch(/AU-Foto noch nicht hochgeladen/);
  });
});
