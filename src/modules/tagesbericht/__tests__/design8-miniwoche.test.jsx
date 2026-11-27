// ============================================================
//  TAGESBERICHT · DESIGN TB.2 lot 8 — la semaine en miniature (décision n° 1 : colonne de CONTEXTE, après les
//  Aufträge ; décision n° 3 muette : en une colonne, APRÈS le jour). Clé tagesbericht:design seulement, client seul.
//   ① les 7 jours de la KW du jour affiché, en liste ARIA (ol > li > button), le jour affiché marqué (aria-current) ;
//   ② les états (erfasst · offen · frei · kommt noch) et les heures quand la source KW les a calculées ;
//   ③ la navigation : un clic (ou Entrée : un vrai <button>) ouvre ce jour ; « Woche öffnen » ouvre la KW ;
//   ④ les lectures : AUCUNE de plus — la vue Tag lit déjà la grille du mois (lundi … dimanche), qui contient la KW ;
//   ⑤ clé AUS (absente, « aus », « AN », sans le module) : pas une trace, mêmes octets, mêmes lectures.
//  Aucune personne réelle : la démo de la maison et des jours inventés.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import { TAGESBERICHT_CSS } from "../../../styles/tagesbericht.js";
import path from "node:path";

const D = vi.hoisted(() => ({ speicher: null, bericht: null, lesungen: [], bandAn: false }));
vi.mock("../../../lib/frage.js", () => ({ frage: async () => null }));
vi.mock("../../../supabase.js", () => ({ supabase: { auth: { onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } } }));
vi.mock("../../dispoteam/kontenLeser.js", () => ({ dispoKontenLesen: async () => ({ konten: null, grund: "lokal" }) }));
vi.mock("../../gemeinsam/enteteModell.js", async (orig) => ({ ...(await orig()), useModulBandMelden: () => {}, enteteVueAn: () => D.bandAn }));
vi.mock("../hooks.js", async (orig) => ({
  ...(await orig()),
  // chaque appel = une demande de lecture (profil, von, bis) ; react-query n'en fait qu'une par clé
  useBericht: (profil, von, bis) => {
    D.lesungen.push(`${profil || "ich"}|${von}|${bis}`);
    const b = D.bericht ? D.bericht : D.speicher.lesen({ profil, von, bis });
    return { bericht: b, laedt: false, fehler: null, neuLaden: () => {} };
  },
  useTagSpeichern: () => ({ speichern: async () => null, laeuft: false, fehler: null, zuruecksetzen: () => {} }),
  useHinweis: () => ({ hinweis: null, laedt: false, fehler: null, bestaetigen: async () => null, laeuft: false, bestaetigenFehler: null }),
  useHinweisAngaben: () => ({ angaben: null, laedt: false, fehler: null, neuLaden: () => {}, schreiben: async () => null, laeuft: false }),
  tagesberichtNeuLaden: () => {},
}));

import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { demoSpeicherErstellen, DEMO_PROFILE } from "../demo.js";
import MeinTagesbericht from "../components/MeinTagesbericht.jsx";

const HEUTE = "2026-11-25";   // mercredi, KW 48 (23.11. – 29.11.)
const KW48 = ["2026-11-23", "2026-11-24", "2026-11-25", "2026-11-26", "2026-11-27", "2026-11-28", "2026-11-29"];
const M = "tagesbericht:modul", DS = "tagesbericht:design";
const AN = { [M]: "an", [DS]: "an" };
const AUS = {
  "sans clé design": { [M]: "an" },
  "« aus »": { [M]: "an", [DS]: "aus" },
  "« AN » majuscules": { [M]: "an", [DS]: "AN" },
  "design sans le module": { [DS]: "an" },
};
const karte = (k) => schalterLeserSetzen(k === undefined ? null : () => k);

// une semaine inventée : lundi saisi avec heures, mardi rien (offen), mercredi = aujourd'hui rien (offen),
// jeudi à venir, vendredi « frei » posé d'avance, samedi et dimanche libres
const BERICHT = Object.freeze({
  profil_id: "p-ich", standard: { von: "08:00", bis: "16:30" }, person: {}, themen: [],
  funktionen: [{ id: "f-1", name: "Disposition", position: 1 }],
  zuordnungen: [{ funktion_id: "f-1", art: "haupt", gueltig_ab: "2026-01-01", gueltig_bis: null }],
  tage: [
    { datum: "2026-11-23", status: "buero", von: "08:00", bis: "16:30", eintraege: [{ thema_id: "t-1", erledigt: "Touren geplant" }] },
    { datum: "2026-11-27", status: "frei", von: null, bis: null, eintraege: [] },
  ],
});

