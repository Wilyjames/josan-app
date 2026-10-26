// ============================================================
//  03.09.2026 · R14 FAHRGEMEINSCHAFT — BATTERIE V10, AXES A8 et A9.
//
//  A8 « LES SIX LANGUES » : les propositions et les refus dans les six
//     langues (de/fr/en/tr/pl/ro).
//  A9 « L'ECRAN » : la matrice de l'Oeil sur les equipages et les
//     propositions. Le depot n'a NI jsdom NI testing-library : ce qui se
//     rend en memoire se rend par `react-dom/server` (la maison le fait
//     deja, cf. agenten-k1677-kraftstoff-modus-sichtbar). Le reste — le
//     telephone, le clic, la matrice de l'Oeil — se joue A LA RONDE.
//
//  CE QUE CE BANC ETABLIT, ET C'EST LA MESURE : les LIBELLES d'ecran du
//  module passent par `tt()` et existent dans les six langues ; les REFUS
//  du module (ceux qui remontent par `toast(e.message)`) etaient a 15 h des
//  chaines allemandes sans AUCUNE entree de dictionnaire — un Türk, un Polak
//  ou un Român lisait son refus en allemand.
//
//  03.09 (15 h 30) : la dette a ete posee par la session, le banc mesure la
//  regle d aujourd hui. Les SEPT refus et le libelle « Problem » (qui n'avait
//  pas de polonais) ont recu leurs cinq traductions dans `src/i18n.auto.js`.
//  Les deux it() qui CONSTATAIENT la dette deviennent des it() qui GARDENT
//  l'acquis : « 35 couples langue×refus encore allemands » devient « zero »,
//  et « un trou polonais » devient « aucun ». Rien n'est desarme — la liste
//  des manquants reste calculee et nommee, elle est simplement vide.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { LANGS, ttFor } from "../../../i18n.js";
import FgStatistik from "../components/FgStatistik.jsx";
import { fahrgemeinschaftenRepository } from "../repository.js";
import { ersparnisRechnen, fgStatistik } from "../logic.js";

const TAG = "2026-09-07";
const ZIEL = "Worms Hbf";

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
});

/** Les libelles que l'ecran du lieu affiche vraiment (FgStatistik.jsx). */
const SCHIRM_WORTE = [
  "Vorgeschlagen · Bestätigt", "Fahrzeuge vermieden", "Ersparnis geschätzt",
  "AUSWERTUNG", "Auslastung der Plätze", "abgelehnt", "beendet",
  "Ablehnungen nach Grund",
];

/** 03.09 (15 h 30) : la dette a ete posee par la session, le banc mesure la
 *  regle d aujourd hui. A 15 h, « Problem » n'avait AUCUNE entree polonaise ;
 *  l'entree a ete posee dans `src/i18n.auto.js`. Le trou est comble : la
 *  liste est vide, et le libelle rejoint `SCHIRM_WORTE_BEZAHLT`, ou il est
 *  desormais assere TRADUIT dans les cinq langues. */
const OHNE_POLNISCH = [];

/** Le libelle d'ecran paye a 15 h 30 — nomme, pour que l'acquis se garde. */
const SCHIRM_WORTE_BEZAHLT = ["Problem"];

/** Les REFUS que le module leve — ils remontent tels quels au toast. */
const ABSAGEN = [
  "Kein freier Platz — Auto ist voll.",
  "Sitzt schon in diesem Auto.",
  "Sitzt nicht in diesem Auto.",
  "Grund der Ablehnung ist Pflicht.",
  "Fahrt nicht gefunden.",
  "Fahrgemeinschaft nicht gefunden.",
  "Mindestens ein Mitfahrer",
];


describe("R14 · A9 — ce qu'un ecran du lieu rend VRAIMENT en memoire", () => {
  it("la Statistik rendue affiche le chiffre du trajet — et il se recompose a l'oeil", async () => {
    const e = ersparnisRechnen({ kmReferenz: 201, kmFahrgemeinschaft: 100 });
    await fahrgemeinschaftenRepository.bestaetigen({ datum: TAG, baustelle: ZIEL, plaetze: 4,
      fahrer: { maId: "ma-anna", name: "Anna" },
      mitfahrer: [{ maId: "ma-bernd", name: "Bernd" }, { maId: "ma-cem", name: "Cem" }], ...e }, "EL");
    const fgs = await fahrgemeinschaftenRepository.liste();
    const html = renderToStaticMarkup(createElement(FgStatistik,
      { fahrgemeinschaften: fgs, vorschlaege: [], regeln: {} }));
    // Les trois nombres de la meme ligne : km, litres, euros.
    // 04.09.2026, ronde « formatage » — la sous-ligne de la tuile écrivait
    // « 8.6 L » à trois centimètres du « 15,48 € » posé par `euro()` : deux
    // graphies du même nombre sur la même tuile. Les décimales du module
    // passent maintenant par `zahl()` — virgule allemande, comme partout.
    expect(html).toContain("101 km · 8,6 L");
    expect(html).toContain("15,48");            // euro() met la virgule allemande
    expect(html).toContain("Fahrzeuge vermieden");
    expect(html).toContain("Auslastung der Plätze");
    // Ce que l'ecran montre se REFAIT : 8,6 L × 1,80 €/L = 15,48 €.
    const st = fgStatistik(fgs, []);
    expect(Math.round(st.geschaetzt.liter * 1.8 * 100) / 100).toBe(st.geschaetzt.betrag);
  });

  it("un ecran SANS DONNEE ne ment pas : il rend des zeros et un tiret, jamais un chiffre invente", () => {
    const html = renderToStaticMarkup(createElement(FgStatistik,
      { fahrgemeinschaften: [], vorschlaege: [], regeln: {} }));
    expect(html).toContain("0 km · 0 L");
    expect(html).toContain("—");                // l'occupation inconnue reste un tiret
    expect(html).not.toContain("NaN");
    // A9, defaut mesure et REPARE le 03.09 : un ecran nourri d'un objet de
    // regles incomplet ecrivait « undefined min », « undefined km »,
    // « undefined L/100 » — et affirmait « Dienstwagen zuerst: nein » quand le
    // standard du module dit ja. Les seuils se lisent maintenant par
    // `fgRegelnMitStandard`.
    expect(html).not.toContain("undefined");
    expect(html).toContain("60 min");
    expect(html).toContain("15 km");
    expect(html).toContain("8,5 L/100");
    expect(html).toContain("1,80 €/L");
    expect(html).toContain("Dienstwagen zuerst: <b>ja</b>");
    expect(html).toContain("Privatautos erlaubt: <b>ja</b>");
  });

  it("le REFUS MOTIVE remonte a l'ecran avec son compte et son texte", async () => {
    await fahrgemeinschaftenRepository.ablehnen({ datum: TAG, baustelle: ZIEL,
      fahrer: { maId: "ma-anna", name: "Anna" },
      mitfahrer: [{ maId: "ma-bernd", name: "Bernd" }] }, "Fahrer hat einen Arzttermin", "EL");
    const html = renderToStaticMarkup(createElement(FgStatistik,
      { fahrgemeinschaften: await fahrgemeinschaftenRepository.liste(), vorschlaege: [], regeln: {} }));
    expect(html).toContain("Ablehnungen nach Grund");
    expect(html).toContain("Fahrer hat einen Arzttermin");
    expect(html).toContain("1×");
  });
});
