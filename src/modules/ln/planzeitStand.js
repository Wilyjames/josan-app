// ============================================================
//  23.10.2026 · ÉTAPE (6) « LN GARDER » — CE QUE LA PIÈCE DÉPOSÉE GARDE, ET
//  CE QUE PERSONNE NE DISAIT.
//
//  LE POINT : « la Vorbereitung part avec les Planzeiten, puis les Istzeiten
//  corrigent. »
//
//  LA MOITIÉ QUI MARCHAIT DÉJÀ, mesurée avant d'écrire une ligne (banc
//  `sim5-ln-garder-die-planzeiten-die-niemand-nachzog.test.js`, bloc ①) :
//  `lnwZeile` marque `geplant` et garde les heures du plan ; dès qu'un relevé
//  est exploitable, la marque tombe et le relevé corrige ; Wortlaut 514
//  avertit sans jamais refuser ; Wortlaut 410/452 dit « auf den letzten Stand
//  bringen » quand le PLAN bouge après le dépôt.
//
//  LA MOITIÉ QUI MANQUAIT, et elle manquait à l'endroit exact d'une promesse
//  que la maison fait elle-même à l'écran (`PLANZEITEN_TEXT.folge`) :
//
//      « Sobald die Sakra die Ist-Zeiten bestätigt hat, stehen sie im
//        Nachweis. »
//
//  Deux faits mesurés : `STAND_QUELLE` ne connaît que `plan`, `korrektur` et
//  `vorbereitung` — l'arrivée d'un relevé n'est PAS une date comparée ; et la
//  ligne figée du document (`zeileFuerTabelle`) garde `von`/`bis` mais ni
//  `geplant` ni `marke`. Une Vorbereitung déposée garde donc des heures de
//  plan, sans plus dire qu'elles viennent du plan, et sans que rien signale
//  que le relevé promis est arrivé depuis.
//
//  CE FICHIER NE CHANGE NI LE CALCUL NI LA PORTE 514. La pièce GARDE ses
//  Planzeiten — le propriétaire l'a voulu ainsi (« corrige ca blok bcp »). Il ajoute
//  UNE phrase, et elle ne juge rien : elle dit l'état, et ce qu'on peut faire.
//
//  POURQUOI UN FICHIER NEUF. `LnwVorbereitung.jsx` est cité 2731 fois par
//  numéro de ligne dans `docs`, et `LnwTab.jsx` 1008 fois. Rien ne s'y insère :
//  le calcul vit ici, et là-bas seules des fins de ligne existantes s'allongent.
//
//  CE QUE JE NE FAIS PAS, ET JE LE DIS. Le remède le plus propre serait une
//  QUATRIÈME source dans `STAND_QUELLE` (`ist`), avec son `STAND_TEXT` : la
//  pièce serait alors dite « dépassée » par le même chemin que le plan, et le
//  bouton « nachziehen » existant s'allumerait tout seul. Mais `STAND_QUELLE`
//  vit dans `src/lib/lnwStand.js`, hors de l'extension de `src/modules/ln`
//  qui m'est confiée, et y verser un relevé SANS ajouter sa source ferait dire
//  à l'écran « Der Wochenplan wurde … geändert » — ce qui serait FAUX. Un
//  message faux est pire qu'un silence. La question est donc routée, pas
//  contournée : voir `fix/LN-GARDER.md`.
// ============================================================
import { istEinsatz } from "../../lib/lohn.js";

const txt = (v) => String(v == null ? "" : v).trim();

/** Les phrases, en allemand ; l'écran les passe à `tt()`. Aucune ne porte de
 *  nombre ni de date : ils se posent à côté, comme pour le 514. */
export const IST_NACH_ABLAGE_TEXT = Object.freeze({
  eine: "Zeile der abgelegten Vorbereitung trägt Planzeiten, für die inzwischen eine Ist-Zeit vorliegt.",
  mehrere: "Zeilen der abgelegten Vorbereitung tragen Planzeiten, für die inzwischen Ist-Zeiten vorliegen.",
  folge: "Die abgelegte Vorbereitung behält ihre Planzeiten, bis sie auf den letzten Stand gebracht wird.",
  ohneDatum: "Bei weiteren Ist-Zeiten ist nicht bekannt, wann sie erfasst wurden.",
});

