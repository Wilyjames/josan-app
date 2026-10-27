// ============================================================
//  SMART v2 · LOT A · 07.10.2026 — « SPÄTER » ET « NICHT SO » : LES REPORTS
//  ET LES REFUS DU KOMPASS, GARDÉS SUR L'APPAREIL.
//  (Concept version 2, §2.2 et §5 ; règles du Kompass, `lib/kompass.js` ③.)
//
//  CE QUI MANQUAIT. Le Kompass savait depuis le 01.10 appliquer un report
//  et un refus (`aufschubFuer`) ; la coque lui passait `aufschuebe: null`,
//  et il écrivait « nicht gemessen » sous « Vertagungen und Ablehnungen ».
//  La règle existait, rien ne l'appelait et personne ne l'alimentait : le
//  déclencheur manquant, une fois de plus. Ce fichier est l'ÉCRIVAIN de
//  cette liste, et il écrit la forme exacte que `aufschubLesen` lit.
//
//  SUR L'APPAREIL, COMME L'HISTORIQUE DE L'ASSISTANT. Un report est la
//  décision d'une personne sur ce qu'elle veut voir ; il ne voyage pas.
//  Le stockage est INJECTÉ (`speicher`) : les fonctions sont pures et se
//  jouent au banc sans navigateur. Trois états : `null` = le stockage n'a
//  pas répondu, `[]` = lu et vide, liste = lu.
//
//  UN REPORT NE MASQUE QUE JUSQU'À SA DATE, ET TOMBE SI LE FAIT CHANGE :
//  c'est `aufschubFuer` qui en juge, par l'empreinte (`abdruck`) que l'on
//  pose ici. Un refus ne masque RIEN : il s'écrit à côté de la tâche.
// ============================================================
import { AUFSCHUB_ART, faktAbdruck } from "../kompass.js";

export const AUFSCHUB_KEY = "josan:smart:aufschuebe";
/** Au-delà, la plus ancienne entrée part ; un report récent ne se perd
 *  jamais par le nombre. */
export const AUFSCHUB_MAX = 200;

const txt = (v) => String(v == null ? "" : v).trim();

function listeLesen(speicher) {
  if (!speicher || typeof speicher.getItem !== "function") return null;
  let roh;
  try { roh = speicher.getItem(AUFSCHUB_KEY); } catch { return null; }
  if (roh == null || roh === "") return [];
  try {
    const v = JSON.parse(roh);
    return Array.isArray(v) ? v : null;
  } catch { return null; }
}

function listeSchreiben(speicher, liste) {
  if (!speicher || typeof speicher.setItem !== "function") return false;
  try { speicher.setItem(AUFSCHUB_KEY, JSON.stringify(liste)); return true; } catch { return false; }
}

/** Les reports et refus de l'appareil, tels qu'écrits. */
export const aufschuebeLesen = (speicher) => listeLesen(speicher);

/** Demain à six heures, heure locale de l'appareil : « Später » veut dire
 *  « pas aujourd'hui », et la tâche revient avec le matin. */
export function morgenFrueh(jetzt) {
  const d = jetzt ? new Date(jetzt) : new Date();
  if (Number.isNaN(d.getTime())) return null;
  const m = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, 6, 0, 0, 0);
  return m.toISOString();
}

/** Une entrée dans la forme que `aufschubLesen` (lib/kompass.js) accepte. */
export function aufschubNeu({ aufgabe, art, grund, bis = null, wer = null, jetzt = null } = {}) {
  const a = aufgabe || {};
  const id = txt(a.id);
  const g = txt(grund);
  if (!id || !g) return null;
  if (art !== AUFSCHUB_ART.VERTAGT && art !== AUFSCHUB_ART.ABGELEHNT) return null;
  if (art === AUFSCHUB_ART.VERTAGT && !txt(bis)) return null;
  return {
    id, art, grund: g,
    bis: art === AUFSCHUB_ART.VERTAGT ? txt(bis) : null,
    wer: txt(wer) || null,
    zeit: txt(jetzt) || new Date().toISOString(),
    abdruck: faktAbdruck({ stand: a.stand, anzahl: a.anzahlRoh ?? a.anzahl, schwere: a.schwereRoh ?? a.schwere }),
  };
}

/** Ajoute une entrée et rend la liste écrite, ou `null` si rien n'a pu être
 *  écrit (stockage muet, entrée invalide, liste illisible).
 *
 *  BUGS-947/S081-5 — UNE ABSENCE DE LECTURE N'EST PAS UNE LISTE VIDE. `alt`
 *  valant `null` veut dire « le stockage n'a pas répondu » (getItem a jeté, ou
 *  la valeur n'est pas un tableau) ; le code le traitait comme `[]` et écrivait
 *  `[eintrag]` PAR-DESSUS tout ce qui y dormait, puis rendait la liste comme
 *  si tout allait bien. Les reports et les refus de la personne disparaissaient
 *  en silence. On ne réécrit donc que ce qu'on a su lire. */
export function aufschubMerken(speicher, eintrag) {
  if (!eintrag) return null;
  const alt = listeLesen(speicher);
  if (alt === null) return null;
  const liste = [...alt, eintrag];
  while (liste.length > AUFSCHUB_MAX) liste.shift();
  return listeSchreiben(speicher, liste) ? liste : null;
}

/** « Später » : reporté à demain six heures, au nom de la personne. */
export function spaeter(speicher, { aufgabe, wer = null, jetzt = null, grund = "Später" } = {}) {
  const bis = morgenFrueh(jetzt);
  if (!bis) return null;
  // 27.10.2026 — une phrase de la bande qui en réunit plusieurs (`gleiche`,
  // beifahrer.js#gleicheZusammen) les reporte TOUTES : sinon la suivante
  // reprendrait sa place dès le clic.
  const glieder = aufgabe && Array.isArray(aufgabe.gleiche) && aufgabe.gleiche.length ? aufgabe.gleiche : null;
  if (glieder) {
    const alt = listeLesen(speicher);
    if (alt === null) return null;
    const neu = glieder.map((g) => aufschubNeu({ aufgabe: g, art: AUFSCHUB_ART.VERTAGT, grund, bis, wer, jetzt })).filter(Boolean);
    if (!neu.length) return null;
    const liste = [...alt, ...neu];
    while (liste.length > AUFSCHUB_MAX) liste.shift();
    return listeSchreiben(speicher, liste) ? liste : null;
  }
  return aufschubMerken(speicher, aufschubNeu({
    aufgabe, art: AUFSCHUB_ART.VERTAGT, grund, bis, wer, jetzt,
  }));
}

/** « Nicht so » : un refus motivé, qui ne masque rien. */
export function ablehnen(speicher, { aufgabe, grund, wer = null, jetzt = null } = {}) {
  return aufschubMerken(speicher, aufschubNeu({
    aufgabe, art: AUFSCHUB_ART.ABGELEHNT, grund, wer, jetzt,
  }));
}
