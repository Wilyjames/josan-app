// ============================================================
//  WORTLAUT 454 · 08.10.2026 — LE SYSTÈME DES DOSSIERS : LE DOSSIER EST UNE
//  CHOSE QUI DURE.
//  (« Le system des dossier doit etre programmer.. », le propriétaire, CEO, avec la
//  capture du téléphone en production : « Dossier geschlossen · Der Fakt
//  steht nicht mehr in der Liste », et plus rien.)
//
//  CE QUI MANQUAIT, MESURÉ. Le dossier de la clause 427 était une VUE : la
//  page se recalculait à chaque rendu depuis la file (`dossierFuer`), et rien
//  n'était gardé. Le jour où le fait quittait la file (résolu, décidé, ou
//  simplement hors de la semaine affichée), la page n'avait plus rien à
//  montrer et disait « Dossier geschlossen » sur un écran vide : ni ce qu'il
//  avait été, ni qui l'avait résolu, ni quand. Il n'y avait pas de liste des
//  dossiers, pas d'identité, pas de Verlauf propre, pas de geste.
//
//  CE QUE CE FICHIER EST : LA RÈGLE PURE DU REGISTRE. Aucune I/O, aucun
//  React, aucun `Date.now()` implicite (l'instant arrive par `jetzt`). La
//  liste est INJECTÉE et jamais modifiée sur place : chaque fonction rend une
//  NOUVELLE liste, ou un refus nommé ({ refus: { code, text } }). Le magasin
//  (`modules/smart/dossierRepository.js`) lit, applique, écrit, trace.
//
//  ============================================================
//  UN DOSSIER, CE QU'IL PORTE.
//    id            « dos-<empreinte du fait>-<n> » : JAMAIS un nom (la clé
//                  d'un fait peut porter le nom d'un homme, et l'id voyage
//                  dans l'adresse) ; n compte les dossiers successifs d'un
//                  même fait qui revient après avoir été résolu.
//    faktId        le fait d'origine dans la file unique.
//    stand         offen · aufgeschoben · erledigt (trois, et aucun autre).
//    version       +1 à chaque écriture du dossier : un geste qui porte une
//                  version périmée est refusé (deux mains, une seule vérité).
//    fakt          le dernier état LU du fait (la phrase, la Baustelle, la
//                  preuve) : c'est lui qui se montre quand le fait a quitté
//                  la file. « Jamais un écran vide. »
//    fassungen     les états successifs du fait (cinq au plus).
//    loesung       la résolution CONSTATÉE (le fait a disparu ET sa source a
//                  répondu), en attente d'une main qui la confirme.
//    aufschub      le report en cours (jusqu'à quand, pourquoi, qui).
//    entscheidungen ce qui a été décidé, par qui, quand, avec ses mots.
//    abschluss     ce qui a fermé le dossier : une décision ou une
//                  résolution confirmée, avec qui et quand.
//    verlauf       la chronique du dossier, du premier geste au dernier.
//
//  ============================================================
//  LA FERMETURE : PAR UNE DÉCISION, OU PAR UNE RÉSOLUTION CONSTATÉE ET
//  CONFIRMÉE. JAMAIS PAR LA SEULE DISPARITION DU FAIT.
//
//  Le juge de la disparition est celui de la maison, `entscheidungAbgleich`
//  (lib/entscheidungen.js) : un fait absent dont la source n'a pas répondu
//  est `unklar` et le dossier ne bouge pas ; un fait absent dont la source a
//  répondu est `erledigt`, et le dossier note « Lösung festgestellt » sans se
//  fermer ; une décision nommée au registre (`welt.akten`, la porte
//  `entscheidungSchliessen` de la Koordination) est `entschieden`, et le
//  dossier se ferme sur ELLE, avec son motif, sa main et son heure.
//
//  ET LA SEMAINE AFFICHÉE. Une partie de la file se lit dans la semaine
//  ouverte : un fait de la KW 41 « disparaît » quand on regarde la KW 42,
//  alors que rien n'est résolu. Un dossier retient la semaine où il est né ;
//  sa disparition ne se constate que sur cette semaine-là.
// ============================================================
import { empreinte } from "../navigation/adresse.js";
import { revDate, berlinInstant } from "../dates.js";
import {
  entscheidungenFuer, entscheidungAbgleich, entscheidungsAktenIndex, ABSCHLUSS,
} from "../entscheidungen.js";
import { BERLIN_TZ, berlinTag, berlinTagPlus } from "../dates.js";

const txt = (v) => String(v == null ? "" : v).trim();

// ------------------------------------------------------------
//  BUGS-947/S187-7, S188-3 — « IL REVIENT DEMAIN À SIX HEURES » EST UNE HEURE
//  DE BERLIN, PAS CELLE DU TÉLÉPHONE.
//
//  L'écran du dossier (modules/smart/components/DossierSchirm.jsx) fabriquait
//  lui-même les deux : « demain » avec `new Date().getDate() + 1`, et six
//  heures avec `new Date(a, m, j, 6).toISOString()`. Les deux lisent l'horloge
//  DE L'APPAREIL. Mesuré : pour le jour « 2026-10-10 », la borne vaut
//  2026-10-10T10:00Z sur un poste à New York et 2026-10-09T19:00Z à Sydney —
//  LA VEILLE. Le Kompass compare cette borne à l'instant présent
//  (`letzte.bis <= now`, lib/kompass.js l.306) : un dossier reporté à demain
//  revenait donc aujourd'hui, ou un jour trop tard, selon le fuseau du poste.
//
//  La règle est au dossier, pas à l'écran : elle vit donc ici, une seule fois,
//  et l'écran l'appelle. L'étalon n°252 veut que l'entreprise décide, pas le
//  navigateur, et le code NOMME son fuseau.
//
//  SIX HEURES DU MATIN NE SE CALCULE PAS À LA MAIN. Berlin est à UTC+1 ou
//  UTC+2 selon la saison, et l'heure d'été se déplace ; on essaie donc les
//  deux instants possibles et on garde celui dont l'horloge MURALE de Berlin
//  lit vraiment six heures ce jour-là (la technique Intl de `berlinTeile`,
//  material/logic.js, étalon n°252 — jamais un décalage écrit en dur).
//  À ROUTER (hors de mon lot) : trois modules fabriquent maintenant chacun
//  leur instant mural de Berlin (material/logic.js `berlinInstant`, celui-ci,
//  et dokument/leser.js par emprunt). Un `berlinInstant` exporté par
//  src/lib/dates.js les réunirait — lots L03/L04.
// ------------------------------------------------------------
const TAG_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const BERLIN_STUNDE_FMT = new Intl.DateTimeFormat("en-GB", {
  timeZone: BERLIN_TZ, hour: "2-digit", hour12: false,
});
const berlinStunde = (d) => {
  const p = BERLIN_STUNDE_FMT.formatToParts(d).find((t) => t.type === "hour");
  return p ? +p.value % 24 : null;
};

