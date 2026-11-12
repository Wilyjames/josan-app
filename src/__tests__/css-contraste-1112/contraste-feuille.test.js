// ============================================================
//  W9-CONTRASTE (12.11.2026) — banc STATIQUE des familles corrigées dans la
//  FEUILLE (src/styles.js, remplacements sur place ; PATCH pour le porteur du
//  jeton styles.js). Aucun navigateur, aucun réseau. Seuil 4,5:1, en CLAIR et
//  en SOMBRE ; chaque couple vient de la règle même, résolue dans le thème.
//  2 .kf-item-d · 4 .pk-leer · 7 .lnp · 8 .lnwb · 9 .lnp-aufgabe · 10 .ca-wa
//  Avant : couleurs figées de la palette claire (`C.slate2`, `C.paper`, blanc
//  sur `C.green`) sans variante sombre, ou une variante sombre trop faible.
// ============================================================
import { describe, it, expect } from "vitest";
import { css } from "../../styles.js";
import { jetons, wert, paar } from "./_kontrast.js";

const SEUIL = 4.5;
const T = jetons(css);
const THEMEN = [["clair", T.hell], ["sombre", T.dunkel]];
/** Fond attendu de .lnp/.lnwb : papier du thème en clair, carte du hotfix sombre (dunkel.js) en sombre. */
const FOND_LNP = { clair: "var(--grund)", sombre: "var(--flaeche)" };
/** La propriété d'un sélecteur dans un thème : la règle sombre gagne en sombre. */
const im = (sel, prop, n) => (n === "sombre" && wert(css, `[data-theme=dark] ${sel}`, prop)) || wert(css, sel, prop);
const pruefe = (n, vorne, hinten, th) => {
  const r = paar(vorne, hinten, th);
  expect([n, vorne, hinten, r != null && r >= SEUIL, r]).toEqual([n, vorne, hinten, true, r]);
};

describe("W9 · familles de la feuille, en clair et en sombre", () => {
  it("2 · la date d'un élément kf (.kf-item-d) sur la carte", () => {
    for (const [n, th] of THEMEN) pruefe(n, im(".kf-item-d", "color", n), "var(--flaeche)", th);
  });
  it("4 · le tiret « vide » de présence (.pk-leer) sur la carte", () => {
    for (const [n, th] of THEMEN) pruefe(n, im(".pk-leer", "color", n), "var(--flaeche)", th);
  });
  it("7 · le Postfach LN (.lnp) peint le fond du thème, et l'encre du thème s'y lit", () => {
    for (const [n, th] of THEMEN) {
      const fond = im(".lnp", "background", n);
      // Verdict M2 (a), 12.11 : en sombre, le fond est celui du hotfix sombre de M2 (src/styles/dunkel.js, var(--flaeche)).
      expect([n, fond]).toEqual([n, FOND_LNP[n]]);
      pruefe(n, "var(--tinte)", fond, th);
    }
  });
  it("8 · la préparation LNW (.lnwb) peint le même fond que .lnp", () => {
    for (const [n] of THEMEN) expect([n, im(".lnwb", "background", n)]).toEqual([n, FOND_LNP[n]]);
    expect(wert(css, ".lnwb", "border")).toMatch(/var\(--linie\)/);
  });
  it("9 · la ligne de tâche du Postfach LN (.lnp-aufgabe), sur le fond ET sur la carte du thème", () => {
    // Mesuré au navigateur : en sombre la ligne est posée sur la CARTE (#1B222D), pas sur le papier.
    for (const [n, th] of THEMEN) for (const fond of ["var(--grund)", "var(--flaeche)"]) pruefe(n, im(".lnp-aufgabe", "color", n), fond, th);
  });
  it("10 · la pastille WhatsApp (.ca-wa) suit le thème, comme ses voisines, et son encre se lit sur son aplat", () => {
    // Ses voisines .ca-tel et .ca-mail ont une variante sombre ; .ca-wa n'en avait pas
    // (mesuré 2,50:1 en sombre au navigateur). Elle suit le thème : jetons, ou variante sombre.
    const suit = (prop) => /^var\(--/.test(wert(css, ".ca-wa", prop) || "") || !!wert(css, "[data-theme=dark] .ca-wa", prop);
    expect(["color", suit("color"), "background", suit("background")]).toEqual(["color", true, "background", true]);
    for (const [n, th] of THEMEN) pruefe(n, im(".ca-wa", "color", n), im(".ca-wa", "background", n), th);
  });
  it("11 · le « ⓘ » du champ de décision (.ef-info), sur la carte et le fond du thème", () => {
    // Tri 403/405 de reste-non-fait (405, /entscheidungen, 1280) : 3,05:1 en sombre.
    for (const [n, th] of THEMEN) for (const fond of ["var(--grund)", "var(--flaeche)"]) pruefe(n, im(".ef-info", "color", n), fond, th);
  });
  it("13 · la pastille de nombre de l'onglet LN actif (refonte/ln.js, ≤ 640 px) : encre sur l'or", () => {
    // Mesuré au navigateur (chef-preuves, 11:02Z) : 1,53:1 en sombre à 360 et 412 px — l'encre
    // var(--rf-nacht) n'est pas définie dans la portée LN, et retombe sur l'encre claire du thème.
    const SEL = '.shell .ln-mgmt.rf-ln .ln-bereiche>.ln-bereich.an .ln-bereich-zahl';
    const encre = wert(css, SEL, "color", { mitMedia: true });
    const aplat = wert(css, SEL, "background", { mitMedia: true });
    expect([encre != null, aplat]).toEqual([true, "var(--akzent)"]);
    for (const [n, th] of THEMEN) pruefe(n, encre, aplat, th);
  });
  it("14 · l'étiquette de carte LN (.ln-card-tag) sur la carte et le fond du thème", () => {
    // Mesuré au navigateur : #5F6672 sur #151B24, 2,99:1 en sombre (23 nœuds, 4 largeurs).
    for (const [n, th] of THEMEN) for (const fond of ["var(--grund)", "var(--flaeche)"]) pruefe(n, im(".ln-card-tag", "color", n), fond, th);
  });
});
