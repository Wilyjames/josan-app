// ============================================================
//  BÜRO-KALENDER — LA SAISIE PAR EXCEPTION (Wortlaut 227, update 17 bis).
//
//  CE QUE PROPRIETAIRE A DIT, le 29.09.2026, à la suite de la clause 226 :
//  « pour erfassen les heures des mitarbeiter qui travaillent au bureau,
//    pour le confort du lohn manager une autre option doit pouvoir lui être
//    proposée […] un panel visuel à sa disposition où il choisit plutôt les
//    jours où le mitarbeiter qui travaille au büro n'était pas là. »
//
//  CE QUE CE FICHIER EST. La logique PURE de cette seconde option : le mois
//  d'un salarié de bureau, un jour par case, prérempli par la règle de son
//  contrat (`bueroSoll`) et par les jours fériés de la maison. Il ne lit
//  aucun magasin, n'écrit nulle part, ne connaît ni React ni le réseau : on
//  lui donne quatre listes, il rend un calendrier ; on lui rend le calendrier,
//  il dit quelles écritures `state:buero` la validation poserait.
//
//  CE QU'IL N'EST PAS, ET C'EST LE POINT. Ce n'est PAS une seconde autorité
//  sur la paie du bureau. Rien ne compte avant la validation explicite du
//  mois, et cette validation est celle qui existe déjà — `bueroRepository`,
//  ses gardes de droit, son verrou de mois clos, sa `freigabeSperre`, son
//  Verlauf. Le calendrier PROPOSE ; la porte d'hier écrit. C'est pour cela
//  que l'égalité avec la saisie jour par jour est prouvable, et prouvée.
//
//  LES TROIS RÈGLES QUI TIENNENT TOUT LE RESTE
//
//  ① UNE ABSENCE N'ÉCRIT RIEN. Un jour d'Urlaub, de Krank, de férié ou de
//     congé sans solde ne produit AUCUNE ligne `state:buero`. Ce n'est pas
//     une économie : c'est le n°143 et le n°111. Le Nachweis fabrique déjà
//     ces journées depuis les Anträge approuvés et depuis la liste 🎌
//     (`nachweis.js#kategorienAusDaten`), et `einTagEineKategorie` fait
//     gagner « Büro » sur « Urlaub » (`KATEGORIE_VORRANG`). Une ligne Büro
//     posée sur un jour d'Urlaub AVALERAIT donc l'Urlaub du bulletin, et le
//     même jour serait payé deux fois, une fois comme travail et une fois
//     comme congé. Le calendrier n'écrit que ce qui a été TRAVAILLÉ.
//
//  ② AUCUNE HEURE N'EST INVENTÉE. Les heures d'un jour « nach Vertrag »
//     viennent de `bueroSoll(konfigMa)`, jamais d'ailleurs : `stundenTag`
//     s'il est réglé, sinon `stundenWoche / 5` — cinq, parce que la maison
//     définit déjà le Werktag comme lundi à vendredi (`kategorienAusDaten`
//     saute getDay() 0 et 6), et diviser une semaine par ses propres jours
//     ouvrés n'est pas une règle neuve. Un contrat qui ne dit QUE des heures
//     par MOIS ne donne pas d'heures par jour : il faudrait un diviseur, et
//     un diviseur choisi ici serait une règle de paie posée en silence. Ces
//     jours-là valent `stunden: null`, le calendrier le NOMME dans `fehlt`,
//     l'écran désactive sa porte et dit pourquoi. Jamais un 8 par défaut.
//
//  ③ UNE ENTRÉE SAISIE À LA MAIN N'EST JAMAIS ÉCRASÉE. Un jour qui porte
//     déjà une écriture vaut `erfasst` : le calendrier la MONTRE, la compte,
//     et refuse le clic dessus en nommant son refus. La première option et
//     la seconde travaillent sur le même magasin ; celle qui arrive après ne
//     défait pas le travail de celle qui était là.
//
//  Fixtures des bancs : INVENTÉES (Sabine Bürovoll, Mert Halbtag…), aucune
//  donnée réelle. Banc : src/modules/lohn/__tests__/z5-buero-kalender.test.js
// ============================================================
import { tt } from "../../i18n.js";
import { isoDay } from "../../lib/dates.js"; import { feiertageFuerJahr } from "../../lib/lohn.js";
import { antragDerFiche } from "./lohnGruppeKategorien.js"; import { abwesenheitInKraft } from "../abwesenheit/regeln.js";
// L'autorité des heures prévues du bureau est `bueroSoll`, et elle est
// UNIQUE : ce fichier la lit, il ne la recopie pas (Bloc 15).
import { bueroSoll, BUERO_QUELLEN, bueroImArbeitsverhaeltnis } from "./buero.js";

