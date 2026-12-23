// ============================================================
//  BANC CONGÉS 11.11.2026 (m2/banc-conges-1111) — LES TROIS RÈGLES DU
//  PROPRIÉTAIRE SUR L'URLAUB, MESURÉES SUR LA PROD (coord/train-ecrans-5).
//
//  ① Le DROIT annuel affiché = le nombre SAISI par le Lohnmanager ou la
//    Verwaltung. Aucune réduction automatique (ni prorata à l'Eintritt, ni à
//    l'Austritt en cours d'année).
//  ② Le RESTE = droit − jours des demandes d'Urlaub GENEHMIGT. Abgelehnt ou
//    storniert ne compte pas. Une demi-journée compte 0,5 si l'app la connaît.
//  ③ Une correction du Lohnmanager ou de la Verwaltung change le reste tout
//    de suite.
//
//  Cas exact : la Verwaltung saisit 24, le MA demande 2 jours, genehmigt →
//  reste 22 PARTOUT (Verwaltung, Lohn, fiche MA, app MA). Variantes :
//  abgelehnt → 24 ; genehmigt puis storniert → 24 ; correction à 26 après la
//  demande → 24.
//
//  BANC EN LECTURE SEULE SUR LE CODE : il ne corrige rien. Un cas rouge ici
//  est un écart de la prod à la règle — il reste rouge.
//
//  Comment chaque écran est joué. Les écrans calculent EN LIGNE dans leur
//  JSX ; le banc rejoue la MÊME composition avec les MÊMES fonctions de
//  `verwaltung/logic.js` et `lib/vertrag.js`, et une garde de source plus bas
//  vérifie que cette composition est toujours celle des fichiers :
//   · Verwaltung, tableau ........ VerwaltungBereich.jsx:2059-2082
//   · Verwaltung, fiche du MA .... VerwaltungBereich.jsx:1953-1989
//   · Lohn ....................... la même vue « urlaubverw » (roles.js:354)
//                                  + la carte de l'Antrag (urlaubGenehmigung.js:37)
//   · App MA ..................... maDesign2/stunden/Stunden.jsx:197-207
//   · App MA, ancien écran ....... legacy/App.jsx:21328-21346 (MaStunden)
//  Les écritures passent par les vraies portes : la saisie du formulaire
//  (VerwaltungBereich.jsx:1874-1905 → verwaltungRepository.urlaubSpeichern),
//  la décision (abwesenheit/wirkung.js#abwesenheitWirkung → urlaubVerbuchen /
//  urlaubStornieren), la fiche du Lohnmanager (lohn/bueroPersonal.js).
//
//  Données FICTIVES : « MA-Test ». Aucune donnée de paie réelle.
//
//  DEUX MODES (fix congés, m2/fix-conges-1111) — l'interrupteur client
//  `verwaltung:urlaub_saisie_fest` (docs/schalter/verwaltung-urlaub-saisie-fest.md).
//  Le banc entier tourne DEUX FOIS dans le run par défaut : un bloc [AUS] et
//  un bloc [EIN], chacun pose l'interrupteur RÉEL (`_readFromFuerBank`, comme
//  f080-schalter-aus-an / marge-auf-rechnung) et vérifie qu'il est lu ainsi.
//  25 cas ont la même attente dans les deux modes. Les 3 fautes de la prod
//  ont deux attentes : [AUS] « comportement prod (faute connue) » (12 · 24 ·
//  22), [EIN] la règle (24 · 23,5 · 24). Les gestes passent par les vraies
//  portes : la fiche « Urlaub/J. » par `bueroFicheAendern` (Lohn), la
//  demi-journée par « Monat übernehmen » (`eintragen` + `halbtageVerbuchen`).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, beforeAll, afterAll, vi } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../../lib/roles.js";
import { urlaubsAnspruchStandard } from "../../../lib/vertrag.js";
import { verwaltungRepository } from "../repository.js";
import {
  urlaubKontoAnzeige, urlaubAnspruchAnzeige, urlaubRestAnzeige, belegteTageAusFakten,
} from "../logic.js";
import { anspruchZumSpeichern } from "../urlaubAnspruch.js";
import { abwesenheitWirkung, feiertageFuerKonto, feiertageZeitraum } from "../../abwesenheit/wirkung.js";
import { urlaubGenehmigungVorschau } from "../../abwesenheit/urlaubGenehmigung.js";
import { bueroFicheAendern } from "../../lohn/bueroPersonal.js";
import { kalenderVorschlag, ausnahmeSetzen, eintraegeAus } from "../../lohn/bueroKalender.js";
import { bueroRepository } from "../../lohn/buero.js";
import { halbtageVerbuchen } from "../../lohn/bueroUrlaubHalbtag.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { URLAUB_SAISIE_FEST_SCHALTER, urlaubSaisieFestAn, urlaubAnspruchStandardFest } from "../urlaubSaisieFest.js";   // 12.11 « nicht erfasst » : les écrans passent par urlaubAnspruchStandardFest (AUS = urlaubsAnspruchStandard)

