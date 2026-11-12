// ============================================================
//  S1 — LA COUVERTURE D'UNE OBLIGATION, ET SES SEPT RÉSULTATS.
//
//  CE QUI FAIT FOI. `docs/KONZEPT-JOSAN-ENTREPRISE-VIVANTE-2026-09-30.md`,
//  VERSION 1 (Wortlaut 274), §5. Les sept résultats sont une LISTE FERMÉE, et
//  ce fichier porte leurs sept libellés MOT POUR MOT, tels que le §5 les écrit.
//  Un huitième résultat serait un jugement que personne n'a posé.
//
//    Couvert                       — les preuves acceptées satisfont tout le
//                                    périmètre connu
//    Partiellement couvert         — des jours, signatures ou éléments précis
//                                    restent à établir
//    Manquant                      — une obligation applicable est connue et la
//                                    recherche complète autorisée n'a trouvé
//                                    aucune preuve admissible
//    À vérifier                    — une pièce existe mais son contrôle
//                                    nécessaire reste ouvert
//    Échu ou pas encore valable    — la validité ne couvre pas la période du
//                                    besoin
//    Refusé ou en conflit          — une décision motivée ou des faits
//                                    contradictoires empêchent l'utilisation
//    Non évalué                    — une règle, une source ou une donnée
//                                    nécessaire n'est pas disponible
//
//  ────────────────────────────────────────────────────────────────────
//  LES QUATRE PHRASES DU §5 QUI COMMANDENT CE FICHIER.
//
//  ① « Une source inaccessible n'établit pas un manque. » `nachweise === null`
//     rend « Non évalué », JAMAIS « Manquant ». Et une liste reçue avec
//     `vollstaendig: false` ne vaut pas davantage : une recherche incomplète ne
//     prouve pas une absence. C'est la seule façon d'empêcher le faux manque
//     de revenir par un autre appelant.
//
//  ② « Manquant : … la recherche complète AUTORISÉE n'a trouvé aucune preuve
//     admissible. » Le mot « autorisée » est dans le texte : un appelant qui
//     n'a pas le droit de lire une source ne produit pas un manque, il produit
//     un non-évalué. `{ liste: [], vollstaendig: true }` est donc une
//     AFFIRMATION de l'appelant, et `[]` nu la vaut — la maison tient déjà
//     `null ≠ []` partout, et c'est ce contrat-là qui porte la différence.
//
//  ③ « Une exception autorisée conserve son motif, sa portée, son auteur et sa
//     durée. Elle peut permettre un geste lorsque la règle le prévoit ; elle ne
//     transforme JAMAIS une preuve absente en preuve reçue. » Une exception ne
//     change donc pas le résultat : elle ouvre `gesteErlaubt` et reste à côté
//     du résultat, qui continue de dire « Manquant ». Les quatre champs sont
//     EXIGÉS : une exception sans motif, sans portée, sans auteur ou sans durée
//     n'en est pas une et ne compte pas.
//
//  ④ « Un score global montre son périmètre, ses inconnues et ses blocages ;
//     une exigence bloquante ne disparaît pas derrière un bon pourcentage. »
//     `deckungsScore` porte `blockierend` SÉPARÉMENT, et son `anteil` ne mêle
//     jamais un inconnu à un fait : il se calcule sur la population ÉVALUÉE,
//     il dit son dénominateur, et il vaut `null` quand rien n'a été évalué.
//
//  ────────────────────────────────────────────────────────────────────
//  LA DOMINANCE, ÉCRITE UNE FOIS POUR QUE PERSONNE NE LA DEVINE. Quand une
//  obligation se découpe en parties (les jours d'une prestation, les signatures
//  d'un modèle), chaque partie reçoit son propre résultat, puis l'ensemble
//  prend le PIRE au sens de l'ignorance d'abord, du fait ensuite :
//
//    Non évalué > Refusé ou en conflit > Échu > À vérifier > (couverture)
//
//  Un inconnu ne se cache donc pas derrière un « partiellement couvert ». Le
//  détail par partie reste lisible dans `teile` : l'ensemble dit « Non évalué »
//  et les quatre jours établis restent visibles un par un.
//
//  CE FICHIER EST PUR : aucune I/O, aucun React, aucun `Date.now()` implicite.
// ============================================================
import { NICHT_GEMESSEN } from "../entscheidungen.js";
import { berlinTag } from "../dates.js";
import { PFLICHT_ART, FAELLIG_NACHHER } from "./registre.js";
import { scheinTitelPasst } from "./scheinTitel.js";
import { ERWARTUNG_STAND } from "../../modules/ln/postfach.js";

const txt = (v) => String(v == null ? "" : v).trim();
const iso = (v) => txt(v).slice(0, 10);
const gross = (v) => txt(v).toUpperCase();

// ------------------------------------------------------------
//  ① LES SEPT RÉSULTATS.
// ------------------------------------------------------------

/** Les codes stables. Ce sont EUX que le code compare : un libellé comparé
 *  casserait au premier mot déplacé. */
export const DECKUNG = Object.freeze({
  GEDECKT: "gedeckt",
  TEILWEISE: "teilweise_gedeckt",
  FEHLT: "fehlt",
  ZU_PRUEFEN: "zu_pruefen",
  ABGELAUFEN: "abgelaufen_oder_noch_nicht_gueltig",
  ABGELEHNT: "abgelehnt_oder_im_konflikt",
  NICHT_BEWERTET: "nicht_bewertet",
});
export const DECKUNG_ERGEBNISSE = Object.freeze(Object.values(DECKUNG));

/** LES SEPT MOTS DU §5, MOT POUR MOT. Un banc les compare au concept ; les
 *  déplacer d'une lettre rougit. L'écran, lui, affiche sa propre phrase
 *  allemande traduite en six langues : le Wortlaut du concept est la RÈGLE,
 *  pas le texte d'un bouton. */