/** Les cinq exceptions que le Lohn-Manager pose d'un clic (clause 227). */
export const AUSNAHME_ARTEN = ["urlaub", "krank", "unbezahlt", "feiertag", "sonstiges"];

/** Celles dont le NOM ne dit pas la raison exigent un motif écrit. « Urlaub »,
 *  « Krank » et « Feiertag » se suffisent ; « unbezahlt » retire de l'argent
 *  et « sonstiges » ne dit rien du tout — ces deux-là s'expliquent. */
export const GRUND_PFLICHT = ["unbezahlt", "sonstiges"];

/** Les arts qu'une case peut porter, exceptions comprises. */
export const TAG_ARTEN = ["nach_vertrag", "erfasst", "frei", ...AUSNAHME_ARTEN];

/** D'où vient l'art d'une case — jamais un défaut muet, toujours une source
 *  nommée que l'écran affiche à côté du chiffre. */
export const TAG_QUELLEN = ["vertrag", "feiertag", "antrag", "erfasst", "kalender", "klick"];

/** La source d'une écriture posée par la validation du mois. Elle n'est pas
 *  déclarée ici : elle est celle que la PORTE accepte (`buero.js`), et une
 *  seconde liste qui dériverait de la première serait un mensonge en attente. */
export const EINTRAG_QUELLEN = BUERO_QUELLEN;

// ------------------------------------------------------------
//  LE VOCABULAIRE D'UNE CASE, EN UN SEUL ENDROIT.
//
//  Un même mot pour la case, pour la légende et pour la question posée
//  avant un clic — trois surfaces qui ne peuvent plus diverger. Il vit ici
//  et non dans l'écran pour deux raisons : le rafraîchissement à chaud veut
//  qu'un fichier de composant n'exporte que des composants, et un banc peut
//  lire cette table sans monter React.
//
//  ATTENTION, PIÈGE CONNU : ces mots passent par `tt()` sur une EXPRESSION
//  (`tt(ART_LABEL[t.art])`), et le garde `i18n.coverage` ne lit que les
//  `tt("littéral")`. Aucune garde générale ne verrait donc un mot qui
//  manque aux cinq langues. Le banc de cet écran le vérifie lui-même, mot
//  par mot, langue par langue.
// ------------------------------------------------------------
export const ART_LABEL = {
  nach_vertrag: "nach Vertrag", erfasst: "erfasst", frei: "frei",
  urlaub: "Urlaub", krank: "Krank", unbezahlt: "Unbezahlt",
  feiertag: "Feiertag", sonstiges: "Sonstiges",
};
export const QUELLE_LABEL = {
  vertrag: "aus dem Vertrag", feiertag: "Feiertag des Hauses",
  antrag: "aus dem Antrag", erfasst: "von Hand erfasst",
  klick: "geklickt", kalender: "",
};
/** Les cases de la légende, dans l'ordre où elles se lisent. « frei » n'y
 *  est pas : un jour non ouvré n'est pas un état qu'on choisit. */
export const LEGENDE = ["nach_vertrag", "erfasst", "feiertag", "urlaub", "krank", "unbezahlt", "sonstiges"];

const MONAT_RE = /^\d{4}-(0[1-9]|1[0-2])$/;
const r2 = (x) => Math.round((+x || 0) * 100) / 100;

