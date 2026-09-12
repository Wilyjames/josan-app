import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { parse } from "@babel/parser";
import traverseModule from "@babel/traverse";
import { describe, expect, it } from "vitest";
import auto from "../i18n.auto.js";
import { setActiveLang, ttFor } from "../i18n.js";
import { dateLabel, monthLabel, weekLabel } from "../lib/dates.js";

const traverse = traverseModule.default || traverseModule;
const LANGUES = ["fr", "en", "tr", "pl", "ro"];
const TERMES_INTERNATIONAUX = new Set([
  // 12.09.2026 : « Josan Cockpit » est le NOM DE LA MAISON, pas une phrase.
  // Il etait passe par tt(), ce qui le donnait a traduire en cinq langues et
  // rendait cinq bancs rouges pour une marque. Les deux moities y etaient
  // deja ; la paire manquait.
  "Josan Cockpit",
  "Josan", "JOSAN", "Cockpit", "COCKPIT", "Josan-Bahnbetrieb", "SharePoint",
  "WhatsApp", "Facebook", "Instagram", "TikTok", "CSV", "TXT", "DATEV-Export",
  "PIN", "E-Mail", "Reset", "OK", "TÜV", "LN", "RE", "LO", "KW", "h", "L",
  "km", "€/h", "n", "M", "wchip", "kf-item", "Romuald Wilfrid Nya",
  // 05.09.2026 (verificateur de la vague « front-end premium ») — QUATRE JETONS
  // QUI VOYAGENT DEJA SANS TRADUCTION, ET QUE LE DICTIONNAIRE LE PROUVE.
  //  · « /h » : la meme unite que « €/h », deja declaree une ligne plus haut
  //    (LohnBereich.jsx l.778, ligne du taux herite).
  //  · « J-30 » / « J-7 » : les reperes de la fenetre d'avertissement. Ils sont
  //    ecrits TELS QUELS a l'interieur des phrases deja traduites dans les cinq
  //    langues (i18n.auto.js : « (J-30/J-7 Warnung) » reste « (J-30/J-7) » en
  //    fr, en, tr, pl et ro) — les traduire dans une pastille et pas dans la
  //    phrase voisine ferait deux verites sur le meme ecran.
  //  · « System-Health » : le nom du menu de l'Administrator, jamais traduit
  //    (MonatsAbschluss.jsx le dit deja dans son commentaire, l.372).
  // Ce sont des SIGLES, pas une dette : chacun est nomme et justifie par ce que
  // le dictionnaire fait deja de lui, et aucune place n'est ouverte pour une
  // phrase neuve.
  "/h", "J-30", "J-7", "System-Health",
]);

// OUTILLAGE DE SEMIS — HORS PERIMETRE, ET DIT COMME TEL.
// `saat.js` / `SaatPanel.jsx` fabriquent des donnees de VERIFICATION : des
// noms propres (Alpha, Bravo…), une adresse de chantier fictive, et un
// panneau qui n'apparait qu'avec `?saat=1` dans l'URL. Aucun utilisateur ne
// les voit en exploitation normale.
//
// Les exclure n'affaiblit pas I6 : « Alpha » n'est pas un mot a traduire, et
// le banc le signalait uniquement parce que ses regex attrapent tout champ
// minuscule suivi d'une chaine. Le vrai risque serait une exclusion LARGE et
// muette — d'ou deux noms de fichiers en dur, qui sautent aux yeux le jour ou
// quelqu'un voudrait y ranger de l'ecran veritable.
const SAAT_DATEIEN = ["saat.js", "SaatPanel.jsx"];
const istSaatWerkzeug = (f) => SAAT_DATEIEN.some((n) => String(f).endsWith(n));

