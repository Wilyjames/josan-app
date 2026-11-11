// ============================================================
//  LA HERKUNFT — « chaque chiffre a une histoire » (SMART lot I, §13 ;
//  concept V2 §9).
//
//  07.10.2026. Un nombre posé sur un écran est une affirmation. Tant qu'on ne
//  peut pas demander d'où il vient, il faut le croire — et le jour où il est
//  faux, personne ne sait par où commencer. Ce fichier donne à un nombre sa
//  PROVENANCE : ses sources, ce qu'elles ont vraiment répondu, et les étapes
//  qui mènent à lui.
//
//  LA RÈGLE QUI TIENT TOUT LE RESTE : IL NE RECALCULE RIEN. Il LIT ce que les
//  fonctions de la maison ont laissé (`grund`, `fehlend`, `lage`, `gelesen`)
//  et il le met en forme. Un second calcul, même juste le jour où on l'écrit,
//  dérive au premier correctif de l'autre, et l'explication se met alors à
//  démentir le chiffre qu'elle explique.
//
//  TROIS ÉTATS, PAS DEUX. « gemessen » : toutes les sources ont répondu.
//  « teilweise » : une partie a répondu, et on dit laquelle manque.
//  « nicht_gemessen » : rien n'a été lu, et le nombre n'est pas un nombre —
//  c'est une absence, et elle porte son motif.
//
//  AUCUN NOMBRE DANS UN TEXTE. Les phrases du calcul sont des clés de
//  traduction ; la valeur voyage à côté, dans `zahl`. Une phrase qui porte un
//  nombre n'est pas une clé, et elle vieillit le jour même.
//
//  CE N'EST PAS `lib/herkunft.js`, ET LE MOT EST LE MÊME. Celui-là dit QUI a
//  posé une Zuordnung et QUAND (un nom et une date lus sur un enregistrement,
//  Wortlaut du 24.07) ; celui-ci dit D'OÙ VIENT UN NOMBRE calculé. Deux sens
//  pour un mot, et deux fichiers : qui cherche l'auteur d'une attribution va
//  là-bas, qui cherche l'histoire d'un chiffre reste ici.
// ============================================================
import { clean } from "../format.js";
import { DIMENSION } from "./dimensionen.js";
import { OHNE_ZAHL, HORIZONT_WORT } from "./lage.js";
import { UEBERGANGEN_TEXT } from "../../modules/unterkunft/pruefung.js";

const txt = (v) => clean(v == null ? "" : String(v));

/** Les trois états d'une provenance. */
export const HERKUNFT_STAND = Object.freeze({
  GEMESSEN: "gemessen", TEILWEISE: "teilweise", NICHT_GEMESSEN: "nicht_gemessen",
});

/** Les natures de chiffre que la maison sait expliquer aujourd'hui. Une
 *  nature inconnue n'est pas devinée : `herkunftVon` rend `null`, et l'écran
 *  n'offre alors aucun bouton « Warum ? ». */
export const HERKUNFT_ART = Object.freeze({
  LAGE_DIMENSION: "lage-dimension",
  LAGE_HORIZONT: "lage-horizont",
  JOSAN_KNOPF: "josan-knopf",
  OPTIMIERBAR: "optimierbar",
  //  07.10.2026 — ELLE S'APPELAIT « unterkunft-faelle », ET CE NOM INVITAIT LA
  //  FAUTE. La fenêtre du Wochenplan a refusé de l'accrocher à son bandeau
  //  « Unterkunft-Fälle », et elle avait raison : ce bandeau-là compte des
  //  personnes sans lit (`fallEinordnen`), pas les cas de la Prüfung. Y poser
  //  `uebergangenGrund` aurait donné une explication qui DÉMENT son chiffre,
  //  exactement ce que ce fichier interdit. Le nom dit donc maintenant son
  //  seul hôte honnête : le compte rendu du tour de la Prüfung
  //  (`laufFassen`), rendu à l'écran de l'Unterkunft-Entscheidung.
  UNTERKUNFT_PRUEFUNG: "unterkunft-pruefung",
  PLAN_IST: "plan-ist",
});

