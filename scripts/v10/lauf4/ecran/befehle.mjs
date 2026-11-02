// ============================================================
//  LAUF 4 · K9 · LES COMMANDES SANS QUESTION (Wortlaut 540, Wortlaut 541).
//
//  LA LISTE NOIRE PAR VERBE NE SUFFIT PAS. `AKT_VERBEN` (seite.mjs) refuse au
//  clic une ancre dont le dernier segment est l'un des dix-huit verbes qui
//  agissent. Elle attrape `aufgabe-panel-starten`, parce que « starten » est
//  dans la liste. Elle N'ATTRAPE PAS `aufgabe-panel-pruefen`, parce que
//  « pruefen » n'y est pas, et ne devrait pas y être : « prüfen » veut dire
//  constater dans la moitié de la maison. Mesuré ici le 12.10 au soir :
//  `istAktAnker("aufgabe-panel-starten")` rend vrai, `istAktAnker(
//  "aufgabe-panel-pruefen")` rend faux.
//
//  CE QUI DÉCIDE N'EST DONC PAS LE MOT, C'EST LE COMPORTEMENT, et l'app le
//  déclare elle-même. Les six commandes du panneau des Aufgaben portent un
//  champ `braucht` qui dit ce que la commande DEMANDE avant d'agir
//  (`src/modules/todo/aufgabe.js:390-397`). L'écran en tire tout
//  (`src/modules/todo/components/AufgabePanel.jsx:248-260`) :
//
//      const offenbar = !!b.braucht;
//      const gesperrt = !offenbar && !!grund;
//      ...
//      if (offenbar) { setOffen(offen === b.id ? "" : b.id); setEingabe(""); return; }
//      onBefehl(b, "");
//
//  Donc, `braucht` nul : le premier clic appelle `onBefehl` et la porte part.
//  Pas de champ, pas de « Bestätigen », rien à annuler. `braucht` non nul : le
//  clic n'ouvre qu'un champ, et c'est « Bestätigen » qui écrit. Les deux
//  commandes concernées sont `starten` (`in_arbeit`) et `pruefen`
//  (`geprueft`), et RIEN À L'ÉCRAN ne les distingue de leurs quatre sœurs :
//  même rangée, même classe, même libellé court.
//
//  DEUX LOIS EN SORTENT, et la coordination les a adoptées le 12.10 :
//    1. la loi négative : une ancre de commande sans question ne se clique
//       JAMAIS pour ouvrir un volet ni pour prouver qu'elle existe, au même
//       rang qu'un verbe qui agit (`voletOeffnen`, seite.mjs) ;
//    2. la loi positive : une recette qui JOUE une telle commande doit
//       DÉCLARER son écriture, c'est-à-dire nommer sa porte (`tor`). Un geste
//       qui clique `aufgabe-panel-pruefen` avec `tor` nul se dit lecture et
//       écrit : le juge le refuse (pruefen.mjs).
//
//  ET LA LISTE SE CALCULE, elle ne s'apprend pas. Ce module lit la table de
//  l'app, pas une copie. Si une septième commande arrive avec `braucht` nul,
//  elle est dans la liste noire le jour de son commit, sans qu'on touche
//  ici. `mechanismusMessen` relit les deux lignes de l'écran qui fondent la
//  loi, et `tabellenMessen` relève dans `src/` toute table de la même forme :
//  le jour où l'app en déclare une seconde, un banc rougit et la nomme, au
//  lieu de laisser la loi s'appliquer à la moitié de la maison.
// ============================================================
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { RACINE } from "../geste-schema.mjs";
import { BEFEHLE, WIEDEROEFFNEN_BEFEHL } from "../../../../src/modules/todo/aufgabe.js";

/** L'écran dont la loi est mesurée, et les deux lignes qui la fondent. */
export const MECHANISMUS_DATEI = "src/modules/todo/components/AufgabePanel.jsx";
export const BEFEHLE_DATEI = "src/modules/todo/aufgabe.js";

/**
 * Les tables de commandes de l'app que ce module connaît. Une table a la
 * forme { anker, braucht } : `braucht` dit ce que la commande demande AVANT
 * d'agir, `anker` la vise, et c'est l'app qui les déclare.
 */
export const TABELLEN = Object.freeze([
  Object.freeze({ name: "BEFEHLE", datei: BEFEHLE_DATEI, schirm: "le panneau des Aufgaben", befehle: BEFEHLE }),
  // 27.10.2026 R3.3 Inhaber-Entscheid : la sortie d'un état final
  // (geprüft/storniert/verworfen), seule commande d'une tâche close. Elle
  // POSE une question (`braucht: "grund"`) : elle n'est pas aveugle.
  Object.freeze({ name: "WIEDEROEFFNEN", datei: BEFEHLE_DATEI, schirm: "le panneau des Aufgaben (tâche close)", befehle: [WIEDEROEFFNEN_BEFEHL] }),
]);

/** Une commande a-t-elle une question à poser avant d'agir ? */
const fragtNichts = (b) => !!b && (b.braucht === null || b.braucht === undefined);

/**
 * LES COMMANDES SANS QUESTION, calculées depuis la table de l'app : celles
 * dont `braucht` est nul, donc celles qui écrivent au premier clic.
 */
