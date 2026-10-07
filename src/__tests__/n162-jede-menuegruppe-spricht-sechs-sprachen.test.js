// ============================================================
//  15.08 · DÉFAUT n°162 — TROIS GROUPES DE MENU PARLAIENT ALLEMAND À TOUT LE
//  MONDE.
//
//  TEST 7, clause 1, mesuré à l'écran dans les CINQ langues : sur les 16
//  groupes de la barre latérale, 13 se traduisaient et trois restaient
//  allemands — « UNTERKUNFT & FAHRTEN », « PROJEKTMANAGEMENT »,
//  « PROTOKOLL ». Zéro traduction sur cinq, partout. Ce sont exactement les
//  trois derniers arrivés (satellites du 08.08, Projektmanagement n°108,
//  Verlauf global n°99).
//
//  CAUSE, famille (iii) — un déclencheur qui manque : ajouter un groupe au
//  menu n'oblige à rien. Les treize autres ont leur entrée parce que
//  quelqu'un y a pensé ce jour-là.
//
//  CE BANC NE GARDE PAS TROIS MOTS, IL GARDE LA RÈGLE : il lit les groupes
//  dans le VRAI NAVG d'App.jsx, et exige que CHACUN — ceux d'aujourd'hui
//  comme celui qu'on ajoutera demain — parle les six langues. C'est le
//  déclencheur qui manquait.
//
//  RÉFÉRENCE : I6 du contrat (« a new German UI string ships with its 5
//  translations ») et le NAVG réel — jamais une liste recopiée.
// ============================================================
import { describe, it, expect, afterAll } from "vitest";
import { readFileSync } from "node:fs";
import { ttFor, tt, setActiveLang, LANGS } from "../i18n.js";

const SPRACHEN = ["fr", "en", "tr", "pl", "ro"];
// ------------------------------------------------------------
//  L'INSTRUMENT DOIT ÊTRE CELUI DE L'ÉCRAN (leçon 6, payée ici même).
//
//  Ce banc a d'abord mesuré avec `ttFor`, la recherche BRUTE. L'écran, lui,
//  passe par `tt`, qui sait replier « TITRE (…) » sur « TITRE » et couper sur
//  « · ». Les deux ne donnent pas le même verdict : `ttFor` criait au manque
//  là où l'écran affichait un titre traduit — et surtout, `tt` rendait
//  « Historique (wer hat was getan) », une moitié traduite que `ttFor` ne
//  voyait pas non plus. On mesure donc comme l'écran, puis on exige mieux
//  que le repli : la chaîne ENTIÈRE doit changer de langue.
// ------------------------------------------------------------
const wieAmSchirm = (lang, s) => { setActiveLang(lang); const v = tt(s); setActiveLang("de"); return v; };
afterAll(() => setActiveLang("de"));
const APP = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8")
  .replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

