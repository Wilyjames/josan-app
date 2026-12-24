// ============================================================
//  AUDIT-1111 · AD-4 (M2, décision du propriétaire 11.11) — LE CONGÉ AU
//  PRORATA DE L'EINTRITT ET DE L'AUSTRITT (§5 BUrlG).
//
//  Constat (docs/AUDIT-1111/verwaltung.md §3) : le prorata était absent
//  partout. Un homme entré le 15.03 recevait tout le droit de l'année ; un
//  homme sorti le 30.06 aussi. `ficheLuecken.js` le nommait (« Eintritt
//  (Urlaub au prorata, Lohn) ») sans que rien ne le calcule.
//
//  Décision : calcul AUTOMATIQUE, 1/12 du droit annuel par mois COMPLET de
//  contrat dans l'année, derrière un interrupteur client AUS par défaut :
//  `app_config.read_from["verwaltung:ad4_urlaub_anteilig"] = "ein"`.
//  AUS (absent, toute autre valeur, carte illisible) : rien ne change, au
//  jour près — la fonction rend `urlaubsAnspruchStandard(ma)` tel quel.
//
//  23.12.2026 : la règle ci-dessous est bornée par le minimum légal, voir `anspruchAnteilig`.
//  EIN, pour l'année affichée (celle de `now`) :
//   · année d'Eintritt : droit × (mois complets de l'Eintritt au 31.12) / 12 ;
//   · année d'Austritt : droit × (mois complets du 01.01 à l'Austritt) / 12 ;
//   · les deux la même année : les mois complets entre les deux ;
//   · toute autre année : le droit entier, inchangé.
//  Un mois est COMPLET quand son 1er ET son dernier jour sont sous contrat
//  (Eintritt 15.03 → avril à décembre = 9 ; Eintritt 01.03 → mars compte ;
//  Austritt 30.06 → janvier à juin = 6 ; Austritt 15.06 → 5).
//
//  ARRONDI — §5 Abs. 2 BUrlG : « Bruchteile von Urlaubstagen, die mindestens
//  einen halben Tag ergeben, sind auf volle Urlaubstage aufzurunden. »
//  Une fraction d'AU MOINS un demi-jour s'arrondit au jour entier SUPÉRIEUR
//  (12,5 → 13 ; 18,75 → 19). En dessous d'un demi-jour, la fraction RESTE
//  telle quelle (4,33 reste 4,33) : la loi n'arrondit pas vers le bas. Elle
//  est seulement notée à deux décimales, pour l'écran.
//
//  CE QUE LE PRORATA NE FAIT PAS :
//   · il ne retire aucun jour déjà pris : `genommen` n'est pas lu ici. Seuls
//     le droit affiché et, par lui, le solde changent ;
//   · il ne touche que le droit DÉRIVÉ (Stammdaten « Urlaub/J. », sinon le
//     contrat). Un Anspruch saisi à la main dans l'Urlaubskonto garde le
//     dernier mot (n°64, W1-e) : il peut déjà être un prorata fait à la main,
//     on ne le réduit pas une seconde fois ;
//   · il n'écrit rien : lecture pure, rien au magasin.
//
//  Fiche : docs/schalter/verwaltung-ad4-urlaub-anteilig.md.
//  Fichier NEUF : logic.js, repository.js et VerwaltungBereich.jsx sont cités
//  par numéro de ligne ; les appels changent sur leur ligne, sans en ajouter.
// ============================================================
import { readFromKarte } from "../../lib/schalterKarte.js";   // 23.12 : la même carte, sans le client Supabase (l'edge lit aussi cette règle)
import { urlaubsAnspruchStandard } from "../../lib/vertrag.js";
import { arbeitstageAnzahl } from "../../lib/arbeitstage.js";
import { URLAUB_MINIMUM_WOCHEN } from "../../lib/urlaubRegel.js";
import { heuteIso } from "../../lib/dates.js";

export const AD4_SCHALTER = "verwaltung:ad4_urlaub_anteilig";

const ISO = /^(\d{4})-(\d{2})-(\d{2})/;

/** L'interrupteur. Une carte illisible = AUS. */
export function ad4UrlaubAnteiligAn() {
  try { return readFromKarte()[AD4_SCHALTER] === "ein"; } catch { return false; }
}

