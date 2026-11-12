// ============================================================
//  BANC CONGÉS 11.11.2026 — « NICHT ERFASST » (décision du propriétaire,
//  relayée le 12.11 à 06:50Z). Sous l'interrupteur existant
//  `verwaltung:urlaub_saisie_fest` = EIN : quand RIEN n'est saisi, le droit
//  s'affiche « nicht erfasst » et le reste « — ». Plus de 24/12 tiré du
//  contrat par défaut, et RIEN n'est compté (pas de reste calculé, pas de
//  jours déduits d'un défaut). Sous AUS : exactement la prod.
//
//  Ce que « saisi » veut dire : le droit du compte (`urlaubKonto.anspruch`,
//  formulaire Urlaub de la Verwaltung / du Lohn) ou la saisie « Urlaub/J. » de
//  la fiche (`ma.urlaubTage`, Stammdaten ou Büro-Personal). Le contrat
//  (Vollzeit / Teilzeit) n'est PAS une saisie.
//
//  Écrans montés (renderToStaticMarkup, aucun navigateur) :
//   · Verwaltung — onglet Urlaub (tableau + dossier du MA) : UrlaubTab ;
//   · Büro — la liste du Büro-Personal (colonne « Urlaub/J. ») ;
//   · B5 — le Lohn-Monat, AbwesenheitHinweise (« Urlaubsanspruch anteilig
//     gekürzt … »).
//  App MA (maDesign2/Stunden.jsx) et la carte de l'Antrag (useUrlaubVorschau)
//  passent par la même règle : garde de source + composition rejouée.
//
//  Données FICTIVES (« MA-Test »). Aucune donnée de paie réelle.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, beforeAll, afterAll, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../../lib/roles.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import * as SF from "../urlaubSaisieFest.js";
import { urlaubKontoAnzeige, urlaubAnspruchAnzeige, urlaubRestAnzeige } from "../logic.js";
import { anspruchHinweis, anspruchQuelle } from "../urlaubAnspruch.js";
import { urlaubGenehmigungVorschau, vorschauZeile } from "../../abwesenheit/urlaubGenehmigung.js";
import { UrlaubTab } from "../components/VerwaltungBereich.jsx";
import BueroPersonal from "../../lohn/components/BueroPersonal.jsx";
import AbwesenheitHinweise from "../../lohn/components/AbwesenheitHinweise.jsx";

beforeAll(() => { vi.useFakeTimers({ now: new Date("2026-11-11T11:00:00.000Z"), toFake: ["Date"] }); });
afterAll(() => { vi.useRealTimers(); _readFromFuerBank(null); });

const lis = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");
const text = (html) => String(html || "").replace(/<!-- -->/g, "").replace(/<[^>]+>/g, "").trim();

let MA;
const neuerMa = (extra = {}) => {
  MA = { id: "ma-test", name: "MA-Test", vertrag: "vollzeit_168", einsatzbereich: "buero", aktiv: true, ...extra };
};
beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  setVerlaufAkteur(null); setSchreibRechteAktuell(null);
  queryClient.clear();
  neuerMa();
});

// ------------------------------------------------------------
//  LES ÉCRANS MONTÉS
// ------------------------------------------------------------
const vwAttrappe = (urlaubKonto = {}) => ({
  laedt: false, urlaubKonto, schulungen: [], uebertragVerfallGebucht: {}, urlaubVorlage: null,
  refresh: () => {}, urlaubSpeichern: async () => {},
});
const mit = (el) => renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient }, el));

/** Verwaltung, onglet Urlaub : ce que la ligne du tableau et le dossier montrent. */
function verwaltung(konto = null) {
  const html = mit(createElement(UrlaubTab, { vw: vwAttrappe(konto ? { [MA.id]: konto } : {}), mitarbeiter: [MA],
    toast: null, akteur: "Verwaltung", rolle: "verwaltung", darfRueckweg: false }));
  const zelle = (re) => { const m = re.exec(html); return m ? text(m[1]) : null; };
  return {
    html,
    tabelleAnspruch: zelle(/data-anker="urlaub-anspruch"[^>]*>([\s\S]*?)<\/td>/),
    tabelleRest: zelle(/data-lbl="Rest"[^>]*>([^<]*)<\/td>/),
    dossierAnspruch: zelle(/Anspruch(?:<!-- -->)?: <b>([^<]*)<\/b>/),
    dossierRest: zelle(/Rest(?:<!-- -->)?: <b>([^<]*)<\/b>/),
  };
}

/** Büro : la colonne « Urlaub/J. » de la liste du Büro-Personal. */
function buero() {
  const html = mit(createElement(BueroPersonal, { sd: { mitarbeiter: [MA] }, drole: "lohn" }));
  const m = /data-anker="lohn\.buero-personal\.urlaubtage"[^>]*>([^<]*)<\/td>/.exec(html);
  return m ? text(m[1]) : null;
}

