// ============================================================
//  G2 · LA RÈGLE DU TEMPS DE TRAVAIL, MESURÉE ET JUGÉE (01.10.2026).
//  (Réforme R2 du concept DB, point V2 de la déclaration du 13.10 ;
//   engagement P7 d'août 2026, « arbeitszeitrechtliche Prüfung vor
//   Disposition », rendu mécanique.)
//
//  CE QUI EXISTE DÉJÀ, ET CE FICHIER NE LE REFAIT PAS. `arbzgMap`
//  (planungsAssistent.js) pose depuis toujours deux avertissements sur la
//  cellule du plan, « >10h » et « <11h Ruhe ». Elle rend des TEXTES. Pour
//  juger, il faut les NOMBRES : la valeur mesurée, la valeur permise, et la
//  période sur laquelle une moyenne a été calculée. `arbzgMessung` les rend,
//  et un banc croise les deux sur la même semaine pour qu'elles ne puissent
//  pas divergeer en silence. C'est la seule protection contre la quatrième
//  copie d'un même calcul.
//
//  RIEN NE REFUSE AVANT WILFRID, ET C'EST ÉCRIT DANS LE CODE. La porte a un
//  interrupteur (`torAktiv`) dont le défaut n'est pas « vrai » : tant qu'il
//  n'est pas posé, chaque constat dur sort en `hinweis` et jamais en
//  `verweigert`. L'app se comporte donc exactement comme aujourd'hui, et le
//  jour où la Geschäftsführung pose l'interrupteur, la même mesure devient
//  une porte sans qu'une ligne change.
//
//  ET LA PÉRIODE DE MOYENNE N'A PAS DE DÉFAUT. La loi laisse le choix entre
//  vingt-quatre semaines et six mois civils, et ce choix appartient à
//  l'employeur. Son défaut ici est « non choisie », pas « vingt-quatre
//  semaines » : tant que personne ne l'a choisie, la règle de la moyenne rend
//  `nicht_bewertet`, qui n'est ni une autorisation ni un refus. C'est la
//  deuxième des trois marques du partage entre refuser et avertir, appliquée
//  à cette livraison elle-même.
//
//  AUCUN LIBELLÉ NE CITE UN PARAGRAPHE, et c'est une décision du 01.10 : tant
//  que le conseil juridique n'a pas relu les formulations, les textes disent
//  LE FAIT MESURÉ et l'état, pas l'article de loi. « Plus de dix heures sur
//  un jour » est vrai aujourd'hui et le restera après la relecture ; « Verstoß
//  gegen § 3 » est une affirmation juridique, et une affirmation juridique non
//  relue sera recopiée dans un courrier ou montrée à un inspecteur. La règle
//  vaut aussi pour les motifs ENREGISTRÉS : un motif stocké ne se retraduit
//  pas, et un paragraphe faux resterait au Verlauf.
// ============================================================
import { weekEinsaetze, geplanteSchicht } from "./woche.js";
import { namensSchluessel } from "./format.js";
import { isoDay } from "./dates.js";

/** Les seuils, en minutes, nommés une fois. Les deux premiers sont ceux que
 *  `arbzgMap` mesure déjà, au même nombre : dix heures de plafond, onze heures
 *  de repos. Le troisième est le seuil au-delà duquel la MOYENNE décide. */
export const ARBZG_MINUTEN = Object.freeze({
  tag_plafond: 600,
  tag_regel: 480,
  ruhe: 660,
});

/** Les quatre états d'un constat. `nicht_bewertet` est un état à part entière :
 *  il dit que la règle n'a pas pu se prononcer, et non qu'elle autorise. */
export const ARBZG_URTEIL = Object.freeze({
  frei: "frei",
  hinweis: "hinweis",
  verweigert: "verweigert",
  nicht_bewertet: "nicht_bewertet",
});

/** Les périodes de moyenne que la loi laisse au choix de l'employeur. Il n'y a
 *  PAS de défaut : `null` veut dire « non choisie », et c'est un état. */
export const AUSGLEICH_WAHL = Object.freeze(["24_wochen", "6_monate"]);

/** Les textes d'écran, en allemand, traduits à la lecture. Aucun ne porte de
 *  chiffre (sinon `tt()` ne trouve pas sa clé, leçon du 01.10) et aucun ne
 *  cite un paragraphe (décision du 01.10, tant que le conseil n'a pas relu). */
