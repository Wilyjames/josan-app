// C2-VITESSE 23.12 — une seule relève des entrées « sous la fiche » par passage, champs d'empreinte gardés : le MÊME résultat qu'avant.
import { afterEach, describe, expect, it } from "vitest";
import { mitFicheEintrag, zellEintrag, ficheLauf, ZELLNAME_FICHE_SCHALTER } from "../../modules/bestaetigung/zellnameFiche.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { gleicherFingerprint, fingerprint, normFeld } from "../../lib/schichtNorm.js";
let saat = 7; const w = (n) => { saat = (saat * 48271) % 2147483647; return saat % n; };
afterEach(() => schalterLeserSetzen(null));

describe("Einträge unter der Fiche", () => {
  it("im Durchgang dasselbe wie direkt, 3 000 Fälle, auch mit zwei Karten", () => {
    schalterLeserSetzen(() => ({ [ZELLNAME_FICHE_SCHALTER]: "an" }));
    const N = ["Nord Eins", "nord eins", "Süd Zwei", "Ost Drei", "West Vier"], T = ["KW1", "KW2", "KW10"];
    const karte = () => { const k = {}; for (let i = 0; i < 60; i++) { const fiche = w(3) === 0; k[`${T[w(3)]}_${N[w(5)].toLowerCase()}${w(4)}`] = w(9) === 0 ? "alt" : { ...(fiche ? { zelleFiche: true, maId: "m" + w(4), zelle: N[w(5)] } : {}), schichten: { ["b" + w(3)]: { st: "bestaetigt", ts: String(w(9)) } } }; } return k; };
    const K = [karte(), karte()], faelle = Array.from({ length: 3000 }, () => [K[w(2)], T[w(3)], N[w(5)], w(6) ? "m" + w(4) : null, w(2) ? { schichten: { b1: { ts: String(w(9)) } } } : undefined]);
    const alle = () => faelle.map(([k, t, n, m, b]) => [mitFicheEintrag(b, k, t, n, m), zellEintrag(k, t, n, m)]);
    const direkt = alle(); expect(ficheLauf(alle)).toEqual(direkt); expect(direkt.some(([a], i) => a !== faelle[i][4])).toBe(true);
  });
  it("nach dem Durchgang zählt die Karte von jetzt", () => {
    schalterLeserSetzen(() => ({ [ZELLNAME_FICHE_SCHALTER]: "an" })); const k = {}; expect(ficheLauf(() => mitFicheEintrag(undefined, k, "KW1", "A B", "m1"))).toBeUndefined();
    k["KW1_x"] = { zelleFiche: true, maId: "m1", zelle: "A B", schichten: {} }; expect(ficheLauf(() => mitFicheEintrag(undefined, k, "KW1", "A B", "m1"))).toBe(k["KW1_x"]);
    expect(() => ficheLauf(() => { throw new Error("x"); })).toThrow("x"); expect(mitFicheEintrag(undefined, k, "KW1", "A B", "m1")).toBe(k["KW1_x"]);
  });
});
describe("gleicherFingerprint", () => {
  const teile = (v) => { const o = []; let c = ""; for (let i = 0; i < v.length; i++) { if (v[i] === "\\" && i + 1 < v.length) { c += v[++i]; continue; } if (v[i] === "|") { o.push(c); c = ""; continue; } c += v[i]; } o.push(c); if (o.length <= 5) return o; const r = o.slice(2), f = r.pop(), tp = r.pop(); return [o[0], o[1], r.join("|"), tp, f]; };
  const alt = (a, b) => { const A = teile(String(a ?? "")), B = teile(String(b ?? "")), g = (i, f) => normFeld(f, A[i]) === normFeld(f, B[i]); if (!(g(0, "d") && g(2, "b") && g(3, "t"))) return false; if (A.length < 5 || B.length < 5) return true; return g(4, "f"); };
  it("wie die alte Rechnung, 4 000 Paare", () => {
    const D = ["2026-12-01", "2026-12-02"], B = ["Strecke 1", "strecke  1", "Strecke | km 2", "a\\b"], T = ["", "Tor", " tor"], F = ["", "SIPO", "SAS/BAE", "sas/bae", "unbekannt"];
    const eins = () => { const s = { d: D[w(2)], u: "7-15", b: B[w(4)], t: T[w(3)], f: F[w(5)] }, v = fingerprint(s); return w(8) === 0 ? v.split("|").slice(0, 4).join("|") : w(11) === 0 ? v.replaceAll("\\", "") : w(40) === 0 ? null : v; };
    let ja = 0; for (let i = 0; i < 4000; i++) { const a = eins(), b = eins(), r = gleicherFingerprint(a, b); expect(r).toBe(alt(a, b)); ja += r; } expect(ja).toBeGreaterThan(50);
  });
});
