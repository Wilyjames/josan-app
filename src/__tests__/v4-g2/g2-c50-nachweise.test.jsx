// VAGUE 4 · G2 ⑤ (30.11.2026) — C50, LA CHECKLIST D'ONBOARDING (clé verwaltung:onboarding_checkliste_1130, AN en prod) :
// une 7e étape « Nachweise », d'après le circuit C40 (lecture seule) : le dépôt du Mitarbeiter (state:qualis), la reprise
// par la Verwaltung (state:verwaltung.maDokumente, « dok-q-<id> » / quelle qualis) et le contrôle (dokumentPruefung).
//  ✓ toutes les pièces au dossier contrôlées, rien en attente ; ✗ un dépôt non repris, une pièce non contrôlée / unklar /
//  ungültig, ou aucune pièce ; ? registre non lu. Ni nom ni type de pièce à l'écran ; aucun taux, aucune paie.
// Rouge sur la base (m3/train56 @359a3b112b) : l'étape n'existe pas. DONNÉES INVENTÉES.
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { _readFromFuerBank } from "../../data/backendFlag.js";

afterEach(() => { _readFromFuerBank(null); });
const lade = () => import("../../modules/stammdaten/onboardingCheckliste.js");
const MA = { id: "ma-g2-neu", name: "Neu Erfunden", eintritt: "2026-11-16", email: "neu@example.invalid" };
const dok = (extra = {}) => ({ id: "dok-g2-1", mitarbeiterId: MA.id, typId: "t-erfunden", createdAt: "2026-11-20T08:00:00Z", ...extra });
const GEPRUEFT = { pruefung: { status: "geprueft" } };

describe("G2 ⑤ — l'étape « Nachweise » (pure)", () => {
  it("elle existe, en 7e, avec l'endroit où agir", async () => {
    const { ONBOARDING_SCHRITTE } = await lade();
    const s = ONBOARDING_SCHRITTE.find((x) => x.id === "nachweise");
    expect(s).toBeTruthy();   // ROUGE sur la base
    expect(ONBOARDING_SCHRITTE.indexOf(s)).toBe(6);
    expect(s.wo).toMatch(/Nachweise/);
  });
  it("✓ : toutes les pièces contrôlées, le dépôt repris", async () => {
    const { nachweiseStand } = await lade();
    const q = [{ id: "q1", maId: MA.id, name: "Schein (erfunden)" }];
    expect(nachweiseStand(MA, [dok({ id: "dok-q-q1", quelle: { art: "qualis", id: "q1" }, ...GEPRUEFT })], q)).toBe(true);
  });
  it("✗ : un dépôt pas encore repris par la Verwaltung", async () => {
    const { nachweiseStand } = await lade();
    expect(nachweiseStand(MA, [dok(GEPRUEFT)], [{ id: "q2", maId: MA.id, name: "x" }])).toBe(false);
  });
  it("✗ : une pièce non contrôlée, unklar ou ungültig", async () => {
    const { nachweiseStand } = await lade();
    expect(nachweiseStand(MA, [dok()], [])).toBe(false);
    expect(nachweiseStand(MA, [dok({ pruefung: { status: "unklar" } })], [])).toBe(false);
    expect(nachweiseStand(MA, [dok({ pruefung: { status: "ungueltig" } })], [])).toBe(false);
  });
  it("✗ : aucune pièce du tout", async () => {
    const { nachweiseStand } = await lade();
    expect(nachweiseStand(MA, [], [])).toBe(false);
  });
  it("? : registre non lu (ou fiche sans id) — on ne devine pas", async () => {
    const { nachweiseStand } = await lade();
    expect(nachweiseStand(MA, null, [])).toBe(null);
    expect(nachweiseStand({ ...MA, id: "" }, [dok(GEPRUEFT)], [])).toBe(null);
    expect(nachweiseStand(MA, [dok(GEPRUEFT)], null)).toBe(null);   // dépôts non lus : on ne dit pas « rien en attente »
  });
  it("les pièces des autres, retirées, ou les lignes miroir (ausDokument) ne comptent pas", async () => {
    const { nachweiseStand } = await lade();
    const fremd = dok({ id: "dok-x", mitarbeiterId: "ma-autre" });
    const weg = dok({ id: "dok-y", deletedAt: "2026-11-21T00:00:00Z" });
    expect(nachweiseStand(MA, [dok(GEPRUEFT), fremd, weg], [{ id: "q9", maId: MA.id, ausDokument: "dok-g2-1" }, { id: "q8", maId: "ma-autre" }])).toBe(true);
  });
  it("l'étape entre dans la checklist : « fertig » seulement avec elle", async () => {
    const { onboardingStand } = await lade();
    const fertig = { ...MA, vertrag: "vollzeit_168", datevPersonalnr: "4711", funktionen: ["100"] };
    const k = () => ({ st: "aktiv", acc: { role: "mitarbeiter", aktiv: true, confirmed: true } });
    expect(onboardingStand(fertig, { kontoStand: k, maFunktionen: {}, maDokumente: [], qualis: [] }).naechster.id).toBe("nachweise");
    expect(onboardingStand(fertig, { kontoStand: k, maFunktionen: {}, maDokumente: [dok(GEPRUEFT)], qualis: [] }).fertig).toBe(true);
  });
});

describe("G2 ⑤ — l'écran", () => {
  it("✓ / ✗ / ? sans nom ni type de pièce", async () => {
    _readFromFuerBank({ "verwaltung:onboarding_checkliste_1130": "an" });
    const { default: OnboardingCheckliste } = await import("../../modules/stammdaten/OnboardingCheckliste.jsx");
    const q = [{ id: "q3", maId: MA.id, name: "Sehtest (erfunden)" }];
    const h = renderToStaticMarkup(createElement(OnboardingCheckliste, { sd: { mitarbeiter: [MA] }, maFunktionen: {}, heute: "2026-11-30", kontoStand: null, maDokumente: [dok(GEPRUEFT)], qualis: q }));
    expect(h).toContain('data-schritt="nachweise" data-stand="false"');
    expect(h).toContain("✗ Nachweise");
    expect(h).not.toContain("Sehtest");
    const ohne = renderToStaticMarkup(createElement(OnboardingCheckliste, { sd: { mitarbeiter: [MA] }, maFunktionen: {}, heute: "2026-11-30", kontoStand: null }));
    expect(ohne).toContain('data-schritt="nachweise" data-stand="null"');
  });
  it("les Stammdaten passent les pièces (null tant que non lues) et state:qualis", () => {
    const src = readFileSync("src/modules/stammdaten/StammdatenSchirm.jsx", "utf8");
    expect(src).toContain("maDokumente={(vwFn.laedt||vwFn.lesefehler)?null:vwFn.maDokumente} qualis={qualis}/>");
  });
  it("aucun taux, aucun montant, aucune donnée de paie lue", () => {
    const src = readFileSync("src/modules/stammdaten/onboardingCheckliste.js", "utf8").replace(/\/\/[^\n]*/g, "");
    expect(src).not.toMatch(/loehne|lohnsaetze|stundenlohn|\.std\b|betrag|state:lohn|urlaub|abwesen|zeitbefund|stundenzettel/i);
  });
});
