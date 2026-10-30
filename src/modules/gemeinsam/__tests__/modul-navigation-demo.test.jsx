// ============================================================
//  INHABER-AUFTRAG 30.10.2026 — LA NAVIGATION COMMUNE, EMPLOYÉE COMME UN
//  MODULE L'EMPLOIERA.
//
//  Un petit écran de démonstration (une liste de Material-Buchungen) monte
//  `useModulNavigation` et `<ModulNavigation>`, puis on JOUE les gestes :
//  taper une recherche, toucher un filtre, regrouper, passer à la KW
//  suivante, revenir à « heute », tout remettre à zéro, revenir plus tard
//  sur l'écran (l'état gardé par module).
//
//  La maison n'a pas de DOM vivant dans ses bancs (pas de jsdom, cf. les
//  bancs 459 et 511) : les hooks de React sont remplacés ici par un petit
//  moteur à cases, qui rejoue le rendu après chaque geste, comme React. Les
//  composants sont déroulés en arbre, et chaque geste appelle le vrai
//  gestionnaire du vrai élément.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

// ---- un moteur de hooks minimal, un seul composant à état ----
const MOTEUR = { cases: [], i: 0, effets: [] };
vi.mock("react", async (orig) => {
  const vrai = await orig();
  const naechste = () => MOTEUR.i++;
  const useReducer = (red, arg, init) => {
    const i = naechste();
    if (!(i in MOTEUR.cases)) MOTEUR.cases[i] = init ? init(arg) : arg;
    return [MOTEUR.cases[i], (a) => { MOTEUR.cases[i] = red(MOTEUR.cases[i], a); }];
  };
  const useState = (a) => useReducer((s, v) => (typeof v === "function" ? v(s) : v), a, (x) => (typeof x === "function" ? x() : x));
  const gleich = (a, b) => !!a && !!b && a.length === b.length && a.every((x, k) => Object.is(x, b[k]));
  const merke = (f, deps) => {
    const i = naechste(); const alt = MOTEUR.cases[i];
    if (alt && gleich(alt.deps, deps)) return alt.wert;
    const wert = f(); MOTEUR.cases[i] = { wert, deps }; return wert;
  };
  const useMemo = merke;
  const useCallback = (f, deps) => merke(() => f, deps);
  const useRef = (v) => { const i = naechste(); if (!(i in MOTEUR.cases)) MOTEUR.cases[i] = { current: v }; return MOTEUR.cases[i]; };
  const useEffect = (f, deps) => {
    const i = naechste(); const alt = MOTEUR.cases[i];
    if (alt && gleich(alt.deps, deps)) return;
    MOTEUR.cases[i] = { deps };
    MOTEUR.effets.push(() => { if (alt && typeof alt.weg === "function") alt.weg(); const weg = f(); MOTEUR.cases[i].weg = weg; });
  };
  return { ...vrai, useReducer, useState, useMemo, useCallback, useRef, useEffect };
});

const { useModulNavigation } = await import("../useModulNavigation.js");
const { default: ModulNavigation, ModulGruppe } = await import("../ModulNavigation.jsx");
const { kwVon, kwVerschieben, kwSchluessel } = await import("../modulNavigation.js");

const HEUTE = kwVon(new Date());
const tagIn = (k, plus = 0) => {
  // Montag der KW k, plus `plus` Tage — aus der Logik selbst gerechnet.
  const m = kwVerschieben(k, 0);
  const d = new Date(Date.UTC(m.jahr, 0, 4));
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7) + (m.kw - 1) * 7 + plus);
  return d.toISOString().slice(0, 10);
};
const NAECHSTE = kwVerschieben(HEUTE, 1);
const BUCHUNGEN = [
  { id: 1, artikel: "Bohrhammer Hilti", baustelle: "Erfurt Hbf", art: "Ausgabe", am: tagIn(HEUTE, 0) },
  { id: 2, artikel: "Schutzweste", baustelle: "Erfurt Hbf", art: "Rückgabe", am: tagIn(HEUTE, 2) },
  { id: 3, artikel: "Funkgerät", baustelle: "Gera Süd", art: "Ausgabe", am: tagIn(HEUTE, 3) },
  { id: 4, artikel: "Absperrgitter", baustelle: "Gera Süd", art: "Ausgabe", am: tagIn(NAECHSTE, 1) },
];

