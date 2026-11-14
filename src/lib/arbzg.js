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
//  RIEN NE REFUSE AVANT PROPRIETAIRE, ET C'EST ÉCRIT DANS LE CODE. La porte a un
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
import { istAbgeleiteteSid } from "./schichtId.js";
import { namensSchluessel } from "./format.js";
import { isoDay, minutenSeitBasis } from "./dates.js";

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

// ------------------------------------------------------------
//  FAUTE-A2-plan-09 (décision du propriétaire, 13.11 : option A) — LA RÈGLE
//  DE NUIT LÉGALE, sous l'interrupteur `planung:arbzg_nacht` (AUS).
//  · Nachtzeit = 23:00 à 06:00, heure de Berlin (ArbZG §2 III) ;
//  · Nachtarbeit = plus de deux heures dans la Nachtzeit (§2 IV) ;
//  · la journée de nuit : au plus huit heures, jusqu'à dix si la moyenne
//    reste à huit heures par jour ouvrable sur quatre semaines ou sur le mois
//    civil (§6 II). Au-delà de dix, le plafond ① refuse déjà.
//  SIMPLIFICATION ÉCRITE : la maison ne sait pas qui est « Nachtarbeitnehmer »
//  (§2 V : par roulement, ou 48 jours par an). Elle juge donc CHAQUE service
//  de nuit comme celui d'un Nachtarbeitnehmer : c'est la lecture qui refuse
//  le plus, et l'exception de la GF reste ouverte.
//  AUS : rien de ceci n'est lu, la sortie est celle d'avant au bit près.
// ------------------------------------------------------------
export const ARBZG_NACHT = "planung:arbzg_nacht";
export const ARBZG_NACHT_MINUTEN = Object.freeze({ nachtarbeit: 120, regel: 480 });
export const ARBZG_NACHT_TEXT = Object.freeze({
  nacht_regel: "Nachtarbeit über acht Stunden",
  ohne_ausgleich: "Nachtarbeit über acht Stunden: Ausgleichszeitraum nicht gewählt",
});
/** La période de la moyenne de nuit, au choix de l'employeur, SANS défaut. */
export const NACHT_AUSGLEICH_WAHL = Object.freeze(["4_wochen", "kalendermonat"]);

/** Les minutes d'un service `[s, en]` (minutes depuis le lundi 00:00 de sa
 *  semaine, comme `arbzgMessung`) qui tombent entre 23:00 et 06:00, heure de
 *  Berlin : les fenêtres se posent en heure LOCALE et se mesurent en minutes
 *  réelles (`minutenSeitBasis`), donc la nuit du changement d'heure vaut
 *  6 h au printemps et 8 h à l'automne. */
export function nachtMinutenImDienst(monday, tag, s, en) {
  const mb = (t, mi) => { const v = minutenSeitBasis(monday, t, mi); return v == null ? t * 1440 + mi : v; };
  let n = 0;
  for (const t of [tag - 1, tag, tag + 1]) {
    const a = mb(t, 23 * 60), b = mb(t + 1, 6 * 60);
    n += Math.max(0, Math.min(en, b) - Math.max(s, a));
  }
  return n;
}

/** La période choisie pour la moyenne de nuit, ou `null` (non choisie). */
export function nachtAusgleichWahl(einstellungen) {
  const e = einstellungen && typeof einstellungen === "object" ? einstellungen : {};
  const a = e.arbzg && typeof e.arbzg === "object" ? e.arbzg : {};
  const w = String(a.nachtAusgleichszeitraum == null ? "" : a.nachtAusgleichszeitraum).trim();
  return NACHT_AUSGLEICH_WAHL.includes(w) ? w : null;
}

/** La fenêtre de la moyenne de nuit : quatre semaines finissant à `bis`, ou
 *  le mois civil de `bis` ; `null` sans choix ou sans date lisible. */