export const DECKUNG_WORTLAUT = Object.freeze({
  [DECKUNG.GEDECKT]: "Couvert",
  [DECKUNG.TEILWEISE]: "Partiellement couvert",
  [DECKUNG.FEHLT]: "Manquant",
  [DECKUNG.ZU_PRUEFEN]: "À vérifier",
  [DECKUNG.ABGELAUFEN]: "Échu ou pas encore valable",
  [DECKUNG.ABGELEHNT]: "Refusé ou en conflit",
  [DECKUNG.NICHT_BEWERTET]: "Non évalué",
});

/** La phrase allemande de l'écran, par résultat. Clé de `tt()` : elle entre
 *  dans `i18n.auto.js` en cinq traductions, et jamais un nombre ni un nom ne
 *  s'y glisse (sinon ce n'est plus une clé). */
export const DECKUNG_SATZ = Object.freeze({
  [DECKUNG.GEDECKT]: "Gedeckt: die angenommenen Nachweise erfüllen den bekannten Umfang.",
  [DECKUNG.TEILWEISE]: "Teilweise gedeckt: einzelne Tage, Unterschriften oder Teile fehlen noch.",
  [DECKUNG.FEHLT]: "Fehlt: die erlaubte vollständige Suche hat keinen zulässigen Nachweis gefunden.",
  [DECKUNG.ZU_PRUEFEN]: "Zu prüfen: ein Nachweis liegt vor, seine Kontrolle ist noch offen.",
  [DECKUNG.ABGELAUFEN]: "Abgelaufen oder noch nicht gültig: die Geltung deckt den Bedarfszeitraum nicht.",
  [DECKUNG.ABGELEHNT]: "Abgelehnt oder im Konflikt: eine begründete Entscheidung oder widersprüchliche Tatsachen verhindern die Verwendung.",
  [DECKUNG.NICHT_BEWERTET]: "Nicht bewertet: eine Regel, eine Quelle oder eine nötige Angabe fehlt.",
});

/** L'ordre de dominance, du plus ignorant au plus établi. */
const DOMINANZ = Object.freeze([
  DECKUNG.NICHT_BEWERTET, DECKUNG.ABGELEHNT, DECKUNG.ABGELAUFEN, DECKUNG.ZU_PRUEFEN,
]);

/** Les motifs d'inadmissibilité d'une preuve, nommés pour que l'écran les dise
 *  au lieu de montrer un manque sans cause. */
export const NICHT_ZULAESSIG = Object.freeze({
  ZEIGER_NICHT_BESTAETIGT: "zeiger_nicht_bestaetigt",
  PASST_NICHT: "passt_nicht",
  ABGELEHNT: "abgelehnt",
  UNGUELTIG: "ungueltig",
  AUSSERHALB: "ausserhalb_der_geltung",
  NICHT_GEPRUEFT: "nicht_geprueft",
});

// ------------------------------------------------------------
//  ② LA LECTURE DU PAQUET DE PREUVES.
//
//  Trois formes acceptées, et une seule qui vaut « j'ai cherché partout » :
//    · `null` / `undefined`      → la source n'a pas répondu.
//    · `Array`                   → la recherche autorisée a été faite, ET
//                                  COMPLÈTE : l'appelant l'affirme en passant
//                                  une liste (la maison tient `null ≠ []`).
//    · `{ liste, vollstaendig, lnStand, quellen }` → la même chose, en disant
//                                  explicitement si la recherche était
//                                  complète. `vollstaendig: false` dégrade le
//                                  résultat en « Non évalué ».
// ------------------------------------------------------------
function paketLesen(nachweise) {
  if (nachweise === undefined || nachweise === null) {
    return { gemessen: false, liste: null, vollstaendig: false, lnStand: null, grund: "quelle_stumm" };
  }
  if (Array.isArray(nachweise)) {
    return { gemessen: true, liste: nachweise.filter((n) => n && typeof n === "object"),
      vollstaendig: true, lnStand: null, grund: null };
  }
  if (typeof nachweise !== "object") {
    return { gemessen: false, liste: null, vollstaendig: false, lnStand: null, grund: "quelle_unlesbar" };
  }
  const liste = Array.isArray(nachweise.liste)
    ? nachweise.liste.filter((n) => n && typeof n === "object") : null;
  const vollstaendig = nachweise.vollstaendig !== false;
  return {
    gemessen: liste !== null && vollstaendig,
    liste, vollstaendig,
    lnStand: txt(nachweise.lnStand) || null,
    grund: liste === null ? "quelle_stumm" : (!vollstaendig ? "suche_unvollstaendig" : null),
  };
}

/** L'EXCEPTION AUTORISÉE — ses QUATRE champs, tous exigés (§5). Sans l'un des
 *  quatre, `null` : une exception sans auteur ni durée serait une permission
 *  que personne n'a signée. */
export function ausnahmeLesen(a) {
  if (!a || typeof a !== "object") return null;
  const grund = txt(a.grund);
  const umfang = txt(a.umfang);
  const autor = txt(a.autor);
  const dauer = txt(a.dauer) || (iso(a.bis) ? "bis " + iso(a.bis) : "");
  if (!grund || !umfang || !autor || !dauer) return null;
  return Object.freeze({ grund, umfang, autor, dauer,
    von: iso(a.von) || null, bis: iso(a.bis) || null });
}

