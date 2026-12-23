// ============================================================
//  JA4 · L'ÉCRAN DEMANDE À LA PORTE ArbZG DE T37 (PLAN-SMART-1112 §5.c).
//
//  T37 (`lib/arbzgSchreiben.js`) refuse l'écriture d'une semaine qui pose
//  plus de dix heures ou moins de onze heures de repos. Mais l'écran du plan
//  ne l'apprend qu'APRÈS le geste : la cellule a déjà changé, le refus
//  arrive au dépôt. Ici, l'écran pose la même question AVANT, sur la seule
//  cellule touchée, avec le MÊME jugement (`arbzgSchreibPruefung`) et le
//  MÊME texte que la porte. Il n'y a pas de seconde porte : un seul juge.
//
//  L'EXCEPTION reste celle de T37 : qui a le droit `sonder.arbzg_ausnahme`
//  (la Geschäftsführung par défaut) n'est pas arrêté par l'écran — son geste
//  va à la porte de T37, qui prend l'exception posée (`arbzgAusnahmeVormerken`)
//  ou refuse, et trace.
//
//  INTERRUPTEURS. L'écran ne juge que si DEUX clés sont allumées :
//   - `josan.arbzg_tor` = « ein » (cette étape, AUS par défaut) ;
//   - `planung:arbzg_streng` = « an » (T37, AUS par défaut).
//  Une seule allumée → l'écran se tait : il ne dit jamais un refus que
//  l'écriture ne ferait pas. AUS → `{ erlaubt: true }` sans rien lire.
// ============================================================
import { arbzgVerstossText } from "../../lib/arbzgWorte.js"; import { arbzgSchreibPruefung, arbzgAusnahmeVorgemerkt, wochenNachbarn, ARBZG_SCHREIB_TEXT, ARBZG_STRENG, ARBZG_AUSNAHME_RECHT, ARBZG_AUSNAHME_GF, arbzgAusnahmeErfasst, arbzgAusnahmeFolgeZuLangFuer } from "../../lib/arbzgSchreiben.js"; import { ARBZG_NACHT } from "../../lib/arbzg.js";   // FAUTE-A2-plan-09 (nuit, AUS)
import { schalterAn } from "../../lib/schalterKarte.js";   // T40 B : lecteur pur, posé par backendFlag
import { hatRecht } from "../../lib/rechte.js";
import { JOSAN_SCHALTER, josanSchalterAn } from "./josanSchalter.js";

/** Les champs qui posent une personne sur un jour. */
const PERSONEN_FELDER = Object.freeze(["gemeldet", "abgerechnet"]);
const txt = (v) => String(v == null ? "" : v).trim();
const FREI = Object.freeze({ erlaubt: true, grund: null, verstoesse: null });

/** La semaine telle qu'elle serait après l'écriture : une copie, la semaine
 *  de l'écran n'est jamais touchée. */
export function wocheMitZelle(week, bi, pi, d, feld, wert) {
  if (!week || !Array.isArray(week.blocks)) return null;
  const blocks = week.blocks.map((b, i) => {
    if (i !== bi || !b) return b;
    const pers = (b.pers || []).map((r, j) => {
      if (j !== pi || !r) return r;
      const perDay = (r.perDay || []).slice();
      perDay[d] = { ...(perDay[d] || {}), [feld]: wert };
      return { ...r, perDay };
    });
    return { ...b, pers };
  });
  return { ...week, blocks };
}

/** Le texte du refus, mot pour mot celui de `arbzgSchreibTor` (T37). */
export function arbzgRefusText(verstoesse) {
  const t = arbzgVerstossText(verstoesse);
  return `${ARBZG_SCHREIB_TEXT.verweigert} — ${t}`;
}

/**
 *  L'ESSAI AVANT L'ÉCRITURE D'UNE CELLULE (synchrone : `setP` l'est).
 *  @param schalter  `(cle) => bool` pour la clé T37 ; par défaut `schalterAn`.
 *  @param recht     `(recht, drole) => bool` ; par défaut `hatRecht` (rechte.js).
 *  @returns `{ erlaubt, grund, verstoesse }` — `grund` est le texte de T37.
 */
