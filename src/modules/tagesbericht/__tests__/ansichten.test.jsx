// ============================================================
//  TAGESBERICHT · LOT A5 — « MEIN TAGESBERICHT » ET SES VUES.
//  Données inventées (personne de démo, fonctions de démo). Aucun réseau.
//
//  L'outil de rendu est celui de la maison : react-dom/server pour le
//  balisage, et l'arbre des éléments parcouru à la main pour les clics et
//  les touches (comme rev-mab3-1111-tasten). Pour que l'état vive entre
//  deux clics, `react` est doublé par un petit moteur de hooks : useState,
//  useRef, useEffect, useMemo, useId gardés par position dans l'arbre.
//
//  logic.js (A2), hooks.js (A3) et TagEditor (A4) sont des doubles : ce
//  banc juge les vues, pas les règles de calcul.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { Fragment, createElement, isValidElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

// ---------- le moteur de hooks (état par position dans l'arbre) ----------
const H = vi.hoisted(() => ({ store: new Map(), pfad: "", idx: 0, effekte: [], dirty: false, idZ: 0, besucht: new Set() }));
vi.mock("react", async (orig) => {
  const R = await orig();
  const slot = (init) => {
    let a = H.store.get(H.pfad);
    if (!a) H.store.set(H.pfad, (a = []));
    const i = H.idx++;
    if (!(i in a)) a[i] = init();
    return a[i];
  };
  const gleich = (a, b) => Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((x, i) => Object.is(x, b[i]));
  return {
    ...R,
    useState: (init) => {
      const box = slot(() => ({ v: typeof init === "function" ? init() : init }));
      if (!box.set) box.set = (n) => { const v = typeof n === "function" ? n(box.v) : n; if (!Object.is(v, box.v)) { box.v = v; H.dirty = true; } };
      return [box.v, box.set];
    },
    useRef: (v) => slot(() => ({ current: v })),
    useMemo: (f, deps) => { const b = slot(() => ({})); if (!gleich(b.deps, deps)) { b.v = f(); b.deps = deps; } return b.v; },
    useCallback: (f) => f,
    useId: () => slot(() => ({ id: "r" + ++H.idZ })).id,
    useEffect: (f, deps) => {
      const b = slot(() => ({}));
      if (!deps || !gleich(b.deps, deps)) {
        b.deps = deps;
        H.effekte.push(() => { if (typeof b.weg === "function") b.weg(); b.weg = f(); });
      }
    },
  };
});

// ---------- les doubles ----------
const D = vi.hoisted(() => ({ antwort: null, schreiben: null, speichernHook: null, editor: [], hilfen: true, spione: {}, bandAn: false, melden: null }));

vi.mock("../../gemeinsam/enteteModell.js", async () => {
  const { vi: v } = await import("vitest");
  D.melden = v.fn();
  return { useModulBandMelden: D.melden, enteteVueAn: v.fn(() => D.bandAn), modulBandMelden: v.fn(), useModulBand: v.fn(() => null) };
});

vi.mock("../hooks.js", async () => {
  const { vi: v } = await import("vitest");
  D.schreiben = v.fn();
  D.speichernHook = v.fn(() => ({ mutate: D.schreiben, mutateAsync: D.schreiben }));
  return {
    useBericht: v.fn((profil, von, bis) => D.antwort(profil, von, bis)),
    useTagSpeichern: D.speichernHook,
    useTeam: v.fn(), useStamm: v.fn(),
  };
});
vi.mock("../repository.js", async () => {
  const { vi: v } = await import("vitest");
  return { tagesberichtRepository: { lesen: v.fn(), tagSchreiben: v.fn(() => { D.schreiben("repo"); }), team: v.fn(), stammLesen: v.fn(), stammSchreiben: v.fn() } };
});
vi.mock("../components/TagEditor.jsx", async () => {
  const { createElement: ce } = await import("react");
  return { default: function TagEditor(p) { D.editor.push(p); return ce("div", { "data-tageditor": p.datum, "data-nurlesen": String(p.nurLesen) }, "TagEditor"); } };
});
// logic.js : LES VRAIES REGLES d'A2 (formes réelles), espionnées ; les trois aides peuvent être
// retirées (D.hilfen = false) pour juger le repli sur les fonctions du contrat.
vi.mock("../logic.js", async (orig) => {
  const { vi: v } = await import("vitest");
  const R = await orig();
  for (const k of ["jahresUebersicht", "tagStatusKlasse", "kwUebersicht"]) D.spione[k] = v.fn(R[k]);
  const mod = { ...R };
  for (const k of ["jahresUebersicht", "tagStatusKlasse", "kwUebersicht"])
    Object.defineProperty(mod, k, { enumerable: true, configurable: true, get: () => (D.hilfen ? D.spione[k] : undefined) });
  return mod;
});

import MeinTagesbericht from "../components/MeinTagesbericht.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import * as hooks from "../hooks.js";
import { LEITSATZ } from "../konstanten.js";

// ---------- le montage ----------
function aufloesen(el, pfad) {
  if (Array.isArray(el)) return el.map((x, i) => aufloesen(x, `${pfad}[${isValidElement(x) && x.key != null ? x.key : i}]`));
  if (!isValidElement(el)) return el;
  if (typeof el.type === "function") {
    const p = `${pfad}/${el.type.name}${el.key != null ? "#" + el.key : ""}`;
    H.pfad = p; H.idx = 0; H.besucht.add(p);
    return aufloesen(el.type(el.props), p);
  }
  if (el.type === Fragment) return aufloesen(el.props.children, pfad + "/F");
  const { children, ...rest } = el.props;
  const kinder = children === undefined ? undefined : aufloesen(children, `${pfad}/${String(el.type)}`);
  return createElement(el.type, { ...rest, key: el.key }, kinder);
}
function montieren(element) {
  const app = {
    baum: null,
    render() {
      for (let n = 0; n < 25; n += 1) {
        H.dirty = false; H.besucht = new Set();
        app.baum = aufloesen(element, "R");
        for (const k of [...H.store.keys()]) if (!H.besucht.has(k)) H.store.delete(k);   // démonté = état perdu
        for (const f of H.effekte.splice(0)) f();
        if (!H.dirty) return app;
      }
      throw new Error("rendu sans fin");
    },
    html: () => renderToStaticMarkup(app.baum),
    alle: () => flach(app.baum),
    finde: (pred) => app.alle().find(pred),
    klick(pred) { const el = typeof pred === "function" ? app.finde(pred) : pred; expect(el, "élément à cliquer").toBeTruthy(); el.props.onClick({ preventDefault() {} }); return app.render(); },
    taste(el, key) { const e = { key, preventDefault: vi.fn(), currentTarget: null, target: null }; el.props.onKeyDown(e); app.render(); return e; },
  };
  return app.render();
}
function flach(x, out = []) {
  if (Array.isArray(x)) { x.forEach((y) => flach(y, out)); return out; }
  if (!isValidElement(x)) return out;
  out.push(x); flach(x.props.children, out); return out;
}
function text(x) {
  if (Array.isArray(x)) return x.map(text).join("");
  if (x == null || typeof x === "boolean") return "";
  if (!isValidElement(x)) return String(x);
  return text(x.props.children);
}
const klassen = (el) => String(el?.props?.className || "").split(/\s+/).filter(Boolean);
const tag = (app, datum) => app.finde((e) => e.props["data-datum"] === datum);
const reiter = (app, a) => app.finde((e) => e.props.role === "tab" && e.props["data-ansicht"] === a);
const navi = (app, label) => app.finde((e) => e.type === "button" && e.props["aria-label"] === label);
const periode = (app) => text(app.finde((e) => e.props["data-periode"]));
const letzterLesen = () => hooks.useBericht.mock.calls.at(-1);