/** B5 : 20 Werktage « Unbezahlt frei » en mars 2026 (fictif). */
const UNBEZAHLT = [{ id: "u1", typ: "urlaub", art: "Unbezahlt frei", status: "genehmigt", name: "MA-Test",
  von: "2026-03-02", bis: "2026-03-27" }];
const b5 = () => text(renderToStaticMarkup(createElement(AbwesenheitHinweise, {
  antraege: UNBEZAHLT, sd: { mitarbeiter: [MA] }, monat: "2026-11", heute: "2026-11-11" })));

/** App MA (Stunden.jsx:199-207) et la carte de l'Antrag (useUrlaubVorschau.js:30) : la composition. */
const appMa = (kRoh = {}) => {
  const now = new Date(); const konto = urlaubKontoAnzeige(kRoh, now).konto;
  const std = SF.urlaubAnspruchStandardFest(MA);
  const anz = urlaubAnspruchAnzeige(konto, std); const r = urlaubRestAnzeige(konto, now, std, null);
  return { droit: anz.wert, reste: r.unbekannt ? null : r.wert };
};
const antragKarte = (konto) => urlaubGenehmigungVorschau({
  antrag: { id: "U-NE", typ: "urlaub", name: MA.name, von: "2026-11-23", bis: "2026-11-24", status: "eingereicht" },
  konto, standard: SF.urlaubAnspruchStandardFest(MA), feiertage: [] });

describe("banc congés · nicht erfasst · le mot", () => {
  it("la constante exportée est « nicht erfasst » (un seul mot pour Verwaltung, Büro, B5, App)", () => {
    expect(SF.URLAUB_NICHT_ERFASST).toBe("nicht erfasst");
    expect(typeof SF.urlaubAnspruchStandardFest).toBe("function");
  });
});

