// ============================================================
//  K-KONTINUITAET (C3, F38, 19.12.2026) — clé concept:v2_kontinuitaet_experte_1219, reprise sur c3 :
//   ① AUS : Steuerung, Szenarien, Modi (exercice ET plan réel), Strategie, Büro = À L'OCTET l'« avant », calculé ici :
//      les deux hôtes (V2Zwilling.jsx, BueroEcht.jsx) d'AUJOURD'HUI, moins la liste fermée des blocs du lot (les blocs du commit
//      qui a créé kontinuitaet.js, aucun sha écrit), chaque bloc trouvé EXACTEMENT 1 fois, sinon « NON PROUVÉ » ; copiés à côté
//      le temps du banc, puis rendus avec les mêmes clés. (K-TRAIN5-ROUGES 19.12 : l'avant n'est plus l'hôte relu dans l'histoire,
//      qui ignorait les lots fusionnés après, ex. K-ROUGES-C aud-d10-301 « Kosten in € » type=text ; cf. contre-épreuves ①bis) ;
//      contre-épreuve : clé AN → le rendu n'est plus celui d'avant ;
//   ② AN : l'écran Kontinuität est rendu (recherche, « Für Fachleute », retour par l'adresse) ;
//   ③ aucune donnée de paie : ni import, ni mot, ni montant ;
//   ④ aucun motif d'absence : seule la personne choisie compte, aucun motif n'est montré.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, beforeAll, afterAll, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { V2_ECRAN_STEUERUNG, V2_ECRAN_SZENARIEN, V2_ECRAN_MODI, V2_ZWILLING_SUITE, V2_ZWILLING_ECHT, V2_AUDIT_ZWILLING } from "../schalter.js";
import * as JETZT from "../V2Zwilling.jsx";
import * as JETZT_BUERO from "../BueroEcht.jsx";
import { V2_KONTINUITAET, FRAGE_PARAM, MODUS_PARAM, FACH, bueroUnterschied, bueroObjekte, zwillingSchluessel } from "../kontinuitaet.js";
import { BueroUnterschied, Fachleute, EinstellungenSuche } from "../Kontinuitaet.jsx";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const DIR = "src/modules/v2/ansicht/zwilling";
const git = (...a) => execFileSync("git", a, { cwd: WURZEL, encoding: "utf8", maxBuffer: 1 << 24 });
const REEL = "concept:v2_zwilling_reel_1219";
const BASIS = { [V2_ECRAN_STEUERUNG]: "an", [V2_ECRAN_SZENARIEN]: "an", [V2_ECRAN_MODI]: "an", [V2_ZWILLING_SUITE]: "an", [V2_ZWILLING_ECHT]: "an", [V2_AUDIT_ZWILLING]: "an" };
const TABS = [["ziele", "Ziele"], ["fristen", "Fristen"], ["szenarien", "Szenarien"], ["autonomie", "Selbstständigkeit"], ["einstellen", "Einstellen"], ["planspiel", "Digitaler Zwilling"]];
const STAND = { weeks: [{ monday: "2026-12-14", rows: [] }], sd: null, verf: null };
const ALT_WINDOW = globalThis.window;

function fenster(href) {
  const loc = (u) => { const x = new URL(u); return { href: x.href, origin: x.origin, pathname: x.pathname, search: x.search, hash: x.hash }; };
  const f = { schreiben: [], history: { state: null, replaceState(_s, _t, url) { f.schreiben.push(url); f.location = loc(new URL(url, f.location.href).href); } } };
  f.location = loc(href);
  return f;
}

