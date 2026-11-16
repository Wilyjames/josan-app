// ============================================================
//  TRAIN 41 · MT-03 — AUDIT 1111 · MATERIAL, banc des écrans du wagon
//  ba-05-material. Fautes E1 et E2 du rapport docs/AUDIT-1111/material.md.
//  Le dépôt n'a pas de DOM de test (pas de jsdom) : la partie écran se
//  prouve par la source, la partie calcul par la vraie fonction.
//
//  UN CAS A ÉTÉ RÉÉCRIT, ET IL FAUT LE SAVOIR (signalé à M5) :
//  le wagon voulait que les DEUX feuilles envoient elles-mêmes le nouveau
//  TOTAL du plan. C'est juste pour MaterialAktionSheet, dont les deux
//  porteurs sont dans App.jsx et posent `m.menge = menge` tel quel.
//  Ce n'est PAS juste pour MaMaterialSheet : depuis l'audit ba-16 du
//  12.11 — plus récent que le wagon — son porteur est dans le même
//  fichier et convertit lui-même par `planMengeNachEntnahme`, et le banc
//  `src/__tests__/audit-ba16/e1-ma-planmenge.rouge.test.js` le FIXE
//  (`m.menge=planMengeNachEntnahme(m.menge,v.menge,menge)`). Reprendre le
//  wagon mot pour mot aurait rendu ce banc rouge. La règle de la maison
//  est de garder le juge du gel : la feuille du MA reçoit donc seulement
//  ce qui lui manquait, la garde de Baustelle, et son cas mesure ici ce
//  qu'elle doit faire. Aucune mesure n'est perdue : E1 reste prouvé des
//  deux côtés, chacun dans sa forme.
//  Données inventées. Ce banc ne corrige rien.
//  Origine : banc ROUGE sur la prod 32i.
// ============================================================
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { geplanteAusgabe, planMengeNachAusgabe } from "../logic.js";
import { planMengeNachEntnahme } from "../components/MaterialMaBereich.jsx";

const SHEET = readFileSync(new URL("../components/MaterialAktionSheet.jsx", import.meta.url), "utf8");
const MA = readFileSync(new URL("../components/MaterialMaBereich.jsx", import.meta.url), "utf8");
const VERF = readFileSync(new URL("../components/MaterialVerfolgung.jsx", import.meta.url), "utf8");

const ligneDuRappel = (src) => src.split("\n").find((l) => /onPlanMengeAendern\s*\(\s*vorgabe/.test(l)
  || /onPlanMengeAendern&&mengeFuerPlan!==Number\(vorgabe\.menge\)\)onPlanMengeAendern\(vorgabe/.test(l));
const avant = (src, zeile) => { const i = src.indexOf(zeile); return src.slice(Math.max(0, i - 400), i + zeile.length); };

describe("AUDIT-MAT E1 · une Ausgabe ne réécrit pas le total du plan avec la quantité sortie", () => {
  const A = { id: "aud-bake", name: "Aud-Bake", einheit: "Stück", bestand: 30 };
  const weeks = [{ monday: "2026-11-16", blocks: [{ titles: ["AUD-A"], days: [{ uhrzeit: "07:00" }, null, null, null, null, null, null],
    mat: [{ artikelId: A.id, name: A.name, menge: 10 }] }] }];
  const bew = [{ id: "x1", artikelId: A.id, typ: "ausgabe", menge: 8, baustelle: "AUD-A", empfaenger: "MA probe",
    ts: "2026-11-10T08:00:00.000Z" }];

  it("la vorgabe porte le RESTE (2), pas le total du plan (10)", () => {
    const v = geplanteAusgabe(A, weeks, bew, new Date("2026-11-12T08:00:00.000Z"));
    expect(v && v.menge).toBe(2);
    expect(v && v.planMenge).toBe(10);
  });

  it("MaterialAktionSheet : le rappel vérifie la Baustelle et envoie le nouveau TOTAL, pas la quantité sortie", () => {
    const zeile = ligneDuRappel(SHEET);
    expect(zeile, "la ligne du rappel existe").toBeTruthy();
    expect(avant(SHEET, zeile), "la condition ne regarde pas vorgabe.baustelle").toMatch(/vorgabe\.baustelle/);
    expect(zeile, "la quantité sortie devient le total du plan").not.toMatch(/einheitNr\s*\?\s*1\s*:\s*Number\(menge\)\s*\)/);
    expect(avant(SHEET, zeile)).toContain("planMengeNachAusgabe(vorgabe");
  });

  it("le calcul du nouveau total : plan 10, reste 2, il en sort 5 → 13 ; il en sort 2 ou moins → rien à réécrire", () => {
    expect(planMengeNachAusgabe({ menge: 2, planMenge: 10 }, 5)).toBe(13);
    expect(planMengeNachAusgabe({ menge: 2, planMenge: 10 }, 2)).toBe(null);
    expect(planMengeNachAusgabe({ menge: 2 }, 5)).toBe(null);
  });

  it("MaMaterialSheet : le rappel vérifie la Baustelle, et son porteur convertit en TOTAL (juge du gel)", () => {
    const zeile = ligneDuRappel(MA);
    expect(zeile, "la ligne du rappel existe").toBeTruthy();
    expect(avant(MA, zeile), "la condition ne regarde pas vorgabe.baustelle").toMatch(/vorgabe\.baustelle/);
    // Le porteur est dans ce même fichier : c'est LUI qui pose le total.
    const porteur = MA.split("\n").find((l) => l.includes("onPlanMengeAendern={"));
    expect(porteur).toContain("m.menge=planMengeNachEntnahme(m.menge,v.menge,menge)");
    expect(porteur).not.toContain("m.menge=menge;");
    expect(planMengeNachEntnahme(10, 2, 5)).toBe(13);
  });
});

describe("AUDIT-MAT E2 · la veille des 14 jours n'écrit pas pour un rôle sans droit d'écriture", () => {
  it("l'effet qui appelle fehlschlagVerbuchen est gardé par darfIchSchreiben", () => {
    const start = VERF.indexOf("fehlgeschlageneKandidaten(bewegungen");
    const effekt = VERF.slice(VERF.lastIndexOf("useEffect(", start), VERF.indexOf("}, [bewegungen]", start));
    expect(effekt).toContain("mat.fehlschlagVerbuchen(");
    expect(effekt, "aucune garde de droit : un Teamleiter écrit le Fehlschlag").toMatch(/darfIchSchreiben|darfSchreiben/);
  });
});
