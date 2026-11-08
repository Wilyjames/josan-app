// ============================================================
//  PLAN KV, ÉTAPE 3 (audit Welle 2, 26.10.2026) — LA CLOCHE SANS SA COPIE
//  AU MAGASIN, DERRIÈRE `read_from["notifications:kv"] = "aus"`.
//
//  La porte serveur `glocke_meldungen` est éprouvée sous PGlite
//  (src/__tests__/w2/kv-spiegel-pglite.test.js). Ici : interrupteur ABSENT =
//  le chemin d'aujourd'hui (table PUIS copie) ; interrupteur posé = la table
//  seule, l'id naît côté client, l'émetteur se relit à la table.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const faux = vi.hoisted(() => ({ aufrufe: [], rpc: {}, aus: false }));

vi.mock("../../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return {
    ...echt,
    backendFuer: (d) => (d === "notifications" ? "tables" : "kv"),
    kvAus: (d) => d === "notifications" && faux.aus,
  };
});
vi.mock("../../../supabase.js", () => ({
  supabase: {
    auth: { getSession: async () => ({ data: { session: { user: { id: "u-kv" } } } }) },
    rpc: async (nom, args) => {
      faux.aufrufe.push({ nom, args });
      return { data: faux.rpc[nom] ?? null, error: null };
    },
  },
}));

import { notificationsRepository, _gesendetVergessen } from "../repository.js";
import { postfachUnion } from "../postfach.js";

let store;
const kvGlocken = () => JSON.parse(store["state:notifv2"] || "[]");
beforeEach(() => {
  store = {};
  globalThis.localStorage = {
    getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; },
  };
  faux.aufrufe = []; faux.rpc = {}; faux.aus = false;
  _gesendetVergessen();
});
afterEach(() => { delete globalThis.localStorage; });

describe("Plan KV étape 3 · interrupteur absent = aujourd'hui", () => {
  it("sende : la table, puis la copie au magasin", async () => {
    faux.rpc.glocke_senden = { geschrieben: 1, empfaenger: 1, unveraendert: 0 };
    await notificationsRepository.sende({ id: "a1", an: "dispo:lnb", typ: "test", titel: "T" });
    expect(faux.aufrufe.map((x) => x.nom)).toEqual(["glocke_unveraendert_lesen", "glocke_senden"]);   // R3.4 P2 : la lecture à blanc d'abord
    expect(kvGlocken().map((n) => n.id)).toEqual(["a1"]);
  });
});

describe("Plan KV étape 3 · interrupteur posé = la table seule", () => {
  beforeEach(() => { faux.aus = true; });

  it("sende : rien au magasin, et un avis sans id en reçoit un, retirable", async () => {
    faux.rpc.glocke_senden = { geschrieben: 1, empfaenger: 1, unveraendert: 0 };
    const r = await notificationsRepository.sende({ an: "dispo:lnb", typ: "test", titel: "T" });
    expect(r.id).toMatch(/^nx-\d+-[a-z0-9]+$/);
    expect(faux.aufrufe[0].args.p_liste[0].id).toBe(r.id);
    expect(kvGlocken()).toEqual([]);
  });

  it("sendeAlle : un seul appel, rien au magasin, l'ordre du lot gardé", async () => {
    faux.rpc.glocke_senden = { geschrieben: 2, empfaenger: 2, unveraendert: 0 };
    const r = await notificationsRepository.sendeAlle([
      { id: "b1", an: "dispo:lnb", typ: "test", titel: "1" }, { id: "b2", an: "dispo:lnb", typ: "test", titel: "2" }]);
    expect(r.map((n) => n.id)).toEqual(["b1", "b2"]);
    expect(faux.aufrufe.map((x) => x.nom)).toEqual(["glocke_unveraendert_lesen", "glocke_senden"]);   // R3.4 P2 : la lecture à blanc d'abord
    expect(kvGlocken()).toEqual([]);
  });

  it("zurueckziehenAlle : la table seule, le compte rendu vient d'elle", async () => {
    faux.rpc.glocke_zurueckziehen = 3;
    expect(await notificationsRepository.zurueckziehenAlle(["c1", "c2"])).toEqual({ entfernt: 3 });
    expect(faux.aufrufe.map((x) => x.nom)).toEqual(["glocke_zurueckziehen"]);
  });

  it("l'émetteur se relit à la table (glocke_meldungen), dans la forme de la cloche", async () => {
    faux.rpc.glocke_meldungen = [{ id: "r1", quelle_id: "s-1", an: "dispo:lnb", typ: "sentinelle_a", prioritaet: "info",
      titel: "S", text: "", ziel: null, deadline: null, daten: { dokumentId: "d1" }, created_at: "2026-10-26T08:00:00.000Z" }];
    const l = await notificationsRepository.meldungenVomTyp(["sentinelle_a"]);
    expect(faux.aufrufe[0]).toEqual({ nom: "glocke_meldungen", args: { p_typen: ["sentinelle_a"] } });
    expect(l).toEqual([expect.objectContaining({ id: "s-1", an: "dispo:lnb", dokumentId: "d1" })]);
  });

  it("le Postfach général lit la table, plus le magasin", async () => {
    store["state:notifv2"] = JSON.stringify([{ id: "vieux", an: "dispo:lnb", typ: "x", titel: "périmé" }]);
    faux.rpc.glocke_meldungen = [{ id: "r1", quelle_id: "neu", an: "dispo:lnb", typ: "x", prioritaet: "info",
      titel: "N", text: "", ziel: null, deadline: null, daten: {}, created_at: "2026-10-26T08:00:00.000Z" }];
    expect((await postfachUnion()).map((n) => n.id)).toEqual(["neu"]);
  });
});