/** La règle qui fabrique chaque nombre, en une phrase, par nature. Clés de
 *  traduction : aucune ne porte de valeur. */
export const HERKUNFT_REGEL = Object.freeze({
  [HERKUNFT_ART.LAGE_DIMENSION]: "Was diese Dimension in der gemeinsamen Warteschlange zählt.",
  [HERKUNFT_ART.LAGE_HORIZONT]: "Die Aufgaben der Warteschlange, nach ihrem Tag oder ihrer Frist geordnet.",
  [HERKUNFT_ART.JOSAN_KNOPF]: "Alle Aufgaben der Warteschlange für dieses Profil, und davon die dringenden.",
  [HERKUNFT_ART.OPTIMIERBAR]: "Schichten, deren Kosten vollständig genug für einen Vergleich sind.",
  [HERKUNFT_ART.UNTERKUNFT_PRUEFUNG]: "Die Fälle der automatischen Prüfung, nach dem Grund geordnet, der sie aufhält.",
  [HERKUNFT_ART.PLAN_IST]: "Der Abstand zwischen geplanter und gemessener Zahl, wenn beide gelesen sind.",
});

/** Pourquoi une provenance ne mesure rien. Clés de traduction. */
export const HERKUNFT_GRUND = Object.freeze({
  KEINE_QUELLE: "Keine Quelle liefert diese Zahl.",
  NICHT_GELESEN: "Die Quelle wurde nicht gelesen.",
  UNBEKANNTE_ART: "Für diese Zahl ist keine Herkunft hinterlegt.",
});

/** Une source, telle qu'on la rend : `gelesen` vaut `true`, `false` ou `null`
 *  (on n'a même pas demandé). Trois états, parce que « pas lu » et « lu et
 *  vide » ne sont pas la même chose. */
const quelle = (name, gelesen, { zahl = null, zeit = null } = {}) =>
  ({ name, gelesen: gelesen === null ? null : !!gelesen, zahl, zeit: zeit || null });

/** Une étape de calcul : une phrase sans nombre, et le nombre à côté. */
const schritt = (text, zahl = null) => ({ text, zahl: zahl == null ? null : zahl });

/** L'état déduit des sources : toutes lues, une partie, aucune. */
function standVon(quellen) {
  const gefragt = quellen.filter((q) => q.gelesen !== null);
  if (!gefragt.length) return HERKUNFT_STAND.NICHT_GEMESSEN;
  const gelesen = gefragt.filter((q) => q.gelesen === true).length;
  if (gelesen === 0) return HERKUNFT_STAND.NICHT_GEMESSEN;
  return gelesen === gefragt.length ? HERKUNFT_STAND.GEMESSEN : HERKUNFT_STAND.TEILWEISE;
}

const fertig = (art, { wert = null, einheit = null, quellen = [], rechnung = [], grund = null }) => {
  const stand = standVon(quellen);
  return {
    art,
    wert: stand === HERKUNFT_STAND.NICHT_GEMESSEN ? null : wert,
    einheit,
    regel: HERKUNFT_REGEL[art] || null,
    quellen,
    rechnung,
    stand,
    grund: stand === HERKUNFT_STAND.NICHT_GEMESSEN ? (grund || HERKUNFT_GRUND.NICHT_GELESEN) : (grund || null),
  };
};

// ------------------------------------------------------------
//  Les natures, une par une
// ------------------------------------------------------------
/** Les sept comptes de la Lage. Le nombre et son motif viennent de
 *  `lageFuer` : on ne refait pas le compte, on dit d'où il sort. */
