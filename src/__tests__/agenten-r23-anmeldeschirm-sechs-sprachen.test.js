// ============================================================
//  R23 · A8 — LE PREMIER ÉCRAN DES 69 NE PARLE PAS SIX LANGUES,
//  ET C'EST LE BANC LUI-MÊME QUI L'A CACHÉ.
//
//  CE QUI L'A FAIT NAÎTRE. La maison a payé cher les six langues :
//  n°162 (chaque groupe de menu parle six langues), n°163 (la cloche
//  parle la langue du lecteur), n°348 (`<html lang>` suit la langue),
//  n°352, n°356. Le garde qui tient cette promesse pour TOUT `src/`
//  est `src/__tests__/i18n.coverage.test.js` : il parcourt chaque
//  `.jsx`, ramasse les clés de `tt()` et exige qu'`i18n.auto.js` les
//  porte en fr, en, tr, pl, ro.
//
//  Ce garde a une seule exception non documentée. Ligne 46 :
//
//      if (file.endsWith(`${path.sep}AuthGate.jsx`)) continue;
//
//  Les DEUX autres exclusions du même fichier (`saat.js`,
//  `SaatPanel.jsx`) portent trente lignes de commentaire qui disent
//  pourquoi elles sont légitimes. Celle-ci ne dit rien. Et le fichier
//  qu'elle laisse sortir n'est pas un outil de semis : c'est
//  l'ÉCRAN D'ACCUEIL — le seul écran que les soixante-neuf voient
//  avant d'avoir un compte, et le seul endroit où le sélecteur de
//  langue existe (l'état applicatif, lui, n'est pas encore chargé).
//
//  CE QUI EST MESURÉ ICI, jamais supposé : les clés `tt()` réellement
//  présentes dans `src/AuthGate.jsx`, lues par analyse du fichier, puis
//  passées à `ttFor(langue, clé)` — le VRAI traducteur de l'application,
//  celui qu'`AuthGate` appelle au rendu. Une clé que `ttFor` rend
//  identique à elle-même est une clé qui s'affiche en allemand.
//
//  LE SCÉNARIO. Un soudeur polonais ouvre l'application sur le
//  LIFEBOOK d'équipe, choisit « Polski » dans le sélecteur en haut de
//  l'écran de connexion, se trompe de mot de passe. L'écran lui répond
//  « E-Mail oder Passwort falsch. » Il choisit « Passwort vergessen? »
//  — le lien s'appelle toujours « Passwort vergessen? ». Le message de
//  confirmation arrive : « Falls ein Konto existiert, wurde eine E-Mail
//  zum Zurücksetzen gesendet. » Le sélecteur affiche Polski ; l'écran
//  entier reste allemand. Mesuré : 16 clés sur les 22 de cet écran (le
//  terme international « E-Mail » exclu) sont absentes des
//  dictionnaires en, tr, pl et ro. Le français, lui, les a toutes —
//  c'est ce qui rend le trou invisible à qui vérifie à la main.
//
//  R23, rubrique A8 (les six langues). Aucun euro, aucune règle de
//  fond : une promesse tenue à cinq langues sur six.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, expect, it } from "vitest";
import { ttFor, LANGS } from "../i18n.js";

const RACINE = process.cwd();
const GATE_PFAD = path.join(RACINE, "src", "AuthGate.jsx");
const GATE = fs.readFileSync(GATE_PFAD, "utf8");
const DECKUNG = fs.readFileSync(
  path.join(RACINE, "src", "__tests__", "i18n.coverage.test.js"), "utf8");

// Les termes que le banc global tient pour internationaux et n'exige nulle part.
const INTERNATIONAL = new Set(["E-Mail", "Josan", "Cockpit", "OK", "PIN"]);

/** Les clés `tt("…")` du fichier, lues à la source — pas une liste tenue à la main. */
function ttSchluessel(quelle) {
  const out = new Set();
  const re = /\btt\(\s*"((?:[^"\\]|\\.)*)"/g;
  let m;
  while ((m = re.exec(quelle)) !== null) {
    const s = m[1].replace(/\\"/g, '"').replace(/\\n/g, "\n").replace(/\\\\/g, "\\");
    if (/[A-Za-zÀ-ž]/.test(s) && !INTERNATIONAL.has(s)) out.add(s);
  }
  return [...out];
}