export function arbzgZelle({ week = null, bi = 0, pi = 0, d = 0, feld = "", wert = "", drole = null,
  schalter = null, recht = null, wochen = null, nachtSchalter = null } = {}) {   // FAUTE-A2-plan-03 : `wochen` (data.weeks) → les semaines voisines, comme le dépôt ; FAUTE-A2-plan-09 : `nachtSchalter()`, par défaut schalterAn(ARBZG_NACHT)
  if (!josanSchalterAn(JOSAN_SCHALTER.ARBZG_TOR)) return FREI;
  const streng = (schalter || schalterAn)(ARBZG_STRENG);
  if (!streng) return FREI;
  if (!PERSONEN_FELDER.includes(feld) || !txt(wert)) return FREI;   // retirer un nom ne crée pas de travail
  const neu = wocheMitZelle(week, bi, pi, d, feld, txt(wert));
  const nacht = nachtSchalter ? nachtSchalter() === true : schalterAn(ARBZG_NACHT);
  const { verstoesse } = nacht ? arbzgSchreibPruefung({ alt: week, neu, ...wochenNachbarn(wochen, week), nacht: true }) : arbzgSchreibPruefung({ alt: week, neu, ...wochenNachbarn(wochen, week) });
  if (!verstoesse.length) return FREI;
  const pruefen = recht || hatRecht;
  if (drole && pruefen(ARBZG_AUSNAHME_RECHT, drole)) {   // l'exception se pose à la porte de T37
    // HOTFIX GF (règle du propriétaire 13.11) : au plus 4 jours de suite par personne — refus AVANT la boîte.
    const offen = verstoesse.filter((v) => !arbzgAusnahmeErfasst(v, neu));
    if ((schalter || schalterAn)(ARBZG_AUSNAHME_GF) && arbzgAusnahmeFolgeZuLangFuer(offen, neu)) {
      return { erlaubt: false, grund: `${ARBZG_SCHREIB_TEXT.verweigert} — ${ARBZG_SCHREIB_TEXT.vier_tage}`, verstoesse: offen };
    }
    return FREI;
  }
  return { erlaubt: false, grund: arbzgRefusText(verstoesse), verstoesse };
}

/**
 *  FAUTE-A2-plan-01 (audit 13.11) — LES EXCEPTIONS QUI MANQUENT ENCORE, pour qui a
 *  le droit `sonder.arbzg_ausnahme`. `arbzgZelle` le laisse passer (« l'exception
 *  se pose à la porte de T37 ») ; l'écran doit alors lui DEMANDER l'exception
 *  (base légale, motif) et la poser (`arbzgAusnahmeVormerken`, liée à la semaine)
 *  avant le geste — sinon la porte refuse ce que l'écran a laissé passer.
 *  `[]` : rien à demander (clés AUS, pas le droit, ou exceptions déjà posées).
 */
export function arbzgAusnahmeOffen({ week = null, bi = 0, pi = 0, d = 0, feld = "", wert = "", drole = null,
  schalter = null, recht = null, wochen = null } = {}) {
  if (!josanSchalterAn(JOSAN_SCHALTER.ARBZG_TOR)) return [];
  if (!(schalter || schalterAn)(ARBZG_STRENG)) return [];
  if (!PERSONEN_FELDER.includes(feld) || !txt(wert) || !drole) return [];
  if (!(recht || hatRecht)(ARBZG_AUSNAHME_RECHT, drole)) return [];
  const neu = wocheMitZelle(week, bi, pi, d, feld, txt(wert));
  const { verstoesse } = arbzgSchreibPruefung({ alt: week, neu, ...wochenNachbarn(wochen, week) });
  return verstoesse.filter((v) => !arbzgAusnahmeVorgemerkt(v, week && week.tag));
}