/** "AAAA-MM-JJ…" → { j, m, t } ou null (date illisible). */
function tagLesen(v) {
  const r = ISO.exec(String(v || "").trim());
  if (!r) return null;
  const j = +r[1], m = +r[2], t = +r[3];
  if (m < 1 || m > 12 || t < 1 || t > 31) return null;
  return { j, m, t };
}

const letzterTag = (j, m) => new Date(Date.UTC(j, m, 0)).getUTCDate();

/** Le nombre de mois COMPLETS de contrat dans l'année `jahr`, ou `null` quand
 *  ni l'Eintritt ni l'Austritt ne tombent dans cette année (pas de prorata). */
export function volleMonate(eintritt, austritt, jahr) {
  const ein = tagLesen(eintritt), aus = tagLesen(austritt);
  const einHier = !!ein && ein.j === jahr, ausHier = !!aus && aus.j === jahr;
  if (!einHier && !ausHier) return null;
  let n = 0;
  for (let m = 1; m <= 12; m++) {
    // le 1er du mois est-il sous contrat ?
    const ersterDrin = !einHier || ein.m < m || (ein.m === m && ein.t === 1);
    // le dernier jour du mois est-il sous contrat ?
    const letzterDrin = !ausHier || aus.m > m || (aus.m === m && aus.t >= letzterTag(jahr, m));
    if (ersterDrin && letzterDrin) n++;
  }
  return n;
}

/** §5 Abs. 2 BUrlG : une fraction d'au moins un demi-jour → jour entier
 *  supérieur ; en dessous, la fraction reste (notée à deux décimales). */
export function anteilRunden(x) {
  const genau = Math.round(x * 1e9) / 1e9;         // bruit des flottants
  const ganz = Math.floor(genau);
  const rest = genau - ganz;
  if (rest >= 0.5) return ganz + 1;
  return Math.round(genau * 100) / 100;
}

// ---- 23.12.2026 (A3-PERSONAL, décision du 23.12) : JAMAIS SOUS LE MINIMUM LÉGAL. -------------------------------------------
//  Le minimum légal (§ 3 BUrlG : quatre semaines, 20 jours à 5 jours par semaine) ne se réduit en douzièmes que dans les trois
//  cas du § 5 Abs. 1 BUrlG :
//   a) Eintritt après le 30.06 : les six mois d'attente (§ 4) ne sont pas remplis dans l'année ;
//   b) Austritt avant six mois de contrat, ou juste à leur fin (le droit entier naît APRÈS les six mois, § 4 ; relu par A6) ;
//   c) Austritt dans la première moitié de l'année, l'attente remplie.
//  Dans les autres années d'Eintritt ou d'Austritt, seule la part du contrat AU-DESSUS du minimum se réduit :
//  24 jours, Eintritt 15.03 → 20 + 4 × 9/12 = 23 (hier : 18). Dans les trois cas : le droit entier au prorata, comme avant, sans
//  descendre sous les douzièmes du minimum comptés en mois de CONTRAT (15.03 → 14.08 = cinq mois, avril–juillet = quatre).
const tagNr = (d) => Date.UTC(d.j, d.m - 1, d.t) / 864e5;
/** Le dernier jour du k-ième mois de contrat commencé le `d` (15.03 → 14.04 ; 31.01 → fin février). */
const monatsEnde = (d, k) => { const m0 = d.m - 1 + k, j = d.j + Math.floor(m0 / 12), m = (m0 % 12) + 1; const lt = letzterTag(j, m); return Date.UTC(j, m - 1, Math.min(d.t, lt + 1)) / 864e5 - 1; };
const vertragsMonate = (von, bisNr) => { let k = 0; while (k < 1200 && monatsEnde(von, k + 1) <= bisNr) k++; return k; };

/** Cas du § 5 Abs. 1 BUrlG pour cette année : `null` (minimum entier dû), ou le nombre de mois de contrat à compter. */
export function teilurlaubMonate(eintritt, austritt, jahr) {
  const ein = tagLesen(eintritt), aus = tagLesen(austritt);
  const ende = aus && aus.j === jahr ? aus : { j: jahr, m: 12, t: 31 };
  const seitJan = vertragsMonate({ j: jahr, m: 1, t: 1 }, tagNr(ende));
  const kurz = !!ein && !!aus && aus.j === jahr && tagNr(aus) <= monatsEnde(ein, 6);   // b : auch genau sechs Monate, der volle Anspruch entsteht erst NACH der Wartezeit (§ 4)
  if (ein && ein.j === jahr) return kurz || ein.m > 6 ? vertragsMonate(ein, tagNr(ende)) : null;          // a, b
  if (!aus || aus.j !== jahr) return null;
  if (kurz) return vertragsMonate(ein, tagNr(aus)) - vertragsMonate(ein, tagNr({ j: jahr - 1, m: 12, t: 31 }));   // b, commencé l'an passé
  return aus.m <= 6 ? seitJan : null;                                                                       // c
}

