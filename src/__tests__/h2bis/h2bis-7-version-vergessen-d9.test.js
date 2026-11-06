// ============================================================
//  H2-bis · relecture du coordinateur — versionVergessen A UN APPELANT DE
//  PRODUCTION : planung.js kvVomServerMerken (UMZUG D9). Quand le serveur a
//  écrit lui-même la copie `plan:week:<tag>` (réponse kv:"server"), le
//  navigateur oublie la version qu'il connaissait, parce qu'elle est
//  désormais périmée. Ce banc tient les trois faits de ce chemin :
//   ① l'appel existe dans kvVomServerMerken, sous kv:"server" seulement ;
//   ② après l'oubli, une relecture prend la version du serveur, et
//      l'écriture suivante pose son CAS sur CETTE version (pas sur la vieille) ;
//   ③ sans relecture, même après une lecture tombée, l'écriture suivante
//      part sans attente (contrat de versionVergessen, sim5-conf2 ④) — elle
//      ne réutilise pas la version périmée du miroir.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { welt, platte, ladeStorage } from "../h2/_fusion-welt.js";

const K = "plan:week:2026-11-09";
let W, P, S;
beforeEach(async () => {
  W = welt(); P = platte(); S = await ladeStorage(W, P);
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
});
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

describe("H2-bis · versionVergessen sur le chemin D9 (planung.js kvVomServerMerken)", () => {
  it("① planung.js appelle versionVergessen dans kvVomServerMerken, sous kv:\"server\"", () => {
    const src = readFileSync("src/data/repositories/planung.js", "utf8");
    const f = src.slice(src.indexOf("function kvVomServerMerken("), src.indexOf("function kvVomServerNehmen("));
    expect(f).toMatch(/data\.kv === "server"\) \{[^}]*_d9VersionVergessen\("plan:week:" \+ tag\)/);
  });

  it("② oubli → relecture → l'écriture pose son CAS sur la version FRAÎCHE du serveur", async () => {
    W.legeAn(K, { v: "lu" });
    await S.sGet(K, null);                                // version 1 connue
    W.fremdSchreibt(K, { v: "écrit par la porte du serveur" });   // le serveur écrit la copie (version 2)
    S.versionVergessen(K);                                // kvVomServerMerken
    await S.sGet(K, null);                                // la relecture suivante
    await S.sSet(K, { v: "suite" });
    const s = W.setsAuf(K).at(-1);
    expect(s.erw && s.erw.v, "CAS sur la version relue").toBe(2);
    expect(W.wert(K)).toEqual({ v: "suite" });
  });

  it("③ oubli sans relecture, après une lecture tombée : pas de CAS sur la version périmée du miroir", async () => {
    W.legeAn(K, { v: "lu" });
    await S.sGet(K, null);
    W.fremdSchreibt(K, { v: "écrit par la porte du serveur" });
    W.wirf(new TypeError("Failed to fetch")); await S.sGet(K, null); W.heile();   // lecture tombée
    S.versionVergessen(K);
    await S.sSet(K, { v: "suite" });
    const s = W.setsAuf(K).at(-1);
    expect(s && (!s.erw || s.erw.v == null), "aucune attente sur la version 1 périmée").toBe(true);
  });

  it("④ décision du coordinateur (FAIL-CLOSED) : une lecture TOMBÉE APRÈS l'oubli → l'écriture suivante ne part pas sans attente", async () => {
    W.legeAn(K, { v: "lu" });
    await S.sGet(K, null);                                  // version 1
    W.fremdSchreibt(K, { v: "écrit par la porte du serveur" });   // version 2
    S.versionVergessen(K);                                  // kvVomServerMerken
    W.wirf(new TypeError("Failed to fetch")); await S.sGet(K, null); W.heile();   // la lecture d'après TOMBE
    await S.sSet(K, { v: "suite" }).catch(() => {});
    const blind = W.setsAuf(K).filter((s) => !s.erw || s.erw.v == null);
    expect(blind, "aucune écriture sans attente").toHaveLength(0);
    expect(W.wert(K), "la version du serveur n'est pas écrasée").toEqual({ v: "écrit par la porte du serveur" });
    const e = JSON.parse(P.ls.getItem("ausstand:schreiben") || "{}")[K];
    expect(e && e.json, "la saisie reste en file").toBe(JSON.stringify({ v: "suite" }));
    await S.sGet(K, null);                                  // une lecture fraîche réussie
    await S.ausstandSenden();
    expect(W.setsAuf(K).filter((s) => !s.erw || s.erw.v == null), "même après : jamais à l'aveugle").toHaveLength(0);
  });
});