export const BLINDE_BEFEHLE = Object.freeze(TABELLEN.flatMap((t) => (t.befehle || [])
  .filter((b) => fragtNichts(b) && typeof b.anker === "string" && b.anker.trim())
  .map((b) => Object.freeze({ id: b.id, anker: b.anker, status: b.status || null, tabelle: t.name, datei: t.datei, schirm: t.schirm }))));

/** Leurs ancres seules, pour une appartenance en un coup. */
export const BLINDE_ANKER = Object.freeze(BLINDE_BEFEHLE.map((b) => b.anker));

const SATZ = new Set(BLINDE_ANKER);

/** La commande sans question que cette ancre vise, ou null. PURE. */
export function blinderBefehl(anker) {
  const a = String(anker == null ? "" : anker).trim();
  if (!a) return null;
  if (SATZ.has(a)) return BLINDE_BEFEHLE.find((b) => b.anker === a);
  // La forme sélecteur, telle que le joueur l'écrit parfois dans un pas :
  // `[data-anker="aufgabe-panel-pruefen"]`. On ne cherche la valeur QUE dans
  // un attribut d'ancre cité : « aufgabe-panel-pruefen-irgendwas » est une
  // autre ancre, et la faire tomber ici serait deviner.
  for (const b of BLINDE_BEFEHLE) {
    if (a.includes(`"${b.anker}"`) || a.includes(`'${b.anker}'`)) return b;
  }
  return null;
}

/** Cette ancre est-elle une commande sans question ? PURE. */
export function istBlinderAnker(anker) {
  return !!blinderBefehl(anker);
}

/**
 * LE REFUS NOMMÉ, en une phrase qui dit pourquoi et où c'est mesuré. Le lot
 * qui lit un BEWEIS ou un verdict du juge n'a pas à ouvrir l'app pour
 * comprendre ce qui vient de ne pas être cliqué.
 */
export function blindName(anker) {
  const b = blinderBefehl(anker);
  return b ? `commande sans question (« ${b.id} », braucht nul, ${b.datei}:390-397)` : null;
}

/** La même, suivie de ce qu'elle fait, pour un refus qui se lit seul. */
export function blindGrund(anker) {
  const n = blindName(anker);
  return n ? `${n} : elle écrit au premier clic, sans champ ni confirmation à annuler` : null;
}

/**
 * LE MÉCANISME, RELU DANS L'APP. Rend { datei, zeilen, gilt, fehlt } : `gilt`
 * dit que les deux lignes qui fondent la loi sont encore là. Ce module ne
 * refuse rien là-dessus au moment de jouer (l'exécuteur tournerait pour rien
 * sur le PC) : c'est un banc qui tient la ligne, et il rougit si l'écran
 * change de mécanique.
 */
export function mechanismusMessen({ lesen = (p) => readFileSync(join(RACINE, p), "utf8") } = {}) {
  let quelle = "";
  try { quelle = lesen(MECHANISMUS_DATEI); } catch (e) { return { datei: MECHANISMUS_DATEI, gilt: false, zeilen: {}, fehlt: `source illisible : ${e.message}` }; }
  const zeilen = {
    offenbar: /const\s+offenbar\s*=\s*!!\s*b\.braucht\s*;/.test(quelle),
    gesperrt: /const\s+gesperrt\s*=\s*!offenbar\s*&&\s*!!\s*grund\s*;/.test(quelle),
    direkt: /if\s*\(\s*offenbar\s*\)\s*\{[^}]*\}\s*\n?\s*onBefehl\(\s*b\s*,\s*""\s*\)\s*;/.test(quelle),
  };
  const fehlend = Object.entries(zeilen).filter(([, v]) => !v).map(([k]) => k);
  return {
    datei: MECHANISMUS_DATEI, zeilen, gilt: !fehlend.length,
    fehlt: fehlend.length ? `${MECHANISMUS_DATEI} ne porte plus ${fehlend.join(", ")} : la loi des commandes sans question est à remesurer avant d'être appliquée` : null,
  };
}

const UEBERGEHEN = new Set(["node_modules", "__tests__", "dist", "coverage", ".git"]);

/** Les fichiers de `src/` qui déclarent une ligne portant `anker:` ET `braucht:`. */
export function tabellenMessen({ wurzel = join(RACINE, "src") } = {}) {
  const treffer = [];
  const gehen = (dir) => {
    for (const n of readdirSync(dir).sort()) {
      if (UEBERGEHEN.has(n)) continue;
      const p = join(dir, n);
      const st = statSync(p);
      if (st.isDirectory()) { gehen(p); continue; }
      if (!/\.(js|jsx)$/.test(n)) continue;
      const inhalt = readFileSync(p, "utf8");
      inhalt.split("\n").forEach((z, i) => {
        if (/\banker\s*:/.test(z) && /\bbraucht\s*:/.test(z)) treffer.push({ datei: relative(RACINE, p).split(sep).join("/"), zeile: i + 1 });
      });
    }
  };
  gehen(wurzel);
  const dateien = [...new Set(treffer.map((t) => t.datei))];
  const bekannt = new Set(TABELLEN.map((t) => t.datei));
  return { treffer, dateien, unbekannt: dateien.filter((d) => !bekannt.has(d)) };
}