// ---------- le Bericht de démo ----------
const HEUTE = "2026-11-24";   // un mardi, KW 48
const e = (erledigt) => [{ thema_id: "t1", erledigt, geplant: null, zielbezug: null }];
const BERICHT = {
  profil_id: "p-anna", standard: { von: "09:00", bis: "17:30" }, person: { std_von: "08:00", std_bis: "16:30", farbe: "saphir" },
  funktionen: [{ id: "f1", name: "Disposition", position: 1 }, { id: "f2", name: "Einkauf", position: 2 }, { id: "f3", name: "Archiv", position: 3 }],
  zuordnungen: [
    { funktion_id: "f1", art: "haupt", gueltig_ab: "2026-01-01", gueltig_bis: null },
    { funktion_id: "f2", art: "vertretung", gueltig_ab: "2026-06-01", gueltig_bis: null },
    { funktion_id: "f3", art: "haupt", gueltig_ab: "2026-01-01", gueltig_bis: "2026-03-31" },   // close : plus dans le sous-titre
  ],
  themen: [{ id: "t1", funktion_id: "f1", titel: "Touren planen", position: 1, gueltig_ab: "2026-01-01", gueltig_bis: null }],
  tage: [
    { datum: "2026-11-02", status: "buero", von: "08:00", bis: "16:30", version: 1, nachgetragen: false, eintraege: e("Touren KW 45 geplant") },
    { datum: "2026-11-03", status: "urlaub", von: null, bis: null, version: 1, nachgetragen: false, eintraege: [] },
    { datum: "2026-11-04", status: "krank", von: null, bis: null, version: 1, nachgetragen: false, eintraege: [] },
    { datum: "2026-11-05", status: "buero", von: null, bis: null, version: 1, nachgetragen: false, eintraege: [] },   // statut seul : pas saisi
    { datum: "2026-11-21", status: "einsatz", von: "10:00", bis: "14:00", version: 1, nachgetragen: false, eintraege: e("Samstagseinsatz") },
    { datum: "2026-11-23", status: "buero", von: "09:00", bis: "17:30", version: 2, nachgetragen: false, eintraege: e("Angebote geprüft") },
    { datum: "2026-11-24", status: "homeoffice", von: "08:00", bis: "12:00", version: 1, nachgetragen: false, eintraege: e("Rückrufe") },
  ],
  vertretung_aktiv: [],
};
const neuLaden = vi.fn();
const query = (b = BERICHT) => ({ data: b, isLoading: false, error: null, refetch: neuLaden });

function speicherFake(start = {}) {
  const m = new Map(Object.entries(start));
  return { getItem: vi.fn((k) => (m.has(k) ? m.get(k) : null)), setItem: vi.fn((k, v) => { m.set(k, String(v)); }), m };
}

beforeEach(() => {
  H.store.clear(); H.effekte.length = 0; H.idZ = 0;
  D.editor.length = 0; D.hilfen = true; D.bandAn = false; D.melden.mockClear();
  D.antwort = () => query();
  hooks.useBericht.mockClear(); D.schreiben.mockClear(); D.speichernHook.mockClear(); neuLaden.mockClear();
  for (const s of Object.values(D.spione)) s.mockClear();
  globalThis.localStorage = speicherFake();
});
afterEach(() => { delete globalThis.localStorage; });

// ============================================================
describe("MeinTagesbericht · l'arrivée : onglet Tag d'aujourd'hui", () => {
  it("en-tête premium : titre, fonctions en vigueur (titulaire puis remplacement), Leitsatz", () => {
    const app = montieren(<MeinTagesbericht profil={null} heute={HEUTE} />);
    const html = app.html();
    expect(text(app.finde((x) => klassen(x).includes("tb-kopf-titel")))).toBe("Mein Tagesbericht");
    expect(text(app.finde((x) => klassen(x).includes("tb-kopf-unter")))).toBe("Disposition · Einkauf (Vertretung)");
    expect(text(app.finde((x) => klassen(x).includes("tb-leitsatz")))).toBe(LEITSATZ);
    expect(html).toContain('class="tb-modul"');
    expect(html).not.toContain("Archiv");
  });

  it("nameAnzeige remplace le titre", () => {
    const app = montieren(<MeinTagesbericht profil="p-anna" heute={HEUTE} nameAnzeige="Anna Arndt" />);
    expect(text(app.finde((x) => klassen(x).includes("tb-kopf-titel")))).toBe("Anna Arndt");
  });

  it("quatre onglets Jahr · Monat · KW · Tag ; Tag est actif ; TagEditor monté sur aujourd'hui", () => {
    const app = montieren(<MeinTagesbericht profil={null} heute={HEUTE} />);
    const tabs = app.alle().filter((x) => x.props.role === "tab");
    expect(tabs.map(text)).toEqual(["Jahr", "Monat", "KW", "Tag"]);
    expect(tabs.map((t) => t.props["aria-selected"])).toEqual([false, false, false, true]);
    expect(klassen(reiter(app, "tag"))).toEqual(["tb-reiter", "tb-reiter-aktiv"]);
    expect(klassen(reiter(app, "jahr"))).toEqual(["tb-reiter"]);
    const p = D.editor.at(-1);
    expect(p.datum).toBe(HEUTE);
    expect(p.bericht).toBe(BERICHT);
    expect(p.nurLesen).toBe(false);
    expect(typeof p.onGespeichert).toBe("function");
    expect(p.onNeuLaden).toBe(neuLaden);                          // 40001 : TagEditor relit
    expect(periode(app)).toBe("Dienstag, 24.11.2026");
  });

  it("Tag charge la grille du mois (lundi de la 1re semaine → dimanche de la dernière), plus la veille", () => {
    montieren(<MeinTagesbericht profil={null} heute={HEUTE} />);
    expect(letzterLesen()).toEqual([null, "2026-10-25", "2026-12-06"]);
  });

  it("TagEditor.onGespeichert relit le rapport", () => {
    montieren(<MeinTagesbericht profil={null} heute={HEUTE} />);
    D.editor.at(-1).onGespeichert({ datum: HEUTE, version: 2 });
    expect(neuLaden).toHaveBeenCalledTimes(1);
  });

  it("chargement et erreur : un hinweis, une alerte ; TagEditor n'est pas monté", () => {
    D.antwort = () => ({ data: undefined, isLoading: true, error: null });
    let app = montieren(<MeinTagesbericht profil={null} heute={HEUTE} />);
    expect(app.html()).toContain("tb-hinweis");
    expect(D.editor.length).toBe(0);
    H.store.clear();
    D.antwort = () => ({ data: undefined, isLoading: false, error: { fehler: "x", code: "42501" } });
    app = montieren(<MeinTagesbericht profil={null} heute={HEUTE} />);
    const alarm = app.finde((x) => x.props.role === "alert");
    expect(klassen(alarm)).toEqual(["tb-fehler"]);
    expect(text(alarm)).toBe("Kein Zugriff auf diesen Tagesbericht.");
    H.store.clear();
    D.antwort = () => ({ error: { fehler: "Datum ungültig", code: "22023" } });
    expect(text(montieren(<MeinTagesbericht heute={HEUTE} />).finde((x) => x.props.role === "alert"))).toBe("Datum ungültig");
  });

  it("forme maison de useBericht ({ bericht, laedt, fehler, neuLaden }) acceptée aussi", () => {
    const nl = vi.fn();
    D.antwort = () => ({ bericht: BERICHT, laedt: false, fehler: null, neuLaden: nl });
    montieren(<MeinTagesbericht heute={HEUTE} />);
    expect(D.editor.at(-1).bericht).toBe(BERICHT);
    D.editor.at(-1).onGespeichert({});
    expect(nl).toHaveBeenCalledTimes(1);
    H.store.clear();
    D.antwort = () => undefined;                                  // rien rendu : on attend, sans casser
    expect(montieren(<MeinTagesbericht heute={HEUTE} />).html()).toContain("tb-hinweis");
  });
});

