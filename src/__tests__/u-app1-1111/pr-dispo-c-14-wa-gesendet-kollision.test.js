// PR-dispo-c-14 — Kommunikation › WhatsApp : deux Disponenten marquent au même instant deux Mitarbeiter DIFFÉRENTS
// « gesendet ». `gesendet` réécrivait la carte du RENDU (`{...waState,[curKey]:…}`) : le second sSet revenait en
// collision, la marque du premier était perdue (mesure M2 : 1 sur 2). Wortlaut cl. 127 §14.3. Ce banc exécute les
// vraies lignes `frischRejouer`/`setWaState` et `gesendet` d'App.jsx contre un magasin à version simulé.
import { describe, it, expect } from "vitest";
import { zeile, ausfuehren } from "./_app.js";
import { frischerWert } from "../../lib/bugs947/frischerWert.js";

const KOLLISION = Object.assign(new Error("kollision"), { kollision: true });
function magasin() {
  const m = { wert: {}, ver: 0, toasts: 0 };
  const client = () => {
    const c = { gelesen: 0 };
    c.sGet = async () => { await null; c.gelesen = m.ver; return m.wert; };
    c.sSet = async (_k, w) => { const b = c.gelesen; await new Promise((r) => setTimeout(r, 1)); if (b !== m.ver) throw KOLLISION; m.wert = w; m.ver += 1; c.gelesen = m.ver; };
    return c;
  };
  return { m, client };
}
function poste(c, m, curKey) {
  const quelle = `${zeile("const setWaState=(v)=>")}\n${zeile("const gesendet=()=>setWaState(")}`;
  const frisch = { current: { waState: {} } };
  return ausfuehren(`${quelle}\nreturn gesendet;`, {
    frisch, frischerWert, setWaStateS: () => {}, setMsgsS: () => {}, waState: {}, curKey,
    spiegelSchreiben: (k, v) => Promise.resolve(c.sSet(k, v)).then(() => true, () => { m.toasts += 1; return false; }),
    sSet: c.sSet, sGet: c.sGet, istKollision: (e) => !!(e && e.kollision), schreibMarkeVergessen: () => {},
  });
}

describe("PR-dispo-c-14 — deux marques « gesendet » au même instant survivent toutes deux", () => {
  it("A marque MA-1, B marque MA-2 : les deux en base, aucun toast", async () => {
    const { m, client } = magasin();
    await Promise.all([poste(client(), m, "kw46|ma-1")(), poste(client(), m, "kw46|ma-2")()]);
    expect(Object.keys(m.wert).sort()).toEqual(["kw46|ma-1", "kw46|ma-2"]);
    expect(m.toasts).toBe(0);
  });
});