// Horloge tenue : le banc est daté du 11.11.2026, il ne doit pas rougir au 01.01.2027.
beforeAll(() => { vi.useFakeTimers({ now: new Date("2026-11-11T11:00:00.000Z"), toFake: ["Date"] }); });
afterAll(() => { vi.useRealTimers(); _readFromFuerBank(null); });

const lis = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");

const VERWALTUNG = { name: "Verwaltung-Test", rolle: "Verwaltung", drole: "verwaltung" };
const LOHN = { name: "Lohn-Test", rolle: "Lohnbuchhaltung", drole: "lohn" };

// Lundi 23.11 → mardi 24.11.2026 : deux jours ouvrés, aucun férié.
const VON = "2026-11-23", BIS = "2026-11-24";

let MA, SD, DATA;
const neuerMa = (extra = {}) => {
  MA = { id: "ma-test", name: "MA-Test", vertrag: "vollzeit_168", sprache: "de", einsatzbereich: "buero", ...extra };   // Büro-Personal : la fiche du Lohnmanager (bueroPersonal.js) est la sienne
  SD = { mitarbeiter: [MA], zuschlaege: { feiertage: [] } };
  DATA = { stammdaten: SD, weeks: [] };
};
/** La fiche change (le Lohnmanager tape « Urlaub/J. ») : même objet partout. */
const ficheAendern = (patch) => { Object.assign(MA, patch); };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  setVerlaufAkteur(null); setSchreibRechteAktuell(null);
  neuerMa();
});

const kontoLesen = async () => ((await verwaltungRepository.uebersicht()).urlaubKonto || {})[MA.id] || null;

// ------------------------------------------------------------
//  LES GESTES — par les vraies portes.
// ------------------------------------------------------------

/** VerwaltungBereich.jsx:1874-1905 : `start(m)` prépare le formulaire, `speichern`
 *  envoie `anspruchZumSpeichern(saisie, std)` + la base lue à l'ouverture. Le
 *  Lohnmanager a la même vue (roles.js:354 « urlaubverw ») et la même porte
 *  (domaine `urlaubkonto`). `zahl` de l'écran = parseFloat ici (aucune virgule). */
async function formularSpeichern(eingabeAnspruch, wer = VERWALTUNG) {
  setVerlaufAkteur(wer);
  const jahr = new Date().getFullYear();
  const k = (await kontoLesen()) || { anspruch: "", genommen: "", uebertrag: "", jahr };
  const std = urlaubAnspruchStandardFest(MA);
  const entwurf = { anspruch: eingabeAnspruch, genommen: k.genommen ?? "", uebertrag: k.uebertrag ?? "",
    jahr: k.jahr || jahr, std,
    basis: { anspruch: k.anspruch ?? "", genommen: k.genommen ?? "", uebertrag: k.uebertrag ?? "" } };
  const zahl = (s) => (String(s ?? "").trim() === "" ? null : parseFloat(String(s)));
  return verwaltungRepository.urlaubSpeichern(MA.id, {
    anspruch: anspruchZumSpeichern(entwurf.anspruch, entwurf.std), genommen: zahl(entwurf.genommen) ?? 0,
    uebertrag: zahl(entwurf.uebertrag) ?? 0, jahr: +entwurf.jahr || jahr, basis: entwurf.basis,
  }, wer.name);
}

/** Le Lohnmanager tape « Urlaub/J. » dans la fiche Büro-Personal : la vraie
 *  porte (lohn/bueroPersonal.js#bueroFicheAendern), l'écrivain des Stammdaten
 *  simulé par `mutiere` (la fiche du banc est mise à jour en place). */