// ============================================================
describe("l'en-tête suit le gabarit des modules : la bande du Ressort", () => {
  const letzteMeldung = () => D.melden.mock.calls.at(-1);

  it("annonce Jahr · Monat · KW · Tag à la bande (useModulBandMelden), l'onglet actif à jour", () => {
    let app = montieren(<MeinTagesbericht heute={HEUTE} />);
    let [view, daten] = letzteMeldung();
    expect(view).toBe("tagesbericht");
    expect(daten.bereiche.map((b) => [b.id, b.titel, b.segs])).toEqual([["jahr", "Jahr", ["jahr"]], ["monat", "Monat", ["monat"]], ["kw", "KW", ["kw"]], ["tag", "Tag", ["tag"]]]);
    expect(daten.aktiv).toBe("tag");
    expect(daten.zentrale).toMatchObject({ id: "tagesbericht", titel: "Mein Tagesbericht", satz: "Disposition · Einkauf (Vertretung)" });
    daten.onWahl("monat");                                      // la pastille de la bande
    app = app.render();
    expect(reiter(app, "monat").props["aria-selected"]).toBe(true);
    expect(letzteMeldung()[1].aktiv).toBe("monat");
    daten = letzteMeldung()[1];
    daten.onWahl("quatsch");
    app.render();
    expect(letzteMeldung()[1].aktiv).toBe("monat");
  });

  it("bande présente : ni titre ni onglets propres, aucun gros en-tête ; le Leitsatz en petite ligne", () => {
    D.bandAn = true;
    const app = montieren(<MeinTagesbericht heute={HEUTE} />);
    expect(app.finde((x) => klassen(x).includes("tb-kopf"))).toBeUndefined();
    expect(app.finde((x) => x.props.role === "tablist")).toBeUndefined();
    expect(text(app.finde((x) => klassen(x).includes("tb-leitsatz")))).toBe(LEITSATZ);
    const region = app.finde((x) => x.props.role === "region");
    expect(region.props["aria-label"]).toBe("Mein Tagesbericht · Tag");
    expect(D.editor.at(-1).datum).toBe(HEUTE);
    expect(app.finde((x) => klassen(x).includes("tb-navi"))).toBeTruthy();
  });

  it("bande absente (repli) : une ligne de titre discrète et les onglets de l'écran", () => {
    const app = montieren(<MeinTagesbericht heute={HEUTE} />);
    const kopf = app.finde((x) => klassen(x).includes("tb-kopf"));
    expect(kopf.props["data-repli"]).toBe("ja");
    expect(flach(kopf.props.children).filter((x) => x.type === "h2").length).toBe(1);
    expect(app.finde((x) => x.props.role === "tablist")).toBeTruthy();
  });

  it("en lecture (nurLesen) : rien n'est annoncé, la bande appartient à l'écran d'équipe", () => {
    D.bandAn = true;
    const app = montieren(<MeinTagesbericht profil="p-ben" nurLesen nameAnzeige="Ben Bauer" heute={HEUTE} />);
    expect(D.melden.mock.calls.every((c) => c[0] === "tagesbericht" && c[1] === null)).toBe(true);
    expect(app.finde((x) => x.props.role === "tablist")).toBeTruthy();
    expect(text(app.finde((x) => klassen(x).includes("tb-kopf-titel")))).toBe("Ben Bauer");
  });

  it("aucun texte « bald » ni état de démonstration dans les sources", () => {
    for (const f of ["MeinTagesbericht.jsx", "JahrAnsicht.jsx", "MonatKalender.jsx", "KwLeiste.jsx", "PeriodenNavi.jsx"]) {
      const src = fs.readFileSync(path.resolve(process.cwd(), "src/modules/tagesbericht/components", f), "utf8");
      expect(src, f).not.toMatch(/\b(bald|demnächst|in Kürze|Beispieldaten)\b/i);
      expect(src, f).not.toMatch(/demo\.js/);
    }
  });
});