export const ARBZG_TEXT = Object.freeze({
  tag_plafond: "Mehr als zehn Stunden an einem Tag",
  tag_regel: "Mehr als acht Stunden an einem Tag, und der Durchschnitt trägt es nicht",
  ruhe: "Weniger als elf Stunden Ruhe zwischen zwei Schichten",
  nacht: "Nachtarbeit über der Grenze",
  ohne_ausgleichszeitraum: "Durchschnitt nicht bewertet: Ausgleichszeitraum nicht gewählt",
  ohne_historie: "Durchschnitt nicht bewertet: der Zeitraum wurde nicht gelesen",
  ohne_nachtregel: "Nachtarbeit nicht bewertet: Regel nicht gewählt",
  ohne_messung: "Nicht bewertet: die Schichten dieser Person wurden nicht gelesen",
  tor_aus: "Die Arbeitszeit-Sperre ist nicht eingeschaltet: dieser Befund warnt und sperrt nicht",
});

/** Les motifs de refus d'une exception. Ils disent ce qui manque, et rien de
 *  plus : une exception refusée n'accuse personne. */
export const ARBZG_AUSNAHME_REFUS = Object.freeze({
  kein_befund: "Ohne Befund gibt es keine Ausnahme.",
  kein_grund: "Eine Ausnahme braucht ihre schriftliche Begründung.",
  keine_rechtsgrundlage: "Eine Ausnahme braucht die Angabe ihrer Rechtsgrundlage.",
  kein_akteur: "Eine Ausnahme braucht die Person, die sie verantwortet.",
  nicht_bewertet: "Was nicht bewertet ist, wird nicht ausgenommen: zuerst messen.",
});

const zahl = (x) => (Number.isFinite(+x) ? +x : 0);
const text = (x) => String(x == null ? "" : x).trim();

/**
 *  LES RÉGLAGES, AVEC LEURS DÉFAUTS HONNÊTES.
 *
 *  `torAktiv` : faux tant que personne ne l'a posé. Un réglage illisible ne
 *  devient jamais vrai, parce qu'une porte qui s'ouvre toute seule serait le
 *  contraire de ce qu'on veut : ici, s'ouvrir veut dire REFUSER.
 *  `ausgleichszeitraum` : `null` tant qu'il n'est pas choisi, et une valeur
 *  inconnue vaut `null` plutôt que la première de la liste.
 */
export function arbzgEinstellungen(einstellungen) {
  const e = einstellungen && typeof einstellungen === "object" ? einstellungen : {};
  const a = e.arbzg && typeof e.arbzg === "object" ? e.arbzg : {};
  const wahl = text(a.ausgleichszeitraum);
  return Object.freeze({
    torAktiv: a.torAktiv === true,
    ausgleichszeitraum: AUSGLEICH_WAHL.includes(wahl) ? wahl : null,
    nachtRegel: a.nachtRegel === true,
  });
}

/**
 *  LA MESURE, EN NOMBRES — la seule chose dont un jugement peut se nourrir.
 *
 *  Rend `{ gemessen, jeTag, ruheLuecken }` pour UNE personne d'UNE semaine.
 *  `jeTag` : minutes travaillées par jour de la semaine. `ruheLuecken` : les
 *  intervalles entre deux services consécutifs, en minutes, avec le jour du
 *  second service. `gemessen: false` quand la semaine n'a pas été lue : une
 *  personne dont on n'a pas lu les services n'est pas une personne à zéro
 *  heure.
 *
 *  Le tri des services est celui d'`arbzgMap`, et pour les mêmes raisons :
 *  une Schicht annulée ne contraint plus le repos (n°177), et la clé du nom
 *  se normalise des deux côtés (n°321 puis n°393).
 */
