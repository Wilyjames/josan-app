// ============================================================
//  M1.ba-02 (audit métier, 11.11.2026) · F-BA02-02 — LA SCHICHT REFUSÉE
//  N'APPARAISSAIT PAS DANS LE PLANUNGSASSISTENT : AUCUN REMPLAÇANT PROPOSÉ.
//
//  Joué en local, deux profils sur la même base (390 px) : la Dispo envoie
//  KW 47 ; le Mitarbeiter refuse sa Schicht du mardi, Grund « Privater
//  Termin. » ; la Dispo le lit dans Team et dans Bestätigungen (« ✕ Abgelehnt:
//  1 ») — mais le Planungsassistent dit « Für diese Woche ist nichts offen. »
//  et rien, nulle part, ne propose un remplaçant (Wortlaut 09.08 :
//  « Einsatzleitung choisit un remplaçant »). Geste « remplacer un absent » :
//  PARTIEL.
//
//  Attendu : avec le statut de confirmation (`statusVon`), « Zu tun » compte
//  la Schicht refusée, la nomme avec son Grund, et lui offre le geste du
//  remplacement (« Ersatz vorschlagen » du lot E, qui écrit en « abgerechnet
//  als », Wortlaut 378). Sans `statusVon`, l'écran reste celui d'avant.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import PlanungsPanel from "../components/PlanungsPanel.jsx";
import { abgelehnteDerWoche } from "../sollZuTun.js";

const leer = () => ({});
const tag = { uhrzeit: "20:00-04:30", kunde: "InfraGo", anr: "A-2270", ap: "Fr. Lang", tp: "Einfahrt West" };
const kasten = () => ({
  titles: ["", "Karlsruhe Gbf", "", "", "", "", ""], addr: "Karlsruhe",
  days: [{}, tag, {}, {}, {}, {}, {}],
  pers: [{ perDay: [leer(), { funktion: "100 SI", gemeldet: "Dorian Fiktiv" }, leer(), leer(), leer(), leer(), leer()] }],
});
const woche = { tag: "16.11-22.11.26", monday: "2026-11-16", blocks: [kasten()] };
const statusVon = (e) => (e.id === "16.11-22.11.26_0_1_0" ? { st: "abgelehnt", grund: "Privater Termin." } : { st: "offen" });
const zahl = (html) => { const m = /data-anker="planung\.reiter-zutun"[^>]*>[^<]*<span class="pa2-zahl">(\d+)<\/span>/.exec(html); return m ? Number(m[1]) : null; };

describe("F-BA02-02 · Zu tun nennt die abgelehnte Schicht und bietet den Ersatz an", () => {
  it("die Regel: die abgelehnte Schicht wird ein Punkt zum Ersetzen", () => {
    const l = abgelehnteDerWoche(woche, statusVon);
    expect(l).toHaveLength(1);
    expect(l[0]).toMatchObject({ art: "tuer", abgelehnt: true, bi: 0, pi: 0, d: 1, name: "Dorian Fiktiv", funktion: "100 SI", baustelle: "Karlsruhe Gbf" });
    expect(l[0].grund).toContain("Privater Termin.");
  });

  it("das Panel sagt nicht mehr « nichts offen » und zählt die Schicht", () => {
    const html = renderToStaticMarkup(h(PlanungsPanel, { week: woche, stammdaten: { mitarbeiter: [] }, statusVon, ctxFuer: () => ({}), onUebernehmen: () => {} }));
    expect(html).not.toContain("Für diese Woche ist nichts offen.");
    expect(zahl(html)).toBe(1);
  });

  it("Zeuge: ohne statusVon bleibt das Panel wie vorher", () => {
    const html = renderToStaticMarkup(h(PlanungsPanel, { week: woche, stammdaten: { mitarbeiter: [] } }));
    expect(html).toContain("Für diese Woche ist nichts offen.");
    expect(zahl(html)).toBe(0);
  });

  it("Zeuge: bestätigt oder offen → kein Punkt", () => {
    expect(abgelehnteDerWoche(woche, () => ({ st: "bestaetigt" }))).toEqual([]);
    expect(abgelehnteDerWoche(woche, null)).toEqual([]);
  });
});
