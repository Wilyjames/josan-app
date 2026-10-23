// ============================================================
//  LES COLONNES DES DEUX REGISTRES, VUES PAR L'ÉCRAN (Wortlaut 541).
//
//  Le Gate Sweep porte trois colonnes par contrôle : la lecture du CODE
//  (les champs stand, zeile, beleg et grund d'aujourd'hui), le BANC du
//  LAUF 4 (`banc`) et l'ÉCRAN du LAUF 4 (`ecran`). La Seitenabdeckung porte
//  le banc et l'écran par fonction, et ses quatre suites mesurées
//  (`folgen`). Les deux registres sont écrits au banc
//  (scripts/v10/lauf4/register-spalten.mjs, appelé par gate-sweep.test.js et
//  seiten-abdeckung.test.js) ; ce module ne recalcule rien de ce qu'ils
//  mesurent. Il dit seulement comment une cellule se MONTRE, et il le dit
//  en un seul endroit pour que le tableau, le détail et les compteurs
//  disent la même chose.
//
//  LA RÈGLE DE L'AFFICHAGE, plus stricte que le fichier :
//  · un vert sans sa preuve se montre ROUGE (le geste, le fichier, la ligne
//    pour le banc et l'écran ; la ligne et l'extrait de source pour le code) ;
//  · une cellule absente, ou d'un état que l'écran ne connaît pas, se montre
//    « nicht gespielt », jamais verte ni comptée comme un zéro rouge.
// ============================================================

export const SPALTEN = Object.freeze(["code", "banc", "ecran"]);
export const SPALTEN_FUNKTION = Object.freeze(["banc", "ecran"]);
export const SYMBOL = Object.freeze({ gruen: "🟢", rot: "🔴", ohne: "⚪", offen: "◌", blockiert: "⊘" });
export const FOLGEN_REIHE = Object.freeze(["rueckweg", "monatLock", "notification", "verlauf"]);

/** Les états qu'un filtre peut demander, selon la colonne.
 *  14.10.2026 (K12) — LE CINQUIÈME ÉTAT SE DEMANDE AUSSI. Les colonnes jouées
 *  n'offraient que quatre états, alors que leur cellule rend « ohne Objekt »
 *  depuis le 13.10 (la case d'une porte de LECTURE touchée : rien ne lui est
 *  demandé). Mesuré ce jour-là : 175 cellules de la colonne banc du Gate Sweep
 *  se VOYAIENT ⚪ sans pouvoir se DEMANDER, et les états du filtre ne sommaient
 *  plus la surface. Un état qu'un écran peint et qu'il ne sait pas filtrer est
 *  une mesure à moitié montrée. */
export function staendeFuer(spalte) {
  return spalte === "code" ? ["gruen", "rot", "ohne"] : ["gruen", "rot", "blockiert", "ohne", "offen"];
}

/** Une cellule de la lecture du code. Le RÜCKWEG cite sa porte jumelle et n'a pas de ligne. */
export function codeZustand(c, k) {
  if (!c || typeof c !== "object") return { z: "offen", unbekannt: true };
  if (c.stand === "gruen") {
    const belegt = !!c.beleg && (k === "RÜCKWEG" || !!c.zeile);
    return belegt ? { z: "gruen" } : { z: "rot", ohneBeleg: true };
  }
  if (c.stand === "rot") return { z: "rot" };
  if (c.stand === "ohne") return { z: "ohne" };
  return { z: "offen", unbekannt: true };
}

/**
 * Une cellule jouée (banc ou écran).
 *
 * 13.10.2026 (Wortlaut 541, audit M6 étendu aux portes) — BLOCKED, le
 * quatrième état : la question n'a jamais été posée à l'app (geste non
 * jouable au banc, monde non semé, ou banc qui a levé). Ce n'est pas une
 * réponse fausse de l'app, donc jamais un rouge ; ce n'est pas non plus un
 * « pas encore joué », donc jamais confondu avec lui. Un bloqué SANS son
 * motif se montre ROUGE : sans motif, rien ne distingue un blocage d'un
 * silence, et l'écran ne peint pas un trou.
 */