export function arbzgMessung(woche, name) {
  const schluessel = namensSchluessel(text(name));
  // UNE SEMAINE EST LUE QUAND ELLE PORTE SES BLOCS. Un objet sans `blocks`
  // n'est pas une semaine vide, c'est une semaine qu'on n'a pas lue, et
  // `weekEinsaetze` rend `[]` pour les deux sans les distinguer. Sans cette
  // question, une lecture manquée se présenterait comme une personne à zéro
  // heure, donc comme une personne qu'aucune limite ne concerne : c'est la
  // même faute que « personne n'est bloqué » sur un magasin illisible.
  if (!woche || !Array.isArray(woche.blocks) || !schluessel) {
    return Object.freeze({ gemessen: false, jeTag: null, ruheLuecken: null });
  }
  const alle = weekEinsaetze(woche)
    .filter((e) => e && e.name && e.von && e.bis && geplanteSchicht(e))
    .filter((e) => namensSchluessel(e.name) === schluessel);
  const jeTag = {};
  for (const e of alle) jeTag[e.tag] = zahl(jeTag[e.tag]) + zahl(e.net);
  const seg = alle.map((e) => {
    const [vh, vm] = text(e.von).split(":").map(Number);
    const [bh, bm] = text(e.bis).split(":").map(Number);
    const s = zahl(e.tag) * 1440 + zahl(vh) * 60 + zahl(vm);
    let en = zahl(e.tag) * 1440 + zahl(bh) * 60 + zahl(bm);
    if (en <= s) en += 1440;
    return { tag: e.tag, s, en };
  }).sort((a, b) => a.s - b.s);
  const ruheLuecken = [];
  for (let i = 1; i < seg.length; i += 1) {
    const luecke = seg[i].s - seg[i - 1].en;
    // DEFAUT JOSAN-V2-R06 — une lacune NEGATIVE veut dire que deux services
    // se CHEVAUCHENT, donc le pire manquement au repos qui soit. Le code la
    // jetait, et la regle du repos ne se declenchait jamais pour elle. Un
    // chevauchement compte desormais pour zero minute de repos.
    ruheLuecken.push({ tag: seg[i].tag, minuten: Math.max(0, luecke) });
  }
  return Object.freeze({
    gemessen: true,
    jeTag: Object.freeze({ ...jeTag }),
    ruheLuecken: Object.freeze(ruheLuecken),
  });
}

/**
 *  LA FENÊTRE DE LA MOYENNE, ou `null` tant qu'elle n'est pas choisie.
 *  Rend `{ von, bis, wahl }` en dates ISO, bornes incluses.
 */
export function ausgleichFenster(bis, wahl) {
  if (!AUSGLEICH_WAHL.includes(text(wahl))) return null;
  const ende = bis instanceof Date ? new Date(bis) : new Date(String(bis || ""));
  if (Number.isNaN(ende.getTime())) return null;
  const start = new Date(ende);
  if (wahl === "24_wochen") start.setDate(start.getDate() - (24 * 7) + 1);
  else start.setMonth(start.getMonth() - 6);
  return Object.freeze({ von: isoDay(start), bis: isoDay(ende), wahl: text(wahl) });
}

/**
 *  LA MOYENNE SUR LA FENÊTRE, par jour ouvrable.
 *
 *  `historie` : `[{ tag: "2026-09-27", minuten }]`, les journées déjà
 *  constatées ou planifiées. `null` ou `undefined` veut dire « non lue » et
 *  rend `gemessen: false` : une moyenne calculée sur une histoire vide vaudrait
 *  zéro, et zéro est le plus flatteur des résultats.
 *
 *  LE DIVISEUR SE DIT. `werktageImFenster` sort dans le résultat, pour qu'un
 *  lecteur voie par quoi on a divisé au lieu de le supposer. Les dimanches ne
 *  comptent pas comme jours ouvrables ; cette hypothèse est nommée ici et elle
 *  est dans la liste des points à faire confirmer.
 */
export function arbzgDurchschnitt({ historie = null, fenster = null } = {}) {
  if (!fenster) {
    return Object.freeze({ gemessen: false, grund: ARBZG_TEXT.ohne_ausgleichszeitraum,
      minutenJeWerktag: null, werktageImFenster: null, fenster: null });
  }
  if (!Array.isArray(historie)) {
    return Object.freeze({ gemessen: false, grund: ARBZG_TEXT.ohne_historie,
      minutenJeWerktag: null, werktageImFenster: null, fenster });
  }
  let werktage = 0;
  const von = new Date(fenster.von);
  const bis = new Date(fenster.bis);
  for (const d = new Date(von); d <= bis; d.setDate(d.getDate() + 1)) {
    if (d.getDay() !== 0) werktage += 1;
  }
  if (!werktage) {
    return Object.freeze({ gemessen: false, grund: ARBZG_TEXT.ohne_historie,
      minutenJeWerktag: null, werktageImFenster: 0, fenster });
  }
  let summe = 0;
  for (const e of historie) {
    const tag = text(e && e.tag);
    if (!tag || tag < fenster.von || tag > fenster.bis) continue;
    summe += zahl(e && e.minuten);
  }
  return Object.freeze({
    gemessen: true, grund: null,
    minutenJeWerktag: summe / werktage,
    werktageImFenster: werktage, fenster,
  });
}

