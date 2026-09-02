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
//  à Wilfrid ; qu'une clause du Wortlaut ait un MÉCANISME est la rubrique
//  A4, et c'est ce que ce banc mesure.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { schreibRechteFehler, schreibRollen, darfSchreiben, SCHREIB_BEREICHE, DARF_RECHTE_AENDERN } from "../lib/roles.js";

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
    expect(DARF_RECHTE_AENDERN).toEqual(["master", "chefin", "teamleiter"]);
  });
});

describe("ROLLEN · A4 — la clause du Wortlaut a-t-elle son mécanisme ?", () => {
  it.fails("① le validateur de la saisie est appelé par quelqu'un", () => {
    expect(benutztVon("schreibRechteFehler")).not.toEqual([]);
  });

  it.fails("② un écran rend les domaines réglables et leurs étiquettes", () => {
    expect(benutztVon("SCHREIB_BEREICHE")).not.toEqual([]);
  });

  it.fails("③ un geste humain peut ÉCRIRE la surcharge, pas seulement la lire", () => {
    const schreibt = DATEIEN.filter((p) => {
      const t = readFileSync(p, "utf8");
      return /schreibrechte\s*[:=]/.test(t) || /schreibrechte["']?\s*\]?\s*=/.test(t);
    });
    expect(schreibt).not.toEqual([]);
  });
});

describe("ROLLEN · le validateur et l'appliqueur ne disent pas la même chose", () => {
  it.fails("④ une liste vide acceptée à la saisie doit produire l'effet demandé", () => {
    // Le Teamleiter retire TOUT LE MONDE du domaine `bestaetigung`.
    expect(schreibRechteFehler("bestaetigung", [])).toBe(null); // tenu : « aucune erreur »
    // Mesuré : la saisie acceptée ne change rien, l'Einsatzleitung garde la main.
    expect(darfSchreiben("bestaetigung", "einsatzleiter", { bestaetigung: [] })).toBe(false);
  });

  it.fails("⑤ ou alors le validateur le DIT — une saisie sans effet n'est pas « aucune erreur »", () => {
    expect(schreibRechteFehler("bestaetigung", [])).toBeTruthy();
  });
});
