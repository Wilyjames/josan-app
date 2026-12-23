// ============================================================
//  10.10.2026 · Wortlaut 531 — « arrange la cloche interne, la
//  synchronisation, notification dans l app ».
//
//  Ce que Proprietaire avait dit la veille (526 ②) : « la notification es bewegung
//  dans l app lorsque je suis dans mon profil ». Une cloche qui arrivait
//  pendant qu'on travaillait changeait le chiffre de la pastille, et rien
//  d'autre : pas un mouvement, pas une ligne. Il fallait regarder la pastille
//  au bon moment pour savoir qu'il s'était passé quelque chose.
//
//  Ici, la part PURE : reconnaître ce qui vient d'ARRIVER. Une arrivée est une
//  cloche non lue que cet écran n'a pas encore vue. La première liste lue ne
//  compte pas (ce qui était là au chargement n'est pas une arrivée), et une
//  cloche REMPLACÉE (même id, contenu changé : la porte `sende` lui donne une
//  nouvelle date et efface son « lu », S-085) en est une, parce que c'est une
//  nouvelle information.
// ============================================================

import { berlinTag } from "../../lib/dates.js";

/** L'identité d'une cloche pour l'œil : son id ET sa date d'émission. */
export function ankunftSchluessel(n) {
  return n && n.id != null ? String(n.id) + "|" + String(n.created_at || "") : "";
}

/** A4 (23.12) : le canal « einmal am Tag gesammelt » ne rappelle pas pour chaque cloche d'un groupe (`signalGruppe`,
 *  signale1216/anbindung.js) déjà annoncé et encore non lu ce jour-là. kritisch n'a pas de groupe : elle s'annonce toujours. */
function gruppeBekannt(n, alle, gesehen, neu) {
  if (!n.signalGruppe) return false;
  const gleich = (x) => x !== n && x.signalGruppe === n.signalGruppe && berlinTag(x.created_at) === berlinTag(n.created_at);
  return neu.some(gleich) || alle.some((x) => gleich(x) && gesehen.has(ankunftSchluessel(x)));
}

/**
 * `gesehen` : l'ensemble rendu par l'appel précédent, ou `null` au premier.
 * Rend `{ gesehen, neu }` : le nouvel ensemble à garder, et les arrivées, la
 * plus récente d'abord. Ne modifie pas l'ensemble reçu.
 */
export function neueAnkuenfte(gesehen, liste) {
  const alle = (Array.isArray(liste) ? liste : []).filter((n) => n && n.id != null);
  const naechste = new Set(gesehen || []);
  const neu = [];
  for (const n of alle) {
    const s = ankunftSchluessel(n);
    const schonDa = naechste.has(s); for (const k of (n.signalEinmal && Array.isArray(n.signalEinmal.schluessel) ? n.signalEinmal.schluessel : [])) naechste.add(String(k)); if (schonDa) continue;   // lot T3-bis (décision M10 n° 75) : les sœurs d'une ligne repliée (clé T3 AN seulement) sont vues avec elle — celle qui reprend la place n'est pas une arrivée ; sans `signalEinmal` (AUS) : la ligne d'hier
    naechste.add(s);
    if (gesehen && !n.gelesen_am && !gruppeBekannt(n, alle, gesehen, neu)) neu.push(n);
  }
  neu.sort((a, b) => String(b.created_at || "").localeCompare(String(a.created_at || "")));
  return { gesehen: naechste, neu };
}

/** Le titre de l'onglet avec le nombre de non lus devant, « (3) Josan ».
 *  Un ancien préfixe est retiré d'abord : le titre ne s'empile jamais. */
export function titelMitZahl(titel, anzahl) {
  const roh = String(titel || "").replace(/^\(\d+\+?\)\s+/, "");
  if (!(anzahl > 0)) return roh;
  return `(${anzahl > 99 ? "99+" : anzahl}) ${roh}`;
}
