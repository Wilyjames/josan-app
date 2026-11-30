// ============================================================
//  30.11.2026 · VAGUE 3, LOT F4 ② (C50) — LA CHECKLIST D'ONBOARDING (Verwaltung, vue `stamm`).
//  Rouge sur 264be35ca3 : aucun écran ne dit où en est l'entrée d'un Mitarbeiter
//  (fiche → compte → profil → droits → qualifs → conditions). Après, sous
//  verwaltung:onboarding_checkliste_1130 (AUS) : six étapes par fiche neuve
//  (Eintritt ≤ 90 jours ou à venir), faite / à faire / non lue, et la prochaine.
//  Lecture seule, aucun taux lu. Monde inventé, aucun nom réel.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { _readFromFuerBank } from "../../data/backendFlag.js";

afterEach(() => { _readFromFuerBank(null); });
const lade = () => import("../../modules/stammdaten/onboardingCheckliste.js");
const HEUTE = "2026-11-30";
const KARTE = { "verwaltung:onboarding_checkliste_1130": "an" };
const NEU = { id: "ma-f4-neu", name: "Neu Erfunden", eintritt: "2026-11-16", email: "neu@example.invalid" };
const FERTIG = { id: "ma-f4-fertig", name: "Fertig Erfunden", eintritt: "2026-10-01", email: "fertig@example.invalid", vertrag: "vollzeit_168", datevPersonalnr: "4711", funktionen: ["100"] };
const ALT = { id: "ma-f4-alt", name: "Alt Erfunden", eintritt: "2024-01-01", email: "alt@example.invalid" };
const DOKS = [{ id: "dok-f4-1", mitarbeiterId: "ma-f4-fertig", typId: "t-erfunden", createdAt: "2026-10-02T08:00:00Z", pruefung: { status: "geprueft" } }];   // G2 ⑤ : une pièce contrôlée
const kontoStand = (m) => (m.id === FERTIG.id ? { st: "aktiv", acc: { role: "mitarbeiter", aktiv: true, confirmed: true } }
  : m.id === NEU.id ? { st: "erneut", acc: { role: "mitarbeiter", aktiv: true, confirmed: false } } : { st: "einladbar" });

describe("F4 ② C50 · onboardingStand, pur", () => {
  it("les six étapes, dans l'ordre du circuit (+ « Nachweise », vague 4 G2 ⑤)", async () => {
    const { ONBOARDING_SCHRITTE } = await lade();
    expect(ONBOARDING_SCHRITTE.map((s) => s.id)).toEqual(["fiche", "konto", "profil", "rechte", "qualis", "konditionen", "nachweise"]);
  });
  it("invité, pas encore connecté : fiche ✓, compte ✓, profil ✗ — la prochaine étape est le premier accès", async () => {
    const { onboardingStand } = await lade();
    const s = onboardingStand(NEU, { kontoStand, maFunktionen: {} });
    expect(Object.fromEntries(s.schritte.map((x) => [x.id, x.erledigt]))).toEqual({ fiche: true, konto: true, profil: false, rechte: true, qualis: false, konditionen: false, nachweise: null });   // G2 ⑤ : pièces non passées = non lues
    expect(s.naechster.id).toBe("profil");
    expect(s.fertig).toBe(false);
  });
  it("comptes non lus (l'écran ne les charge pas pour ce profil) : compte, profil, droits = non lus, jamais « à faire »", async () => {
    const { onboardingStand } = await lade();
    const s = onboardingStand(NEU, { kontoStand: null, maFunktionen: {} });
    expect(s.schritte.filter((x) => ["konto", "profil", "rechte"].includes(x.id)).map((x) => x.erledigt)).toEqual([null, null, null]);
    const u = onboardingStand(NEU, { kontoStand: () => ({ st: "unbekannt" }), maFunktionen: {} });
    expect(u.schritte.find((x) => x.id === "konto").erledigt).toBe(null);
  });
  it("Funktionen pas encore lues : qualifs = non lu", async () => {
    const { onboardingStand } = await lade();
    expect(onboardingStand(NEU, { kontoStand, funktionenGelesen: false }).schritte.find((x) => x.id === "qualis").erledigt).toBe(null);
  });
  it("la liste : seulement les fiches actives entrées depuis 90 jours (ou à venir) et pas finies", async () => {
    const { onboardingListe, onboardingStand } = await lade();
    expect(onboardingStand(FERTIG, { kontoStand, maFunktionen: {}, maDokumente: DOKS, qualis: [] }).fertig).toBe(true);   // G2 ⑤ : avec ses Nachweise contrôlés
    const sd = { mitarbeiter: [ALT, FERTIG, NEU, { ...NEU, id: "ma-f4-weg", aktiv: false }, { ...NEU, id: "ma-f4-bald", eintritt: "2026-12-15" }] };
    expect(onboardingListe(sd, { heute: HEUTE, kontoStand, maFunktionen: {}, maDokumente: DOKS, qualis: [] }).map((e) => e.id)).toEqual(["ma-f4-bald", "ma-f4-neu"]);
  });
  it("aucun taux ni montant n'est lu (seulement Vertragsart et présence de la DATEV-PNr.)", () => {
    const src = readFileSync("src/modules/stammdaten/onboardingCheckliste.js", "utf8").replace(/\/\/[^\n]*/g, "");
    expect(src).not.toMatch(/loehne|lohnsaetze|stundenlohn|\.std\b|betrag|state:lohn/i);
  });
});

describe("F4 ② C50 · l'écran (Stammdaten, Verwaltung)", () => {
  const rendu = async (karte) => {
    _readFromFuerBank(karte);
    const { default: OnboardingCheckliste } = await import("../../modules/stammdaten/OnboardingCheckliste.jsx");
    return renderToStaticMarkup(createElement(OnboardingCheckliste, { sd: { mitarbeiter: [ALT, FERTIG, NEU] }, maFunktionen: {}, heute: HEUTE, kontoStand, maDokumente: DOKS, qualis: [] }));
  };
  it("AN : la checklist dit l'étape de chacun et la prochaine", async () => {
    const h = await rendu(KARTE);
    expect(h).toContain('data-anker="stammdaten.onboarding-checkliste"');
    expect(h).toContain("Neu Erfunden");
    expect(h).not.toContain("Fertig Erfunden");
    expect(h).not.toContain("Alt Erfunden");
    expect(h).toContain("Als Nächstes");
    expect(h).toContain("Erste Anmeldung des Mitarbeiters");
    for (const s of ["Fiche", "Konto", "Profil", "Rechte", "Qualifikationen", "Konditionen", "Nachweise"]) expect(h).toContain(s);
  });
  it("AUS (clé absente ou autre valeur) : rien n'est rendu", async () => {
    expect(await rendu(null)).toBe("");
    expect(await rendu({ "verwaltung:onboarding_checkliste_1130": "ein" })).toBe("");
  });
  it("les Stammdaten la rendent à côté de FicheLueckenHinweis, avec l'état des comptes de l'écran", () => {
    const src = readFileSync("src/modules/stammdaten/StammdatenSchirm.jsx", "utf8");
    expect(src).toContain('import OnboardingCheckliste from "./OnboardingCheckliste.jsx";');
    expect(src).toMatch(/<OnboardingCheckliste sd=\{sd\}[^>]*kontoStand=\{\(isAdmin\|\|darfEinladen\)\?einladeStand:null\}[^>]*\/>/);   // G2 ⑤ : puis maDokumente et qualis
  });
});
