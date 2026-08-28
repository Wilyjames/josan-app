// ============================================================
//  28.08 · DÉFAUT n°370 — LA SERRURE DE LA PAIE NOMMAIT HUIT CLÉS,
//  ET LE TAUX HORAIRE VIVAIT DANS UNE NEUVIÈME.
//
//  MESURÉ EN PRODUCTION LE 28.08, par les deux portes, avec le compte
//  `p-rolle-verwaltung` (rôle `verwaltung`, donc SANS `lohn.select`) :
//
//      GET /rest/v1/app_state?key=eq.app:stammdaten
//        → 1 ligne, 13 921 signes, dont `loehne` (12 taux horaires),
//          `zuschlaege` (2 clés) et `funktionsZusaetze`.
//
//  La serrure du 13.08 (migration 20260813120000) nomme `state:lohn%` plus
//  cinq clés ; `app:stammdaten` n'en fait pas partie.
//
//  CE QUI A FAIT RECULER LE 27.08, et pourquoi ce n'était pas la bonne
//  mesure : le constat comptait 109 usages de `sd.loehne` dans `src/` et
//  en concluait « chantier de modèle de données ». Or ces 109 usages
//  lisent un objet DÉJÀ CONSTRUIT — ils n'ont pas à changer. Ce qui
//  change, ce sont les POINTS DE PASSAGE vers le magasin : cinq lectures
//  et trois écritures, et elles vivent ici.
//
//  LA RÈGLE, en une phrase : les trois champs de paie vivent dans
//  `state:lohnsaetze` ; les lectures les re-fusionnent AVANT `normSd`,
//  les écritures les en re-séparent. Le reste du code ne voit rien.
//
//  ⚠ CE QUE CE MODULE NE SUFFIT PAS À FAIRE, mesuré le 28.08 (défaut
//  n°388) : ranger la paie du bon côté de la serrure ne sert à rien tant
//  que la serrure ne tient pas. Une policy fantôme `authenticated_all`
//  (`for all to authenticated using (true)`), absente de toute migration
//  du dépôt, était PERMISSIVE sur `app_state` : Postgres unit les policies
//  permissives par un OU, et celle-ci disait oui à tout. Le rangement
//  n'a de valeur qu'une fois n°388 clos — c'est écrit ici pour que
//  personne ne relise ce fichier en croyant que la clé neuve protégeait
//  quoi que ce soit par elle-même.
//
//  LES QUATRE GARDE-FOUS, chacun payé par un piège mesuré :
//
//  ① QUI ÉCRIT LA CLÉ DE PAIE. Le rôle `lohn` RÈGLE les taux (écran
//     Stundenlöhne) sans avoir l'écran Stammdaten ; le rôle `verwaltung`
//     a l'inverse — il édite les Stammdaten et n'a AUCUN droit sur la
//     paie. Si `verwaltung` écrivait la clé neuve, la base refuserait
//     (même policy en écriture) et TOUTE sa sauvegarde échouerait :
//     une panne à la place d'une faille. La permission se lit donc à la
//     source, `DISPO_ALLOW[drole]` — la même liste que l'écran — et
//     quand elle manque, la clé n'est PAS TOUCHÉE. On ne peut pas abîmer
//     ce qu'on n'écrit pas.
//
//  ② ON NE DÉPOSE JAMAIS LE BLOB AVANT D'AVOIR POSÉ LES TAUX. Si
//     l'écriture de `state:lohnsaetze` casse, l'erreur remonte et
//     `app:stammdaten` n'est pas écrit du tout. Sans cet ordre, une
//     écriture à moitié réussie retirerait les taux du blob sans les
//     avoir posés ailleurs : la disparition silencieuse d'un salaire.
//
//  ③ LE REPLI, tant que la migration de données n'a pas couru : la clé
//     neuve fait foi quand elle existe, le blob sert de repli quand elle
//     est absente. Un déploiement en avance sur la migration ne fait donc
//     PERDRE aucun taux à personne.
//
//  ④ `baustelleCascade` réécrit le blob ENTIER à partir d'une lecture.
//     S'il lisait un objet FUSIONNÉ et le réécrivait tel quel, il
//     REMETTRAIT les taux dans `app:stammdaten` et rouvrirait la faille
//     en silence. C'est pourquoi `ohneLohnTeil` est exporté et appliqué
//     là-bas aussi : la porte du blob ne laisse plus passer ces champs,
//     quel que soit l'appelant.
// ============================================================
import { sGet } from "./storage.js";
import { DISPO_ALLOW } from "./roles.js";

