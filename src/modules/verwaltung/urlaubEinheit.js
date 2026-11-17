// ============================================================
//  T44 · P1 P54 (d2) · 3/3 — L'UNITÉ D'UN COMPTE URLAUB.
//
//  LE PROBLÈME, EN UN EXEMPLE (fiche P54d2 § 10.2, M5). Une personne à
//  3 j/sem, droit 12, qui a posé une semaine civile entière :
//
//    aujourd'hui (lun–ven) : anspruch 12, genommen 5, reste 7 = 1,4 semaine
//    règle c allumée        : anspruch 12 jours-PERSONNE = 4 semaines
//    sans rien faire        : reste 7 / 3 = 2,33 semaines — il MANQUE 2 jours
//
//  Le piège : `anspruch` vaut **12 avant et 12 après** (Teilzeit standard 12 ;
//  règle c = 4 × 3 = 12). Le chiffre ne bouge pas, sa valeur double presque, et
//  PERSONNE NE VOIT RIEN À L'ÉCRAN. Et le sens de l'erreur est DÉFAVORABLE à la
//  personne : c'est du congé dû.
//
//  LA GARDE QUI REND TOUT LE RESTE SÛR (M5, gsb5 point 4) : chaque compte porte
//  SON unité. **Le décompte d'un compte suit son unité, pas la clé seule.**
//  Donc : clé allumée sans conversion = chaque compte reste lun–ven, et le cas
//  « ne rien faire » devient impossible PAR CONSTRUCTION.
//
//  L'OPTION RETENUE (M5, gsb5 point 1) : le RECOMPTE EXACT depuis `tageListe`,
//  pas un prorata. Le prorata est une moyenne qui ne vaut que sur des semaines
//  pleines, et il ment dans les deux sens :
//    · lu/ma/me posés (3 jours tous travaillés) : vrai coût 3 ; prorata
//      3 × 3/5 = 1,8 → on OFFRE 1,2 jour ;
//    · je/ve posés (aucun travaillé) : vrai coût 0 ; prorata 1,2 → on PREND
//      1,2 jour qui n'est pas dû.
//  Le recompte est exact dans tous les cas, et il est VÉRIFIABLE : les dates
//  sont là, gelées dans `gebuchteAntraege[].tageListe`.
//
//  CE QUI N'EST JAMAIS TOUCHÉ :
//   · `genommenJahre` des années CLOSES — on ne réécrit jamais une année passée ;
//   · `anspruch` SAISI à la main — c'est une décision humaine dans l'ancienne
//     unité ; elle se re-décide, elle ne se convertit pas en silence. Signalée ;
//   · un compte SANS `tageListe` (genommen saisi ou importé) — aucun recompte
//     deviné. Il garde son unité, et il SE VOIT dans la mesure.
//
//  L'ORDRE, et il ne se négocie pas : **mesurer en lecture seule → montrer au
//  propriétaire → écrire en une fois**. Ce module ne fait que les deux
//  premières ; il n'écrit rien et ne lit aucun magasin.
//
//  Fiche : docs/schalter/lohn-urlaub-regel-tage.md
// ============================================================
import { istArbeitstagRoh, urlaubRegelTageAn } from "../../lib/arbeitstage.js";

export const EINHEIT_LUN_VEN = "lun-ven";
export const EINHEIT_PERSON = "personne";

/** L'unité d'un compte. **Absent = « lun-ven »** : c'est l'état de tous les
 *  comptes aujourd'hui, et aucune donnée n'est à écrire pour cela. */
export const kontoEinheit = (konto) => ((konto && konto.einheit) === EINHEIT_PERSON ? EINHEIT_PERSON : EINHEIT_LUN_VEN);

const zahl = (v) => { const n = Number(v); return Number.isFinite(n) ? n : null; };
const leer = (v) => v == null || String(v).trim() === "";
const runden = (n) => Math.round(n * 100) / 100;
/** L'ANNÉE DU COMPTE, et elle règle DEUX défauts d'un seul filtre (M5 b46b) :
 *  une demande d'une année CLOSE ne se recompte pas, et les jours de janvier
 *  d'une demande à cheval sur le 31.12 non plus — ils attendent dans
 *  `genommenJahre` de l'année suivante, et on ne réécrit jamais une année
 *  passée. */
const imJahr = (iso, jahr) => (jahr == null ? true : Number(String(iso).slice(0, 4)) === jahr);