/** L'instant que « six heures du matin, à Berlin, le jour `tag` » désigne, en
 *  ISO ; `""` si `tag` n'est pas un jour écrit (AAAA-MM-JJ). */
export function dossierAufschubBis(tag) {
  const m = TAG_RE.exec(String(tag || ""));
  if (!m) return "";
  for (const stunde of [4, 5]) {           // 06:00 CEST puis 06:00 CET
    const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], stunde, 0, 0, 0));
    if (berlinTag(d) === m[0] && berlinStunde(d) === 6) return d.toISOString();
  }
  return "";
}

/** Demain, au jour de Berlin (AAAA-MM-JJ), ou `""`. C'est la valeur que la
 *  boîte de date propose quand on reporte un dossier. */
export function dossierMorgen(jetzt) {
  const heute = berlinTag(jetzt || new Date());
  return heute ? berlinTagPlus(heute, 1) : "";
}

export const DOSSIER_STAND = Object.freeze({
  OFFEN: "offen",
  AUFGESCHOBEN: "aufgeschoben",
  ERLEDIGT: "erledigt",
});
export const DOSSIER_STAENDE = Object.freeze(Object.values(DOSSIER_STAND));

/** Le mot de chaque état, en allemand ; l'écran le traduit. */
export const DOSSIER_STAND_WORT = Object.freeze({
  offen: "Offen",
  aufgeschoben: "Aufgeschoben",
  erledigt: "Erledigt",
});

/** Les codes de la chronique d'un dossier. Ils sont aussi les codes d'action
 *  du Verlauf de la maison (libellés dans `modules/verlauf/aktionen.js`). */
export const DOSSIER_AKTION = Object.freeze({
  ANGELEGT: "dossier_angelegt",
  FAKT_GEAENDERT: "dossier_fakt_geaendert",
  LOESUNG_FESTGESTELLT: "dossier_loesung_festgestellt",
  FAKT_WIEDER_DA: "dossier_fakt_wieder_da",
  AUFGESCHOBEN: "dossier_aufgeschoben",
  AUFSCHUB_ABGELAUFEN: "dossier_aufschub_abgelaufen",
  ENTSCHIEDEN: "dossier_entschieden",
  LOESUNG_BESTAETIGT: "dossier_loesung_bestaetigt",
  WIEDER_GEOEFFNET: "dossier_wieder_geoeffnet",
  WEITERGEGEBEN: "dossier_weitergegeben",
  KETTE_GEOEFFNET: "dossier_kette_geoeffnet",
});

/** La phrase de chaque ligne de chronique, telle que le dossier la montre. */
export const DOSSIER_AKTION_WORT = Object.freeze({
  dossier_angelegt: "Dossier angelegt",
  dossier_fakt_geaendert: "Der Fakt hat sich geändert",
  dossier_loesung_festgestellt: "Lösung festgestellt: der Fakt steht nicht mehr in der Liste",
  dossier_fakt_wieder_da: "Der Fakt steht wieder in der Liste",
  dossier_aufgeschoben: "Aufgeschoben",
  dossier_aufschub_abgelaufen: "Aufschub abgelaufen",
  dossier_entschieden: "Entschieden",
  dossier_loesung_bestaetigt: "Lösung bestätigt",
  dossier_wieder_geoeffnet: "Wieder geöffnet",
  dossier_weitergegeben: "Weitergegeben",
  dossier_kette_geoeffnet: "Kette geöffnet",
});

/** Les refus, nommés. Le texte est une clé de traduction. */
export const DOSSIER_REFUS = Object.freeze({
  ungelesen: "Die Dossiers wurden nicht gelesen: es wird nichts geschrieben.",
  ohne_fakt: "Ohne Fakt entsteht kein Dossier.",
  nicht_gemessen: "Ein nicht gemessener Fakt eröffnet kein Dossier.",
  ohne_person: "Wer handelt, wird mit Namen eingetragen.",
  unbekannt: "Dieses Dossier gibt es nicht.",
  erledigt: "Dieses Dossier ist erledigt. Erst wieder öffnen.",
  grund_fehlt: "Dieser Schritt braucht einen Grund.",
  text_fehlt: "Eine Entscheidung braucht ihren Wortlaut.",
  bis_fehlt: "Ein Aufschub braucht ein Datum in der Zukunft.",
  keine_loesung: "Es ist keine Lösung festgestellt: der Fakt steht noch in der Liste.",
  nicht_wieder: "Nur ein erledigtes oder aufgeschobenes Dossier lässt sich wieder öffnen.",
  ohne_empfaenger: "Niemand ist als Empfänger genannt.",
  version: "Das Dossier wurde inzwischen geändert. Bitte die neue Fassung lesen.",
});
const refus = (code) => ({ refus: { code, text: DOSSIER_REFUS[code] } });