export const STAMMDATEN_KEY = "app:stammdaten";
/** `state:lohn…` : la serrure du 13.08 la couvre par son LIKE, dès sa naissance. */
export const LOHNSAETZE_KEY = "state:lohnsaetze";

/** Les trois champs de `app:stammdaten` qui sont de la PAIE. `dispoPin` et
 *  `chefTel` vivent dans le même blob et posent une question voisine mais
 *  DISTINCTE (ce ne sont pas des salaires) : ils restent où ils sont, et
 *  sont nommés ici pour ne pas être oubliés. */
export const LOHN_FELDER = ["loehne", "zuschlaege", "funktionsZusaetze"];

/** La part PAIE d'un objet Stammdaten — seulement les champs présents. */
export function lohnTeil(sd) {
  const out = {};
  for (const f of LOHN_FELDER) if (sd && sd[f] != null) out[f] = sd[f];
  return out;
}

/** Le même objet, sans sa part paie. La porte du blob. */
export function ohneLohnTeil(sd) {
  if (sd == null) return sd;
  const out = { ...sd };
  for (const f of LOHN_FELDER) delete out[f];
  return out;
}

/** Fusion pour la LECTURE : la clé de paie fait foi ; le blob est le repli
 *  tant que la migration de données n'a pas couru (garde-fou ③). */
export function verschmelzen(sd, ls) {
  if (sd == null && ls == null) return null;
  const out = { ...(sd || {}) };
  for (const f of LOHN_FELDER) if (ls && ls[f] != null) out[f] = ls[f];
  return out;
}

/** Ce rôle peut-il RÉGLER les taux ? La même liste que l'écran (vue
 *  « loehne » = Stundenlöhne), donc jamais une copie qui vieillit. */
export function darfLohnsaetze(drole) {
  return (DISPO_ALLOW[drole] || []).includes("loehne");
}

// Ce que CETTE page a lu en dernier pour la clé de paie. Sert à re-fusionner
// quand c'est `app:stammdaten` qui bouge (temps réel) sans que les taux aient
// changé : sinon un écho du blob ferait « disparaître » les taux à l'écran.
let letzteLohnsaetze = null;
export const gemerkteLohnsaetze = () => letzteLohnsaetze;
export function lohnsaetzeMerken(ls) { letzteLohnsaetze = ls; return ls; }
/** Uniquement pour les bancs : repartir d'une page neuve. */
export function lohnsaetzeVergessen() { letzteLohnsaetze = null; }

/** Lecture de la clé de paie seule (et mémorisation). */
export async function lohnsaetzeLesen() {
  return lohnsaetzeMerken(await sGet(LOHNSAETZE_KEY, null));
}

/** LA LECTURE des Stammdaten complètes — blob + paie, fusionnés.
 *  Rend `null` comme avant quand il n'y a rien : les appelants s'appuient
 *  dessus (`normSd(null)`, `sdRoh || {mitarbeiter:[]}`). */
export async function stammdatenLesen() {
  const [sd, ls] = await Promise.all([sGet(STAMMDATEN_KEY, null), lohnsaetzeLesen()]);
  return verschmelzen(sd, ls);
}

/** L'ÉCRITURE des Stammdaten complètes — la paie d'abord (garde-fou ②),
 *  le blob ensuite et sans elle.
 *
 *  `schreiben` est le point d'écriture de l'appelant, et les deux qui
 *  existent ne disent PAS l'échec de la même façon : `sSet` JETTE,
 *  `spiegelSchreiben` attrape et rend `false` (n°119 — « rend le VERDICT
 *  de l'écriture »). Les deux formes sont donc lues ici ; ne lire que le
 *  jet laisserait le blob partir alors que les taux n'ont pas tenu, ce
 *  qui est exactement la disparition silencieuse qu'on veut empêcher. */
export async function stammdatenSchreiben(sd, { schreiben, drole }) {
  if (darfLohnsaetze(drole)) {
    const neu = lohnTeil(sd);
    const ok = await schreiben(LOHNSAETZE_KEY, neu);
    if (ok === false) throw new Error("Lohnsätze nicht gespeichert — Stammdaten unverändert gelassen.");
    lohnsaetzeMerken(neu);
  }
  return schreiben(STAMMDATEN_KEY, ohneLohnTeil(sd));
}