for (const MODUS of ["AUS", "EIN"]) {
  describe(`[${MODUS}] banc congés · nicht erfasst`, () => {
    beforeEach(() => { _readFromFuerBank(MODUS === "EIN" ? { [SF.URLAUB_SAISIE_FEST_SCHALTER]: "ein" } : null); });
    afterEach(() => { _readFromFuerBank(null); });
    const ein = MODUS === "EIN";

    it(`l'interrupteur réel est ${MODUS}`, () => {
      expect(SF.urlaubSaisieFestAn()).toBe(ein);
    });

    // ---------------- Verwaltung ----------------
    it(ein ? "Verwaltung · Vollzeit, rien saisi → droit « nicht erfasst », reste « — » (tableau et dossier)"
      : "Verwaltung · Vollzeit, rien saisi → 24 du contrat (prod)", () => {
      const v = verwaltung();
      expect(v.tabelleAnspruch).toBe(ein ? "nicht erfasst" : "24");
      expect(v.tabelleRest).toBe(ein ? "—" : "24");
      expect(v.dossierAnspruch).toBe(ein ? "nicht erfasst" : "24");
      expect(v.dossierRest).toBe(ein ? "—" : "24");
    });

    it(ein ? "Verwaltung · Teilzeit, rien saisi, 2 jours déjà pris → « nicht erfasst » / « — » : rien n'est compté"
      : "Verwaltung · Teilzeit, rien saisi, 2 jours pris → 12 / 10 (prod)", () => {
      neuerMa({ vertrag: "teilzeit_80" });
      const v = verwaltung({ anspruch: "", genommen: 2, uebertrag: 0, jahr: 2026 });
      expect(v.tabelleAnspruch).toBe(ein ? "nicht erfasst" : "12");
      expect(v.tabelleRest).toBe(ein ? "—" : "10");
      expect(v.dossierRest).toBe(ein ? "—" : "10");
    });

    it("Verwaltung · droit saisi au compte (26), 2 jours pris → 26 / 24", () => {
      const v = verwaltung({ anspruch: 26, genommen: 2, uebertrag: 0, jahr: 2026 });
      expect(v.tabelleAnspruch).toBe("26");
      expect(v.tabelleRest).toBe("24");
      expect(v.dossierAnspruch).toBe("26");
    });

    it("Verwaltung · saisie « Urlaub/J. » de la fiche (30), compte vide → 30 / 30", () => {
      neuerMa({ urlaubTage: 30 });
      const v = verwaltung();
      expect(v.tabelleAnspruch).toBe("30");
      expect(v.tabelleRest).toBe("30");
    });

    it(ein ? "Verwaltung · la consigne ne promet plus « Vollzeit 24 · Teilzeit 12 »"
      : "Verwaltung · la consigne de la prod (Vollzeit 24 · Teilzeit 12)", () => {
      const v = verwaltung();
      if (ein) expect(v.html).not.toContain("Vollzeit 24 · Teilzeit 12");
      else expect(v.html).toContain("Anspruch-Standard: Vollzeit 24 · Teilzeit 12 Tage");
      expect(v.html).not.toContain(ein ? "Kein Urlaubsanspruch hinterlegt — Vertragsart prüfen" : "nicht erfasst");
    });

    it(ein ? "Verwaltung · le formulaire : « Leer = nicht erfasst », aucune source « Vertrag »"
      : "Verwaltung · le formulaire : « Leer oder 24 = aus Vertrag » (prod)", () => {
      expect(anspruchHinweis(MA)).toBe(ein ? "Leer = nicht erfasst (kein Wert aus dem Vertrag)" : "Leer oder 24 = aus Vertrag");
      expect(anspruchQuelle(MA)).toEqual(ein ? { wert: null, quelle: null } : { wert: 24, quelle: "Vertrag" });
      neuerMa({ urlaubTage: 26 });
      expect(anspruchQuelle(MA)).toEqual({ wert: 26, quelle: "Stammdaten „Urlaub/J.“" });
    });

    // ---------------- Büro ----------------
    it(ein ? "Büro · liste Büro-Personal, « Urlaub/J. » vide → « nicht erfasst »"
      : "Büro · liste Büro-Personal, « Urlaub/J. » vide → « — » (prod)", () => {
      expect(buero()).toBe(ein ? "nicht erfasst" : "—");
    });

    it("Büro · « Urlaub/J. » saisi 26 → 26", () => {
      neuerMa({ urlaubTage: 26 });
      expect(buero()).toBe("26");
    });

    // ---------------- B5 ----------------
    it(ein ? "B5 · Unbezahlt frei, rien saisi → « nicht erfasst », aucun chiffre tiré du contrat"
      : "B5 · Unbezahlt frei, rien saisi → 24 du contrat, −1,84 → 22,16 (prod)", () => {
      const t = b5();
      expect(t).toContain("Urlaubsanspruch anteilig gekürzt wegen unbezahlter Abwesenheit");
      if (ein) {
        expect(t).toContain("nicht erfasst");
        expect(t).not.toMatch(/22,16|1,84|statt 24/);
      } else {
        expect(t).toContain("−1,84");
        expect(t).toContain("(22,16 statt 24)");
      }
    });

    it("B5 · « Urlaub/J. » saisi 30 → −2,3 → 27,7 (le nombre saisi)", () => {
      neuerMa({ urlaubTage: 30 });
      const t = b5();
      expect(t).toContain("(27,7 statt 30)");
      expect(t).not.toContain("nicht erfasst");
    });

    // ---------------- App MA + carte de l'Antrag ----------------
    it(ein ? "App MA · rien saisi → droit null, reste null (rien compté)" : "App MA · rien saisi → 24 / 24 (prod)", () => {
      expect(appMa()).toEqual(ein ? { droit: null, reste: null } : { droit: 24, reste: 24 });
      expect(appMa({ anspruch: "", genommen: 2, jahr: 2026 })).toEqual(ein ? { droit: null, reste: null } : { droit: 24, reste: 22 });
    });

    it(ein ? "carte de l'Antrag · rien saisi → « Rest unbekannt », aucun 24 → 22"
      : "carte de l'Antrag · rien saisi → Rest 24 → 22 (prod)", () => {
      const v = antragKarte({ anspruch: "", genommen: 0, uebertrag: 0, jahr: 2026 });
      expect({ vorher: v.vorher, nachher: v.nachher }).toEqual(ein ? { vorher: null, nachher: null } : { vorher: 24, nachher: 22 });
      expect(vorschauZeile(v)).toMatch(ein ? /Rest unbekannt/ : /^Rest 24 → 22/);
    });
  });
}

describe("banc congés · nicht erfasst · garde de source (les écrans lisent la règle)", () => {
  it("aucun écran des modules ne lit plus le défaut du contrat sans passer par la règle", () => {
    const VB = lis("../components/VerwaltungBereich.jsx");
    expect(VB.match(/const std = urlaubAnspruchStandardFest\(m\);/g) || []).toHaveLength(3);
    expect(VB).not.toMatch(/urlaubsAnspruchStandard\(m\)/);
    expect(lis("../../maDesign2/stunden/Stunden.jsx")).toContain("const std = urlaubAnspruchStandardFest(ma || {});");
    expect(lis("../../abwesenheit/useUrlaubVorschau.js")).toContain("standard: m ? urlaubAnspruchStandardFest(m) : null");
    const B5 = lis("../../lohn/components/AbwesenheitHinweise.jsx");
    expect(B5.split("\n")[18]).toBe('export const UNBEZAHLT_KUERZUNG_TEXT = "Urlaubsanspruch anteilig gekürzt wegen unbezahlter Abwesenheit";');
    expect(B5).toContain("tt(URLAUB_NICHT_ERFASST)");
  });
});