/** Les bornes : un registre qui grandit sans fin finit par peser sur chaque
 *  lecture. Un dossier OUVERT ne part jamais par le nombre ; seuls les plus
 *  anciens dossiers ERLEDIGT cèdent la place. */
export const DOSSIER_MAX = 300;
export const DOSSIER_VERLAUF_MAX = 60;
export const DOSSIER_FASSUNGEN_MAX = 5;

const liesListe = (liste) => (Array.isArray(liste) ? liste.filter((d) => d && typeof d === "object") : null);

/** L'identifiant d'un dossier : l'empreinte du fait et son rang. */
export const dossierIdFuer = (faktId, nr) => `dos-${empreinte(txt(faktId))}-${Number(nr) || 1}`;
export const istDossierId = (x) => /^dos-[0-9a-z]{1,8}-\d{1,4}$/.test(txt(x));

// ------------------------------------------------------------
//  LE FAIT, GARDÉ.
// ------------------------------------------------------------
/** Ce qu'on garde d'un fait de la file : tout ce que la page montre, et rien
 *  de calculé. Copié, jamais référencé : la file d'après ne doit pas
 *  réécrire le souvenir d'avant. */
export function faktSchnappschuss(e) {
  if (!e || typeof e !== "object" || !txt(e.id)) return null;
  const b = e.beleg && typeof e.beleg === "object" ? e.beleg : {};
  return {
    id: txt(e.id), regel: txt(e.regel) || null, ic: e.ic || null,
    schwere: txt(e.schwere) || null, impakt: e.impakt || null,
    text: txt(e.text) || null, ursache: txt(e.ursache) || null,
    besitzer: txt(e.besitzer) || null,
    baustelle: txt(e.baustelle) || null, sid: txt(e.sid) || null,
    tag: txt(e.tag) || null, wochentag: txt(e.wochentag) || null,
    beginn: txt(e.beginn) || null, frist: txt(e.frist) || null,
    person: txt(e.person) || null, grund: txt(e.grund) || null,
    stand: txt(e.stand) || null,
    anzahl: Number.isFinite(e.anzahl) ? e.anzahl : null,
    objekte: Array.isArray(e.objekte) ? e.objekte.map(txt).filter(Boolean) : [],
    betroffen: Array.isArray(e.betroffen) ? [...e.betroffen] : null,
    beleg: {
      schicht: txt(b.schicht) || null, quelle: txt(b.quelle) || null,
      autor: txt(b.autor) || null, zeit: txt(b.zeit) || null,
    },
    ziel: txt(e.ziel) || null, anker: txt(e.anker) || null,
  };
}

/** L'empreinte de ce qui, dans un fait, mérite une nouvelle fassung. */
export function schnappschussAbdruck(s) {
  if (!s) return "";
  return [s.text, s.stand, s.anzahl == null ? "" : s.anzahl, s.schwere, (s.objekte || []).join(",")].join("|");
}

// ------------------------------------------------------------
//  LES PETITES MAINS.
// ------------------------------------------------------------
function zeile(d, { aktion, wer = null, rolle = null, grund = null, jetzt, details = null }) {
  return {
    //  BUGS-947/S082-4 — L'IDENTIFIANT D'UNE LIGNE NE SE COMPTE PAS SUR UNE
    //  LISTE QUI SE VIDE PAR LA TÊTE. La chronique est bornée à
    //  DOSSIER_VERLAUF_MAX ; une fois pleine, `length + 1` rendait « :61 » à
    //  TOUTES les lignes suivantes, et deux écritures portaient le même
    //  identifiant. La version du dossier, elle, ne recule jamais : c'est elle
    //  qui numérote — la même valeur que la ligne porte déjà en `version`.
    id: `${d.id}:${(Number(d.version) || 0) + 1}`,
    ts: txt(jetzt) || null, aktion,
    akteur: txt(wer) || null, rolle: txt(rolle) || null,
    grund: txt(grund) || null, version: (Number(d.version) || 0) + 1,
    ...(details ? { details } : {}),
  };
}

/** Une écriture du dossier : version +1, ligne de chronique, date. */
function fortschreiben(d, aenderung, chronik) {
  const z = zeile(d, chronik);
  const verlauf = [...(d.verlauf || []), z];
  while (verlauf.length > DOSSIER_VERLAUF_MAX) verlauf.shift();
  return { ...d, ...aenderung, version: (Number(d.version) || 0) + 1, geaendertAm: z.ts, verlauf };
}

function beschneiden(liste) {
  if (liste.length <= DOSSIER_MAX) return liste;
  const erledigt = liste
    .filter((d) => d.stand === DOSSIER_STAND.ERLEDIGT)
    .sort((a, b) => txt(a.geaendertAm).localeCompare(txt(b.geaendertAm)));
  const weg = new Set(erledigt.slice(0, liste.length - DOSSIER_MAX).map((d) => d.id));
  return liste.filter((d) => !weg.has(d.id));
}

const ersetzen = (liste, neu) => liste.map((d) => (d.id === neu.id ? neu : d));

/** Le dossier en cours d'un fait (pas encore erledigt), ou `null`. */
export function aktivesDossier(liste, faktId) {
  const l = liesListe(liste) || [];
  const f = txt(faktId);
  return l.filter((d) => d.faktId === f && d.stand !== DOSSIER_STAND.ERLEDIGT)
    .sort((a, b) => (b.nr || 0) - (a.nr || 0))[0] || null;
}

/** Un dossier par son id, ou par le fait (le dossier en cours d'abord, sinon
 *  le plus récent). C'est ainsi que la page retrouve un dossier ouvert depuis
 *  la Lage (un fait) comme depuis la liste (un dossier). */