// ============================================================
describe("les besoins de PersonLeser (A7) : datum, ansicht, bandMelden, nameAnzeige", () => {
  it("datum + ansicht ouvrent ce jour dans cette vue (sans toucher à l'onglet gardé de la personne)", () => {
    let app = montieren(<MeinTagesbericht profil="p-ben" nurLesen bandMelden={false} nameAnzeige="Ben Bauer" datum="2026-10-14" ansicht="monat" heute={HEUTE} />);
    expect(reiter(app, "monat").props["aria-selected"]).toBe(true);
    expect(periode(app)).toBe("Oktober 2026");
    expect(letzterLesen()).toEqual(["p-ben", "2026-09-27", "2026-11-01"]);
    expect(tag(app, "2026-10-14").props.tabIndex).toBe(0);
    H.store.clear();
    app = montieren(<MeinTagesbericht profil="p-ben" nurLesen bandMelden={false} datum="2026-10-14" heute={HEUTE} />);
    expect(reiter(app, "tag").props["aria-selected"]).toBe(true);   // sans ansicht : l'onglet gardé (Tag)
    expect(D.editor.at(-1)).toMatchObject({ datum: "2026-10-14", nurLesen: true });
    H.store.clear();
    app = montieren(<MeinTagesbericht datum="quatsch" ansicht="quatsch" heute={HEUTE} />);
    expect(reiter(app, "tag").props["aria-selected"]).toBe(true);
    expect(D.editor.at(-1).datum).toBe(HEUTE);
  });

  it("bandMelden={false} : rien n'est annoncé, même hors lecture ; l'écran garde ses onglets", () => {
    D.bandAn = true;
    const app = montieren(<MeinTagesbericht bandMelden={false} heute={HEUTE} />);
    expect(D.melden.mock.calls.every((c) => c[1] === null)).toBe(true);
    expect(app.finde((x) => x.props.role === "tablist")).toBeTruthy();
    expect(app.finde((x) => klassen(x).includes("tb-kopf"))).toBeTruthy();
  });

  it("une key neuve (PersonLeser) rouvre sur le jour demandé", () => {
    const app = montieren(<MeinTagesbericht key="a|2026-11-02|kw" profil="p-ben" nurLesen bandMelden={false} datum="2026-11-02" ansicht="kw" heute={HEUTE} />);
    expect(periode(app)).toBe("KW 45 · 02.11.2026 – 08.11.2026");
    montieren(<MeinTagesbericht key="a|2026-11-24|tag" profil="p-ben" nurLesen bandMelden={false} datum="2026-11-24" ansicht="tag" heute={HEUTE} />);
    expect(D.editor.at(-1).datum).toBe("2026-11-24");
  });
});

// ============================================================
describe("relecture TB.2 : la veille du début est lue (Geplant d'hier), l'affichage reste sur la période", () => {
  const VEILLE_KW = { datum: "2026-11-22", status: "buero", von: "09:00", bis: "13:00", version: 1, nachgetragen: false, eintraege: [{ thema_id: "t1", erledigt: null, geplant: "Montag: Touren KW 48", zielbezug: null }] };
  const VEILLE_GRILLE = { datum: "2026-10-25", status: "buero", von: "08:00", bis: "12:00", version: 1, nachgetragen: false, eintraege: e("Sonntagsdienst") };
  const VEILLE_JAHR = { datum: "2025-12-31", status: "buero", von: "08:00", bis: "16:00", version: 1, nachgetragen: false, eintraege: e("Jahresabschluss") };
  const MIT = { ...BERICHT, tage: [VEILLE_JAHR, VEILLE_GRILLE, ...BERICHT.tage, VEILLE_KW] };
  const tageVon = (b) => b.tage.map((t) => t.datum);

  it("KW : lecture von − 1 ; la bande et ses Kennzahlen ne voient pas la veille ; TagEditor du lundi la reçoit", () => {
    D.antwort = () => query(MIT);
    const app = montieren(<MeinTagesbericht ansicht="kw" datum="2026-11-23" heute={HEUTE} />);
    expect(letzterLesen()).toEqual([null, "2026-11-22", "2026-11-29"]);
    const gesehen = D.spione.kwUebersicht.mock.calls.at(-1)[0];
    expect(tageVon(gesehen).every((d) => d >= "2026-11-23" && d <= "2026-11-29")).toBe(true);
    expect(text(app.finde((x) => klassen(x).includes("tb-kw-stunden")))).toBe("12,5 Std.");   // comme sans la veille
    expect(text(app.finde((x) => klassen(x).includes("tb-kw-fortschritt")))).toBe("2 / 5 Tage");
    expect(tag(app, "2026-11-22")).toBeUndefined();
    app.klick(tag(app, "2026-11-23"));
    expect(D.editor.at(-1).datum).toBe("2026-11-23");
    expect(tageVon(D.editor.at(-1).bericht)).toContain("2026-11-22");
    expect(D.editor.at(-1).bericht.tage.find((t) => t.datum === "2026-11-22").eintraege[0].geplant).toBe("Montag: Touren KW 48");
    expect(letzterLesen()).toEqual([null, "2026-10-25", "2026-12-06"]);   // Tag : grille du mois − 1 jour
  });

  it("Tag au 1er jour de la grille : la veille (hors grille) est lue et transmise à TagEditor", () => {
    D.antwort = () => query(MIT);
    montieren(<MeinTagesbericht ansicht="tag" datum="2026-10-26" heute={HEUTE} />);
    expect(letzterLesen()).toEqual([null, "2026-09-27", "2026-11-01"]);
    expect(tageVon(D.editor.at(-1).bericht)).toContain("2026-10-25");
  });

  it("Monat : la veille de la grille n'apparaît ni dans les cases ni dans la colonne KW", () => {
    D.antwort = () => query(MIT);
    const app = montieren(<MeinTagesbericht ansicht="monat" heute={HEUTE} />);
    expect(letzterLesen()).toEqual([null, "2026-10-25", "2026-12-06"]);
    expect(tag(app, "2026-10-25")).toBeUndefined();
    expect(D.spione.kwUebersicht.mock.calls.every(([b]) => !tageVon(b).includes("2026-10-25") && !tageVon(b).includes("2025-12-31"))).toBe(true);
    expect(D.spione.tagStatusKlasse.mock.calls.every(([t]) => !t || t.datum >= "2026-10-26")).toBe(true);
  });

  it("Jahr : lecture du 31.12 de l'an passé au 31.12 ; les douze mois ne comptent pas ce jour", () => {
    D.antwort = () => query(MIT);
    const app = montieren(<MeinTagesbericht ansicht="jahr" heute={HEUTE} />);
    expect(letzterLesen()).toEqual([null, "2025-12-31", "2026-12-31"]);
    const gesehen = D.spione.jahresUebersicht.mock.calls.at(-1)[0];
    expect(tageVon(gesehen)).not.toContain("2025-12-31");
    const jan = app.alle().filter((x) => x.props["data-monat"])[0];
    expect(text(jan)).toContain("Januar");
    expect(jan.props["aria-label"]).toMatch(/Quote 0 %/);
  });
});