/** Werktag au sens de la maison : lundi à vendredi. Même définition que
 *  `nachweis.js#kategorienAusDaten`, qui saute getDay() 0 et 6. */
const istWerktag = (d) => d.getDay() !== 0 && d.getDay() !== 6;

/** Les jours d'un mois, du 1er au dernier, en ISO. */
function tageDesMonats(monat) {
  const [y, m] = String(monat).split("-").map(Number);
  const out = [];
  for (let d = new Date(y, m - 1, 1); d.getMonth() === m - 1; d.setDate(d.getDate() + 1)) {
    out.push({ iso: isoDay(d), wochentag: d.getDay(), werktag: istWerktag(d) });
  }
  return out;
}

/** Les heures d'UN jour « nach Vertrag », et d'où elles viennent.
 *  `null` quand le contrat ne les dit pas — voir la règle ② de l'en-tête. */
export function sollProTag(konfigMa) {
  const s = bueroSoll(konfigMa);
  if (s.tag != null) return { proTag: r2(s.tag), quelle: "tag", soll: s };
  if (s.woche != null) return { proTag: r2(s.woche / 5), quelle: "woche", soll: s };
  return { proTag: null, quelle: null, soll: s };
}

/** Les jours d'absence que les Anträge APPROUVÉS posent d'office, par date.
 *  Mêmes filtres que `nachweis.js#kategorienAusDaten` (genehmigt, typ, nom,
 *  Werktage) : la proposition du calendrier ne peut pas dire autre chose que
 *  ce que le bulletin fabriquera. n°111 : Krank l'emporte sur Urlaub le jour
 *  où les deux tombent, exactement comme `KATEGORIE_VORRANG`. */
export function antragTage(antraege, ma, monat, sd = null) {
  const je = new Map();
  for (const a of antraege || []) {
    if (!a || !abwesenheitInKraft(a)) continue;   // 27.10.2026 (F8) : archivée = hors vigueur
    if (!antragDerFiche(a, ma, sd)) continue;   // P7-LOHN : sous lohn:gruppe_maid_1122, un homonyme ne pose plus son Urlaub ici ; AUS = le nom, comme hier
    const art = a.typ === "krank" ? "krank" : a.typ === "urlaub" ? "urlaub" : null;
    if (!art) continue;
    const ende = String(a.bis || a.von || "");
    if (!a.von) continue;
    for (let d = new Date(String(a.von) + "T00:00:00"); !isNaN(d) && isoDay(d) <= ende; d.setDate(d.getDate() + 1)) {
      if (!istWerktag(d)) continue;
      const iso = isoDay(d);
      if (iso.slice(0, 7) !== monat) continue;
      if (je.get(iso) === "krank") continue;       // n°111 : Krank ne cède pas
      je.set(iso, art);
    }
  }
  return je;
}

// ============================================================
//  LA PROPOSITION DU MOIS
// ============================================================
/**
 *  Le mois d'un salarié de bureau, un jour par case.
 *
 *  @param ma        le Mitarbeiter (Stammdaten) — obligatoire
 *  @param konfigMa  ses Büro-Konditionen (`state:buerokonfig`[maId])
 *  @param monat     « JJJJ-MM »
 *  @param feiertage la liste 🎌 de la maison (`sd.zuschlaege.feiertage`)
 *  @param antraege  `state:antraege` (Urlaub/Krank déjà approuvés)
 *  @param vorhandene les écritures `state:buero` VIVANTES déjà en place
 */