// « avant » CALCULÉ (K-TRAIN5-ROUGES) : l'hôte d'aujourd'hui moins la liste fermée des blocs du lot. Les blocs sont les morceaux
// (1 ligne de contexte) du diff du commit qui a créé kontinuitaet.js ; un bloc = [aujourd'hui (contexte + lignes ajoutées),
// avant (contexte + lignes retirées)]. Chaque bloc doit être trouvé EXACTEMENT 1 fois dans le fichier, sinon throw « NON PROUVÉ ».
const BLOECKE_ZAHL = { "V2Zwilling.jsx": 8, "BueroEcht.jsx": 5 };   // liste fermée : nombre de blocs du lot par hôte
export function bloecke(diff) {
  const out = []; let b = null;
  for (const l of String(diff).split("\n")) {
    if (l.startsWith("@@")) { if (b) out.push(b); b = { neu: [], alt: [] }; continue; }
    if (!b || l.startsWith("\\")) continue;
    if (l.startsWith("+")) b.neu.push(l.slice(1)); else if (l.startsWith("-")) b.alt.push(l.slice(1));
    else if (l.startsWith(" ")) { b.neu.push(l.slice(1)); b.alt.push(l.slice(1)); }
  }
  if (b) out.push(b);
  return out.map((x) => [x.neu.join("\n") + "\n", x.alt.join("\n") + "\n"]);
}
export function avantBerechnen(text, liste, name) {
  let t = text;
  for (const [neu, alt] of liste) {
    const n = t.split(neu).length - 1;
    if (n !== 1) throw new Error(`NON PROUVÉ : ${name} : bloc du lot trouvé ${n} fois (attendu 1) : ${neu.slice(0, 80)}`);
    t = t.replace(neu, () => alt);
  }
  return t;
}
// LISTE FERMÉE des lignes d'AUTRES lots posées depuis À L'INTÉRIEUR d'un bloc du lot (elles coupent son contexte d'une ligne) :
// [aujourd'hui, avant], chaque entrée trouvée EXACTEMENT 1 fois (même garde que les blocs), retirée AVANT les blocs du lot.
const FREMD = Object.freeze({
  "V2Zwilling.jsx": [
    // 5be9eb14936 (train 6, V2-PROFILE15, concept:v2_profile15_ecran_1220 AUS) : le mode Organisation, entre « karte » et Fachleute
    ['      {modus === "organisation" && org ? <OrganisationEcht /> : null}\n', ""],
    // fix:knopf_grund_rest_1220 (c3/rouges-tout1a-1220, clé fix AUS) : l'import ajouté sur la ligne d'import de Kontinuitaet.jsx et le title du bouton de Reiter, [aujourd'hui, avant]
    ["import { EinstellungenSuche, Fachleute, StrategieUnterschied } from \"./Kontinuitaet.jsx\";   import { knopfGrundRest } from \"../../../../lib/fixKnopfGrundRest1220.js\";   // fix:knopf_grund_rest_1220 (AUS : \u00e0 l'octet)\n", "import { EinstellungenSuche, Fachleute, StrategieUnterschied } from \"./Kontinuitaet.jsx\";\n"],
    ["              ? <div className=\"v2e-reihe\">{w.ziele.map((x) => <button key={x.tab} type=\"button\" className=\"v2e-knopf\" data-klein=\"\" data-geste={`v2-steuerung-${x.tab}`} disabled={typeof zuTab !== \"function\"} title={knopfGrundRest(typeof zuTab !== \"function\", \"Reiter hier nicht verf\u00fcgbar\")} onClick={() => zuTab(x.tab)}>{tt(x.label)}</button>)}</div>\n", "              ? <div className=\"v2e-reihe\">{w.ziele.map((x) => <button key={x.tab} type=\"button\" className=\"v2e-knopf\" data-klein=\"\" data-geste={`v2-steuerung-${x.tab}`} disabled={typeof zuTab !== \"function\"} onClick={() => zuTab(x.tab)}>{tt(x.label)}</button>)}</div>\n"],
  ],
  "BueroEcht.jsx": [],
});
export const ohneFremd = (text, name) => avantBerechnen(text, FREMD[name], name);
const erstesCommit = () => git("log", "--diff-filter=A", "--format=%H", "HEAD", "--", `${DIR}/kontinuitaet.js`).trim().split("\n").filter(Boolean).pop();
const losBloecke = (erste, datei) => {
  const liste = bloecke(git("diff", "--no-color", "-U1", `${erste}^`, erste, "--", `${DIR}/${datei}`));
  if (liste.length !== BLOECKE_ZAHL[datei]) throw new Error(`NON PROUVÉ : ${datei} : ${liste.length} blocs dans le commit du lot (liste fermée : ${BLOECKE_ZAHL[datei]})`);
  return liste;
};
const NAME_V = "__avant_c3_kont_V2Zwilling.jsx", NAME_B = "__avant_c3_kont_BueroEcht.jsx";
let AVANT = null, AVANT_BUERO = null, ERSTE = null;
beforeAll(async () => {
  const erste = ERSTE = erstesCommit();
  expect(erste, "commit créateur de kontinuitaet.js").toMatch(/^[0-9a-f]{40}$/);
  const lies = (d) => fs.readFileSync(path.join(WURZEL, DIR, d), "utf8");
  const v = avantBerechnen(ohneFremd(lies("V2Zwilling.jsx"), "V2Zwilling.jsx"), losBloecke(erste, "V2Zwilling.jsx"), "V2Zwilling.jsx");
  const b = avantBerechnen(ohneFremd(lies("BueroEcht.jsx"), "BueroEcht.jsx"), losBloecke(erste, "BueroEcht.jsx"), "BueroEcht.jsx");
  expect(v).not.toMatch(/kontinuitaet/i);
  expect(b).not.toMatch(/kontinuitaet/i);
  fs.writeFileSync(path.join(WURZEL, DIR, NAME_B), b);
  fs.writeFileSync(path.join(WURZEL, DIR, NAME_V), v.split('from "./BueroEcht.jsx"').join(`from "./${NAME_B}"`));
  AVANT = await import(`../${NAME_V}`);
  AVANT_BUERO = await import(`../${NAME_B}`);
}, 60000);
afterAll(() => { for (const n of [NAME_V, NAME_B]) { try { fs.unlinkSync(path.join(WURZEL, DIR, n)); } catch { /* déjà parti */ } } });
afterEach(() => { schalterLeserSetzen(null); if (ALT_WINDOW === undefined) delete globalThis.window; else globalThis.window = ALT_WINDOW; });