async function ficheDurchLohn(felder) {
  setVerlaufAkteur(LOHN);
  const r = await bueroFicheAendern({ sd: SD, maId: MA.id, felder, drole: "lohn",
    mutiere: async (f) => { const neu = f(SD); Object.assign(MA, neu.mitarbeiter.find((m) => m.id === MA.id)); } });
  expect(r.ok, r.fehler).toBe(true);
  return r;
}

/** « Monat übernehmen » du Büro-Kalender (BueroKalender.jsx#uebernehmen) :
 *  chaque écriture par `eintragen`, puis `halbtageVerbuchen`. */
async function kalenderUebernehmen(kal) {
  setVerlaufAkteur(LOHN);
  const geschrieben = new Set();
  for (const e of eintraegeAus(kal).filter((x) => x.bestehend == null)) {
    await bueroRepository.eintragen({ maId: e.maId, datum: e.datum, von: e.von, bis: e.bis, stunden: e.stunden,
      notiz: e.notiz, akteur: LOHN.name, quelle: e.quelle, clientRequestId: `banc-${e.maId}-${e.datum}` });
    geschrieben.add(e.datum);
  }
  await halbtageVerbuchen({ kalender: kal, geschrieben, akteur: LOHN.name });
}

const antrag = (status, extra = {}) => ({ id: "U-TEST-1", typ: "urlaub", name: MA.name, maId: MA.id,
  von: VON, bis: BIS, status, ...extra });

/** La décision d'un Antrag — la suite unique (abwesenheit/wirkung.js:220). */
async function entscheiden(vorherStatus, nachherStatus, wer = VERWALTUNG, grund = "") {
  setVerlaufAkteur(wer);
  return abwesenheitWirkung({ vorher: antrag(vorherStatus), nachher: antrag(nachherStatus),
    data: DATA, akteur: wer.name, grund });
}

// ------------------------------------------------------------
//  LES ÉCRANS — la composition de chaque fichier, rejouée.
// ------------------------------------------------------------
const belegtFuer = (konto, { antraege = [], buero = [] } = {}) =>
  belegteTageAusFakten({ ma: MA, antraege, buero, schulungen: [],
    feiertage: feiertageFuerKonto(SD, konto), einsaetze: [] });
const zeile = (anz, restA) => ({ droit: anz.wert, reste: restA.unbekannt ? null : restA.wert });

const SCHIRME = {
  // VerwaltungBereich.jsx:2059-2082 — le tableau général (replie la poche en lecture).
  "Verwaltung (tableau)": (kRoh, f) => {
    const now = new Date(); const k = urlaubKontoAnzeige(kRoh, now).konto;
    const std = urlaubAnspruchStandardFest(MA);
    return zeile(urlaubAnspruchAnzeige(k, std), urlaubRestAnzeige(k, now, std, belegtFuer(k, f)));
  },
  // VerwaltungBereich.jsx:1953-1989 — la fiche (dossier) d'UN Mitarbeiter.
  "fiche MA (dossier Verwaltung)": (k, f) => {
    const now = new Date(); const std = urlaubAnspruchStandardFest(MA);
    return zeile(urlaubAnspruchAnzeige(k, std), urlaubRestAnzeige(k, now, std, belegtFuer(k, f)));
  },
  // roles.js:354 — Lohn ouvre la MÊME vue « urlaubverw » : même tableau.
  "Lohn (vue urlaubverw)": (kRoh, f) => SCHIRME["Verwaltung (tableau)"](kRoh, f),
  // maDesign2/stunden/Stunden.jsx:197-207 — l'app MA (MQ2.stunden = true).
  "app MA (Stunden)": (kRoh, f) => {
    const now = new Date(); const konto = urlaubKontoAnzeige(kRoh, now).konto;
    const std = urlaubAnspruchStandardFest(MA || {});
    return zeile(urlaubAnspruchAnzeige(konto, std), urlaubRestAnzeige(konto, now, std, belegtFuer(konto, f)));
  },
  // legacy/App.jsx:21328-21346 — MaStunden, l'écran de repli de l'app MA.
  "app MA ancienne (MaStunden)": (kRoh, f) => {
    const now = new Date(); const konto = urlaubKontoAnzeige(kRoh, now).konto;
    const std = urlaubAnspruchStandardFest(MA || {});
    return zeile(urlaubAnspruchAnzeige(konto, std), urlaubRestAnzeige(konto, now, std, belegtFuer(konto, f)));
  },
};

