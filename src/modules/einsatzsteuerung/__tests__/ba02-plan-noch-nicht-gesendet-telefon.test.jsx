// ============================================================
//  M1.ba-02 (audit métier, 12.11.2026) · F-BA02-03 — AU TÉLÉPHONE, LE PLAN
//  NON ENVOYÉ NE SE VOIT PAS. Faute trouvée par ba-04, routée par M1.
//
//  Joué en local à 390 px (einsatzleiter, chefin, master, sur 32q) : il y a
//  4 eingeplante sans plan, mais le Wochenplan n'en dit rien en haut.
//  « Plan an alle senden (4) » vit dans un dépliant FERMÉ « PLAN SENDEN 4 › »,
//  après toute la grille (y≈1877, deux écrans et demi plus bas).
//  Or sans cet envoi, le Mitarbeiter (et le Sakra) ne voit pas sa Schicht
//  (règle planKopie). Une Dispo au téléphone peut donc croire avoir planifié
//  alors que personne ne voit rien.
//
//  Attendu :
//  (1) au téléphone, s'il reste quelqu'un à servir, le dépliant s'ouvre de
//      lui-même (comme le Zwilling allumé) ;
//  (2) un signal en haut, `PlanNichtGesendetHinweis`, dit en toutes lettres
//      « Plan noch nicht gesendet » avec le nombre, et mène au bouton ;
//  (3) il se tait quand tout le monde a reçu le plan, et pour qui ne peut pas
//      envoyer (même garde que la ligne).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as Mod from "../components/PlanSendenKnopf.jsx";
import { nichtGesendetSetzen, NICHT_GESENDET_HINWEIS } from "../nichtGesendetSchalter.js";

const PlanSendenZeile = Mod.default;
const data = { stammdaten: { mitarbeiter: [{ id: "m1", name: "Max Beispiel" }] }, weeks: [] };
const week = {
  tag: "26.10-01.11.26", monday: "2026-10-25T23:00:00.000Z",
  blocks: [{ addr: "", titles: Array(7).fill("Nordstrecke"), days: [{ uhrzeit: "07:00-15:00" }],
    pers: [{ perDay: [{ gemeldet: "Max Beispiel", maId: "m1", funktion: "SAKRA" }] }] }],
};
const props = (x = {}) => ({ data, week, wi: 0, hinweise: {}, drole: "einsatzleiter",
  toast: () => {}, setMsgs: () => {}, setWaState: () => {}, waState: {}, ...x });

//  T44 (16.11.2026) · P3 P38 — les deux gestes sont LIVRÉS ÉTEINTS derrière
//  `plan:nicht_gesendet_hinweis`. Les trois attendus ci-dessous valent clé
//  ALLUMÉE : ils ne perdent pas une assertion, ils disent sous quelle clé.
//  Les deux témoins du bas disent l'autre moitié : AUS = l'écran d'aujourd'hui.
describe("F-BA02-03 · au téléphone, « Plan noch nicht gesendet » se voit et mène au bouton", () => {
  beforeEach(() => nichtGesendetSetzen(true));
  afterEach(() => nichtGesendetSetzen(null));
  it("(1) au téléphone, avec quelqu'un à servir, le dépliant « Plan senden » est ouvert", () => {
    const html = renderToStaticMarkup(h(PlanSendenZeile, props({ telefon: true })));
    expect(html).toMatch(/<details[^>]*data-falte="plan-senden"[^>]*open/);
    expect(html).toContain("Plan an alle senden");
  });

  it("(2) le signal du haut existe, dit « Plan noch nicht gesendet » et le nombre", () => {
    expect(typeof Mod.PlanNichtGesendetHinweis).toBe("function");
    const html = renderToStaticMarkup(h(Mod.PlanNichtGesendetHinweis, props({ telefon: true })));
    expect(html).toContain("Plan noch nicht gesendet");
    expect(html).toContain("(1)");
    expect(html).toContain('data-anker="plan.nicht-gesendet"');
  });

  it("(3) Zeuge : tout le monde a reçu → le signal se tait ; teamleiter → rien", () => {
    expect(typeof Mod.PlanNichtGesendetHinweis).toBe("function");
    expect(renderToStaticMarkup(h(Mod.PlanNichtGesendetHinweis, props({ drole: "teamleiter" })))).toBe("");
    expect(renderToStaticMarkup(h(Mod.PlanNichtGesendetHinweis, props({ week: null })))).toBe("");
  });

  it("ÉTEINT (T44) : clé absente → le dépliant du téléphone reste FERMÉ, comme aujourd'hui", () => {
    nichtGesendetSetzen(false);
    const html = renderToStaticMarkup(h(PlanSendenZeile, props({ telefon: true })));
    expect(html).toMatch(/<details[^>]*data-falte="plan-senden"/);
    expect(html).not.toMatch(/<details[^>]*open/);
    expect(html).toContain("Plan an alle senden");   // la ligne elle-même ne bouge pas
  });

  it("ÉTEINT (T44) : clé absente → aucun signal en haut, même quand 1 personne attend", () => {
    nichtGesendetSetzen(false);
    expect(renderToStaticMarkup(h(Mod.PlanNichtGesendetHinweis, props({ telefon: true })))).toBe("");
  });

  it("la clé est nommée dans le domaine du plan", () => {
    expect(NICHT_GESENDET_HINWEIS).toBe("plan:nicht_gesendet_hinweis");
  });

  it("Zeuge : au bureau, la ligne reste celle d'avant (pas de <details>)", () => {
    const html = renderToStaticMarkup(h(PlanSendenZeile, props()));
    expect(html).not.toContain("<details");
    expect(html).toContain("Plan an alle senden");
  });
});
