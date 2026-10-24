// ============================================================
//  SIM5 · T10 — « DEINE LAGE » DU MITARBEITER : SEULS LES INSTRUMENTS QUI
//  ONT UNE SOURCE POUR SON RÔLE.
//
//  L'ÉCRAN FAUTIF (24.10.2026, vue Mitarbeiter, bloc « Deine Lage ») alignait
//  SEPT jetons, dont quatre qui ne mesuraient rien : « Zwilling nicht
//  gemessen », « Erfahrung nicht gemessen », « Kette nicht gemessen »,
//  « Radar nicht gemessen », suivis d'une ligne d'excuse — « Zwilling,
//  Erfahrung, Kette, Radar · Für Mitarbeiter gibt es dafür noch keine
//  Quelle. » Quatre promesses vides et une excuse : la personne lisait ce que
//  l'app NE SAIT PAS d'elle, à côté de ce qu'elle sait.
//
//  LA DÉCISION (phase 1) : dans la vue Mitarbeiter, un instrument SANS SOURCE
//  POUR SON RÔLE ne se montre pas. La liste n'est pas écrite ici : c'est
//  celle que `lageMitarbeiter` DÉCLARE elle-même sans source
//  (`grund === OHNE_QUELLE`, lib/smart/lageMitarbeiter.js:151). Construire ces
//  sources est la phase 2 ; ce banc ne la préjuge pas.
//
//  CE BANC TIENT :
//   ① vue Mitarbeiter : AUCUN jeton « nicht gemessen », AUCUNE ligne
//     « noch keine Quelle » — ni ligne d'excuse du tout ;
//   ② les instruments MESURABLES (Vorschau, Assistent, Kompass) restent, avec
//     leur nombre : la règle retranche, elle n'efface pas ;
//   ③ GARDE-FOU : la vue de bureau (ex. « master ») garde sa rangée ENTIÈRE,
//     ses sept dimensions et ses dimensions muettes avec leur raison.
//
//  MONDE INVENTÉ (« … Muster »). AUCUNE ÉCRITURE, AUCUN RÉSEAU.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import LageMitarbeiter from "../modules/smart/components/LageMitarbeiter.jsx";
import Lage from "../modules/smart/components/Lage.jsx";
import { lageMitarbeiter, OHNE_QUELLE, LAGE_DIMENSIONEN } from "../lib/smart/lageMitarbeiter.js";
import { lageFuer } from "../lib/smart/lage.js";
import { weltFuerKoordination } from "../modules/koordination/sichten.js";
import { nichtErhaltenSchluessel, materialNichtErhaltenQuelle } from "../modules/material/nichterhalten.js";

const rendu = (C, props) => renderToStaticMarkup(createElement(C, props));

// La table de l'hôte, au format de `lib/smart/dimensionen.js` (id, wort, ic, satz).
const TABELLE = LAGE_DIMENSIONEN.map((id) => ({
  id, wort: id[0].toUpperCase() + id.slice(1), ic: "◆", satz: "Satz " + id,
}));
const ORT = "Musterstadt Hbf";
const SAKRA = "Erika Muster";
const LUNDI = new Date("2026-10-05T00:00:00");
const DIENSTAG_MORGEN = new Date("2026-10-06T08:00:00");
const LEER = {};
const tage = (fn) => Array.from({ length: 7 }, (_, d) => fn(d));
const DATA = { weeks: [{
  tag: "2026-W41", monday: LUNDI,
  blocks: [{
    titles: tage((d) => (d === 3 ? ORT : "")),
    days: tage((d) => (d === 3 ? { uhrzeit: "22:00-06:00", kunde: "InfraGo", anr: "A-1" } : LEER)),
    pers: [{ perDay: tage((d) => (d === 3 ? { gemeldet: SAKRA, funktion: "150 SA" } : LEER)) }],
  }],
}] };
/** Une file LUE : un « Nicht erhalten » signalé sur SA Schicht du jeudi. */
const WELT = (() => {
  const m = { weekTag: "2026-W41", block: "0", tag: "3", datum: "2026-10-08",
    beginn: "2026-10-08T22:00:00.000Z", baustelle: ORT, artikel: "GSM-R-Gerät",
    artikelId: "inv-gsmr", person: SAKRA, eigentum: "josan", firma: null,
    gemeldetAm: "2026-10-06T07:00:00.000Z", gemeldetVon: SAKRA,
    id: "m-1", schluessel: null, zurueckgezogen: false };
  return weltFuerKoordination({ jetzt: "2026-10-06T08:00:00.000Z",
    nichtErhaltenGemeldet: materialNichtErhaltenQuelle([{ ...m, schluessel: nichtErhaltenSchluessel(m) }], []) });
})();