export function dossierFinden(liste, schluessel) {
  const l = liesListe(liste) || [];
  const s = txt(schluessel);
  if (!s) return null;
  const direkt = l.find((d) => d.id === s);
  if (direkt) return direkt;
  return aktivesDossier(l, s)
    || l.filter((d) => d.faktId === s).sort((a, b) => (b.nr || 0) - (a.nr || 0))[0]
    || null;
}

function geste(liste, id, { wer, version }) {
  const l = liesListe(liste);
  if (!l) return { fehler: refus("ungelesen") };
  const d = l.find((x) => x.id === txt(id)) || null;
  if (!d) return { fehler: refus("unbekannt") };
  if (!txt(wer)) return { fehler: refus("ohne_person") };
  // UNE VERSION PÉRIMÉE NE PASSE PAS. Sans version, le geste vient d'une
  // porte qui ne la connaît pas (banc, ordre de Josan) : il passe, comme
  // hier ; avec une version, elle doit être la bonne.
  if (version != null && Number(version) !== Number(d.version)) return { fehler: refus("version") };
  return { l, d };
}

// ------------------------------------------------------------
//  ① NAÎTRE SUR UN FAIT.
// ------------------------------------------------------------
/**
 *  Ouvre le dossier d'un fait, ou rend celui qui est déjà ouvert.
 *  IDEMPOTENT : deux ouvertures du même fait rendent le même dossier ; un fait
 *  qui revient après un dossier erledigt en ouvre un nouveau (n+1), qui
 *  nomme son prédécesseur.
 *
 *  @returns { liste, dossier, neu } ou { refus }.
 */
export function dossierAnlegen(liste, { fakt, profil = null, wer = null, rolle = null, woche = null, jetzt = null } = {}) {
  const l = liesListe(liste);
  if (!l) return refus("ungelesen");
  const s = faktSchnappschuss(fakt);
  if (!s) return refus("ohne_fakt");
  if (fakt.nichtGemessen) return refus("nicht_gemessen");
  const schon = aktivesDossier(l, s.id);
  if (schon) {
    // Le même dossier ; un profil de plus qui le regarde y est nommé.
    const p = txt(profil);
    if (p && !(schon.profile || []).includes(p)) {
      const neu = { ...schon, profile: [...(schon.profile || []), p] };
      return { liste: ersetzen(l, neu), dossier: neu, neu: false };
    }
    return { liste: l, dossier: schon, neu: false };
  }
  const frueher = l.filter((d) => d.faktId === s.id);
  const nr = frueher.reduce((m, d) => Math.max(m, Number(d.nr) || 0), 0) + 1;
  const vorgaenger = frueher.sort((a, b) => (b.nr || 0) - (a.nr || 0))[0] || null;
  const basis = {
    id: dossierIdFuer(s.id, nr), faktId: s.id, nr,
    vorgaenger: vorgaenger ? vorgaenger.id : null,
    profil: txt(profil) || null, profile: txt(profil) ? [txt(profil)] : [],
    woche: txt(woche) || null,
    stand: DOSSIER_STAND.OFFEN, version: 0,
    angelegtAm: txt(jetzt) || null, angelegtVon: txt(wer) || null,
    fakt: s, faktAbdruck: schnappschussAbdruck(s), faktDa: true,
    fassungen: [{ am: txt(jetzt) || null, abdruck: schnappschussAbdruck(s), text: s.text, anzahl: s.anzahl, stand: s.stand }],
    loesung: null, aufschub: null, entscheidungen: [], abschluss: null,
    weitergegebenAn: [], ketten: [], verlauf: [],
  };
  const dossier = fortschreiben(basis, {}, { aktion: DOSSIER_AKTION.ANGELEGT, wer, rolle, jetzt });
  return { liste: beschneiden([...l, dossier]), dossier, neu: true };
}

// ------------------------------------------------------------
//  ② LA FILE PARLE : LE DOSSIER CONSTATE.
// ------------------------------------------------------------
// ------------------------------------------------------------
//  BUGS-947 (lot L04, 16.10.2026) — LE REPORT ÉCHU SE MESURAIT PAR UNE
//  COMPARAISON DE CHAÎNES, et sans aucun fuseau.
//
//  `txt(d.aufschub.bis) <= now` rangeait deux dates dans l'ordre de
//  l'alphabet. Ça donne le bon verdict UNIQUEMENT si les deux côtés sont des
//  horodatages ISO complets en `Z`, de même longueur — ce qui est vrai
//  aujourd'hui par chance de format, pas par construction : `jetzt` vient d'un
//  `new Date().toISOString()`, et `bis` de l'écran. Rien ne l'exige. Dès qu'un
//  côté est un JOUR NU (`« 2026-11-20 »`, la forme que la maison écrit
//  partout ailleurs), la comparaison compare un préfixe : « 2026-10-16 » est
//  alphabétiquement PLUS PETIT que « 2026-10-16T05:00:00.000Z », donc un
//  report « jusqu'à aujourd'hui » expirerait dès 00:00, et pas le matin.
//
//  On compare donc des INSTANTS. Un jour nu est lu comme MINUIT À BERLIN —
//  le dossier revient CE JOUR-LÀ pour l'entreprise, pas à l'heure du poste
//  qui regarde — par `berlinInstant`, la porte que dates.js expose depuis ce
//  lot. Un horodatage complet garde son instant. Une date illisible d'un
//  côté ou de l'autre ne rend AUCUN verdict : un report dont on ne sait pas
//  s'il est échu n'est pas un report échu (`null` n'est pas `0`).
//
//  CE QUI RESTE À FAIRE AILLEURS, et qui n'est pas de ce fichier :
//  `src/modules/smart/components/DossierSchirm.jsx` l.146 construit le `bis`
//  avec `new Date(j, m - 1, t, 6, 0, 0, 0).toISOString()` — six heures du
//  matin DANS LE FUSEAU DU NAVIGATEUR. Depuis un poste à Los Angeles, le
//  dossier revient à 15:00 heure de Berlin. C'est l'appel de `berlinInstant`
//  le plus utile du dépôt, et il tient sur une ligne ; il est routé au
//  RAPPORT-L04. La correction ci-dessous est juste AVANT comme APRÈS ce
//  changement, puisqu'elle compare des instants.
// ------------------------------------------------------------
const TAG_NUR_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
/** L'instant qu'une borne de report désigne ; `null` si elle est illisible. */
const bisInstant = (x) => {
  const s = txt(x);
  if (!s) return null;
  const m = TAG_NUR_RE.exec(s);
  if (m) return berlinInstant(+m[1], +m[2], +m[3], 0, 0, 0);
  const d = revDate(s);
  return d && !isNaN(d) ? d : null;
};
/** `bis` est-il atteint à l'instant `jetzt` ? `false` quand on ne sait pas. */
const istVorbei = (bis, jetzt) => {
  const a = bisInstant(bis);
  const b = bisInstant(jetzt);
  return !!(a && b && a.getTime() <= b.getTime());
};