export function nachtFenster(bis, wahl) {
  if (!NACHT_AUSGLEICH_WAHL.includes(wahl)) return null;
  const ende = new Date(/^\d{4}-\d{2}-\d{2}$/.test(String(bis || "")) ? bis + "T12:00:00" : String(bis || ""));
  if (Number.isNaN(ende.getTime())) return null;
  if (wahl === "4_wochen") {
    const start = new Date(ende); start.setDate(start.getDate() - 27);
    return Object.freeze({ von: isoDay(start), bis: isoDay(ende), wahl });
  }
  const start = new Date(ende.getFullYear(), ende.getMonth(), 1, 12);
  const letzter = new Date(ende.getFullYear(), ende.getMonth() + 1, 0, 12);
  return Object.freeze({ von: isoDay(start), bis: isoDay(letzter), wahl });
}
/** FAUTE-A2-plan-02 (audit 13.11) — LE TEMPS DE TRAVAIL D'UN SERVICE POUR LA PORTE
 *  ÉCRITE (`regel: "porte"`, arbzgSchreiben.js) : la durée brute moins la pause
 *  LÉGALE minimale (plus de six heures : 30 min ; plus de neuf heures : 45 min).
 *  Le serveur compte EXACTEMENT ainsi (arbzg_tag_befund, migration A2) : un seul
 *  juge des deux côtés. La pause de la paie (`PAUSENREGEL`, réglable, « P45 »
 *  dans la cellule) n'entre pas ici : le serveur ne la connaît pas, et la pause
 *  légale minimale ne sous-estime jamais le travail. Le plan affiché
 *  (`arbzgMap`) garde sa lecture d'aujourd'hui. */
export function arbzgArbeitsMinuten(brutto) {   // HOTFIX PAUSE (propriétaire 13.11 17:24Z ; règle A.mig …15l7, la MÊME que le serveur 20261113432660) : pause = la plus grande de la LÉGALE (> 360 : 30 ; > 540 : 45) et de celle de la PAIE effective (lohn.js pauseMinFor après le Stichtag : ≥ 600 : 60) — limites déclarées : une Pausenregel KV personnalisée n'est pas suivie ici, ni « P45 » (PAUSE_AUS_SCHICHTMODELL faux)
  const b = Math.max(0, zahl(brutto));
  return b >= 600 ? b - 60 : b > 540 ? b - 45 : b > 360 ? b - 30 : b;
}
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
 *  intervalles entre deux services consécutifs, en minutes, AVEC LEURS DEUX
 *  BORDS — `tag` le jour du service qui ARRIVE, `vonTag` le jour de celui dont
 *  la fin OUVRE le creux (`null` quand il est dans la semaine précédente, et
 *  `vonVorwoche` le dit alors). `gemessen: false` quand la semaine n'a pas été
 *  lue : une personne dont on n'a pas lu les services n'est pas une personne à
 *  zéro heure.
 *
 *  LES DEUX BORDS, ET POURQUOI (défaut routé par le lot L05). Un creux ne
 *  portait que le jour d'ARRIVÉE : un repos manquant entre le 14 au soir et le
 *  15 au matin n'était nommé que par le 15, et qui le cherchait par le 14 ne
 *  le trouvait pas. Or `ruheVerstoesse` (`lib/woche.js`), l'AUTRE loi du repos
 *  de cette maison, nomme ses deux bords depuis toujours (`vonE` / `zuE`) :
 *  c'est donc CETTE mesure-ci qui était en retard sur sa jumelle, et le n°177
 *  a déjà coûté cher pour deux lectures de la même loi qui ne s'accordaient
 *  pas. `tag` garde exactement son sens : aucun lecteur d'hier ne change.
 *
 *  Le tri des services est celui d'`arbzgMap`, et pour les mêmes raisons :
 *  une Schicht annulée ne contraint plus le repos (n°177), et la clé du nom
 *  se normalise des deux côtés (n°321 puis n°393).
 */