/** Un constat, gelé. `hart` dit si la règle PEUT refuser une fois la porte
 *  posée ; `urteil` dit ce qu'elle fait aujourd'hui. */
const befund = ({ regel, text: t, gemessen, erlaubt, urteil, grund = null, fenster = null }) =>
  Object.freeze({ regel, text: t, gemessen, erlaubt, urteil, grund, fenster });

/**
 *  LE JUGEMENT D'UNE JOURNÉE PROJETÉE.
 *
 *  Rend `{ urteil, befunde, einstellungen }`. `urteil` est le pire des
 *  constats, dans l'ordre `verweigert`, `nicht_bewertet`, `hinweis`, `frei` :
 *  un refus l'emporte sur un non évalué, et un non évalué l'emporte sur une
 *  autorisation, parce qu'une question sans réponse ne se résout pas en oui.
 *
 *  Tant que la porte n'est pas posée, aucun constat ne sort en `verweigert`.
 */
export function arbzgPruefung({
  name = "", tag = null, woche = null, historie = null,
  einstellungen = null, bis = null,
} = {}) {
  const regeln = arbzgEinstellungen(einstellungen);
  const messung = arbzgMessung(woche, name);
  const befunde = [];
  const hart = (u) => (regeln.torAktiv ? u : ARBZG_URTEIL.hinweis);

  if (!messung.gemessen) {
    befunde.push(befund({ regel: "messung", text: ARBZG_TEXT.ohne_messung,
      gemessen: null, erlaubt: null, urteil: ARBZG_URTEIL.nicht_bewertet }));
    return Object.freeze({ urteil: ARBZG_URTEIL.nicht_bewertet,
      befunde: Object.freeze(befunde), einstellungen: regeln });
  }

  const minuten = zahl(messung.jeTag[tag]);

  // ① Le plafond. Dix heures ne se dépassent pas, quelle que soit la moyenne :
  // la loi ne connaît pas d'extension au-delà.
  if (minuten > ARBZG_MINUTEN.tag_plafond) {
    befunde.push(befund({ regel: "tag_plafond", text: ARBZG_TEXT.tag_plafond,
      gemessen: minuten, erlaubt: ARBZG_MINUTEN.tag_plafond,
      urteil: hart(ARBZG_URTEIL.verweigert) }));
  } else if (minuten > ARBZG_MINUTEN.tag_regel) {
    // ② Entre huit et dix heures, la MOYENNE décide. Sans période choisie, la
    // règle ne se prononce pas : elle ne refuse pas, et elle n'autorise pas.
    const fenster = ausgleichFenster(bis || null, regeln.ausgleichszeitraum);
    const d = arbzgDurchschnitt({ historie, fenster });
    if (!d.gemessen) {
      befunde.push(befund({ regel: "tag_regel", text: ARBZG_TEXT.tag_regel,
        gemessen: minuten, erlaubt: ARBZG_MINUTEN.tag_regel,
        urteil: ARBZG_URTEIL.nicht_bewertet, grund: d.grund, fenster: d.fenster }));
    } else if (d.minutenJeWerktag > ARBZG_MINUTEN.tag_regel) {
      befunde.push(befund({ regel: "tag_regel", text: ARBZG_TEXT.tag_regel,
        gemessen: d.minutenJeWerktag, erlaubt: ARBZG_MINUTEN.tag_regel,
        urteil: hart(ARBZG_URTEIL.verweigert), fenster: d.fenster }));
    }
  }

  // ③ Le repos, sur la lacune qui précède CE jour.
  for (const l of messung.ruheLuecken) {
    if (l.tag !== tag) continue;
    if (l.minuten < ARBZG_MINUTEN.ruhe) {
      befunde.push(befund({ regel: "ruhe", text: ARBZG_TEXT.ruhe,
        gemessen: l.minuten, erlaubt: ARBZG_MINUTEN.ruhe,
        urteil: hart(ARBZG_URTEIL.verweigert) }));
    }
  }

  // ④ Le travail de nuit a sa propre règle et sa propre moyenne. Tant que la
  // maison ne l'a pas réglée, elle ne se prononce pas : la définition de la
  // nuit et sa période sont des choix qui ne s'inventent pas ici.
  if (!regeln.nachtRegel && minuten > 0) {
    befunde.push(befund({ regel: "nacht", text: ARBZG_TEXT.ohne_nachtregel,
      gemessen: null, erlaubt: null, urteil: ARBZG_URTEIL.nicht_bewertet }));
  }

  const rang = { verweigert: 3, nicht_bewertet: 2, hinweis: 1, frei: 0 };
  let urteil = ARBZG_URTEIL.frei;
  for (const b of befunde) if (rang[b.urteil] > rang[urteil]) urteil = b.urteil;
  return Object.freeze({ urteil, befunde: Object.freeze(befunde), einstellungen: regeln });
}

