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
//
//  ────────────────────────────────────────────────────────────
//  03.09.2026, R23 · A8 — CE QUI A BOUGÉ DEPUIS LA MESURE.
//  L'en-tête ci-dessus raconte l'écran du 02.09 ; il reste écrit parce
//  qu'il dit d'où vient le banc. Voici où en est chaque preuve.
//
//  · ③ est PAYÉ. La ligne nue a quitté `i18n.coverage.test.js` :
//    `AuthGate.jsx` y est parcouru comme tout `src/`, et ce qu'il doit
//    encore y est nommé phrase par phrase (`GATE_SCHULD_KEYS`).
//  · ④ est PAYÉ. Les quatre chaînes de l'écran « nouveau mot de passe »
//    passent par `tt()` — AuthGate.jsx l.350, l.352, l.356, l.357 — et
//    « Neues Passwort », « Speichern », « Abbrechen » sont traduites
//    dans les cinq langues. La preuve se retourne, le titre dit RÉPARÉ.
//  · ① et ② RESTENT DEBOUT, et ce n'est pas un oubli. Les payer veut
//    dire écrire dans `src/i18n.auto.js`, qui n'appartient à aucun des
//    42 agents de la ronde : deux mains dans ce dictionnaire, ce sont
//    deux dictionnaires qui s'écrasent. Les seize clés et leurs
//    traductions proposées sont parties au module « i18n » par
//    `i18n_manquant`. Tant qu'elles ne sont pas posées, `it.fails` reste.
//  · Le compte mesuré a bougé avec l'écran : 27 clés `tt()` aujourd'hui
//    (22 le 02.09 — l'écran de mot de passe est entré dans `tt()`), dont
//    exactement SEIZE muettes en en, tr, pl et ro. C'est le même seize
//    que `GATE_SCHULD_KEYS` plafonne dans le garde global : le banc ⑤
//    ci-dessous l'épingle, pour qu'une phrase NEUVE sans traduction ne
//    puisse plus se cacher dans l'échec en bloc de ①.
//  ────────────────────────────────────────────────────────────
//  03.09.2026 — WILFRID TRANCHE (Q24) : « le plafond de dette compte ce
//  qui est DÛ ». ① et ② se sont retournés depuis (les seize traductions
//  sont posées dans i18n.auto.js) et la dette était tombée à zéro. Elle
//  remonte à TROIS ce jour, et c'est un progrès, pas une rechute : les
//  trois phrases d'erreur de `anmeldeFehlerText` (429, compte non activé,
//  service coupé à 402) vivaient hors de tt() — donc hors de toute mesure,
//  donc allemandes pour tout le monde, plafond vert. Les faire entrer dans
//  le traducteur rend la dette VISIBLE et comptable ; ⑥ et ⑥bis ci-dessous
//  l'épinglent dans les deux plafonds. Le zéro revient quand la session
//  aura posé les cinq traductions de chacune — ⑤bis force alors la liste
//  à se vider.
//  ────────────────────────────────────────────────────────────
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

// 03.09.2026, R23 · batterie jouee en machine — L ECRAN D ACCUEIL A DEUX
// FICHIERS DEPUIS AUJOURD HUI, et cette mesure doit les lire tous les deux.
// `anmeldeFehlerText` (les cinq motifs de refus, dont les trois phrases de
// Q24) a quitte le corps du composant pour `src/lib/sessionMeldungen.js` :
// elle ne lisait aucun etat de React, elle etait seulement INJOUABLE la ou
// elle etait (ce depot n'a ni jsdom ni testing-library, donc personne ne
// pouvait lui donner un vrai objet d'erreur). Le deplacement ne retire pas
// une phrase de l'ecran : il la rend mesurable AUTREMENT QU'EN LISANT LE
// FICHIER — banc `agenten-axe-r23-a7-die-panne-beschuldigt-niemanden`.
// Si cette mesure-ci ne lisait que `AuthGate.jsx`, cinq phrases que l'homme
// LIT sortiraient du compte sans que rien ne rougisse : c'est exactement le
// defaut D2 du 02.09 (« un garde qui se tait sur ce qu'il ne garde pas ment
// sur sa couverture »), et il ne se rejoue pas ici.
const REGEL_PFAD = path.join(RACINE, "src", "lib", "sessionMeldungen.js");
const REGEL = fs.readFileSync(REGEL_PFAD, "utf8");
const SCHIRM = GATE + "\n" + REGEL;
const CLES = ttSchluessel(SCHIRM);
const AUTRES = LANGS.map(([k]) => k).filter((k) => k !== "de");

