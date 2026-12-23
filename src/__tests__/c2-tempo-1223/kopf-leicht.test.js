// C2-VITESSE · 23.12.2026 — perf:app_tempo_1223 : <style>/<link> ajoutés nus à <head>, attributs aussitôt après, href en dernier.
import { describe, expect, it } from "vitest";
import { kopfLeichtInstallieren } from "../../lib/kopfLeicht1223.js";

const knoten = (tagName, attr, mehr = {}) => {
  const n = { nodeType: 1, tagName, isConnected: false, attributes: Object.entries(attr).map(([name, value]) => ({ name, value })), spur: [], ...mehr };
  n.removeAttribute = (k) => { n.attributes = n.attributes.filter((x) => x.name !== k); }; n.setAttribute = (name, value) => { n.attributes.push({ name, value }); n.spur.push(name); }; return n;
};
const kopf = () => ({ kinder: [], appendChild(n) { if (n.wirft) throw new Error("x"); this.kinder.push([n, n.attributes.length]); return n; } });

describe("kopf leicht", () => {
  it("AN : ajouté nu, tout revient, href en dernier, une seule installation", () => {
    const head = kopf(); expect(kopfLeichtInstallieren({ head }, () => true)).toBe(true); expect(kopfLeichtInstallieren({ head }, () => true)).toBe(false);
    const l = knoten("LINK", { rel: "modulepreload", href: "/a.js", crossorigin: "" }); expect(head.appendChild(l)).toBe(l);
    expect(head.kinder).toEqual([[l, 0]]); expect(l.spur).toEqual(["rel", "crossorigin", "href"]);
    const s = knoten("STYLE", { id: "x", "data-r": "1" }); head.appendChild(s); expect(head.kinder[1][1]).toBe(0); expect(s.attributes).toEqual([{ name: "id", value: "x" }, { name: "data-r", value: "1" }]);
  });
  it("AUS, autre balise, autre attribut, nonce, déjà dans la page : l'ajout d'hier", () => {
    const aus = kopf(); kopfLeichtInstallieren({ head: aus }, () => false); aus.appendChild(knoten("STYLE", { id: "x" })); expect(aus.kinder[0][1]).toBe(1);
    const an = kopf(); kopfLeichtInstallieren({ head: an }, () => true);
    for (const n of [knoten("SCRIPT", { src: "a" }), knoten("STYLE", { media: "print" }), knoten("STYLE", { id: "x" }, { nonce: "n" }), knoten("STYLE", { id: "x" }, { isConnected: true }), { nodeType: 3, attributes: [1] }]) { an.appendChild(n); expect(an.kinder.at(-1)[1]).toBe(n.attributes.length); expect(n.attributes.length).toBe(1); }
  });
  it("si l'ajout échoue, les attributs reviennent quand même", () => {
    const head = kopf(); kopfLeichtInstallieren({ head }, () => true); const s = knoten("STYLE", { id: "x" }, { wirft: true });
    expect(() => head.appendChild(s)).toThrow(); expect(s.attributes).toEqual([{ name: "id", value: "x" }]);
  });
  it("sans page : rien", () => { expect(kopfLeichtInstallieren(null)).toBe(false); });
});
