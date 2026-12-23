// 23.12 : la même réponse, sans relire toutes les réponses à chaque Schicht. DONNÉES INVENTÉES.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import * as F from "../../../data/backendFlag.js";
import { mitFicheEintrag, ZELLNAME_FICHE_SCHALTER } from "../zellnameFiche.js";

beforeEach(() => F._readFromFuerBank({ [ZELLNAME_FICHE_SCHALTER]: "an" }));
afterEach(() => F._readFromFuerBank({}));
const fiche = (maId, zelle, st) => ({ maId, zelle, zelleFiche: true, schichten: { "b0:t0:p0": { st, ts: "2026-12-20" } } });

describe("mitFicheEintrag, avec et sans mémoire", () => {
  it("300 cartes au hasard : toujours la même réponse", () => {
    let z = 11; const zufall = (n) => { z = (z * 1103515245 + 12345) % 2147483648; return z % n; };
    let gefunden = 0;
    for (let i = 0; i < 300; i++) {
      const karte = {};
      for (let k = 0; k < 12; k++) {
        const tag = "W" + zufall(3), ma = "m" + zufall(4), name = "Anna " + zufall(4);
        karte[`${tag}_x${k}`] = [fiche(ma, name, "bestaetigt"), { schichten: {} }, null, "alt"][zufall(4)];
      }
      for (let f = 0; f < 6; f++) {
        const arg = [zufall(2) ? { schichten: { "b0:t1:p0": { st: "offen" } } } : undefined, karte, "W" + zufall(3), "Anna " + zufall(4), "m" + zufall(4)];
        const frisch = mitFicheEintrag(...arg);
        expect(mitFicheEintrag(...arg, true)).toEqual(frisch);
        if (frisch && frisch !== arg[0]) gefunden += 1;
      }
    }
    expect(gefunden).toBeGreaterThan(50);
  });
  it("une carte neuve est relue", () => {
    expect(mitFicheEintrag(undefined, {}, "W1", "Anna", "m1", true)).toBeUndefined();
    expect(mitFicheEintrag(undefined, { W1_a: fiche("m1", "Anna", "bestaetigt") }, "W1", "Anna", "m1", true)).toMatchObject({ maId: "m1" });
  });
});