/**
 *  Rapproche les dossiers non erledigt de la file d'aujourd'hui.
 *  @param welt   le monde MESURÉ de la file (avec `akten` si lu).
 *  @param profil le profil dont la file donne les états récents des faits.
 *  @param woche  le lundi (ISO) de la semaine affichée.
 *  @returns { liste, geaendert, ereignisse: [{ dossierId, aktion }] }.
 */
export function dossiersAbgleichen(liste, { welt = null, profil = null, woche = null, jetzt = null, nurProfil = null } = {}) {
  const l = liesListe(liste);
  if (!l || !welt || typeof welt !== "object") return { liste: l, geaendert: false, ereignisse: [] };
  // R3.3 · Perf P2 (27.10.2026, décision de coordination) : `nurProfil` = le
  // constat ne touche que les dossiers DE ce profil (`d.profil`, celui qui l'a
  // ouvert) — c'est la seule session qui le persiste. Un dossier sans profil
  // (ancien) reste à qui le voit, comme avant.
  const np = txt(nurProfil);
  const zuPruefen = l.filter((d) => d.stand !== DOSSIER_STAND.ERLEDIGT && (!np || !txt(d.profil) || txt(d.profil) === np));
  if (!zuPruefen.length) return { liste: l, geaendert: false, ereignisse: [] };
  const stand = entscheidungAbgleich(zuPruefen.map((d) => d.faktId), welt);
  const akten = entscheidungsAktenIndex(welt.akten);
  const live = new Map();
  try { for (const e of entscheidungenFuer(txt(profil), welt)) if (e && !e.nichtGemessen) live.set(e.id, e); }
  catch { /* une file illisible ne change rien : on ne constate rien */ }
  const w = txt(woche);
  const now = txt(jetzt);
  const ereignisse = [];
  let neu = l;

  for (const d0 of zuPruefen) {
    let d = d0;
    const s = stand[d.faktId];
    const e = live.get(d.faktId) || null;

    // Le report échu : le dossier revient, AVEC son histoire.
    if (d.stand === DOSSIER_STAND.AUFGESCHOBEN && d.aufschub && istVorbei(d.aufschub.bis, now)) {
      d = fortschreiben(d, { stand: DOSSIER_STAND.OFFEN, aufschub: { ...d.aufschub, abgelaufen: true } },
        { aktion: DOSSIER_AKTION.AUFSCHUB_ABGELAUFEN, jetzt });
      ereignisse.push({ dossierId: d.id, aktion: DOSSIER_AKTION.AUFSCHUB_ABGELAUFEN });
    }

    if (s === ABSCHLUSS.ENTSCHIEDEN) {
      // UNE DÉCISION NOMMÉE FERME, et le dossier garde ses mots, sa main et
      // son heure : c'est ce qui l'a résolu.
      const a = akten.get(d.faktId) || {};
      const ent = { id: `${d.id}:e${(d.entscheidungen || []).length + 1}`, art: "entscheidung",
        text: txt(a.grund) || null, wer: txt(a.wer) || null, rolle: null, am: txt(a.zeit) || now || null,
        schliesst: true, quelle: "register" };
      const schonDa = (d.entscheidungen || []).some((x) => x.quelle === "register" && x.text === ent.text && x.am === ent.am);
      d = fortschreiben(d, {
        stand: DOSSIER_STAND.ERLEDIGT,
        entscheidungen: schonDa ? d.entscheidungen : [...(d.entscheidungen || []), ent],
        abschluss: { art: "entscheidung", wer: ent.wer, rolle: null, am: ent.am, text: ent.text },
        faktDa: false,
      }, { aktion: DOSSIER_AKTION.ENTSCHIEDEN, wer: ent.wer, grund: ent.text, jetzt });
      ereignisse.push({ dossierId: d.id, aktion: DOSSIER_AKTION.ENTSCHIEDEN });
    } else if (s === ABSCHLUSS.OFFEN && e) {
      const snap = faktSchnappschuss(e);
      const abdruck = schnappschussAbdruck(snap);
      if (d.loesung) {
        d = fortschreiben(d, { loesung: null, faktDa: true, fakt: snap, faktAbdruck: abdruck },
          { aktion: DOSSIER_AKTION.FAKT_WIEDER_DA, jetzt });
        ereignisse.push({ dossierId: d.id, aktion: DOSSIER_AKTION.FAKT_WIEDER_DA });
      } else if (abdruck !== d.faktAbdruck) {
        const fassungen = [...(d.fassungen || []), { am: now || null, abdruck, text: snap.text, anzahl: snap.anzahl, stand: snap.stand }];
        while (fassungen.length > DOSSIER_FASSUNGEN_MAX) fassungen.shift();
        d = fortschreiben(d, { fakt: snap, faktAbdruck: abdruck, faktDa: true, fassungen },
          { aktion: DOSSIER_AKTION.FAKT_GEAENDERT, jetzt });
        ereignisse.push({ dossierId: d.id, aktion: DOSSIER_AKTION.FAKT_GEAENDERT });
      }
    } else if (s === ABSCHLUSS.ERLEDIGT && !d.loesung) {
      // LA RÉSOLUTION CONSTATÉE, seulement sur la semaine où le dossier est
      // né : ailleurs, le fait n'a pas disparu, il est hors de vue.
      if (!d.woche || !w || d.woche === w) {
        d = fortschreiben(d, { loesung: { art: "fakt_weg", festgestelltAm: now || null }, faktDa: false },
          { aktion: DOSSIER_AKTION.LOESUNG_FESTGESTELLT, jetzt });
        ereignisse.push({ dossierId: d.id, aktion: DOSSIER_AKTION.LOESUNG_FESTGESTELLT });
      }
    }
    // `unklar` : la source est muette, on ne sait rien, rien ne bouge.
    if (d !== d0) neu = ersetzen(neu, d);
  }
  return { liste: neu, geaendert: neu !== l, ereignisse };
}