/** Quatre semaines de la personne, dans ses jours de décompte ; jamais plus que son droit. */
function minimumTage(standard, ma, jahr) {
  const heute = heuteIso(), ende = `${jahr}-12-31`;
  return Math.min(+standard, URLAUB_MINIMUM_WOCHEN * arbeitstageAnzahl(ma, ende < heute ? ende : heute));
}

/** Le droit annuel au prorata pour `jahr`. Rend `standard` inchangé quand il est `null`, quand l'année n'est ni celle de
 *  l'Eintritt ni celle de l'Austritt, ou quand le contrat couvre les 12 mois. */
export function anspruchAnteilig(standard, ma, jahr) {
  if (standard == null) return standard;
  const ein = ma && ma.eintritt, e = tagLesen(ein), a = tagLesen(ma && ma.austritt);
  const aus = e && a && tagNr(a) < tagNr(e) ? null : ma && ma.austritt;   // Rückkehr : das alte Austrittsdatum vor dem neuen Eintritt zählt nicht
  const weg = aus ? tagLesen(aus) : null; if (weg && weg.j < jahr) return 0;   // 24.12.2026 : ein Jahr NACH dem Austritt gibt keinen neuen Anspruch (der Jahreswechsel gab sonst 24 Tage dazu)
  const n = volleMonate(ein, aus, jahr);
  if (n == null || n >= 12) return standard;
  const min = minimumTage(standard, ma, jahr), teil = teilurlaubMonate(ein, aus, jahr);
  if (teil == null) return anteilRunden(min + ((+standard - min) * n) / 12);
  return anteilRunden(Math.max((+standard * n) / 12, (min * teil) / 12));
}

/** Das gesetzliche Minimum `voll` in diesem Jahr : im Jahr eines Teilurlaubs (§ 5 Abs. 1) nur der Anteil, sonst ganz. */
export function minimumImJahr(voll, ma, jahr) {
  const e = tagLesen(ma && ma.eintritt), a = tagLesen(ma && ma.austritt);
  if (a && +jahr > a.j && !(e && tagNr(a) < tagNr(e))) return 0;   // nach dem Austritt gibt es kein Minimum mehr
  const teil = +jahr > 0 ? teilurlaubMonate(ma && ma.eintritt, e && a && tagNr(a) < tagNr(e) ? null : ma && ma.austritt, +jahr) : null;
  return teil == null ? voll : anteilRunden((voll * teil) / 12);
}

const jahrVon = (now) => {
  const d = now instanceof Date ? now : new Date(now == null ? Date.now() : now);
  return isNaN(d) ? new Date().getFullYear() : d.getFullYear();
};

/** CE QUE LES ÉCRANS APPELLENT à la place de `urlaubsAnspruchStandard(ma)`.
 *  AUS : exactement `urlaubsAnspruchStandard(ma)`. EIN : son prorata pour
 *  l'année de `now`. */
export function urlaubsAnspruchStandardAnteilig(ma, now = new Date()) {
  const std = urlaubsAnspruchStandard(ma);
  if (!ad4UrlaubAnteiligAn()) return std;
  return anspruchAnteilig(std, ma, jahrVon(now));
}

/** 21.12 (oubli, prod 46d67593ac) : le prorata posé sur le droit que la prod
 *  calcule déjà (`urlaubAnspruchStandardFest`, année du COMPTE). AUS : `std`
 *  tel quel, même objet, aucune lecture en plus. Un droit non chiffré
 *  (`null`, « nicht erfasst ») passe tel quel. `jahr` absent = année courante. */
export function ad4Anteil(std, ma, jahr = null) {
  if (!ad4UrlaubAnteiligAn()) return std;
  if (std == null || typeof std === "string" && std.trim() === "" || !Number.isFinite(+std)) return std;
  return anspruchAnteilig(std, ma, Number.isFinite(+jahr) && jahr != null && +jahr > 0 ? +jahr : new Date().getFullYear());
}
