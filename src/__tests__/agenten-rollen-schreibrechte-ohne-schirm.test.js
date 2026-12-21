// ============================================================
//  ROLLEN · LA MATRICE RÉGLABLE N'A NI ÉCRAN NI VALIDATEUR BRANCHÉ.
//
//  CE QUI L'A FAIT NAÎTRE. Le Wortlaut, cité verbatim dans src/lib/roles.js
//  l.505-509 : « c'est la règle standard mais la règle d'accès et
//  d'écriture en détail du tableau de planification peut être changée par
//  l'administrateur, le geschäftsführer ou le chef d'équipe ». Le module a
//  tout construit pour cela : `SCHREIB_BEREICHE` (l.526, treize domaines
//  étiquetés en allemand pour l'écran), `DARF_RECHTE_AENDERN` (l.559, les
//  trois profils autorisés), `schreibRollen`/`darfSchreiben` qui LISENT la
//  surcharge `stammdaten.schreibrechte`, et `schreibRechteFehler` (l.578)
//  dont le banc existant intitule la section « validation à la saisie —
//  l'erreur est dite AVANT d'enregistrer ».
//
//  CE QUI EST MESURÉ ICI, à la source, dans tout src/ hors tests :
//   · `schreibRechteFehler` n'est appelée NULLE PART — sa seule occurrence
//     hors banc est sa propre définition. « L'erreur dite avant
//     d'enregistrer » n'est dite à personne : rien n'enregistre.
//   · `SCHREIB_BEREICHE` n'est lue NULLE PART hors sa définition : aucun
//     écran ne rend ses treize `label`.
//   · `stammdaten.schreibrechte` n'est jamais ÉCRIT : App.jsx l.2372 et
//     FuhrparkBereich.jsx l.1478 ne font que la lire.
//   · `DARF_RECHTE_AENDERN` n'a qu'un seul usage (App.jsx l.8510,
//     `darfRegelnAendern`) et il garde les règles d'exploitation des
//     Stammdaten — la Pausenregel, les bascules — pas cette matrice.
//
//  LE SCÉNARIO. Le Teamleiter, à qui le Wortlaut donne ce pouvoir, veut
//  retirer à l'Einsatzleitung le droit de confirmer à la place du salarié
//  (domaine `bestaetigung`). Il ouvre Stammdaten : il n'y a pas d'écran.
//  Il n'y a aucun chemin, dans l'application, du geste humain vers
//  `stammdaten.schreibrechte`. La clause du Wortlaut est lisible dans le
//  code, exécutable par la fonction, et inatteignable par la personne à qui
//  elle est adressée.
//
//  ET LE SECOND ÉTAGE, si l'écran arrivait demain :
//  `schreibRechteFehler("bestaetigung", [])` rend `null`, c'est-à-dire
//  « aucune erreur, enregistre ». Mais `schreibRollen` traite la liste vide
//  comme « surcharge inexploitable » et retombe sur le STANDARD. Le
//  validateur accepte donc une saisie dont l'effet mesuré est l'inverse
//  exact de la demande : l'Einsatzleitung garde le droit qu'on venait de
//  lui retirer, et l'écran n'a rien à dire puisqu'il n'a pas eu d'erreur.
//  Le garde-fou du module — « une surcharge vide retombe sur le standard,
//  jamais sur personne » — est juste ; c'est le validateur qui ment en
//  laissant croire que la saisie a été comprise.
//
//  RÈGLE MÉTIER : non. Ce que la matrice réglable doit contenir appartient
//  à Proprietaire ; qu'une clause du Wortlaut ait un MÉCANISME est la rubrique
//  A4, et c'est ce que ce banc mesure.
//
//  ———————————————————————————————————————————————————————————
//  RÉPARÉ LE 03.09.2026 (agents). Ce qui est décrit au-dessus était l'état
//  mesuré le 02.09 ; il n'existe plus. Deux gestes, aucune règle inventée :
//
//   · L'ÉCRAN. `Stammdaten` (src/legacy/App.jsx) porte une section
//     « SCHREIBRECHTE », sous la MÊME garde `darfRegelnAendern`
//     (= `DARF_RECHTE_AENDERN`) que les autres règles d'exploitation : les
//     treize `label` de `SCHREIB_BEREICHE` en lignes, un haken par profil,
//     un bouton qui rend le standard. Chaque haken passe par
//     `schreibRechteFehler` AVANT `setStammdaten` — l'erreur est dite, pas
//     avalée — puis écrit `stammdaten.schreibrechte` et laisse un
//     `logEreignis({domaene:"stammdaten",aktion:"schreibrechte_geaendert"})`.
//     L'Administrator y est coché et désactivé : le garde-fou du module se
//     voit à l'écran au lieu de corriger l'utilisateur dans son dos.
//
//   · LE VALIDATEUR (src/lib/roles.js, `schreibRechteFehler`). Il refuse
//     maintenant la liste VIDE, avec le motif. Ses trois refus couvrent
//     exactement les trois cas où `schreibRollen` ignore la saisie et retombe
//     sur le standard : pas un tableau, tableau vide, aucun profil connu.
//     Le garde-fou de l'appliqueur — « une surcharge vide retombe sur le
//     standard, jamais sur personne » — n'a pas bougé : le banc l'avait jugé
//     juste, c'est le validateur qui mentait.
//
//  CE QUI RESTE HORS DE CE BANC : le CONTENU de la matrice (qui doit écrire
//  où) reste la décision de Proprietaire ; ce banc ne mesure que l'existence du
//  mécanisme et l'accord entre le validateur et l'appliqueur.
// ============================================================
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { readFileSync, readdirSync, statSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { fileURLToPath } from "node:url";
import path from "node:path";
import { schreibRechteFehler, schreibRollen, darfSchreiben, SCHREIB_BEREICHE, DARF_RECHTE_AENDERN, BETRIEBSREGELN_ROLLEN } from "../lib/roles.js";

const SRC = fileURLToPath(new URL("..", import.meta.url));

/** Toutes les sources de l'app, bancs exclus. */
function quellen(dir, out = []) {
  for (const n of readdirSync(dir)) {
    const p = path.join(dir, n);
    if (statSync(p).isDirectory()) {
      if (n !== "__tests__" && n !== "node_modules") quellen(p, out);
    } else if (/\.(js|jsx)$/.test(n) && !/\.test\.js$/.test(n)) out.push(p);
  }
  return out;
}
const DATEIEN = quellen(SRC);
const ROLES = path.join(SRC, "lib", "roles.js");
/** Où ce symbole apparaît-il, en dehors du module qui le définit ? */
const benutztVon = (symbol) =>
  DATEIEN.filter((p) => p !== ROLES && readFileSync(p, "utf8").includes(symbol));

describe("ROLLEN · garde-fou du banc — on lit bien de vraies sources", () => {
  it("le balayage trouve les fichiers réels de l'app", () => {
    expect(DATEIEN.length).toBeGreaterThan(50);
    expect(DATEIEN.some((p) => p.endsWith(path.join("legacy", "App.jsx")))).toBe(true);
  });

  it("SAIN — la matrice existe, elle est étiquetée, et la lecture s'en sert", () => {
    expect(Object.keys(SCHREIB_BEREICHE).length).toBeGreaterThanOrEqual(13);
    for (const b of Object.keys(SCHREIB_BEREICHE)) expect(SCHREIB_BEREICHE[b].label).toBeTruthy();
    expect(benutztVon("darfSchreiben").length).toBeGreaterThan(0);
  });

  it("SAIN — l'Administrator n'est jamais retirable par une surcharge", () => {
    expect(schreibRollen("plan", { plan: ["material"] })).toContain("master");
  });

  it("SAIN — les trois profils du Wortlaut sont les seuls à pouvoir régler", () => {
    // 27.10.2026 · INHABER (W4) : « La modification des droits dans l'app doit être EXCLUSIVEMENT réservée à l'admin. » — remplace l'ordre du 24.10 pour CHANGER LES DROITS (DARF_RECHTE_AENDERN = master seul) ; les trois profils gardent les règles d'exploitation (BETRIEBSREGELN_ROLLEN).
    expect(DARF_RECHTE_AENDERN).toEqual(["master"]);
    expect(BETRIEBSREGELN_ROLLEN).toEqual(["master", "chefin", "teamleiter"]);
  });
});

describe("ROLLEN · A4 — la clause du Wortlaut a son mécanisme", () => {
  // 03.09.2026 : `schreibRechteFehler` n'avait, hors bancs, qu'une seule
  // occurrence — sa propre définition. « L'erreur dite avant d'enregistrer »
  // n'était dite à personne. L'écran des Stammdaten l'appelle maintenant
  // avant chaque `setStammdaten`.
  it("① RÉPARÉ — le validateur de la saisie est appelé par l'écran", () => {
    const rufer = benutztVon("schreibRechteFehler");
    expect(rufer).not.toEqual([]);
    expect(rufer.some((p) => p.endsWith(path.join("modules", "stammdaten", "StammdatenSchirm.jsx"))),   // T36 : l'écran a quitté App.jsx
      "l'écran des Stammdaten doit valider AVANT d'enregistrer").toBe(true);
  });

  // 03.09.2026 : la preuve exige désormais un ÉCRAN (.jsx). Avant, une simple
  // mention du symbole en COMMENTAIRE dans un repository suffisait à la faire
  // passer — les treize `label` restaient invisibles pour tout le monde.
  it("② un écran rend les domaines réglables et leurs étiquettes", () => {
    expect(benutztVon("SCHREIB_BEREICHE").filter((p) => p.endsWith(".jsx"))).not.toEqual([]);
  });

  it("③ RÉPARÉ — un geste humain peut ÉCRIRE la surcharge, pas seulement la lire", () => {
    const schreibt = DATEIEN.filter((p) => {
      const t = readFileSync(p, "utf8");
      return /schreibrechte\s*[:=]/.test(t) || /schreibrechte["']?\s*\]?\s*=/.test(t);
    });
    expect(schreibt).not.toEqual([]);
    expect(schreibt.some((p) => p.endsWith(path.join("modules", "stammdaten", "StammdatenSchirm.jsx"))),   // T36 : l'écran a quitté App.jsx
      "le chemin du geste humain vers stammdaten.schreibrechte") .toBe(true);
  });
});

describe("ROLLEN · le validateur et l'appliqueur disent la même chose", () => {
  it("④ RÉPARÉ — une saisie sans effet est refusée à la saisie, le garde-fou reste", () => {
    // Le Teamleiter retire TOUT LE MONDE du domaine `bestaetigung` : la saisie
    // n'est plus « acceptée puis ignorée », elle est refusée avec son motif.
    expect(schreibRechteFehler("bestaetigung", [])).toBeTruthy();
    expect(schreibRechteFehler("bestaetigung", [])).toMatch(/Rolle/);
    // Et si une surcharge vide entrait tout de même par une donnée ancienne,
    // l'appliqueur tient sa règle : le STANDARD, jamais « personne ».
    expect(darfSchreiben("bestaetigung", "einsatzleiter", { bestaetigung: [] })).toBe(true);
    expect(darfSchreiben("bestaetigung", "lohn", { bestaetigung: [] })).toBe(false);
  });

  it("⑤ RÉPARÉ — le validateur refuse EXACTEMENT ce que l'appliqueur ignore", () => {
    const standard = SCHREIB_BEREICHE.bestaetigung.standard;
    for (const eingabe of [[], null, ["gibtsnicht"]]) {
      expect(schreibRechteFehler("bestaetigung", eingabe), String(eingabe)).toBeTruthy();
      expect(schreibRollen("bestaetigung", { bestaetigung: eingabe }), String(eingabe)).toEqual([...standard]);
    }
    // et ce qu'il accepte a bien l'effet demandé
    // Q9 (03.09) : master et chefin sont unentziehbar sur ce domaine — une liste
    // correcte les garde. Une liste qui les lache est refusee, en le disant.
    expect(schreibRechteFehler("bestaetigung", ["master", "chefin"])).toBe(null);
    expect(schreibRechteFehler("bestaetigung", ["chefin"])).toMatch(/behalten ihr Schreibrecht/);
    expect(schreibRollen("bestaetigung", { bestaetigung: ["chefin"] })).toEqual(["master", "chefin"]);
    expect(darfSchreiben("bestaetigung", "einsatzleiter", { bestaetigung: ["chefin"] })).toBe(false);
  });
});
