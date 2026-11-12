// ============================================================
//  14.08 · DÉFAUT n°134 — LA PAIE CHANGEAIT SANS LAISSER DE TRACE.
//
//  Mesuré au TEST 26, en production. À 03:32 la Lohnsteuerklasse de
//  `T14-MA-C` passe de « — » à « 3 — verheiratet ». À 03:34, relevé du
//  Verlauf :
//
//      158 Einträge · 8 heute · dernière entrée : 03:02
//      le mot « Steuerklasse » : absent du journal entier.
//
//  L'écran de ce même journal promet, en tête : « Jede Entscheidung der App
//  steht hier: wer, wann, was — vorher und nachher, mit Grund. »
//
//  ET CE N'EST PAS LA STKL SEULE. Tout passait par `setStammdaten`, qui écrit
//  l'état et un miroir — jamais le journal. Donc échappaient aussi :
//
//      · le GRUNDLOHN lui-même        (15 € → 25 €/h, sans une ligne)
//      · les Funktions-Zusätze         (propres ET valeur de départ)
//      · le taux fixe par fonction     (celui qui écrase tout)
//      · la Vertragsart                (elle fixe le Soll mensuel de l'AZK)
//      · la règle ÜZ                   (AZK ou paiement — Wortlaut 46)
//      · les Vertragsvolumen           (36/40/80/100/168 h)
//
//  C'est-à-dire exactement ce qui décide de ce que chacun touche. La StKl part
//  en plus dans l'export DATEV : une donnée légale (§38b EStG) modifiable sans
//  trace, alors que le Verlauf sait déjà archiver, filtrer par domaine et se
//  faire rectifier.
//
//  Deuxième forme du « déclencheur manquant » du n°128 : la machine est bonne,
//  personne ne l'appelle au bon moment.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");
const BLOC = APP.slice(APP.indexOf("function LohnSaetze("), APP.indexOf("function LohnSaetzeView"));

