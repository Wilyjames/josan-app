// ============================================================
//  30.09.2026 · PHASE E, MISSION E2 (update 10 du concept, Wortlaut 219)
//  LES KONDITIONEN ONT UNE DATE D'EFFET, ET UN MOIS CLOS NE SE RÉÉCRIT PAS.
//
//  CE QUE LE CONCEPT DEMANDE, mot pour mot : « Taux historisés par date
//  d'effet ; une modification aujourd'hui ne réécrit pas un mois clos, qui
//  refuse le recalcul. » Et Wilfrid (update 10) : « Les taux sont historisés
//  par dates d'effet ; une modification aujourd'hui ne réécrit pas un mois
//  clos. »
//
//  CE QUI MANQUAIT, MESURÉ AVANT D'ÉCRIRE (30.09, lecture de la source) :
//
//   ① LES RÈGLES DE ZUSCHLAG ONT UNE DATE D'EFFET DEPUIS LE 05.09
//     (`lib/lohn.js#gueltigAbVon`, `regelGiltAm`, `zuschlagAusserKraftAm`) ;
//     LE RÉGIME VMA AUSSI (`vmaRegelAm`, BEFUND LNS-005). LE TAUX HORAIRE,
//     NON. `sd.loehne[maId]` porte trois nombres nus — `std` (le Grundlohn),
//     un taux EXPLICITE par fonction, et `zusaetze[code]` (le barème
//     individuel) — sans un seul champ de date. `rateFor` les lit tels quels.
//
//   ② CONSÉQUENCE MESURABLE, et c'est de l'argent : l'écran Konditionen
//     (`LohnBereich.jsx#KonditionenTab`, l. 1594 `setLohnSatz`) écrit
//     `sd.loehne[id][key]` par `setStammdaten`, SANS PORTE. Un Grundlohn
//     porté de 15,00 à 16,50 € le 3 octobre change AUSSI septembre : tout
//     lecteur qui rejoue `berechneLohnMonat` sur un mois déjà payé — le
//     second tirage DATEV (`csvDatev`), le Stundenzettel réimprimé
//     (`nachweisMonat`), la photographie du Monatsabschluss — recalcule au
//     taux du jour. Le mois clos refuse la RÉOUVERTURE (`monatZu`), il ne
//     refusait pas le RECALCUL.
//
//   ③ ET AUCUNE TRACE. `KonditionenTab#journal` écrit bien une ligne de
//     Verlauf depuis le n°134/n°226, mais depuis l'ÉCRAN : un import, un
//     script, une autre surface qui touche `sd.loehne` n'en laisse aucune.
//     Le taux qui paie un homme n'a pas de porte à lui.
//
//  CE QUE CE FICHIER POSE, ET RIEN DE PLUS. Une COUCHE DATÉE à côté du
//  barème, jamais à sa place :
//
//   · une Kondition est UNE version datée d'UN nombre du barème
//     (`{ id, mitarbeiterId, art, schluessel, wert, gueltigAb, … }`) ;
//   · `loehneAm(sd, konditionen, datum)` rend le `loehne` EN VIGUEUR à cette
//     date. Sans version applicable, il rend `sd.loehne` LUI-MÊME, la même
//     référence : la preuve, au banc, qu'aucun centime ne bouge tant que
//     personne n'a posé une version. Même doctrine que
//     `zuschlagAusserKraftAm` le 05.09 (« à cet instant, cette fonction ne
//     retire pas une seule règle, donc pas un seul centime ») ;
//   · le CALCUL reste où il est. `rateFor`, `zusatzFuer`, `satzHerkunft`
//     demeurent l'unique autorité du taux : on ne leur donne que le barème
//     du bon JOUR. Deux arithmétiques pour un euro, c'est le n°230 rejoué.
//
//  AUCUNE VALEUR INVENTÉE. `null` n'est pas `[]` : une liste de Konditionen
//  ABSENTE (`null`) se lit « unbekannt », une liste VIDE (`[]`) se lit
//  « leer », et les deux mènent au barème d'aujourd'hui — mais elles ne se
//  racontent pas pareil, et l'écran ne dira pas « aucune version » là où il
//  n'a rien lu. Un taux qu'aucune fiche ne porte rend `art: "kein_satz"`
//  (le mot de `satzHerkunft`), jamais un zéro muet.
//
//  Invariants : MONEY (l'euro versé = l'euro déclaré), TIME (une date est
//  jugée à sa date), SINGLE_SOURCE (un fait, un arrondi, une fonction).
//  Garde : src/modules/lohn/__tests__/e2-konditionen-mit-gueltig-ab.test.js
// ============================================================
import { clean } from "../../lib/format.js";
import { isoDay } from "../../lib/dates.js";
import { gueltigAbVon, regelStichtag, satzHerkunft } from "../../lib/lohn.js";
import { normFunktion, funktionsCode } from "../../lib/funktionen.js";