// LE PREMIER ECRAN DES 69 — « Le garde des six langues exclut, sans le dire,
// le premier ecran des 69 » (02.09.2026, agents ; R23 · A8).
// Ici vivait une ligne nue, sans un mot d'explication, qui faisait sauter
// `AuthGate.jsx` au parcours. Elle mettait hors du banc le SEUL ecran que les
// soixante-neuf voient avant d'avoir un compte — et le seul qui porte le
// selecteur de langue, l'etat applicatif n'etant pas encore charge. Banc vert,
// ecran allemand, pendant toute la vie du garde.
//
// L'ecran est desormais PARCOURU comme tout le reste de `src/`. Ce qu'il doit
// encore est nomme, phrase par phrase, ci-dessous : une dette plafonnee et
// lisible, qui ne peut que retrecir. Une phrase NOUVELLE d'AuthGate.jsx sans
// traduction — le scenario exact du defaut — n'est pas dans cette liste et fait
// rougir le banc sur-le-champ.
//
// Payer cette dette appartient a `src/AuthGate.jsx` et aux dictionnaires
// (R23 · A8, defauts ① et ④, renvoyes au module « app ») : ce banc la mesure,
// il ne la paie pas.
const GATE_DATEI = `${path.sep}AuthGate.jsx`;
// Quatre textes JSX ecrits en dur, hors de tt() : AuthGate.jsx l.305, l.312,
// l.408, l.411 (ecran « nouveau mot de passe » et ligne de credit).
//
// 03.09.2026, R23 · A8 ④ — DEUX SONT PAYES, ET LEURS PLACES SE FERMENT.
// « Neues Passwort » et « Abbrechen » sont entres dans tt() (AuthGate.jsx
// l.350, l.352, l.357) et sont traduits dans les cinq langues : plus aucun
// JSXText de l'ecran ne les porte. Les laisser inscrits ne coutait rien
// aujourd'hui, mais laissait DEUX places libres sous le plafond de quatre :
// deux phrases neuves ecrites en dur demain auraient pu s'y ranger sans
// faire rougir personne. Une dette qui ne retrecit pas quand elle est payee
// est un droit de tirage. Restent les deux lignes de credit — un nom propre
// et une date, que le n°356 ne demande a personne de traduire.
const GATE_SCHULD_TEXTE = [
  "© 2026 · Entwickelt von", "· Entwickelt von",
];
// Seize cles de tt() propres a cet ecran qu'`i18n.auto.js` ne porte dans AUCUNE
// des cinq langues. Plafond mesure le 02.09.2026 : il ne doit jamais remonter.
//
// 03.09.2026 — WILFRID TRANCHE (Q24) : LE PLAFOND COMPTE CE QUI EST DU.
// La liste etait vide, et elle disait vrai : les seize phrases de l ecran de
// connexion sont traduites en en, tr, pl et ro (src/i18n.auto.js, posees par la
// session apres la vague des 42 agents). Mais TROIS phrases d erreur de
// AuthGate.jsx vivaient hors de tt() — 429, compte non active, service coupe —
// et une dette cachee hors du traducteur est une dette que le plafond ne compte
// pas. Elles sont entrees dans tt() ce jour (AuthGate.jsx, anmeldeFehlerText) :
// le plafond monte donc de 0 a 3, et les trois clefs sont NOMMEES ici, jamais
// pardonnees en bloc. Fait mesure : ces trois clefs n existent dans AUCUNE des
// cinq langues tant que la session ne les a pas posees dans i18n.auto.js.
// Le plafond RETOMBE A ZERO des que la session aura pose les traductions —
// aucune de ces trois clefs n a le droit de rester ici une fois payee (le banc
// agenten-r23 ⑤bis rougit sur-le-champ si l une d elles y survit).
const GATE_SCHULD_KEYS = [
  // 03.09.2026 (Q24, Wilfrid) : les trois phrases d erreur sont entrees dans tt()
  // et la session a pose leurs cinq traductions. Dette payee, liste VIDE — le
  // plafond compte ce qui est DU, et il retombe a zero des que c est paye.
];
function fichiersJsx(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(dir, entry.name);
    return entry.isDirectory() ? fichiersJsx(file)
      : (entry.name.endsWith(".jsx") && !istSaatWerkzeug(file)) ? [file] : [];
  });
}

