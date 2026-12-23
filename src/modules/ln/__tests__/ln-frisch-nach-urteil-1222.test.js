// AU-10.C8 : une correction déposée pendant que le bureau finit son refus reste en base.
import { describe, it, expect } from "vitest";
import { lnNachUrteil } from "../lnFrischNachUrteil.js";
import fs from "node:fs";
const K = "28.12-03.01.27|0|0", alt = { [K]: { st: "abgelehnt", fname: "ln1.pdf" } }, neu = { [K]: { st: "hochgeladen", fname: "ln2.pdf" }, andere: { st: "hochgeladen", fname: "x.pdf" } };
const laden = () => { let wert = neu; return { lesen: async () => wert, setzen: (v) => { wert = v; }, get wert() { return wert; } }; };
describe("LN nach einer Entscheidung", () => {
  it("AUS : comme hier, la carte rendue par la décision est posée (et écrase la correction)", () => { const l = laden(); lnNachUrteil(l.setzen, alt, l.lesen, false); expect(l.wert).toBe(alt); });
  it("AN : la correction et le LN d'un autre restent", async () => { const l = laden(); await lnNachUrteil(l.setzen, alt, l.lesen, true); expect(l.wert).toEqual(neu); });
  it("AN : relecture impossible ou vide → rien n'est écrit", async () => { let n = 0; const s = () => { n += 1; }; await lnNachUrteil(s, alt, async () => { throw new Error("offline"); }, true); await lnNachUrteil(s, alt, async () => null, true); expect(n).toBe(0); });
  it("sans écran branché : rien", () => { expect(lnNachUrteil(null, alt, async () => neu, true)).toBe(null); });
  it("chaque décision de l'écran passe par ce seul chemin", () => { const q = fs.readFileSync("src/modules/ln/hooks.js", "utf8"); expect(q.match(/ref\.current\.setLnState\(/g)).toBe(null); });
});