/** LES TROIS NOMBRES DU BARÈME, ET IL N'Y EN A PAS D'AUTRES. Ce sont
 *  exactement les trois que `rateFor` consulte, dans son ordre :
 *   · `fest`      — un taux EXPLICITE pour ce MA et cette fonction
 *                   (`sd.loehne[maId][normFunktion(fn)]`), il DIT le total ;
 *   · `grundlohn` — le Grundlohn individuel (`sd.loehne[maId].std`) ;
 *   · `zusatz`    — le Funktionszusatz INDIVIDUEL par code
 *                   (`sd.loehne[maId].zusaetze[code]`, le barème de Lili).
 *  Le Zusatz GLOBAL d'un code (`sd.funktionsZusaetze`) n'est pas ici : il
 *  n'appartient à personne, et une version datée par personne le dirait mal. */
export const KONDITION_ARTEN = Object.freeze(["grundlohn", "fest", "zusatz"]);

/** Le libellé allemand de chaque art, pour l'écran, la cloche et le Verlauf.
 *  Ce sont les mots que l'onglet Konditionen emploie déjà. */
export const KONDITION_ART_LABEL = Object.freeze({
  grundlohn: "Grundlohn",
  fest: "Fester Stundensatz",
  zusatz: "Funktions-Zusatz",
});

/** Les arts qui exigent une fonction. `grundlohn` n'en veut aucune : il est
 *  le taux de l'homme, pas celui d'un code. */
const BRAUCHT_FUNKTION = Object.freeze({ grundlohn: false, fest: true, zusatz: true });

/** LA CLÉ D'UNE SÉRIE. Deux Konditionen de même clé sont deux VERSIONS du
 *  même nombre, jamais deux nombres qui s'ajoutent — exactement la leçon de
 *  la décision 3 sur les Zuschläge (« le nom est l'identité »). La fonction
 *  entre dans la clé par son ÉCRITURE OFFICIELLE : « 100 », « 100 SI » et
 *  « SI » désignent le même code, et le barème est clé ainsi depuis le n°35. */
export function konditionSchluessel(k) {
  const art = clean(k && k.art);
  if (!KONDITION_ARTEN.includes(art)) return "";
  const ma = clean(k && k.mitarbeiterId);
  if (!ma) return "";
  if (!BRAUCHT_FUNKTION[art]) return `${ma}|${art}|`;
  const roh = clean(k && k.schluessel);
  const s = art === "zusatz" ? funktionsCode(roh) : normFunktion(roh);
  return s ? `${ma}|${art}|${s}` : "";
}

/** POURQUOI CETTE KONDITION EST REFUSÉE, en une phrase, ou `""`.
 *  Une seule autorité pour le `title` du bouton, le message sous le champ et
 *  le `throw` de la porte : un refus dit toujours pourquoi, et il le dit avec
 *  les mêmes mots des deux côtés (règle de la maison, 09.08).
 *  Les phrases sont allemandes et passent par `tt()` chez l'appelant. */
export function konditionFehler(k) {
  const x = k || {};
  const art = clean(x.art);
  if (!clean(x.mitarbeiterId)) return "Mitarbeiter ist Pflicht";
  if (!art) return "Art der Kondition ist Pflicht";
  if (!KONDITION_ARTEN.includes(art)) return "Diese Art von Kondition gibt es nicht";
  if (BRAUCHT_FUNKTION[art]) {
    const roh = clean(x.schluessel);
    if (!roh) return "Funktion ist Pflicht";
    const s = art === "zusatz" ? funktionsCode(roh) : normFunktion(roh);
    if (!s) return "Diese Funktion hat keinen Code — ohne Code bezahlt sie niemanden";
  }
  const roh = x.wert;
  if (roh == null || clean(roh) === "") return "Betrag ist Pflicht";
  const w = Number(roh);
  if (!Number.isFinite(w)) return "Betrag ist keine Zahl";
  if (w < 0) return "Ein Stundensatz ist nie negativ";
  // Wortlaut 219, la date d'effet est le SUJET de cette porte : sans elle, la
  // version ne sait pas de quel côté d'une frontière d'argent elle tombe, et
  // la maison a déjà tranché qu'on ne devine jamais (lib/lohn.js, 05.09).
  if (!clean(x.gueltigAb)) return "Gültig ab ist Pflicht";
  // La FORME (gueltigAbVon) et le JOUR (istEchterTag) : « 2026-13-45 » a la
  // forme et n'est pas un jour. Voir le bloc de `istEchterTag`.
  if (!gueltigAbVon(x) || !istEchterTag(x.gueltigAb)) return "Gültig ab muss ein Tag sein (JJJJ-MM-TT)";
  return "";
}

