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
    expect(VB.match(/const std = urlaubAnspruchStandardFest\(m, k\.jahr\);/g) || []).toHaveLength(3);   // P1 P54 (d1), delta M5 (2xnd · 1) : la garde est la MÊME — l'écran passe toujours par `…Fest` — ; seule l'écriture a gagné l'ANNÉE DU COMPTE
    expect(VB).not.toMatch(/urlaubsAnspruchStandard\(m\)/);
    expect(lis("../../maDesign2/stunden/Stunden.jsx")).toContain("const std = urlaubAnspruchStandardFest(ma || {}, kontoRoh.jahr);");   // P1 P54 (d1), delta M5 (2xnd · 1) : la garde est la MÊME — l'écran passe toujours par `…Fest` — ; seule l'écriture a gagné l'ANNÉE DU COMPTE
    expect(lis("../../abwesenheit/useUrlaubVorschau.js")).toContain("standard: m ? urlaubAnspruchStandardFest(m, konto && konto.jahr) : null");   // P1 P54 (d1), delta M5 (2xnd · 1) : la garde est la MÊME — l'écran passe toujours par `…Fest` — ; seule l'écriture a gagné l'ANNÉE DU COMPTE
    const RU = lis("../../abwesenheit/resturlaub.js");
    expect(RU, "P1 P54 (d1), delta M5 (2xnd · 6) : ALLUMÉ, ce lecteur-là aussi passe par la porte").toContain("urlaubAnspruchStandardFest(m, k.jahr)");
    expect(RU, "CORRECTION M5 (1gag) : ÉTEINT, la ligne d'hier mot pour mot — la prod ne bouge pas au déploiement").toContain("urlaubsAnspruchStandard(m, k.jahr)");
    expect(RU, "et c'est bien la clé du lot qui sépare les deux").toContain("urlaubRegelAn() ?");
    const B5 = lis("../../lohn/components/AbwesenheitHinweise.jsx");
    expect(B5.split("\n")[18]).toBe('export const UNBEZAHLT_KUERZUNG_TEXT = "Urlaubsanspruch anteilig gekürzt wegen unbezahlter Abwesenheit";');
    expect(B5).toContain("tt(URLAUB_NICHT_ERFASST)");
  });
});

// ============================================================
//  12.11.2026 · SUITE — B5 (et la liste du Büro-Personal) LISENT LE DROIT
//  COMME LA VERWALTUNG. Sous EIN, un droit saisi SEULEMENT au compte Urlaub
//  (`uebersicht().urlaubKonto`, ce que lit l'onglet Urlaub) donnait « nicht
//  erfasst » à tort : B5 ne lisait que la fiche. Même source, même priorité :
//  le compte saisi, puis « Urlaub/J. » de la fiche, jamais le contrat. Le
//  compte arrive par le prop `urlaubKonto` (LohnBereich : `vwQ`, BueroTab :
//  `abwVwQ` — la clé canonique de useVerwaltung, déjà chargée : aucune requête
//  de plus). Sous AUS : la prod (B5 lit la fiche, puis le contrat).
//  Données FICTIVES (« MA-Test »).
// ============================================================
import { urlaubKuerzungUnbezahlt as kuerzungB5 } from "../../lohn/abwesenheitHinweise.js";

const b5MitKonto = (urlaubKonto) => text(renderToStaticMarkup(createElement(AbwesenheitHinweise, {
  antraege: UNBEZAHLT, sd: { mitarbeiter: [MA] }, monat: "2026-11", heute: "2026-11-11", urlaubKonto })));
const bueroMitKonto = (urlaubKonto) => {
  const html = mit(createElement(BueroPersonal, { sd: { mitarbeiter: [MA] }, drole: "lohn", urlaubKonto }));
  const m = /data-anker="lohn\.buero-personal\.urlaubtage"[^>]*>([^<]*)<\/td>/.exec(html);
  return m ? text(m[1]) : null;
};
const deZahl = (x) => String(x).replace(".", ",");
const KONTO_26 = { anspruch: 26, genommen: 0, uebertrag: 0, jahr: 2026 };

