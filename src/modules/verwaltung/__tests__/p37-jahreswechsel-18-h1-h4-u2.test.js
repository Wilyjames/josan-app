// ============================================================
//  P1 P37 (train 41, couloir LU) — LE PASSAGE D'ANNÉE DES COMPTES DE CONGÉS,
//  sous `urlaub:jahreswechsel_18h` (AUS par défaut). Bancs repris de la source
//  fix/k1-urlaub-jahreswechsel (k1-urlaub-jahreswechsel-18-h1-h4 + QCM U2),
//  posés sur la base du train 39 (AD-2 : un report porte son année ; R5 : au
//  01.04 seule la part non consommée meurt).
//  Bloc AUS : la règle d'aujourd'hui, inchangée (un compte sans poche ne bouge pas).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { verwaltungRepository } from "../repository.js";
import { jahresUebergang, urlaubRest, urlaubRestAnzeige, urlaubKontoAnzeige, uebertragGueltig } from "../logic.js";
import { luSchalterSetzen, LU_SCHALTER } from "../../abwesenheit/luSchalter.js";
import { uebertragHinweisSetzen, faktenSperre } from "../jahreswechsel.js";

const lies = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");
const JSX = lies("../components/VerwaltungBereich.jsx");
const KNOPF = lies("../components/UrlaubJahreswechselKnopf.jsx");
const knopfModul = () => import("../components/UrlaubJahreswechselKnopf.jsx").then((m) => m.default);

const FEB_2027 = new Date("2027-02-01T09:00:00");
const APR_2027 = new Date("2027-04-01T09:00:00");
const BELEG_H1 = () => ({ jahr: 2026, anspruch: 24, genommen: 10, uebertrag: 3, genommenJahre: { 2027: 2 } });
const BELEG_H4 = () => ({ jahr: 2026, anspruch: 24, genommen: 10, uebertrag: 3 });
const K = LU_SCHALTER.JAHRESWECHSEL;

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });
const spurenFuer = async (maId) => (await verlaufListe("verwaltung")).filter((e) => JSON.stringify(e).includes(maId));

describe("P1 P37 · AUS (carte absente) : la règle d'aujourd'hui", () => {
  beforeEach(() => luSchalterSetzen(K, null));
  it("la clé est urlaub:jahreswechsel_18h", () => { expect(K).toBe("urlaub:jahreswechsel_18h"); });
  it("un compte SANS poche ne change pas d'année, le report n'est pas recalculé", () => {
    const u = jahresUebergang(BELEG_H4(), 2027);
    expect(u.uebernommen).toBe(0);
    expect(u.konto.jahr).toBe(2026);
    expect(u.gewechselt).toBeUndefined();
    expect(urlaubKontoAnzeige(BELEG_H4(), FEB_2027, { standard: 24 }).konto.jahr, "même avec opts : AUS = rien").toBe(2026);
  });
  it("avec poche : l'année change, le report garde SON année (AD-2), rien n'est recalculé", () => {
    const u = jahresUebergang(BELEG_H1(), 2027);
    expect([u.konto.jahr, u.konto.genommen, u.konto.uebertrag, u.konto.uebertragJahr]).toEqual([2027, 2, 3, 2026]);
  });
  it("la déchéance du 01.04 joue sans avertissement (comme aujourd'hui)", () => {
    expect(uebertragGueltig({ jahr: 2027, uebertrag: 5 }, APR_2027)).toBe(false);
  });
  it("la porte de première lecture ne bascule pas un compte sans poche", async () => {
    const MA = "P-P37-AUS";
    await verwaltungRepository.urlaubSpeichern(MA, { anspruch: 24, genommen: 10, uebertrag: 3, jahr: 2026 }, "Verwaltung");
    const r = await verwaltungRepository.urlaubJahrUebernehmen(MA, 2027, "Verwaltung", { standard: 24 });
    expect(r.uebernommen).toBe(0);
    expect(r.gewechselt).toBeUndefined();
    expect((await verwaltungRepository.uebersicht()).urlaubKonto[MA].jahr).toBe(2026);
  });
  it("le bouton « für alle » ne s'affiche pas", async () => {
    const html = renderToStaticMarkup(createElement(await knopfModul(), { vw: { urlaubKonto: { m1: BELEG_H4() }, urlaubJahrUebernehmen: async () => ({}) },
      mitarbeiter: [{ id: "m1", name: "Muster A" }], now: FEB_2027, faktenDa: true }));
    expect(html).toBe("");
  });
});