//  TOUTES les sources du Mitarbeiter sont LUES ici (plan, file, pièces,
//  ordres) : ce qui reste muet ne l'est donc QUE faute de source pour son
//  rôle — exactement ce que la décision retranche.
const LAGE_MA = lageMitarbeiter({ data: DATA, person: { name: SAKRA, maId: "" },
  jetzt: DIENSTAG_MORGEN, welt: WELT, dossiers: [], auftraege: [] });
const HTML_MA = rendu(LageMitarbeiter, { lage: LAGE_MA, dimensionen: TABELLE });

const OHNE = LAGE_DIMENSIONEN.filter((id) => {
  const d = LAGE_MA.dimensionen.find((x) => x.id === id);
  return d && !d.gemessen && d.grund === OHNE_QUELLE;
});
const MIT = LAGE_DIMENSIONEN.filter((id) => !OHNE.includes(id));

describe("SIM5 T10 · ① la vue Mitarbeiter ne montre plus ce qu'elle ne mesure pas", () => {
  it("TÉMOIN : le calcul déclare bien quatre instruments sans source MA", () => {
    expect(OHNE).toEqual(["zwilling", "erfahrung", "kette", "radar"]);
  });

  it("aucun jeton « nicht gemessen » dans « Deine Lage »", () => {
    expect(HTML_MA, "un jeton muet reste à l'écran").not.toContain("nicht gemessen");
    expect(HTML_MA, "la classe du jeton muet est encore peinte").not.toContain("lma-d-stumm");
  });

  it("aucune ligne d'excuse : ni « noch keine Quelle », ni ligne de raison du tout", () => {
    expect(HTML_MA).not.toContain(OHNE_QUELLE);
    expect(HTML_MA).not.toContain("noch keine Quelle");
    expect(HTML_MA, "la ligne de raison est encore rendue").not.toContain('data-anker="lage-ma-grund"');
  });

  it("les quatre instruments sans source MA ne sont plus dans la rangée", () => {
    for (const id of OHNE) {
      expect(HTML_MA, `« ${id} » se montre encore`).not.toContain(`data-dimension="${id}"`);
    }
  });
});

describe("SIM5 T10 · ② les instruments mesurables restent, avec leur nombre", () => {
  it("Vorschau, Assistent et Kompass gardent leur jeton", () => {
    expect(MIT).toEqual(["vorschau", "assistent", "kompass"]);
    for (const id of MIT) {
      expect(HTML_MA, `« ${id} » a disparu`).toContain(`data-dimension="${id}"`);
    }
    expect((HTML_MA.match(/data-anker="lage-ma-dimension"/g) || []).length).toBe(MIT.length);
  });

  it("leur mot vient de la table de l'hôte, et le nombre se pose à côté", () => {
    for (const id of MIT) expect(HTML_MA).toContain(">" + id[0].toUpperCase() + id.slice(1) + "<");
    expect(HTML_MA, "un compte mesuré doit se lire").toMatch(/lma-d-z">\d/);
  });

  it("les trois horizons restent, intacts", () => {
    expect((HTML_MA.match(/data-anker="lage-ma-horizont"/g) || []).length).toBe(3);
    for (const id of ["heute", "woche", "monat"]) expect(HTML_MA).toContain(`data-horizont="${id}"`);
  });
});

describe("SIM5 T10 · ③ GARDE-FOU : la vue de bureau ne change pas", () => {
  const JETZT = "2026-10-06T08:00:00.000Z";
  const LAGE_BUERO = lageFuer("master", null, { jetzt: JETZT });
  const HTML_BUERO = rendu(Lage, { lage: LAGE_BUERO, drole: "master", name: "W. Muster", jetzt: JETZT });

  it("les sept dimensions restent rendues pour « master »", () => {
    expect((HTML_BUERO.match(/data-anker="lage\.dimension"/g) || []).length).toBe(7);
    for (const id of LAGE_DIMENSIONEN) expect(HTML_BUERO).toContain(`data-dimension="${id}"`);
  });

  it("une dimension muette garde son mot ET sa raison au bureau", () => {
    expect(HTML_BUERO).toContain('data-anker="lage.dimension.stumm"');
    expect(HTML_BUERO).toContain("nicht gemessen");
    expect(HTML_BUERO, "la raison se lit en clair au bureau").toContain("lage-dim-grund");
  });
});