/**
 *  R3.3 · Perf P2 — LE CONSTAT POUR L'ÉCRAN, SANS RIEN ÉCRIRE. Un profil qui
 *  n'est pas le propriétaire d'un dossier voit ce que le constat dirait,
 *  sans le persister (seule la session de `d.profil` écrit). La version
 *  reste celle du magasin : un geste fait depuis cet écran garde son CAS.
 */
export function dossierAnzeige(liste, { welt = null, profil = null, woche = null, jetzt = null } = {}) {
  const l = liesListe(liste);
  if (!l) return l;
  let r;
  try { r = dossiersAbgleichen(l, { welt, profil, woche, jetzt }); } catch { return l; }
  if (!r || !r.geaendert) return l;
  const version = new Map(l.map((d) => [d.id, d.version]));
  return r.liste.map((d) => (version.has(d.id) && d.version !== version.get(d.id) ? { ...d, version: version.get(d.id) } : d));
}

// ------------------------------------------------------------
//  ③ LES GESTES. Chacun rend { liste, dossier, eintrag } ou { refus }.
//  La porte de la maison (Koordination, cloche, navigation) est appelée
//  par le magasin AVANT ; ici, le dossier note ce qui a été fait.
// ------------------------------------------------------------
/** Reporter jusqu'à une date, avec un motif. */
export function dossierAufschieben(liste, id, { bis, grund, wer, rolle = null, jetzt = null, version = null } = {}) {
  const g = geste(liste, id, { wer, version });
  if (g.fehler) return g.fehler;
  const { l, d } = g;
  if (d.stand === DOSSIER_STAND.ERLEDIGT) return refus("erledigt");
  if (!txt(grund)) return refus("grund_fehlt");
  // Même autorité que le constat d'échéance plus haut : on compare des
  // INSTANTS, pas des chaînes. Et une borne ILLISIBLE est refusée au lieu
  // d'être rangée : un report « jusqu'à on ne sait quand » n'est pas un report.
  if (!txt(bis) || !bisInstant(bis) || istVorbei(bis, jetzt)) return refus("bis_fehlt");
  const eintrag = { id: `${d.id}:e${(d.entscheidungen || []).length + 1}`, art: "aufschub",
    text: txt(grund), bis: txt(bis), wer: txt(wer), rolle: txt(rolle) || null, am: txt(jetzt) || null, schliesst: false };
  const neu = fortschreiben(d, {
    stand: DOSSIER_STAND.AUFGESCHOBEN,
    aufschub: { bis: txt(bis), grund: txt(grund), wer: txt(wer), am: txt(jetzt) || null },
    entscheidungen: [...(d.entscheidungen || []), eintrag],
  }, { aktion: DOSSIER_AKTION.AUFGESCHOBEN, wer, rolle, grund, jetzt, details: { bis: txt(bis) } });
  return { liste: ersetzen(l, neu), dossier: neu, eintrag };
}

/** Décider. `erledigen` ferme le dossier sur cette décision ; sinon elle
 *  est notée et le dossier reste ouvert. Le wortlaut est OBLIGATOIRE. */
export function dossierEntscheiden(liste, id, { text, erledigen = true, wer, rolle = null, jetzt = null, version = null } = {}) {
  const g = geste(liste, id, { wer, version });
  if (g.fehler) return g.fehler;
  const { l, d } = g;
  if (d.stand === DOSSIER_STAND.ERLEDIGT) return refus("erledigt");
  if (!txt(text)) return refus("text_fehlt");
  const eintrag = { id: `${d.id}:e${(d.entscheidungen || []).length + 1}`, art: "entscheidung",
    text: txt(text), wer: txt(wer), rolle: txt(rolle) || null, am: txt(jetzt) || null,
    schliesst: !!erledigen, quelle: "dossier" };
  const neu = fortschreiben(d, {
    entscheidungen: [...(d.entscheidungen || []), eintrag],
    ...(erledigen ? {
      stand: DOSSIER_STAND.ERLEDIGT, aufschub: null,
      abschluss: { art: "entscheidung", wer: eintrag.wer, rolle: eintrag.rolle, am: eintrag.am, text: eintrag.text },
    } : {}),
  }, { aktion: DOSSIER_AKTION.ENTSCHIEDEN, wer, rolle, grund: text, jetzt, details: { erledigen: !!erledigen } });
  return { liste: ersetzen(l, neu), dossier: neu, eintrag };
}

/** Confirmer la résolution constatée : le dossier se ferme, avec la main
 *  qui l'a confirmée et l'heure où la file l'avait constatée. */