/** La forme normalisée d'une Kondition, ou `null` quand elle est refusée.
 *  `null`, pas un objet à moitié rempli : une version qu'on ne sait pas lire
 *  ne doit jamais entrer dans un barème. */
export function normKondition(k) {
  if (konditionFehler(k)) return null;
  const x = k || {};
  const art = clean(x.art);
  const roh = clean(x.schluessel);
  const s = BRAUCHT_FUNKTION[art] ? (art === "zusatz" ? funktionsCode(roh) : normFunktion(roh)) : "";
  return {
    id: clean(x.id) || `${konditionSchluessel(x)}|${gueltigAbVon(x)}`,
    mitarbeiterId: clean(x.mitarbeiterId),
    art,
    schluessel: s,
    wert: Number(x.wert),
    gueltigAb: gueltigAbVon(x),
    notiz: clean(x.notiz) || "",
    gesetztVon: clean(x.gesetztVon) || "",
    gesetztAm: clean(x.gesetztAm) || "",
    zurueckgenommen: x.zurueckgenommen
      ? { am: clean(x.zurueckgenommen.am) || "", von: clean(x.zurueckgenommen.von) || "",
          grund: clean(x.zurueckgenommen.grund) || "" }
      : null,
  };
}

/** LE BEFUND D'UNE LISTE, et c'est ici que `null ≠ []` se dit.
 *  `stand` ∈ "unbekannt" (rien n'a été lu) | "leer" (lu, aucune version) |
 *  "gemessen". Un écran qui n'a pas encore reçu la liste ne doit pas écrire
 *  « aucune version datée » : il n'en sait rien. */
export function konditionenBefund(liste) {
  if (liste == null || !Array.isArray(liste)) {
    return { stand: "unbekannt", liste: null, n: 0, verworfen: 0 };
  }
  const gut = [];
  let verworfen = 0;
  for (const roh of liste) {
    const n = normKondition(roh);
    if (n) gut.push(n); else verworfen += 1;
  }
  return { stand: gut.length ? "gemessen" : "leer", liste: gut, n: gut.length, verworfen };
}

/** Les versions VIVANTES d'une liste : normalisées, les reprises écartées.
 *  Une version reprise (`zurueckgenommen`) reste dans le magasin — un journal
 *  ne s'efface pas — mais elle ne paie plus personne.
 *
 *  Une liste ABSENTE rend un tableau vide, et c'est la seule fonction du
 *  fichier qui confond les deux : elle sert aux LECTEURS qui veulent
 *  parcourir. Celui qui doit DIRE l'état demande `konditionenBefund`, dont
 *  le `stand` sépare « unbekannt » de « leer » (aucun `x || {}` ici : la
 *  distinction n'est pas perdue, elle a sa porte). */
export function konditionenNorm(liste) {
  const b = konditionenBefund(liste);
  if (b.liste == null) return [];
  return b.liste.filter((k) => !k.zurueckgenommen);
}

/** Le JOUR auquel une lecture juge ses versions. Un mois (`YYYY-MM`) est jugé
 *  à son PREMIER jour : c'est déjà l'instant que la paie retient
 *  (`lib/lohn.js#regelStichtag`, on ne réécrit pas cette règle ici). */
export function konditionTag(datum) {
  const d = regelStichtag(datum == null ? new Date() : datum);
  return d ? isoDay(d) : "";
}

/** LA VERSION EN VIGUEUR d'une série à une date, ou `null`.
 *  La plus récente dont le `gueltigAb` est atteint. Un jour illisible ne met
 *  rien en vigueur : on ne devine pas de quel côté d'une frontière d'argent
 *  tombe une Schicht sans date (lib/lohn.js, 05.09). */
export function konditionAm(liste, schluessel, datum) {
  const tag = konditionTag(datum);
  if (!tag || !clean(schluessel)) return null;
  let beste = null;
  for (const k of konditionenNorm(liste)) {
    if (konditionSchluessel(k) !== schluessel) continue;
    if (k.gueltigAb > tag) continue;
    if (!beste || k.gueltigAb > beste.gueltigAb) beste = k;
  }
  return beste;
}

