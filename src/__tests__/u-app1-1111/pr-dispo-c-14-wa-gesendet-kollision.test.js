// PR-dispo-c-14 — Kommunikation › WhatsApp : deux Disponenten marquent au même instant deux Mitarbeiter DIFFÉRENTS
// « gesendet ». `gesendet` (épinglé tel quel par plan-als-bild:302) écrit la carte du RENDU (`{...waState,[curKey]:…}`) :
// le second sSet revenait en collision, la marque du premier était perdue (mesure M2 : 1 sur 2). Wortlaut cl. 127 §14.3.
// setWaState change désormais une carte en son delta, rejoué sur state:wa relu. Ce banc exécute les vraies lignes
// `frischRejouer`/`setWaState` et `gesendet` d'App.jsx contre un magasin à version simulé.
import { describe, it, expect } from "vitest";
import { zeile, ausfuehren } from "./_app.js";
import { frischerWert } from "../../lib/bugs947/frischerWert.js";
import { waMaIdEinzeln } from "../../modules/einsatzsteuerung/planSenden.js";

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
  const quelle = `${zeile("const setWaState=(v)=>")}\n${zeile("const gesendet=()=>")}`;
  const frisch = { current: { waState: {} } };
  return ausfuehren(`${quelle}\nreturn gesendet;`, {
    frisch, frischerWert, setWaStateS: () => {}, setMsgsS: () => {}, waState: {}, curKey, darfConf: true, darfSchreiben: () => true, drole: "einsatzleiter", mae: false,
    // M13, 04.12 : depuis M9 B6bis-2 (30.11), gesendet() (App.jsx:13024) écrit AUSSI les clés « <tag>#<maId> »
    // par waMaIdEinzeln(week, eins, cur, data.stammdaten, curKey, t) : la vraie fonction, une semaine sans tag
    // (aucune clé « # » ajoutée : ce banc mesure la collision des marques par nom), des Stammdaten vides.
    waMaIdEinzeln, week: null, eins: [], cur: "MA Banc", data: { stammdaten: { mitarbeiter: [] } },   // D5 (39) : interrupteur mae:client ÉTEINT (AUS = le 38)
      // u-app1-d : P077-1 — un poste qui a le droit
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
  it("Umbenennen (carte entière avec une clé retirée) : le retrait et l'ajout sont rejoués, la marque d'un autre poste reste", async () => {
    const { m, client } = magasin();
    m.wert = { "kw46|alt": "t0" };
    const c1 = client(), c2 = client();
    const quelle = zeile("const setWaState=(v)=>");
    const mk = (c) => {
      const frisch = { current: { waState: { "kw46|alt": "t0" } } };
      return ausfuehren(`${quelle}\nreturn setWaState;`, {
        frisch, frischerWert, setWaStateS: () => {}, setMsgsS: () => {},
        spiegelSchreiben: (k, v) => Promise.resolve(c.sSet(k, v)).then(() => true, () => { m.toasts += 1; return false; }),
        sSet: c.sSet, sGet: c.sGet, istKollision: (e) => !!(e && e.kollision), schreibMarkeVergessen: () => {},
      });
    };
    await c1.sGet(); await c2.sGet();
    await Promise.all([mk(c1)({ "kw46|neu": "t0" }), mk(c2)({ "kw46|alt": "t0", "kw46|ma-9": "t1" })]);
    expect(m.wert).toEqual({ "kw46|neu": "t0", "kw46|ma-9": "t1" });
    expect(m.toasts).toBe(0);
  });
});
