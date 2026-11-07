// ============================================================
//  07.11.2026 · Lot ma-checkin-ns (g) — « Nicht stören außerhalb meiner
//  Schichten » : le filtre LIVRÉ de push-dispatch (bloc <nichtstoeren>,
//  transpilé) et son branchement. DONNÉES INVENTÉES.
//  Passent quand même : Notfall, kritisch (« Dringend »), la Schicht
//  d'aujourd'hui ou de demain, la sonde, une ligne déjà servie en partie.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { Buffer } from "node:buffer";
import { transformWithOxc } from "vite";

const DISPATCH = fs.readFileSync("supabase/functions/push-dispatch/index.ts", "utf8");

async function laden() {
  const m = DISPATCH.match(/\/\/ <nichtstoeren>[\s\S]*?\/\/ <\/nichtstoeren>/);
  if (!m) throw new Error("bloc <nichtstoeren> introuvable dans push-dispatch/index.ts");
  const { code } = await transformWithOxc(m[0], "ns.ts", { lang: "ts" });
  return import("data:text/javascript;base64," + Buffer.from(code).toString("base64"));
}
// 07.11.2026 22:30 à Berlin (UTC+1) : hors service.
const JETZT = new Date("2026-11-07T21:30:00Z");
const avis = (o = {}) => ({ typ: "info_allgemein", prioritaet: "info", rest: null, nur_abo: null, ...o });
const AN = { nicht_stoeren: true, im_dienst: false, schicht_datum: null };

describe("push-dispatch · Nicht stören", () => {
  it("réglage éteint, absent ou lage en panne → on envoie", async () => {
    const { nichtStoerenHalten } = await laden();
    expect(nichtStoerenHalten(avis(), null, JETZT)).toBe(false);
    expect(nichtStoerenHalten(avis(), undefined, JETZT)).toBe(false);
    expect(nichtStoerenHalten(avis(), { nicht_stoeren: false }, JETZT)).toBe(false);
  });
  it("allumé, hors service → un avis ordinaire (info, wichtig, hoch) est retenu", async () => {
    const { nichtStoerenHalten } = await laden();
    for (const prioritaet of ["info", "wichtig", "hoch", "normal"]) expect(nichtStoerenHalten(avis({ prioritaet }), AN, JETZT)).toBe(true);
  });
  it("allumé mais EN SERVICE → on envoie", async () => {
    const { nichtStoerenHalten } = await laden();
    expect(nichtStoerenHalten(avis(), { ...AN, im_dienst: true }, JETZT)).toBe(false);
  });
  it("passent quand même : Notfall, kritisch, sonde, ligne servie en partie", async () => {
    const { nichtStoerenHalten } = await laden();
    expect(nichtStoerenHalten(avis({ typ: "ma_notfall", prioritaet: "kritisch" }), AN, JETZT)).toBe(false);
    expect(nichtStoerenHalten(avis({ typ: "ma_notfall", prioritaet: "info" }), AN, JETZT)).toBe(false);
    expect(nichtStoerenHalten(avis({ prioritaet: "kritisch" }), AN, JETZT)).toBe(false);
    expect(nichtStoerenHalten(avis({ typ: "push_probe", nur_abo: "s1" }), AN, JETZT)).toBe(false);
    expect(nichtStoerenHalten(avis({ rest: ["s1"] }), AN, JETZT)).toBe(false);
  });
  it("Schicht d'aujourd'hui ou de demain (Berlin) → passe ; après-demain ou hier → retenue", async () => {
    const { nichtStoerenHalten, berlinTag } = await laden();
    const u = avis({ typ: "schicht_uhrzeit_geaendert", prioritaet: "wichtig" });
    expect(berlinTag(JETZT)).toBe("2026-11-07");
    expect(nichtStoerenHalten(u, { ...AN, schicht_datum: "2026-11-07" }, JETZT)).toBe(false);
    expect(nichtStoerenHalten(u, { ...AN, schicht_datum: "2026-11-08" }, JETZT)).toBe(false);
    expect(nichtStoerenHalten(u, { ...AN, schicht_datum: "2026-11-09" }, JETZT)).toBe(true);
    expect(nichtStoerenHalten(u, { ...AN, schicht_datum: "2026-11-06" }, JETZT)).toBe(true);
    expect(nichtStoerenHalten(u, { ...AN, schicht_datum: null }, JETZT)).toBe(true);
    // un avis qui n'est pas une Schicht ne passe pas sous prétexte d'une date
    expect(nichtStoerenHalten(avis({ typ: "chat_nachricht" }), { ...AN, schicht_datum: "2026-11-07" }, JETZT)).toBe(true);
  });
  it("le jour de Berlin, pas d'UTC : 23:30 UTC le 07.11 = 08.11 à Berlin", async () => {
    const { berlinTag } = await laden();
    expect(berlinTag(new Date("2026-11-07T23:30:00Z"))).toBe("2026-11-08");
    expect(berlinTag(new Date("2026-11-07T23:30:00Z"), 1)).toBe("2026-11-09");
  });
  it("branché : la lage est lue, l'avis retenu est clos « nicht_stoeren » (il reste à la cloche), avant tout envoi", async () => {
    const { NICHT_STOEREN_ERGEBNIS } = await laden();
    expect(NICHT_STOEREN_ERGEBNIS).toBe("nicht_stoeren");
    const lage = DISPATCH.indexOf('admin.rpc("push_nicht_stoeren_lage"');
    const halten = DISPATCH.indexOf("p_ergebnis: NICHT_STOEREN_ERGEBNIS");
    const sammeln = DISPATCH.indexOf("pushSammeln(faellig)");
    expect(lage).toBeGreaterThan(0);
    expect(halten).toBeGreaterThan(lage);
    expect(sammeln).toBeGreaterThan(halten);
    // en panne de lage, la carte est vide : rien n'est retenu
    expect(DISPATCH).toMatch(/lageR\.error \? \[\] :/);
  });
});

describe("garde-fou A rxdk · le réglage ne se montre que si le filtre tourne", () => {
  it("nichtStoerenZeigen : moeglich ET filterAktiv", async () => {
    const { nichtStoerenZeigen } = await import("../nichtStoeren.js");
    expect(nichtStoerenZeigen(null)).toBe(false);
    expect(nichtStoerenZeigen({ moeglich: true, filterAktiv: false, an: true })).toBe(false);
    expect(nichtStoerenZeigen({ moeglich: false, filterAktiv: true })).toBe(false);
    expect(nichtStoerenZeigen({ moeglich: true, filterAktiv: true })).toBe(true);
    const opt = fs.readFileSync("src/modules/notifications/components/PushOptIn.jsx", "utf8");
    expect(opt).toMatch(/if \(!nichtStoerenZeigen\(st\)\) return null;/);
  });
  it("push-dispatch signe chaque tour AVANT la sonde (qui rend sans rien envoyer)", () => {
    const signe = DISPATCH.indexOf('admin.rpc("push_nicht_stoeren_bereit")');
    const sonde = DISPATCH.indexOf("body.probe === true");
    const tor = DISPATCH.indexOf('admin.rpc("push_dispatch_tor"');
    expect(signe).toBeGreaterThan(tor);
    expect(sonde).toBeGreaterThan(signe);
  });
});