/** Ce que chaque écran affiche, tel quel. */
async function partout(f = {}) {
  const k = (await kontoLesen()) || {};
  const out = {};
  for (const [name, schirm] of Object.entries(SCHIRME)) out[name] = schirm(k, f);
  return out;
}
const ueberall = (droit, reste) => Object.fromEntries(Object.keys(SCHIRME).map((n) => [n, { droit, reste }]));

// ============================================================
//  LES DEUX MODES — l'interrupteur réel, posé par bloc.
// ============================================================
for (const MODUS of ["AUS", "EIN"]) {
  describe(`[${MODUS}] interrupteur verwaltung:urlaub_saisie_fest`, () => {
    beforeEach(() => { _readFromFuerBank(MODUS === "EIN" ? { [URLAUB_SAISIE_FEST_SCHALTER]: "ein" } : null); });
    afterEach(() => { _readFromFuerBank(null); });

    it(`l'interrupteur réel est ${MODUS}`, () => {
      expect(urlaubSaisieFestAn()).toBe(MODUS === "EIN");
    });

    // ============================================================
    //  0 — LA GARDE DE SOURCE : le banc joue bien ce que les écrans font.
    // ============================================================
    describe(`[${MODUS}] banc congés · 0 · les écrans calculent comme le banc les rejoue`, () => {
      it("Verwaltung (tableau + fiche) et Lohn : urlaubAnspruchAnzeige / urlaubRestAnzeige", () => {
        const VB = lis("../components/VerwaltungBereich.jsx");
        expect(VB).toContain("const anzJahr = urlaubKontoAnzeige(kRoh, now);");
        expect(VB).toContain("const anspr = urlaubAnspruchAnzeige(k, std);");
        expect(VB).toContain("urlaubRestAnzeige(k, now, std, belegt);   // R29A-9");
        expect(VB).toContain("const anz = urlaubAnspruchAnzeige(k, std);");
        expect(VB).toContain("anspruch: anspruchZumSpeichern(entwurf.anspruch, entwurf.std)");
        const ROLES = lis("../../../lib/roles.js");
        expect(ROLES).toMatch(/lohn:\[[^\n]*"urlaubverw"\]/);
      });
      it("app MA (Stunden.jsx) et ancien écran (App.jsx) : même composition", () => {
        const ST = lis("../../maDesign2/stunden/Stunden.jsx");
        expect(ST).toContain("const anz = urlaubAnspruchAnzeige(konto, stdJ);");
        expect(ST).toContain("const restA = urlaubRestAnzeige(konto, now, stdJ, belegtU);");
        expect(lis("../../maDesign2/mq.js")).toMatch(/stunden: true/);
        const APP = lis("../../../legacy/App.jsx");
        expect(APP).toContain("const anz=urlaubAnspruchAnzeige(konto,stdJ);");
        expect(APP).toContain("const restA=urlaubRestAnzeige(konto,now,stdJ,belegtU);");
      });
    });

    // ============================================================
    //  CAS EXACT DU PROPRIÉTAIRE
    // ============================================================
    describe(`[${MODUS}] banc congés · CAS EXACT · Verwaltung saisit 24, 2 jours demandés`, () => {
      it("genehmigt → reste 22 partout (Verwaltung, Lohn, fiche MA, app MA)", async () => {
        await formularSpeichern(24, VERWALTUNG);
        expect(await partout()).toEqual(ueberall(24, 24));
        await entscheiden("eingereicht", "genehmigt");
        expect(await partout({ antraege: [antrag("genehmigt")] })).toEqual(ueberall(24, 22));
      });

      it("Lohn · la carte de l'Antrag annonce 24 → 22 avant de décider", async () => {
        await formularSpeichern(24, VERWALTUNG);
        const k = await kontoLesen();
        const v = urlaubGenehmigungVorschau({ antrag: antrag("eingereicht"), konto: k,
          standard: urlaubAnspruchStandardFest(MA), feiertage: feiertageZeitraum(SD, VON, BIS),
          belegtDurch: belegtFuer(k, { antraege: [antrag("eingereicht")] }) });
        expect({ vorher: v.vorher, tage: v.tage, nachher: v.nachher }).toEqual({ vorher: 24, tage: 2, nachher: 22 });
      });

      it("variante · abgelehnt → reste 24 partout", async () => {
        await formularSpeichern(24, VERWALTUNG);
        await entscheiden("eingereicht", "abgelehnt");
        expect(await partout({ antraege: [antrag("abgelehnt")] })).toEqual(ueberall(24, 24));
      });

      it("variante · genehmigt puis storniert → reste 24 partout", async () => {
        await formularSpeichern(24, VERWALTUNG);
        await entscheiden("eingereicht", "genehmigt");
        expect(await partout({ antraege: [antrag("genehmigt")] })).toEqual(ueberall(24, 22));
        await entscheiden("genehmigt", "storniert", VERWALTUNG, "MA-Test storniert");
        expect(await partout({ antraege: [antrag("storniert")] })).toEqual(ueberall(24, 24));
      });

      it("variante · la Verwaltung corrige à 26 après la demande genehmigt → reste 24 partout", async () => {
        await formularSpeichern(24, VERWALTUNG);
        await entscheiden("eingereicht", "genehmigt");
        await formularSpeichern(26, VERWALTUNG);
        expect(await partout({ antraege: [antrag("genehmigt")] })).toEqual(ueberall(26, 24));
      });
    });

    // ============================================================
    //  RÈGLE ① — LE DROIT AFFICHÉ EST LE NOMBRE SAISI
    // ============================================================
    describe(`[${MODUS}] banc congés · règle ① · le droit affiché = la saisie`, () => {
      it("Verwaltung saisit 24 pour un MA sans contrat réglé → 24 partout", async () => {
        neuerMa({ vertrag: undefined });
        await formularSpeichern(24, VERWALTUNG);
        expect(await partout()).toEqual(ueberall(24, 24));
      });

      it("Verwaltung saisit 30 pour un Teilzeit (défaut 12) → 30 partout", async () => {
        neuerMa({ vertrag: "teilzeit_80" });
        await formularSpeichern(30, VERWALTUNG);
        expect(await partout()).toEqual(ueberall(30, 30));
      });

      it("Lohnmanager saisit 26 dans le formulaire Urlaub → 26 partout", async () => {
        await formularSpeichern(26, LOHN);
        expect(await partout()).toEqual(ueberall(26, 26));
      });

      it("Lohnmanager saisit « Urlaub/J. » 26 dans la fiche (bueroPersonal) → 26 partout", async () => {
        await ficheDurchLohn({ urlaubTage: "26" });
        expect(await partout()).toEqual(ueberall(26, 26));
      });

      it("Eintritt en cours d'année (01.07) : saisi 24 → droit 24, aucun prorata", async () => {
        neuerMa({ eintritt: "2026-07-01" });
        await formularSpeichern(24, VERWALTUNG);
        expect(await partout()).toEqual(ueberall(24, 24));
        await entscheiden("eingereicht", "genehmigt");
        expect(await partout({ antraege: [antrag("genehmigt")] })).toEqual(ueberall(24, 22));
      });

      it("Austritt en cours d'année (15.12) : saisi 24 → droit 24, aucun prorata", async () => {
        neuerMa({ eintritt: "2020-01-01", austritt: "2026-12-15" });
        await formularSpeichern(24, VERWALTUNG);
        expect(await partout()).toEqual(ueberall(24, 24));
        await entscheiden("eingereicht", "genehmigt");
        expect(await partout({ antraege: [antrag("genehmigt")] })).toEqual(ueberall(24, 22));
      });

      it("Eintritt ET Austritt dans l'année, saisie par la fiche du Lohnmanager (Urlaub/J. 24) → 24, aucun prorata", async () => {
        neuerMa({ vertrag: undefined, eintritt: "2026-04-01", austritt: "2026-12-15" });
        await ficheDurchLohn({ urlaubTage: "24", eintritt: "2026-04-01", austritt: "2026-12-15" });
        expect(await partout()).toEqual(ueberall(24, 24));
      });

      it(MODUS === "AUS"
        ? "AUS : comportement prod (faute connue) — Verwaltung saisit 24 (Vollzeit), le contrat passe à Teilzeit → le droit tombe à 12"
        : "EIN : Verwaltung saisit 24 (Vollzeit), puis le contrat passe à Teilzeit → le droit saisi reste 24", async () => {
        expect(urlaubSaisieFestAn()).toBe(MODUS === "EIN");
        await formularSpeichern(24, VERWALTUNG);
        expect(await partout()).toEqual(ueberall(24, 24));
        ficheAendern({ vertrag: "teilzeit_80" });   // changement de contrat, personne ne retape le droit
        expect(await partout()).toEqual(MODUS === "AUS" ? ueberall(12, 12) : ueberall(24, 24));
      });

      it(MODUS === "AUS" ? "rien saisi, Eintritt au 01.07 : le défaut du contrat n'est pas proratisé (Vollzeit 24)"
        : "EIN (décision 12.11) : rien saisi, Eintritt au 01.07 → « nicht erfasst » / « — » partout, aucun 24 du contrat", async () => {   // RÉÉCRITURE DÉCLARÉE : sous EIN l'attente était 24/24
        neuerMa({ eintritt: "2026-07-01" }); expect(urlaubAnspruchStandardFest(MA)).toBe(MODUS === "AUS" ? urlaubsAnspruchStandard(MA) : null);
        expect(await partout()).toEqual(MODUS === "AUS" ? ueberall(24, 24) : ueberall(null, null));
      });

      it("une absence « Unbezahlt frei » ne réduit ni le droit ni le reste sur les quatre écrans", async () => {
        await formularSpeichern(24, VERWALTUNG);
        const u = { id: "U-TEST-UNB", typ: "urlaub", art: "Unbezahlt frei", name: MA.name, maId: MA.id,
          von: "2026-11-16", bis: "2026-11-20", status: "eingereicht" };
        setVerlaufAkteur(VERWALTUNG);
        await abwesenheitWirkung({ vorher: u, nachher: { ...u, status: "genehmigt" }, data: DATA, akteur: VERWALTUNG.name });
        expect(await partout({ antraege: [{ ...u, status: "genehmigt" }] })).toEqual(ueberall(24, 24));
      });
    });

    // ============================================================
    //  RÈGLE ② — LE RESTE = DROIT − JOURS GENEHMIGT
    // ============================================================
    describe(`[${MODUS}] banc congés · règle ② · reste = droit − jours genehmigt`, () => {
      it("une demande seulement eingereicht ne compte pas → 24", async () => {
        await formularSpeichern(24, VERWALTUNG);
        expect(await partout({ antraege: [antrag("eingereicht")] })).toEqual(ueberall(24, 24));
      });

      it("le Lohnmanager accorde la demande → 22 partout", async () => {
        await formularSpeichern(24, VERWALTUNG);
        await entscheiden("eingereicht", "genehmigt", LOHN);
        expect(await partout({ antraege: [antrag("genehmigt")] })).toEqual(ueberall(24, 22));
      });

      it("le Lohnmanager storniert la demande accordée → 24 partout", async () => {
        await formularSpeichern(24, VERWALTUNG);
        await entscheiden("eingereicht", "genehmigt", LOHN);
        await entscheiden("genehmigt", "storniert", LOHN, "MA-Test storniert");
        expect(await partout({ antraege: [antrag("storniert")] })).toEqual(ueberall(24, 24));
      });

      it("demi-journée : la demande d'Urlaub n'a AUCUN champ demi-journée (l'app ne la connaît pas côté Antrag)", () => {
        // La recherche « halb » dans les portes de l'Antrag et du compte : rien.
        for (const f of ["../../abwesenheit/wirkung.js", "../../abwesenheit/urlaubGenehmigung.js",
          "../../antraege/logic.js"]) expect(lis(f)).not.toMatch(/\bhalb/i);
        // urlaubVerbuchen (repository.js:2190) compte des jours ouvrés ENTIERS.
        expect(lis("../repository.js")).toMatch(/async urlaubVerbuchen\(\{ maId, antragId, von, bis, akteur, art = null, feiertage = \[\]/);   // fix congés : la porte prend aussi `halb` (Büro-Kalender) — l'Antrag, lui, n'en a toujours pas
      });

      it(MODUS === "AUS"
        ? "AUS : comportement prod (faute connue) — demi-journée « Urlaub ½ » du Büro-Kalender : le reste ne bouge pas (24)"
        : "EIN : demi-journée : le Büro-Kalender du Lohn connaît « Urlaub ½ » → le reste doit perdre 0,5 (24 → 23,5)", async () => {
        expect(urlaubSaisieFestAn()).toBe(MODUS === "EIN");
        await formularSpeichern(24, VERWALTUNG);
        // Le Lohnmanager clique « Urlaub », demi-journée, le 25.11 (lohn/bueroKalender.js:253).
        let kal = kalenderVorschlag({ ma: MA, konfigMa: { modus: "stunden", stundenTag: 8 }, monat: "2026-11", sd: SD });
        kal = ausnahmeSetzen(kal, "2026-11-25", "urlaub", { halb: true });
        expect(kal.tage.find((t) => t.datum === "2026-11-25")).toMatchObject({ art: "urlaub", halb: true, stunden: 4 });
        await kalenderUebernehmen(kal);
        const buero = (await bueroRepository.liste()).map((e) => ({ ...e, geprueft: true }));
        expect(await partout({ buero })).toEqual(MODUS === "AUS" ? ueberall(24, 24) : ueberall(24, 23.5));
      });
    });

    // ============================================================
    //  RÈGLE ③ — UNE CORRECTION CHANGE LE RESTE TOUT DE SUITE
    // ============================================================
    describe(`[${MODUS}] banc congés · règle ③ · la correction se voit tout de suite`, () => {
      it("Verwaltung : 24 → 26 après 2 jours genehmigt → 24 partout", async () => {
        await formularSpeichern(24, VERWALTUNG);
        await entscheiden("eingereicht", "genehmigt");
        await formularSpeichern(26, VERWALTUNG);
        expect(await partout({ antraege: [antrag("genehmigt")] })).toEqual(ueberall(26, 24));
      });

      it("Lohnmanager (formulaire Urlaub) : 24 → 26 après 2 jours genehmigt → 24 partout", async () => {
        await formularSpeichern(24, VERWALTUNG);
        await entscheiden("eingereicht", "genehmigt");
        await formularSpeichern(26, LOHN);
        expect(await partout({ antraege: [antrag("genehmigt")] })).toEqual(ueberall(26, 24));
      });

      it("Verwaltung corrige vers le bas : 24 → 20 après 2 jours genehmigt → 18 partout", async () => {
        await formularSpeichern(24, VERWALTUNG);
        await entscheiden("eingereicht", "genehmigt");
        await formularSpeichern(20, VERWALTUNG);
        expect(await partout({ antraege: [antrag("genehmigt")] })).toEqual(ueberall(20, 18));
      });

      it("Lohnmanager (fiche « Urlaub/J. ») corrige 24 → 26 après la demande, MA Vollzeit → 24 partout", async () => {
        await formularSpeichern(24, VERWALTUNG);
        await entscheiden("eingereicht", "genehmigt");
        await ficheDurchLohn({ urlaubTage: "26" });
        expect(await partout({ antraege: [antrag("genehmigt")] })).toEqual(ueberall(26, 24));
      });

      it(MODUS === "AUS"
        ? "AUS : comportement prod (faute connue) — Lohnmanager (fiche « Urlaub/J. ») corrige 24 → 26 après la demande, MA Teilzeit → droit 24, reste 22 inchangés"
        : "EIN : Lohnmanager (fiche « Urlaub/J. ») corrige 24 → 26 après la demande, MA Teilzeit → 24 partout", async () => {
        expect(urlaubSaisieFestAn()).toBe(MODUS === "EIN");
        neuerMa({ vertrag: "teilzeit_80" });
        await formularSpeichern(24, VERWALTUNG);
        await entscheiden("eingereicht", "genehmigt");
        await ficheDurchLohn({ urlaubTage: "26" });
        expect(await partout({ antraege: [antrag("genehmigt")] })).toEqual(MODUS === "AUS" ? ueberall(24, 22) : ueberall(26, 24));
      });

      it("Verwaltung corrige APRÈS la fiche du Lohnmanager (26 → 24) → 22 partout", async () => {
        await ficheDurchLohn({ urlaubTage: "26" });
        await entscheiden("eingereicht", "genehmigt");
        await formularSpeichern(24, VERWALTUNG);
        expect(await partout({ antraege: [antrag("genehmigt")] })).toEqual(ueberall(24, 22));
      });
    });
  });
}
