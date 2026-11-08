// ============================================================
//  BANC — SCÉNARIO TERRAIN S76, BORD (3)
//  « F5 après changement de période : la période choisie est mémorisée,
//    pas remise à `jahr` »
//  (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md §S76, « Les bords joués »)
//
//  CE QUI EST TOMBÉ À L'ÉCRAN (mesure SCHIRM du 04.09.2026, reproduite deux
//  fois) : STATISTIK > Rentabilität je Baustelle, rôle Statistiker. Le
//  PeriodSwitch bascule bien « Jahr » → « Woche » au clic ; après F5 l'écran
//  se rouvre sur « Jahr ». Ana lisait alors des chiffres d'une AUTRE période
//  que celle qu'elle croyait tenir — et le scénario lui demande justement,
//  à 10 h 00, de comparer quatre périodes au centime : Σ(jours 09) = monat.
//
//  LE DÉFAUT : `useState("jahr")` dans `StatistikBereich`. Le choix ne vivait
//  que dans la mémoire du composant ; un rechargement le perdait.
//
//  LA RÉPARATION : la règle (que garder, sur quoi retomber) descend dans le
//  moteur — `periodeLesen` / `periodeSchreiben` / `gemerktePeriode`, stockage
//  INJECTÉ — et l'écran ne fournit que le `sessionStorage` de l'onglet. Le
//  domicile est celui que cet écran emploie déjà pour la Baustelle de la
//  Defizit-Analyse (`statistik:defizit:baustelle`) : il suit l'ONGLET, pas le
//  compte — deux onglets gardent le droit à deux lectures.
//
//  CE BANC NE LIT PAS LE TEXTE DES SOURCES. Il exécute les portes du moteur
//  avec un stockage de fortune, puis il REND l'écran réel (`react-dom/server`,
//  `StatistikBereich` avec ses hooks de données remplacés) et regarde quel
//  bouton du PeriodSwitch porte la classe `on`.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { normSd } from "../../../lib/lohn.js";
import {
  PERIODEN, PERIODE_MERK_KEY, gemerktePeriode, periodeLesen, periodeSchreiben,
} from "../logic.js";

// Les deux hooks de DONNÉES de l'écran sont remplacés : ce banc mesure la
// mémoire d'un choix d'affichage, pas le chargement du ledger. Tout le reste
// de `StatistikBereich` — le PeriodSwitch, son état, sa lecture du stockage —
// est le code de production, exécuté tel quel.
vi.mock("../hooks.js", () => ({
  useStatistik: () => ({
    laedt: false, zuordnungen: {}, eigeneKosten: [], papierkorb: [],
    verwaltungKosten: [], fuhrparkKosten: [], abgeleiteteKosten: [], alleKosten: [],
    einstellungen: {}, echterKraftstoff: new Set(), lagerwert: 0, herkunftsBilanz: [],
  }),
}));
vi.mock("../../kraftstoff/hooks.js", () => ({
  useLeitstand: () => ({ anfragen: [], laedt: false }),
}));

const StatistikBereich = (await import("../components/StatistikBereich.jsx")).default;

// ------------------------------------------------------------
//  Un stockage de fortune : le même contrat que `sessionStorage`
//  (getItem/setItem), et il peut faire ce que fait un navigateur en
//  navigation privée — jeter.
// ------------------------------------------------------------
function fakeSpeicher(anfang = {}, { wirftBeimLesen = false, wirftBeimSchreiben = false } = {}) {
  const map = new Map(Object.entries(anfang));
  return {
    getItem(k) { if (wirftBeimLesen) throw new Error("privater Modus"); return map.has(k) ? map.get(k) : null; },
    setItem(k, v) { if (wirftBeimSchreiben) throw new Error("Quota"); map.set(k, String(v)); },
    _inhalt: map,
  };
}