// ------------------------------------------------------------
//  ③ LES PARTIES D'UNE OBLIGATION.
//
//  « Les résultats peuvent être détaillés par partie de l'obligation » (§5), et
//  le §5 nomme les trois sortes : jours, signatures, éléments. On les découpe
//  dans cet ordre, et on ne découpe pas ce qui n'est pas découpable : une pièce
//  unique a UNE partie, nommée par son unité.
// ------------------------------------------------------------
function teileVon(p) {
  const u = p.umfang || {};
  const v = p.nachweisVerlangt;
  if (Array.isArray(u.tage) && u.tage.length) {
    return u.tage.map((t) => ({ teil: "tag", schluessel: iso(t), tag: iso(t) }));
  }
  if (v && Array.isArray(v.unterschriften) && v.unterschriften.length) {
    return v.unterschriften.map((s) => ({ teil: "unterschrift", schluessel: txt(s),
      unterschrift: txt(s) }));
  }
  return [{ teil: "element", schluessel: txt(u.einheit) || "element",
    element: txt(u.einheit) || null }];
}

/** Une preuve satisfait-elle CETTE obligation ? Le test est écrit par famille :
 *  un test générique accepterait n'importe quelle pièce pour n'importe quelle
 *  obligation, ce qui est exactement le faux vert que le §4 interdit (« Un lien
 *  générique ne suffit pas à établir une preuve »). */
function passt(p, n, teil) {
  const v = p.nachweisVerlangt;
  if (!v) return false;   // la règle n'est pas connue : rien ne la satisfait
  switch (p.art) {
    case PFLICHT_ART.DOKUMENT:
      return !!v.typId && txt(n.typId) === txt(v.typId);
    case PFLICHT_ART.QUALIFIKATION:
      return (Array.isArray(v.titel) && v.titel.some((t) => scheinTitelPasst(n.titel, t)))   // 11.11.2026 (H2) : un document qui NOMME ses fonctions
        || (!!p.taetigkeit && !!txt(p.taetigkeit.code) && Array.isArray(n.fuerFunktionen) && n.fuerFunktionen.map(txt).includes(txt(p.taetigkeit.code)));   // (`fuerFunktionen`, règle du 27.10, `scheineFuer`) couvre sans mot-clé dans son nom
    case PFLICHT_ART.UNTERWEISUNG:
      return (!!v.id && txt(n.id) === txt(v.id))
        || (!!v.titel && gross(n.titel) === gross(v.titel));
    case PFLICHT_ART.LEISTUNGSNACHWEIS: {
      const deckt = n.deckt && typeof n.deckt === "object" ? n.deckt : null;
      const sids = deckt && Array.isArray(deckt.sids) ? deckt.sids.map(txt) : [];
      const um = p.umfang || {};   // 11.11.2026 (candidate 5) : une obligation venue d'ailleurs, sans umfang, ne fait pas lever
      const sid = Array.isArray(um.sids) ? txt(um.sids[0]) : "";
      if (sid && sids.includes(sid)) return true;
      const tage = deckt && Array.isArray(deckt.tage) ? deckt.tage.map(iso) : [];
      return !!v.baustelleKey && txt(n.baustelleKey) === txt(v.baustelleKey)
        && !!teil.tag && tage.includes(teil.tag);
    }
    case PFLICHT_ART.KONTROLLE:
      return txt(n.vorlage) === txt(v.vorlage) && txt(n.version) === txt(v.version);
    case PFLICHT_ART.CHECKLISTE:
      return true;   // l'état de la Checkliste EST sa preuve : il n'y a rien à apparier
    default:
      return false;
  }
}

/** La validité d'une preuve couvre-t-elle la partie visée ? `null` quand on ne
 *  peut pas en juger — une pièce sans date de validité n'est pas « échue », et
 *  une partie sans jour ne se compare à rien. */
function geltungDeckt(n, p, teil) {
  const von = iso(n.gueltigVon);
  const bis = iso(n.gueltigBis);
  if (!von && !bis) return true;   // sans borne déclarée, la pièce ne s'échoit pas
  // LE JOUR DE LA PARTIE D'ABORD, puis la date de jugement que le registre a
  // posée sur l'obligation (`umfang.stichtag`). Sans aucune des deux, on ne
  // juge pas — mais le registre en pose toujours une, et c'est pour cela qu'un
  // « Non évalué » ici signale une obligation venue d'ailleurs.
  const um = p.umfang || {};   // 11.11.2026 (candidate 5) : sans umfang → « Non évalué » (null), pas une exception
  const ziel = teil.tag || iso(um.stichtag) || iso(um.von) || iso(um.bis);
  if (!ziel) return null;          // rien à comparer : on ne juge pas
  if (von && ziel < von) return false;
  if (bis && ziel > bis) return false;
  return true;
}

