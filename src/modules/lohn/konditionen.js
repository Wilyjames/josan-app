// ============================================================
//  30.09.2026 · PHASE E, MISSION E2 (update 10 du concept, Wortlaut 219)
//  LES KONDITIONEN ONT UNE DATE D'EFFET, ET UN MOIS CLOS NE SE RÉÉCRIT PAS.
//
//  CE QUE LE CONCEPT DEMANDE, mot pour mot : « Taux historisés par date
//  d'effet ; une modification aujourd'hui ne réécrit pas un mois clos, qui
//  refuse le recalcul. » Et Proprietaire (update 10) : « Les taux sont historisés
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
import { isoDay, anzeigeTag } from "../../lib/dates.js";
import { gueltigAbVon, regelStichtag, satzHerkunft, setLohnSdAm, setAusfallBezahltZuschlaege, AUSFALL_BEZAHLT_ZUSCHLAEGE } from "../../lib/lohn.js";
import { normFunktion, funktionsCode } from "../../lib/funktionen.js";

/** LES QUATRE NOMBRES DU BARÈME, ET IL N'Y EN A PAS D'AUTRES. Ce sont
 *  exactement les quatre que `rateFor` consulte, dans son ordre :
 *   · `fest`      — un taux EXPLICITE pour ce MA et cette fonction
 *                   (`sd.loehne[maId][normFunktion(fn)]`), il DIT le total ;
 *   · `grundlohn` — le Grundlohn individuel (`sd.loehne[maId].std`) ;
 *   · `zusatz`    — le Funktionszusatz INDIVIDUEL par code
 *                   (`sd.loehne[maId].zusaetze[code]`, le barème de Lili) ;
 *   · `zusatz_global` — le Zusatz GLOBAL d'un code (`sd.funktionsZusaetze[code]`),
 *                   celui que `zusatzFuer` prend quand l'homme n'a pas de
 *                   barème propre.
 *
 *  01.10.2026 · DÉCISION 46 (docs/DECISIONS-21-57-TRANCHEES-2026-10-01.md) :
 *  « Daté, comme le taux horaire. » Le rapport E2 l'avait laissé dehors parce
 *  qu'il n'appartient à personne ; la décision tranche qu'un supplément non
 *  daté rétroagirait sur des mois déjà payés, puisqu'il se combine avec le
 *  taux horaire dans la même ligne de paie. Il entre donc dans la MÊME couche,
 *  avec une série qui n'appartient à aucun homme (`*`), jamais une version
 *  par personne qui le dirait mal. */
export const KONDITION_ARTEN = Object.freeze(["grundlohn", "fest", "zusatz", "zusatz_global"]);

/** La place de l'homme dans la clé d'une série qui n'appartient à personne.
 *  Un identifiant de Mitarbeiter ne contient jamais `*` : la série globale ne
 *  peut donc pas se confondre avec celle d'un homme. */
export const KONDITION_ALLE = "*";

/** Le libellé allemand de chaque art, pour l'écran, la cloche et le Verlauf.
 *  Ce sont les mots que l'onglet Konditionen emploie déjà. */
export const KONDITION_ART_LABEL = Object.freeze({
  grundlohn: "Grundlohn",
  fest: "Fester Stundensatz",
  zusatz: "Funktions-Zusatz",
  zusatz_global: "Funktions-Zusatz für alle",
});

/** Les arts qui exigent une fonction. `grundlohn` n'en veut aucune : il est
 *  le taux de l'homme, pas celui d'un code. */
const BRAUCHT_FUNKTION = Object.freeze({ grundlohn: false, fest: true, zusatz: true, zusatz_global: true });

/** Les arts qui n'appartiennent à AUCUN homme (décision 46). Une seule. */
const OHNE_MITARBEITER = Object.freeze({ zusatz_global: true });
/** Vrai pour l'art du supplément de tous — l'écran en a besoin pour griser
 *  le choix du Mitarbeiter, et il pose la même question que la porte. */