function clesInterface() {
  const src = path.resolve(process.cwd(), "src");
  const cles = new Set();
  const ausserhalbGate = new Set();
  const textesBruts = [];
  const gateGesehen = [];
  for (const file of fichiersJsx(src)) {
    const istGate = file.endsWith(GATE_DATEI);
    const ast = parse(fs.readFileSync(file, "utf8"), { sourceType: "module", plugins: ["jsx"] });
    traverse(ast, {
      CallExpression(p) {
        if (p.node.callee.type === "Identifier" && p.node.callee.name === "tt" && p.node.arguments[0]?.type === "StringLiteral") {
          cles.add(p.node.arguments[0].value);
          if (istGate) gateGesehen.push(p.node.arguments[0].value);
          else ausserhalbGate.add(p.node.arguments[0].value);
        }
      },
      JSXText(p) {
        const texte = p.node.value.replace(/\s+/g, " ").trim();
        if (!/[A-Za-zÀ-ž]/.test(texte) || TERMES_INTERNATIONAUX.has(texte)) return;
        if (istGate && GATE_SCHULD_TEXTE.includes(texte)) return;
        textesBruts.push(`${path.relative(src, file)}: ${texte}`);
      },
    });
  }
  // La dette ne pardonne QUE les phrases propres a l'ecran d'accueil : la meme
  // clef employee ailleurs reste due partout, sans remise.
  const erlassen = new Set(GATE_SCHULD_KEYS.filter((cle) => !ausserhalbGate.has(cle)));
  return {
    cles: [...cles].filter((cle) => /[A-Za-zÀ-ž]/.test(cle) && !TERMES_INTERNATIONAUX.has(cle) && !erlassen.has(cle)),
    textesBruts,
    gateGesehen,
  };
}

describe("couverture i18n globale Mitarbeiter + Disposition", () => {
  const { cles, textesBruts, gateGesehen } = clesInterface();

  it("aucun texte JSX visible ne contourne tt()", () => expect(textesBruts).toEqual([]));

  // 02.09.2026, agents — R23 · A8. Le garde disait couvrir tout `src/` en
  // sautant l'ecran d'accueil sans le dire. Ces deux mesures rendent le
  // mensonge impossible : l'ecran est lu, et sa dette est bornee.
  it("l'écran d'accueil est parcouru comme le reste de src/", () => {
    expect(gateGesehen.length, "si AuthGate.jsx n'est plus lu, le trou du 02.09.2026 est revenu")
      .toBeGreaterThan(15);
    expect(cles, "les clés déjà traduites de l'écran d'accueil sont exigées comme les autres")
      .toContain("Passwort anzeigen");
  });

  it("la dette nommée de l'écran d'accueil ne peut que rétrécir", () => {
    // 03.09.2026 — WILFRID TRANCHE (Q24) : le plafond descend de 16 à 3. Seize
    // clés ont été payées, donc seize places se ferment derrière elles ; trois
    // phrases d'erreur sont entrées dans tt() et sont NOMMÉES ci-dessus, le
    // temps que la session pose leurs traductions. Un plafond qui ne suit pas
    // la dette redevient un droit de tirage.
    expect(GATE_SCHULD_KEYS.length, "03.09 : la dette de l'écran d'accueil est payée, le plafond vaut zéro")
      .toBeLessThanOrEqual(0);
    // 03.09.2026 — le plafond des textes JSX descend de 4 a 2 : deux dettes
    // payees (R23 · A8 ④), donc deux places qui se ferment derriere elles.
    expect(GATE_SCHULD_TEXTE.length, "plafond du 03.09.2026 : 2 textes JSX hors tt(), jamais un de plus")
      .toBeLessThanOrEqual(2);
  });

  for (const langue of LANGUES) {
    it(`${langue}: chaque clé d'interface possède une traduction`, () => {
      for (const cle of cles) expect(auto[langue], cle).toHaveProperty(cle);
    });
  }

  it("traduit les jours et le numéro de semaine", () => {
    expect(ttFor("fr", "Montag")).toBe("Lundi");
    expect(ttFor("en", "KW")).toBe("Week");
    expect(ttFor("tr", "Sonntag")).toBe("Pazar");
  });

  it("formate dates, mois et semaines dans la langue active", () => {
    setActiveLang("fr");
    expect(dateLabel(new Date(2026, 6, 19))).toBe("19/07/26");
    expect(monthLabel("2026-07").toLowerCase()).toContain("juillet");
    expect(weekLabel({ monday: "2026-07-13", tag: "13.07-19.07.26" })).toContain("Sem. 29");
    setActiveLang("de");
  });
});