// ============================================================
describe("Art. 13 DSGVO : « Wer liest meinen Bericht? » dans Mein Tagesbericht", () => {
  const TEXT = "Deinen Tagesbericht lesen nur du und die Geschäftsführung (sowie die Administration). Vertretungen sehen nur, dass du abwesend bist — nie den Grund. Geänderte Texte werden nicht aufbewahrt. Die Stunden gehen in keine Lohnabrechnung.";
  const knopf = (app) => app.finde((x) => x.type === "button" && x.props["data-anker"] === "tagesbericht.datenschutz");

  it("un bouton discret (tb-hinweis), replié ; il déplie le texte exact et se replie", () => {
    let app = montieren(<MeinTagesbericht heute={HEUTE} />);
    const k = knopf(app);
    expect(text(k)).toBe("Wer liest meinen Bericht?");
    expect(klassen(k)).toEqual(["tb-hinweis"]);
    expect(k.props.type).toBe("button");
    expect(k.props["aria-expanded"]).toBe(false);
    expect(app.html()).not.toContain("Lohnabrechnung");
    app = app.klick(k);
    expect(knopf(app).props["aria-expanded"]).toBe(true);
    const absatz = app.finde((x) => x.props.id === knopf(app).props["aria-controls"]);
    expect(klassen(absatz)).toEqual(["tb-hinweis"]);
    expect(text(absatz)).toBe(TEXT);
    app = app.klick(knopf(app));
    expect(knopf(app).props["aria-expanded"]).toBe(false);
    expect(app.html()).not.toContain("Lohnabrechnung");
  });

  it("présent aussi quand la bande porte les onglets", () => {
    D.bandAn = true;
    expect(knopf(montieren(<MeinTagesbericht heute={HEUTE} />))).toBeTruthy();
  });

  it("jamais en lecture (nurLesen)", () => {
    const app = montieren(<MeinTagesbericht profil="p-ben" nurLesen bandMelden={false} heute={HEUTE} />);
    expect(knopf(app)).toBeUndefined();
    expect(app.html()).not.toContain("Wer liest meinen Bericht?");
  });
});

// ============================================================
describe("onglet Jahr : douze mois en carte de chaleur", () => {
  it("charge l'année entière ; 12 cases tb-heat-0..4 avec heures et quote ; jahresUebersicht est lue", () => {
    let app = montieren(<MeinTagesbericht heute={HEUTE} />);
    app = app.klick(reiter(app, "jahr"));
    expect(letzterLesen()).toEqual([null, "2025-12-31", "2026-12-31"]);
    expect(D.spione.jahresUebersicht).toHaveBeenCalledWith(BERICHT, 2026, HEUTE);
    const zellen = app.alle().filter((x) => x.props["data-monat"]);
    expect(zellen.length).toBe(12);
    for (const z of zellen) expect(klassen(z).some((k) => /^tb-heat-[0-4]$/.test(k))).toBe(true);
    const nov = zellen[10], dez = zellen[11], jan = zellen[0];
    expect(klassen(dez)).toContain("tb-heat-0");            // mois à venir : pas de Soll
    expect(klassen(jan)).toContain("tb-heat-1");            // rien saisi : quote 0
    expect(text(nov)).toContain("November");
    expect(text(nov)).toContain("Std.");
    expect(text(nov)).toMatch(/\d+ %/);
    expect(nov.props["aria-current"]).toBe("date");
    expect(nov.props["aria-label"]).toMatch(/^November 2026: Quote \d+ %, .* Std\., \d+ von \d+ Tagen erfasst — Monat öffnen$/);
    expect(periode(app)).toBe("2026");
  });

  it("clic sur un mois → onglet Monat de ce mois", () => {
    let app = montieren(<MeinTagesbericht heute={HEUTE} />);
    app = app.klick(reiter(app, "jahr"));
    app = app.klick((x) => x.props["data-monat"] === 3);
    expect(reiter(app, "monat").props["aria-selected"]).toBe(true);
    expect(periode(app)).toBe("März 2026");
    expect(letzterLesen()).toEqual([null, "2026-02-22", "2026-04-05"]);
  });
});

// ============================================================
describe("onglet Monat : le calendrier", () => {
  const monat = () => { const a = montieren(<MeinTagesbericht heute={HEUTE} />); return a.klick(reiter(a, "monat")); };

  it("grille lundi d'abord, colonne KW à droite ; chaque jour sa classe tb-monat-tag--*", () => {
    const app = monat();
    expect(periode(app)).toBe("November 2026");
    const kopf = app.finde((x) => klassen(x).includes("tb-monat-kopf"));
    expect(flach(kopf.props.children).filter((x) => x.type === "th").map(text)).toEqual(["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So", "KW"]);
    const k = (d) => klassen(tag(app, d));
    expect(k("2026-11-02")).toEqual(expect.arrayContaining(["tb-monat-tag", "tb-monat-tag--erfasst", "tb-status-buero"]));
    expect(k("2026-11-03")).toEqual(expect.arrayContaining(["tb-monat-tag--urlaub", "tb-status-urlaub"]));
    expect(k("2026-11-04")).toContain("tb-monat-tag--krank");
    expect(k("2026-11-05")).toContain("tb-monat-tag--offen");      // un statut seul ne suffit pas
    expect(k("2026-11-07")).toContain("tb-monat-tag--we");
    expect(k("2026-11-21")).toContain("tb-monat-tag--erfasst");    // week-end saisi
    expect(k("2026-11-24")).toEqual(expect.arrayContaining(["tb-monat-tag--erfasst", "tb-monat-tag--heute"]));
    expect(k("2026-11-25")).toContain("tb-monat-tag--leer");       // à venir
    expect(k("2026-10-26")).toContain("tb-monat-tag--leer");       // hors du mois
    expect(D.spione.tagStatusKlasse).toHaveBeenCalledWith(BERICHT.tage[3], "2026-11-05", null, HEUTE, { zuordnungen: BERICHT.zuordnungen });
  });

  it("● erfasst · ○ offen · ▶ heute ; heures du jour ; aria-label allemand", () => {
    const app = monat();
    expect(text(tag(app, "2026-11-02"))).toBe("2●8,5 Std.");
    expect(text(tag(app, "2026-11-05"))).toBe("5○");
    expect(text(tag(app, "2026-11-24"))).toBe("24▶●4 Std.");
    expect(tag(app, "2026-11-24").props["aria-label"]).toBe("Dienstag, 24. November 2026 · Homeoffice · erfasst · 4 Std. · heute");
    expect(tag(app, "2026-11-24").props["aria-current"]).toBe("date");
    expect(tag(app, "2026-11-03").props["aria-label"]).toBe("Dienstag, 3. November 2026 · Urlaub");
  });

  it("colonne KW : progression x / n Tage et heures (kwUebersicht)", () => {
    const app = monat();
    const seiten = app.alle().filter((x) => klassen(x).includes("tb-kw-seite"));
    expect(seiten.length).toBe(6);
    const kw45 = seiten[1];
    expect(text(flach(kw45).find((x) => klassen(x).includes("tb-kw-fortschritt")))).toBe("3 / 5 Tage");
    expect(text(flach(kw45).find((x) => klassen(x).includes("tb-kw-stunden")))).toBe("8,5 Std.");
    const kw48 = seiten[4];
    expect(text(kw48)).toContain("KW 48");
    expect(text(flach(kw48).find((x) => klassen(x).includes("tb-kw-fortschritt")))).toBe("2 / 5 Tage");
    expect(D.spione.kwUebersicht).toHaveBeenCalledWith(BERICHT, "2026-11-23", HEUTE);
  });

  it("légende présente (erfasst, offen, heute, Wochenende, Feiertag, Urlaub, Krank, Frei)", () => {
    const leg = monat().finde((x) => klassen(x).includes("tb-legende"));
    expect(text(leg)).toBe("● erfasst○ offen▶ heute Wochenende Feiertag Urlaub Krank Frei");
  });

  it("clic sur un jour → onglet Tag de ce jour", () => {
    let app = monat();
    app = app.klick(tag(app, "2026-11-05"));
    expect(reiter(app, "tag").props["aria-selected"]).toBe(true);
    expect(D.editor.at(-1).datum).toBe("2026-11-05");
  });

  it("clic sur la colonne KW → onglet KW de cette semaine", () => {
    let app = monat();
    app = app.klick(flach(app.alle().filter((x) => klassen(x).includes("tb-kw-seite"))[1]).find((x) => x.type === "button"));
    expect(reiter(app, "kw").props["aria-selected"]).toBe(true);
    expect(letzterLesen()).toEqual([null, "2026-11-01", "2026-11-08"]);
  });

  it("clavier : tabindex mobile, flèches (± 1 jour, ± 1 semaine), Pos1/Ende, Entrée ouvre le jour", () => {
    let app = monat();
    const fokussiert = () => app.alle().filter((x) => x.props["data-datum"] && x.props.tabIndex === 0).map((x) => x.props["data-datum"]);
    expect(fokussiert()).toEqual([HEUTE]);
    let ev = app.taste(tag(app, HEUTE), "ArrowRight");
    expect(ev.preventDefault).toHaveBeenCalled();
    expect(fokussiert()).toEqual(["2026-11-25"]);
    app.taste(tag(app, "2026-11-25"), "ArrowDown");
    expect(fokussiert()).toEqual(["2026-12-02"]);
    app.taste(tag(app, "2026-12-02"), "ArrowDown");             // hors de la grille : on reste
    expect(fokussiert()).toEqual(["2026-12-02"]);
    app.taste(tag(app, "2026-12-02"), "ArrowUp");
    app.taste(tag(app, "2026-11-25"), "ArrowLeft");
    expect(fokussiert()).toEqual([HEUTE]);
    app.taste(tag(app, HEUTE), "Home");
    expect(fokussiert()).toEqual(["2026-11-23"]);
    app.taste(tag(app, "2026-11-23"), "End");
    expect(fokussiert()).toEqual(["2026-11-29"]);
    ev = app.taste(tag(app, "2026-11-29"), "Enter");
    expect(ev.preventDefault).toHaveBeenCalled();
    expect(reiter(app, "tag").props["aria-selected"]).toBe(true);
    expect(D.editor.at(-1).datum).toBe("2026-11-29");
  });

  it("sans les aides facultatives de logic.js : même calendrier par les fonctions du contrat", () => {
    D.hilfen = false;
    const app = monat();
    expect(klassen(tag(app, "2026-11-05"))).toContain("tb-monat-tag--offen");
    expect(klassen(tag(app, "2026-11-03"))).toContain("tb-monat-tag--urlaub");
    expect(klassen(tag(app, "2026-11-02"))).toContain("tb-monat-tag--erfasst");
    const kw45 = app.alle().filter((x) => klassen(x).includes("tb-kw-seite"))[1];
    expect(text(flach(kw45).find((x) => klassen(x).includes("tb-kw-fortschritt")))).toBe("3 / 5 Tage");
    expect(D.spione.tagStatusKlasse).not.toHaveBeenCalled();
  });
});

