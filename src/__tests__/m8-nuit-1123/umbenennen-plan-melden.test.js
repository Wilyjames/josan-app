// 23.11.2026 · n°528 (DÉCISION M6 22.11 20:04Z : OUI corriger) — le toast « Der Wochenplan trägt noch den alten Namen »
// ne prévenait personne : la Verwaltung sans droit sur le plan lit le toast, la Disposition (qui seule peut nachziehen)
// n'apprend rien. Sous `stammdaten:umbenennen_plan_melden_1123` (AUS) : en plus du toast, une cloche à la Disposition,
// une seule par renommage (id stable), best-effort. AUS : octet pour octet comme avant (aucun appel).
// Noms inventés.
import { describe, it, expect } from "vitest";
import * as M from "../../lib/bugs947/umbenennenPlanNachziehen.js";

const PLAN = { wochen: [{ tag: "23.11-29.11.26" }, { tag: "30.11-06.12.26" }] };
function lauf(o = {}) {
  const geschrieben = [], toasts = [], gemeldet = [];
  const r = M.planNachServer({ antwort: { nichts: false }, plan: PLAN, alt: "Erfunden Altname", neu: "Erfunden Neuname", mid: "m-erf-1",
    updateWeek: (tag) => geschrieben.push(tag), wocheUmbenennen: () => {}, toast: (t, k) => toasts.push([t, k]),
    an: true, darf: () => false, melde: (n) => { gemeldet.push(n); }, ...o });
  return { r, geschrieben, toasts, gemeldet };
}

describe("n°528 · stammdaten:umbenennen_plan_melden_1123 — le renommage sans droit sur le plan prévient la Disposition", () => {
  it("la clé est neuve, AUS par défaut (seule « an » allume)", () => {
    expect(M.UMBENENNEN_PLAN_MELDEN_SCHALTER).toBe("stammdaten:umbenennen_plan_melden_1123");
    expect(M.umbenennenPlanMeldenAn()).toBe(false);
  });
  it("AUS (= la prod) : le toast seul, aucune cloche, même retour qu'avant", () => {
    const x = lauf({ melden: false });
    expect(x.r).toEqual({ art: "ohne_recht", wochen: ["23.11-29.11.26", "30.11-06.12.26"] });
    expect(x.toasts).toEqual([[M.PLAN_BLEIBT_TEXT, "warn"]]);
    expect(x.gemeldet).toEqual([]);
    expect(x.geschrieben).toEqual([]);
  });
  it("AN, sans droit sur le plan : le toast ET une cloche à la Disposition, qui nomme l'ancien et le nouveau nom et ouvre le plan", () => {
    const x = lauf({ melden: true });
    expect(x.r).toEqual({ art: "ohne_recht", wochen: ["23.11-29.11.26", "30.11-06.12.26"] });
    expect(x.toasts).toEqual([[M.PLAN_BLEIBT_TEXT, "warn"]]);
    expect(x.geschrieben).toEqual([]);   // P019-F1b tenu : rien n'est écrit au plan
    expect(x.gemeldet).toHaveLength(1);
    const n = x.gemeldet[0];
    expect(n.an).toBe("dispo");
    expect(n.typ).toBe("umbenennen_plan_offen");
    expect(n.ziel).toEqual({ view: "plan" });
    expect(n.text).toContain("Erfunden Altname");
    expect(n.text).toContain("Erfunden Neuname");
    expect(n.text).toContain("23.11-29.11.26");
    expect(n.id).toBe("umbenennen-plan:m-erf-1:Erfunden Neuname");   // un renommage = une cloche, même rejoué
  });
  it("AN, avec droit sur le plan, ou rien à renommer : aucune cloche", () => {
    expect(lauf({ melden: true, darf: () => true }).gemeldet).toEqual([]);
    expect(lauf({ melden: true, plan: { wochen: [] } }).gemeldet).toEqual([]);
    expect(lauf({ melden: true, antwort: { nichts: true } }).gemeldet).toEqual([]);
    expect(lauf({ melden: true, an: false }).gemeldet).toEqual([]);   // la clé mère éteinte : rien du tout, comme avant
  });
  it("sans envoi utilisable : rien, sans erreur", () => {
    expect(lauf({ melden: true, melde: null }).gemeldet).toEqual([]);
  });
  it("la cloche ne casse jamais le geste : un envoi qui jette ou rejette est avalé", async () => {
    expect(lauf({ melden: true, melde: () => { throw new Error("x"); } }).r.art).toBe("ohne_recht");
    expect(lauf({ melden: true, melde: () => Promise.reject(new Error("y")) }).r.art).toBe("ohne_recht");
    await new Promise((r) => setTimeout(r, 0));
  });
});
