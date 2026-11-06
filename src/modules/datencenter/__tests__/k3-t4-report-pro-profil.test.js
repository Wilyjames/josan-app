// ============================================================
//  K3/wiedervorlage tour 4 — le report LOCAL (repli quand la table partagée
//  manque) est rangé PAR PROFIL : clé `josan.datencenter.zurueckgestellt.<profil>`.
//  Deux profils sur le même appareil ne se masquent plus leurs Auffälligkeiten.
//  Le préfixe `josan.datencenter.` du sammler couvre la forme finale.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { ZURUECK_KEY, zurueckKey, zurueckLesen, zurueckSchreiben } from "../zurueckstellung.js";

const speicher = new Map();
beforeEach(() => {
  speicher.clear();
  globalThis.localStorage = { getItem: (k) => (speicher.has(k) ? speicher.get(k) : null), setItem: (k, v) => speicher.set(k, String(v)), removeItem: (k) => speicher.delete(k) };
});
afterEach(() => { setVerlaufAkteur(null); delete globalThis.localStorage; });

describe("le report local suit le profil de la session", () => {
  it("la clé porte le profil ; sans session : « ohne-profil »", () => {
    setVerlaufAkteur({ name: "Erika Muster", drole: "chefin" });
    expect(zurueckKey()).toBe(ZURUECK_KEY + ".chefin");
    setVerlaufAkteur(null);
    expect(zurueckKey()).toBe(ZURUECK_KEY + ".ohne-profil");
  });
  it("un report posé par la Chefin n'est pas lu par l'Einsatzleiter du même appareil", () => {
    setVerlaufAkteur({ name: "Erika Muster", drole: "chefin" });
    expect(zurueckSchreiben({ a1: { bis: "2026-12-01", fakt: "x" } })).toBe(true);
    expect(zurueckLesen()).toEqual({ a1: { bis: "2026-12-01", fakt: "x" } });
    setVerlaufAkteur({ name: "Tim Beispiel", drole: "einsatzleiter" });
    expect(zurueckLesen()).toEqual({});
    setVerlaufAkteur({ name: "Erika Muster", drole: "chefin" });
    expect(zurueckLesen()).toEqual({ a1: { bis: "2026-12-01", fakt: "x" } });
  });
  it("la clé finale garde le préfixe `josan.datencenter.` (couvert par le sammler depuis d8f995800, dans t21)", () => {
    setVerlaufAkteur({ name: "Erika Muster", drole: "chefin" });
    expect(zurueckKey().startsWith("josan.datencenter.")).toBe(true);
  });
});

// t5 (relecture K3-t4) : les reports posés AVANT, sous l'ancienne clé sans
// profil, ne réapparaissent pas : lecture double (nouvelle clé, puis
// l'ancienne tant que ce profil ne l'a pas reprise), écriture sur la nouvelle
// seulement ; l'ancienne clé n'est jamais écrite ni effacée (d'autres profils
// du même appareil la lisent encore).
describe("t5 · l'ancienne clé est reprise, jamais réécrite", () => {
  const ALT = { alt1: { bis: "2026-12-24", fakt: "f1" }, alt2: { bis: "2026-12-31", fakt: "f2" } };
  const schreiben = [];
  beforeEach(() => {
    speicher.set(ZURUECK_KEY, JSON.stringify(ALT));
    schreiben.length = 0;
    const set = globalThis.localStorage.setItem;
    globalThis.localStorage.setItem = (k, v) => { schreiben.push(k); set(k, v); };
  });
  it("un report d'avant reste rangé après la mise à jour, et la lecture n'écrit rien", () => {
    setVerlaufAkteur({ name: "Erika Muster", drole: "chefin" });
    expect(zurueckLesen()).toEqual(ALT);
    expect(schreiben).toEqual([]);
  });
  it("la nouvelle clé l'emporte sur l'ancienne pour une même anomalie", () => {
    setVerlaufAkteur({ name: "Erika Muster", drole: "chefin" });
    speicher.set(ZURUECK_KEY + ".chefin", JSON.stringify({ alt1: { bis: "2027-01-15", fakt: "neu" } }));
    expect(zurueckLesen().alt1).toEqual({ bis: "2027-01-15", fakt: "neu" });
    expect(zurueckLesen().alt2).toEqual(ALT.alt2);
  });
  it("ramener un report d'avant (supprimer puis écrire) : il ne revient pas par l'ancienne clé", () => {
    setVerlaufAkteur({ name: "Erika Muster", drole: "chefin" });
    const neu = { ...zurueckLesen() }; delete neu.alt1;
    expect(zurueckSchreiben(neu)).toBe(true);
    expect(Object.keys(zurueckLesen()).sort()).toEqual(["alt2"]);
    expect(schreiben).toEqual([ZURUECK_KEY + ".chefin"]);
    expect(JSON.parse(speicher.get(ZURUECK_KEY))).toEqual(ALT);
  });
  it("un autre profil du même appareil lit encore l'ancienne clé, intacte", () => {
    setVerlaufAkteur({ name: "Erika Muster", drole: "chefin" });
    zurueckSchreiben({});
    setVerlaufAkteur({ name: "Tim Beispiel", drole: "einsatzleiter" });
    expect(zurueckLesen()).toEqual(ALT);
  });
});
