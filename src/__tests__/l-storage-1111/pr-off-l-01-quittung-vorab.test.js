// PR-off-l-01 (complément M2.p-off-l) — le rejeu de la file demandait la quittance (« déjà arrivée ? ») PUIS
// envoyait, entrée par entrée : 2 allers-retours séquentiels par entrée. Les quittances partent maintenant
// d'avance, QUITTUNG_PARALLEL à la fois ; la garantie est la même (une saisie arrivée ne repart pas).
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { welt, platte, ladeStorage } from "../h2/_fusion-welt.js";

let W, P;
const N = 12;
beforeEach(() => { W = welt(); P = platte(); W.teamSpeicher.kontoId = () => "u-1"; vi.spyOn(console, "warn").mockImplementation(() => {}); vi.spyOn(console, "info").mockImplementation(() => {}); });
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

describe("PR-off-l-01 — quittances du rejeu demandées d'avance", () => {
  it("12 entrées : les quittances se chevauchent (≥ 2 en vol), tout part, la saisie déjà arrivée ne repart pas", async () => {
    const keys = Array.from({ length: N }, (_, i) => "state:q" + i);
    for (const k of keys) W.legeAn(k, { n: 0 });
    let S = await ladeStorage(W, P); S.schreibQuittungTeamSetzen("an");
    for (const k of keys) await S.sGet(k, null);
    W.wirf(new TypeError("Failed to fetch"));
    for (const k of keys) await S.sSet(k, { n: 1 }).catch(() => {});
    W.heile();
    const file = JSON.parse(P.ls.getItem("ausstand:schreiben") || "{}");
    expect(keys.every((k) => file[k] && file[k].intent), "chaque saisie porte son intention").toBe(true);
    let imFlug = 0, maxFlug = 0; const angekommen = new Set([file["state:q0"].intent]);
    W.teamSpeicher.quittung = async (intent) => {
      imFlug++; maxFlug = Math.max(maxFlug, imFlug);
      await new Promise((r) => setTimeout(r, 15)); imFlug--;
      return angekommen.has(intent) ? { angekommen: true, key: "state:q0", version: 1 } : { angekommen: false };
    };
    const vorher = keys.map((k) => W.setsAuf(k).length);
    const r = await S.ausstandSenden();
    const nachher = keys.map((k, i) => W.setsAuf(k).length - vorher[i]);
    expect({ maxFlug: maxFlug >= 2, q0: nachher[0], rest: nachher.slice(1).every((n) => n === 1), gesendet: r && r.gesendet })
      .toEqual({ maxFlug: true, q0: 0, rest: true, gesendet: N });
    expect(maxFlug).toBeLessThanOrEqual(S.QUITTUNG_PARALLEL);
  });
});
