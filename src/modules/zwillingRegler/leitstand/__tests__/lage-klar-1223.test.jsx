// LAGE KLAR (23.12.2026) — le Chef : « tt ces erreurs ne doivent plus être ». Un maillon sans heure jugée dit sa valeur et sa raison ;
// une Baustelle sans bilan dit ce qu'on sait ; une période vide = une phrase ; « bis jetzt » et la semaine entière se disent ensemble.
import { describe, it, expect } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { wocheLeer, projektStand } from "../lagePlan1223.js";
import { gliedWarum, gliedKlar, projektStandSatz, ganzeWoche, ganzeWocheSatz, BILANZ_GRUND } from "../lageKlar1223.js";
import { ketteVoll } from "../kette.js";
import { BilanzSchluss } from "../../q1Konzept/BilanzSchluss.jsx";
import { bilanzSchluss } from "../../q1Konzept/q1Konzept.js";
import { KetteKopf } from "../../leitstandPremium/KetteKopf.jsx";

const fmt = (x) => `${String(x).replace(".", ",")} Std.`;
const woche = () => ({ tag: "KW52", monday: "2026-12-21", blocks: [{ baustelle: "Musterbahnhof", name: "", rows: [], days: Array.from({ length: 7 }, () => ({})) }] });

describe("un maillon sans heure jugée", () => {
  const w = { vorschau: false, geladen: { 5: true, 6: true }, stunden: { 4: 0, 5: 217.5, 6: 217.5 } };
  it("des heures attendent : 0 Std., combien, quoi, qui", () => {
    const k = gliedKlar({ nr: 5, gemessen: false, warum: gliedWarum(5, w) }, fmt);
    expect(k.wert).toBe("0 Std.");
    expect(k.kurz).toBe("217,5 Std. warten auf den Nachweis");
    expect(k.satz).toMatch(/^217,5 Std\. aus beendeten Schichten warten auf den Nachweis\. .*LN-Management/);
    expect(gliedKlar({ nr: 6, gemessen: false, warum: gliedWarum(6, w) }, fmt).satz).toMatch(/Lohnbüro/);
  });
  it("une lecture tombée n'est jamais « 0 Std. »", () => {
    const k = gliedKlar({ nr: 5, gemessen: false, warum: gliedWarum(5, { ...w, geladen: { 5: false, 6: true } }) }, fmt);
    expect(k.wert).toBe("nicht geladen"); expect(k.satz).toMatch(/Leistungsnachweise wurden nicht geladen.*neu laden/);
  });
  it("Bilanz sans heures au LV, semaine à venir, rien de fini", () => {
    expect(gliedKlar({ nr: 7, gemessen: false, warum: gliedWarum(7, w) }, fmt).wert).toBe("ohne LV-Stunden");
    expect(gliedKlar({ nr: 5, gemessen: false, warum: gliedWarum(5, { ...w, vorschau: true }) }, fmt).wert).toBe("kommt noch");
    expect(gliedKlar({ nr: 5, gemessen: false, warum: gliedWarum(5, { ...w, stunden: { 4: 0, 5: 0, 6: 0 } }) }, fmt).satz).toMatch(/Noch keine bestätigte Schicht/);
  });
  it("un maillon mesuré, ou sans raison connue : rien n'est ajouté", () => {
    expect(gliedKlar({ nr: 5, gemessen: true }, fmt)).toBe(null); expect(gliedKlar({ nr: 5, gemessen: false }, fmt)).toBe(null); expect(gliedWarum(5, null)).toBe(null);
  });
});

