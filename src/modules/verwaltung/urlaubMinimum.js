// ============================================================
//  T45 · LE HINWEIS « SOUS LE MINIMUM LÉGAL » — ON LE DIT, ON NE TOUCHE À RIEN.
//
//  DEUX CONTRAINTES DURES, et tout le module est écrit autour :
//   · ON NE RELÈVE JAMAIS LA VALEUR. La saisie de la personne garde la
//     priorité — c'est la règle du propriétaire (`6dh3`). L'Untergrenze de d1
//     ne s'applique qu'au DÉFAUT ;
//   · ON NE REFUSE JAMAIS LA SAISIE. Ce module ne touche NI `urlaubFehler`
//     (`logic.js:1340`, le canal de refus qui garde « Speichern »), NI aucune
//     garde de sauvegarde. Il ne rend que des mots.
//
//  LE MINIMUM, et c'est M5 qui l'a écrit ainsi (`mq6g` point 1) : **4 semaines
//  du décompte DE LA PERSONNE**, pas 4 semaines de son contrat. Écrit en
//  semaines, la formule suit P54d2 toute seule :
//   · décompte lun–ven (tout le monde tant que les cases dorment) : 4 × 5 = 20 ;
//   · décompte par cases : 4 × le nombre de cases cochées.
//  Et ce n'est pas « trop haut » pour un 3 j/sem : décomptés lun–ven, ses 12
//  jours ne lui donnent que 2,4 semaines d'absence. Le Hinweis est juste pour
//  lui AUSSI, et c'est le cœur de la décision de M5.
//
//  LE DÉFAUT COMPTE (M5 `mq6g` point 2) : le Hinweis juge la valeur EFFECTIVE,
//  d'où qu'elle vienne — c'est elle que la loi regarde, pas la façon dont on
//  l'a saisie. Il DIT d'où elle vient, sinon il envoie corriger le mauvais
//  écran.
//
//  Fiche : docs/schalter/verwaltung-urlaub-unter-minimum.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { URLAUB_MINIMUM_WOCHEN } from "../../lib/urlaubRegel.js";
import { arbeitstageAnzahl } from "../../lib/arbeitstage.js";
import { anspruchQuelle } from "./urlaubAnspruch.js";
import { minimumImJahr } from "./urlaubAnteilig.js";
import { kontoFolgtPerson } from "./urlaubEinheit.js";

export const URLAUB_MINIMUM_SCHALTER = "verwaltung:urlaub_unter_minimum";

/** D'où vient la valeur jugée. Le Hinweis le dit, pour qu'on corrige au bon
 *  endroit : le compte et la fiche ne se saisissent pas sur le même écran. */
export const FELD_KONTO = "konto";     // Verwaltung › Urlaub, cellule « Anspruch »
export const FELD_FICHE = "fiche";     // Stammdaten / Büro-Personal, « Urlaub/J. »
export const FELD_STANDARD = "standard";   // le contrat, ou la Urlaubsregel

let MINIMUM_HINWEIS = null;   // forçage de banc seulement ; `null` = on lit la carte
export function urlaubMinimumHinweisSetzen(an) { MINIMUM_HINWEIS = an == null ? null : !!an; }

export function urlaubMinimumHinweisAn() {
  if (MINIMUM_HINWEIS !== null) return MINIMUM_HINWEIS;
  try { return schalterAn(URLAUB_MINIMUM_SCHALTER) === true; } catch { return false; }
}

const leer = (v) => v == null || String(v).trim() === "";
const zahl = (v) => { const n = Number(String(v).trim()); return Number.isFinite(n) ? n : null; };

/** LE JOUR DE RÉFÉRENCE des cases — DELTA M5 `h72w` a).
 *  Le plus petit entre AUJOURD'HUI et le 31.12 de l'année du compte :
 *   · année en cours → les cases d'aujourd'hui, comme l'écran ;
 *   · année passée → les cases EN VIGUEUR à la fin de cette année-là
 *     (`arbeitstageVerlauf`). Un compte 2025 d'une personne passée depuis à
 *     3 jours garde son minimum de 20, et ne tombe pas à 12.
 *  Sans année : aujourd'hui. L'appelant qui passe une date garde la main. */
export function minimumStichtag(jahr, heute = null) {
  const d = heute instanceof Date ? heute : heute == null ? new Date() : null;
  const heuteIso = d
    ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
    : String(heute).slice(0, 10);
  const j = Number(jahr);
  if (!Number.isFinite(j) || j <= 0) return heuteIso;
  const ende = `${j}-12-31`;
  return ende < heuteIso ? ende : heuteIso;
}

/** Les jours de décompte d'une semaine, pour CETTE personne. Suit les cases de
 *  P54d2 dès que leur clé est allumée, et vaut 5 sinon. */
export const zaehlTageJeWoche = (ma, datum = null) => arbeitstageAnzahl(ma, datum);