// ---- l'écran de démonstration, tel qu'un module l'écrira ----
function MaterialDemo({ speicher, schmal }) {
  const nav = useModulNavigation("demo-material", { standard: { gruppe: "baustelle", kw: "heute" }, speicher, schmal });
  const liste = nav.treffer(BUCHUNGEN, ["artikel", "baustelle"], { datum: "am" });
  const gruppen = nav.gruppe === "baustelle" ? nav.gruppieren(liste, "baustelle", { ohne: "Ohne Baustelle" })
    : [{ schluessel: "alle", label: "Alle", anzahl: liste.length, eintraege: liste }];
  return (
    <div>
      <ModulNavigation nav={nav} suche="Artikel oder Baustelle suchen"
        filter={[{ id: "art", label: "Buchung", optionen: ["Ausgabe", "Rückgabe"] }]}
        gruppen={[{ id: "baustelle", label: "Baustelle" }, { id: "keine", label: "Keine" }]}
        kw zaehler={{ treffer: liste.length, gesamt: BUCHUNGEN.length, einheit: "Buchungen" }}
        leer="Keine Buchung in dieser Auswahl." />
      {gruppen.map((g) => (
        <ModulGruppe key={g.schluessel} schluessel={g.schluessel} titel={g.label} anzahl={g.anzahl} einheit={["Buchung", "Buchungen"]}>
          {g.eintraege.map((b) => <p key={b.id} data-id={b.id}>{b.artikel}</p>)}
        </ModulGruppe>))}
    </div>);
}

// ---- dérouler l'arbre, chercher, jouer ----
const istEl = (x) => !!x && typeof x === "object" && "type" in x && "props" in x;
function entfalten(el) {
  if (Array.isArray(el)) return el.map(entfalten);
  if (!istEl(el)) return el;
  if (typeof el.type === "function") return entfalten(el.type(el.props));
  const kinder = el.props.children;
  return { ...el, props: { ...el.props, children: kinder === undefined ? kinder : entfalten(kinder) } };
}
function alle(el, pred, aus = []) {
  if (Array.isArray(el)) { el.forEach((k) => alle(k, pred, aus)); return aus; }
  if (!istEl(el)) return aus;
  if (pred(el)) aus.push(el);
  alle(el.props.children, pred, aus);
  return aus;
}
const text = (el) => (Array.isArray(el) ? el.map(text).join("") : istEl(el) ? text(el.props.children) : el == null || el === false ? "" : String(el));
const klasse = (k) => (e) => typeof e.props.className === "string" && e.props.className.split(/\s+/).includes(k);

let speicher, baum, letzte = {};
function zeichnen(props = letzte) {
  letzte = props;
  for (let runde = 0; runde < 5; runde++) {
    MOTEUR.i = 0;
    baum = entfalten(<MaterialDemo speicher={speicher} {...props} />);
    if (!MOTEUR.effets.length) return baum;
    const e = MOTEUR.effets.splice(0); e.forEach((f) => f());
  }
  return baum;
}
function neuMontieren(props = {}) { MOTEUR.cases = []; MOTEUR.effets = []; return zeichnen(props); }
const ids = () => alle(baum, (e) => e.type === "p" && e.props["data-id"] != null).map((e) => e.props["data-id"]);
const gruppenKoepfe = () => alle(baum, klasse("ze-gruppe")).map((g) => [g.props["data-gruppe"], text(alle(g, klasse("n"))[0])]);
const knopf = (beschriftung) => {
  const k = alle(baum, (e) => e.type === "button" && (String(e.props["aria-label"] || "").startsWith(beschriftung) || text(e).trim().startsWith(beschriftung)));
  expect(k.length, `Knopf « ${beschriftung} »`).toBeGreaterThan(0);
  return k[0];
};
const tippen = (wert) => { const f = alle(baum, (e) => e.type === "input" && e.props.type === "search")[0]; f.props.onChange({ target: { value: wert } }); zeichnen(); };
const klick = (b) => { knopf(b).props.onClick({ preventDefault() {} }); zeichnen(); };