/** Le verdict d'UNE partie. Rend `{ ergebnis, nachweise, gruende }`. */
function teilVerdikt(p, teil, liste) {
  const gruende = [];
  const kandidaten = [];
  for (const n of liste) {
    if (n.zeiger === true && n.bestaetigt !== true) {
      // UN ZEIGER NON CONFIRMÉ NE PROUVE RIEN (§4 : « Un rattachement proposé
      // ne compte pas comme preuve confirmée »). C'est la même règle que
      // `zeigerBeweisend` du registre documentaire ; elle est appliquée ici
      // parce que ce fichier ne peut pas deviner la confirmation.
      gruende.push({ id: txt(n.id), grund: NICHT_ZULAESSIG.ZEIGER_NICHT_BESTAETIGT });
      continue;
    }
    if (!passt(p, n, teil)) {
      gruende.push({ id: txt(n.id), grund: NICHT_ZULAESSIG.PASST_NICHT });
      continue;
    }
    kandidaten.push(n);
  }
  if (!kandidaten.length) return { ergebnis: DECKUNG.FEHLT, nachweise: [], gruende };

  // ③ LES CONFLITS D'ABORD : une décision motivée, une pièce déclarée invalide,
  //    ou deux pièces qui revendiquent la même partie avec un contenu
  //    différent. Un conflit ne devient pas une couverture parce qu'une
  //    troisième pièce, elle, convient.
  //
  //    K2 · 01.10.2026 : UNE PIÈCE REFUSÉE N'EN CONDAMNE PAS UNE AUTRE.
  //    Ce bloc rendait « Refusé » dès qu'UNE pièce candidate était refusée ou
  //    invalide, même quand une seconde, valable et contrôlée, couvrait la
  //    partie. La porte de planification juge l'inverse depuis l'audit du
  //    24.07 (`maPlanbar` : « ce qui compte est de posséder un exemplaire
  //    ENCORE VALABLE, l'historique n'a pas à punir »), si bien que la file de
  //    décision disait « Refusé » sur un homme que le radar laissait planifier.
  //    Mesuré par le banc `k2-ein-richter-nicht-drei` (un Schein HIB déclaré
  //    invalide, puis renouvelé et contrôlé). Une pièce refusée est donc
  //    ÉCARTÉE et NOMMÉE dans les motifs ; le refus ne gagne que si plus rien
  //    ne reste. Deux pièces RETENUES qui se contredisent restent un conflit :
  //    c'est le seul conflit que deux documents distincts peuvent faire.
  const abgelehnt = kandidaten.filter((n) => n.entscheidung
    && txt(n.entscheidung.stand) === "abgelehnt");
  const ungueltig = kandidaten.filter((n) => txt(n.pruefung) === "ungueltig");
  for (const n of abgelehnt) gruende.push({ id: txt(n.id), grund: NICHT_ZULAESSIG.ABGELEHNT });
  for (const n of ungueltig) gruende.push({ id: txt(n.id), grund: NICHT_ZULAESSIG.UNGUELTIG });
  const verworfen = new Set([...abgelehnt, ...ungueltig]);
  const behalten = kandidaten.filter((n) => !verworfen.has(n));
  const kennungen = new Set(behalten.map((n) => txt(n.inhaltsKennung)).filter(Boolean));
  const widerspruch = behalten.some((n) => n.konflikt === true) || kennungen.size > 1;
  if (!behalten.length || widerspruch) {
    return { ergebnis: DECKUNG.ABGELEHNT,
      nachweise: kandidaten.map((n) => txt(n.id)), gruende };
  }
  kandidaten.length = 0;
  kandidaten.push(...behalten);

  // Puis la validité. `null` = on ne peut pas juger → non évalué, jamais échu.
  const geltung = kandidaten.map((n) => geltungDeckt(n, p, teil));
  if (geltung.some((g) => g === null)) {
    return { ergebnis: DECKUNG.NICHT_BEWERTET,
      nachweise: kandidaten.map((n) => txt(n.id)), gruende };
  }
  const imZeitraum = kandidaten.filter((n, i) => geltung[i] === true);
  if (!imZeitraum.length) {
    for (const n of kandidaten) gruende.push({ id: txt(n.id), grund: NICHT_ZULAESSIG.AUSSERHALB });
    return { ergebnis: DECKUNG.ABGELAUFEN,
      nachweise: kandidaten.map((n) => txt(n.id)), gruende };
  }

  // Puis le contrôle. `geprueft` établit ; `unklar` et `ungeprueft` ouvrent
  // « À vérifier » ; une pièce sans champ de contrôle ne se juge pas dessus.
  const geprueft = imZeitraum.filter((n) => n.pruefung === undefined   // `null` = acceptation INCONNUE (lib/dokument/leser.js) : « À vérifier », jamais un vert
    || txt(n.pruefung) === "geprueft");
  if (!geprueft.length) {
    for (const n of imZeitraum) gruende.push({ id: txt(n.id), grund: NICHT_ZULAESSIG.NICHT_GEPRUEFT });
    return { ergebnis: DECKUNG.ZU_PRUEFEN,
      nachweise: imZeitraum.map((n) => txt(n.id)), gruende };
  }
  if (!bisEndeGedeckt(behalten.filter((n) => n.pruefung === undefined || txt(n.pruefung) === "geprueft"), p, teil)) return { ergebnis: DECKUNG.TEILWEISE, nachweise: geprueft.map((n) => txt(n.id)), gruende };   // D4 : expire au milieu de la période
  return { ergebnis: DECKUNG.GEDECKT, nachweise: geprueft.map((n) => txt(n.id)), gruende };
}
/** La traduction du verdict du Postfach (clause 266) dans les sept résultats.
 *  Le Postfach est l'AUTORITÉ de la couverture des LN : son état est repris,
 *  pas recalculé. Un état qu'on ne connaît pas rend « Non évalué ». */
const LN_ABBILDUNG = Object.freeze({
  [ERWARTUNG_STAND.GEDECKT]: DECKUNG.GEDECKT,
  [ERWARTUNG_STAND.PRUEFUNG_ERWARTET]: DECKUNG.ZU_PRUEFEN,
  [ERWARTUNG_STAND.RUECKLAUF_ERWARTET]: DECKUNG.TEILWEISE,
  [ERWARTUNG_STAND.IN_VORBEREITUNG]: DECKUNG.TEILWEISE,
  [ERWARTUNG_STAND.LN_FEHLT]: DECKUNG.FEHLT,
  [ERWARTUNG_STAND.ZU_BESTAETIGEN]: DECKUNG.NICHT_BEWERTET,
  [ERWARTUNG_STAND.AUSNAHME]: DECKUNG.FEHLT,
});

// ------------------------------------------------------------
//  ④ LA PORTE PUBLIQUE.
// ------------------------------------------------------------