// ============================================================
describe("onglet KW : la bande de la semaine", () => {
  const kw = () => { const a = montieren(<MeinTagesbericht heute={HEUTE} />); return a.klick(reiter(a, "kw")); };

  it("charge la semaine ; 7 jours lundi–dimanche avec statut, heures ; progression et total", () => {
    const app = kw();
    expect(letzterLesen()).toEqual([null, "2026-11-22", "2026-11-29"]);
    expect(periode(app)).toBe("KW 48 · 23.11.2026 – 29.11.2026");
    const tage = app.alle().filter((x) => klassen(x).includes("tb-kw-tag"));
    expect(tage.map((x) => x.props["data-datum"])).toEqual(["2026-11-23", "2026-11-24", "2026-11-25", "2026-11-26", "2026-11-27", "2026-11-28", "2026-11-29"]);
    expect(text(tage[0])).toBe("Mo23.11.●Büro8,5 Std.");
    expect(text(tage[1])).toBe("Di24.11.▶●Homeoffice4 Std.");
    expect(klassen(tage[1])).toEqual(expect.arrayContaining(["tb-monat-tag--erfasst", "tb-monat-tag--heute", "tb-status-homeoffice"]));
    expect(klassen(tage[5])).toContain("tb-monat-tag--we");
    const kopf = app.finde((x) => klassen(x).includes("tb-kw"));
    expect(kopf.props["aria-label"]).toBe("KW 48 · 23.11.2026 – 29.11.2026");
    expect(text(app.finde((x) => klassen(x).includes("tb-kw-fortschritt")))).toBe("2 / 5 Tage");
    expect(text(app.finde((x) => klassen(x).includes("tb-kw-stunden")))).toBe("12,5 Std.");
  });

  it("clic sur un jour → Tag ; ← → déplacent le focus, Entrée ouvre", () => {
    let app = kw();
    const fokussiert = () => app.alle().filter((x) => klassen(x).includes("tb-kw-tag") && x.props.tabIndex === 0).map((x) => x.props["data-datum"]);
    expect(fokussiert()).toEqual([HEUTE]);
    app.taste(tag(app, HEUTE), "ArrowLeft");
    expect(fokussiert()).toEqual(["2026-11-23"]);
    app.taste(tag(app, "2026-11-23"), "ArrowLeft");             // bord : on reste
    expect(fokussiert()).toEqual(["2026-11-23"]);
    app.taste(tag(app, "2026-11-23"), "End");
    expect(fokussiert()).toEqual(["2026-11-29"]);
    app.taste(tag(app, "2026-11-29"), "Enter");
    expect(D.editor.at(-1).datum).toBe("2026-11-29");
    app = kw();
    app = app.klick(tag(app, "2026-11-26"));
    expect(reiter(app, "tag").props["aria-selected"]).toBe(true);
    expect(D.editor.at(-1).datum).toBe("2026-11-26");
  });
});