/** Un relevé est exploitable au sens de la MAISON, et c'est elle qui le dit :
 *  `istEinsatz` est la fonction que la paie et le Nachweis interrogent déjà.
 *  Une seule question, posée une fois (leçon n°275) — ce fichier ne redéfinit
 *  pas « exploitable », il le demande. */
const verwendbar = (rec) => !!istEinsatz({ von: "", bis: "", net: 0 }, rec).ist;

/**
 *  LES LIGNES DE LA PIÈCE DÉPOSÉE DONT LE RELEVÉ EST ARRIVÉ DEPUIS.
 *
 *  @param zeilen    les lignes vivantes de `lnwVorbereiten` (`{ id, datum }`)
 *  @param ist       le magasin `state:ist` — `{ [e.id]: {von,bis,st,ts} }`
 *  @param dokument  la Vorbereitung déposée (`{ erstelltAm, zeitraum }`)
 *
 *  Rend `{ bekannt, betroffen, tage, seit, ohneDatum }` :
 *   · `bekannt`   — une pièce déposée datée existe, donc la question a un sens ;
 *   · `betroffen` — le nombre de jours dont le relevé est exploitable ET
 *                   POSTÉRIEUR au dépôt ;
 *   · `tage`      — ces jours, triés, sans doublon ;
 *   · `seit`      — le PREMIER de ces relevés, celui depuis lequel la pièce
 *                   est en retard ;
 *   · `ohneDatum` — les relevés exploitables SANS horodatage. Ils ne sont
 *                   JAMAIS comptés comme postérieurs : sans date, l'affirmer
 *                   serait faux. Ils ne sont pas perdus pour autant — ils se
 *                   disent à part, comme `planStand` dit ses `undatiert`.
 */
export function istNachAblage({ zeilen = [], ist = null, dokument = null } = {}) {
  const vide = { bekannt: false, betroffen: 0, tage: [], seit: null, ohneDatum: 0 };
  const dok = dokument && typeof dokument === "object" ? dokument : null;
  const abgelegtAm = txt(dok && dok.erstelltAm);
  if (!abgelegtAm) return vide;
  const z = dok.zeitraum && typeof dok.zeitraum === "object" ? dok.zeitraum : {};
  const von = txt(z.von);
  const bis = txt(z.bis);
  const karte = ist && typeof ist === "object" ? ist : {};

  const tage = new Set();
  let ohneDatum = 0;
  let seit = null;
  for (const zeile of Array.isArray(zeilen) ? zeilen : []) {
    const id = txt(zeile && zeile.id);
    const datum = txt(zeile && zeile.datum);
    if (!id || !datum) continue;
    // La période de la pièce borne la question : un jour qu'elle ne couvre pas
    // ne la concerne pas.
    if (von && datum < von) continue;
    if (bis && datum > bis) continue;
    const rec = karte[id];
    if (!rec || !verwendbar(rec)) continue;
    const ts = txt(rec.ts);
    if (!ts) { ohneDatum += 1; continue; }
    // Un relevé d'AVANT le dépôt était déjà dans la pièce : il ne la met pas
    // en retard.
    if (ts <= abgelegtAm) continue;
    tage.add(datum);
    if (!seit || ts < seit) seit = ts;
  }
  return {
    bekannt: true,
    betroffen: tage.size,
    tage: [...tage].sort(),
    seit,
    ohneDatum,
  };
}

/**
 *  LA PHRASE, composée avec le compte — même forme que `planzeitenHinweis`
 *  du 514, pour que l'écran n'ait pas deux grammaires à apprendre.
 *  `t` est le traducteur de l'écran (`tt`), ou l'identité hors écran.
 *  Rend `null` quand il n'y a rien à dire : un écran muet vaut mieux qu'une
 *  phrase à zéro.
 */
export function istNachAblageHinweis({ betroffen = 0, ohneDatum = 0 } = {}, t = (s) => s) {
  const n = Number(betroffen) || 0;
  if (n <= 0) return null;
  const kurz = `${n} ${t(n === 1 ? IST_NACH_ABLAGE_TEXT.eine : IST_NACH_ABLAGE_TEXT.mehrere)}`;
  const reste = Number(ohneDatum) || 0;
  return {
    anzahl: n,
    kurz,
    lang: `${kurz} ${t(IST_NACH_ABLAGE_TEXT.folge)}${reste > 0 ? ` ${t(IST_NACH_ABLAGE_TEXT.ohneDatum)}` : ""}`,
  };
}