/**
 *  LA COUVERTURE D'UNE OBLIGATION — un des sept résultats du §5, jamais un
 *  huitième, jamais `undefined`.
 *
 *  @param {object} pflicht   une obligation de `pflichtenFuer`.
 *  @param {Array|{liste:Array,vollstaendig?:boolean,lnStand?:string}|null} nachweise
 *  @param {object} [opt]
 *  @param {object|null} [opt.ausnahme]  l'exception autorisée (quatre champs).
 *
 *  @returns {{
 *    gemessen:boolean,
 *    pflichtId:string|null, art:string|null,
 *    ergebnis:string, wortlaut:string, satz:string,
 *    erklaerung:string,
 *    teile:Array<{teil:string,schluessel:string,ergebnis:string,wortlaut:string,nachweise:string[],gruende:Array}>,
 *    nachweise:string[],
 *    ausnahme:object|null, gesteErlaubt:boolean,
 *    blockierend:boolean|null,
 *    nichtGemessen:string|null
 *  }}
 */
export function deckungVon(pflicht, nachweise, { ausnahme = null } = {}) {
  const leer = (grund) => ({
    gemessen: false,
    pflichtId: pflicht && pflicht.id ? txt(pflicht.id) : null,
    art: pflicht && pflicht.art ? txt(pflicht.art) : null,
    ergebnis: DECKUNG.NICHT_BEWERTET,
    wortlaut: DECKUNG_WORTLAUT[DECKUNG.NICHT_BEWERTET],
    satz: DECKUNG_SATZ[DECKUNG.NICHT_BEWERTET],
    erklaerung: txt(grund),
    teile: [], nachweise: [],
    ausnahme: ausnahmeLesen(ausnahme), gesteErlaubt: false,
    blockierend: pflicht && pflicht.blockierend === true ? true
      : pflicht && pflicht.blockierend === false ? false : null,
    nichtGemessen: NICHT_GEMESSEN,
  });

  if (!pflicht || typeof pflicht !== "object" || !txt(pflicht.id)) return leer("keine_pflicht");
  const paket = paketLesen(nachweise);
  const aus = ausnahmeLesen(ausnahme);

  // LE PRÉVISIONNEL DONT LA PREUVE N'EST PAS ENCORE DUE ne se juge pas. C'est
  // le cas du seul Leistungsnachweis (`faellig: "nachher"`) : le rendre
  // « Manquant » sur une vacation à venir signalerait un manquement qu'aucune
  // prestation n'a encore créé — §15 critère 4, « une prestation inconnue
  // n'est pas inventée ».
  //
  // CE N'EST PAS LE CAS D'UN TITRE NI D'UN DOCUMENT. Le §8 exige le contraire :
  // « Une affectation prévue dans dix jours est contrôlée à cette date future,
  // y compris les qualifications qui expireront entre-temps. » Les court-
  // circuiter ici éteindrait la Vorschau.
  if (pflicht.vorlaeufig === true && pflicht.faellig === FAELLIG_NACHHER) {
    const r = leer("vorlaeufig_aus_dem_plan");
    return { ...r, ausnahme: aus, teile: teileVon(pflicht).map((t) => ({
      ...t, ergebnis: DECKUNG.NICHT_BEWERTET,
      wortlaut: DECKUNG_WORTLAUT[DECKUNG.NICHT_BEWERTET], nachweise: [], gruende: [] })) };
  }

  if (!paket.gemessen) {
    const r = leer(paket.grund || "quelle_stumm");
    return { ...r, ausnahme: aus };
  }

  // LE LN : le Postfach a déjà jugé. On REPREND son état, on ne le refait pas.
  if (pflicht.art === PFLICHT_ART.LEISTUNGSNACHWEIS && paket.lnStand) {
    const e = Object.prototype.hasOwnProperty.call(LN_ABBILDUNG, paket.lnStand)
      ? LN_ABBILDUNG[paket.lnStand] : DECKUNG.NICHT_BEWERTET;
    const teile = teileVon(pflicht).map((t) => ({ ...t, ergebnis: e,
      wortlaut: DECKUNG_WORTLAUT[e], nachweise: paket.liste.map((n) => txt(n.id)), gruende: [] }));
    return {
      gemessen: e !== DECKUNG.NICHT_BEWERTET,
      pflichtId: txt(pflicht.id), art: txt(pflicht.art),
      ergebnis: e, wortlaut: DECKUNG_WORTLAUT[e], satz: DECKUNG_SATZ[e],
      erklaerung: "postfach:" + paket.lnStand,
      teile, nachweise: paket.liste.map((n) => txt(n.id)),
      ausnahme: aus, gesteErlaubt: ausnahmeGilt(aus, pflicht),
      blockierend: pflicht.blockierend === true ? true
        : pflicht.blockierend === false ? false : null,
      nichtGemessen: e === DECKUNG.NICHT_BEWERTET ? NICHT_GEMESSEN : null,
    };
  }

  // LA RÈGLE MANQUE : une obligation dont on ne sait pas quelle preuve la
  // satisfait ne se juge pas. C'est le cas d'une fonction hors de
  // `FUNKTION_SCHEIN` — « Non évalué », et non « Manquant ».
  if (!pflicht.nachweisVerlangt) {
    const r = leer("regel_unbekannt");
    return { ...r, ausnahme: aus };
  }

  const teile = teileVon(pflicht).map((t) => {
    const v = teilVerdikt(pflicht, t, paket.liste);
    return { ...t, ergebnis: v.ergebnis, wortlaut: DECKUNG_WORTLAUT[v.ergebnis],
      nachweise: v.nachweise, gruende: v.gruende };
  });

  // L'AGRÉGATION, dans l'ordre de dominance écrit en tête de fichier.
  let ergebnis = null;
  for (const d of DOMINANZ) {
    if (teile.some((t) => t.ergebnis === d)) { ergebnis = d; break; }
  }
  if (!ergebnis) {
    const gedeckt = teile.filter((t) => t.ergebnis === DECKUNG.GEDECKT).length;
    ergebnis = gedeckt === teile.length ? DECKUNG.GEDECKT
      : gedeckt > 0 || teile.some((t) => t.ergebnis === DECKUNG.TEILWEISE) ? DECKUNG.TEILWEISE : DECKUNG.FEHLT;
  }

  const ids = [...new Set(teile.flatMap((t) => t.nachweise))].filter(Boolean);
  return {
    gemessen: ergebnis !== DECKUNG.NICHT_BEWERTET,
    pflichtId: txt(pflicht.id), art: txt(pflicht.art),
    ergebnis, wortlaut: DECKUNG_WORTLAUT[ergebnis], satz: DECKUNG_SATZ[ergebnis],
    erklaerung: teile.length > 1 ? "je_teil" : "ein_teil",
    teile, nachweise: ids,
    // ③ L'EXCEPTION N'EST PAS UNE PREUVE. Elle ouvre le geste, elle ne touche
    //    pas au résultat : « elle ne transforme jamais une preuve absente en
    //    preuve reçue ».
    ausnahme: aus,
    gesteErlaubt: ausnahmeGilt(aus, pflicht),
    blockierend: pflicht.blockierend === true ? true
      : pflicht.blockierend === false ? false : null,
    nichtGemessen: ergebnis === DECKUNG.NICHT_BEWERTET ? NICHT_GEMESSEN : null,
  };
}

