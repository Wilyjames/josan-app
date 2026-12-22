// ============================================================
//  C2-KONZEPT-RECHTE P3 (22.12.2026) — planspiel:wenn_neues_projekt_1222 (§16.7). DONNÉES INVENTÉES, rien n'est lu ni écrit au serveur.
//   ① AUS : la variante d'avant à l'octet ; ② AN : le geste ouvre « Neues Projekt », prérempli, sans un nom ; ③ refus dits, aucune
//   Vorlage oubliée ; ④ le chemin de la Zwilling-Steuerung reste celui d'hier.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { isValidElement, Children } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as SK from "../../../../../../lib/schalterKarte.js";
import { q6An } from "../../../../../zwillingRegler/q6/schalter.js";
import { projektVorlageAusProbe, projektVorlageNehmen, projektVorlageSetzen } from "../../../../../zwillingRegler/q6/weitere.js";
import { vorlageText } from "../../../../../zwillingRegler/q6/projektVorlage.js";
import { NEUES_PROJEKT_SCHALTER as KEY, neuesProjektAn, neuesProjektOeffnen, probeAusModell, darfProjektAnlegen, KEIN_RECHT, NICHT_OFFEN } from "../neuesProjekt1222.js";
import NeuesProjektKnopf from "../NeuesProjektKnopf.jsx";
import { akteurLeserSetzen } from "../../../../../../lib/akteurKarte.js";
import "../../../../../../lib/rechte.js";   // dépose hatRecht (appTor), comme dans l'app
import { _readFromFuerBank } from "../../../../../../data/backendFlag.js";

const MODELL = { wahl: [{ id: "e1", wer: "Erika Muster", gewaehlt: true }, { id: "e2", wer: "Otto Beispiel", gewaehlt: true }, { id: "e3", wer: "X", gewaehlt: false }], fest: "2026-12-30", tageNoetig: 3, stundenJeTag: 8 };
const PROBE = probeAusModell(MODELL);
let sp;
beforeEach(() => { const m = new Map(); sp = m; vi.stubGlobal("sessionStorage", { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }); _readFromFuerBank({ "zwilling:q6_konzept_1213": "an" }); SK.schalterLeserSetzen(() => ({ "zwilling:q6_konzept_1213": "an", [KEY]: "an" })); });
afterEach(() => { SK.schalterLeserSetzen(null); _readFromFuerBank(null); vi.unstubAllGlobals(); });

describe("① AUS", () => {
  it("aucun bouton ; seul « an » ; le geste ne fait rien", () => {
    expect(renderToStaticMarkup(<NeuesProjektKnopf modell={MODELL} an={() => false} />)).toBe("");
    expect(neuesProjektAn(() => "an")).toBe(false); expect(neuesProjektAn(() => { throw new Error("x"); })).toBe(false); expect(neuesProjektAn((k) => k === KEY)).toBe(true);
    const oeffnen = vi.fn(); expect(neuesProjektOeffnen(PROBE, { an: () => false, darf: () => true, oeffnen }).ok).toBe(false); expect(oeffnen).not.toHaveBeenCalled(); expect(sp.size).toBe(0);
  });
});