/** Les groupes tels que NAVG les déclare : ["GROUPE",[ ["id","Label",I.x], … ]]. */
const NAVG_BLOCK = APP.slice(APP.indexOf("const NAVG=["), APP.indexOf('["TEAM",[["konto"') + 400);
const GRUPPEN = [...new Set([...NAVG_BLOCK.matchAll(/\["([A-ZÄÖÜ][-A-ZÄÖÜ &.]+)",\[/g)].map((m) => m[1]))];
/** Les libellés d'entrées du même NAVG. */
const LABELS = [...new Set([...NAVG_BLOCK.matchAll(/\["[a-z0-9]+","([^"]+)",I\./g)].map((m) => m[1]))];
/** Mots qui sont les mêmes dans plusieurs langues — ce n'est pas de l'allemand oublié. */
// 07.10.2026 · SMART v2 (clause 384, réponse 2) : « SMART » est le nom du
// groupe de tête, un nom de marque de la maison, le même dans les six langues
// comme ADAC ou TEAM ; ses ENTRÉES (Lage, Josan-Assistent, Entscheidungen) se
// traduisent, elles, et le banc ② des libellés le tient.
const EIGENNAMEN = /^(ADAC|WhatsApp|Showroom|QR|PSA|TÜV|SYSTEM|TEAM|KW|SMART)$/i;

describe("n°162 · UNIT — chaque groupe du menu parle les six langues", () => {
  it("garde-fou : le NAVG réel est bien lu", () => {
    expect(GRUPPEN.length).toBeGreaterThanOrEqual(14);
    expect(LABELS.length).toBeGreaterThanOrEqual(50);
    expect(GRUPPEN).toContain("PROTOKOLL");
  });

  it("① AUCUN groupe ne reste en allemand — la règle, pas les trois cas", () => {
    const stumm = [];
    for (const g of GRUPPEN) {
      if (EIGENNAMEN.test(g)) continue;
      for (const lang of SPRACHEN)
        if (ttFor(lang, g) === g) stumm.push(`${lang} · ${g}`);
    }
    expect(stumm, stumm.join(" · ")).toEqual([]);
  });

  it("② les trois groupes mesurés le 15.08 ont bien leurs cinq traductions", () => {
    for (const g of ["UNTERKUNFT & FAHRTEN", "PROJEKTMANAGEMENT", "PROTOKOLL"])
      for (const lang of SPRACHEN) {
        const v = ttFor(lang, g);
        expect(v, `${lang} · ${g}`).not.toBe(g);
        expect(v.length, `${lang} · ${g} vide`).toBeGreaterThan(2);
      }
  });

  it("③ et aucune ENTRÉE de menu ne reste en allemand — mesurée COMME À L'ÉCRAN", () => {
    const stumm = [];
    for (const l of LABELS) {
      if (EIGENNAMEN.test(l)) continue;
      for (const lang of SPRACHEN)
        if (wieAmSchirm(lang, l) === l) stumm.push(`${lang} · ${l}`);
    }
    expect(stumm, stumm.join(" · ")).toEqual([]);
  });

  it("④ une MOITIÉ traduite n'est pas une traduction — la parenthèse aussi change de langue", () => {
    // « Verlauf (wer hat was getan) » donnait « Historique (wer hat was
    // getan) » : `tt` repliait sur « Verlauf » et laissait la parenthèse.
    // La preuve doit être ALLEMANDE, pas seulement un tréma : le turc écrit
    // « Tüm görevler », le roumain « Ședințe ». Seul « ß » est propre à
    // l'allemand ; pour le reste on cherche les mots mesurés le 15.08.
    const DEUTSCH = /ß|wer hat was getan|Nachträge|Führerschein|Abwesenheit|Fahrgemeinschaft|Unterkunft & Fahrten/i;
    const reste = [];
    for (const l of LABELS)
      for (const lang of SPRACHEN) {
        const v = wieAmSchirm(lang, l);
        if (DEUTSCH.test(v)) reste.push(`${lang} · ${v}`);
      }
    expect(reste, reste.join(" · ")).toEqual([]);
  });

  it("⑤ le groupe ne se confond pas avec l'entrée qu'il abrite", () => {
    // « Verlauf » est curé en « Historique » ; le GROUPE qui le contient
    // porte un autre mot, sinon la barre répète deux fois la même chose.
    expect(ttFor("fr", "PROTOKOLL")).not.toBe(ttFor("fr", "Verlauf").toUpperCase());
    expect(ttFor("fr", "PROTOKOLL")).toBe("JOURNAL");
    expect(ttFor("pl", "PROTOKOLL")).toBe("DZIENNIK");
  });
});

describe("n°162 · KETTE — du NAVG au dictionnaire, et l'ordre qui compte", () => {
  it("⑤ écran → dictionnaire : les six langues sont déclarées, l'allemand reste la source", () => {
    expect(LANGS.map(([k]) => k)).toEqual(["de", "fr", "en", "tr", "pl", "ro"]);
    for (const g of GRUPPEN) expect(ttFor("de", g), "l'allemand ne se traduit pas").toBe(g);
  });

  it("⑥ la correction vit APRÈS la fusion automatique — sinon la machine l'écrase", () => {
    const SRC = readFileSync(new URL("../i18n.js", import.meta.url), "utf8");
    const iAuto = SRC.indexOf("I18N_AUTO[lang]");
    const iKur = SRC.indexOf('"PROJEKTMANAGEMENT":"GESTION DE PROJET"');
    expect(iAuto).toBeGreaterThan(0);
    expect(iKur, "la correction serait écrasée au prochain passage").toBeGreaterThan(iAuto);
  });

  it("⑦ un groupe AJOUTÉ DEMAIN sans traduction ferait tomber ce banc", () => {
    // la garde ne connaît aucune liste figée : elle relit NAVG à chaque fois.
    const inconnu = "EIN NEUER BEREICH";
    expect(GRUPPEN).not.toContain(inconnu);
    for (const lang of SPRACHEN) expect(ttFor(lang, inconnu)).toBe(inconnu);
    // …donc si NAVG le déclarait, le test ① le verrait immédiatement.
  });
});