/**
 *  LA COUVERTURE DE PLUSIEURS OBLIGATIONS d'un coup.
 *
 *  @param {Array|null} pflichten   le `pflichten` d'un résultat de `pflichtenFuer`.
 *  @param {(p:object)=>any} nachweiseFuer   la recherche autorisée, par obligation.
 *                                  Elle rend `null` quand elle n'a pas pu lire.
 *  @param {object} [opt]
 *  @param {Object<string,object>} [opt.ausnahmen]  par identifiant d'obligation.
 *  @returns {{gemessen:boolean, liste:Array|null, nichtGemessen:string|null}}
 */
export function deckungenVon(pflichten, nachweiseFuer, { ausnahmen = null } = {}) {
  if (!Array.isArray(pflichten)) {
    return { gemessen: false, liste: null, nichtGemessen: NICHT_GEMESSEN };
  }
  if (typeof nachweiseFuer !== "function") {
    return { gemessen: false, liste: null, nichtGemessen: NICHT_GEMESSEN };
  }
  const idx = (ausnahmen && typeof ausnahmen === "object" && !Array.isArray(ausnahmen))
    ? ausnahmen : null;
  const liste = pflichten.map((p) => ({
    pflicht: p,
    deckung: deckungVon(p, nachweiseFuer(p),
      { ausnahme: idx && p && p.id ? idx[p.id] : null }),
  }));
  return { gemessen: true, liste, nichtGemessen: null };
}

// ------------------------------------------------------------
//  ⑤ LE SCORE GLOBAL (§5) — périmètre, inconnues, blocages.
// ------------------------------------------------------------

/**
 *  @param {{liste:Array}|Array|null} deckungen  le retour de `deckungenVon`,
 *         ou directement sa `liste`.
 *  @returns {{
 *    gemessen:boolean,
 *    umfang:{pflichten:number,teile:number,objekte:number,arten:string[]}|null,
 *    je:Object<string,number>|null,
 *    unbekannt:number|null,
 *    blockierend:{anzahl:number,offen:string[],nichtEntschieden:string[]}|null,
 *    anteil:{gedeckt:number,bewertet:number,unbewertet:number,grundlage:string}|null,
 *    anteilGrund:string|null,
 *    nichtGemessen:string|null
 *  }}
 *
 *  `anteil` ne MÊLE JAMAIS un inconnu à un fait : son dénominateur est la
 *  population ÉVALUÉE, il le dit (`grundlage: "nur_bewertete"`), et il porte
 *  `unbewertet` à côté pour qu'on ne lise pas « 100 % » là où la moitié n'a pas
 *  été mesurée. Sans population évaluée, il vaut `null`.
 */
export function deckungsScore(deckungen) {
  const liste = Array.isArray(deckungen) ? deckungen
    : (deckungen && Array.isArray(deckungen.liste)) ? deckungen.liste : null;
  if (liste === null) {
    return { gemessen: false, umfang: null, je: null, unbekannt: null,
      blockierend: null, anteil: null, anteilGrund: NICHT_GEMESSEN,
      nichtGemessen: NICHT_GEMESSEN };
  }
  const je = {};
  for (const e of DECKUNG_ERGEBNISSE) je[e] = 0;
  const objekte = new Set();
  const arten = new Set();
  let teile = 0;
  const blockOffen = [];
  const blockUnbekannt = [];
  for (const x of liste) {
    const d = x && x.deckung ? x.deckung : x;
    const p = x && x.pflicht ? x.pflicht : null;
    if (!d || !Object.prototype.hasOwnProperty.call(je, d.ergebnis)) continue;
    je[d.ergebnis] += 1;
    teile += Array.isArray(d.teile) ? d.teile.length : 0;
    if (p && p.objekt) objekte.add(p.objekt.art + "-" + p.objekt.id);
    if (p && p.art) arten.add(p.art);
    // « Une exigence bloquante ne disparaît pas derrière un bon pourcentage. »
    const offen = d.ergebnis !== DECKUNG.GEDECKT;
    if (d.blockierend === true && offen) blockOffen.push(txt(d.pflichtId));
    if (d.blockierend === null) blockUnbekannt.push(txt(d.pflichtId));
  }
  const bewertet = DECKUNG_ERGEBNISSE
    .filter((e) => e !== DECKUNG.NICHT_BEWERTET)
    .reduce((s, e) => s + je[e], 0);
  const unbekannt = je[DECKUNG.NICHT_BEWERTET];
  return {
    gemessen: true,
    umfang: { pflichten: liste.length, teile, objekte: objekte.size, arten: [...arten].sort() },
    je,
    unbekannt,
    blockierend: { anzahl: blockOffen.length, offen: blockOffen,
      nichtEntschieden: blockUnbekannt },
    anteil: bewertet > 0
      ? { gedeckt: je[DECKUNG.GEDECKT], bewertet, unbewertet: unbekannt,
        grundlage: "nur_bewertete" }
      : null,
    anteilGrund: bewertet > 0 ? null : NICHT_GEMESSEN,
    nichtGemessen: null,
  };
}

