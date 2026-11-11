// PR-dispo-c-07 (MAJEUR, part App.jsx) — deux envois au même instant au même fil (deux Disponenten, ou Dispo +
// Mitarbeiter) partent de la même version de state:msgs : le second sSet revient en collision et le message est
// PERDU (mesure M2 : en base 1 sur 2). Wortlaut, clause 127 §14.3 : « la mutation est rejouée sur l'état frais ».
// Ce banc exécute la VRAIE ligne `const setMsgs=` d'App.jsx contre un magasin à version (CAS) simulé.
import { describe, it, expect } from "vitest";
import { zeile, ausfuehren } from "./_app.js";
import { frischerWert } from "../../lib/bugs947/frischerWert.js";

const KOLLISION = Object.assign(new Error("kollision"), { kollision: true });

/** Un magasin à version : chaque client écrit sur la version qu'il a lue ; sinon collision. */
function magasin() {
  const m = { wert: [], ver: 0, toasts: 0 };
  const client = () => {
    const c = { gelesen: 0 };
    c.sGet = async () => { await null; c.gelesen = m.ver; return m.wert; };
    c.sSet = async (_k, w) => {
      const basis = c.gelesen;
      await new Promise((r) => setTimeout(r, 1));
      if (basis !== m.ver) throw KOLLISION;
      m.wert = w; m.ver += 1; c.gelesen = m.ver;
    };
    return c;
  };
  return { m, client };
}

function setMsgsVon(c, m) {
  const quelle = zeile("const setMsgs=(v)=>");
  const frisch = { current: { msgs: [] } };
  const anzeige = { wert: [] };
  const spiegelSchreiben = (k, v) => Promise.resolve(c.sSet(k, v)).then(() => true, () => { m.toasts += 1; return false; });
  const setMsgs = ausfuehren(`${quelle}\nreturn setMsgs;`, {
    frisch, frischerWert, setMsgsS: (v) => { anzeige.wert = v; }, spiegelSchreiben,
    sSet: c.sSet, sGet: c.sGet, istKollision: (e) => !!(e && e.kollision), schreibMarkeVergessen: () => {},
  });
  return { setMsgs, anzeige, frisch };
}
const anhaengen = (msg) => (alt) => ((alt || []).some((x) => x.id === msg.id) ? alt : [...(alt || []), msg]);

describe("PR-dispo-c-07 — setMsgs rejoue la mutation sur l'état frais après une collision", () => {
  it("deux appareils, même version de départ : les DEUX messages sont en base, aucun toast", async () => {
    const { m, client } = magasin();
    const a = setMsgsVon(client(), m), b = setMsgsVon(client(), m);
    const [ra, rb] = await Promise.all([a.setMsgs(anhaengen({ id: "m1" })), b.setMsgs(anhaengen({ id: "m2" }))]);
    expect(m.wert.map((x) => x.id).sort()).toEqual(["m1", "m2"]);
    expect([ra, rb]).toEqual([true, true]);
    expect(m.toasts).toBe(0);
    expect(b.anzeige.wert.map((x) => x.id).sort()).toEqual(["m1", "m2"]);   // l'écran montre ce qui est en magasin
  });

  it("témoin : une valeur (pas une fonction) garde l'ancien chemin — un seul essai, le refus remonte", async () => {
    const { m, client } = magasin();
    const a = setMsgsVon(client(), m), b = setMsgsVon(client(), m);
    const r = await Promise.all([a.setMsgs([{ id: "x1" }]), b.setMsgs([{ id: "x2" }])]);
    expect(r.filter(Boolean).length).toBe(1);
    expect(m.toasts).toBe(1);
  });
});