describe("R23 · A8 — l'écran d'accueil et les six langues", () => {
  it("la mesure est réelle : l'écran d'accueil porte bien une vingtaine de phrases traduisibles", () => {
    expect(CLES.length, "si ce compte tombe à zéro, la lecture du fichier a cassé — pas le défaut")
      .toBeGreaterThan(15);
    expect(CLES, "la phrase du n°338 passe bien par le traducteur")
      .toContain("Deine Sitzung ist abgelaufen. Bitte melde dich erneut an.");
  });

  it("le français, lui, est complet — c'est ce qui rendait le trou invisible", () => {
    // 03.09.2026 — WILFRID TRANCHE (Q24) : les trois phrases d'erreur entrées
    // dans tt() ce jour sont muettes dans les CINQ langues, fr compris, tant que
    // la session n'a pas posé leurs traductions. On les excepte NOMMÉMENT (la
    // liste DETTE_PLAFOND, plafonnée à 3), jamais en bloc : le témoin français
    // continue de mesurer tout le reste de l'écran, à la clef près.
    const dues = new Set(DETTE_PLAFOND);
    const manquantes = CLES.filter((c) => !dues.has(c) && ttFor("fr", c) === c);
    expect(manquantes, "le fr sert de témoin : s'il tombe, le défaut ci-dessous a changé de nature")
      .toEqual([]);
  });

  it("① RÉPARÉ — en, tr, pl et ro : l’écran de connexion répond dans la langue du lecteur", () => {
    // 03.09.2026 — WILFRID TRANCHE (Q24) : même exception nommée qu'au témoin
    // français. Ce banc n'a pas le droit d'interdire ce que Wilfrid a tranché —
    // faire ENTRER dans tt() trois phrases jusque-là cachées en dur —, mais il
    // n'a pas non plus le droit de pardonner en bloc : seules les trois clefs
    // inscrites à la dette sortent de la mesure, et ⑤ garde le reste.
    const dues = new Set(DETTE_PLAFOND);
    const trous = {};
    for (const lang of AUTRES) {
      if (lang === "fr") continue;
      const manquantes = CLES.filter((c) => !dues.has(c) && ttFor(lang, c) === c);
      if (manquantes.length) trous[lang] = manquantes;
    }
    expect(trous, "chaque langue doit rendre CHAQUE phrase de l'écran d'accueil").toEqual({});
  });

  it("② RÉPARÉ — le refus de connexion, la phrase la plus lue de l’app, existe dans les six langues", () => {
    const phrase = "E-Mail oder Passwort falsch.";
    expect(CLES, "la phrase est bien celle de AuthGate.jsx l.246").toContain(phrase);
    const muettes = ["en", "tr", "pl", "ro"].filter((l) => ttFor(l, phrase) === phrase);
    expect(muettes, "un homme qui se trompe de mot de passe doit lire pourquoi dans SA langue")
      .toEqual([]);
  });

  // 03.09.2026 — le titre disait « RÉPARÉ » et continuait à énoncer le défaut
  // (« exclut l'écran d'accueil, et ne dit pas pourquoi »). Un titre qui garde
  // sa phrase d'accusation après la réparation raconte l'inverse de ce que le
  // test mesure ; la convention veut l'AFFIRMATION VRAIE. Le fait, lui, n'a pas
  // bougé d'un mot — il est écrit dans le commentaire ci-dessous.
  it("③ RÉPARÉ — le garde des six langues parcourt l'écran d'accueil et nomme sa dette", () => {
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

  it("④ RÉPARÉ — l'écran « nouveau mot de passe » passe par le traducteur", () => {
    // AuthGate.jsx l.305 « Neues Passwort », l.307 placeholder « Neues Passwort »,
    // l.311 « Speichern », l.312 « Abbrechen » : quatre chaînes écrites en dur
    // dans le JSX, hors de tt(). Le Roumain qui vient de cliquer sur son lien
    // d'invitation choisit son mot de passe dans une langue qu'il ne lit pas.
    //
    // 03.09.2026 — payé. Les quatre chaînes sont entrées dans `tt()` et ont
    // glissé aux lignes 350, 352, 356 et 357 ; leurs trois clefs
    // (« Neues Passwort », « Speichern », « Abbrechen ») sont portées par
    // i18n.auto.js dans les cinq langues — mesuré, pas supposé. La preuve
    // est retournée : `it.fails` est devenu `it`, et le titre l'a suivi.
    // Elle reste debout comme garde : la même mesure rougit sur-le-champ si
    // l'une de ces quatre chaînes revenait contourner le traducteur.
    const enDur = [
      { ligne: 305, texte: ">Neues Passwort</div>" },
      { ligne: 307, texte: 'placeholder="Neues Passwort"' },
      { ligne: 311, texte: '{busy ? "…" : "Speichern"}' },
      { ligne: 312, texte: ">Abbrechen</button>" },
    ].filter((x) => GATE.includes(x.texte));
    expect(enDur, "aucune phrase de l'écran de mot de passe ne doit contourner tt()").toEqual([]);
  });

  // ============================================================
  //  03.09.2026, R23 · A8 — LE TROU EST PLAFONNÉ, PHRASE PAR PHRASE.
  //
  //  ① échoue EN BLOC : il dit « il manque des traductions », pas
  //  combien ni lesquelles. Tant qu'il échoue, une DIX-SEPTIÈME phrase
  //  ajoutée demain à l'écran d'accueil sans traduction ne changerait
  //  rien à sa couleur — elle entrerait dans la maison sans un bruit,
  //  exactement comme les seize sont entrées derrière la ligne nue du
  //  garde global. C'est la même faute d'un cran plus haut.
  //
  //  Mesuré ce jour (`ttFor`, le vrai traducteur) : 27 clés `tt()` dans
  //  AuthGate.jsx, dont SEIZE muettes — les mêmes seize dans les quatre
  //  langues, et les mêmes que `GATE_SCHULD_KEYS` plafonne dans
  //  `i18n.coverage.test.js`. Cette liste ne peut que RÉTRÉCIR : chaque
  //  traduction posée par le module « i18n » l'allège, et elle devient
  //  vide le jour où ① se retourne.
  // ============================================================
  //
  //  03.09.2026 — WILFRID TRANCHE (Q24) : LE PLAFOND COMPTE CE QUI EST DU.
  //  La liste etait vide et disait vrai : les seize phrases mesurees le 02.09
  //  sont traduites en en, tr, pl et ro. Mais l ecran gardait TROIS phrases d
  //  erreur hors de tt() (AuthGate.jsx : 429, compte non active, service coupe
  //  a 402) — invisibles pour ⑤, qui ne mesure que les clefs du traducteur.
  //  Une dette rangee hors du traducteur est une dette que le plafond ne compte
  //  pas. Les trois phrases sont entrees dans tt() ce jour ; elles sont NOMMEES
  //  ici, et le plafond passe de 0 a 3.
  //  Fait mesure : ces trois clefs sont muettes dans les CINQ langues (fr
  //  compris) tant que la session ne les a pas posees dans i18n.auto.js — c est
  //  pourquoi le temoin francais et ① les exceptent nommement, eux aussi.
  //  Le plafond RETOMBE A ZERO des que la session aura pose les traductions :
  //  ⑤bis, juste en dessous, rougit le jour ou une clef payee reste inscrite.
  const DETTE_PLAFOND = [
  // 03.09.2026 (Q24, Wilfrid) : les trois phrases d erreur sont entrees dans tt()
  // et la session a pose leurs cinq traductions. Dette payee, liste VIDE — le
  // plafond compte ce qui est DU, et il retombe a zero des que c est paye.
];

  it("⑤ la dette de l'écran d'accueil est NOMMÉE et plafonnée — une phrase muette de plus rougit", () => {
    // 03.09.2026 — WILFRID TRANCHE (Q24) : le plafond suit la dette réelle. Il
    // descend de 16 à 3 — seize payées, trois nouvelles nommées — et retombera
    // à zéro dès que la session aura posé les cinq traductions de chacune.
    expect(DETTE_PLAFOND.length, "03.09 : la dette est payée, le plafond vaut zéro")
      .toBeLessThanOrEqual(0);
    const connues = new Set(DETTE_PLAFOND);
    const neuves = {};
    for (const lang of ["en", "tr", "pl", "ro"]) {
      const inattendues = CLES.filter((c) => ttFor(lang, c) === c && !connues.has(c));
      if (inattendues.length) neuves[lang] = inattendues;
    }
    expect(neuves, "une phrase NEUVE de l'écran d'accueil sans traduction — le scénario exact du 02.09")
      .toEqual({});
  });

  it("⑤bis la dette nommée est encore due — le jour où elle sera vide, ① se retourne", () => {
    // Ce test est le MIROIR de ⑤ : il tient la liste honnête dans l'autre
    // sens. Une clef payée dans les quatre langues doit SORTIR de
    // `DETTE_PLAFOND`, sinon la liste se met à mentir sur ce qu'elle doit
    // et le plafond de seize redevient un droit de tirage.
    const payees = DETTE_PLAFOND.filter((c) =>
      ["en", "tr", "pl", "ro"].every((l) => ttFor(l, c) !== c));
    expect(payees, "clef traduite partout mais toujours inscrite à la dette : à retirer de la liste")
      .toEqual([]);
  });

  // ============================================================
  //  03.09.2026 — WILFRID TRANCHE (Q24) : LE PLAFOND COMPTE CE QUI EST DÛ.
  //
  //  ⑤ et ⑤bis mesurent les clefs du TRADUCTEUR. Une phrase écrite en dur
  //  hors de tt() leur est donc invisible : elle s'affiche en allemand à un
  //  Polonais et le plafond reste à zéro. C'est exactement ce que faisaient
  //  les trois phrases d'erreur de `anmeldeFehlerText` — 429 (trop d'essais),
  //  compte non activé, service coupé (402, mesuré en production le 03.09).
  //  La plus grave est la troisième : elle frappe les soixante-neuf d'un
  //  seul coup, et c'est la seule qui dise « ce n'est PAS ton mot de passe ».
  //
  //  Ce test tient les deux bouts de la décision : les phrases passent par
  //  le traducteur, ET leur dette est nommée dans les DEUX plafonds — celui
  //  de ce banc et celui du garde global. Une des trois qui repartirait en
  //  dur, ou qui entrerait dans tt() sans être inscrite, rougit ici.
  // ============================================================
  const Q24_PHRASEN = [
    "Zu viele Versuche — bitte einen Moment warten und erneut versuchen.",
    "Dieses Konto ist noch nicht aktiviert — bitte den Einladungslink öffnen.",
    "Der Dienst ist vorübergehend gesperrt — das liegt NICHT an deinem Passwort. Erneutes Eingeben hilft nicht; bitte den Betreiber informieren.",
  ];

  it("⑥ Q24 — les trois phrases d'erreur passent par le traducteur, et leur dette est nommée", () => {
    const enDur = Q24_PHRASEN.filter((p) => GATE.includes(`return "${p}"`));
    expect(enDur, "une phrase d'erreur écrite en dur est une dette que le plafond ne compte pas")
      .toEqual([]);
    const horsTt = Q24_PHRASEN.filter((p) => !SCHIRM.includes(`tt("${p}")`));
    expect(horsTt, "AuthGate.jsx doit rendre ces phrases via tt(), sans exception").toEqual([]);
    const horsMesure = Q24_PHRASEN.filter((p) => !CLES.includes(p));
    expect(horsMesure, "si la mesure ne les voit pas, le plafond ne les garde pas").toEqual([]);
    // 03.09, matin — DETTE PAYÉE : la session a posé les cinq traductions des
    // trois phrases. Elles ne sont donc plus dues, et une phrase payée n'a
    // rien à faire dans un plafond (⑤bis le tient dans l'autre sens).
    const muettes = Q24_PHRASEN.filter((p) => ["fr", "en", "tr", "pl", "ro"].some((l) => ttFor(l, p) === p));
    expect(muettes, "les trois phrases sont traduites dans les cinq langues").toEqual([]);
    const encoreInscrites = Q24_PHRASEN.filter((p) => DETTE_PLAFOND.includes(p) || DECKUNG.includes(p));
    expect(encoreInscrites, "une phrase payée ne reste inscrite à aucun plafond").toEqual([]);
  });

  it("⑥bis Q24 — le garde global nomme les trois clefs et n'ouvre aucune place de plus", () => {
    // 03.09, matin — dette payée : le garde global n'inscrit plus rien, et son
    // plafond est à ZÉRO. Un plafond qui reste haut après un paiement est un
    // droit de tirage pour demain.
    const encore = Q24_PHRASEN.filter((p) => DECKUNG.includes(p));
    expect(encore, "i18n.coverage.test.js n'inscrit plus une phrase payée").toEqual([]);
    expect(DECKUNG, "le plafond de GATE_SCHULD_KEYS vaut zéro une fois payé")
      .toMatch(/GATE_SCHULD_KEYS\.length[\s\S]{0,200}?toBeLessThanOrEqual\(0\)/);
  });
});