/** L'HISTOIRE D'UNE SÉRIE, du plus ancien au plus récent, chaque version
 *  sachant dire jusqu'à quand elle a valu.
 *  `bis` est le jour de la veille de la suivante, ou `null` (« encore »).
 *  `stand` ∈ "abgeloest" | "inKraft" | "kuenftig". */
export function konditionHistorie(liste, schluessel, datum) {
  const tag = konditionTag(datum);
  const reihe = konditionenNorm(liste)
    .filter((k) => konditionSchluessel(k) === schluessel)
    .sort((a, b) => (a.gueltigAb < b.gueltigAb ? -1 : a.gueltigAb > b.gueltigAb ? 1 : 0));
  const jetzt = konditionAm(liste, schluessel, datum);
  return reihe.map((k, i) => {
    const naechste = reihe[i + 1] || null;
    return {
      ...k,
      bis: naechste ? tagDavor(naechste.gueltigAb) : null,
      stand: jetzt && jetzt.id === k.id ? "inKraft" : (tag && k.gueltigAb > tag ? "kuenftig" : "abgeloest"),
    };
  });
}

/** CE JOUR EXISTE-T-IL VRAIMENT ?
 *
 *  Mesuré au banc le 30.09 : `gueltigAbVon` (lib/lohn.js, 05.09) ne juge que
 *  la FORME — `^\d{4}-\d{2}-\d{2}$`. « 2026-13-45 » la passe, et ce n'est pas
 *  un jour. Pour une règle de Zuschlag c'était sans conséquence visible ;
 *  pour un TAUX, cela ouvre deux trous : la serrure du mois compare
 *  « 2026-13 » à un Monatsabschluss qui n'existera jamais, donc elle ne
 *  refuse rien, et la version se range dans l'ordre lexical à une place que
 *  personne ne peut atteindre.
 *
 *  On ne touche PAS à `gueltigAbVon` — c'est un garde existant, partagé avec
 *  les Zuschläge et le VMA, et l'affaiblir ou le durcir sous d'autres portes
 *  n'appartient pas à cette mission. On ajoute la question ici, à la porte
 *  qui en a besoin : le jour reconstruit doit se relire identique. */
export function istEchterTag(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(clean(iso));
  if (!m) return false;
  const d = new Date(+m[1], +m[2] - 1, +m[3]);
  return isoDay(d) === m[0];
}

/** La veille d'un jour ISO, en heure LOCALE. Une frontière d'argent ne se
 *  franchit pas à cause d'un fuseau (même précaution que `regelStichtag`). */
export function tagDavor(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(clean(iso));
  if (!m) return null;
  const d = new Date(+m[1], +m[2] - 1, +m[3]);
  d.setDate(d.getDate() - 1);
  return isoDay(d);
}

/** Le mois d'une date d'effet (« YYYY-MM »), ou `""`. C'est ce mois-là que la
 *  porte compare au Monatsabschluss : poser une version DANS un mois déjà
 *  photographié rouvrirait ses chiffres par la bande. */
export function konditionMonat(gueltigAb) {
  const s = gueltigAbVon({ gueltigAb });
  return s ? s.slice(0, 7) : "";
}

/** Toutes les séries que la liste connaît, chacune avec sa clé et son sujet.
 *  Rendues TRIÉES, pour que l'écran et le banc lisent le même ordre. */
export function konditionSerien(liste) {
  const m = new Map();
  for (const k of konditionenNorm(liste)) {
    const s = konditionSchluessel(k);
    if (!s || m.has(s)) continue;
    m.set(s, { schluessel: s, mitarbeiterId: k.mitarbeiterId, art: k.art, funktion: k.schluessel });
  }
  return [...m.values()].sort((a, b) => a.schluessel.localeCompare(b.schluessel, "de"));
}

/** LE BARÈME EN VIGUEUR À UNE DATE.
 *
 *  Rend `sd.loehne` LUI-MÊME (la même référence) quand aucune version
 *  n'est en vigueur : c'est la preuve, au banc et à l'oeil, qu'une maison
 *  sans Konditionen datées paie EXACTEMENT ce qu'elle payait hier. Sinon une
 *  COPIE, où seules les cases versionnées sont remplacées ; tout le reste du
 *  barème (les taux qu'aucune version ne touche, les `zusaetze` voisins)
 *  reste mot pour mot ce qu'il était.
 *
 *  Ce n'est pas un `x || {}` : `sd.loehne` absent rend `sd.loehne` absent, et
 *  `rateFor` répond alors ce qu'il répondait déjà (0, « pas de fiche »). */
