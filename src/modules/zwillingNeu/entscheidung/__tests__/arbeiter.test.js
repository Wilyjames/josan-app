// Mehrkosten et issue dans le Worker de la liste : les deux côtés reliés, chaque message copié comme le navigateur le ferait.
import { describe, expect, it } from "vitest";
import { kontextNeu } from "../../../planspielFassung/direkt/kontext.js";
import { gruppeNeu } from "../arbeiter.js";
import { gruppenNeu } from "../rechner.js";

const ruhe = () => new Promise((ok) => setTimeout(ok, 5));
function leitung({ rechne = async () => ({ KOSTENWELT: { sicht: true, nr: 1 }, BETTREGEL: { km: 90, min: 60, fahrMinuten: () => 1 } }), laden = null } = {}) {
  const hoerer = new Set(), post = [], gehoert = [];
  const senden = (x) => { const y = structuredClone(x); for (const f of [...hoerer]) f(y); };   // une fonction ferait tomber l'envoi
  const teil = { name: "kosten", braucht: [], liefert: ["KOSTENWELT", "BETTREGEL"], tabellen: ["app_state#a"], rechne };
  const W = gruppenNeu({ senden, E: { kontext: async (alt) => kontextNeu({ sb: null, profil: "chefin", alt }), da: async () => {}, gehoert: async (t) => { gehoert.push(...t); }, schicken: (x) => { try { senden(x); } catch { senden(JSON.parse(JSON.stringify(x))); } } },
    porten: { gruppen: { kosten: { laden: laden || (async () => [teil]), werte: ["KOSTENWELT", "BETTREGEL"] } }, dauer: { ruheMs: 0, wiederMs: [], zeuge: null, atmen: null } } });
  const A = { schicken: (x) => { post.push(x.art); W.nachricht(structuredClone(x)); }, hoeren: (f) => { hoerer.add(f); return () => hoerer.delete(f); } };
  return { A, post, gehoert, hoerer };
}
describe("Mehrkosten im Worker der Liste", () => {
  it("meldet die Tabellen, bringt nur Daten, und die Fahrzeit rechnet wieder", async () => {
    const L = leitung(), da = [], G = await gruppeNeu(L.A, "kosten", (w, s) => da.push([w, s])); expect(G.tabellen).toEqual(["app_state#a"]);
    await Promise.all([G.start(), G.start()]); expect(da.at(-1)[0].get("KOSTENWELT")).toEqual({ sicht: true, nr: 1 }); expect(da.at(-1)[1].nichtGelesen).toEqual([]);
    const r = da.at(-1)[0].get("BETTREGEL"); expect(r).toMatchObject({ km: 90, min: 60 }); expect(r.fahrMinuten(100)).toBeGreaterThan(30);
  });
  it("eine Änderung kommt an, nach dem Schließen nicht mehr ; ein zweiter Bildschirm bleibt davon unberührt", async () => {
    let n = 0; const L = leitung({ rechne: async () => ({ KOSTENWELT: { nr: ++n }, BETTREGEL: { km: n } }) }), a = [], b = [];
    const X = await gruppeNeu(L.A, "kosten", (w) => a.push(w)), Y = await gruppeNeu(L.A, "kosten", (w) => b.push(w)); await X.start(); await Y.start(); X.halt();
    const vorher = [a.length, b.length]; Y.geaendert(new Set(["app_state#a"])); for (let i = 0; i < 100 && b.length === vorher[1]; i++) await ruhe();
    expect(L.gehoert).toEqual(["app_state#a"]); expect(b.length).toBe(vorher[1] + 1); expect(a.length).toBe(vorher[0]); expect(L.hoerer.size).toBe(1);
  });
  it("fällt es, sagt es das, und eine gefallene Lesung bleibt ohne Wert", async () => {
    await expect(gruppeNeu(leitung({ laden: async () => { throw new Error("weg"); } }).A, "kosten", () => {})).rejects.toThrow("weg");
    const da = [], G = await gruppeNeu(leitung({ rechne: async () => { throw new Error("nicht gelesen"); } }).A, "kosten", (w, s) => da.push([w.size, s.nichtGelesen.length])); await G.start(); expect(da).toEqual([[0, 1]]);
  });
  it("der erste Lauf folgt der Liste und holt seine Schlüssel auf einmal ; nach einer Änderung liest er frisch", async () => {
    const weiter = [], geholt = [], post = [], teil = { name: "kosten", braucht: [], liefert: ["KOSTENWELT"], tabellen: ["app_state#a"], rechne: async () => ({ KOSTENWELT: { nr: 1 } }) };
    const W = gruppenNeu({ senden: (x) => post.push(x.art), E: { kontext: (alt, w) => { weiter.push(w); return kontextNeu({ sb: null, profil: "chefin", alt }); }, vorher: async (k) => { geholt.push([...k]); }, da: async () => {}, gehoert: async () => {}, schicken: (x) => post.push(x.art) },
      porten: { gruppen: { kosten: { laden: async () => [teil], werte: ["KOSTENWELT"], vorher: ["state:x", "state:y"] } }, dauer: { ruheMs: 0, wiederMs: [], zeuge: null, atmen: null } } });
    await W.nachricht({ art: "gruppe_laden", gruppe: "kosten", nr: 1 }); await W.nachricht({ art: "gruppe_los", nr: 1 }); expect(weiter).toEqual([true]); expect(geholt).toEqual([["state:x", "state:y"]]);
    await W.nachricht({ art: "gruppe_geaendert", nr: 1, tabellen: ["app_state#a"] }); for (let i = 0; i < 100 && weiter.length < 2; i++) await ruhe(); expect(weiter).toEqual([true, false]); expect(geholt).toHaveLength(1);
    await W.nachricht({ art: "gruppe_halt", nr: 1 });
  });
});