// ------------------------------------------------------------
//  Un plan minimal — l'écran doit avoir de quoi se rendre.
// ------------------------------------------------------------
const A = "13.07-19.07.26"; const MO_A = new Date(2026, 6, 13);
const leerTag = () => ({ uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "" });
const leerPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });
function mkWeek(tag, monday) {
  const b = {
    addr: "Gleis 3", rechnr: "", titles: Array(7).fill("P-KETTE-4101"),
    days: Array(7).fill(null).map(() => leerTag()), pers: [leerPers()], mat: [],
  };
  [0, 1, 2].forEach((d) => {
    b.days[d] = { ...b.days[d], uhrzeit: "07:00 - 15:00", kunde: "DB Netz" };
    b.pers[0].perDay[d] = { funktion: "100 SI", gemeldet: "P-KETTE Muster", abgerechnet: "", auto: "" };
  });
  return { tag, monday: monday.toISOString(), blocks: [b] };
}
const DATEN = {
  weeks: [mkWeek(A, MO_A)],
  stammdaten: normSd({
    mitarbeiter: [{ id: "pk1", name: "P-KETTE Muster", start: "Speyer" }],
    loehne: { pk1: { std: 18 } }, verbrauch: 8, preis: 2,
  }),
};

/** L'ÉCRAN, rendu pour de vrai. `view` inconnu ⇒ `RentabilitaetTab` seul —
 *  la route par défaut de `StatistikBereich`, celle qui porte le
 *  PeriodSwitch de « Rentabilität je Baustelle ». */
function ecran() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return renderToStaticMarkup(createElement(QueryClientProvider, { client: qc },
    createElement(StatistikBereich, {
      view: "", data: DATEN, fin: null, setFin: () => {}, fuelwk: {}, rechnreg: null,
      ist: null, toast: () => {}, goto: () => {}, drole: "statistiker",
    })));
}

/** Quel bouton du segment porte `on` ? On lit le MARKUP rendu, pas l'état. */
function aktivePeriode(html) {
  const i = html.indexOf('class="seg"');
  if (i < 0) return null;
  const seg = html.slice(i, html.indexOf("</div>", i) + 6);
  const m = /<button class="on"[^>]*>([^<]+)</.exec(seg);
  return m ? m[1] : null;
}

// ============================================================
//  ① LA RÈGLE — ce qui se garde, ce qui retombe sur « Jahr »
// ============================================================
describe("① `gemerktePeriode` — quatre périodes connues, un défaut", () => {
  it("les quatre périodes du sélecteur se gardent telles quelles", () => {
    for (const p of PERIODEN) expect(gemerktePeriode(p), p).toBe(p);
    expect(PERIODEN).toEqual(["tag", "woche", "monat", "quartal", "jahr"]);   // 04.11.2026 · AUD-D17-004
  });

  it("tout le reste retombe sur « jahr » — le défaut d'hier, mot pour mot", () => {
    // 04.11.2026 · AUD-D17-004 : « quartal » est désormais une période connue ;
    // l'exemple d'inconnu devient « halbjahr ».
    for (const roh of [null, undefined, "", "  ", "halbjahr", "JAHR", 7, {}, []]) {
      expect(gemerktePeriode(roh), String(roh)).toBe("jahr");
    }
  });

  it("les espaces d'un stockage bavard ne cassent rien", () => {
    expect(gemerktePeriode("  woche  ")).toBe("woche");
  });

  it("un défaut peut être imposé — mais seulement s'il est une vraie période", () => {
    expect(gemerktePeriode("quatsch", "monat")).toBe("monat");
    expect(gemerktePeriode("quatsch", "quatsch")).toBe("jahr");
  });
});

