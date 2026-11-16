// P025-F7 · PR-gf-c-15 (part App.jsx) — deux postes sur la même demande « offen » : B, resté sur l'écran d'avant,
// écrasait la décision de A. La porte (abwesenheit/repository.js:161, au train) refuse si `vorher` ≠ statut frais,
// mais App.jsx ne lui passait pas ce que le décideur VOYAIT, et le refus `ueberholt` restait muet.
// Ce banc lit les deux vraies lignes de setStatus et exécute le passage à la porte avec une porte doublure.
import { describe, it, expect } from "vitest";
import { zeile, ausfuehren } from "./_app.js";

const tor = zeile("const tor=await abwesenheitTor.entscheiden(");

describe("P025-F7 · PR-gf-c-15 — setStatus passe le statut vu, et dit le refus", () => {
  it("la porte reçoit { vorher: a.status }", async () => {
    const vu = [];
    const abwesenheitTor = { entscheiden: async (o, opt) => { vu.push(opt); return { ok: true }; } };
    await ausfuehren(`return (async()=>{${tor.replace(/\/\/.*$/, "")}\nreturn tor;})();`,
      { abwesenheitTor, id: "k1", status: "abgelehnt", grund: "x", setAntraege: () => {}, a: { id: "k1", status: "eingereicht" } });
    expect(vu[0]).toEqual({ vorher: "eingereicht" });
  });
  it("décidé ailleurs (ueberholt) : le refus de la porte est dit, rien ne suit", async () => {
    const toasts = [];
    const abwesenheitTor = { entscheiden: async () => ({ ok: false, ueberholt: true, veraltet: true, meldung: "inzwischen entschieden" }) };
    const r = await ausfuehren(`return (async()=>{${tor.replace(/\/\/.*$/, "")}\nreturn "weiter";})();`,
      { abwesenheitTor, id: "k1", status: "abgelehnt", grund: "x", setAntraege: () => {}, a: { id: "k1", status: "eingereicht" }, toast: (t, k) => toasts.push([t, k]), tt: (s) => s });
    expect(r).toBeUndefined();
    expect(toasts).toEqual([["inzwischen entschieden", "err"]]);
  });
});