export function kalenderVorschlag({ ma, konfigMa = null, monat, feiertage = [],
  antraege = [], vorhandene = [], sd = null } = {}) {
  if (!ma || !ma.id) throw new Error(tt("Mitarbeiter wählen"));
  if (!MONAT_RE.test(String(monat || ""))) throw new Error(tt("Monat fehlt (JJJJ-MM)"));

  const { proTag, quelle: sollQuelle, soll } = sollProTag(konfigMa);
  // c-lohn1 (11.11.2026) : la liste 🎌 de la maison ne porte que les années qu'on y a saisies ; le Nachweis
  // la complète par `feiertageFuerJahr` (nachweis.js). Le calendrier lisait la liste brute : le 01.01.2027
  // sortait « nach Vertrag » ici et « Feiertag » sur le bulletin. Même lecture des deux côtés (règle ① de l'en-tête).
  const feierSet = new Set(feiertageFuerJahr(feiertage, Number(String(monat).slice(0, 4)), sd).map((f) => String(f || "")));
  const antrag = antragTage(antraege, ma, monat, sd);

  // Les écritures déjà posées sur ce mois, par date. Plusieurs le même jour
  // est possible (deux demi-journées saisies à la main) : on les garde
  // TOUTES, sans en fondre aucune — le total du jour est leur somme.
  const bestehendJe = new Map();
  for (const e of vorhandene || []) {
    if (!e || e.geloescht) continue;
    if (String(e.maId || "") !== String(ma.id)) continue;
    const iso = String(e.datum || "");
    if (iso.slice(0, 7) !== monat) continue;
    if (!bestehendJe.has(iso)) bestehendJe.set(iso, []);
    bestehendJe.get(iso).push(e);
  }

  const tage = tageDesMonats(monat).map((t) => {
    const bestehend = bestehendJe.get(t.iso) || [];
    let art, quelle, stunden;
    if (bestehend.length) {
      art = "erfasst"; quelle = "erfasst";
      stunden = r2(bestehend.reduce((s, e) => s + (+e.stunden || 0), 0));
    } else if (!t.werktag) {
      art = "frei"; quelle = "kalender"; stunden = 0;
    } else if (!bueroImArbeitsverhaeltnis(ma, t.iso)) {   // 06.11.2026 · AUDIT L-M2 (décision A, point 7) : avant l'Eintritt / après l'Austritt, rien « nach Vertrag »
      art = "frei"; quelle = "ausserhalb_vertrag"; stunden = 0;
    } else if (feierSet.has(t.iso)) {
      art = "feiertag"; quelle = "feiertag"; stunden = 0;
    } else if (antrag.has(t.iso)) {
      art = antrag.get(t.iso); quelle = "antrag"; stunden = 0;
    } else {
      art = "nach_vertrag"; quelle = "vertrag"; stunden = proTag;
    }
    const vorschlag = { art, quelle, stunden, halb: false, grund: "" };
    return {
      datum: t.iso, wochentag: t.wochentag, werktag: t.werktag,
      art, quelle, stunden, halb: false, grund: "",
      bestehend, vorschlag,
      // Le jour où le contrat ne dit rien, la case le PORTE : l'écran n'a
      // pas à le redécouvrir, et personne ne lit un 0 pour un inconnu.
      sollFehlt: art === "nach_vertrag" && stunden == null,
    };
  });

  // CE QUI MANQUE SE NOMME. Une liste vide veut dire « rien ne manque » ;
  // elle ne veut jamais dire « on n'a pas regardé ».
  const fehlt = [];
  if (proTag == null && tage.some((t) => t.art === "nach_vertrag")) {
    fehlt.push({ was: "soll_pro_tag",
      text: tt("Soll-Stunden je Tag oder je Woche sind für diesen Mitarbeiter nicht hinterlegt — der Kalender erfindet keine Stunden.") });
  }
  return { monat, maId: ma.id, name: ma.name || "",
    soll: { ...soll, proTag, quelle: sollQuelle }, tage, fehlt };
}

// ============================================================
//  LE CLIC — UNE EXCEPTION SE POSE, ET ELLE SE REPREND
// ============================================================
const tagIndex = (kalender, datum) =>
  ((kalender && kalender.tage) || []).findIndex((t) => t.datum === String(datum));

/**
 *  Pose (ou retire) une exception sur UNE case. Fonction pure : le calendrier
 *  d'entrée n'est pas modifié, un neuf est rendu.
 *
 *  `art === null` remet la case sur sa PROPOSITION d'origine — ce qui rend le
 *  clic réversible sans relire les magasins.
 */