describe("② AN : de la probe au formulaire", () => {
  it("la vraie période (fin d'année comprise), le besoin, aucun nom ; lue une seule fois", () => {
    expect(q6An()).toBe(true);
    const oeffnen = vi.fn(() => true);
    expect(neuesProjektOeffnen(PROBE, { darf: () => true, oeffnen })).toEqual({ ok: true, grund: null }); expect(oeffnen).toHaveBeenCalledWith("projekte");
    expect([...sp.values()].join()).not.toMatch(/Erika|Otto|e1/);
    const v = projektVorlageNehmen();
    expect(v).toEqual({ von: "2026-12-30", bis: "2027-01-01", personen: 2, tage: 3, stundenJeTag: 8, schichten: 6, funktion: "" });
    expect(vorlageText(v)).toContain("30.12.2026–01.01.2027"); expect(projektVorlageNehmen()).toBe(null);
  });
  it("date négociable : aucune date inventée", () => {
    neuesProjektOeffnen(probeAusModell({ ...MODELL, fest: null }), { darf: () => true, oeffnen: () => true });
    expect(projektVorlageNehmen()).toMatchObject({ von: "", bis: "", schichten: 6 });
    expect(renderToStaticMarkup(<NeuesProjektKnopf modell={{ ...MODELL, fest: null }} />)).toContain("der Termin bleibt offen");
  });
  it("le bouton dit ce qui se passe ; sans équipe, pas de bouton", () => {
    const h = renderToStaticMarkup(<NeuesProjektKnopf modell={MODELL} name="A" />);
    expect(h).toContain("Als neues Projekt vorbereiten"); expect(h).toContain("Beginn 30.12.2026"); expect(h).toContain("Angelegt wird erst mit „Anlegen“"); expect(h).not.toMatch(/Erika|<select/);
    expect(renderToStaticMarkup(<NeuesProjektKnopf modell={{ ...MODELL, wahl: [] }} />)).toBe(""); expect(probeAusModell(null)).toBe(null);
  });
  it("le clic passe la probe", () => {
    const oeffnen = vi.fn(() => ({ ok: true, grund: null })); let el = null;
    const H = () => { el = NeuesProjektKnopf({ modell: MODELL, oeffnen }); return null; }; renderToStaticMarkup(<H />);
    const finde = (n) => { let r = null; Children.forEach(n, (c) => { if (r || !isValidElement(c)) return; r = c.type === "button" ? c : finde(c.props.children); }); return r; };
    finde(el).props.onClick(); expect(oeffnen).toHaveBeenCalledWith(PROBE);
  });
});

describe("③ refus", () => {
  it("sans droit de créer : dit, rien n'est noté ; il faut voir ET écrire", () => {
    const oeffnen = vi.fn(); expect(neuesProjektOeffnen(PROBE, { darf: () => false, oeffnen })).toEqual({ ok: false, grund: KEIN_RECHT }); expect(oeffnen).not.toHaveBeenCalled(); expect(sp.size).toBe(0);
    expect(darfProjektAnlegen((r) => r === "ansicht.projekte")).toBe(false); expect(darfProjektAnlegen(() => true)).toBe(true);
  });
  it("le vrai droit suit le profil actif : Leitung et Projektmanager oui ; Einsatzleitung, Mitarbeiter, personne : non", () => {
    try { for (const [drole, ja] of [["master", true], ["chefin", true], ["projektmanager", true], ["einsatzleiter", false], ["mitarbeiter", false], [null, false]]) { akteurLeserSetzen(() => (drole ? { name: "Bank", drole } : null)); expect(darfProjektAnlegen(), String(drole)).toBe(ja); } }
    finally { akteurLeserSetzen(null); }
  });
  it("l'écran ne s'ouvre pas : la Vorlage est retirée", () => {
    expect(neuesProjektOeffnen(PROBE, { darf: () => true, oeffnen: () => false })).toEqual({ ok: false, grund: NICHT_OFFEN }); expect(sp.size).toBe(0);
  });
  it("probe illisible : rien", () => { for (const p of [{}, { ...PROBE, personen: 0 }, { ...PROBE, tage: "x" }]) expect(projektVorlageAusProbe(p)).toBe(false); expect(sp.size).toBe(0); });
});

describe("④ la Zwilling-Steuerung comme hier", () => {
  it("projektVorlageSetzen inchangée", () => {
    projektVorlageSetzen({ woche: "14.12-20.12.26", tage: 2, personen: 3, stunden_je_tag: 8, schichten: 6, funktion: "SIPO" });
    expect(projektVorlageNehmen()).toEqual({ von: "2026-12-14", bis: "2026-12-15", personen: 3, tage: 2, stundenJeTag: 8, schichten: 6, funktion: "SIPO" });
  });
});
