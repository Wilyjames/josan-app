// ============================================================
//  05.09.2026 — BANC DE SCÉNARIO · S40 « Der Monat schließt über den Männern ».
//
//  CE QUI A ÉTÉ MESURÉ À L'ÉCRAN (lauf du 05.09, sonde `s40-jouer`), et qui
//  s'est révélé un ROUGE D'INSTRUMENT, pas un défaut de l'app :
//
//   ① « aucun bouton Freigeben parmi 63 boutons lus »
//   ② « aucun bouton Monat schließen / Monat abschließen »
//        → la sonde était sur l'entrée de menu `lohnmonat` (« Lohn-Monat »),
//          l'écran de paie V1 (legacy/App.jsx l.9391, segments « Alle
//          Mitarbeiter / Mitarbeiter-Verlauf / Zuschläge & Feiertage »,
//          bouton « LO setzen ✓ » par jour). Les deux portes du scénario
//          vivent sur `lohnauto` (« Lohn (automatisch)», App.jsx l.2498 →
//          `LohnBereich`) : la Freigabe par salarié (l.678-682) et le
//          panneau `MonatsAbschluss` (l.633). LES TROIS ENTRÉES DE PAIE
//          RESTENT — c'est le n°60 du 04.08 (le propriétaire : « restaure tout ..
//          meme les menu lohn d avant .. tout les 3 menu lohn d avant »).
//          Ce banc fixe donc SUR QUEL ÉCRAN les portes se trouvent, pour
//          qu'aucune mesure ne les cherche plus ailleurs.
//
//   ③ « entrée Leistungsnachweise absente du groupe PLANUNG »
//        → la sonde avait basculé sur le profil Verwaltung à l'acte (2) et
//          n'était jamais revenue sur Administrator. `DISPO_ALLOW.verwaltung`
//          ne porte pas « ln » : l'absence était la GARDE DE RÔLE qui fait
//          son travail, pas un écran manquant.
//
//  Le banc ne prouve rien sur des chiffres du sol P-A2-* (troupe de S21-S39,
//  hors de ce lot) : il prouve que les portes du tableau d'impact S40 sont
//  rendues, pour le rôle nommé, sur l'écran nommé.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo } from "../../../lib/storage.js";
import { queryClient } from "../../../data/queryClient.js";
import { setActiveLang } from "../../../i18n.js";
import { DISPO_ALLOW } from "../../../lib/roles.js";
import { LOHN_FREIGABE_QK } from "../repository.js";
import { LOHN_KONFIG_DEF } from "../logic.js";
import { emptyBlock } from "../../../lib/woche.js";
import LohnBereich from "../components/LohnBereich.jsx";

const MA = "ma-s40";
const MONAT = "2026-08";
const MONTAG = "2026-08-24T00:00:00.000Z";
const SD = { mitarbeiter: [{ id: MA, name: "P-KETTE-S40 Muster" }], loehne: { [MA]: { satz: 18 } } };

function woche() {
  const b = emptyBlock();
  b.addr = "BS-KETTE-S40";
  for (let d = 0; d < 5; d++) {
    b.titles[d] = "BS-KETTE-S40";
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "DB Netz", anr: "A-2403" };
  }
  b.pers = [{ perDay: Array(7).fill(null).map((_, d) => ({
    funktion: d < 5 ? "150 SA" : "", gemeldet: d < 5 ? "P-KETTE-S40 Muster" : "",
    abgerechnet: "", auto: "" })) }];
  return { tag: "24.08-30.08", monday: MONTAG, blocks: [b] };
}

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  setActiveLang("de");
  queryClient.clear();
});

