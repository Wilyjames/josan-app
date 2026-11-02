// ============================================================
//  07.10.2026 — LES ÉCRANS DE JOSAN PEIGNENT DÈS QU'ON LEUR DONNE LEUR OBJET.
//
//  L'audit de rendu hors ligne (src/__tests__/audit-schirm-rendu) les rend
//  SANS props : ils ne peignent rien, et c'est voulu (pas de bande sans
//  lecture de la file, pas de bouton sans porte, pas de Lage sans Lage).
//  L'audit les nomme donc parmi les vides par dessein — à une condition :
//  qu'un banc prouve qu'ils peignent quand l'hôte leur donne ce que la
//  coque leur donne (App.jsx : `beifahrerFuer`, `josanZahl`, `lageFuer`).
//  Ce banc est cette preuve, nourrie par les VRAIS producteurs.
//  Monde inventé (« … Muster »).
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beifahrerFuer, josanZahl, BEIFAHRER_GRUND } from "../../../lib/smart/beifahrer.js";
import { lageFuer } from "../../../lib/smart/lage.js";
import { ansichtenVon } from "../../../lib/roles.js";
import JosanBand from "../components/JosanBand.jsx";
import JosanKnopf from "../components/JosanKnopf.jsx";
import Lage from "../components/Lage.jsx";

const JETZT = "2026-10-07T08:00:00.000Z";
const WELT = {
  jetzt: JETZT,
  schichtUnbestaetigt: [
    { sid: "s1", baustelle: "Kandel", tag: "2026-10-08", name: "Adel Muster", beginn: "22:00" },
  ],
  einweisungFehlt: [{ sid: "s3", baustelle: "Hanau", tag: "2026-10-08", name: "Malik Probe" }],
};
const PROFIL = "einsatzleiter";
const male = (C, p) => renderToStaticMarkup(createElement(C, p));

describe("Josan · les écrans peignent avec leur objet, et se taisent sans", () => {
  it("TÉMOIN : sans objet, aucun des trois ne peint", () => {
    expect(male(JosanBand, {})).toBe("");
    expect(male(JosanKnopf, {})).toBe("");
    expect(male(Lage, {})).toBe("");
  });

  it("la bande peint la phrase de l'écran où la tâche se fait", () => {
    const erlaubt = ansichtenVon(PROFIL);
    // L'écran d'une tâche réelle de ce monde, lu chez le producteur.
    const alle = beifahrerFuer(PROFIL, "__keine__", WELT, { jetzt: JETZT, erlaubt });
    expect(alle.gelesen).toBe(true);
    const views = ["unbest", "plan", "cockpit", "wochenplan"];
    const mit = views.map((v) => beifahrerFuer(PROFIL, v, WELT, { jetzt: JETZT, erlaubt }))
      .find((b) => b.saetze.length > 0 && b.grund !== BEIFAHRER_GRUND.KOMPASS_HIER);
    expect(mit, "un des écrans du monde porte une phrase").toBeTruthy();
    const h = male(JosanBand, { beifahrer: mit, onGehZu: () => {} });
    expect(h).toContain('data-anker="josan-band"');
  });

  it("la bande dit « nicht gelesen » quand la file n'a pas été lue", () => {
    const h = male(JosanBand, { beifahrer: beifahrerFuer(PROFIL, "plan", null, { jetzt: JETZT }) });
    expect(h).toContain('data-anker="josan-nicht-gelesen"');
  });

  it("le bouton peint dès qu'il a sa porte, avec ou sans compte", () => {
    expect(male(JosanKnopf, { onOeffnen: () => {}, zahl: josanZahl(PROFIL, WELT, { jetzt: JETZT }) })).not.toBe("");
    expect(male(JosanKnopf, { onOeffnen: () => {}, zahl: null })).not.toBe("");
  });

  it("la Lage peint la Lage que `lageFuer` rend", () => {
    const lage = lageFuer(PROFIL, WELT, { jetzt: JETZT, erlaubt: ansichtenVon(PROFIL) });
    const h = male(Lage, { lage, drole: PROFIL, name: "Adel Muster", jetzt: JETZT, onGehZu: () => {} });
    expect(h.length).toBeGreaterThan(200);
  });
});
