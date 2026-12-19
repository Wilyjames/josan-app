// ============================================================
//  C2-SEUL-A06-6 (I121) — concept 6.6, geste 2 : deux pourcentages de Schicht côte à côte (Bedarfsdeckung,
//  Einsatzbereitschaft) ne se comparent que sur le MÊME périmètre (modell/audit54 `gleicherUmfang`).
//  Clé concept:v2_audit54_1219 AUS : le tableau (données ET texte rendu) a l'empreinte de la base ddd6faafd4, à l'octet.
//  AN : « Gleicher Umfang (…) : Bedarfsdeckung X % · Einsatzbereitschaft Y % » ou « nicht vergleichbar: <Grund> », jamais 0.
// ============================================================
import { describe, it, expect } from "vitest";
import { createHash } from "node:crypto";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { tafelBild } from "../tafelWelt.js";
import { TafelAnsicht } from "../V2Tafel.jsx";
import { kopieVerdikte, KOPIE_JETZT, KOPIE_STAND } from "../../lage/kopie.js";

const sha = (x) => createHash("sha256").update(typeof x === "string" ? x : JSON.stringify(x)).digest("hex").slice(0, 16);
const KOPIE = () => ({ verdikte: kopieVerdikte(), kopie: true, jetzt: KOPIE_JETZT, stand: KOPIE_STAND });
// empreintes relevées sur la base ddd6faafd4 (tafelWelt / V2Tafel sans A06-6), UTC et Europe/Berlin.
// I148m (19.12) : `html` rafraîchie a287678b0023a179 → 70f5c506b33932fd. Bissection (502ebd7a4f..345b7076f0) : premier commit
// 9f027c75d4 (REPRISE, TERRAIN aus-octet 4/19) — V2E_CSS (ansicht/stil.js) revient à l'octet de la prod 0cfa530676 : les deux
// règles « @media … min-height:2.75rem » de F12/F17, posées SANS clé, passent dans ZUGANG_C1_CSS (concept:v2_zugang_c1_1219).
// Le HTML de la base les contenait ; c'est le SEUL écart (le <style> du tableau, rien d'autre). `bild` inchangée.
const BASIS = { bild: "8d9b99e29799815c", html: "70f5c506b33932fd" };

describe("A06-6 · tableau de bord · clé AUS = à l'octet", () => {
  it("données et HTML du tableau : empreinte de la base, aucun champ ajouté", () => {
    const b = tafelBild(KOPIE(), { luecke: false });
    expect(sha(b)).toBe(BASIS.bild);
    expect(b).not.toHaveProperty("gleicherUmfang");
    const html = r(h(TafelAnsicht, { bild: b }));
    expect(sha(html)).toBe(BASIS.html);
    expect(html).not.toMatch(/data-v2t-umfang/);
  });
});

describe("A06-6 · tableau de bord · clé AN = même périmètre", () => {
  it("copie : les deux pourcentages sur le périmètre commun, avec ce périmètre", () => {
    const b = tafelBild(KOPIE(), { luecke: false, umfang54: true });
    expect(b.gleicherUmfang.vergleichbar).toBe(true);
    expect(b.gleicherUmfang.text).toMatch(/^Gleicher Umfang \(2 Einsätze, \d+ Baustellen?, Stand Mo 14\.12\.2026, 18:00, bis Glied „Geplant“\): Bedarfsdeckung \d+(,\d)? % · Einsatzbereitschaft \d+(,\d)? %$/);
    const html = r(h(TafelAnsicht, { bild: b }));
    expect(html).toMatch(/data-v2t-umfang="gleich"/);
    const { gleicherUmfang, ...rest } = b;
    expect(rest).toEqual(tafelBild(KOPIE(), { luecke: false }));          // le reste du tableau ne change pas
  });
  it("Stand non lu : « nicht vergleichbar » avec la raison, jamais un 0 inventé", () => {
    const b = tafelBild({ ...KOPIE(), stand: null, kopie: false }, { umfang54: true });
    expect(b.gleicherUmfang).toEqual({ vergleichbar: false, text: "nicht vergleichbar: Bedarfsdeckung: Planversion nicht gelesen · Einsatzbereitschaft: Planversion nicht gelesen" });
    expect(r(h(TafelAnsicht, { bild: b }))).toMatch(/data-v2t-umfang="nicht"/);
  });
  it("chantier non lu : dit, jamais 0", () => {
    const v = kopieVerdikte().map(({ baustelle, ...x }) => x);
    const b = tafelBild({ ...KOPIE(), verdikte: v }, { umfang54: true });
    expect(b.gleicherUmfang.vergleichbar).toBe(false);
    expect(b.gleicherUmfang.text).toMatch(/Ort nicht gelesen \(2 Schichten\)/);
    expect(b.gleicherUmfang.text).not.toMatch(/\b0 %/);
  });
  it("aucun Einsatz daté : dit", () => {
    expect(tafelBild({ verdikte: [], kopie: true, stand: KOPIE_STAND }, { umfang54: true }).gleicherUmfang)
      .toEqual({ vergleichbar: false, text: "nicht vergleichbar: keine datierten Einsätze gelesen" });
  });
});
