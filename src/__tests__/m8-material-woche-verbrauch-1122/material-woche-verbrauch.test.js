// ============================================================
//  M8 (22.11.2026, F3 T2, hors paie) — MATERIAL, clé client
//  read_from["ui:material_woche_verbrauch_1119"] (AUS = absente ou toute
//  valeur sauf "an"). Recalage de la 3e partie sortie du lot n°451
//  (m6/hf-oublis-ob01-appjsx-2-1119, d34c48b3de) sur la tête T1 : la
//  consommation se lit dans le tiroir `mat.verbrauch` (useMaterial), par
//  `verbrauch30Je` (bestandslage.js), plus dans `mat.bewegungen`.
//  Fiche : docs/schalter/ui-material-woche-verbrauch-1119.md.
//
//  Trois défauts d'AFFICHAGE de MaterialView (App.jsx), aucune écriture :
//   material-4 : l'onglet Woche compte « MATERIAL-AUSGANG ANNULLIERT » sur
//                TOUTES les semaines chargées ; AN = la semaine affichée.
//                La cascade de l'onglet Bestand garde tout (AUS et AN).
//   D7        : MaterialLage reçoit une ligne par JOUR planifié (la même
//                position comptée 5 fois sur une semaine) ; AN = une ligne
//                par Material et Baustelle (la plus récente).
//   material-6 : `verbrauch30` lisait `a.verbrauch30`, champ que la fiche ne
//                porte jamais (volet Überbestand muet) ; AN = la somme des
//                lignes non stornierten de `mat.verbrauch` sur 30 jours ;
//                aucune ligne : 0 pour un consommable renseigné, inconnu
//                sinon (un durable n'est pas « nie verbraucht ») ; tiroir pas
//                encore lu : inconnu.
//
//  On joue le VRAI texte d'App.jsx (découpé et exécuté, dépendances
//  injectées) ; AUS est comparé à la ligne d'aujourd'hui (444f0ee967).
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { readFileSync } from "node:fs";
import { clean } from "../../lib/format.js";
import { stornoMaterial, DRAUSSEN_STATUS } from "../../modules/material/logic.js";
import { artikelZuName } from "../../modules/material/materialName.js";
import { verbrauch30Je } from "../../modules/material/bestandslage.js";

const APP = readFileSync("src/legacy/App.jsx", "utf8").split("\n");
const KEY = "ui:material_woche_verbrauch_1119";

// Les lignes d'aujourd'hui (444f0ee967), pour juger AUS octet pour octet.
const HEUTE_STORNO = "  const stornoMat=useMemo(()=>stornoMaterial(planVerlauf),[planVerlauf]);";
const HEUTE_POS_KOPF = '      positionen={planVerlauf.filter(v=>DRAUSSEN_STATUS.includes(clean(v.status))||clean(v.status)==="defekt")';
const HEUTE_BESTAND_FUSS = "        minMenge:+a.mindest||0,verbrauch30:a.verbrauch30}))}/>}";

const zeile = (pred, was) => { const i = APP.findIndex(pred); expect(i, was).toBeGreaterThan(0); return i; };

function stornoZeile({ heute = false } = {}) {
  if (heute) return HEUTE_STORNO;
  return APP[zeile((z) => z.includes("useMemo(()=>stornoMaterial(planVerlauf),[planVerlauf])"), "stornoMat dans App.jsx")];
}
function lageTexte({ heute = false } = {}) {
  const a = zeile((z) => z.startsWith("      positionen={planVerlauf.filter("), "positionen de MaterialLage");
  const b = zeile((z, i) => i > a && z.startsWith("      bestand={(inventar||[]).map("), "bestand de MaterialLage");
  const c = zeile((z, i) => i > b && z.endsWith("}/>}"), "fin de MaterialLage");
  const pos = APP.slice(a, b); const best = APP.slice(b, c + 1);
  if (heute) { pos[0] = HEUTE_POS_KOPF; best[best.length - 1] = HEUTE_BESTAND_FUSS; }
  return {
    positionen: pos.join("\n").replace(/^\s*positionen=\{/, "").replace(/\}\s*$/, ""),
    bestand: best.join("\n").replace(/^\s*bestand=\{/, "").replace(/\}\/>\}\s*$/, ""),
  };
}