// Le rendu serveur ne joue aucune requête : les trois lectures dont l'écran a
// besoin sont posées à la main, comme dans `agenten-bauB-lohn-freigabe`.
// `["abschluss", MONAT]` à `null` = un mois OUVERT et connu — sans elle,
// `MonatsAbschluss` rend `null` (`if (laedt) return null`) et le panneau du
// scénario ne serait pas jugé du tout.
const rendre = (drole) => {
  queryClient.setQueryData(["lohn", "konfig"], { ...LOHN_KONFIG_DEF, nurBestaetigt: false });
  queryClient.setQueryData(LOHN_FREIGABE_QK, {});
  queryClient.setQueryData(["abschluss", MONAT], null);
  return renderToStaticMarkup(createElement(
    QueryClientProvider, { client: queryClient },
    createElement(LohnBereich, {
      data: { weeks: [woche()], stammdaten: SD },
      ist: {}, setStammdaten: () => {}, toast: () => {}, drole, goto: () => {},
    })));
};

describe("S40 ① et ② — les deux portes du mois sont sur l'écran « Lohn (automatisch) »", () => {
  it("la Lohnbuchhaltung voit la Freigabe PAR SALARIÉ sur la ligne de l'homme", () => {
    const html = rendre("lohn");
    expect(html, "la ligne de l'homme est rendue").toContain("P-KETTE-S40 Muster");
    expect(html, "la porte du scénario S40 (10 h 00 : les Freigaben une par une)")
      .toContain("Lohn freigeben");
  });

  it("le panneau MONATSABSCHLUSS est rendu, avec sa porte de clôture", () => {
    const html = rendre("lohn");
    expect(html, "le panneau du 11 h 00 est sur le MÊME écran que les chiffres")
      .toContain("MONATSABSCHLUSS");
    expect(html, "la clôture s'offre — prête ou « trotzdem »")
      .toMatch(/Monat schließen|Trotzdem schließen/);
  });

  it("LES DEUX PORTES VOYAGENT ENSEMBLE : un seul écran les porte toutes les deux", () => {
    const html = rendre("lohn");
    const aFreigabe = html.includes("Lohn freigeben");
    const aAbschluss = /Monat schließen|Trotzdem schließen/.test(html);
    expect([aFreigabe, aAbschluss],
      "la mesure du 05.09 les cherchait sur `lohnmonat` (V1) : elles sont sur `lohnauto`")
      .toEqual([true, true]);
    // Le témoin de la garde ci-dessous : ici, le BOUTON de clôture est bien là.
    expect(html).toMatch(/data-anker="lohn-abschluss-(?:schliessen|erzwungen)"/);
  });

  it("un rôle sans le domaine ne voit NI la Freigabe NI la clôture — la garde tient", () => {
    const html = rendre("verwaltung");
    expect(html, "la ligne se LIT quand même").toContain("P-KETTE-S40 Muster");
    expect(html).not.toContain("Lohn freigeben");
    // AUD-D16-G5-002 (04.11.2026) : le Prüfassistent NOMME désormais le bouton
    // dans sa phrase (« nur erzwungen („Trotzdem schließen“) ») — un texte lu,
    // pas une porte. La garde porte sur les BOUTONS de clôture : aucun.
    expect(html).not.toMatch(/data-anker="lohn-abschluss-(?:schliessen|erzwungen)"/);
    expect(html).not.toMatch(/🔒 (?:Monat schließen|Trotzdem schließen)<\/button>/);
  });
});

describe("S40 — les entrées de menu que la mesure a confondues", () => {
  it("la Lohnbuchhaltung atteint LES DEUX écrans de paie — seul « lohnauto » porte les portes", () => {
    expect(DISPO_ALLOW.lohn, "l'écran automatique, celui du scénario").toContain("lohnauto");
    expect(DISPO_ALLOW.lohn, "l'écran V1, gardé par le n°60 du 04.08").toContain("lohnmonat");
  });

  it("③ « Leistungsnachweise » est bien à l'Administrator, et refusé à la Verwaltung", () => {
    expect(DISPO_ALLOW.master, "l'Administrator atteint le LN").toContain("ln");
    expect(DISPO_ALLOW.chefin).toContain("ln");
    expect(DISPO_ALLOW.lnb, "c'est son écran d'atterrissage").toContain("ln");
    expect(DISPO_ALLOW.verwaltung,
      "l'absence lue le 05.09 est la garde de rôle, pas un écran manquant").not.toContain("ln");
  });
});
