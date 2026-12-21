// ============================================================
//  HF1 · LIGNE 29 DU TABLEAU (13.12.2026) — MAILLON 4 « DURCHGEFÜHRT » : DEUX TITULAIRES, L'EINSATZLEITUNG ET LE SAKRA.
//  Écart Q1 (q1-kapitel-3 › #29) : « pas de titulaire Sakra (drill vers einsatzleiter seul) » ; 16 Std. « offen », « nicht gemessen ».
//  Sous `fix:stundenkette_wahrheit_1213` : le drill du maillon 4 nomme le Sakra de chaque Schicht (le plan : fonction 150/175
//  du chantier ce jour-là) avec ses heures perdues ET ses heures « noch nicht erfasst » ; il s'ouvre aussi quand le maillon
//  n'a encore que des heures offen. Témoin : clé AUS → le drill d'hier (Einsatzleitung seule, rien sur les heures offen).
//  Données inventées (hotfix-kette-1213.welt.js), aucun nom réel, aucune donnée de paie.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import * as W from "./hotfix-kette-1213.welt.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { ketteBerechnen, zeitraum } from "../kettePremium/wahrheit.js";
import { premiumSchichten, premiumDrill } from "../conceptReste/premium.js";
import { PremiumDrill } from "../conceptReste/PremiumReste.jsx";

const R1 = (x) => Math.round(x * 10) / 10;
const schalter = (an) => { const k = an ? { "fix:stundenkette_wahrheit_1213": "an" } : {}; schalterLeserSetzen(() => k); _readFromFuerBank(k); };
afterEach(() => { schalterLeserSetzen(null); _readFromFuerBank(null); });

const Z = zeitraum(W.HEUTE);
// Aucun constat encore : les magasins sont LUS mais vides → chaque Schicht confirmée est « noch nicht erfasst » au maillon 4.
const leer = () => ({ weeks: W.wochen(), lnState: W.lnState(), durch: {}, ist: {}, anwesen: {}, stand: W.JETZT });
const voll = () => ({ weeks: W.wochen(), lnState: W.lnState(), ...W.erfasst(), stand: W.JETZT });
const drill = (d, projekt = null) => premiumDrill(4, { schichten: premiumSchichten(d, { wahr: true }), faelle: [], heute: W.HEUTE, von: Z.von, projekt });
const SAKRA_A = "Mitarbeiter A01 (erfunden)";   // le premier 150 du chantier A (le plan du monde inventé : tous en 150)

describe("ligne 29 · le Sakra, titulaire du maillon 4", () => {
  it("clé AN, rien encore constaté : le drill nomme les Sakras avec leurs heures offen ; leur somme = les heures offen du maillon", () => {
    schalter(true);
    const d = leer();
    const k = ketteBerechnen(d, [], W.HEUTE).kette;
    expect(k.glieder[3].offen).toBeGreaterThan(0);   // les LN prouvés du monde valent Durchführung ; le reste est offen
    const dr = drill(d);
    const sakra = dr.profile.find((p) => p.profil === "Sakra");
    expect(sakra).toBeTruthy();
    expect(sakra.aktionen.length).toBeGreaterThan(1);
    expect(sakra.aktionen.every((a) => a.view === "durchfuehrung" && /^Durchführung vor Ort bestätigen · /.test(a.text))).toBe(true);
    expect(sakra.aktionen.map((a) => a.sakra)).toContain(SAKRA_A);
    const sum = R1(dr.profile.flatMap((p) => p.aktionen).reduce((s, a) => s + (a.offen || 0), 0));
    expect(dr.offenPlan).toBeGreaterThan(0);
    expect(sum).toBe(dr.offenPlan);
    expect(Math.abs(dr.offenPlan - k.glieder[3].offen)).toBeLessThan(1);   // arrondis par Schicht contre la somme de la vue
  });
  it("une Baustelle choisie : seuls ses Sakras", () => {
    schalter(true);
    const dr = drill(leer(), W.BAUSTELLEN.A);
    const namen = dr.profile.find((p) => p.profil === "Sakra").aktionen.map((a) => a.sakra);
    expect(namen).toEqual([SAKRA_A]);
  });
  it("heures perdues au maillon 4 : le Sakra les porte aussi (même total que l'Einsatzleitung)", () => {
    schalter(true);
    const dr = drill(voll());
    if (!dr.verloren.length) return expect(dr.verlustPlan).toBe(0);
    const sakraVerlust = R1(dr.profile.find((p) => p.profil === "Sakra").aktionen.reduce((s, a) => s + (a.stunden || 0), 0));
    expect(sakraVerlust).toBe(dr.verlustPlan);
  });
  it("témoin, clé AUS : pas de Sakra, rien sur les heures offen (le drill d'hier)", () => {
    schalter(false);
    const dr = drill(leer());
    expect(dr.profile.find((p) => p.profil === "Sakra")).toBeUndefined();
    expect(dr.offenPlan).toBeUndefined();
    expect(premiumSchichten(leer(), { wahr: true })[0].sakra).toBeUndefined();
  });
});

describe("ligne 29 · l'écran", () => {
  it("clé AN : le maillon 4 « noch nicht erfasst » ouvre le drill, le Sakra nommé avec ses heures offen", () => {
    schalter(true);
    const d = leer();
    const k = ketteBerechnen(d, [], W.HEUTE).kette;
    const html = renderToStaticMarkup(<PremiumDrill g={k.glieder[3]} daten={d} faelle={[]} heute={W.HEUTE} von={Z.von} wahr />);
    expect(html).toContain('data-profil="Sakra"');
    expect(html).toContain(`Durchführung vor Ort bestätigen · ${SAKRA_A}`);
    expect(html).toContain("noch nicht festgestellt");
    expect(html).toMatch(/data-offen="">[^<]* Std\. offen/);
    expect(html).not.toMatch(/<select|type="date"/);
  });
  it("témoin, clé AUS : un maillon sans perte n'ouvre rien", () => {
    schalter(false);
    const d = leer();
    schalter(true); const g = ketteBerechnen(d, [], W.HEUTE).kette.glieder[3]; schalter(false);
    expect(renderToStaticMarkup(<PremiumDrill g={g} daten={d} faelle={[]} heute={W.HEUTE} von={Z.von} wahr />)).toBe("");
  });
});