describe("P1 P37 · AN", () => {
  beforeEach(() => luSchalterSetzen(K, true));
  afterEach(() => luSchalterSetzen(K, null));

  describe("18-H1 · le report vient du reste de l'an passé", () => {
    it("le cas de l'audit : report 14 au lieu de 3, reste au 01.02.2027 = 36", () => {
      const u = jahresUebergang(BELEG_H1(), 2027);
      expect(u.konto.jahr).toBe(2027);
      expect(u.konto.genommen, "les deux jours de janvier de la poche").toBe(2);
      expect(u.konto.uebertrag, "24 − 10 de 2026 ; le report 2025 échu ne compte pas").toBe(14);
      expect(u.konto.uebertragJahr, "le report neuf appartient à l'année du compte (AD-2)").toBeNull();
      expect(urlaubRest(u.konto, FEB_2027)).toBe(24 + 14 - 2);
      expect(urlaubRest(u.konto, APR_2027), "QCM U2 : sans avertissement, rien ne tombe").toBe(36);
      expect(urlaubRest({ ...u.konto, uebertragHinweise: { 2027: "2027-01-10" } }, APR_2027), "averti : le report non consommé tombe").toBe(22);
    });
    it("une vérité : la liste avant l'ouverture de la fiche calcule comme l'écriture", () => {
      const k = BELEG_H1();
      const u = jahresUebergang(k, 2027);
      expect(urlaubRestAnzeige(k, FEB_2027, 24).wert).toBe(urlaubRest(u.konto, FEB_2027, 24));
      expect(urlaubRestAnzeige(k, FEB_2027, 24).wert).toBe(36);
    });
    it("l'ancien report ne revit pas, il reste rangé dans le compte", () => {
      const u = jahresUebergang({ jahr: 2026, anspruch: 24, genommen: 24, uebertrag: 3 }, 2027);
      expect(u.konto.uebertrag).toBe(0);
      expect(u.konto.uebertragJahre[2026]).toBe(3);
      expect(urlaubRest(u.konto, FEB_2027)).toBe(24);
    });
    it("un congé pris en avance se reporte (décisions du 30.11 et du 23.12 : le report négatif reste possible)", () => {
      expect(jahresUebergang({ jahr: 2026, anspruch: 24, genommen: 27 }, 2027).konto.uebertrag).toBe(-3);
    });
    it("sans saisie, le droit du contrat vaut aussi pour le reste de l'an passé", () => {
      const k = { jahr: 2026, genommen: 5 };
      expect(jahresUebergang(k, 2027, { standard: 24 }).konto.uebertrag).toBe(19);
      expect(urlaubRestAnzeige(k, FEB_2027, 24).wert).toBe(43);
    });
    it("les jours repris par un Krank avec AU entrent dans le report", () => {
      const tageListe = ["2026-06-08", "2026-06-09", "2026-06-10", "2026-06-11", "2026-06-12"];
      const k = { jahr: 2026, anspruch: 24, genommen: 5, gebuchteAntraege: { "A-P37-AU": { tage: 5, tageListe, von: "2026-06-08", bis: "2026-06-12" } } };
      expect(jahresUebergang(k, 2027, { belegtDurch: { "2026-06-10": "Krank" } }).konto.uebertrag).toBe(20);
    });
    it("Rückweg : revenir à l'an passé rend genommen, poche et report d'avant", () => {
      const zurueck = jahresUebergang(jahresUebergang(BELEG_H1(), 2027).konto, 2026).konto;
      expect([zurueck.jahr, zurueck.genommen, zurueck.uebertrag, +zurueck.genommenJahre[2027]]).toEqual([2026, 10, 3, 2]);
    });
    it("idempotent : un second passage vers la même année ne change rien", () => {
      const u = jahresUebergang(BELEG_H1(), 2027);
      const zwei = jahresUebergang(u.konto, 2027);
      expect(zwei.gewechselt).toBeFalsy();
      expect(zwei.konto).toBe(u.konto);
    });
  });

  describe("18-H4 · aucun compte ne reste sur l'an passé", () => {
    it("sans poche, le 01.02.2027 montre 2027 et un reste de 38 (au lieu de 14) — la lecture n'écrit rien", () => {
      const k = BELEG_H4();
      const a = urlaubKontoAnzeige(k, FEB_2027, { standard: 24 });
      expect([a.konto.jahr, a.konto.genommen, a.konto.uebertrag, a.gewechselt]).toEqual([2027, 0, 14, true]);
      expect(urlaubRestAnzeige(k, FEB_2027, 24).wert).toBe(38);
      expect(k.jahr).toBe(2026);
    });
    it("sans `opts` (écrans MA qui ne passent pas le contrat), la lecture reste celle d'aujourd'hui", () => {
      expect(urlaubKontoAnzeige(BELEG_H4(), FEB_2027).konto.jahr).toBe(2026);
    });
    it("un compte qui a sauté une année se calcule année après année", () => {
      const u = jahresUebergang({ jahr: 2025, anspruch: 24, genommen: 20, genommenJahre: { 2026: 4 } }, 2027);
      expect([u.konto.jahr, u.konto.uebertrag, u.konto.genommen]).toEqual([2027, 20, 0]);
    });
    it("la première lecture d'une fiche sans poche bascule une fois, Verlauf avec l'ancien et le nouveau report", async () => {
      const MA = "P-P37-AKTE";
      await verwaltungRepository.urlaubSpeichern(MA, { anspruch: 24, genommen: 10, uebertrag: 3, jahr: 2026 }, "Verwaltung");
      const a = await verwaltungRepository.urlaubJahrUebernehmen(MA, 2027, "Verwaltung", { standard: 24 });
      const b = await verwaltungRepository.urlaubJahrUebernehmen(MA, 2027, "Verwaltung", { standard: 24 });
      const k = (await verwaltungRepository.uebersicht()).urlaubKonto[MA];
      expect([k.jahr, k.uebertrag, +k.genommen]).toEqual([2027, 14, 0]);
      expect(a.gewechselt).toBe(true);
      expect(b.gewechselt).toBeFalsy();
      const w = (await spurenFuer(MA)).filter((e) => e.aktion === "urlaub_jahreswechsel");
      expect(w.length).toBe(1);
      expect([w[0].details.uebertragAlt, w[0].details.uebertragNeu]).toEqual([3, 14]);
    });
    it("le passage « pour tous » par la porte existante, compte après compte : chaque ancien compte une fois", async () => {
      await verwaltungRepository.urlaubSpeichern("P-P37-A", { anspruch: 24, genommen: 10, uebertrag: 3, jahr: 2026 }, "Verwaltung");
      await verwaltungRepository.urlaubSpeichern("P-P37-B", { anspruch: 12, genommen: 2, uebertrag: 0, jahr: 2026 }, "Verwaltung");
      await verwaltungRepository.urlaubSpeichern("P-P37-C", { anspruch: 24, genommen: 1, uebertrag: 5, jahr: 2027 }, "Verwaltung");
      const lauf = async () => { const out = []; for (const [maId, s] of [["P-P37-A", 24], ["P-P37-B", 12], ["P-P37-C", 24]]) {
        const r = await verwaltungRepository.urlaubJahrUebernehmen(maId, 2027, "Verwaltung", { standard: s }); if (r.gewechselt) out.push(maId); } return out; };
      expect((await lauf()).sort()).toEqual(["P-P37-A", "P-P37-B"]);
      const S = (await verwaltungRepository.uebersicht()).urlaubKonto;
      expect([S["P-P37-A"].jahr, S["P-P37-A"].uebertrag]).toEqual([2027, 14]);
      expect([S["P-P37-B"].jahr, S["P-P37-B"].uebertrag]).toEqual([2027, 10]);
      expect(S["P-P37-C"]).toMatchObject({ jahr: 2027, genommen: 1, uebertrag: 5 });
      expect((await lauf()).length).toBe(0);
    });
    it("le formulaire qui ne change que l'année emporte le report, pas les anciens jours", async () => {
      const MA = "P-P37-FORM";
      await verwaltungRepository.urlaubSpeichern(MA, { anspruch: 24, genommen: 10, uebertrag: 3, jahr: 2026 }, "Verwaltung");
      const k = await verwaltungRepository.urlaubSpeichern(MA, { anspruch: 24, genommen: 10, uebertrag: 3, jahr: 2027,
        basis: { anspruch: 24, genommen: 10, uebertrag: 3 } }, "Verwaltung");
      expect([k.jahr, +k.genommen, k.uebertrag, k.uebertragJahr ?? null]).toEqual([2027, 0, 14, null]);
      expect(k.standard).toBeUndefined();
      expect(k.belegtDurch).toBeUndefined();
    });
  });

  describe("QCM U2 · la déchéance après l'avertissement inscrit au compte", () => {
    it("avant 2027 : comme aujourd'hui ; dès 2027 : averti avant le 01.04 → échu, sinon valable", () => {
      expect(uebertragGueltig({ jahr: 2026, uebertrag: 5 }, new Date("2026-04-02T09:00:00"))).toBe(false);
      expect(uebertragGueltig({ jahr: 2027, uebertrag: 5 }, APR_2027)).toBe(true);
      expect(uebertragGueltig({ jahr: 2027, uebertrag: 5, uebertragHinweise: { 2027: "2027-03-01" } }, APR_2027)).toBe(false);
      expect(uebertragGueltig({ jahr: 2027, uebertrag: 5, uebertragHinweise: { 2027: "2027-04-05" } }, APR_2027), "averti trop tard").toBe(true);
    });
    it("la fiche écrit l'avertissement de l'année du compte, et le retire", async () => {
      const MA = "P-P37-HINWEIS";
      await verwaltungRepository.urlaubSpeichern(MA, { anspruch: 24, genommen: 0, uebertrag: 5, jahr: 2027 }, "Verwaltung");
      const k = await verwaltungRepository.urlaubSpeichern(MA, { anspruch: 24, genommen: 0, uebertrag: 5, jahr: 2027, uebertragHinweisAm: "2027-02-15",
        basis: { anspruch: 24, genommen: 0, uebertrag: 5 } }, "Verwaltung");
      expect(k.uebertragHinweise).toEqual({ 2027: "2027-02-15" });
      const leer = await verwaltungRepository.urlaubSpeichern(MA, { anspruch: 24, genommen: 0, uebertrag: 5, jahr: 2027, uebertragHinweisAm: "",
        basis: { anspruch: 24, genommen: 0, uebertrag: 5 } }, "Verwaltung");
      expect(leer.uebertragHinweise).toEqual({});
      expect(() => uebertragHinweisSetzen({}, 2027, "15.02.2027")).toThrow();
    });
  });

  describe("l'écran", () => {
    it("les faits d'abord : une lecture échouée → false", async () => {
      expect(await faktenSperre([Promise.resolve(1), Promise.resolve(2)])).toBe(true);
      expect(await faktenSperre([Promise.resolve(1), Promise.reject(new Error("x"))])).toBe(false);
    });
    it("VerwaltungBereich : la liste, la fiche et le formulaire donnent contrat et faits, clé AN seulement", () => {
      expect(JSX).toContain("const jwAnz = luAn(LU_SCHALTER.JAHRESWECHSEL) ? urlaubKontoAnzeige(vw.urlaubKonto[m.id] || {}, now, kontoOpts(m.id)) : null;");
      expect(JSX).toContain("const anzJahr = urlaubKontoAnzeige(kRoh, now);");
      expect(JSX).toMatch(/luAn\(LU_SCHALTER\.JAHRESWECHSEL\) \? verwaltungRepository\.urlaubJahrUebernehmen\(maId, jahr, [^\n]*kontoOpts\(maId\)\) : vw\.urlaubJahrUebernehmen\(maId, jahr, \(verlaufAkteur\(\) && verlaufAkteur\(\)\.name\) \|\| "System"\)\)/);
      expect(JSX).toMatch(/basis: entwurf\.basis \|\| null, \.\.\.kontoOpts\(maId\)/);
      expect(JSX).toContain("if (luAn(LU_SCHALTER.JAHRESWECHSEL) && !faktenDa) return;");
      expect(JSX).toContain("{luAn(LU_SCHALTER.JAHRESWECHSEL) && <UrlaubJahreswechselKnopf ");
      expect(KNOPF).toContain("verwaltungRepository.urlaubJahrUebernehmen(m.id, jahr, wer, kontoOpts(m.id))");
    });
    it("le bouton nomme les comptes restés sur l'an passé ; sans droit d'écrire, pas de bouton", async () => {
      const MA = [{ id: "m1", name: "Muster A" }, { id: "m2", name: "Muster B" }];
      const knopf = async (urlaubKonto, extra = {}) => renderToStaticMarkup(createElement(await knopfModul(), {
        vw: { urlaubKonto, urlaubJahrUebernehmen: async () => ({ gewechselt: false }) }, mitarbeiter: MA, now: FEB_2027,
        kontoOpts: () => ({ standard: 24, belegtDurch: {} }), faktenDa: true, wacheFehler: null, toast: () => {}, akteur: "Verwaltung", ...extra }));
      const html = await knopf({ m1: BELEG_H4(), m2: { jahr: 2027, anspruch: 24, genommen: 0 } });
      expect(html).toContain('data-testid="verwaltung-urlaub-jahreswechsel-alle"');
      expect(html).toMatch(/1 Urlaubskonten stehen noch im Vorjahr/);
      expect(await knopf({ m1: { jahr: 2027, anspruch: 24 } })).toBe("");
      expect(await knopf({ m1: BELEG_H4() }, { wacheFehler: "gesperrt" })).not.toContain("verwaltung-urlaub-jahreswechsel-alle");
    });
  });
});