export function ausnahmeSetzen(kalender, datum, art, { halb = false, grund = "" } = {}) {
  const i = tagIndex(kalender, datum);
  if (i < 0) throw new Error(tt("Dieser Tag gehört nicht zu diesem Monat"));
  const alt = kalender.tage[i];
  if (alt.bestehend && alt.bestehend.length)
    throw new Error(tt("Dieser Tag ist von Hand erfasst — der Kalender überschreibt ihn nicht."));
  if (!alt.werktag)
    throw new Error(tt("Ein freier Tag trägt keine Ausnahme"));

  let neu;
  if (art == null) {
    neu = { ...alt, ...alt.vorschlag };
  } else {
    if (!AUSNAHME_ARTEN.includes(art)) throw new Error(tt("Unbekannte Ausnahme"));
    const motif = String(grund || "").trim();
    if (GRUND_PFLICHT.includes(art) && !motif) throw new Error(tt("Grund ist Pflicht"));
    // Une demi-journée est une journée COUPÉE EN DEUX : sans heures de
    // contrat, il n'y a rien à couper, et la moitié d'un inconnu reste
    // inconnue. On refuse plutôt que d'inventer.
    if (halb && alt.vorschlag.stunden == null)
      throw new Error(tt("Halber Tag ohne hinterlegte Soll-Stunden nicht möglich"));
    neu = { ...alt, art, quelle: "klick", halb: !!halb, grund: motif,
      stunden: halb ? r2(alt.vorschlag.stunden / 2) : 0 };
  }
  neu.sollFehlt = neu.art === "nach_vertrag" && neu.stunden == null;
  const tage = kalender.tage.slice();
  tage[i] = neu;
  return { ...kalender, tage };
}

/** Le repère du clavier : la case qu'une touche vise depuis la case courante.
 *  Rendu séparément parce qu'un geste se mesure par son EFFET — ici, la case
 *  atteinte — et non par l'écouteur qui l'a reçu. */
export function tastaturZiel(kalender, datum, taste) {
  const tage = (kalender && kalender.tage) || [];
  if (!tage.length) return null;
  const i = tagIndex(kalender, datum);
  const pas = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[taste];
  if (pas == null) return null;
  if (i < 0) return tage[0].datum;
  const j = i + pas;
  // Le mois est une fin de course, pas un anneau : on ne saute pas au mois
  // suivant par une flèche, et on ne quitte pas la case si on est au bord.
  if (j < 0 || j >= tage.length) return tage[i].datum;
  return tage[j].datum;
}

// ============================================================
//  CE QUE LA VALIDATION POSERAIT
// ============================================================
/**
 *  Les écritures `state:buero` que « Monat übernehmen » poserait, dans
 *  l'ordre des jours. Chacune porte sa `quelle` — la source est VISIBLE,
 *  jamais devinée :
 *    · `nach_vertrag` — la journée pleine du contrat ;
 *    · `ausnahme`     — la demi-journée qui reste travaillée après un clic ;
 *    · `manuell`      — l'écriture qui était DÉJÀ là ; `bestehend` porte son
 *                       id, et l'appelant ne la réécrit pas.
 *  Une absence pleine ne rend RIEN (règle ① de l'en-tête).
 *
 *  Lance plutôt que de rendre un mois à trous : un jour « nach Vertrag » sans
 *  heures de contrat ferait écrire la moitié d'un mois en silence.
 */