export function arbzgMessung(woche, name, vorwoche = null, { einsaetze = null, regel = null, nacht = false } = {}) {   // FAUTE-A2-plan-09 : `nacht` ajoute `nachtJeTag` (AUS : absent, sortie inchangée)   // FAUTE-A2-plan-02/04 : `regel: "porte"` = la lecture de la porte écrite (pause légale, service coupé), partagée avec le serveur ; absent = la lecture d'aujourd'hui   // 27.10.2026 : `einsaetze` = weekEinsaetze(woche) déjà lu par l'appelant (le brouillon de la semaine les lit une fois, pas deux fois par candidat)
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
  // Le `sid` de la cellule : `weekEinsaetze` ne le porte pas (woche.js, F1 Z3),
  // il se relit sur le jour du Kasten. C'est l'IDENTITÉ de la Schicht dans
  // cette maison, et elle sert juste en dessous.
  const zelleSid = (w, e) => {
    const D = w.blocks && w.blocks[e.block] && w.blocks[e.block].days && w.blocks[e.block].days[e.tag];
    return text(e.sid) || text(D && D.sid);
  };
  const meine = (w) => (w === woche && Array.isArray(einsaetze) ? einsaetze : weekEinsaetze(w))
    .filter((e) => e && e.name && e.von && e.bis && geplanteSchicht(e))
    .filter((e) => namensSchluessel(e.name) === schluessel)
    .map((e) => ({ ...e, sid: zelleSid(w, e) }));

  // ------------------------------------------------------------
  //  UNE SCHICHT SAISIE DEUX FOIS N'EST PAS DEUX SCHICHTEN.
  //
  //  Mesuré à la fusion avec le lot L05 (son banc S084-6). Une même vacation
  //  écrite dans DEUX Kästen — le même `sid` sur les deux cellules — comptait
  //  pour deux services, et la maison en tirait DEUX infractions inventées,
  //  chacune sur une journée parfaitement légale :
  //   · ses minutes s'ADDITIONNAIENT (`jeTag`) : une vacation de huit heures
  //     écrite deux fois pesait seize heures, donc « plus de dix heures dans
  //     la journée » ;
  //   · l'écart entre les deux copies était NÉGATIF, et JOSAN-V2-R06 le compte
  //     désormais pour zéro minute de repos — un creux de zéro entre une
  //     Schicht et SA PROPRE COPIE, et « <11h Ruhe » sur le plan.
  //  Sur une règle qui refuse de planifier, un faux positif coûte autant qu'un
  //  silence : celui qui le lit cherche une infraction qui n'existe pas, et la
  //  fois suivante il cesse de croire l'avertissement.
  //
  //  LE DISCRIMINANT EST LA CELLULE, PAS LES HORAIRES — et c'est ce qui rend
  //  la réunion sûre. `weekEinsaetze` fabrique un Einsatz par LIGNE D'ÉQUIPE
  //  et lit les bornes sur le JOUR (woche.js l.780) : deux lignes d'une même
  //  cellule sont donc, PAR CONSTRUCTION, deux écritures d'une seule
  //  vacation. Une clé qui réunirait des bornes ÉGALES, elle, confondrait une
  //  ligne en double avec un double engagement réel sur deux Kästen aux mêmes
  //  heures — et tairait la pire des infractions. La clé de cellule ne
  //  regarde aucun horaire : elle ne peut pas se tromper ainsi.
  //
  //  S'y ajoute l'identité POSÉE (`sid`), pour la même Schicht écrite dans
  //  DEUX Kästen — le cas du banc S084-6 de L05.
  //
  //  Ce qui est retenu ne flatte jamais : l'enveloppe la plus LARGE (début le
  //  plus tôt, fin la plus tard) et les minutes les PLUS NOMBREUSES, parce
  //  qu'une Schicht plus large laisse moins de repos et qu'un décompte plus
  //  grand s'approche davantage du plafond. On ne fabrique jamais du repos, et
  //  on n'efface jamais des heures.
  //
  //  CE QUI N'EST PAS RÉUNI, ET C'EST VOULU :
  //   · deux `sid` DIFFÉRENTS qui se chevauchent restent deux services, donc
  //     un creux de zéro (JOSAN-V2-R06 intact : son cas est 06:00-18:00 et
  //     10:00-14:00, deux vraies vacations) ;
  //
  //  CE QUE CETTE RÉUNION NE FAIT PAS, ET IL FAUT LE DIRE. Qu'une personne
  //  soit DÉCOMPTÉE deux fois sur la même case est un problème de PAIE, et il
  //  reste exactement où il est : on répare la lecture de la loi du repos et
  //  du plafond, on ne touche ni au décompte, ni à la pastille « Doppel » du
  //  Cockpit, ni à la saisie. Le prochain lecteur ne doit pas croire que la
  //  paie a été traitée ici.
  //
  //  ET LA MAISON NE SURVEILLE QU'UNE DES DEUX ROUTES VERS LE DOUBLON. La
  //  pastille « Doppel: 2× » compte sur `gemeldet` SEUL (App.jsx:7762), alors
  //  que le nom retenu ici vient d'`effektiveZelle`, où `abgerechnet` GAGNE.
  //  Un REMPLACEMENT — ligne 0 `gemeldet` Adel, ligne 1 `gemeldet` Sinan mais
  //  `abgerechnet` Adel — ne déclenche donc AUCUNE pastille et faisait quand
  //  même sortir deux manquements au repos : le quotidien du métier produisait
  //  une infraction que rien à l'écran n'expliquait.
  //   · deux Kästen DIFFÉRENTS sans `sid` posé, aux mêmes heures, restent deux
  //     services. C'est peut-être la même vacation écrite deux fois, c'est
  //     peut-être un homme promis à deux chantiers à la même heure : rien ne
  //     les distingue, et entre taire la pire des infractions et en nommer une
  //     qui demande vérification, la maison garde le constat qui se nomme
  //     (c'est déjà sa règle pour une date illisible). La pastille « Doppel »
  //     du Cockpit nomme cet état par ailleurs, et ne l'efface pas non plus.
  //   · deux écritures du même `sid` sur DEUX JOURS différents ne se
  //     réunissent pas non plus : déplacer des minutes d'un jour à l'autre
  //     changerait le plafond de deux journées, et rien n'énonce ce qu'une
  //     telle donnée voudrait dire.
  // ------------------------------------------------------------
  const dienste = (w) => {
    const out = [], index = new Map();
    const mb = (t, mi) => { const v = minutenSeitBasis(w && w.monday, t, mi); return v == null ? t * 1440 + mi : v; };
    for (const e of meine(w)) {
      const [vh, vm] = text(e.von).split(":").map(Number);
      const [bh, bm] = text(e.bis).split(":").map(Number);
      const tag = zahl(e.tag);
      const s = mb(tag, zahl(vh) * 60 + zahl(vm));
      let en = mb(tag, zahl(bh) * 60 + zahl(bm));
      if (en <= s) en = mb(tag + 1, zahl(bh) * 60 + zahl(bm));
      const sid = text(e.sid);
      // LA CELLULE : même Kasten, même jour, même personne. `weekEinsaetze`
      // fabrique un Einsatz par LIGNE D'ÉQUIPE et prend les bornes sur le
      // JOUR (woche.js l.780) — deux lignes d'une même cellule portent donc
      // forcément les mêmes horaires, et ce sont deux écritures d'une seule
      // vacation. La clé ne regarde pas les bornes : elle ne peut donc PAS
      // confondre une ligne en double avec deux vacations qui se chevauchent.
      const zelle = `z:${zahl(e.block)}|${tag}`;
      // L'IDENTITÉ POSÉE, pour la même Schicht écrite dans DEUX Kästen. Un
      // `sid` de PONT (`s0-`) est exclu : il se dérive de la POSITION, donc
      // s'en servir pour réunir deux Kästen serait réunir par la position —
      // la faute exacte que S077-1 a réparée dans `planMerge`. La clé de
      // CELLULE couvre déjà, elle, les lignes en double d'une semaine
      // ancienne, et sans rien supposer d'une empreinte.
      const kennung = sid && !istAbgeleiteteSid(sid) ? `s:${sid}|${tag}` : "";
      const schon = index.get(zelle) || (kennung ? index.get(kennung) : null);
      if (!schon) {
        const d = { tag, sid, s, en, net: zahl(e.net) };
        out.push(d);
        index.set(zelle, d);
        if (kennung) index.set(kennung, d);
        continue;
      }
      // La même Schicht, deux écritures : on garde la plus EXIGEANTE —
      // l'enveloppe la plus large et les minutes les plus nombreuses.
      if (s < schon.s) schon.s = s;
      if (en > schon.en) schon.en = en;
      if (zahl(e.net) > schon.net) schon.net = zahl(e.net);
      index.set(zelle, schon);
      if (kennung) index.set(kennung, schon);
    }
    if (regel === "porte") for (const d of out) d.net = arbzgArbeitsMinuten(d.en - d.s);   // HOTFIX PAUSE : la règle fixe partagée avec le serveur (432660), pas le net KV
    return out;
  };

  const alle = dienste(woche);
  // ------------------------------------------------------------
  //  TRANCHE Q3 du 16.10.2026 — LES MINUTES D'UN POSTE QUI FRANCHIT MINUIT
  //  SONT CELLES DU JOUR OU IL COMMENCE. La regle est ECRITE ici parce
  //  qu'elle ne l'etait nulle part : l'audit decrivait l'imputation au jour
  //  de debut comme la seconde moitie de S032-3, et je n'avais pas voulu
  //  trancher en silence (« inventer une regle legale sans l'ecrire est ce
  //  que ce lot combat »). Proprietaire m'a rendu la main en demandant la tranche
  //  ET son motif. Le motif est une MESURE, pas une opinion : couper les
  //  minutes a 00:00 rend un poste long INVISIBLE au plafond de dix heures.
  //
  //  | cas (a la main)                         | jour de debut | coupe a minuit |
  //  |-----------------------------------------|---------------|----------------|
  //  | lundi 20:00-08:00, 12 h d'affilee       | lu 720 → REFUS| lu 240, ma 480 → rien |
  //  | lundi 06:00-14:00 + lundi 22:00-06:00   | lu 960 → REFUS| lu 600, ma 360 → rien |
  //  | lundi 22:00-06:00 puis mardi 06:00-14:00| lu 480, ma 480| lu 120, ma 840 → REFUS|
  //
  //  Les deux premiers cas sont des manquements REELS que la coupe a minuit
  //  tait — et le premier est un service UNIQUE de douze heures, qu'aucune
  //  autre regle ne rattraperait. Le troisieme est le seul ou la coupe voit
  //  plus loin, et il est DEJA refuse par la regle des onze heures de repos
  //  (l'ecart y vaut zero). Une regle qui ne manque rien bat une regle qui
  //  manque un service de douze heures.
  //
  //  Et la maison ne se contredit pas : `zuschlaegeFuer` (`lohn.js`), lui,
  //  compte bien EN JOURS DU CALENDRIER (« Wortlaut 455 : le jour suivant se
  //  compte en jours du calendrier »), et c'est juste — une majoration est
  //  due pour les heures qui TOMBENT un dimanche, un fait de calendrier. Le
  //  plafond, lui, mesure une DUREE D'AFFILEE : il regarde le service comme
  //  un bloc. Deux questions differentes, deux unites differentes, chacune
  //  ecrite a son endroit.
  // ------------------------------------------------------------
  const jeTag = {};
  for (const d of alle) jeTag[d.tag] = zahl(jeTag[d.tag]) + d.net;
  // Les bornes d'un service en minutes depuis le LUNDI 00:00 de SA semaine.
  const segmente = (liste) => [...liste].sort((a, b) => a.s - b.s);
  const seg = segmente(alle);
  const ruheLuecken = [];
  // ------------------------------------------------------------
  //  DEFAUT S032-3 — LE REPOS AVANT LE PREMIER SERVICE DE LA SEMAINE.
  //
  //  La mesure ne lisait qu UNE semaine : le premier service n avait donc
  //  aucune lacune devant lui, et le repos du dimanche soir au lundi matin
  //  n etait JAMAIS mesure. Un dimanche 23:00-07:00 suivi d un lundi
  //  06:00-14:00 laisse sept heures de repos, bien en dessous des onze, et
  //  aucun constat ne sortait.
  //
  //  `vorwoche` est FACULTATIVE, et son absence ne s invente pas : sans elle la mesure se
  //  comporte comme avant, elle ne fabrique pas un repos de onze heures qu elle n a pas lu. Les
  //  bornes de la semaine precedente se ramenent au repere de CETTE semaine par l ECART REEL
  //  entre les deux lundis : sept jours = 7 × 1440 min, sauf changement d heure (21.10.2026).
  // ------------------------------------------------------------
  if (vorwoche && Array.isArray(vorwoche.blocks)) {
    const vor = segmente(dienste(vorwoche));
    if (vor.length && seg.length) {
      const versatz = minutenSeitBasis(vorwoche.monday, 7, 0);
      const letztesEnde = Math.max(...vor.map((x) => x.en)) - (versatz == null ? 7 * 1440 : versatz);
      // Le bord de DEPART est dans l'autre semaine : son jour ne se dit pas
      // dans le repere de celle-ci, et on ne l'invente pas. `vonVorwoche` le
      // nomme, pour qu'un lecteur sache POURQUOI le bord manque.
      ruheLuecken.push({ tag: seg[0].tag, vonTag: null, vonVorwoche: true,
        minuten: Math.max(0, seg[0].s - letztesEnde) });
    }
  }
  // DEFAUT 29 (route par le lot L16), SUR LA JUMELLE DE `arbzgMap` — le repos
  // se compte depuis la DERNIERE FIN, pas depuis la fin du voisin dans la
  // liste. La liste est triee par heure de DEBUT : un service court englobe
  // par un service long cassait la chaine. Trois services le meme jour —
  // 06:00-22:00, 08:00-10:00, puis 23:00 — faisaient mesurer 1 380 − 600 =
  // 780 minutes de repos alors que la derniere fin reelle est 22:00 et que le
  // repos vaut UNE heure. La correction porte ici ET dans `arbzgMap` : le
  // banc G2 croise les deux mesures sur la meme semaine, et deux lois du
  // meme nom qui divergent sont pires qu une seule qui se trompe.
  let maxEn = seg.length ? seg[0].en : 0;
  // Le JOUR qui porte cette derniere fin : c'est le bord de DEPART du creux
  // suivant. Il se suit a cote de `maxEn` — le deduire plus tard du tri par
  // heure de debut redonnerait le voisin de liste, et c'est exactement la
  // faute que le defaut 29 a coutee.
  let maxTag = seg.length ? seg[0].tag : null;
  for (let i = 1; i < seg.length; i += 1) {
    const luecke = seg[i].s - maxEn;
    // FAUTE-A2-plan-04 (audit 13.11), porte écrite seulement : deux services qui
    // COMMENCENT le même jour, sans se chevaucher, forment UNE journée de travail
    // coupée — l'intervalle est une interruption, pas le repos journalier (qui suit
    // la fin de la journée). Le total du jour reste jugé par le plafond. Un
    // chevauchement (`luecke < 0`) reste un repos de zéro (JOSAN-V2-R06).
    if (regel === "porte" && luecke >= 0 && seg[i].tag === maxTag) {
      if (seg[i].en > maxEn) { maxEn = seg[i].en; maxTag = seg[i].tag; }
      continue;
    }
    // DEFAUT JOSAN-V2-R06 — une lacune NEGATIVE veut dire que deux services
    // se CHEVAUCHENT, donc le pire manquement au repos qui soit. Le code la
    // jetait, et la regle du repos ne se declenchait jamais pour elle. Un
    // chevauchement compte desormais pour zero minute de repos.
    ruheLuecken.push({ tag: seg[i].tag, vonTag: maxTag, vonVorwoche: false,
      minuten: Math.max(0, luecke) });
    if (seg[i].en > maxEn) { maxEn = seg[i].en; maxTag = seg[i].tag; }
  }
  if (nacht) {
    const nachtJeTag = {};
    for (const d of alle) nachtJeTag[d.tag] = zahl(nachtJeTag[d.tag]) + nachtMinutenImDienst(woche.monday, d.tag, d.s, d.en);
    return Object.freeze({ gemessen: true, jeTag: Object.freeze({ ...jeTag }),
      ruheLuecken: Object.freeze(ruheLuecken), nachtJeTag: Object.freeze(nachtJeTag) });
  }
  return Object.freeze({
    gemessen: true,
    jeTag: Object.freeze({ ...jeTag }),
    ruheLuecken: Object.freeze(ruheLuecken),
  });
}