function vonLageDimension(d) {
  const dim = d && d.dimension ? (typeof d.dimension === "string" ? ((d.lage && Array.isArray(d.lage.dimensionen) ? d.lage.dimensionen : []).find((x) => x && x.id === d.dimension) || null) : d.dimension) : null;   // MOD-SMART 11.11 : l'écran passe l'identifiant — on lit SA ligne dans la Lage
  if (!dim) return null;
  const file = d.lage && typeof d.lage.gelesen === "boolean" ? d.lage.gelesen : null;
  //  BUGS-947/S083-4 — LA KETTE A SA PROPRE SOURCE, ET LA FENÊTRE L'IGNORAIT.
  //  `lageFuer` compte la Kette dans `q.ketten` dès que l'hôte la donne
  //  (lage.js l.141), et retombe sur la file à défaut. La fenêtre « d'où vient
  //  ce nombre » nommait toujours la file, avec le `gelesen` de la file : avec
  //  les chaînes lues mais la file non lue, elle annonçait « nicht gemessen »
  //  et une valeur vide, pendant que la dimension affichait son compte juste à
  //  côté. Un écran qui se contredit lui-même ne s'explique pas.
  const ausFile = [DIMENSION.KOMPASS, DIMENSION.VORSCHAU, DIMENSION.RADAR].includes(dim.id);
  const quellen = [];
  if (ausFile) quellen.push(quelle("Gemeinsame Warteschlange", file, { zahl: dim.zahl }));
  if (dim.id === DIMENSION.KETTE) {
    //  Le mot est celui de la dimension elle-même (`dimensionen.js`), déjà
    //  traduit dans les six langues : aucune clé neuve en dette.
    quellen.push(quelle("Kette", dim.zahl != null, { zahl: dim.zahl }));
  }
  if (dim.id === DIMENSION.ASSISTENT) {
    quellen.push(quelle("Auftragsliste dieses Geräts", dim.zahl != null, { zahl: dim.zahl }));
  }
  if (dim.id === DIMENSION.ZWILLING) quellen.push(quelle("Gespeicherte Varianten", dim.zahl != null, { zahl: dim.zahl }));
  if (dim.id === DIMENSION.ERFAHRUNG) quellen.push(quelle("Gelernte Lektionen", dim.zahl != null, { zahl: dim.zahl }));
  if (!quellen.length) quellen.push(quelle("Quelle dieser Dimension", dim.zahl != null, { zahl: dim.zahl }));
  return fertig(HERKUNFT_ART.LAGE_DIMENSION, {
    wert: dim.zahl, einheit: "Aufgaben",
    quellen,
    rechnung: [schritt("Was diese Dimension in der Warteschlange zählt", dim.zahl)],
    //  LE MOTIF VIENT DE LA LAGE, mot pour mot : elle l'a déjà nommé, et un
    //  second motif écrit ici dirait un jour autre chose qu'elle.
    grund: dim.zahl == null ? (txt(dim.grund) || OHNE_ZAHL.KEINE_QUELLE) : null,
  });
}

/** Un horizon de la Lage : aujourd'hui, cette semaine, ce mois, sans date. */
function vonLageHorizont(d) {
  const h = txt(d && d.horizont);
  const lage = d && d.lage ? d.lage : null;
  if (!h || !lage) return null;
  const gelesen = typeof lage.gelesen === "boolean" ? lage.gelesen : null;
  const zahl = lage.horizontZahlen && Number.isFinite(lage.horizontZahlen[h]) ? lage.horizontZahlen[h] : null;
  return fertig(HERKUNFT_ART.LAGE_HORIZONT, {
    wert: gelesen ? zahl : null, einheit: "Aufgaben",
    quellen: [quelle("Gemeinsame Warteschlange", gelesen, { zahl })],
    rechnung: [
      schritt(HORIZONT_WORT[h] || "Ohne Datum", zahl),
      schritt("Eine überfällige Aufgabe zählt zu heute", null),
    ],
    //  BUGS-947/S082-7 — UNE VALEUR ABSENTE SANS UN MOT. La file lue mais
    //  l'horizon sans nombre (`horizontZahlen` ne le porte pas, ou il n'est pas
    //  fini) donnait `wert: null` ET `grund: null` : la fenêtre montrait un
    //  vide sans dire pourquoi, alors que tout ce fichier existe pour nommer
    //  l'origine d'un nombre. Un nombre qu'on n'a pas porte son motif.
    grund: !gelesen ? OHNE_ZAHL.FILE_NICHT_GELESEN
      : (zahl == null ? OHNE_ZAHL.KEINE_QUELLE : null),
  });
}