function rendern(el, { bericht = null } = {}) {
  D.speicher = demoSpeicherErstellen({ heute: HEUTE });
  D.bericht = bericht; D.lesungen = [];
  return renderToStaticMarkup(el);
}
const mein = (p = {}, o) => rendern(<MeinTagesbericht heute={HEUTE} ansicht="tag" {...p} />, o);
const miniTeil = (h) => { const a = h.indexOf('class="tb-miniwoche"'); return a < 0 ? "" : h.slice(a, h.indexOf("</section>", a)); };
const knoepfe = (h) => [...miniTeil(h).matchAll(/<button[^>]*data-datum="([^"]+)"[^>]*>/g)].map((m) => ({ datum: m[1], tag: m[0] }));
const zeile = (h, d) => { const t = miniTeil(h); const a = t.indexOf(`data-datum="${d}"`); return t.slice(a, t.indexOf("</button>", a)); };

beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-25T10:00:00Z")); try { globalThis.localStorage?.clear?.(); } catch { /* sans stockage */ } });
afterEach(() => { vi.useRealTimers(); karte(undefined); D.bandAn = false; });

describe("① les sept jours de la KW du jour affiché, en liste ARIA, au bon endroit", () => {
  it("clé AN, vue Tag : ol > 7 li > button (lundi … dimanche), le jour affiché porte aria-current", () => {
    karte(AN);
    for (const bandAn of [false, true]) {
      D.bandAn = bandAn;
      const h = mein();
      const t = miniTeil(h);
      expect(t, "la mini-semaine est rendue").not.toBe("");
      expect(t).toMatch(/<h3[^>]*>Diese Woche<\/h3>/);
      expect(t).toMatch(/<ol class="tb-miniwoche-liste" aria-label="KW 48 · 23\.11\.2026 – 29\.11\.2026">/);
      expect((t.match(/<li\b/g) || []).length).toBe(7);
      const k = knoepfe(h);
      expect(k.map((x) => x.datum)).toEqual(KW48);
      for (const x of k) expect(x.tag).toMatch(/type="button"/);
      expect(k.filter((x) => /aria-current=/.test(x.tag)).map((x) => x.datum)).toEqual([HEUTE]);
      expect(t).not.toMatch(/<select|<a\b/);
    }
  });
  it("un autre jour affiché (mardi 24.11.) : la même KW, et c'est lui qui est marqué", () => {
    karte(AN);
    const h = mein({ datum: "2026-11-24" });
    const k = knoepfe(h);
    expect(k.map((x) => x.datum)).toEqual(KW48);
    expect(k.filter((x) => /aria-current=/.test(x.tag)).map((x) => x.datum)).toEqual(["2026-11-24"]);
  });
  it("placement : un enfant propre de .tb-zwei, APRÈS le jour (tb-zwei-arbeit) et AVANT Ziele (tb-zwei-unten) — au bureau la feuille le met dans la colonne de contexte, sous les Aufträge", () => {
    karte({ ...AN, "tagesbericht:ziele": "an" });
    const h = mein();
    const woche = h.indexOf('class="tb-zwei-woche"');
    expect(woche).toBeGreaterThan(h.indexOf('class="tb-zwei-arbeit"'));
    expect(h.indexOf('class="tb-miniwoche"')).toBeGreaterThan(woche);
    if (h.includes('class="tb-zwei-unten"')) expect(woche).toBeLessThan(h.indexOf('class="tb-zwei-unten"'));
    expect(h).toMatch(/<section class="tb-miniwoche" aria-labelledby="[^"]+"/);
  });
  it("hors vue Tag (KW, Monat, Jahr) et en lecture d'un autre : pas de mini-semaine", () => {
    karte(AN);
    for (const a of ["kw", "monat", "jahr"]) expect(mein({ ansicht: a }), a).not.toContain('class="tb-miniwoche"');
    expect(mein({ profil: DEMO_PROFILE.ben, nurLesen: true, bandMelden: false })).not.toContain("tb-miniwoche");
  });
});