// L'en-tête de MaterialView jusqu'aux mémos : la ligne de stornoMat, exécutée.
function fahreKopf({ wert, heute = false, week, planVerlauf, mat }) {
  const deps = {
    useMemo: (f) => f(), kastenKarte: () => (wert === undefined ? {} : { [KEY]: wert }),
    stornoMaterial, verbrauch30Je, week, planVerlauf, mat, heute: new Date(),
  };
  const code = `${stornoZeile({ heute })}
return { alle: stornoMat, woche: typeof stornoMatWoche==="undefined"?stornoMat:stornoMatWoche,
  matWocheAn: typeof matWocheAn==="undefined"?undefined:matWocheAn, matV30: typeof matV30==="undefined"?undefined:matV30 };`;
  return new Function(...Object.keys(deps), code)(...Object.values(deps));
}
function fahreLage({ wert, heute = false, week = W47, planVerlauf, mat, inventar }) {
  const kopf = fahreKopf({ wert, heute, week, planVerlauf, mat });
  const t = lageTexte({ heute });
  const deps = {
    kastenKarte: () => (wert === undefined ? {} : { [KEY]: wert }),
    planVerlauf, mat, inventar, DRAUSSEN_STATUS, clean, artikelZuName,
    matWocheAn: kopf.matWocheAn, matV30: kopf.matV30,
  };
  const f = (expr) => new Function(...Object.keys(deps), `return (${expr});`)(...Object.values(deps));
  return { positionen: f(t.positionen), bestand: f(t.bestand) };
}

// ---------- jeux de données fictifs ----------
const W47 = { tag: "2026-W47" };
const pv = (o) => ({ wi: 0, bi: 0, mi: 0, tag: "2026-W47", monday: "16.11.2026", baustelle: "BS Nord", dtag: 0,
  name: "Kegel", menge: 10, einheit: "Stück", status: "auf Baustelle", dayStatus: "", artikelId: "k1", ...o });
// planVerlauf trié du plus neuf (materialVerlauf) : Kegel 5 jours sur BS Nord, 2 jours sur BS Süd, une Schicht annulée
// en W47 et deux en W46.
const PLAN = [
  pv({ dtag: 4, date: new Date("2026-11-20T00:00:00Z") }),
  pv({ dtag: 3, date: new Date("2026-11-19T00:00:00Z") }),
  pv({ dtag: 2, date: new Date("2026-11-18T00:00:00Z"), baustelle: "BS Süd", menge: 4 }),
  pv({ dtag: 2, date: new Date("2026-11-18T00:00:00Z"), mi: 1, name: "Bake", artikelId: "b1", menge: 2, status: "defekt" }),
  pv({ dtag: 1, date: new Date("2026-11-17T00:00:00Z"), dayStatus: "Storniert", status: "geplant" }),
  pv({ dtag: 1, date: new Date("2026-11-17T00:00:00Z"), baustelle: "BS Süd", menge: 4 }),
  pv({ dtag: 0, date: new Date("2026-11-16T00:00:00Z") }),
  pv({ tag: "2026-W46", wi: 1, monday: "09.11.2026", dtag: 2, date: new Date("2026-11-11T00:00:00Z"), dayStatus: "Storniert", status: "geplant" }),
  pv({ tag: "2026-W46", wi: 1, monday: "09.11.2026", dtag: 1, date: new Date("2026-11-10T00:00:00Z"), dayStatus: "Storniert", status: "geplant", name: "Bake", artikelId: "b1" }),
];
const INV = [
  { id: "k1", name: "Kegel", bestand: 200, verfuegbar: 180, mindest: 20, preis: 3, verbrauchsart: null },
  { id: "b1", name: "Bake", bestand: 30, verfuegbar: 28, mindest: 5, preis: 40, verbrauchsart: "dauerhaft" },
  { id: "s1", name: "Sprühfarbe", bestand: 120, verfuegbar: 120, mindest: 10, preis: 6, verbrauchsart: "verbrauchbar" },
  { id: "f1", name: "Folie", bestand: 50, verfuegbar: 50, mindest: 0, preis: 2, verbrauchsart: "verbrauchbar" },
];
const VERBRAUCH = [
  { id: "v1", artikelId: "s1", menge: 6, schicht: { tag: "2026-11-10" }, storniert: false },
  { id: "v2", artikelId: "s1", menge: 4, schicht: { tag: "2026-11-02" }, storniert: false },
  { id: "v3", artikelId: "s1", menge: 50, schicht: { tag: "2026-11-12" }, storniert: true },
  { id: "v4", artikelId: "s1", menge: 9, schicht: { tag: "2026-09-01" }, storniert: false },
  { id: "v5", artikelId: "k1", menge: 3, schicht: { tag: "2026-11-15" }, storniert: false },
];
// L'ancienne source (d34c48b3de) : des mouvements « verbrauch » dans `bewegungen` — la prod n'en écrit pas là.
const MAT = { laedt: false, inventar: INV, bewegungen: [{ typ: "ausgabe", artikelId: "s1", menge: 99, ts: "2026-11-15T08:00:00Z" }], verbrauch: VERBRAUCH };