beforeEach(() => {
  const m = new Map();
  speicher = { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), _m: m };
  neuMontieren();
});

describe("Demo: ein Modul benutzt die gemeinsame Navigation", () => {
  it("Start: laufende KW, gruppiert je Baustelle, Zähler je Gruppe", () => {
    expect(ids()).toEqual([1, 2, 3]);
    expect(gruppenKoepfe()).toEqual([["Erfurt Hbf", "2 Buchungen"], ["Gera Süd", "1 Buchung"]]);
    expect(text(alle(baum, klasse("wm-kw"))[0])).toBe(`KW ${HEUTE.kw}`);
    expect(text(alle(baum, klasse("wm-found"))[0])).toBe("3 von 4 Buchungen");
  });
  it("Suche findet (ohne Akzent), Filter filtert", () => {
    tippen("FUNKGERAT");
    expect(ids()).toEqual([3]);
    tippen("");
    klick("Rückgabe");
    expect(ids()).toEqual([2]);
    expect(knopf("Rückgabe").props["aria-pressed"]).toBe(true);
    klick("Alle");
    expect(ids()).toEqual([1, 2, 3]);
  });
  it("Gruppierung umschalten", () => {
    klick("Keine");
    expect(gruppenKoepfe()).toEqual([["alle", "3 Buchungen"]]);
  });
  it("KW-Schalter ◀ ▶ und „Heute“", () => {
    klick("Nächste Woche");
    expect(ids()).toEqual([4]);
    expect(text(alle(baum, klasse("wm-kw"))[0])).toBe(`KW ${NAECHSTE.kw}`);
    klick("Vorige Woche");
    klick("Vorige Woche");
    expect(ids()).toEqual([]);
    expect(text(alle(baum, klasse("empty"))[0])).toContain("Keine Buchung in dieser Auswahl.");
    klick("Heute");
    expect(ids()).toEqual([1, 2, 3]);
  });
  it("Leerzustand bietet „Filter zurücksetzen“ an und das setzt Suche und Filter zurück", () => {
    tippen("gibt es nicht");
    expect(ids()).toEqual([]);
    klick("Filter zurücksetzen");
    expect(ids()).toEqual([1, 2, 3]);
  });
  it("der Zustand bleibt je Modul gemerkt (Filter, Gruppe, KW — nicht die Suche)", () => {
    klick("Rückgabe"); klick("Keine"); klick("Nächste Woche"); tippen("weste");
    neuMontieren();
    expect(knopf("Rückgabe").props["aria-pressed"]).toBe(true);
    expect(knopf("Keine").props["aria-pressed"]).toBe(true);
    expect(text(alle(baum, klasse("wm-kw"))[0])).toBe(`KW ${NAECHSTE.kw}`);
    expect(alle(baum, (e) => e.type === "input")[0].props.value).toBe("");
    expect([...speicher._m.keys()]).toEqual(["app:modulnav:demo-material"]);
    expect(JSON.parse(speicher._m.get("app:modulnav:demo-material")).kw).toEqual({ jahr: NAECHSTE.jahr, kw: NAECHSTE.kw });
    expect(kwSchluessel(NAECHSTE)).toMatch(/^\d{4}-W\d{2}$/);
  });
  it("390 px: eine Zeile, Filter im Sheet", () => {
    neuMontieren({ schmal: true });
    expect(alle(baum, klasse("fsearch-facets"))).toHaveLength(0);
    expect(alle(baum, klasse("chip-pick"))).toHaveLength(0);
    klick("Filter");
    const sheet = alle(baum, klasse("fsearch-facets"));
    expect(sheet).toHaveLength(1);
    expect(sheet[0].props.role).toBe("dialog");
    klick("Rückgabe");
    expect(ids()).toEqual([2]);
    expect(text(knopf("Filter"))).toContain("1");
    klick("Fertig");
    expect(alle(baum, klasse("fsearch-facets"))).toHaveLength(0);
  });
});