// ------------------------------------------------------------
//  ⑥ LA FILE UNIQUE DE DÉCISION (§9, et le point 4 de la mission).
//
//  AUCUNE SECONDE FILE. Cette fonction rend la LISTE que
//  `lib/entscheidungen.js` sait lire pour sa règle `pflicht_vor_einsatz`, et
//  rien d'autre. `null` quand la couverture n'a pas été mesurée : la file
//  écrira « nicht gemessen », jamais zéro.
// ------------------------------------------------------------

/** Les résultats qui ouvrent une entrée AVANT une affectation. « Manquant » et
 *  « Échu » sont nommés par la mission ; « Refusé ou en conflit » les rejoint
 *  parce qu'un conflit non résolu empêche l'affectation tout autant. Un
 *  « Non évalué » n'ouvre PAS d'entrée d'alarme : il entre comme inconnue du
 *  score, et la file ne reproche à personne une source qu'elle n'a pas lue. */
export const OEFFNET_ENTSCHEIDUNG = Object.freeze([
  DECKUNG.FEHLT, DECKUNG.ABGELAUFEN, DECKUNG.ABGELEHNT,
]);

/** LA CONDITION DE CLÔTURE, VÉRIFIABLE (§9). Elle ne dit jamais « quand
 *  quelqu'un aura accepté » : §15 critère 8 — « accepter une proposition ne
 *  clôt pas automatiquement le dossier ». Elle dit ce que la MESURE doit
 *  rendre pour que l'entrée se ferme. */
export function abschlussBedingung(pflicht) {
  if (!pflicht || !txt(pflicht.id)) return null;
  return Object.freeze({
    pflichtId: txt(pflicht.id),
    code: "deckung_gedeckt",
    erwartet: DECKUNG.GEDECKT,
    pruefbar: true,
    // La phrase est une CLÉ : aucun nombre, aucun nom propre.
    text: "Geschlossen, wenn die neu berechnete Deckung dieser Pflicht „gedeckt“ ergibt.",
  });
}

/** Les obligations à RECALCULER après le contrôle d'une preuve (§15 critère 8 :
 *  « le contrôle d'une preuve recalcule les obligations concernées »). Rend les
 *  identifiants, jamais un nouveau verdict : le recalcul passe par
 *  `deckungVon`, et c'est la seule autorité. */
export function betroffenePflichten(nachweisId, deckungen) {
  const id = txt(nachweisId);
  const liste = Array.isArray(deckungen) ? deckungen
    : (deckungen && Array.isArray(deckungen.liste)) ? deckungen.liste : null;
  if (!id || liste === null) return null;
  const out = [];
  for (const x of liste) {
    const d = x && x.deckung ? x.deckung : x;
    if (!d) continue;
    const trifft = (Array.isArray(d.nachweise) && d.nachweise.includes(id))
      || (Array.isArray(d.teile) && d.teile.some((t) =>
        (Array.isArray(t.nachweise) && t.nachweise.includes(id))
        || (Array.isArray(t.gruende) && t.gruende.some((g) => txt(g.id) === id))));
    if (trifft) out.push(txt(d.pflichtId));
  }
  return [...new Set(out)].filter(Boolean);
}

/**
 *  LES FAITS POUR LA FILE UNIQUE — source `pflichtVorEinsatz` de la règle
 *  `pflicht_vor_einsatz`.
 *
 *  @param {{liste:Array}|Array|null} deckungen
 *  @param {{jetzt?:Date}} [opt]  l'instant qui décide de « avant » ; un banc le fixe.
 *  @returns {{pflichtVorEinsatz:Array|null}}
 */