describe("l'écran de la Kette", () => {
  const G = (nr, label, x) => ({ nr, key: `g${nr}`, label, gemessen: false, wirksam: null, verlust: 0, ...x });
  const w = { vorschau: false, geladen: { 5: true, 6: true }, stunden: { 4: 0, 5: 8, 6: 8 } };
  const kette = { glieder: [G(1, "Beauftragt", { gemessen: true, wirksam: 8 }), G(2, "Geplant", { gemessen: true, wirksam: 8 }), G(3, "Bestätigt", { gemessen: true, wirksam: 8 }), G(4, "Durchgeführt", { gemessen: true, wirksam: 8 }),
    ...[[5, "Nachgewiesen"], [6, "Freigegeben"], [7, "Bilanz"]].map(([n, l]) => G(n, l, { warum: gliedWarum(n, w) }))], engpass: null, luecke: 0 };
  it("plus un seul « nicht gemessen » ; un accès, jamais vers la paie", () => {
    const html = r(h(KetteKopf, { kette, onGehZu: () => {} }));
    expect(html).not.toMatch(/nicht gemessen/); expect(html).toMatch(/warten auf den Nachweis/);
    expect(html.match(/data-geste="lage-glied"/g)).toHaveLength(2);
    expect(/data-glied="g6" data-grund[^]*?<\/li>/.exec(html)[0]).not.toMatch(/<button/);
  });
  it("rien de fini : une phrase au lieu de sept cases", () => {
    const leer = { glieder: kette.glieder.map((g) => ({ ...g, gemessen: false, wirksam: null })), engpass: null, luecke: null };
    const html = r(h(KetteKopf, { kette: leer, leer: wocheLeer([]), onGehZu: () => {} }));
    expect(html).toMatch(/noch niemand eingeplant/); expect(html).not.toMatch(/nicht gemessen|zp-glied-gross/); expect(html).toMatch(/Wochenplan öffnen/);
  });
});

describe("les Baustellen sans bilan", () => {
  const fn = (h0, beginn = "2026-11-02") => ({ projektSoll: () => ({ stunden: 1200 }), bilanzStunden: () => h0, zeitraum: () => ({ beginn, ende: "2027-02-26" }), stand: () => ({ woche: { schichten: 20, personen: 6 }, heute: { schichten: 4, personen: 4, von: "06:00", bis: "16:00", morgen: false } }) });
  const eine = (f) => bilanzSchluss([{ id: "p1", name: "Projekt A" }], "2026-12-23", f)[0];
  it("trois causes différentes, jamais la même phrase pour toutes", () => {
    expect(eine(fn(null)).grund).toBe("lv_ohne_stunden");
    expect(eine(fn(0, "2027-01-11")).grund).toBe("beginnt");
    expect(Object.keys(BILANZ_GRUND)).toEqual(["erster_ln", "lv_ohne_stunden", "beginnt"]);
  });
  it("la carte dit personnes, heures, Schichten, et la cause une seule fois", () => {
    const b = eine(fn(null)), html = r(h(BilanzSchluss, { bilanz: [b, { ...b, projekt: "p2", name: "Projekt B" }], onGehZu: () => {} }));
    expect(html.replace(/<[^>]*>/g, " ")).not.toMatch(/nicht gemessen/i); expect(html.match(/Der Projektmanager trägt sie/g)).toHaveLength(1);
    expect(html.match(/Heute 4 Personen, 06:00 bis 16:00\. Diese Woche 20 Schichten für 6 Personen\./g)).toHaveLength(2);
    expect(html.match(/data-geste="bilanz-grund"/g)).toHaveLength(1);
  });
  it("personne aujourd'hui, personne cette semaine, plan non lu", () => {
    expect(projektStandSatz({ woche: { schichten: 1, personen: 1 }, heute: { schichten: 0, personen: 0 } })).toBe("Heute ist hier niemand eingeplant. Diese Woche 1 Schicht für 1 Person.");
    expect(projektStandSatz({ woche: { schichten: 0, personen: 0 }, heute: { schichten: 0 } })).toBe("Diese Woche ist hier niemand eingeplant.");
    expect(projektStand({ id: "p" }, [], null, "2026-12-23")).toBe(null); expect(projektStandSatz(null)).toBe("");
  });
});

describe("bis jetzt et la semaine entière", () => {
  const k = (a, b) => ({ glieder: [{ gemessen: true, wirksam: a }, { gemessen: true, wirksam: a }, { gemessen: true, wirksam: b }] });
  it("les deux nombres dans une phrase ; semaine finie : rien", () => {
    expect(ganzeWocheSatz(ganzeWoche(k(1155.6, 749.5), k(415, 293)), fmt)).toBe("Bis jetzt zählen nur beendete Schichten: 415 Std. beauftragt, 293 Std. bestätigt. Ganze Woche: 1155,6 Std. beauftragt, 749,5 Std. bestätigt.");
    expect(ganzeWoche(k(415, 293), k(415, 293))).toBe(null);
  });
  it("ketteVoll d'une semaine vide ne lève pas", () => { expect(ketteVoll([woche()], {}).kette.glieder).toHaveLength(7); });
});