describe("② les états et les heures (la règle de la KW-Leiste)", () => {
  it("erfasst · offen · frei · kommt noch, et les heures du lundi (8,5 Std.) ; la ligne de la semaine", () => {
    karte(AN);
    const h = mein({}, { bericht: BERICHT });
    const zustand = (d) => (zeile(h, d).match(/data-zustand="([a-z]+)"/) || [])[1];
    // train11 (demande de la propriétaire, 27.11.2026) : le vendredi posé « Frei » d'avance est SAISI (le statut suffit) —
    //  la ligne dit « erfasst » avec la pastille du vrai statut (hier : « – frei », sans motif) ; seuls le samedi et le
    //  dimanche non saisis restent « frei »
    expect(KW48.map(zustand)).toEqual(["erfasst", "offen", "offen", "kommt", "erfasst", "frei", "frei"]);
    expect(zeile(h, "2026-11-23")).toContain("erfasst");
    expect(zeile(h, "2026-11-23")).toContain("8,5 Std.");
    // M3 · hotfix « Diese Woche » (décision de la propriétaire, 27.11.2026) : le statut REMPLACE le mot « erfasst », dans la
    //  colonne d'état, avec le marqueur de la légende (✓ pour un statut de travail, F pour Frei) ; plus de pastille près de la date
    expect(zeile(h, "2026-11-23")).toMatch(/class="tb-miniwoche-zustand" data-marken="ja" data-art="erfasst"><span class="tb-marke tb-marke--erfasst"[^>]*>✓<\/span>Büro</);
    expect(zeile(h, "2026-11-23")).not.toContain("tb-miniwoche-status");
    expect(zeile(h, "2026-11-24")).toContain("offen");
    expect(zeile(h, "2026-11-25")).toContain("heute");
    expect(zeile(h, "2026-11-26")).toContain("kommt noch");
    expect(zeile(h, "2026-11-27")).toMatch(/class="tb-miniwoche-zustand" data-marken="ja" data-art="frei"><span class="tb-marke tb-marke--frei"[^>]*>F<\/span>Frei</);
    expect(zeile(h, "2026-11-28")).toContain("frei");
    for (const d of KW48.slice(1)) expect(zeile(h, d), d).not.toContain("Std.");
    // jamais la couleur seule : chaque état a son mot (et sa marque, cachée au lecteur d'écran)
    //  M3 · légende (27.11.2026) : la marque est le marqueur unique de l'état (✓, !, U, K, S, F, FT ; caché au lecteur d'écran)
    for (const d of KW48) expect(zeile(h, d), d).toMatch(/class="tb-miniwoche-zustand"[^>]*>(<span (class="tb-marke [^"]*" data-marke="[a-z]+" )?aria-hidden="true">[^<]*<\/span>)?[\p{L} ]+</u);
    // la ligne de la semaine compte EXACTEMENT ce que la liste montre (train11 : wocheAnsicht) — 2 lignes « erfasst »
    expect(miniTeil(h)).toContain("2 von 5 Arbeitstagen erfasst · 8,5 Std.");
  });
});

describe("③ la navigation (miniHooks : un tap sur le bouton)", async () => {
  vi.resetModules();
  const { miniReact, rendern: hookRendern, finden, zuruecksetzen } = await import("../../anforderungen/__tests__/miniHooks.js");
  vi.doMock("react", async () => { const R = await vi.importActual("react"); const m = miniReact(R);
    const extra = { useSyncExternalStore: (_s, get) => get() };
    return { ...m, ...extra, default: { ...m.default, ...extra } }; });
  // le jour lui-même n'est pas l'objet du banc : un témoin qui dit quel jour est ouvert
  vi.doMock("../components/TagEditor.jsx", async () => { const { createElement } = await vi.importActual("react");
    return { default: ({ datum }) => createElement("div", { "data-zeuge": datum }) }; });
  const R = await import("react");
  const { schalterLeserSetzen: setzen } = await import("../../../lib/schalterKarte.js");
  const { default: Mein } = await import("../components/MeinTagesbericht.jsx");
  beforeEach(() => { zuruecksetzen(); D.bericht = BERICHT; D.lesungen = []; setzen(() => AN); });
  afterEach(() => { setzen(null); D.bericht = null; });

  it("un clic sur lundi ouvre lundi ; la grille du mois couvre la KW : aucune lecture de plus", async () => {
    const el = R.createElement(Mein, { heute: HEUTE, ansicht: "tag" });
    let b = await hookRendern(el, R);
    expect(finden(b, "data-zeuge").map((n) => n.props["data-zeuge"])).toEqual([HEUTE]);
    const vorher = new Set(D.lesungen);
    const tage = finden(b, "data-datum").filter((n) => n.type === "button" && KW48.includes(n.props["data-datum"]));
    expect(tage.map((n) => n.props["data-datum"])).toEqual(KW48);
    tage[0].props.onClick({ preventDefault() {} });
    b = await hookRendern(el, R);
    expect(finden(b, "data-zeuge").map((n) => n.props["data-zeuge"])).toEqual(["2026-11-23"]);
    const markiert = finden(b, "data-datum").filter((n) => n.type === "button" && n.props["aria-current"]);
    expect(markiert.map((n) => n.props["data-datum"])).toEqual(["2026-11-23"]);
    expect(new Set(D.lesungen)).toEqual(vorher);   // même (profil, von, bis) : react-query ne relit pas
  });
  it("« Woche öffnen » ouvre la vue KW de cette semaine", async () => {
    const el = R.createElement(Mein, { heute: HEUTE, ansicht: "tag" });
    let b = await hookRendern(el, R);
    const auf = finden(b, "data-anker", "tagesbericht.miniwoche.kw");
    expect(auf).toHaveLength(1);
    auf[0].props.onClick({ preventDefault() {} });
    b = await hookRendern(el, R);
    expect(finden(b, "data-zeuge")).toHaveLength(0);
    expect(finden(b, "className", "tb-kw")).toHaveLength(1);
  });
});

describe("④ les lectures : la mini-semaine ne lit rien", () => {
  it("vue Tag : les mêmes demandes (profil, von, bis) avec et sans la mini-semaine (clé AN contre clé AUS)", () => {
    karte(AUS["sans clé design"]);
    mein(); const ohne = [...D.lesungen];
    karte(AN);
    const h = mein(); const mit = [...D.lesungen];
    expect(h).toContain('class="tb-miniwoche"');
    expect(mit).toEqual(ohne);
    expect(mit).toHaveLength(1);
    // la lecture de la vue Tag couvre la KW entière (la grille du mois va du lundi au dimanche)
    const [, von, bis] = mit[0].split("|");
    expect(von <= KW48[0] && bis >= KW48[6]).toBe(true);
  });
  it("le composant (et kalenderZustand.js) ne connaît ni hook de lecture, ni dépôt, ni RPC, ni table de paie", () => {
    for (const f of ["components/MiniWoche.jsx", "kalenderZustand.js"]) {
      const src = fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht", f), "utf8");
      expect(src, f).not.toMatch(/useBericht|useQuery|repository|supabase|\.rpc\(|(?<!Array)\.from\(|lohn|urlaub_|abwesenheit|zeitbefund|stundenzettel/i);
      expect(src, f).not.toMatch(/#[0-9a-fA-F]{3,8}\b|style=\{/);
    }
  });
});

describe("⑤ clé AUS : pas une trace, les octets et les lectures d'hier", () => {
  it.each(Object.keys(AUS))("%s : chaque vue de Mein = le rendu « module seul », mêmes lectures", (n) => {
    const FAELLE = { tag: {}, gestern: { datum: "2026-11-24" }, kw: { ansicht: "kw" }, monat: { ansicht: "monat" }, jahr: { ansicht: "jahr" },
      lesen: { profil: DEMO_PROFILE.ben, nurLesen: true, bandMelden: false } };
    for (const [f, p] of Object.entries(FAELLE)) {
      karte(AUS["sans clé design"]);
      const hier = mein(p); const hierL = [...D.lesungen];
      karte(AUS[n]);
      const jetzt = mein(p);
      expect(jetzt, f).toBe(hier);
      expect(D.lesungen, f).toEqual(hierL);
      expect(jetzt, f).not.toMatch(/tb-miniwoche|tb-zwei-woche|Diese Woche/);
    }
  });
});

// R1 du k97p D78 : le scope CSS de la mini-semaine est gardé par un banc — toute règle qui nomme tb-miniwoche ou
// tb-zwei-woche commence par .tb-modul[data-design] (à l'intérieur d'un @media aussi) ; tue les mutants M6/M7.
describe("⑤ le scope CSS de la mini-semaine : sous .tb-modul[data-design], toujours", () => {
  it("chaque sélecteur tb-miniwoche / tb-zwei-woche commence par .tb-modul[data-design]", () => {
    const regeln = TAGESBERICHT_CSS.replace(/\/\*[\s\S]*?\*\//g, "").split("}").map((x) => x.trim()).filter(Boolean);
    let n = 0;
    for (const regel of regeln) {
      const teile = regel.split("{");
      if (teile.length < 2) continue;
      const selektor = teile[teile.length - 2];
      if (!/tb-miniwoche|tb-zwei-woche/.test(selektor)) continue;
      for (const sel of selektor.split(/,(?![^(]*\))/)) { n++; expect(sel.trim().startsWith(".tb-modul[data-design]"), sel).toBe(true); }
    }
    expect(n).toBeGreaterThanOrEqual(15);
  });
});