const CLES = ttSchluessel(GATE);
const AUTRES = LANGS.map(([k]) => k).filter((k) => k !== "de");

describe("R23 · A8 — l'écran d'accueil et les six langues", () => {
  it("la mesure est réelle : l'écran d'accueil porte bien une vingtaine de phrases traduisibles", () => {
    expect(CLES.length, "si ce compte tombe à zéro, la lecture du fichier a cassé — pas le défaut")
      .toBeGreaterThan(15);
    expect(CLES, "la phrase du n°338 passe bien par le traducteur")
      .toContain("Deine Sitzung ist abgelaufen. Bitte melde dich erneut an.");
  });

  it("le français, lui, est complet — c'est ce qui rendait le trou invisible", () => {
    const manquantes = CLES.filter((c) => ttFor("fr", c) === c);
    expect(manquantes, "le fr sert de témoin : s'il tombe, le défaut ci-dessous a changé de nature")
      .toEqual([]);
  });

  it.fails("① DÉFAUT — en, tr, pl et ro : l'écran de connexion répond en allemand", () => {
    const trous = {};
    for (const lang of AUTRES) {
      if (lang === "fr") continue;
      const manquantes = CLES.filter((c) => ttFor(lang, c) === c);
      if (manquantes.length) trous[lang] = manquantes;
    }
    expect(trous, "chaque langue doit rendre CHAQUE phrase de l'écran d'accueil").toEqual({});
  });

  it.fails("② DÉFAUT — le refus de connexion, la phrase la plus lue de l'app, n'existe qu'en allemand et en français", () => {
    const phrase = "E-Mail oder Passwort falsch.";
    expect(CLES, "la phrase est bien celle de AuthGate.jsx l.246").toContain(phrase);
    const muettes = ["en", "tr", "pl", "ro"].filter((l) => ttFor(l, phrase) === phrase);
    expect(muettes, "un homme qui se trompe de mot de passe doit lire pourquoi dans SA langue")
      .toEqual([]);
  });

  it("③ RÉPARÉ — le garde des six langues exclut l'écran d'accueil, et ne dit pas pourquoi", () => {
    // Les exclusions de semis sont NOMMÉES et argumentées sur trente lignes ;
    // celle-ci est une ligne nue. Un garde qui se tait sur ce qu'il ne garde
    // pas est un garde qui ment sur sa couverture.
    // 02.09.2026, agents : la ligne nue est partie. AuthGate.jsx est parcouru
    // comme le reste de src/ ; ce qu'il doit encore est nommé phrase par phrase
    // dans le banc (dette plafonnée, à payer par le module « app »), de sorte
    // qu'une phrase NEUVE sans traduction rougit désormais sur-le-champ.
    expect(DECKUNG, "i18n.coverage.test.js ne doit plus laisser sortir le premier écran des 69")
      .not.toMatch(/AuthGate\.jsx`\)\)\s*continue;/);
    expect(DECKUNG, "la dette restante de l'écran d'accueil doit être écrite, pas tue")
      .toMatch(/GATE_SCHULD_KEYS/);
  });

  it("④ DÉFAUT — l'écran « nouveau mot de passe » ne passe PAS par le traducteur", () => {
    // AuthGate.jsx l.305 « Neues Passwort », l.307 placeholder « Neues Passwort »,
    // l.311 « Speichern », l.312 « Abbrechen » : quatre chaînes écrites en dur
    // dans le JSX, hors de tt(). Le Roumain qui vient de cliquer sur son lien
    // d'invitation choisit son mot de passe dans une langue qu'il ne lit pas.
    const enDur = [
      { ligne: 305, texte: ">Neues Passwort</div>" },
      { ligne: 307, texte: 'placeholder="Neues Passwort"' },
      { ligne: 311, texte: '{busy ? "…" : "Speichern"}' },
      { ligne: 312, texte: ">Abbrechen</button>" },
    ].filter((x) => GATE.includes(x.texte));
    expect(enDur, "aucune phrase de l'écran de mot de passe ne doit contourner tt()").toEqual([]);
  });
});