export function dossierLoesungBestaetigen(liste, id, { wer, rolle = null, text = null, jetzt = null, version = null } = {}) {
  const g = geste(liste, id, { wer, version });
  if (g.fehler) return g.fehler;
  const { l, d } = g;
  if (d.stand === DOSSIER_STAND.ERLEDIGT) return refus("erledigt");
  if (!d.loesung) return refus("keine_loesung");
  const eintrag = { id: `${d.id}:e${(d.entscheidungen || []).length + 1}`, art: "loesung",
    text: txt(text) || null, wer: txt(wer), rolle: txt(rolle) || null, am: txt(jetzt) || null,
    festgestelltAm: d.loesung.festgestelltAm || null, schliesst: true };
  const neu = fortschreiben(d, {
    stand: DOSSIER_STAND.ERLEDIGT, aufschub: null,
    entscheidungen: [...(d.entscheidungen || []), eintrag],
    abschluss: { art: "loesung", wer: eintrag.wer, rolle: eintrag.rolle, am: eintrag.am,
      text: eintrag.text, festgestelltAm: eintrag.festgestelltAm },
  }, { aktion: DOSSIER_AKTION.LOESUNG_BESTAETIGT, wer, rolle, grund: text, jetzt });
  return { liste: ersetzen(l, neu), dossier: neu, eintrag };
}

/** Rouvrir un dossier erledigt ou reporté, avec son motif. Ce qui a été
 *  décidé ne s'efface pas : la décision reste dans `entscheidungen`, et
 *  l'ancien abschluss part dans la chronique. */
export function dossierWiederOeffnen(liste, id, { grund, wer, rolle = null, jetzt = null, version = null } = {}) {
  const g = geste(liste, id, { wer, version });
  if (g.fehler) return g.fehler;
  const { l, d } = g;
  if (d.stand === DOSSIER_STAND.OFFEN) return refus("nicht_wieder");
  if (!txt(grund)) return refus("grund_fehlt");
  const eintrag = { id: `${d.id}:e${(d.entscheidungen || []).length + 1}`, art: "wieder",
    text: txt(grund), wer: txt(wer), rolle: txt(rolle) || null, am: txt(jetzt) || null, schliesst: false };
  const neu = fortschreiben(d, {
    stand: DOSSIER_STAND.OFFEN, aufschub: null, abschluss: null,
    entscheidungen: [...(d.entscheidungen || []), eintrag],
  }, { aktion: DOSSIER_AKTION.WIEDER_GEOEFFNET, wer, rolle, grund, jetzt,
    details: { vorher: d.stand, frueherAbschluss: d.abschluss || null } });
  return { liste: ersetzen(l, neu), dossier: neu, eintrag };
}

/** Le relais : le dossier part chez un autre profil (la cloche est la
 *  porte ; ici, le dossier note à qui, et le profil rejoint ses lecteurs). */
export function dossierWeitergeben(liste, id, { an, notiz = null, wer, rolle = null, jetzt = null, version = null } = {}) {
  const g = geste(liste, id, { wer, version });
  if (g.fehler) return g.fehler;
  const { l, d } = g;
  if (d.stand === DOSSIER_STAND.ERLEDIGT) return refus("erledigt");
  const ziel = txt(an);
  if (!ziel) return refus("ohne_empfaenger");
  const eintrag = { id: `${d.id}:e${(d.entscheidungen || []).length + 1}`, art: "relais",
    an: ziel, text: txt(notiz) || null, wer: txt(wer), rolle: txt(rolle) || null, am: txt(jetzt) || null, schliesst: false };
  const neu = fortschreiben(d, {
    entscheidungen: [...(d.entscheidungen || []), eintrag],
    weitergegebenAn: [...new Set([...(d.weitergegebenAn || []), ziel])],
    profile: [...new Set([...(d.profile || []), ziel])],
  }, { aktion: DOSSIER_AKTION.WEITERGEGEBEN, wer, rolle, grund: notiz, jetzt, details: { an: ziel } });
  return { liste: ersetzen(l, neu), dossier: neu, eintrag };
}

/** La chaîne ouverte depuis le dossier : notée, avec son identifiant. */
export function dossierKetteVermerken(liste, id, { ketteId = null, wer, rolle = null, jetzt = null } = {}) {
  const g = geste(liste, id, { wer, version: null });
  if (g.fehler) return g.fehler;
  const { l, d } = g;
  const k = txt(ketteId) || null;
  // 18.10.2026 · train 4 (famille Q20) — LA MÊME CHAÎNE NOTÉE DEUX FOIS N'EST
  // NOTÉE QU'UNE FOIS : le magasin le disait déjà (`ketten` est un ensemble),
  // mais la chronique, elle, prenait une ligne KETTE_GEOEFFNET à chaque rejeu
  // du même clic (mesuré par la course : le dossier gonflait d'une ligne par
  // double clic). L'état et sa chronique racontent la même histoire.
  if (k && (d.ketten || []).includes(k))
    return { liste: l, dossier: d, eintrag: null, unveraendert: true };
  const neu = fortschreiben(d, {
    ketten: k ? [...new Set([...(d.ketten || []), k])] : (d.ketten || []),
  }, { aktion: DOSSIER_AKTION.KETTE_GEOEFFNET, wer, rolle, jetzt, details: { ketteId: k } });
  return { liste: ersetzen(l, neu), dossier: neu, eintrag: null };
}

// ------------------------------------------------------------
//  ④ LIRE : LA LISTE, LES GESTES POSSIBLES, LA CHRONIQUE.
// ------------------------------------------------------------
/** Les gestes qu'un dossier offre dans son état. L'écran n'en invente pas. */
export function dossierGesten(d) {
  if (!d || typeof d !== "object") return [];
  if (d.stand === DOSSIER_STAND.ERLEDIGT) return ["wieder"];
  const g = [];
  if (d.loesung) g.push("loesung");
  g.push("entscheiden");
  if (d.stand === DOSSIER_STAND.OFFEN) g.push("aufschieben");
  else g.push("wieder");
  g.push("weitergeben");
  return g;
}