/** La pastille du bouton Josan. */
function vonJosanKnopf(d) {
  const z = d && d.zahl ? d.zahl : null;
  if (!z) return null;
  const gelesen = typeof z.gelesen === "boolean" ? z.gelesen : null;
  return fertig(HERKUNFT_ART.JOSAN_KNOPF, {
    wert: z.zahl, einheit: "Aufgaben",
    quellen: [quelle("Gemeinsame Warteschlange", gelesen, { zahl: z.zahl })],
    rechnung: [
      schritt("Aufgaben für dieses Profil", z.zahl),
      schritt("Davon dringend", z.dringend),
    ],
    grund: gelesen ? null : OHNE_ZAHL.FILE_NICHT_GELESEN,
  });
}

/** Le bandeau « Optimierbar » du Planungsassistent : combien de Schichten se
 *  comparent, et ce qui empêche les autres — lu sur `reparaturenListe`, qui
 *  est le vrai produit, parce qu'une cause se répare et un total non. */
function vonOptimierbar(d) {
  const o = d && d.optimierbar ? d.optimierbar : null;
  if (!o) return null;
  const reparaturen = Array.isArray(d.reparaturen) ? d.reparaturen : [];
  const gelesen = Number.isFinite(o.gesamt) && o.gesamt > 0 ? true : (o.gesamt === 0 ? true : null);
  const bewertbar = Array.isArray(o.bewertbar) ? o.bewertbar.length : null;
  return fertig(HERKUNFT_ART.OPTIMIERBAR, {
    wert: bewertbar, einheit: "Schichten",
    quellen: [
      quelle("Kosten der Schichten", gelesen, { zahl: o.gesamt == null ? null : o.gesamt }),
    ],
    rechnung: [
      schritt("Geprüfte Schichten", o.gesamt == null ? null : o.gesamt),
      schritt("Davon vergleichbar", bewertbar),
      //  Chaque cause de réparation, avec SON compte. Le texte vient de la
      //  maison (`name`, `grund`) et le nombre voyage à côté.
      ...reparaturen.map((r) => schritt(`${txt(r.name)}: ${txt(r.grund)}`, Number.isFinite(r.anzahl) ? r.anzahl : null)),
    ],
    grund: gelesen === null ? HERKUNFT_GRUND.KEINE_QUELLE : null,
  });
}

/**
 *  LE TOUR DE LA PRÜFUNG DE L'UNTERKUNFT, et lui seul.
 *
 *  On lui passe `{ lauf }`, le compte rendu que `laufFassen` a déjà fait : ses
 *  cas comptés, ses prémisses lues ou non, et son `bericht`, où chaque cause
 *  porte DÉJÀ son libellé (`UEBERGANGEN_TEXT`) et son compte. On ne recompte
 *  rien et on ne retraduit rien : la cause affichée ici est celle que l'écran
 *  affiche à la ligne voisine, au caractère près.
 *
 *  `gruende` reste accepté pour un appelant qui n'aurait que des comptes bruts
 *  par clé de cause ; dans ce cas, et dans ce cas seulement, les libellés sont
 *  pris dans `UEBERGANGEN_TEXT`.
 */