/** Un compte qui n'a RIEN À PERDRE : aucune demande au registre, rien de pris,
 *  aucun report. Il n'est pas « dans l'ancienne unité » — il n'est dans aucune.
 *
 *  POURQUOI CETTE EXCEPTION, ET JE LA DÉCLARE. La garde de M5 protège les
 *  SOLDES EXISTANTS : clé allumée sans conversion, un compte qui porte un solde
 *  reste lun–ven, et le cas « ne rien faire » (défavorable à la personne) est
 *  impossible. Un compte vide ne porte aucun solde : rien à convertir, rien à
 *  perdre. Sans cette exception, une personne nouvellement embauchée qui
 *  travaille le samedi ne pourrait pas poser son samedi tant que quelqu'un
 *  n'aurait pas « converti » un compte qui ne contient rien.
 *  La garde reste donc entière là où elle protège quelque chose. */
export function kontoLeer(konto) {
  const k = konto || {};
  if (Object.keys(k.gebuchteAntraege || {}).length) return false;
  if (!leer(k.genommen) && (zahl(k.genommen) || 0) !== 0) return false;
  if (!leer(k.uebertrag) && (zahl(k.uebertrag) || 0) !== 0) return false;
  return !Object.keys(k.genommenJahre || {}).length;
}

/** Ce compte-ci décompte-t-il en jours de la personne ?
 *  Il faut les clés ET la conversion — ou un compte qui n'a rien à perdre. */
export const kontoFolgtPerson = (konto) => urlaubRegelTageAn() && (kontoEinheit(konto) === EINHEIT_PERSON || kontoLeer(konto));

/** Le recompte d'une entrée du registre : combien de ses jours gelés sont des
 *  jours de travail de la personne, À LEUR date. `null` = pas de `tageListe`,
 *  donc rien à recompter — et surtout rien à deviner. */
export function eintragNeuZaehlen(eintrag, ma, jahr = null) {
  if (!eintrag || !Array.isArray(eintrag.tageListe)) return null;
  const halbW = eintrag.halb ? 0.5 : 1;
  //  SANS la clé : la mesure doit dire la vérité pendant qu'elle est éteinte.
  return eintrag.tageListe.filter((iso) => imJahr(iso, jahr) && istArbeitstagRoh(ma, iso)).length * halbW;
}

/** Ce que cette entrée a COÛTÉ au compte de cette année-là, telle qu'elle a été
 *  réservée. C'est la part de `genommen` qui lui revient : les jours gelés de
 *  l'année du compte, au poids de la demande. (`urlaubVerbuchen` ne compte pas
 *  autrement : `jeJahr[jahrKonto] * halbW`.) */
export function eintragAltZaehlen(eintrag, jahr = null) {
  if (!eintrag || !Array.isArray(eintrag.tageListe)) return null;
  const halbW = eintrag.halb ? 0.5 : 1;
  return eintrag.tageListe.filter((iso) => imJahr(iso, jahr)).length * halbW;
}

export const GRUND_OK = "recompte";
export const GRUND_SCHON = "deja en jours-personne";
export const GRUND_KEINE_LISTE = "aucune demande datee — reste dans l ancienne unite";
export const GRUND_ANSPRUCH_SAISI = "anspruch saisi a la main — ancienne unite, a re-decider";
export const GRUND_UNSTIMMIG = "solde plus petit que ses propres demandes datees — a re-decider";

/** CE QUE LA CONVERSION FERAIT d'un compte — sans rien écrire.
 *  Rend toujours une ligne lisible : l'ancien, le nouveau, l'écart, la raison. */
export function kontoMessen(konto, ma, jetzt = null) {
  const k = konto || {};
  const alt = zahl(k.genommen) || 0;
  const jahr = +k.jahr || new Date().getFullYear();   // comme `urlaubVerbuchen` : sans année posée, le compte est celui de l'année en cours
  const schon = kontoEinheit(k) === EINHEIT_PERSON;
  const eintraege = Object.entries(k.gebuchteAntraege || {});
  const mitListe = eintraege.filter(([, e]) => e && Array.isArray(e.tageListe));
  const anspruchSaisi = !leer(k.anspruch);

  //  Aucune demande datée : on ne devine pas. Le compte reste dans son unité.
  if (!schon && !mitListe.length) return { alt, neu: alt, abweichung: 0, grund: GRUND_KEINE_LISTE, umstellbar: false, anspruchSaisi };
  if (schon) return { alt, neu: alt, abweichung: 0, grund: GRUND_SCHON, umstellbar: false, anspruchSaisi };

  //  LE COMPTE MIXTE (M5 b46b, formule de paiea39-r). On ne REMPLACE pas
  //  `genommen` par le recompte : on en retire ce que les demandes DATÉES de
  //  cette année-là ont coûté, et on y remet ce qu'elles coûtent en jours de la
  //  personne. Ce qui a été saisi à la main, ou posé sans demande datée, reste
  //  donc TEL QUEL — sinon la conversion l'effacerait en silence.
  const datiert = runden(mitListe.reduce((s, [, e]) => s + (eintragAltZaehlen(e, jahr) || 0), 0));
  const neuDatiert = runden(mitListe.reduce((s, [, e]) => s + (eintragNeuZaehlen(e, ma, jahr) || 0), 0));

  //  Donnée incohérente : le solde est plus petit que ce que ses propres
  //  demandes datées ont coûté. On ne devine rien — le compte reste lun–ven,
  //  et il se voit.
  if (datiert - alt > 1e-9) return { alt, neu: alt, abweichung: 0, grund: GRUND_UNSTIMMIG, umstellbar: false, anspruchSaisi, datiert };

  const neu = runden(alt - datiert + neuDatiert);
  return { alt, neu, abweichung: runden(neu - alt), grund: GRUND_OK, umstellbar: true,
    anspruchSaisi, datiert, ...(jetzt ? { jetzt } : {}) };
}