export const konditionOhneMitarbeiter = (art) => !!OHNE_MITARBEITER[clean(art)];

/** Les arts dont la fonction s'écrit par son CODE (le Zusatz est clé ainsi). */
const PER_CODE = Object.freeze({ zusatz: true, zusatz_global: true });
const schluesselVon = (art, roh) => (PER_CODE[art] ? funktionsCode(roh) : normFunktion(roh));

/** Le refus d'un homme posé sur le supplément de tous. Le montrer plutôt que
 *  l'ignorer : un champ rempli qui ne sert à rien laisserait croire que le
 *  supplément ne vaut que pour lui. */
export const KONDITION_ALLE_OHNE_MA =
  "Der Zusatz für alle gehört keinem einzelnen Mitarbeiter — Mitarbeiter leer lassen";

/** LA CLÉ D'UNE SÉRIE. Deux Konditionen de même clé sont deux VERSIONS du
 *  même nombre, jamais deux nombres qui s'ajoutent — exactement la leçon de
 *  la décision 3 sur les Zuschläge (« le nom est l'identité »). La fonction
 *  entre dans la clé par son ÉCRITURE OFFICIELLE : « 100 », « 100 SI » et
 *  « SI » désignent le même code, et le barème est clé ainsi depuis le n°35. */
export function konditionSchluessel(k) {
  const art = clean(k && k.art);
  if (!KONDITION_ARTEN.includes(art)) return "";
  const ma = OHNE_MITARBEITER[art] ? KONDITION_ALLE : clean(k && k.mitarbeiterId);
  if (!ma) return "";
  if (!BRAUCHT_FUNKTION[art]) return `${ma}|${art}|`;
  const roh = clean(k && k.schluessel);
  const s = schluesselVon(art, roh);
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
  // Décision 46 : le supplément de tous n'a PAS d'homme, et il le dit s'il en
  // reçoit un. Pour les trois autres arts, l'ordre des refus d'hier reste
  // exactement le même (le banc E2 ④ les lit dans cet ordre).
  if (OHNE_MITARBEITER[art]) {
    if (clean(x.mitarbeiterId)) return KONDITION_ALLE_OHNE_MA;
  } else if (!clean(x.mitarbeiterId)) return "Mitarbeiter ist Pflicht";
  if (!art) return "Art der Kondition ist Pflicht";
  if (!KONDITION_ARTEN.includes(art)) return "Diese Art von Kondition gibt es nicht";
  if (BRAUCHT_FUNKTION[art]) {
    const roh = clean(x.schluessel);
    if (!roh) return "Funktion ist Pflicht";
    const s = schluesselVon(art, roh);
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
  const s = BRAUCHT_FUNKTION[art] ? schluesselVon(art, roh) : "";
  return {
    id: clean(x.id) || `${konditionSchluessel(x)}|${gueltigAbVon(x)}`,
    // Décision 46 : la série de tous ne porte aucun homme — chaîne vide, et
    // la clé dit `*`. Jamais un identifiant inventé.
    mitarbeiterId: OHNE_MITARBEITER[art] ? "" : clean(x.mitarbeiterId),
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

// ============================================================
//  r3638 · 01.11.2026 — K1-BAU-TEMPO-MAT : EINE LISTE, EINMAL GELESEN.
//
//  Deploy-Profil (Staging, master/Stammdaten, CPU×4) : konditionen.js:291
//  (`istEchterTag`) 2,2 s und :176 (`normKondition`) 0,7 s. Ursache : `sdAm`
//  (über `setLohnSdAm` je Stammdaten-Stand und Tag) und `satzAm` riefen
//  `konditionSerien` und dann JE SERIE `konditionAm` — und jede dieser Lesungen
//  normalisierte die GANZE Liste neu (S Serien × n Versionen, quadratisch).
//  Die « Sicht » normalisiert einmal und gruppiert nach Schlüssel ; die
//  Antworten sind dieselben (gleiche Reihenfolge, gleiche Gleichstand-Regel :
//  bei gleichem `gueltigAb` gewinnt die erste Version der Liste). Kein Puffer
//  über den Aufruf hinaus : der Funktionskatalog (`funktionsCode`) kann sich
//  zwischen zwei Aufrufen ändern.
// ============================================================
function konditionenSicht(liste) {
  const gruppen = new Map();
  for (const k of konditionenNorm(liste)) {
    const s = konditionSchluessel(k);
    if (!s) continue;
    let g = gruppen.get(s);
    if (!g) { g = []; gruppen.set(s, g); }
    g.push(k);
  }
  return gruppen;
}
/** = `konditionAm(liste, schluessel, datum)`, mit `tag = konditionTag(datum)`. */
function amInSicht(gruppen, schluessel, tag) {
  if (!tag || !clean(schluessel)) return null;
  let beste = null;
  for (const k of gruppen.get(schluessel) || []) {
    if (k.gueltigAb > tag) continue;
    if (!beste || k.gueltigAb > beste.gueltigAb) beste = k;
  }
  return beste;
}
/** = `konditionSerien(liste)`. */
function serienInSicht(gruppen) {
  const out = [];
  for (const [s, g] of gruppen) { const k = g[0]; out.push({ schluessel: s, mitarbeiterId: k.mitarbeiterId, art: k.art, funktion: k.schluessel }); }
  return out.sort((a, b) => a.schluessel.localeCompare(b.schluessel, "de"));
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
  const roh = clean(iso);
  const alt = ECHTE_TAGE.get(roh);   // r3638 TEMPO-MAT (konditionen.js:291, 2,2 s im Deploy-Profil) : eine reine Funktion der Zeichenkette, gemerkt
  if (alt !== undefined) return alt;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(roh);
  const echt = !!m && isoDay(new Date(+m[1], +m[2] - 1, +m[3])) === m[0];
  if (typeof roh === "string" && roh.length <= 32) { if (ECHTE_TAGE.size >= 5000) ECHTE_TAGE.clear(); ECHTE_TAGE.set(roh, echt); }
  return echt;
}
const ECHTE_TAGE = new Map();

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
export function loehneAm(sd, konditionen, datum) { return loehneInSicht(sd, konditionenSicht(konditionen), datum); }   // r3638 TEMPO-MAT : einmal normalisiert
function loehneInSicht(sd, gruppen, datum) {
  const basis = sd && sd.loehne;
  const serien = serienInSicht(gruppen);
  if (!serien.length) return basis;
  const tag = konditionTag(datum);
  if (!tag) return basis;
  let kopie = null;
  for (const serie of serien) {
    // Le supplément de tous ne vit pas dans `loehne` : `funktionsZusaetzeAm`.
    if (OHNE_MITARBEITER[serie.art]) continue;
    const k = amInSicht(gruppen, serie.schluessel, tag);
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

/** LE SUPPLÉMENT GLOBAL DES CODES EN VIGUEUR À UNE DATE (décision 46).
 *
 *  Même promesse que `loehneAm` : rend `sd.funktionsZusaetze` LUI-MÊME (la
 *  même référence) tant qu'aucune version datée de tous n'est en vigueur ;
 *  sinon une COPIE où seuls les codes versionnés sont remplacés. Absent reste
 *  absent tant que rien ne s'applique : aucun garde-fou ne fabrique une table
 *  que personne n'a posée. */
export function funktionsZusaetzeAm(sd, konditionen, datum) { return zusaetzeInSicht(sd, konditionenSicht(konditionen), datum); }   // r3638 TEMPO-MAT : einmal normalisiert
function zusaetzeInSicht(sd, gruppen, datum) {
  const basis = sd && sd.funktionsZusaetze;
  const serien = serienInSicht(gruppen).filter((s) => OHNE_MITARBEITER[s.art]);
  if (!serien.length) return basis;
  const tag = konditionTag(datum);
  if (!tag) return basis;
  let kopie = null;
  for (const serie of serien) {
    const k = amInSicht(gruppen, serie.schluessel, tag);
    if (!k) continue;
    if (!kopie) kopie = { ...(basis || {}) };
    kopie[k.schluessel] = k.wert;
  }
  return kopie || basis;
}

/** Les Stammdaten VUES À UNE DATE. Même promesse : rend `sd` lui-même quand
 *  rien ne change. C'est l'objet que l'on passe à `lohnVoll`,
 *  `berechneLohnMonat`, `nachweisMonat` et aux portes d'export pour qu'un
 *  mois se recalcule AVEC SON PROPRE BARÈME. Depuis la décision 46, le
 *  barème du jour comprend aussi le supplément global des codes. */
export function sdAm(sd, konditionen, datum) { return sd ? sdInSicht(sd, konditionenSicht(konditionen), datum) : sd; }   // r3638 TEMPO-MAT : eine Sicht für beide
function sdInSicht(sd, gruppen, datum) {
  if (!sd) return sd;
  const neuL = loehneInSicht(sd, gruppen, datum);
  const neuZ = zusaetzeInSicht(sd, gruppen, datum);
  const anders = {};
  if (neuL !== sd.loehne) anders.loehne = neuL;
  if (neuZ !== sd.funktionsZusaetze) anders.funktionsZusaetze = neuZ;
  if (!Object.keys(anders).length) return sd;
  return { ...sd, ...anders };
}

// ============================================================
//  01.10.2026 · MISSION E2b — LA LISTE ARRIVE AU MOTEUR, ET PAR UNE SEULE
//  PORTE.
//
//  TRANCHÉ PAR LA MESURE, entre les trois formes que la mission nommait :
//   · un PARAMÈTRE `konditionen` ajouté partout : quinze appels dans l'hôte
//     et cinq dans les modules à réécrire, et chacun peut l'oublier — le
//     défaut même que la décision 43 interdit (deux surfaces, deux montants) ;
//   · `sd.konditionen` rangé dans les Stammdaten à la lecture : la liste
//     repartirait dans le blob `app:stammdaten` au premier `setStammdaten`,
//     deux magasins pour un fait ;
//   · un ÉTAT DE MODULE posé par qui lit la liste : c'est déjà la forme de la
//     Pausenregel et de la case Ausfall (n°233), lues par tous ceux qui
//     calculent un euro sans voyager d'appel en appel. Retenu.
//
//  QUI LA POSE : le repository Lohn (chaque lecture `konditionen()`, chaque
//  écriture) et l'hôte au démarrage. QUI LA REÇOIT : `lib/lohn.js#sdZumTag`,
//  donc `lohnVoll`, `rateFor(…, datum)`, `satzHerkunft(…, datum)`,
//  `kategorienLohn`, `grundlohnAm`.
//
//  `null` n'est pas `[]` : `konditionenAngewandt()` rend `null` tant que rien
//  n'a été lu, `[]` quand la liste lue est vide. Les deux paient au barème
//  des Stammdaten — aucune version ne peut s'appliquer — mais ils ne se
//  racontent pas pareil.
// ============================================================
let ANGEWANDT = null;
/** La liste vivante posée au moteur : `null` (rien lu), `[]` ou les versions. */
export const konditionenAngewandt = () => ANGEWANDT;
/** 25.12.2026 — wer rechnet, hört, wenn sich die Liste auf DIESEM Gerät ändert : bis dahin rechnete nach einem neuen Stundensatz nur ein anderes Gerät neu, hier blieben Statistik und Lohn bis zum Neuladen auf dem alten Stand. */
const HOERER = new Set();
export const aufKonditionen = (fn) => { HOERER.add(fn); return () => HOERER.delete(fn); };
const melden = () => { for (const fn of [...HOERER]) try { fn(); } catch { /* ein Hörer hält den Lohn nicht auf */ } };

/** POSE LA LISTE AU MOTEUR DE LA PAIE et rend son befund.
 *  Sans version vivante, aucune fonction n'est posée : le moteur lit alors
 *  le barème reçu LUI-MÊME, la preuve qu'une maison sans Konditionen datées
 *  paie à l'octet ce qu'elle payait hier. Avec des versions, le barème d'un
 *  jour est calculé UNE fois par Stammdaten et par jour (une Statistik
 *  annuelle appelle `lohnVoll` des milliers de fois). */
export function konditionenAnwenden(liste) {
  const b = konditionenBefund(liste);
  const lebend = b.liste == null ? null : b.liste.filter((k) => !k.zurueckgenommen);
  if (HOERER.size && JSON.stringify(lebend || []) !== JSON.stringify(ANGEWANDT || [])) queueMicrotask(melden);
  ANGEWANDT = lebend; stellen(lebend); return b;
}
/** Nur rechnen (25.12.2026, A6 : die Folgen vor der Geste) : `fn` läuft SYNCHRON, als gälte `liste` ; danach gilt wieder, was vorher galt. Niemand wird benachrichtigt, nichts wird geschrieben. */
export function konditionenProbe(liste, fn) {
  const b = konditionenBefund(liste); stellen(b.liste == null ? null : b.liste.filter((k) => !k.zurueckgenommen));
  try { return fn(); } finally { stellen(ANGEWANDT); }
}
function stellen(lebend) {
  if (!lebend || !lebend.length) { setLohnSdAm(null); return; }
  const speicher = new WeakMap();
  setLohnSdAm((sd, datum) => {
    if (!sd || typeof sd !== "object") return sd;
    const tag = konditionTag(datum);
    if (!tag) return sd;
    let jeTag = speicher.get(sd);
    if (!jeTag) { jeTag = new Map(); speicher.set(sd, jeTag); }
    if (!jeTag.has(tag)) jeTag.set(tag, sdAm(sd, lebend, tag));
    return jeTag.get(tag);
  });
}

/** K3-FIX-BUERO (ii) · 29.10.2026 (Koordinator #20 6487055393) : DIE GESCHLOSSENEN
 *  MONATE, DIE DEN GRUNDLOHN EINER BÜRO-PERSON BINDEN. Jeder geschlossene
 *  Büro-Monat ; ein geschlossener Baustellen-Monat nur, wenn sein Foto die
 *  Person enthält, eine Zeile ohne maId trägt, leer ist oder fehlt — im Zweifel zählt
 *  er. Ein geschlossener Monat, dessen Zahl die Person trägt, wird so nie
 *  berührt. `bau` : state:monatsabschluss, `buero` : state:bueroabschluss. */
export function geschlosseneFuerBueroMa(bau, buero, maId) {
  const zu = new Set();
  for (const [m, r] of Object.entries(buero || {})) if (r && r.status !== "offen") zu.add(m);
  for (const [m, r] of Object.entries(bau || {})) {
    if (!r || r.status !== "geschlossen") continue;
    const je = r.schnappschuss && r.schnappschuss.lohn && r.schnappschuss.lohn.jeMitarbeiter;
    // PRÜFER-4 (#20) : ein LEERES Foto entsteht, wenn die Lohnrechnung beim Schließen fehlte (abschluss/logic.js) — im Zweifel geschlossen.
    if (!Array.isArray(je) || !je.length || je.some((z) => !z || !z.maId || String(z.maId) === String(maId))) zu.add(m);
  }
  return [...zu].sort();
}

/** LE MOIS CLOS QU'UNE VERSION (OU SA REPRISE) CHANGERAIT, ou `""`.
 *
 *  Une version de série S posée au jour G vaut de G jusqu'à la veille de la
 *  version SUIVANTE de S (ou sans fin). La poser, ou la reprendre, change
 *  donc tous les jours de cet intervalle. La porte d'E2 ne regardait que le
 *  mois de G : mesuré le 01.10, une version au 15.08 (août ouvert) se posait
 *  sur un septembre CLOS sans un mot, et septembre se recalculait au neuf
 *  taux. Un mois clos garde la photo de sa clôture : la question se pose
 *  donc sur TOUT l'intervalle.
 *
 *  `geschlossene` : les mois fermés (« YYYY-MM »), tels que
 *  `abschluss/logic.js#geschlosseneMonate` les rend. */
export function konditionGeschlossenerMonat(liste, kondition, geschlossene) {
  const n = normKondition(kondition);
  if (!n || !Array.isArray(geschlossene) || !geschlossene.length) return "";
  const s = konditionSchluessel(n);
  const naechste = konditionenNorm(liste)
    .filter((k) => k.id !== n.id && konditionSchluessel(k) === s && k.gueltigAb > n.gueltigAb)
    .map((k) => k.gueltigAb)
    .sort()[0] || null;
  const abMonat = n.gueltigAb.slice(0, 7);
  for (const m of [...geschlossene].map((x) => clean(x)).sort()) {
    if (!/^\d{4}-\d{2}$/.test(m) || m < abMonat) continue;
    if (naechste && `${m}-01` >= naechste) continue;
    return m;
  }
  return "";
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
  const gruppen = konditionenSicht(konditionen); const tag = konditionTag(datum);   // r3638 TEMPO-MAT : einmal normalisiert, für sdAm und die vier Lesungen
  const sdTag = sdInSicht(sd, gruppen, datum);
  const h = satzHerkunft(sdTag || {}, maId, fn);
  const vFest = amInSicht(gruppen, konditionSchluessel({ mitarbeiterId: maId, art: "fest", schluessel: fn }), tag);
  const vGrund = amInSicht(gruppen, konditionSchluessel({ mitarbeiterId: maId, art: "grundlohn" }), tag);
  const vZusatz = amInSicht(gruppen, konditionSchluessel({ mitarbeiterId: maId, art: "zusatz", schluessel: fn }), tag);
  // Décision 46 : le supplément de tous a sa version datée, et elle ne compte
  // QUE si c'est bien lui qui a donné le Zusatz (`zusatzQuelle: "global"`).
  const vGlobal = h.zusatzQuelle === "global"
    ? amInSicht(gruppen, konditionSchluessel({ art: "zusatz_global", schluessel: fn }), tag)
    : null;
  const version = h.art === "fest" ? vFest : (vGrund || vZusatz || vGlobal);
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

// ============================================================
//  01.10.2026 · DÉCISION 43 — L'ÉCRAN DIT QU'UNE DATE D'EFFET NE S'APPLIQUE
//  PAS ENCORE.
//
//  MESURÉ AVANT D'ÉCRIRE (agent D-LOHN, 01.10) : `sdAm`, `loehneAm` et
//  `satzAm` n'ont AUCUN appelant de production — seuls cet écran et deux
//  bancs les lisent. Le moteur de la paie (`lohnVoll`, `rateFor`,
//  `berechneLohnMonat`, `nachweisMonat`, les exports) lit `sd.loehne` et
//  `sd.funktionsZusaetze` NUS. Une version posée ici ne change donc aucun
//  montant : une règle juste que rien n'appelle.
//
//  La décision tranche : l'écran RESTE (retirer perdrait la saisie déjà
//  faite) et il dit l'état EN TOUTES LETTRES ; le câblage des appelants est
//  une mission à part, d'un seul geste
//  (docs/AUTOPILOT/REPRISE-2026-10-01/missions/mission-e2b-datierte-konditionen.md).
//
//  UNE SEULE AUTORITÉ pour la phrase et pour l'état : la mission E2b n'aura
//  qu'à passer `KONDITION_WIRKUNG` à "verdrahtet" pour que la phrase tombe
//  partout où elle est lue, et le banc de la décision 43 rougira alors à
//  dessein, pour qu'on retire aussi ce qui la portait.
// ============================================================
//
//  01.10.2026 · MISSION E2b LIVRÉE : la liste arrive au moteur
//  (`konditionenAnwenden` → `lib/lohn.js#sdZumTag`) et TOUS les lecteurs du
//  taux la lisent à la date de la journée qu'ils chiffrent : `lohnVoll` (paie,
//  Lohn-Monat, Verlauf, CSV, DATEV, Gesamt, Statistik), le Stundenzettel, les
//  absences payées, le Büro, le coût d'une proposition de planification et
//  le taux d'un Nachtrag. La phrase tombe donc partout où elle était lue ; elle
//  reste écrite ici pour que le banc de la décision 43 puisse dire qu'elle
//  n'est plus montrée.
export const KONDITION_WIRKUNG = "verdrahtet";
export const KONDITION_NOCH_OHNE_WIRKUNG =
  "Noch ohne Wirkung: Ein hier gesetztes Gültig-ab ändert heute keinen Betrag. Lohn, Stundenzettel, Nachweis und Export rechnen weiter mit dem Satz aus den Stammdaten (Reiter Konditionen). Die Datierung wird in einem eigenen Schritt für alle Berechnungen zugleich angeschlossen.";
/** La phrase d'état, ou `""` le jour où le câblage est livré. */
export const konditionWirkungHinweis = () =>
  (KONDITION_WIRKUNG === "verdrahtet" ? "" : KONDITION_NOCH_OHNE_WIRKUNG);

/** Une ligne lisible d'une version, pour le Verlauf et la cloche. Le montant
 *  passe par `euro()` chez l'appelant : ici on ne compose aucun montant à la
 *  main (n°91), on rend les morceaux. */
export function konditionText(k) {
  if (!k) return "";
  const art = KONDITION_ART_LABEL[k.art] || k.art;
  const wo = k.schluessel ? ` ${k.schluessel}` : "";
  return `${art}${wo} · ab ${anzeigeTag(k.gueltigAb)}`;
}

// ============================================================
//  R3.3 · Etappe 2 (27.10.2026) — LE TEMPS RÉEL REPREND LE MOTEUR.
//
//  Les Konditionen datées et la case « Ausfall (bezahlt): Zuschläge » ne
//  passaient au moteur de la paie qu'au DÉMARRAGE (App.jsx, `vorab.lohn`) et
//  sur le poste qui les écrivait. Un autre poste ouvert gardait l'ancien
//  barème jusqu'au rechargement : deux Lohn-Monat, deux Brutto pour le même
//  homme. Le rafraîchissement temps réel (App.jsx, `refresh`) appelle ceci
//  pour les deux clés ; la fonction ne pose QUE ce qui a changé et le dit
//  (`true`), pour que l'écran ne relance ses calculs qu'alors — le filet des
//  deux minutes relit tout, et une relance à chaque passe coûterait cher.
// ============================================================
export function lohnMotorNachziehen({ konfig, konditionen } = {}) {
  let geaendert = false;
  if (konfig && typeof konfig === "object") {
    const an = !!konfig.ausfallBezahltZuschlaege;
    if (an !== AUSFALL_BEZAHLT_ZUSCHLAEGE) { setAusfallBezahltZuschlaege(an); geaendert = true; }
  }
  if (Array.isArray(konditionen)) {
    const b = konditionenBefund(konditionen);
    const lebend = b.liste == null ? null : b.liste.filter((k) => !k.zurueckgenommen);
    if (JSON.stringify(lebend || []) !== JSON.stringify(ANGEWANDT || [])) { konditionenAnwenden(konditionen); geaendert = true; }
  }
  return geaendert;
}