for (const MODUS of ["AUS", "EIN"]) {
  describe(`[${MODUS}] banc congés · nicht erfasst · B5 et Büro lisent le compte de la Verwaltung`, () => {
    beforeEach(() => { _readFromFuerBank(MODUS === "EIN" ? { [SF.URLAUB_SAISIE_FEST_SCHALTER]: "ein" } : null); });
    afterEach(() => { _readFromFuerBank(null); });
    const ein = MODUS === "EIN";

    it(ein ? "B5 · droit saisi SEULEMENT au compte (26) → B5 montre 26, la Verwaltung aussi, réduction calculée sur 26"
      : "B5 · droit seulement au compte (26) → la prod : B5 lit la fiche puis le contrat (24, −1,84 → 22,16)", () => {
      const vw = verwaltung(KONTO_26);
      expect(vw.tabelleAnspruch).toBe("26");
      const t = b5MitKonto({ [MA.id]: KONTO_26 });
      if (ein) {
        const k = kuerzungB5({ antraege: UNBEZAHLT, name: MA.name, jahr: 2026, anspruch: +vw.tabelleAnspruch });
        expect(k.kuerzung).toBe(1.99);
        expect(t).toContain(`−${deZahl(k.kuerzung)} Tage (${deZahl(k.anspruchNachher)} statt ${vw.tabelleAnspruch})`);
        expect(t).toContain("(24,01 statt 26)");
        expect(t).not.toContain("nicht erfasst");
      } else {
        expect(t).toContain("(22,16 statt 24)");
        expect(t).not.toContain("statt 26");
      }
    });

    it(ein ? "B5 · compte 26 ET fiche 30 → le compte d'abord : 26 (comme la Verwaltung)"
      : "B5 · compte 26 et fiche 30 → la prod : la fiche (30)", () => {
      neuerMa({ urlaubTage: 30 });
      const vw = verwaltung(KONTO_26);
      expect(vw.tabelleAnspruch).toBe("26");
      const t = b5MitKonto({ [MA.id]: KONTO_26 });
      expect(t).toContain(ein ? "statt 26)" : "(27,7 statt 30)");
    });

    it(ein ? "B5 · compte vide ET fiche vide → « nicht erfasst », rien n'est compté"
      : "B5 · compte vide et fiche vide → la prod : 24 du contrat", () => {
      const leer = { anspruch: "", genommen: 0, uebertrag: 0, jahr: 2026 };
      const t = b5MitKonto({ [MA.id]: leer });
      expect(verwaltung(leer).tabelleAnspruch).toBe(ein ? "nicht erfasst" : "24");
      if (ein) { expect(t).toContain("nicht erfasst"); expect(t).not.toMatch(/statt|1,84|22,16/); }
      else expect(t).toContain("(22,16 statt 24)");
    });

    it(ein ? "B5 · le compte d'une AUTRE personne ne compte pas → « nicht erfasst »"
      : "B5 · le compte d'une autre personne → la prod (24)", () => {
      const t = b5MitKonto({ "ma-autre": KONTO_26 });
      if (ein) expect(t).toContain("nicht erfasst"); else expect(t).toContain("(22,16 statt 24)");
    });

    it(ein ? "Büro-Personal · « Urlaub/J. » vide, compte 26 → 26 (le droit de la Verwaltung)"
      : "Büro-Personal · « Urlaub/J. » vide, compte 26 → « — » (prod : la fiche seule)", () => {
      expect(bueroMitKonto({ [MA.id]: KONTO_26 })).toBe(ein ? "26" : "—");
      expect(bueroMitKonto({})).toBe(ein ? "nicht erfasst" : "—");
      neuerMa({ urlaubTage: 30 });
      expect(bueroMitKonto({ [MA.id]: KONTO_26 })).toBe(ein ? "26" : "30");
    });
  });
}

describe("banc congés · nicht erfasst · garde de source (le compte arrive jusqu'à B5 et au Büro)", () => {
  it("LohnBereich passe le compte déjà chargé (vwQ) à B5 ; BueroTab passe abwVwQ au Büro-Personal", () => {
    const LB = lis("../../lohn/components/LohnBereich.jsx");
    expect(LB.split("\n")[438]).toContain("const vwQ = useQuery(Q_VERWALTUNG);");
    expect(LB).toContain("<AbwesenheitHinweise antraege={antraegeQ.data} sd={sd} monat={mk} drole={drole} toast={toast} urlaubKonto={(vwQ.data && vwQ.data.urlaubKonto) || null} />");   // B5 13.11 (réécriture déclarée, ligne remplacée) : le profil et le toast vont à l'écran de décision
    expect(LB).toMatch(/const Q_VERWALTUNG = \{ queryKey: \["verwaltung", "uebersicht"\]/);
    const BT = lis("../../lohn/components/BueroTab.jsx");
    expect(BT).toContain('const abwVwQ = useQuery({ queryKey: ["verwaltung", "uebersicht"]');
    expect(BT).toContain("schreibRechte={schreibRechte} urlaubKonto={(abwVwQ.data && abwVwQ.data.urlaubKonto) || null} />");
    const B5 = lis("../../lohn/components/AbwesenheitHinweise.jsx");
    expect(B5.split("\n")[18]).toBe('export const UNBEZAHLT_KUERZUNG_TEXT = "Urlaubsanspruch anteilig gekürzt wegen unbezahlter Abwesenheit";');
    expect(B5).toContain("urlaubAnspruchAnzeige((urlaubKonto || {})[ma.id] || null, urlaubAnspruchStandardFest(ma)).wert");
  });
});