export function gespieltZustand(c) {
  if (!c || typeof c !== "object" || c.stand === "nicht gespielt") return { z: "offen" };
  if (c.stand === "PASS") {
    const b = c.beweis || {};
    const belegt = !!b.geste && !!b.datei && Number.isInteger(b.zeile) && b.zeile > 0;
    return belegt ? { z: "gruen" } : { z: "rot", ohneBeleg: true };
  }
  if (c.stand === "FAIL") return { z: "rot" };
  if (c.stand === "BLOCKED") {
    const b = c.beweis || {};
    return b.grund ? { z: "blockiert", grund: b.grund } : { z: "rot", ohneBeleg: true };
  }
  // 13.10.2026 — UNE PORTE DE LECTURE N'A RIEN À PROUVER. Un geste l'a
  // touchée, et rien ne lui était demandé : la case le dit, au lieu de porter
  // le verdict global du geste sur onze contrôles que personne n'a joués
  // (187 cellules, dont 73 rouges, mesurées avant le correctif).
  if (c.stand === "ohne Objekt") return { z: "ohne" };
  return { z: "offen", unbekannt: true };
}

/** La cellule d'un contrôle dans une colonne donnée. */
export function zellZustand(kontrolle, spalte, k) {
  if (spalte === "code") return codeZustand(kontrolle, k);
  return gespieltZustand(kontrolle ? kontrolle[spalte] : null);
}

/** L'état d'une porte entière dans une colonne : un rouge suffit, un vert demande tout. */
export function torZustand(tor, spalte, kontrollen) {
  const zs = kontrollen.map((k) => zellZustand((tor.kontrollen || {})[k], spalte, k).z);
  if (zs.includes("rot")) return "rot";
  if (spalte === "code") {
    // Un contrôle absent ou illisible empêche le vert : un inconnu n'est jamais vert.
    if (zs.includes("offen")) return "offen";
    if (zs.includes("gruen")) return "gruen";
    return "ohne";
  }
  // S109-2 (BUGS-947) — UNE COLONNE JOUEE ET VERTE SE DISAIT « OFFEN ».
  //  Avec `zs = ["gruen", "ohne"]`, le `every` echouait, rien n etait `offen`
  //  ni `blockiert`, et la derniere ligne retombait sur « offen » : un travail
  //  fait passait pour un travail a faire, et le registre reclamait une porte
  //  deja jouee. « ohne » veut dire « ce controle ne dit rien ici » — la
  //  colonne `code`, juste au-dessus, le traite deja comme neutre ; les
  //  colonnes jouees, non. Un vert au moins, et aucun rouge, c est vert.
  if (zs.every((z) => z === "gruen" || z === "ohne") && zs.includes("gruen")) return "gruen";
  if (zs.every((z) => z === "gruen")) return "gruen";
  // Une porte dont il ne reste que des bloqués n'est pas « pas encore jouée » :
  // on a essayé, et le monde a refusé. Un seul contrôle encore à jouer suffit
  // en revanche à la rendre ouverte : le travail n'est pas fini.
  if (zs.includes("offen")) return "offen";
  return zs.includes("blockiert") ? "blockiert" : "offen";
}

/** L'état d'une fonction dans la colonne banc ou écran. */
export function funktionZustand(zeile, spalte) {
  return gespieltZustand(zeile ? zeile[spalte] : null);
}

/** L'état d'une suite (Rückweg, Monatssperre, Meldung, Verlauf) d'une fonction, d'un côté. */
export function folgeZustand(zeile, folge, spalte) {
  const f = zeile && zeile.folgen && zeile.folgen[folge];
  const c = f ? f[spalte] : null;
  if (!c || typeof c !== "object" || c.stand === "nicht gespielt") return { z: "offen" };
  // Une fonction qui ne fait que lire n'a pas de suite : rien ne lui est demandé.
  if (c.stand === "ohne Objekt") return { z: "ohne" };
  if (c.stand === "PASS") {
    const b = c.beweis || {};
    const belegt = !!b.tor && !!b.geste && !!b.datei && Number.isInteger(b.zeile) && b.zeile > 0;
    return belegt ? { z: "gruen" } : { z: "rot", ohneBeleg: true };
  }
  if (c.stand === "FAIL") return { z: "rot" };
  if (c.stand === "BLOCKED") {
    const b = c.beweis || {};
    return b.grund ? { z: "blockiert", grund: b.grund } : { z: "rot", ohneBeleg: true };
  }
  return { z: "offen", unbekannt: true };
}