/**
 *  LES CREUX DE REPOS QUI TOUCHENT UN JOUR, PAR L'UN OU L'AUTRE DE LEURS
 *  BORDS — `[]` quand la mesure n'a rien lu.
 *
 *  La question « quels creux concernent le jour d ? » se posait chez chaque
 *  lecteur, et chacun la posait de la seule façon que la mesure permettait :
 *  `l.tag === d`, donc par le bord d'ARRIVÉE. Le creux du 14 au 15 échappait
 *  au 14. Elle se répond désormais ICI, une fois : c'est la doctrine n°321 de
 *  cette maison, une clé se fabrique à un seul endroit.
 *
 *  Le creux dont le départ est dans la semaine précédente ne touche, DANS
 *  CETTE semaine, que son jour d'arrivée : son autre bord n'y a pas de jour.
 */
export function ruheLueckenAmTag(messung, tag) {
  const liste = (messung && messung.ruheLuecken) || [];
  // CORRECTION DU 16.10.2026, trouvee par le banc de la tranche Q1 et NON par
  // relecture : j'ecrivais `Number(tag)`, et `Number(null)` vaut 0 — c'est-a-
  // dire LUNDI. `arbzgPruefung` a `tag = null` par defaut : une porte legale
  // appelee SANS jour se serait vu refuser le lundi d'un creux qu'elle n'a
  // jamais nomme. `""`, `[]` et `false` valent 0 de la meme façon. Un jour
  // est un ENTIER de 0 a 6, rien d'autre — pas `null`, pas `"1"`, pas 1.5 :
  // c'est ce que l'ancien `l.tag !== tag` refusait par comparaison stricte, et
  // elargir la lecture ne doit pas elargir ce qu'elle ACCEPTE.
  if (typeof tag !== "number" || !Number.isInteger(tag) || tag < 0 || tag > 6) {
    return Object.freeze([]);
  }
  return Object.freeze(liste.filter((l) => l && (l.tag === tag || l.vonTag === tag)));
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
  else {
    // DEFAUT S032-4 — `setMonth` NE RACCOURCIT PAS LE JOUR, IL DEBORDE.
    // Depuis le 31 aout, « moins six mois » donne le 31 fevrier, que la date
    // reporte au 3 mars : la fenetre de la moyenne perdait trois jours, et la
    // moyenne par jour ouvrable changeait avec le jour du mois ou quelqu un
    // ouvrait l ecran. Quand le jour a bouge, on le ramene au DERNIER jour du
    // mois vise — `setDate(0)` recule au dernier jour du mois precedent.
    const zielTag = start.getDate();
    start.setMonth(start.getMonth() - 6);
    if (start.getDate() !== zielTag) start.setDate(0);
    // FAUTE-A2-plan-08 : bornes incluses, six mois et PAS un jour de plus
    // (comme 24 semaines, `-(24*7)+1`) : on part du lendemain.
    start.setDate(start.getDate() + 1);
  }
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
  const mittag = (t) => new Date(/^\d{4}-\d{2}-\d{2}$/.test(String(t)) ? t + "T12:00:00" : t);   // audit 11.11 (mod-lib F2) : un JOUR se lit à midi local — minuit UTC + pas locaux perdaient le dernier jour (été→hiver, 29.03)
  const von = mittag(fenster.von), bis = mittag(fenster.bis);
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
  einstellungen = null, bis = null, vorwoche = null, regel = null, nacht = false,   // FAUTE-A2-plan-03/02/04 : la semaine d'avant et la lecture de la porte écrite (absents = comme avant)
} = {}) {   // FAUTE-A2-plan-09 : `nacht` = l'interrupteur planung:arbzg_nacht, lu par l'appelant (AUS par défaut)
  const regeln = arbzgEinstellungen(einstellungen);
  const messung = nacht === true ? arbzgMessung(woche, name, vorwoche, { regel, nacht: true }) : arbzgMessung(woche, name, vorwoche, { regel });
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

  // ③ Le repos, sur TOUTE lacune dont ce jour est un BORD — celle qui le
  //    precede, et celle qui en PART.
  //
  //    TRANCHE Q1 du 16.10.2026, posee par Proprietaire et portee par la
  //    coordination. Jusqu'ici la porte ne lisait que `l.tag`, le jour
  //    d'ARRIVEE : un jour dont la Schicht du soir ne laisse qu'une heure de
  //    repos passait « frei », alors qu'il est la MOITIE d'une infraction.
  //    MOTIF retenu, et c'est le texte de la maison : `ARBZG_TEXT.ruhe` dit
  //    « Ruhe ZWISCHEN ZWEI Schichten » — entre DEUX, donc les deux la
  //    portent — et `ruheVerstoesse` (`woche.js`) nomme ses deux bords
  //    depuis toujours. Ce que la tranche COUTE est assume : la porte peut
  //    desormais refuser une journee a cause d'une Schicht POSTERIEURE. Elle
  //    ne pouvait le faire sans danger que parce qu'`arbzgPruefung` n'a
  //    AUCUN appelant en production (seulement elle-meme et des bancs).
  //
  //    Et ce que l'elargissement doit continuer a REFUSER : un `tag` qui
  //    n'est pas un entier de 0 a 6. `ruheLueckenAmTag` rend une liste vide
  //    pour `null` (le defaut de cette porte !), `undefined`, `""`, `"1"`,
  //    1.5 ou « lundi » — l'ancien `l.tag !== tag` les ecartait par
  //    comparaison stricte, le helper les ecarte exprès, et son premier
  //    `Number(tag)` les acceptait TOUS comme lundi : corrige le meme jour,
  //    trouve par le banc. Une lacune n'est comptee qu'UNE fois meme quand le jour est
  //    ses deux bords (deux services le meme jour) : c'est un filtre, pas
  //    une jointure.
  for (const l of ruheLueckenAmTag(messung, tag)) {
    if (l.minuten < ARBZG_MINUTEN.ruhe) {
      befunde.push(befund({ regel: "ruhe", text: ARBZG_TEXT.ruhe,
        gemessen: l.minuten, erlaubt: ARBZG_MINUTEN.ruhe,
        urteil: hart(ARBZG_URTEIL.verweigert) }));
    }
  }

  // ④ Le travail de nuit a sa propre règle et sa propre moyenne. Tant que la
  // maison ne l'a pas réglée, elle ne se prononce pas : la définition de la
  // nuit et sa période sont des choix qui ne s'inventent pas ici.
  if (nacht === true) {
    // ④ EIN — la règle de la loi (§6 II), voir l'en-tête de ARBZG_NACHT. Au-delà
    // de dix heures, ① a déjà refusé : on ne double pas le constat.
    const nachtMin = zahl(messung.nachtJeTag && messung.nachtJeTag[tag]);
    if (nachtMin > ARBZG_NACHT_MINUTEN.nachtarbeit && minuten > ARBZG_NACHT_MINUTEN.regel
      && minuten <= ARBZG_MINUTEN.tag_plafond) {
      const fenster = nachtFenster(bis || null, nachtAusgleichWahl(einstellungen));
      const d = arbzgDurchschnitt({ historie, fenster });
      if (!d.gemessen) {
        befunde.push(befund({ regel: "nacht", text: ARBZG_NACHT_TEXT.nacht_regel,
          gemessen: minuten, erlaubt: ARBZG_NACHT_MINUTEN.regel, urteil: ARBZG_URTEIL.nicht_bewertet,
          grund: fenster ? d.grund : ARBZG_NACHT_TEXT.ohne_ausgleich, fenster: d.fenster }));
      } else if (d.minutenJeWerktag > ARBZG_NACHT_MINUTEN.regel) {
        befunde.push(befund({ regel: "nacht", text: ARBZG_NACHT_TEXT.nacht_regel,
          gemessen: d.minutenJeWerktag, erlaubt: ARBZG_NACHT_MINUTEN.regel,
          urteil: hart(ARBZG_URTEIL.verweigert), fenster: d.fenster }));
      }
    }
  } else if (!regeln.nachtRegel && minuten > 0) {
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