function vonUnterkunftPruefung(d) {
  const lauf = d && d.lauf && typeof d.lauf === "object" ? d.lauf : null;
  const gruende = d && d.gruende && typeof d.gruende === "object" ? d.gruende : null;
  if (!lauf && !gruende) return null;

  const gelesen = lauf ? !!lauf.gelesen : true;
  const faelle = lauf && Number.isFinite(lauf.faelle) ? lauf.faelle : null;
  const zeilen = lauf
    ? (Array.isArray(lauf.bericht) ? lauf.bericht : []).map((b) => schritt(txt(b.text) || txt(b.grund), b.anzahl))
    : Object.keys(gruende).map((g) => schritt(UEBERGANGEN_TEXT[g] || g, gruende[g]));

  return fertig(HERKUNFT_ART.UNTERKUNFT_PRUEFUNG, {
    wert: gelesen ? faelle : null, einheit: "Fälle",
    quellen: [quelle("Automatische Prüfung der Unterkunft", gelesen, { zahl: faelle, zeit: lauf ? lauf.am : null })],
    rechnung: [schritt("Geprüfte Fälle", faelle), ...zeilen],
    //  Les prémisses manquantes sont le vrai motif quand le tour n'a rien pu
    //  juger : elles sont nommées par la Prüfung, on les reprend telles quelles.
    grund: gelesen ? null
      : (lauf && Array.isArray(lauf.fehlt) && lauf.fehlt.length
        ? lauf.fehlt.join(", ") : HERKUNFT_GRUND.NICHT_GELESEN),
  });
}

/** Le bandeau « Plan / Ist » : l'écart, et pourquoi il n'existe pas quand il
 *  n'existe pas. Les quatre motifs sont ceux d'`achsenAbweichung`. */
const PLAN_IST_GRUND = Object.freeze({
  beides_unbekannt: "Weder Prognose noch Messung wurden gelesen.",
  keine_prognose: "Es gibt keine Prognose, mit der sich die Messung vergleichen ließe.",
  keine_messung: "Es wurde noch nichts gemessen.",
});

function vonPlanIst(d) {
  const a = d && d.abweichung ? d.abweichung : null;
  if (!a) return null;
  const planGelesen = a.plan != null;
  const istGelesen = a.ist != null;
  return fertig(HERKUNFT_ART.PLAN_IST, {
    wert: a.differenz, einheit: txt(d.einheit) || null,
    quellen: [
      quelle("Planung", planGelesen, { zahl: a.plan }),
      quelle("Messung", istGelesen, { zahl: a.ist }),
    ],
    rechnung: [
      schritt("Geplant", a.plan),
      schritt("Gemessen", a.ist),
      schritt("Abstand", a.differenz),
    ],
    grund: a.vergleichbar === false ? (PLAN_IST_GRUND[txt(a.grund)] || HERKUNFT_GRUND.NICHT_GELESEN) : null,
  });
}

/**
 *  LA PROVENANCE D'UN CHIFFRE.
 *
 *  @param art    une valeur de `HERKUNFT_ART`.
 *  @param daten  ce que les fonctions de la maison ont déjà rendu. Rien n'est
 *                recalculé ici : si la donnée n'est pas passée, la provenance
 *                le dit au lieu d'aller la chercher elle-même.
 *  @returns la provenance, ou `null` pour une nature inconnue — et l'écran
 *           n'offre alors aucun bouton « Warum ? », au lieu d'en offrir un qui
 *           ouvrirait du vide.
 */
export function herkunftVon(art, daten = {}) {
  switch (txt(art)) {
    case HERKUNFT_ART.LAGE_DIMENSION: return vonLageDimension(daten);
    case HERKUNFT_ART.LAGE_HORIZONT: return vonLageHorizont(daten);
    case HERKUNFT_ART.JOSAN_KNOPF: return vonJosanKnopf(daten);
    case HERKUNFT_ART.OPTIMIERBAR: return vonOptimierbar(daten);
    case HERKUNFT_ART.UNTERKUNFT_PRUEFUNG: return vonUnterkunftPruefung(daten);
    case HERKUNFT_ART.PLAN_IST: return vonPlanIst(daten);
    default: return null;
  }
}

/** Les sources qui n'ont pas répondu, pour que l'écran les nomme sans les
 *  chercher lui-même. */
export const fehlendeQuellen = (h) =>
  (h && Array.isArray(h.quellen) ? h.quellen : []).filter((q) => q.gelesen !== true);
