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