/** LE MINIMUM LÉGAL, en jours de décompte de cette personne. */
export const urlaubMinimumTage = (ma, datum = null) => URLAUB_MINIMUM_WOCHEN * zaehlTageJeWoche(ma, datum);

/** LA VALEUR EFFECTIVE et SA SOURCE — le même ordre que `urlaubAnspruchAnzeige`
 *  (`logic.js:993`) et `anspruchQuelle` : le compte s'il porte un nombre, sinon
 *  la fiche, sinon le défaut. Un banc tient cette égalité : le Hinweis doit
 *  juger LE chiffre que l'écran montre, jamais un autre. */
export function urlaubWertEffektiv(ma, konto = null, jahr = null) {
  const roh = konto && konto.anspruch;
  //  DELTA M5 `h72w` b) — DÈS QUE LE COMPTE PORTE QUELQUE CHOSE, c'est lui
  //  qu'on juge, lisible ou non. `urlaubAnspruchAnzeige` (`logic.js:993`) fait
  //  `+roh || 0` : une donnée ancienne illisible AFFICHE 0, et le Hinweis doit
  //  juger ce 0 — sinon il irait chercher la fiche et jugerait un chiffre que
  //  personne ne voit. Signaler ce 0 est utile : c'est le seul endroit où
  //  l'illisible se remarque.
  if (!leer(roh)) return { wert: +roh || 0, feld: FELD_KONTO, quelle: "Urlaubskonto" };
  const q = anspruchQuelle(ma, jahr);
  if (q.wert == null) return { wert: null, feld: null, quelle: null };   // « nicht erfasst » : rien à juger
  const ausFiche = !leer(ma && ma.urlaubTage) && zahl(ma && ma.urlaubTage) != null;
  return { wert: q.wert, feld: ausFiche ? FELD_FICHE : FELD_STANDARD, quelle: q.quelle };
}

/** La phrase. Elle dit le chiffre, la règle, la source — et que RIEN n'est
 *  changé, parce que c'est la première question qu'on se pose en la lisant. */
export function unterMinimumSatz({ wert, minimum, tageJeWoche, quelle, feld, anteilig = false }) {
  const wochen = Math.round((wert / tageJeWoche) * 100) / 100;
  const woher = feld === FELD_KONTO ? "im Urlaubskonto"
    : feld === FELD_FICHE ? "aus „Urlaub/J.“ der Stammdaten"
    : `aus ${quelle}`;
  const dazu = feld === FELD_STANDARD
    ? " Der Wert kommt aus dem Standard — die Option „Gesetzliches Minimum als Untergrenze“ hebt ihn an."
    : " Der Wert bleibt unverändert; nichts wird gespeichert.";
  return `${wert} Tage ${woher} = ${wochen} Wochen bei ${tageJeWoche} Zähltagen je Woche. `
    + (anteilig ? `Das gesetzliche Minimum sind im Jahr des Ein- oder Austritts anteilig ${minimum} Tage.${dazu}` : `Das gesetzliche Minimum sind ${URLAUB_MINIMUM_WOCHEN} Wochen (${minimum} Tage).${dazu}`);
}

/** LE HINWEIS, ou `null`. Lecture seule : il n'écrit rien, ne lit aucun
 *  magasin, et ne juge que ce qu'on lui passe.
 *
 *  `null` aussi quand il n'y a AUCUNE valeur (« nicht erfasst ») : il n'y a
 *  alors rien à comparer, et l'écran le dit déjà autrement.
 *  Le seuil est STRICTEMENT en dessous : 20 ne se signale pas, 19,5 si. */
export function urlaubUnterMinimum(ma, konto = null, jahr = null, datum = null) {
  if (!urlaubMinimumHinweisAn()) return null;
  const e = urlaubWertEffektiv(ma, konto, jahr);
  if (e.wert == null) return null;
  //  24.12 : ein Konto, das Montag bis Freitag abzieht, wird auch so geprüft (wie ohne `lohn:urlaub_regel_tage`) ; im Jahr eines Teilurlaubs zählt der Anteil.
  const tageJeWoche = konto && !kontoFolgtPerson(konto) ? 5 : zaehlTageJeWoche(ma, datum || minimumStichtag(jahr));
  const voll = URLAUB_MINIMUM_WOCHEN * tageJeWoche, minimum = minimumImJahr(voll, ma, jahr);
  if (!(e.wert < minimum)) return null;
  const kern = { wert: e.wert, minimum, wochen: URLAUB_MINIMUM_WOCHEN, tageJeWoche, feld: e.feld, quelle: e.quelle, ...(minimum < voll ? { anteilig: true } : {}) };
  return { ...kern, satz: unterMinimumSatz(kern) };
}

/** Le mot court, à côté du chiffre. Le long est dans le `title`. */
export const UNTER_MINIMUM_CHIP = "unter 4 Wochen";