beforeAll(() => { vi.useFakeTimers(); vi.setSystemTime(new Date("2026-11-22T10:00:00Z")); });
afterAll(() => { vi.useRealTimers(); });

describe("préalables du jeu", () => {
  it("stornoMaterial retient les 3 Schichten annulées (W47 : 1, W46 : 2)", () => {
    expect(stornoMaterial(PLAN).map((v) => v.tag)).toEqual(["2026-W47", "2026-W46", "2026-W46"]);
  });
});

describe("AUS (clé absente, \"aus\", \"ein\") : la prod d'aujourd'hui, octet pour octet", () => {
  for (const wert of [undefined, "aus", "ein", "AN"]) {
    it(`valeur ${JSON.stringify(wert)} : bandeau Woche, cascade, positionen, bestand identiques à 444f0ee967`, () => {
      const neu = fahreKopf({ wert, week: W47, planVerlauf: PLAN, mat: MAT });
      const alt = fahreKopf({ wert, heute: true, week: W47, planVerlauf: PLAN, mat: MAT });
      expect(neu.woche).toEqual(alt.woche);
      expect(neu.alle).toEqual(alt.alle);
      expect(neu.woche).toHaveLength(3);
      const l = fahreLage({ wert, planVerlauf: PLAN, mat: MAT, inventar: INV });
      const h = fahreLage({ wert, heute: true, planVerlauf: PLAN, mat: MAT, inventar: INV });
      expect(l).toEqual(h);
      expect(l.bestand.map((b) => b.verbrauch30)).toEqual([undefined, undefined, undefined, undefined]);
    });
  }
  it("le texte d'aujourd'hui reste la branche AUS (rien n'est réécrit hors de la clé)", () => {
    const t = lageTexte();
    expect(t.positionen.startsWith(HEUTE_POS_KOPF.replace(/^\s*positionen=\{/, ""))).toBe(true);
    expect(t.bestand).toContain("verbrauch30:!matWocheAn?a.verbrauch30:");
  });
});

describe("AN (\"an\") — material-4 : l'onglet Woche ne compte que la semaine affichée", () => {
  it("bandeau Woche : 1 annulation (W47), pas 3", () => {
    const r = fahreKopf({ wert: "an", week: W47, planVerlauf: PLAN, mat: MAT });
    expect(r.woche.map((v) => v.tag)).toEqual(["2026-W47"]);
    expect(r.alle).toHaveLength(3);
  });
  it("sans semaine (week null) : toutes, comme aujourd'hui", () => {
    const r = fahreKopf({ wert: "an", week: null, planVerlauf: PLAN, mat: MAT });
    expect(r.woche).toHaveLength(3);
  });
  it("la cascade de l'onglet Bestand lit toutes les annulations (stornoMat), le bandeau Woche stornoMatWoche", () => {
    const i = zeile((z) => z.includes('data-wert="bestand"') && z.includes("mat-storno-warn"), "cascade Bestand");
    const bloc = APP.slice(i - 4, i + 2).join("\n");
    expect(bloc).toContain("{stornoMat.length>0&&(()=>{const k=stornoKaskade(stornoMat.map(v=>({...v,");
    expect(bloc).toContain('{tt("MATERIAL-AUSGANG ANNULLIERT")} ({stornoMat.length})');
    const w = zeile((z) => z.includes('data-wert="woche"') && z.includes("material-kaskade-storno"), "bandeau Woche");
    expect(APP[w]).toContain('{seg==="woche"&&stornoMatWoche.length>0&&');
    expect(APP[w + 1]).toContain('({stornoMatWoche.length})</b> — {tt(stornoKaskade(stornoMatWoche).text)}');
  });
});

describe("AN — D7 : une ligne par Material et Baustelle (la plus récente)", () => {
  it("Kegel BS Nord une fois (le 20.11), Kegel BS Süd une fois (le 18.11), Bake defekt une fois", () => {
    const { positionen } = fahreLage({ wert: "an", planVerlauf: PLAN, mat: MAT, inventar: INV });
    expect(positionen.map((p) => [p.name, p.baustelle, p.menge, p.seitTagen])).toEqual([
      ["Kegel", "BS Nord", 10, 2], ["Kegel", "BS Süd", 4, 4], ["Bake", "BS Nord", 2, 4]]);
  });
  it("AUS pour comparer : une ligne par jour planifié (Kegel BS Nord 3 fois)", () => {
    const { positionen } = fahreLage({ wert: undefined, planVerlauf: PLAN, mat: MAT, inventar: INV });
    expect(positionen.filter((p) => p.name === "Kegel" && p.baustelle === "BS Nord")).toHaveLength(3);
  });
});

describe("AN — material-6 : verbrauch30 produit du tiroir mat.verbrauch", () => {
  it("Sprühfarbe 10 (6 + 4, sans storniert ni hors fenêtre), Kegel 3, Folie 0 (consommable sans ligne), Bake inconnue (durable)", () => {
    const { bestand } = fahreLage({ wert: "an", planVerlauf: PLAN, mat: MAT, inventar: INV });
    expect(Object.fromEntries(bestand.map((b) => [b.artikelId, b.verbrauch30]))).toEqual({ k1: 3, b1: undefined, s1: 10, f1: 0 });
  });
  it("les mouvements de `bewegungen` ne comptent pas (l'ancienne source)", () => {
    const { bestand } = fahreLage({ wert: "an", planVerlauf: PLAN, mat: { ...MAT, verbrauch: [] }, inventar: INV });
    expect(bestand.find((b) => b.artikelId === "s1").verbrauch30).toBe(0);
  });
  it("tiroir pas encore lu (laedt) : inconnu partout, jamais un zéro inventé", () => {
    const { bestand } = fahreLage({ wert: "an", planVerlauf: PLAN, mat: { ...MAT, laedt: true, verbrauch: [] }, inventar: INV });
    expect(bestand.map((b) => b.verbrauch30)).toEqual([undefined, undefined, undefined, undefined]);
  });
  it("le reste de la ligne bestand ne bouge pas (menge, minMenge, nom)", () => {
    const an = fahreLage({ wert: "an", planVerlauf: PLAN, mat: MAT, inventar: INV }).bestand;
    const aus = fahreLage({ wert: undefined, planVerlauf: PLAN, mat: MAT, inventar: INV }).bestand;
    expect(an.map(({ verbrauch30, ...r }) => r)).toEqual(aus.map(({ verbrauch30, ...r }) => r));
  });
});