export function eintraegeAus(kalender) {
  const out = [];
  for (const t of (kalender && kalender.tage) || []) {
    if (t.bestehend && t.bestehend.length) {
      for (const e of t.bestehend) {
        out.push({ maId: kalender.maId, datum: t.datum, von: e.von || "", bis: e.bis || "",
          stunden: +e.stunden || 0, notiz: e.notiz || "", quelle: "manuell", bestehend: e.id || null });
      }
      continue;
    }
    if (t.art === "nach_vertrag") {
      if (t.stunden == null)
        throw new Error(tt("Soll-Stunden je Tag oder je Woche sind für diesen Mitarbeiter nicht hinterlegt — der Kalender erfindet keine Stunden."));
      out.push({ maId: kalender.maId, datum: t.datum, von: "", bis: "",
        stunden: r2(t.stunden), notiz: "", quelle: "nach_vertrag", bestehend: null });
      continue;
    }
    // Une exception à la demi-journée laisse une moitié TRAVAILLÉE : elle
    // s'écrit, et elle dit d'où elle vient. L'autre moitié est une absence,
    // et une absence n'écrit rien.
    if (t.halb && AUSNAHME_ARTEN.includes(t.art)) {
      if (t.stunden == null || !(t.stunden > 0)) continue;
      out.push({ maId: kalender.maId, datum: t.datum, von: "", bis: "",
        stunden: r2(t.stunden), notiz: t.grund || "", quelle: "ausnahme", bestehend: null });
    }
  }
  return out;
}

/**
 *  LES CLICS QUI SURVIVENT À UNE REPRISE, ET POURQUOI IL EN SURVIT.
 *
 *  Le piège est exact, et il coûte de l'argent. Une absence pleine n'écrit
 *  AUCUNE ligne (règle ① de l'en-tête). Si la reprise vidait les clics, les
 *  trois jours qu'on venait de déclarer « Krank » redeviendraient, à la
 *  seconde même, des journées « nach Vertrag » de huit heures — et la porte
 *  rouvrirait sur elles. Le second « Monat übernehmen » paierait trois jours
 *  de maladie comme des jours de bureau.
 *
 *  Ne se retire donc que ce qui a été CONSOMMÉ : les demi-journées dont
 *  l'écriture est vraiment entrée dans le magasin — celles-là valent
 *  désormais `erfasst`, et les reposer serait refusé. Une écriture qui a
 *  échoué ne consomme rien : son clic reste, parce que le magasin n'a rien
 *  reçu et que l'écran n'a rien à oublier.
 *
 *  @param klicks      `{ [datum]: { art, halb, grund } }` — les clics de la session
 *  @param geschrieben les dates dont l'écriture est ENTRÉE (Set ou tableau)
 */
export function klicksNachUebernahme(klicks, geschrieben) {
  const ein = geschrieben instanceof Set ? geschrieben : new Set(geschrieben || []);
  const reste = {};
  for (const [datum, a] of Object.entries(klicks || {})) if (!ein.has(datum)) reste[datum] = a;
  return reste;
}

/** Le compte du mois, pour l'écran : ce qui s'écrira, ce qui était déjà là,
 *  ce qui ne compte pas. Aucune de ces valeurs n'est un défaut : chacune est
 *  comptée sur les cases, et `stundenNeu` reste `null` tant qu'une seule
 *  journée « nach Vertrag » ignore ses heures. */
export function kalenderBilanz(kalender) {
  const b = { nachVertrag: 0, ausnahmen: 0, halbe: 0, erfasst: 0, frei: 0,
    feiertage: 0, antraege: 0, stundenNeu: 0, stundenErfasst: 0, unbekannt: 0 };
  for (const t of (kalender && kalender.tage) || []) {
    if (t.bestehend && t.bestehend.length) {
      b.erfasst++; b.stundenErfasst = r2(b.stundenErfasst + (+t.stunden || 0)); continue;
    }
    if (t.art === "frei") { b.frei++; continue; }
    if (t.art === "nach_vertrag") {
      b.nachVertrag++;
      if (t.stunden == null) b.unbekannt++;
      else b.stundenNeu = r2(b.stundenNeu + t.stunden);
      continue;
    }
    if (t.quelle === "feiertag") b.feiertage++;
    else if (t.quelle === "antrag") b.antraege++;
    else b.ausnahmen++;
    if (t.halb) { b.halbe++; b.stundenNeu = r2(b.stundenNeu + (+t.stunden || 0)); }
  }
  if (b.unbekannt) b.stundenNeu = null;   // un total à trous n'est pas un total
  return b;
}
