// ============================================================
//  Z1 J2 · 13.12.2026 — TABLEAU C, LIGNE 82 (concept 5.12) : la Vertretung s'exerce sur la semaine passée.
//  ① les questions viennent de la Kette MESURÉE (Engpass, Bedingung, bout de chaîne) ; la réponse juste = le chiffre ;
//  ② ce qui n'est pas mesuré n'est pas demandé ; rien de mesuré → null (« Keine Übung möglich ») ;
//  ③ vorwocheMessen lit la semaine close du Plan (même calcul que le curseur « Vorwoche » du Leitstand) ;
//  ④ la vraie carte : répondre, voir la réponse, le bilan, « Noch einmal üben » repart de zéro — rien n'est écrit ;
//  ⑤ le portail : clé AUS → rien ; AN → la carte.
//  Moteur de hooks du dépôt (miniHooks.js). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { miniReact, rendern, finden, text, zuruecksetzen } from "../../anforderungen/__tests__/miniHooks.js";

vi.mock("react", async (orig) => { const m = miniReact(await orig()); const ie = () => {}; return { ...m, useInsertionEffect: ie, default: { ...m.default, useInsertionEffect: ie } }; });   // la feuille zp s'insère par useInsertionEffect : sans DOM, rien à insérer
const R = await import("react");
const { _readFromFuerBank } = await import("../../../data/backendFlag.js");
const U = await import("../uebung/vorwocheUebung.js");
const { default: VorwocheUebung, VorwocheUebungTor } = await import("../uebung/VorwocheUebung.jsx");
const { zeitraumFenster } = await import("../leitstand/ausnahmen.js");

const G = (nr, label, verlust, gemessen = true) => ({ nr, label, verlust, gemessen });
const R_VOLL = {
  kette: { glieder: [G(1, "Beauftragt", 0), G(2, "Geplant", 4), G(3, "Bestätigt", 12), G(4, "Durchgeführt", 2), G(5, "Nachgewiesen", 0, false)],
    engpass: 3, basis: 80, ende: 30 },
  bed: [{ key: "unterkunft", label: "Unterkunft", stunden: 16 }, { key: "fahrt", label: "Fahrt", stunden: 8 }, { key: "material", label: "Material", stunden: null }],
};
beforeEach(() => { zuruecksetzen(); });
afterEach(() => { _readFromFuerBank(null); });

describe("Tableau C l. 82 · les questions", () => {
  it("① Engpass, Bedingung, bout de chaîne — la réponse juste est la mesure", () => {
    const u = U.vorwocheUebung(R_VOLL);
    expect(u.fragen.map((f) => f.id)).toEqual(["engpass", "bedingung", "ende"]);
    const [e, b, z] = u.fragen;
    expect(e.richtig).toBe("g3");
    expect(e.optionen.map((o) => o.text)).toEqual(["Geplant", "Bestätigt", "Durchgeführt"]);   // le non-mesuré n'est jamais proposé
    expect(e.erklaerung).toBe("Bestätigt: 12 Std. verloren — Geplant 4 Std., Durchgeführt 2 Std..");
    expect(b.richtig).toBe("unterkunft");
    expect(b.optionen.map((o) => o.key)).not.toContain("material");
    expect(z.richtig).toBe("wenig");
    expect(z.erklaerung).toBe("30 Std. von 80 Std. beauftragt (38 %).");
    expect(U.uebungAuswerten(u, { engpass: "g3", bedingung: "fahrt" })).toEqual({ beantwortet: 2, richtig: 1, von: 3 });
  });
  it("② rien de mesuré → null ; une seule Bedingung mesurée → pas de question Bedingung", () => {
    expect(U.vorwocheUebung(null)).toBe(null);
    expect(U.vorwocheUebung({ kette: { glieder: [G(1, "Beauftragt", 0, false)], engpass: null, basis: null, ende: null }, bed: [] })).toBe(null);
    const u = U.vorwocheUebung({ ...R_VOLL, bed: [{ key: "fahrt", label: "Fahrt", stunden: 8 }] });
    expect(u.fragen.map((f) => f.id)).toEqual(["engpass", "ende"]);
  });
  it("③ vorwocheMessen : la semaine close du Plan, ou null quand elle n'est pas au Plan", () => {
    const heute = "2026-12-16";
    const vor = zeitraumFenster("vorwoche", heute).montag;
    const leer = () => ({ uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "" });
    const b = { addr: "", rechnr: "", titles: Array(7).fill("Nordring"), days: Array(7).fill(null).map(leer), pers: [], mat: [] };
    const woche = { tag: "x", monday: `${vor}T00:00:00.000Z`, blocks: [b] };
    const m = U.vorwocheMessen({ weeks: [woche] }, [], heute);
    expect(m && Array.isArray(m.kette.glieder) && Array.isArray(m.bed)).toBe(true);
    expect(U.vorwocheMessen({ weeks: [] }, [], heute)).toBe(null);
    expect(U.vorwocheMessen(null, [], heute)).toBe(null);
  });
});

describe("Tableau C l. 82 · la carte", () => {
  it("④ répondre → la mesure ; bilan ; « Noch einmal üben » repart de zéro", async () => {
    const el = <VorwocheUebung r={R_VOLL} />;
    let baum = await rendern(el, R);
    expect(text(finden(baum, "data-anker", "zwilling.vorwoche-uebung")[0])).toContain("0 von 3 beantwortet");
    finden(baum, "data-wahl", "g2")[0].props.onClick();   // faux
    baum = await rendern(el, R);
    expect(text(finden(baum, "data-anker", "zwilling.vorwoche-uebung.engpass")[0])).toContain("✗ Gemessen war: Bestätigt: 12 Std. verloren");
    finden(baum, "data-wahl", "g3")[0].props.onClick();   // un second choix ne change pas la réponse donnée
    finden(baum, "data-wahl", "unterkunft")[0].props.onClick();
    finden(baum, "data-wahl", "wenig")[0].props.onClick();
    baum = await rendern(el, R);
    expect(text(finden(baum, "data-anker", "zwilling.vorwoche-uebung")[0])).toContain("2 von 3 richtig");
    finden(baum, "data-anker", "zwilling.vorwoche-uebung.neu")[0].props.onClick();
    baum = await rendern(el, R);
    expect(text(finden(baum, "data-anker", "zwilling.vorwoche-uebung")[0])).toContain("0 von 3 beantwortet");
  });
  it("⑤ le portail : clé AUS → rien ; AN sans Vorwoche au Plan → « Keine Übung möglich »", async () => {
    _readFromFuerBank({});
    expect(finden(await rendern(<VorwocheUebungTor daten={{ weeks: [] }} heute="2026-12-16" />, R), "data-anker", "zwilling.vorwoche-uebung")).toHaveLength(0);
    zuruecksetzen();
    _readFromFuerBank({ "zwilling:vorwoche_uebung_1213": "an" });
    const baum = await rendern(<VorwocheUebungTor daten={{ weeks: [] }} heute="2026-12-16" />, R);
    expect(text(finden(baum, "data-anker", "zwilling.vorwoche-uebung")[0])).toContain("Keine Übung möglich");
  });
});