describe("n°134 · la trace existe, et elle est branchée", () => {
  it("① le journal du domaine « lohn » est écrit depuis cet écran", () => {
    expect(BLOC).toMatch(/logEreignis\(\{domaene:"lohn",aktion,ref,vorher:a,nachher:b\}\)/);
  });

  it("①bis le nom part dans `ref` — le seul champ que l'afficheur rend", () => {
    // Première version de cette correction : le Mitarbeiter était rangé dans
    // `details`. Mesuré à l'écran, le journal disait « grundlohn geaendert
    // 15 → 18 » SANS DIRE DE QUI — la donnée stockée, jamais montrée. C'est
    // mot pour mot le n°129 ; il aura fallu une semaine et une mesure pour
    // que je ne le refasse pas deux fois.
    expect(BLOC, "`details` ne passe pas par refText").not.toMatch(/logEreignis\(\{domaene:"lohn",aktion,details/);
    expect(BLOC).toMatch(/const journal=\(aktion,ref,vorher,nachher\)=>/);
    expect(BLOC).toMatch(/const spur=\(k,aktion,ref\)=>/);
  });

  it("② une valeur inchangée n'écrit rien — le journal n'est pas un compteur de clics", () => {
    expect(BLOC).toMatch(/if\(a===b\)return/);
  });

  it("③ un champ vide se lit « — », des deux côtés de la flèche", () => {
    expect(BLOC).toMatch(/const a=vorher==null\|\|vorher===""\?"—":String\(vorher\)/);
    expect(BLOC).toMatch(/const b=nachher==null\|\|nachher===""\?"—":String\(nachher\)/);
  });

  it("④ le journal ne peut jamais bloquer une saisie de paie", () => {
    // Un magasin indisponible ne doit pas empêcher de corriger un salaire.
    // 16.10.2026 · BUGS-947 · L01 — L'ANCRE EXIGEAIT UNE FORME, `try{…}catch{}`,
    // ET MEME LE TEXTE DU COMMENTAIRE DANS LE `catch`. Or `try/catch` ne
    // retient une promesse que si on l'attend : ici l'appel n'etait pas
    // attendu, donc le `catch` ne pouvait RIEN rattraper — la forme avait
    // l'air d'une protection sans en etre une. Le rejet est desormais pris
    // la ou il arrive, par `.catch(...)` sur la promesse elle-meme.
    // Le FAIT garde est le meme, et mieux tenu : le journal ne peut pas
    // bloquer la saisie, et son echec ne devient pas un rejet sans voix.
    // On le DERIVE : l'appel n'est pas attendu, et son rejet est pris.
    const i = BLOC.indexOf("logEreignis(");
    expect(i, "le journal n'est plus appele").toBeGreaterThan(-1);
    expect(BLOC.slice(Math.max(0, i - 6), i), "la saisie ATTEND le journal")
      .not.toContain("await ");
    expect(BLOC.slice(i), "un rejet du journal n'est pas pris")
      .toMatch(/logEreignis\([\s\S]{0,200}?\)\.catch\(/);
  });
});

describe("n°134 · une entrée par changement réel, pas une par caractère", () => {
  it("⑤ la valeur d'avant se prend au focus, la comparaison se fait au blur", () => {
    // `onChange` d'un champ number tire à chaque frappe : « 1 » puis « 15 ».
    expect(BLOC).toMatch(/onFocus:e=>\{vorherRef\.current\[k\]=e\.target\.value;\}/);
    expect(BLOC).toMatch(/onBlur:e=>\{const v0=vorherRef\.current\[k\]/);
  });

  it("⑥ la clé de trace distingue chaque case — MA, fonction, code", () => {
    for (const k of ["`std\\|\\${m\\.id}`", "`fn\\|\\${m\\.id}\\|\\${f}`",
      "`zu\\|\\${m\\.id}\\|\\${code}`", "`gz\\|\\${code}`", "`vol\\|\\${v\\.id}`"])
      expect(BLOC, `clé ${k}`).toMatch(new RegExp(k));
  });

  it("⑦ la trace est effacée après usage — pas de fuite entre deux cases", () => {
    expect(BLOC).toMatch(/delete vorherRef\.current\[k\]/);
  });
});

// n°282 : la huitième porte a été FERMÉE, pas oubliée. le propriétaire a supprimé le
// réglage ÜZ par Mitarbeiter le 19.08 (Wortlaut 154) — « les heures
// supplementaire vont au compteur » · « et sont considerer le moi d apres ».
// Une porte qui n'existe plus ne peut plus laisser de trace ; ce banc vérifie
// donc aussi qu'elle a bien disparu, sinon elle rouvrirait sans journal.
describe("n°134 · les sept portes de la paie sont couvertes", () => {
  // 03.09 (16 h) : codes en souligné, le balayage lit spur/pauseSpur. Les SEPT
  // portes restent les sept portes — seule l'orthographe change. Les cinq
  // dernières passaient par `spur(…)`, porte que le balayage ignorait : elles
  // gardaient l'espace faute d'être vues. Elles sont vues, donc soulignées.
  const attendus = [
    ["steuerklasse_geaendert", "la donnée légale §38b, celle du TEST 26"],
    ["grundlohn_geaendert", "le salaire lui-même"],
    ["fester_stundensatz_geaendert", "le taux qui écrase tout"],
    ["funktions_zusatz_geaendert", "le barème propre du Mitarbeiter"],
    ["funktions_zusatz_ausgangswert_geaendert", "la valeur de départ, pour tous les autres"],
    ["vertragsart_geaendert", "elle fixe le Soll mensuel"],
    ["vertragsvolumen_geaendert", "36/40/80/100/168 h"],
  ];
  for (const [aktion, pourquoi] of attendus)
    it(`⑧ « ${aktion} » — ${pourquoi}`, () => {
      expect(BLOC).toContain(`"${aktion}"`);
    });

  it("⑧bis la porte ÜZ n'existe plus du tout — ni réglage, ni trace à écrire", () => {
    expect(BLOC).not.toContain('"ueberzeit-regel geaendert"');
    expect(BLOC).not.toContain("UEBERZEIT_REGELN");
  });
});

describe("n°134 · le journal nomme QUI est concerné", () => {
  it("⑨ chaque entrée porte le Mitarbeiter — un montant sans nom ne sert à rien", () => {
    const n = (BLOC.match(/mitarbeiter:m\.name/g) || []).length;
    expect(n, "les cinq réglages qui visent une personne").toBeGreaterThanOrEqual(5);
  });

  it("⑩ et l'unité, pour qu'un « 2 » ne se lise pas comme des heures", () => {
    expect(BLOC).toMatch(/einheit:"EUR\/h"/);
    expect(BLOC).toMatch(/einheit:"h\/Monat"/);
  });

  it("⑪ les réglages globaux nomment la fonction ou la Vertragsart, pas un MA", () => {
    expect(BLOC).toMatch(/\{funktion:f,einheit:"EUR\/h"\}/);
    expect(BLOC).toMatch(/\{vertragsart:v\.label,einheit:"h\/Monat"\}/);
  });
});