// ============================================================
describe("PeriodenNavi : ◀ ▶ Heute dans chaque onglet", () => {
  it("Monat : ◀ octobre, ▶ ▶ décembre, Heute novembre — et la lecture suit", () => {
    let app = montieren(<MeinTagesbericht heute={HEUTE} />);
    app = app.klick(reiter(app, "monat"));
    app = app.klick(navi(app, "Vorheriger Monat"));
    expect(periode(app)).toBe("Oktober 2026");
    expect(letzterLesen()).toEqual([null, "2026-09-27", "2026-11-01"]);
    app = app.klick(navi(app, "Nächster Monat"));
    app = app.klick(navi(app, "Nächster Monat"));
    expect(periode(app)).toBe("Dezember 2026");
    expect(navi(app, "Zu heute springen").props["aria-current"]).toBeUndefined();
    app = app.klick(navi(app, "Zu heute springen"));
    expect(periode(app)).toBe("November 2026");
    expect(navi(app, "Zu heute springen").props["aria-current"]).toBe("date");
  });

  it("Jahr : ◀ 2025 (année entière lue)", () => {
    let app = montieren(<MeinTagesbericht heute={HEUTE} />);
    app = app.klick(reiter(app, "jahr"));
    app = app.klick(navi(app, "Vorheriges Jahr"));
    expect(periode(app)).toBe("2025");
    expect(letzterLesen()).toEqual([null, "2024-12-31", "2025-12-31"]);
  });

  it("KW : ▶ KW 49 ; Heute KW 48", () => {
    let app = montieren(<MeinTagesbericht heute={HEUTE} />);
    app = app.klick(reiter(app, "kw"));
    app = app.klick(navi(app, "Nächste Kalenderwoche"));
    expect(periode(app)).toBe("KW 49 · 30.11.2026 – 06.12.2026");
    expect(letzterLesen()).toEqual([null, "2026-11-29", "2026-12-06"]);
    app = app.klick(navi(app, "Zu heute springen"));
    expect(periode(app)).toBe("KW 48 · 23.11.2026 – 29.11.2026");
  });

  it("Tag : ◀ la veille, ▶ ▶ le lendemain, TagEditor suit ; passer le mois relit le mois suivant", () => {
    let app = montieren(<MeinTagesbericht heute={HEUTE} />);
    app = app.klick(navi(app, "Vorheriger Tag"));
    expect(D.editor.at(-1).datum).toBe("2026-11-23");
    app = app.klick(navi(app, "Nächster Tag"));
    app = app.klick(navi(app, "Nächster Tag"));
    expect(D.editor.at(-1).datum).toBe("2026-11-25");
    for (let i = 0; i < 6; i += 1) app = app.klick(navi(app, "Nächster Tag"));
    expect(D.editor.at(-1).datum).toBe("2026-12-01");
    expect(letzterLesen()).toEqual([null, "2026-11-29", "2027-01-03"]);
  });

  it("le mois borne le jour (31.01 ▶ = 28.02), l'année aussi (29.02 ▶ = 28.02) ; la KW passe l'année", () => {
    let app = montieren(<MeinTagesbericht heute="2026-01-31" />);
    app = app.klick(reiter(app, "monat"));
    app = app.klick(navi(app, "Nächster Monat"));
    expect(periode(app)).toBe("Februar 2026");
    app.klick(reiter(app, "tag"));
    expect(D.editor.at(-1).datum).toBe("2026-02-28");
    H.store.clear();
    app = montieren(<MeinTagesbericht heute="2028-02-29" />);
    app = app.klick(reiter(app, "jahr"));
    app = app.klick(navi(app, "Nächstes Jahr"));
    app.klick(reiter(app, "tag"));
    expect(D.editor.at(-1).datum).toBe("2029-02-28");
    H.store.clear();
    app = montieren(<MeinTagesbericht heute="2026-12-28" />);
    app = app.klick(reiter(app, "kw"));
    app = app.klick(navi(app, "Nächste Kalenderwoche"));
    expect(periode(app)).toBe("KW 1 · 04.01.2027 – 10.01.2027");
    expect(letzterLesen()).toEqual([null, "2027-01-03", "2027-01-10"]);
    app = app.klick(navi(app, "Vorherige Kalenderwoche"));
    app = app.klick(reiter(app, "tag"));
    app = app.klick(navi(app, "Nächster Tag"));
    app = app.klick(navi(app, "Nächster Tag"));
    app = app.klick(navi(app, "Nächster Tag"));
    app = app.klick(navi(app, "Nächster Tag"));                 // Fr 01.01.2027 : encore la KW 53 de 2026
    app = app.klick(reiter(app, "kw"));
    expect(periode(app)).toBe("KW 53 · 28.12.2026 – 03.01.2027");
  });
});

// ============================================================
describe("onglets : clavier et mémoire du navigateur", () => {
  it("→ ← Pos1 Ende dans la barre d'onglets ; un seul onglet dans l'ordre de tabulation", () => {
    const app = montieren(<MeinTagesbericht heute={HEUTE} />);
    const liste = app.finde((x) => x.props.role === "tablist");
    expect(liste.props["aria-label"]).toBe("Ansicht wählen");
    app.taste(liste, "ArrowRight");                              // Tag → Jahr (boucle)
    expect(reiter(app, "jahr").props["aria-selected"]).toBe(true);
    expect(app.alle().filter((x) => x.props.role === "tab" && x.props.tabIndex === 0).length).toBe(1);
    app.taste(app.finde((x) => x.props.role === "tablist"), "ArrowLeft");
    expect(reiter(app, "tag").props["aria-selected"]).toBe(true);
    app.taste(app.finde((x) => x.props.role === "tablist"), "Home");
    expect(reiter(app, "jahr").props["aria-selected"]).toBe(true);
    app.taste(app.finde((x) => x.props.role === "tablist"), "End");
    expect(reiter(app, "tag").props["aria-selected"]).toBe(true);
    const panel = app.finde((x) => x.props.role === "tabpanel");
    expect(panel.props["aria-labelledby"]).toBe(reiter(app, "tag").props.id);
  });

  it("l'onglet choisi est gardé et relu ; stockage absent ou qui jette → Tag", () => {
    let app = montieren(<MeinTagesbericht heute={HEUTE} />);
    app.klick(reiter(app, "kw"));
    expect(globalThis.localStorage.setItem).toHaveBeenLastCalledWith("tagesbericht:ansicht", "kw");
    H.store.clear();
    app = montieren(<MeinTagesbericht heute={HEUTE} />);
    expect(reiter(app, "kw").props["aria-selected"]).toBe(true);
    expect(periode(app)).toBe("KW 48 · 23.11.2026 – 29.11.2026");                  // la date reste aujourd'hui

    H.store.clear();
    globalThis.localStorage = { getItem: () => { throw new Error("blockiert"); }, setItem: () => { throw new Error("blockiert"); } };
    app = montieren(<MeinTagesbericht heute={HEUTE} />);
    expect(reiter(app, "tag").props["aria-selected"]).toBe(true);
    app.klick(reiter(app, "monat"));                            // l'écriture qui jette ne casse rien

    H.store.clear();
    delete globalThis.localStorage;
    globalThis.localStorage = undefined;
    app = montieren(<MeinTagesbericht heute={HEUTE} />);
    expect(reiter(app, "tag").props["aria-selected"]).toBe(true);
    H.store.clear();
    globalThis.localStorage = speicherFake({ "tagesbericht:ansicht": "quatsch" });
    expect(reiter(montieren(<MeinTagesbericht heute={HEUTE} />), "tag").props["aria-selected"]).toBe(true);
  });
});