/** Le filtre des portes : module, contrôle, colonne, état. */
export function toreFiltern(tore, kontrollen, { modul = "", kontrolle = "", spalte = "code", stand = "" } = {}) {
  return tore.filter((t) => {
    if (modul && t.modul !== modul) return false;
    if (!stand) return true;
    const z = kontrolle
      ? zellZustand((t.kontrollen || {})[kontrolle], spalte, kontrolle).z
      : torZustand(t, spalte, kontrollen);
    return z === stand;
  });
}

/** Le filtre des fonctions : profil, résultat de la campagne, colonne, état. */
export function funktionenFiltern(zeilen, { profil = "", ergebnis = "", spalte = "banc", stand = "" } = {}) {
  return zeilen.filter((z) => {
    if (profil && z.profil !== profil) return false;
    if (ergebnis && z.result !== ergebnis) return false;
    if (!stand) return true;
    return funktionZustand(z, spalte).z === stand;
  });
}

/** Les compteurs d'une colonne, comptés avec la règle de l'écran (un vert sans preuve est rouge). */
export function zaehleTore(tore, kontrollen, spalte) {
  const s = { gruen: 0, rot: 0, offen: 0, ohne: 0, blockiert: 0 };
  for (const t of tore) for (const k of kontrollen) s[zellZustand((t.kontrollen || {})[k], spalte, k).z]++;
  return s;
}

export function zaehleFunktionen(zeilen, spalte) {
  // `ohne` EST POSÉ ICI, et son absence était un défaut : `funktionZustand`
  // rend « ohne » depuis le 13.10, et `s["ohne"]++` sur une clef absente
  // rendait NaN — la fonction disparaissait alors de TOUS les comptes de
  // l'écran. Une ligne qui existe et qui n'est comptée nulle part est le
  // défaut même que ces registres existent pour empêcher (garde ㉑).
  const s = { gruen: 0, rot: 0, offen: 0, ohne: 0, blockiert: 0 };
  for (const z of zeilen) s[funktionZustand(z, spalte).z]++;
  return s;
}

export function beideGruen(zeilen) {
  return zeilen.filter((z) => funktionZustand(z, "banc").z === "gruen" && funktionZustand(z, "ecran").z === "gruen").length;
}

// ------------------------------------------------------------
//  12.10.2026 (Wortlaut 541) — UN TROU DANS LA PREUVE NE SE PEINT PAS.
//
//  Le motif d'une preuve est un texte ÉTRANGER : il vient du joueur, pas de
//  l'app. Mesuré le 12.10 sur les premières preuves du banc : 32 lignes sur
//  351 portent « Schicht setzen : aucun Mitarbeiter « undefined » » — le
//  joueur a bâti sa phrase avec une valeur qu'il n'avait pas. Le registre
//  garde ce motif tel quel, parce qu'on ne réécrit pas ce qu'une recette a
//  écrit ; mais l'écran ne peut pas peindre « undefined » au visage du
//  master : le banc d'audit du rendu l'appelle un poison, et il a raison —
//  « un champ absent traversé jusqu'au texte ».
//
//  On ne cache donc pas le trou, on le NOMME : le mot nu est remplacé par
//  une marque qui dit que la preuve ne l'a pas dit. Le reste du motif passe
//  intact, et le trou reste visible comme un trou.
// ------------------------------------------------------------
const GIFTE = /\[object Object\]|\bundefined\b|\bNaN\b|\bInvalid Date\b/g;
/** Un texte venu d'une preuve, rendu sans poison : le trou est nommé, jamais peint. */
export function ohneGift(text, marke = "?") {
  return String(text == null ? "" : text).replace(GIFTE, marke);
}

/** La preuve en peu de mots : « fichier:ligne ». */
export function beweisKurz(b) {
  if (!b || !b.datei) return "";
  return `${b.datei}:${b.zeile}`;
}

/** La preuve entière : « geste · fichier:ligne », et la porte quand c'est une suite. */
export function beweisLang(b) {
  if (!b || !b.datei) return "";
  const vorne = b.tor ? `${b.tor} · ${b.kontrolle || ""} · ` : "";
  return `${vorne}${b.geste || "?"} · ${b.datei}:${b.zeile}`;
}