// ============================================================
//  ② LE STOCKAGE — injecté, et il a le droit de jeter
// ============================================================
describe("② `periodeLesen` / `periodeSchreiben` — la mémoire d'un onglet", () => {
  it("ce qui a été écrit se relit — la clé est nommée, pas devinée", () => {
    const s = fakeSpeicher();
    expect(periodeSchreiben(s, "woche")).toBe("woche");
    expect(s._inhalt.get(PERIODE_MERK_KEY)).toBe("woche");
    expect(periodeLesen(s)).toBe("woche");
  });

  it("une valeur inventée n'entre pas dans la mémoire : on garde « jahr »", () => {
    const s = fakeSpeicher();
    expect(periodeSchreiben(s, "halbjahr")).toBe("jahr");   // 04.11.2026 · AUD-D17-004 : « quartal » est connu
    expect(periodeLesen(s)).toBe("jahr");
  });

  it("un stockage vide, absent ou muet ouvre l'écran sur « jahr »", () => {
    expect(periodeLesen(fakeSpeicher())).toBe("jahr");
    expect(periodeLesen(null)).toBe("jahr");
    expect(periodeLesen(undefined)).toBe("jahr");
  });

  it("navigation privée — le stockage jette, l'écran s'ouvre quand même", () => {
    expect(periodeLesen(fakeSpeicher({}, { wirftBeimLesen: true }))).toBe("jahr");
    // Et l'écriture qui échoue ne casse pas le clic : le choix vit au moins
    // le temps de l'écran, puisque la valeur normalisée est rendue.
    expect(periodeSchreiben(fakeSpeicher({}, { wirftBeimSchreiben: true }), "monat")).toBe("monat");
  });

  it("un stockage sali à la main (autre version, autre onglet) ne fait pas rougir l'écran", () => {
    expect(periodeLesen(fakeSpeicher({ [PERIODE_MERK_KEY]: "halbjahr" }))).toBe("jahr");
  });
});

// ============================================================
//  ③ L'ÉCRAN — le bord (3) de S76, rejoué
// ============================================================
describe("③ STATISTIK > Rentabilität je Baustelle — la période survit au F5", () => {
  const echt = globalThis.sessionStorage;

  beforeEach(() => {
    const s = fakeSpeicher();
    Object.defineProperty(globalThis, "sessionStorage", { value: s, configurable: true, writable: true });
  });
  afterEach(() => {
    if (echt === undefined) delete globalThis.sessionStorage;
    else Object.defineProperty(globalThis, "sessionStorage", { value: echt, configurable: true, writable: true });
  });

  it("sans rien de mémorisé, l'écran s'ouvre sur « Jahr » — comportement d'hier", () => {
    const html = ecran();
    expect(html, "le PeriodSwitch est bien rendu").toContain('class="seg"');
    expect(aktivePeriode(html)).toBe("Jahr");
  });

  it("LE BORD (3) — « Woche » choisie puis F5 : l'écran rouvre sur « Woche »", () => {
    // 1) le clic du Statistiker (ce que `setPeriode` fait, porte comprise).
    periodeSchreiben(globalThis.sessionStorage, "woche");
    // 2) F5 : l'écran est MONTÉ À NEUF — aucun état de React ne survit.
    const html = ecran();
    expect(aktivePeriode(html), "avant : retombait sur Jahr").toBe("Woche");
    expect(html).not.toContain('<button class="on">Jahr<');
  });

  it("les quatre périodes de S76 (tag/woche/monat/jahr) survivent, une par une", () => {
    const wort = { tag: "Tag", woche: "Woche", monat: "Monat", quartal: "Quartal", jahr: "Jahr" };   // 04.11.2026 · AUD-D17-004
    for (const p of PERIODEN) {
      periodeSchreiben(globalThis.sessionStorage, p);
      expect(aktivePeriode(ecran()), p).toBe(wort[p]);
    }
  });

  it("un seul bouton porte `on` — le segment ne montre jamais deux périodes", () => {
    periodeSchreiben(globalThis.sessionStorage, "monat");
    const html = ecran();
    const seg = html.slice(html.indexOf('class="seg"'));
    const boutons = seg.slice(0, seg.indexOf("</div>")).match(/<button class="on"/g) || [];
    expect(boutons.length).toBe(1);
  });
});