/** LA MESURE, en lecture seule, pour la capture au propriétaire.
 *  Elle ne touche à rien : elle rend des lignes. */
export function umstellungMessen({ mitarbeiter = [], urlaubKonto = {} } = {}) {
  const zeilen = [];
  for (const m of mitarbeiter || []) {
    if (!m || !m.id) continue;
    const k = (urlaubKonto || {})[m.id];
    if (!k) continue;
    zeilen.push({ maId: m.id, jahr: k.jahr ?? null, einheit: kontoEinheit(k), ...kontoMessen(k, m) });
  }
  return { zeilen,
    umstellbar: zeilen.filter((z) => z.umstellbar).length,
    ohneListe: zeilen.filter((z) => z.grund === GRUND_KEINE_LISTE).length,
    unstimmig: zeilen.filter((z) => z.grund === GRUND_UNSTIMMIG).length,
    anspruchSaisi: zeilen.filter((z) => z.anspruchSaisi).length,
    abweichung: Math.round(zeilen.reduce((s, z) => s + z.abweichung, 0) * 100) / 100 };
}

/** LA CONVERSION D'UN COMPTE, pure. Rend le nouveau compte, ou `null` quand il
 *  n'y a rien à faire — un compte déjà en jours-personne, ou sans demande datée.
 *
 *  IDEMPOTENTE : la rejouer ne change rien, et le second passage NE RÉÉCRIT PAS
 *  `convertiAm`. C'est ce qui permet de la relancer sans peur après une
 *  interruption.
 *
 *  `genommenJahre` n'est pas touché : jamais une année close.
 *  `anspruch` saisi n'est pas touché non plus : il est seulement SIGNALÉ. */
export function kontoUmstellen(konto, ma, jetzt = new Date().toISOString(), regel = null) {
  const mess = kontoMessen(konto, ma);
  if (!mess.umstellbar) return null;
  const k = konto || {};
  return { ...k, genommen: mess.neu, einheit: EINHEIT_PERSON, convertiAm: jetzt,
    ...(regel ? { convertiRegel: String(regel) } : {}) };
}

export const GRUND_LEER = "compte vide";

/** LE TROU QUE M5 A LU DANS LE CODE (5bcw), et il avait raison.
 *
 *  L'exception du compte vide fait réserver dans l'unité de la PERSONNE — mais
 *  rien n'écrivait le marqueur. Après cette première demande, le compte n'est
 *  plus vide : `kontoLeer` devient faux, `kontoFolgtPerson` aussi, et le compte
 *  se relit en lun–ven alors que sa première demande a été comptée en jours de
 *  la personne. **Deux unités sur le même compte** — exactement ce que la garde
 *  interdit.
 *
 *  Donc : la réservation qui profite de l'exception fige SON unité DANS LA MÊME
 *  ÉCRITURE. Rendu en spread, pour se poser sur une ligne existante.
 *
 *  LES TROIS GARDES, et chacune a sa raison :
 *   · `ma` manquant → `{}` : sans fiche, la porte a compté lun–ven (c'est le cas
 *     de `bueroUrlaubHalbtag`), et marquer « personne » mentirait sur ce qui
 *     vient d'être écrit ;
 *   · rien de décompté → `{}` : une demande à zéro jour ne décide de rien ;
 *   · déjà « personne » → `{}` : on ne réécrit pas `convertiAm` (idempotence). */
export function einheitBeiErsterBuchung(konto, ma, etwasGebucht = true, jetzt = null) {
  if (!etwasGebucht || !ma) return {};
  if (!kontoFolgtPerson(konto)) return {};
  if (kontoEinheit(konto) === EINHEIT_PERSON) return {};
  return { einheit: EINHEIT_PERSON, convertiAm: jetzt || new Date().toISOString(), convertiRegel: GRUND_LEER };
}