const alle = (M, B) => [r(h(M.V2Steuerung, { tabs: TABS, zuTab: () => {} })), r(h(M.V2Szenarien)), r(h(M.V2Modi)),
  r(h(M.StrategieEcht, { stand: STAND, heute: "2026-12-16" })), r(h(B.BueroEcht, { porten: { lesen: () => new Promise(() => {}) } }))].join("\n");
const ADR = `https://app.test/zwilling?${FRAGE_PARAM}=plaene&${MODUS_PARAM}=karte&x=1#oben`;

describe("① AUS : à l'octet l'avant calculé, l'adresse ni lue ni écrite", () => {
  const FALLE = [undefined, "aus", "AN", "true", "", "ein"];
  for (const reel of [false, true]) {
    it.each(FALLE.map((v) => [v]))(`valeur %s (plan réel ${reel ? "an" : "aus"})`, (v) => {
      const k = { ...BASIS, ...(reel ? { [REEL]: "an" } : {}), ...(v === undefined ? {} : { [V2_KONTINUITAET]: v }) };
      schalterLeserSetzen(() => k);
      globalThis.window = fenster(ADR);
      const vorher = alle(AVANT, AVANT_BUERO);
      globalThis.window = fenster(ADR);
      const jetzt = alle(JETZT, JETZT_BUERO);
      expect(jetzt.length).toBeGreaterThan(1000);
      expect(jetzt).toBe(vorher);
      expect(globalThis.window.schreiben).toEqual([]);
    });
  }
  it("①bis la liste des blocs est COMPLÈTE : appliquée à l'hôte du commit du lot, elle rend l'hôte de son parent, à l'octet", () => {
    for (const d of ["V2Zwilling.jsx", "BueroEcht.jsx"]) {
      expect(avantBerechnen(git("show", `${ERSTE}:${DIR}/${d}`), losBloecke(ERSTE, d), d)).toBe(git("show", `${ERSTE}^:${DIR}/${d}`));
    }
  });
  it("①bis contre-épreuve : un bloc absent (texte retouché) ou doublé → throw « NON PROUVÉ »", () => {
    const t = ohneFremd(fs.readFileSync(path.join(WURZEL, DIR, "V2Zwilling.jsx"), "utf8"), "V2Zwilling.jsx");
    const liste = losBloecke(ERSTE, "V2Zwilling.jsx");
    const [neu] = liste[3];
    expect(t.split(neu).length - 1).toBe(1);
    expect(() => avantBerechnen(t.replace(neu, () => neu.replace("\n", " \n")), liste, "x")).toThrow(/NON PROUVÉ/);
    expect(() => avantBerechnen(t + neu, liste, "x")).toThrow(/NON PROUVÉ/);
  });
  it("①bis contre-épreuve : un écart de rendu hors du lot injecté dans l'avant → la comparaison à l'octet est ROUGE", async () => {
    const v = fs.readFileSync(path.join(WURZEL, DIR, NAME_V), "utf8");
    const satz = 'tt("Auf dem Plan rechnen")';   // rendu par StrategieEcht (hors du lot)
    expect(v.split(satz).length - 1).toBe(1);
    const NV = "__avant_c3_kont_falsch_V2Zwilling.jsx";
    fs.writeFileSync(path.join(WURZEL, DIR, NV), v.replace(satz, 'tt("Auf dem Plan rechnen X")'));
    try {
      const F = await import(`../${NV}`);
      schalterLeserSetzen(() => BASIS);
      globalThis.window = fenster(ADR);
      const falsch = alle(F, AVANT_BUERO);
      globalThis.window = fenster(ADR);
      const jetzt = alle(JETZT, JETZT_BUERO);
      expect(falsch).toContain("Auf dem Plan rechnen X");
      expect(jetzt).not.toBe(falsch);
    } finally { for (const n of [NV]) { try { fs.unlinkSync(path.join(WURZEL, DIR, n)); } catch { /* déjà parti */ } } }
  });
  it("contre-épreuve : clé AN → ce n'est plus l'avant", () => {
    schalterLeserSetzen(() => ({ ...BASIS, [V2_KONTINUITAET]: "an" }));
    globalThis.window = fenster(ADR);
    const vorher = alle(AVANT, AVANT_BUERO);
    globalThis.window = fenster(ADR);
    expect(alle(JETZT, JETZT_BUERO)).not.toBe(vorher);
  });
});