export function pflichtenQuellen(deckungen, { jetzt = null } = {}) {
  const liste = Array.isArray(deckungen) ? deckungen
    : (deckungen && Array.isArray(deckungen.liste)) ? deckungen.liste : null;
  if (liste === null) return { pflichtVorEinsatz: null };
  const moment = jetzt instanceof Date && !Number.isNaN(jetzt.getTime()) ? jetzt : new Date();
  // ------------------------------------------------------------
  //  S076-1 (BUGS-947) — « AUJOURD HUI » ETAIT LE JOUR UTC.
  //
  //  `toISOString().slice(0, 10)` rend le jour de Greenwich. Entre 00:00 et
  //  02:00 a Berlin, c est encore la veille : une periode commencee HIER
  //  (von = 2026-10-07, releve le 08.10 a 00:30 a Berlin) n etait pas `< heute`
  //  et restait dans `pflichtVorEinsatz` — la file d avant-depart reclamait une
  //  preuve pour une affectation DEJA commencee, et le vrai manque du jour se
  //  noyait dedans.
  //  `berlinTag` nomme Europe/Berlin explicitement : la correction ne depend pas
  //  du fuseau de la machine qui fait tourner le code.
  // ------------------------------------------------------------
  const heute = berlinTag(moment);
  const out = [];
  for (const x of liste) {
    const d = x && x.deckung ? x.deckung : null;
    const p = x && x.pflicht ? x.pflicht : null;
    if (!d || !p) continue;
    if (!OEFFNET_ENTSCHEIDUNG.includes(d.ergebnis)) continue;
    // « AVANT une affectation » : le périmètre commence aujourd'hui ou plus
    // tard. Une obligation d'une période PASSÉE est un autre fait — elle
    // appartient à la clôture documentaire, pas à l'alarme d'avant-départ.
    const von = iso(p.umfang && p.umfang.von);
    if (von && von < heute) continue;
    // Une exception autorisée ouvre le geste : elle n'efface pas l'entrée (la
    // preuve manque toujours), mais elle le DIT dans le motif.
    out.push({
      id: txt(p.id), title: (p.nachweisVerlangt ? (txt(p.nachweisVerlangt.typName) || txt(p.nachweisVerlangt.vorlage) || (Array.isArray(p.nachweisVerlangt.titel) ? p.nachweisVerlangt.titel.join(" / ") : txt(p.nachweisVerlangt.titel))) : "") || (p.objekt ? (txt(p.objekt.name) || txt(p.objekt.id)) : txt(p.art)),   // F35 : la carte nomme sa PIÈCE (`objektLesen` lit `title` d'abord)
      name: p.objekt ? (txt(p.objekt.name) || txt(p.objekt.id)) : txt(p.art),
      titel: p.nachweisVerlangt
        ? (txt(p.nachweisVerlangt.typName) || txt(p.nachweisVerlangt.vorlage)
          || (Array.isArray(p.nachweisVerlangt.titel) ? p.nachweisVerlangt.titel.join(" / ")
            : txt(p.nachweisVerlangt.titel)))
        : "",
      sid: Array.isArray(p.umfang && p.umfang.sids) ? txt(p.umfang.sids[0]) : "",
      baustelle: p.objekt && p.objekt.art === "schicht" ? txt(p.objekt.name) : "",
      person: p.objekt && p.objekt.art === "person" ? txt(p.objekt.name) : "",
      frist: p.frist ? txt(p.frist.am) : "",
      tag: von,
      // LE MOTIF EST UNE CLÉ ALLEMANDE, pas le Wortlaut français du concept :
      // la file s'affiche en six langues, et une phrase française y resterait
      // française pour tout le monde. Le Wortlaut du §5 reste la RÈGLE
      // (`DECKUNG_WORTLAUT`, comparé par le banc) ; ceci est son écran.
      grund: DECKUNG_SATZ[d.ergebnis]
        + (d.gesteErlaubt ? " Eine genehmigte Ausnahme erlaubt die Handlung." : ""),
      autor: "", zeit: "",
    });
  }
  return { pflichtVorEinsatz: out };
}

/** 11.11.2026 — UNE EXCEPTION ÉCHUE N'OUVRE PLUS LE GESTE. Le §5 lui fait
 *  « conserver sa durée » : quand elle porte des bornes (`von`, `bis`) et que
 *  le jour du jugement (`umfang.stichtag`, sinon le début du périmètre) tombe
 *  dehors, elle reste AFFICHÉE avec ses quatre champs mais ne permet rien.
 *  Sans borne lisible ou sans jour de jugement, on ne juge pas : comme avant. */
function ausnahmeGilt(aus, pflicht) {
  if (!aus) return false;
  const u = pflicht && pflicht.umfang ? pflicht.umfang : null;
  const tag = u ? (iso(u.stichtag) || iso(u.von)) : "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tag)) return true;
  if (aus.bis && tag > aus.bis) return false;
  if (aus.von && tag < aus.von) return false;
  return true;
}

/** 11.11.2026 — D4, TRANCHÉ (délégation de le propriétaire du 10.11) : UNE PIÈCE QUI
 *  EXPIRE AU MILIEU DE LA PÉRIODE NE LA COUVRE PAS ENTIÈRE. Une obligation sur
 *  une période (`umfang.von` → `umfang.bis`) sans découpe par jour se jugeait
 *  au seul premier jour : un Schein échu le 15 couvrait tout le mois. Les
 *  pièces retenues et contrôlées (renouvellements compris) doivent se
 *  relayer sans trou jusqu'au dernier jour ; sinon « Partiellement couvert »
 *  — orange, sans entrée d'alarme (`OEFFNET_ENTSCHEIDUNG`). Une partie par
 *  jour, une période sans fin, ou un seul jour : rien ne change. */
function bisEndeGedeckt(liste, p, teil) {
  const u = p && p.umfang ? p.umfang : {};
  const start = iso(u.stichtag) || iso(u.von);
  const ende = iso(u.bis);
  if (teil.tag || !/^\d{4}-\d{2}-\d{2}$/.test(ende) || !/^\d{4}-\d{2}-\d{2}$/.test(start) || ende <= start) return true;
  const folgetag = (d) => new Date(Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10) + 1)).toISOString().slice(0, 10);
  let bisher = null;   // couvert jusqu'à ce jour inclus
  for (let runde = 0; runde <= liste.length; runde += 1) {
    const ab = bisher === null ? start : folgetag(bisher);
    let weiter = null;
    for (const n of liste) {
      const von = iso(n.gueltigVon);
      const bis = iso(n.gueltigBis);
      if (von && von > ab) continue;
      if (bis && bis < ab) continue;
      if (!bis) return true;
      if (weiter === null || bis > weiter) weiter = bis;
    }
    if (weiter === null) return false;
    if (weiter >= ende) return true;
    bisher = weiter;
  }
  return false;
}