/**
 *  L'EXCEPTION, ET ELLE EST HUMAINE.
 *
 *  Elle n'accepte qu'un motif écrit, une base légale NOMMÉE PAR LA PERSONNE
 *  (l'app n'en propose aucune, elle ne l'affirme donc pas), et l'auteur qui
 *  la porte. Elle refuse ce qui n'a pas été évalué : on ne déroge pas à une
 *  question sans réponse, on la mesure d'abord.
 *
 *  Rend `{ ok, grund, ausnahme }`. Le droit de la poser n'est PAS jugé ici :
 *  il appartient à la matrice (`SCHREIB_BEREICHE`), et la porte qui écrit
 *  l'exception la lui demande.
 */
export function arbzgAusnahme({ pruefung = null, von = "", grund = "", rechtsgrundlage = "" } = {}) {
  const nein = (g) => Object.freeze({ ok: false, grund: g, ausnahme: null });
  if (!pruefung || !Array.isArray(pruefung.befunde) || !pruefung.befunde.length) {
    return nein(ARBZG_AUSNAHME_REFUS.kein_befund);
  }
  if (pruefung.urteil === ARBZG_URTEIL.nicht_bewertet) {
    return nein(ARBZG_AUSNAHME_REFUS.nicht_bewertet);
  }
  if (!text(von)) return nein(ARBZG_AUSNAHME_REFUS.kein_akteur);
  if (!text(grund)) return nein(ARBZG_AUSNAHME_REFUS.kein_grund);
  if (!text(rechtsgrundlage)) return nein(ARBZG_AUSNAHME_REFUS.keine_rechtsgrundlage);
  return Object.freeze({
    ok: true, grund: null,
    ausnahme: Object.freeze({
      von: text(von), grund: text(grund), rechtsgrundlage: text(rechtsgrundlage),
      regeln: Object.freeze(pruefung.befunde
        .filter((b) => b.urteil === ARBZG_URTEIL.verweigert || b.urteil === ARBZG_URTEIL.hinweis)
        .map((b) => b.regel)),
    }),
  });
}

/** Ce que cette règle démontre, et ce qu'elle ne permet pas de conclure. */
export const ARBZG_AUSSAGE = Object.freeze({
  belegt: Object.freeze([
    "Welche Stunden und welche Ruhezeiten für diese Person und diesen Tag gemessen wurden.",
    "Welche Grenze überschritten ist, mit dem gemessenen und dem erlaubten Wert.",
    "Auf welchem Zeitraum ein Durchschnitt gerechnet wurde, und durch wie viele Werktage geteilt.",
  ]),
  nichtBelegt: Object.freeze([
    "Dass eine Planung rechtlich zulässig ist: ein nicht bewerteter Befund ist keine Freigabe.",
    "Dass die gemessenen Stunden den tatsächlich geleisteten entsprechen: die Planung ist eine Absicht.",
    "Die rechtliche Einordnung eines Befundes, solange sie nicht geprüft ist.",
  ]),
});