/** Un profil voit-il ce dossier ? Celui qui l'a ouvert, ceux à qui il a été
 *  passé, le responsable du fait, et l'Administration et la direction. */
export function dossierSichtbar(d, profil) {
  const p = txt(profil);
  if (!d || !p) return false;
  if (p === "master" || p === "chefin") return true;
  if ((d.profile || []).includes(p)) return true;
  if ((d.weitergegebenAn || []).includes(p)) return true;
  return !!(d.fakt && d.fakt.besitzer === p);
}

const SCHWERE_RANG = { rot: 0, orange: 1, info: 2 };

/** La ligne d'un dossier dans la liste : ce qu'il faut pour le reconnaître
 *  et savoir s'il attend quelqu'un. */
export function dossierZeile(d) {
  const f = d.fakt || {};
  return {
    id: d.id, faktId: d.faktId, nr: d.nr || 1, stand: d.stand,
    ic: f.ic || null, schwere: f.schwere || null, text: f.text || null,
    objekte: [...(f.objekte || []), f.person, f.baustelle].filter(Boolean)
      .filter((x, i, a) => a.indexOf(x) === i),
    loesungFestgestellt: !!d.loesung && d.stand !== DOSSIER_STAND.ERLEDIGT,
    faktDa: d.faktDa !== false,
    aufschubBis: d.stand === DOSSIER_STAND.AUFGESCHOBEN && d.aufschub ? d.aufschub.bis || null : null,
    abschluss: d.abschluss || null,
    angelegtAm: d.angelegtAm || null, geaendertAm: d.geaendertAm || null,
    entscheidungen: (d.entscheidungen || []).length,
  };
}

/**
 *  LA LISTE DES DOSSIERS, en trois piles. `null` à la lecture rend
 *  `gelesen: false` : « pas encore lu » n'est pas « aucun dossier ».
 */
export function dossierListe(liste, { profil = null } = {}) {
  const l = liesListe(liste);
  if (!l) return { gelesen: false, offen: [], aufgeschoben: [], erledigt: [], zahlen: null };
  const sichtbar = txt(profil) ? l.filter((d) => dossierSichtbar(d, profil)) : l;
  const zeilen = sichtbar.map(dossierZeile);
  const offen = zeilen.filter((z) => z.stand === DOSSIER_STAND.OFFEN)
    .sort((a, b) => (Number(b.loesungFestgestellt) - Number(a.loesungFestgestellt))
      || ((SCHWERE_RANG[a.schwere] ?? 3) - (SCHWERE_RANG[b.schwere] ?? 3))
      || txt(b.geaendertAm).localeCompare(txt(a.geaendertAm)));
  const aufgeschoben = zeilen.filter((z) => z.stand === DOSSIER_STAND.AUFGESCHOBEN)
    .sort((a, b) => txt(a.aufschubBis).localeCompare(txt(b.aufschubBis)));
  const erledigt = zeilen.filter((z) => z.stand === DOSSIER_STAND.ERLEDIGT)
    .sort((a, b) => txt(b.abschluss && b.abschluss.am).localeCompare(txt(a.abschluss && a.abschluss.am)));
  return {
    gelesen: true, offen, aufgeschoben, erledigt,
    zahlen: {
      offen: offen.length, aufgeschoben: aufgeschoben.length, erledigt: erledigt.length,
      loesungFestgestellt: offen.filter((z) => z.loesungFestgestellt).length,
    },
  };
}

/** La chronique du dossier dans la forme que `dossierFuer` lit pour sa
 *  section Verlauf (`ref` porte le fait, pour que le rapprochement par
 *  `refTrifft` la retienne). La phrase est celle de la chronique. */
export function dossierVerlaufFuerSchirm(d) {
  if (!d || !Array.isArray(d.verlauf)) return null;
  return d.verlauf.map((v) => ({
    id: v.id, ts: v.ts, aktion: DOSSIER_AKTION_WORT[v.aktion] || v.aktion,
    akteur: v.akteur, rolle: v.rolle, grund: v.grund, ref: d.faktId,
  }));
}

// ------------------------------------------------------------
//  ⑤ LA CHAÎNE D'UN FAIT.
//
//  Une chaîne (`lib/ketten`) ne connaît pas les faits de la file : elle
//  connaît sa Schicht, son chantier, sa personne (son `kontext`). Le dossier
//  la retrouve par ces trois clés, dans cet ordre, et prend la plus récente
//  qui n'a pas été abandonnée. Rien ne se devine : sans clé commune, pas de
//  chaîne, et la page le dit.
// ------------------------------------------------------------
const klein = (v) => txt(v).toLowerCase();
export function ketteFuerFakt(ketten, fakt) {
  if (!Array.isArray(ketten) || !fakt) return null;
  const f = fakt;
  const passt = (k) => {
    const x = (k && k.kontext) || {};
    if (f.sid && txt(x.sid) && txt(x.sid) === f.sid) return true;
    const bs = klein(x.baustelle) || klein(x.baustelleKey);
    if (f.baustelle && bs && bs === klein(f.baustelle)) return true;
    const p = klein(x.abwesender) || klein(x.name);
    return !!(f.person && p && p === klein(f.person));
  };
  return ketten
    .filter((k) => k && txt(k.id) && txt(k.stand) !== "abgebrochen" && passt(k))
    .sort((a, b) => txt(b.geaendertAm || b.eroeffnetAm).localeCompare(txt(a.geaendertAm || a.eroeffnetAm)))[0] || null;
}