// ============================================================
describe("nurLesen : la Geschäftsführung lit, rien ne s'écrit", () => {
  it("nurLesen est transmis à TagEditor, sans onGespeichert ; aucune écriture, aucun hook d'écriture", () => {
    let app = montieren(<MeinTagesbericht profil="p-ben" nurLesen nameAnzeige="Ben Bauer" heute={HEUTE} />);
    expect(letzterLesen()[0]).toBe("p-ben");
    const p = D.editor.at(-1);
    expect(p.nurLesen).toBe(true);
    expect(p.onGespeichert).toBeUndefined();
    expect(app.html()).toContain('data-nurlesen="true"');
    expect(text(app.finde((x) => klassen(x).includes("tb-kopf-unter")))).toBe("Disposition · Einkauf (Vertretung) · Nur lesen");
    for (const a of ["jahr", "monat", "kw", "tag"]) {
      app = app.klick(reiter(app, a));
      app = app.klick(navi(app, app.alle().filter((x) => klassen(x).includes("tb-navi-pfeil"))[0].props["aria-label"]));
      app = app.klick(navi(app, "Zu heute springen"));
    }
    app = app.klick(reiter(app, "monat"));
    app.klick(tag(app, "2026-11-02"));
    expect(D.editor.at(-1)).toMatchObject({ datum: "2026-11-02", nurLesen: true });
    expect(D.schreiben).not.toHaveBeenCalled();
    expect(D.speichernHook).not.toHaveBeenCalled();
    expect(hooks.useBericht.mock.calls.every((c) => c[0] === "p-ben")).toBe(true);
    expect(globalThis.localStorage.setItem).toHaveBeenCalledWith("tagesbericht:ansicht:lesen", expect.any(String));
    expect(globalThis.localStorage.setItem).not.toHaveBeenCalledWith("tagesbericht:ansicht", expect.anything());
  });
});

// ============================================================
describe("les sources du lot A5 tiennent le contrat", () => {
  const DIR = path.resolve(process.cwd(), "src/modules/tagesbericht/components");
  const DATEIEN = ["MeinTagesbericht.jsx", "JahrAnsicht.jsx", "MonatKalender.jsx", "KwLeiste.jsx", "PeriodenNavi.jsx"];
  const QUELLEN = DATEIEN.map((f) => [f, fs.readFileSync(path.join(DIR, f), "utf8")]);
  const VERTRAG = fs.readFileSync(path.resolve(process.cwd(), "docs/tagesbericht/VERTRAG-STUFE-A.md"), "utf8");
  const block = VERTRAG.split("## 4.")[1].split("```")[1];
  const ERLAUBT = new Set(block.split(/\s+/).filter((k) => /^tb-[a-z0-9-]+$/.test(k)));
  const PRAEFIX = ["tb-heat-", "tb-status-", "tb-monat-tag--"];

  it("seulement des classes tb-* du contrat §4", () => {
    const fremd = [];
    for (const [f, src] of QUELLEN) {
      for (const m of src.matchAll(/"((?:tb-[a-z0-9-]+\s*)+)"/g))
        for (const k of m[1].split(/\s+/).filter(Boolean))
          if (!ERLAUBT.has(k) && !PRAEFIX.includes(k)) fremd.push(`${f}: ${k}`);
    }
    expect(fremd).toEqual([]);
  });

  it("aucune couleur en dur, aucun style en ligne, aucun import de paie ni d'écriture", () => {
    for (const [f, src] of QUELLEN) {
      expect(src, f).not.toMatch(/#[0-9a-fA-F]{3,8}\b(?![^"]*")/);
      expect(src, f).not.toMatch(/style=\{/);
      expect(src, f).not.toMatch(/rgba?\(|hsla?\(/);
      expect(src, f).not.toMatch(/from\s+["'][^"']*(lohn|abwesenheit|zeitbefund|stundenzettel|repository)[^"']*["']/i);
      expect(src, f).not.toMatch(/useTagSpeichern|tagSchreiben|supabase/);
    }
  });
});

// ============================================================
describe("F1 (fiche TB.2 FICHE 3) · clé tagesbericht:schnell : la lecture −14 j et « Nächster offener Tag »", () => {
  const karte = (k) => schalterLeserSetzen(k === undefined ? null : () => k);
  const MODUL = { "tagesbericht:modul": "an" };
  afterEach(() => karte(undefined));

  it.each([["sans carte", undefined], ["module seul", MODUL], ["clé « aus »", { ...MODUL, "tagesbericht:schnell": "aus" }]])(
    "cas 1 · clé AUS (%s) : la lecture d'hier (von − 1), TagEditor sans onTagOeffnen ni lesebereich", (_n, k) => {
      karte(k);
      montieren(<MeinTagesbericht profil={null} heute={HEUTE} />);
      expect(letzterLesen()).toEqual([null, "2026-10-25", "2026-12-06"]);
      expect(Object.keys(D.editor.at(-1))).not.toContain("onTagOeffnen");
      expect(Object.keys(D.editor.at(-1))).not.toContain("lesebereich");
    });

  it("AN · onglet Tag : lecture 14 jours avant la grille (même RPC) ; TagEditor reçoit la période lue et onTagOeffnen, qui ouvre le jour", () => {
    karte({ ...MODUL, "tagesbericht:schnell": "an" });
    const app = montieren(<MeinTagesbericht profil={null} heute={HEUTE} />);
    expect(letzterLesen()).toEqual([null, "2026-10-12", "2026-12-06"]);
    const p = D.editor.at(-1);
    expect(p.lesebereich).toEqual({ von: "2026-10-12", bis: "2026-12-06" });
    expect(typeof p.onTagOeffnen).toBe("function");
    expect(p.bericht).toBe(BERICHT);                                  // le rapport entier : le dernier rapport et le Soll des 14 jours
    p.onTagOeffnen("2026-11-19");
    app.render();
    expect(D.editor.at(-1).datum).toBe("2026-11-19");
  });

  it("AN · Monat / KW / Jahr : la lecture d'hier (la veille) ; nurLesen (lecteur) : la lecture d'hier, rien de F1", () => {
    karte({ ...MODUL, "tagesbericht:schnell": "an" });
    const app = montieren(<MeinTagesbericht profil={null} heute={HEUTE} />);
    app.klick(reiter(app, "monat"));
    expect(letzterLesen()).toEqual([null, "2026-10-25", "2026-12-06"]);
    app.klick(reiter(app, "kw"));
    expect(letzterLesen()).toEqual([null, "2026-11-22", "2026-11-29"]);
    hooks.useBericht.mockClear(); D.editor.length = 0; H.store.clear();
    montieren(<MeinTagesbericht profil="p-anna" heute={HEUTE} nurLesen ansicht="tag" />);
    expect(letzterLesen()).toEqual(["p-anna", "2026-10-25", "2026-12-06"]);
    expect(Object.keys(D.editor.at(-1))).not.toContain("onTagOeffnen");
  });
});