describe("② AN : l'écran Kontinuität", () => {
  const AN = () => schalterLeserSetzen(() => ({ ...BASIS, [V2_KONTINUITAET]: "an" }));
  it("Steuerung : « Alle Einstellungen durchsuchen »", () => {
    AN(); globalThis.window = fenster(ADR);
    const html = r(h(JETZT.V2Steuerung, { tabs: TABS, zuTab: () => {} }));
    expect(html).toContain('data-anker="v2.steuerung.suche"');
    expect(html).toContain("Alle Einstellungen durchsuchen");
    expect(html).not.toMatch(/<select/);
  });
  it("Szenarien : la question revient par l'adresse, avec « Für Fachleute »", () => {
    AN(); globalThis.window = fenster(ADR);
    const html = r(h(JETZT.V2Szenarien));
    expect(html).toContain('data-fachleute="plaene"');
    expect(html).toContain("Für Fachleute");
  });
  it("Modi : le mode revient par l'adresse ; volet sur l'exercice, pas sur le plan réel", () => {
    AN(); globalThis.window = fenster(ADR);
    expect(r(h(JETZT.V2Modi))).toContain('data-fachleute="modus-karte"');
    schalterLeserSetzen(() => ({ ...BASIS, [REEL]: "an", [V2_KONTINUITAET]: "an" }));
    globalThis.window = fenster(ADR);
    expect(r(h(JETZT.V2Modi))).not.toContain("data-fachleute=");
  });
});

const PAIE = /lohn|gehalt|stundensatz|stundenlohn|verg[üu]tung|brutto|netto|€|\bEUR\b/i;
const MOTIF = /krank|urlaub|kur\b|elternzeit|unfall|attest|sonderurlaub|grund|motif/i;
describe("③ aucune donnée de paie", () => {
  it("aucun import de paie dans les sources du lot", () => {
    for (const f of ["kontinuitaet.js", "Kontinuitaet.jsx"]) {
      const imp = fs.readFileSync(path.join(WURZEL, DIR, f), "utf8").split("\n").filter((l) => /^\s*import\b/.test(l)).join("\n");
      expect(imp, f).not.toMatch(/lohn|abwesenheit|woche|vertretungQuelle/i);
    }
  });
  it("pièces Kontinuität rendues AN : aucun mot ni montant de paie", () => {
    schalterLeserSetzen(() => ({ ...BASIS, [V2_KONTINUITAET]: "an" }));
    globalThis.window = fenster(ADR);
    const teile = [r(h(EinstellungenSuche, { tabs: TABS, fragen: [{ id: "plaene", titel: "Pläne" }] })),
      ...Object.keys(FACH).map((id) => r(h(Fachleute, { id, schluessel: zwillingSchluessel(), jetzt: new Date("2026-12-19T09:00:00Z") })))];
    expect(teile.join("").length).toBeGreaterThan(500);
    for (const t of teile) expect(t).not.toMatch(PAIE);
  });
});

describe("④ aucun motif d'absence", () => {
  const PROFILE = [{ profil: "einsatzleiter", konten: [{ id: "k1", name: "Eins", grund: "Krankheit" }, { id: "k2", name: "Zwei", grund: "Urlaub" }], vertretung: "chefin" }];
  const ALT = { profile: PROFILE, offen: [{ id: "f1", titel: "Ersatz einplanen", frist: "2026-12-21", profile: ["einsatzleiter"], inhaber: [], grund: "Krankheit" }] };
  const NEU = { profile: PROFILE, offen: [{ id: "f1", titel: "Ersatz einplanen", frist: "2026-12-20", profile: ["einsatzleiter"], inhaber: [], grund: "Elternzeit" }, { id: "f3", titel: "Fahrzeug melden", frist: null, profile: ["einsatzleiter"], inhaber: [] }] };
  it("comparaison Büro et volet : ni motif, ni id technique ; dates TT.MM.JJJJ", () => {
    schalterLeserSetzen(() => ({ ...BASIS, [V2_KONTINUITAET]: "an" }));
    const html = r(h(BueroUnterschied, { u: bueroUnterschied(ALT, NEU, ["k1"]) })) + r(h(Fachleute, { id: "buero", gelesen: new Date("2026-12-19T09:00:00Z"), jetzt: new Date("2026-12-19T09:05:00Z"), objekte: bueroObjekte(NEU) }));
    expect(html).toContain("Fahrzeug melden");
    expect(html).not.toMatch(MOTIF);
    expect(html).not.toMatch(/\bk1\b|\bk2\b|\bf1\b|\bf3\b/);
    expect(html).not.toMatch(/\d{4}-\d{2}-\d{2}/);
    expect(html).toMatch(/\d{2}\.\d{2}\.\d{4}/);
  });
});