export function loehneAm(sd, konditionen, datum) {
  const basis = sd && sd.loehne;
  const serien = konditionSerien(konditionen);
  if (!serien.length) return basis;
  const tag = konditionTag(datum);
  if (!tag) return basis;
  let kopie = null;
  for (const serie of serien) {
    const k = konditionAm(konditionen, serie.schluessel, datum);
    if (!k) continue;
    if (!kopie) kopie = { ...(basis || {}) };
    const zeile = { ...(kopie[k.mitarbeiterId] || {}) };
    if (k.art === "grundlohn") zeile.std = k.wert;
    else if (k.art === "fest") zeile[k.schluessel] = k.wert;
    else zeile.zusaetze = { ...(zeile.zusaetze || {}), [k.schluessel]: k.wert };
    kopie[k.mitarbeiterId] = zeile;
  }
  return kopie || basis;
}

/** Les Stammdaten VUES À UNE DATE. Même promesse : rend `sd` lui-même quand
 *  rien ne change. C'est l'objet que l'on passe à `lohnVoll`,
 *  `berechneLohnMonat`, `nachweisMonat` et aux portes d'export pour qu'un
 *  mois se recalcule AVEC SON PROPRE BARÈME. */
export function sdAm(sd, konditionen, datum) {
  const neu = loehneAm(sd, konditionen, datum);
  if (!sd || neu === (sd && sd.loehne)) return sd;
  return { ...sd, loehne: neu };
}

/** LE TAUX D'UN HOMME POUR UNE FONCTION, À UNE DATE, ET D'OÙ IL VIENT.
 *
 *  `satzHerkunft` reste l'autorité de la COMPOSITION (fest / zusammengesetzt
 *  / kein_satz, eigen / global, n°S08) : on ne la double pas, on lui donne le
 *  barème du bon jour. S'y ajoutent les deux choses qu'elle ne peut pas
 *  savoir, parce qu'elles n'existaient pas quand elle a été écrite : la
 *  VERSION qui vaut ce jour-là (`version`) et la date à partir de laquelle
 *  elle vaut (`gueltigAb`).
 *
 *  `quelle` ∈ "kondition" (une version datée décide) | "stammdaten" (le
 *  barème nu) | "kein_satz" (aucune fiche ne porte ce taux — l'état, pas un
 *  zéro muet). */
export function satzAm(sd, konditionen, maId, fn, datum) {
  const sdTag = sdAm(sd, konditionen, datum);
  const h = satzHerkunft(sdTag || {}, maId, fn);
  const vFest = konditionAm(konditionen, konditionSchluessel({ mitarbeiterId: maId, art: "fest", schluessel: fn }), datum);
  const vGrund = konditionAm(konditionen, konditionSchluessel({ mitarbeiterId: maId, art: "grundlohn" }), datum);
  const vZusatz = konditionAm(konditionen, konditionSchluessel({ mitarbeiterId: maId, art: "zusatz", schluessel: fn }), datum);
  const version = h.art === "fest" ? vFest : (vGrund || vZusatz);
  return {
    ...h,
    // « kein_satz » est un ÉTAT, pas un zéro : aucune fiche ne porte ce taux,
    // et l'écran doit pouvoir écrire « unbekannt » au lieu de « 0,00 € ».
    // `satzHerkunft` rend 0 parce que `rateFor` rend 0 depuis toujours, et
    // on ne touche pas à cette porte-là ; ici, la valeur se nomme.
    satz: h.art === "kein_satz" ? null : h.satz,
    quelle: h.art === "kein_satz" ? "kein_satz" : (version ? "kondition" : "stammdaten"),
    version: version || null,
    gueltigAb: version ? version.gueltigAb : "",
    tag: konditionTag(datum),
  };
}

/** Une ligne lisible d'une version, pour le Verlauf et la cloche. Le montant
 *  passe par `euro()` chez l'appelant : ici on ne compose aucun montant à la
 *  main (n°91), on rend les morceaux. */
export function konditionText(k) {
  if (!k) return "";
  const art = KONDITION_ART_LABEL[k.art] || k.art;
  const wo = k.schluessel ? ` ${k.schluessel}` : "";
  return `${art}${wo} · ab ${k.gueltigAb}`;
}
