// ============================================================
//  UNTERKUNFT-ENTSCHEIDUNG — le besoin, l'économie et l'urgence, EXPLIQUÉS.
//  Phase F, update 13 du concept de professionnalisation (Wortlaut 219),
//  paramètres de la clause 224.
//
//  CE QUI EXISTAIT, ET POURQUOI IL NE SUFFISAIT PAS. Le module sait déjà
//  répondre « ce Mitarbeiter a-t-il probablement besoin d'un lit » :
//  `maBedarfStufe` (logic.js) compare le domicile et la Baustelle par
//  l'heuristique PLZ de `lib/geo.js` et rend nah, mittel ou fern. Trois mots,
//  et aucun chiffre. Personne ne peut relire pourquoi : ni la distance, ni sa
//  qualité de source, ni le nombre de nuits, ni ce que coûtent les trajets
//  répétés, ni ce que coûte l'offre, ni l'écart entre les deux, ni le jour où
//  la décision devient tardive.
//
//  CE FICHIER NE REMPLACE PAS CES TROIS MOTS : il les DATE, les CHIFFRE et
//  les MOTIVE. `maBedarfStufe` reste la porte d'entrée rapide de
//  l'Einsatztabelle (colonne 🏠), et il ne change pas d'un mot.
//
//  LES CINQ RÈGLES QUE CE FICHIER NE FRANCHIT JAMAIS :
//
//   1. AUCUNE VALEUR INVENTÉE. Une distance non calculée vaut `unbekannt`,
//      pas zéro. Un prix par nuit absent rend `pruefen`, pas un verdict
//      chiffré. `null` n'est pas `[]`, et un `x || {}` masquerait un manque.
//
//   2. LA QUALITÉ DE LA SOURCE SE DIT AVEC LA VALEUR. Trois états seulement :
//      `berechnet` (un itinéraire routier a répondu), `geschaetzt`
//      (l'heuristique PLZ de `lib/geo.js`, nommée comme telle : deux chiffres
//      de code postal ne sont pas une route), `unbekannt`.
//
//   3. TANT QUE LA RÈGLE DU TRAJET N'EST PAS DITE, C'EST « Regel fehlt ».
//      Tankgeld OU coût kilométrique, jamais les deux. Sans règle choisie,
//      aucun montant de trajet ne sort d'ici : un comparatif fondé sur une
//      règle devinée serait une recommandation devinée.
//
//   4. LES SEUILS SONT DES PROPOSITIONS TANT QUE JOSAN NE LES A PAS
//      CONFIRMÉS (clause 224 du Wortlaut). 400 km, 3 h 00, deux jours,
//      15 % : ce sont les valeurs que Proprietaire a corrigées le 29.09, et il a
//      dit lui-même qu'elles entrent « comme réglages datés, marqués
//      vorläufig jusqu'à confirmation explicite ». Chaque paramètre porte
//      donc sa marque, et l'écran la montre.
//
//   5. RIEN NE SE RÉSERVE ICI. La distance déclenche un EXAMEN, jamais un
//      achat. Ce fichier calcule, explique et propose ; la décision est
//      humaine et s'enregistre par la porte `unterkunftEntscheidungRepository`.
//      Aucun plafond par nuit n'existe dans les pièces (clause 224 ⑥) : il
//      reste `null`, et un `null` ne se lit pas comme « pas de limite
//      décidée », il se lit comme « à fixer par JOSAN ».
//
//  ET L'ADRESSE PRIVÉE NE SORT PAS. Le lien de recherche externe se
//  construit avec la DESTINATION et les DATES, et `sucheVorlage` n'a même pas
//  de paramètre pour le domicile : ce qui n'entre pas dans une fonction n'en
//  sort jamais (Proprietaire, update 13 : « Ne pas exposer l'adresse privée du
//  salarié au destinataire d'un lien externe »).
// ============================================================
import { clean, euro, anzahlText } from "../../lib/format.js";
import { isoDay, revDate, heuteIso, berlinDatum } from "../../lib/dates.js";
// DÉCISION 37 : la garde « qui confirme a un NOM » compare aux libellés de
// rôle, et les lit de leur seule source. Un tableau recopié ici divergerait au
// premier renommage de rôle (c'est la même raison que `betragVorschlag`).
import { DROLE_LABEL } from "../../lib/roles.js";
// LA RÈGLE DU TANKGELD NE SE RECOPIE PAS. `betragVorschlag` est la seule
// écriture de la maison pour « km × consommation × prix », et le rôle
// Kraftstoff en approuve les paramètres (clause 224 ④). Une seconde copie ici
// divergerait le jour où le rôle change un chiffre.
import { betragVorschlag, rund2 } from "../kraftstoff/logic.js";
import { naechteVollAn, MAX_TAGE_GESTERN, MAX_TAGE_LISTE, ZEITRAUM_ZU_LANG } from "../../lib/naechteVoll1222.js";

/** Les trois qualités de source, et rien d'autre. */
export const QUELLE_STUFEN = Object.freeze(["berechnet", "geschaetzt", "unbekannt"]);
export const QUELLE_LABEL = Object.freeze({
  berechnet: "berechnet", geschaetzt: "geschätzt", unbekannt: "unbekannt",
});
/** L'heuristique PLZ de `lib/geo.js` est une ESTIMATION, et se nomme ainsi. */
export const QUELLE_PLZ = "geschaetzt";

/** Les deux règles de trajet possibles. Jamais les deux à la fois. */
export const FAHRT_REGELN = Object.freeze(["tankgeld", "km_satz"]);

/** La marque de la clause 224 : ces seuils ne sont pas une politique. */
export const PARAMETER_MARKE = "Vorschlag, von JOSAN zu bestätigen";

/** Les paramètres de la décision. Les six premiers portent la marque de la
 *  clause 224 tant que JOSAN ne les a pas confirmés.
 *
 *  `maxProNacht` reste `null` : aucun plafond officiel n'est présent dans les
 *  pièces, et un plafond inventé serait une politique inventée. */
export const ENTSCHEIDUNG_PARAMETER_STANDARD = Object.freeze({
  kandidatAbKm: 400,
  kandidatAbMinuten: 180,
  mindestTageInFolge: 2,
  empfehlungAbErsparnisProzent: 15,
  zimmerTeilenErlaubt: false,
  maxProNachtEuro: null,
  // Le délai de décision : à partir de combien de jours avant le départ la
  // question devient tardive. Réglable, proposé, jamais officiel.
  entscheidungsVorlaufTage: 3,
  // La règle du trajet. `null` = « Regel fehlt », et c'est un ÉTAT.
  fahrtRegel: null,
  kmSatzEuro: null,
  verbrauchL100: null,
  preisEurL: null,
  weitereFahrtkostenEuro: 0,
  // La base de recherche externe. Vide tant que le lien et ses conditions
  // n'ont pas été vérifiés : l'application n'affirme pas réserver.
  sucheBasisUrl: "",
  // La confirmation de JOSAN, quand elle vient : une date ISO et un nom.
  bestaetigtAm: "",
  bestaetigtVon: "",
  // 07.10.2026 — LA SÉLECTION SE RÈGLE EN PROFONDEUR. Proprietaire : « on doit
  // pouvoir paramétrer en profondeur les paramètres qui sélectionnent les
  // candidats ». Les DÉFAUTS reproduisent exactement la sélection d'avant :
  // les régler est un choix de la maison, ne pas les toucher ne change rien.
  //
  // Les deux seuils de route : l'un OU l'autre suffit (« oder »), ou les DEUX
  // sont exigés (« und »).
  kandidatVerknuepfung: "oder",
  // Les cinq raisons qui OUVRENT une candidature automatique (`pruefung.js`,
  // `kandidatenAuswahl`). Chacune se coupe ; aucune n'invente de seuil.
  auswahlGruende: { entfernung: true, kosten: true, strecke: true, ruhezeit: true, schaetzung: true },
  // Les personnes que le tour automatique n'inscrit JAMAIS (logement de
  // fonction, refus connu, domicile sur le chantier). Le compte rendu les
  // nomme : une exclusion ne passe pas en silence. La main peut toujours les
  // inscrire.
  nieKandidat: [],
});

/** Les deux façons de combiner les seuils de route. */
export const KANDIDAT_VERKNUEPFUNGEN = Object.freeze(["oder", "und"]);

/** Les cinq raisons d'une candidature automatique, dans l'ordre de l'écran. */
export const AUSWAHL_GRUENDE = Object.freeze(["entfernung", "kosten", "strecke", "ruhezeit", "schaetzung"]);
export const AUSWAHL_GRUND_TEXT = Object.freeze({
  entfernung: "Entfernung oder Fahrzeit über der Schwelle",
  kosten: "Fahrtkosten aus den eigenen Tankanfragen",
  strecke: "gemessene Strecke (Hand, Matrix oder Tankanfrage)",
  ruhezeit: "Ruhezeit unter 11 h zwischen zwei Schichten (ArbZG §5), wenn er nicht in der Nähe wohnt",
  schaetzung: "Entfernung nach Postleitzahl geschätzt, wenn er nicht in der Nähe wohnt",
});

/** Les raisons ACTIVES, chaque raison absente gardant son défaut. Un objet
 *  partiel ne coupe donc rien par oubli : seul un `false` écrit coupe. */
export function auswahlGruendeVon(regeln) {
  const r = regeln && typeof regeln === "object" && regeln.auswahlGruende
    && typeof regeln.auswahlGruende === "object" ? regeln.auswahlGruende : {};
  const out = {};
  for (const g of AUSWAHL_GRUENDE) out[g] = r[g] === false ? false : true;
  return out;
}

/** La liste d'exclusion, nettoyée : des noms, sans doublon, sans vide. */
export function nieKandidatVon(regeln) {
  const l = regeln && Array.isArray(regeln.nieKandidat) ? regeln.nieKandidat : [];
  const out = [];
  for (const n of l) {
    const s = typeof n === "string" ? clean(n) : "";
    if (s && !out.some((x) => x.toLowerCase() === s.toLowerCase())) out.push(s);
  }
  return out;
}

/** Les champs que la clause 224 marque « Vorschlag ». */
export const VORSCHLAG_FELDER = Object.freeze(["kandidatAbKm", "kandidatAbMinuten",
  "mindestTageInFolge", "empfehlungAbErsparnisProzent", "zimmerTeilenErlaubt",
  "maxProNachtEuro", "entscheidungsVorlaufTage"]);

export const parameterMitStandard = (p) =>
  ({ ...ENTSCHEIDUNG_PARAMETER_STANDARD, ...(p && typeof p === "object" ? p : {}) });

/** Une distance, écrite comme la maison écrit ses nombres : la virgule
 *  décimale, et une espace INSÉCABLE avant l'unité (clause 307). */
export const kmText = (n) => {
  // `Number(null)`, `Number("")`, `Number([])` et `Number(false)` valent
  // ZÉRO : sans ces deux lignes, une distance inconnue s'écrivait « 0 km »,
  // donc un inconnu montré comme un fait. Pris par son propre banc. Un
  // nombre, ou une chaîne qui en porte un : rien d'autre n'est une distance.
  if (typeof n !== "number" && typeof n !== "string") return "";
  if (typeof n === "string" && !clean(n)) return "";
  const v = Number(n);
  if (!Number.isFinite(v)) return "";
  // `toFixed(2)` garantit les deux décimales, donc le point est toujours là :
  // on ne risque pas de manger le zéro d'un « 10 » sans décimales.
  return `${v.toFixed(2).replace(/\.?0+$/, "").replace(".", ",")}\u00A0km`;
};

// ------------------------------------------------------------
//  DÉCISION 37 — « VON JOSAN BESTÄTIGEN », ET QUI CONFIRME A UN NOM.
//
//  LE TEXTE QUI FAIT FOI (décisions 21 à 57, n° 37) : « Un geste "von JOSAN
//  bestätigen", oui, et tant qu'il n'est pas posé la valeur s'affiche comme
//  proposée et non comme fixée. Une valeur par défaut qu'on prend pour une
//  décision de la maison est exactement le piège que cette app passe son
//  temps à fermer. »
//
//  CE QUI MANQUAIT, ET CE QUI NE MANQUAIT PAS. Les deux champs existaient
//  (`bestaetigtAm`, `bestaetigtVon`, ci-dessus), la marque se lisait déjà à
//  l'écran, et la porte d'écriture existait (`parameterSetzen`). Il ne
//  manquait que le GESTE : c'est « le déclencheur manquant » de la maison, la
//  règle juste que rien n'appelle.
//
//  ET LA GARDE QUI VA AVEC (Wortlaut 260). Le 01.10, dix-sept endroits de
//  l'app passaient un LIBELLÉ DE RÔLE là où il fallait une personne —
//  « Verwaltung » à la place d'un nom. Les dix-sept sont corrigés, et leur
//  patron garde un dernier recours : `akteurPerson(…) || DROLE_LABEL[drole]
//  || "Verwaltung"`. Donc une session sans personne peut encore présenter une
//  FONCTION à cette porte. Sur un registre qui dit « qui a décidé pour la
//  maison », ce dernier recours serait un faux nom : la porte le REFUSE EN
//  DISANT POURQUOI, au lieu de l'écrire en silence.
//
//  ET LA GARDE VIT ICI, PAS CHEZ L'APPELANT. La leçon du jour : une garde qui
//  vit chez l'appelant est une garde qu'on oublie. L'écran empêche le geste et
//  dit son motif ; la porte le refuse de toute façon.
// ------------------------------------------------------------
/** TOUS les libellés de rôle, lus de leur SEULE source. Une copie ici
 *  divergerait le jour où un rôle est renommé, et la garde laisserait alors
 *  passer le nouveau nom de fonction. */
const ROLLEN_LABELS = Object.freeze(Object.values(DROLE_LABEL).map((l) => clean(l).toLowerCase()));

/** Qui confirme pour JOSAN a un NOM. Rend `{ ok, name, grund }`, jamais un
 *  booléen seul : un refus doit dire son motif. */
export function bestaetigerPruefen(akteur) {
  // UN NOM EST UNE CHAÎNE, ET RIEN D'AUTRE. Pris par son propre banc le
  // 01.10 : `clean` passe par `String(x ?? "")`, donc `{}` devient
  // « [object Object] », `0` devient « 0 » et `false` devient « false ».
  // Trois valeurs qui ne sont pas des noms, et qui se seraient inscrites au
  // registre comme la personne ayant tranché pour la maison.
  const name = typeof akteur === "string" ? clean(akteur) : "";
  if (!name)
    return { ok: false, name: "",
      grund: "Die Sitzung trägt keinen Namen: wer für JOSAN bestätigt, wird mit Namen eingetragen." };
  if (ROLLEN_LABELS.includes(name.toLowerCase()))
    return { ok: false, name: "",
      grund: `„${name}“ ist eine Funktion und kein Name: wer für JOSAN bestätigt, wird mit Namen eingetragen.` };
  return { ok: true, name, grund: "" };
}

/** L'état de la confirmation, lu UNE fois pour les deux familles de
 *  paramètres (les sept de la clause 224 et les quatre du Tankgeld).
 *
 *  Une date illisible n'est PAS une confirmation : elle s'afficherait
 *  « bestätigt am — », donc elle affirmerait sans dire quand. */
export function bestaetigungStand(regeln) {
  const P = parameterMitStandard(regeln);
  const am = clean(P.bestaetigtAm);
  const von = clean(P.bestaetigtVon);
  const lesbar = !!am && !!revDate(am);
  return { bestaetigt: lesbar, am: lesbar ? am : "", von: lesbar ? von : "" };
}

/** La phrase d'une confirmation, au format de date de la maison. Le jour se
 *  STOCKE en ISO et s'AFFICHE en allemand : une forme qui ne colle pas à celle
 *  de la ligne voisine se lit comme une absence. */
export function bestaetigungText(stand) {
  const s = stand || {};
  if (!s.bestaetigt) return "";
  return `Von JOSAN bestätigt am ${berlinDatum(s.am)}${s.von ? ` (${s.von})` : ""}`;
}

/** Le patch exact que le geste écrit, et RIEN de plus : confirmer ne touche à
 *  aucun seuil. Rend `null` quand l'acteur n'est pas une personne — l'appelant
 *  n'a alors rien à écrire, et `bestaetigerPruefen` lui dit pourquoi. */
export function bestaetigungPatch(akteur, heute) {
  const p = bestaetigerPruefen(akteur);
  if (!p.ok) return null;
  const tag = clean(heute);
  return { bestaetigtAm: tag && revDate(tag) ? tag : heuteIso(), bestaetigtVon: p.name };
}

/** Chaque paramètre AVEC sa marque. L'écran ne devine pas laquelle : il la
 *  lit ici, et un paramètre confirmé cite le jour et le nom de qui a
 *  confirmé (clause 224). */
export function parameterMarken(regeln) {
  const P = parameterMitStandard(regeln);
  const stand = bestaetigungStand(regeln);
  return VORSCHLAG_FELDER.map((feld) => ({
    feld,
    wert: P[feld],
    marke: stand.bestaetigt ? "bestaetigt" : "vorschlag",
    text: stand.bestaetigt ? bestaetigungText(stand) : PARAMETER_MARKE,
  }));
}

// ------------------------------------------------------------
//  ① LES ENTRÉES, AVEC LEUR QUALITÉ DE SOURCE.
// ------------------------------------------------------------
/** Une mesure et d'où elle vient. Une valeur non finie n'est pas zéro :
 *  c'est `unbekannt`, et la qualité suit la valeur, jamais l'inverse. */
export function messwert(wert, quelle) {
  const q = QUELLE_STUFEN.includes(quelle) ? quelle : "unbekannt";
  const n = Number(wert);
  if (wert == null || wert === "" || !Number.isFinite(n))
    return { wert: null, quelle: "unbekannt", bekannt: false };
  if (q === "unbekannt") return { wert: n, quelle: "unbekannt", bekannt: false };
  return { wert: n, quelle: q, bekannt: true };
}

/** La distance et la durée d'un aller simple, avec leur qualité.
 *
 *  `routeKm` / `routeMinuten` viennent d'un itinéraire routier : `berechnet`.
 *  `plzStufe` vient de `naehe()` (lib/geo.js) : `geschaetzt`, et alors la
 *  distance reste INCONNUE. Deux chiffres de code postal disent « loin »,
 *  ils ne disent pas « 412 km ». */
export function entfernungLesen({ routeKm = null, routeMinuten = null, plzStufe = "" } = {}) {
  const km = messwert(routeKm, "berechnet");
  const min = messwert(routeMinuten, "berechnet");
  const stufe = clean(plzStufe);
  if (km.bekannt || min.bekannt)
    return { km, minuten: min, stufe: stufe || null, stufenQuelle: stufe ? QUELLE_PLZ : null };
  return {
    km: { wert: null, quelle: "unbekannt", bekannt: false },
    minuten: { wert: null, quelle: "unbekannt", bekannt: false },
    stufe: stufe || null,
    stufenQuelle: stufe ? QUELLE_PLZ : null,
  };
}

// ------------------------------------------------------------
//  ② LES JOURS CONSÉCUTIFS, ET LES NUITS QU'ILS DEMANDENT.
// ------------------------------------------------------------
/** La plus longue suite de jours qui se touchent, dans une liste de jours
 *  ISO. Les doublons ne comptent qu'une fois : le classeur répète parfois la
 *  même note, et une répétition n'est pas un jour de plus. */
export function tageInFolge(tage = []) {
  const jours = [...new Set((Array.isArray(tage) ? tage : [])
    .map((t) => clean(t).slice(0, 10)).filter((t) => /^\d{4}-\d{2}-\d{2}$/.test(t)))].sort();
  if (!jours.length) return { laenge: 0, von: "", bis: "", bloecke: [] };
  const bloecke = [];
  let start = jours[0], vorher = jours[0];
  const tagNach = (t) => {
    const d = revDate(t + "T12:00:00");
    if (!d) return "";
    d.setDate(d.getDate() + 1);
    return isoDay(d);
  };
  for (let i = 1; i < jours.length; i += 1) {
    if (jours[i] === tagNach(vorher)) { vorher = jours[i]; continue; }
    bloecke.push({ von: start, bis: vorher });
    start = jours[i]; vorher = jours[i];
  }
  bloecke.push({ von: start, bis: vorher });
  const laenge = (b) => Math.round(
    (new Date(b.bis + "T12:00:00") - new Date(b.von + "T12:00:00")) / 86400000) + 1;
  const laengster = bloecke.reduce((a, b) => (laenge(b) > laenge(a) ? b : a), bloecke[0]);
  return { laenge: laenge(laengster), von: laengster.von, bis: laengster.bis, bloecke };
}

/** Une Schicht est-elle une Schicht de NUIT ? Lue dans l'horaire du plan
 *  (« 20:00 - 06:00 »). La réponse est `null` quand l'horaire est absent ou
 *  illisible : une équipe dont on ignore les heures n'est pas une équipe de
 *  jour par défaut, et compter ses nuits comme celles d'une équipe de jour en
 *  retirerait une. */
export function istNachtschicht(uhrzeit) {
  const s = clean(uhrzeit);
  const m = /^(\d{1,2})[:.](\d{2})\s*[-–]\s*(\d{1,2})[:.](\d{2})/.exec(s);
  if (!m) return null;
  const von = (+m[1]) * 60 + (+m[2]);
  const bis = (+m[3]) * 60 + (+m[4]);
  // Un service qui franchit minuit, ou qui commence le soir : c'est la nuit.
  if (bis < von) return true;
  return von >= 19 * 60;
}

/** Les nuits nécessaires, et la formule qui les donne.
 *
 *  UNE SCHICHT DE JOUR sur N jours qui se suivent demande N−1 nuits : on
 *  dort ENTRE deux journées, pas après la dernière.
 *
 *  UNE SCHICHT DE NUIT demande N nuits, et ce n'est pas la même arithmétique :
 *  l'homme travaille la nuit et dort le JOUR SUIVANT. La dernière matinée
 *  compte donc, alors qu'elle ne compte pas pour une équipe de jour. C'est
 *  exactement le cas que le concept nomme (« Nuits correctes pour une Schicht
 *  de nuit »), et le compter comme une équipe de jour retirerait une nuit
 *  réellement dormie.
 *
 *  UNE ÉQUIPE QUI CHANGE : `anreiseVorabend` (l'homme arrive la veille parce
 *  que la relève commence tôt) et `abreiseFolgetag` (il repart le lendemain)
 *  ajoutent chacun UNE nuit, nommée dans la formule. */
export function naechteRechnen({ tage = 0, nachtSchicht = false,
  anreiseVorabend = false, abreiseFolgetag = false } = {}) {
  const n = Math.trunc(Number(tage));
  if (!Number.isFinite(n) || n <= 0)
    return { naechte: 0, formel: "0 Tage", teile: [], bekannt: false };
  const teile = [];
  const grund = nachtSchicht ? n : n - 1;
  teile.push({ was: nachtSchicht ? "Nachtschicht" : "Tagschicht",
    formel: nachtSchicht ? `${anzahlText(n, "Nacht", "Nächte")} (Nachtschicht: der Folgetag wird geschlafen)`
      : `${anzahlText(n, "Tag", "Tage")} − 1 = ${anzahlText(n - 1, "Nacht", "Nächte")}`, naechte: grund });
  let summe = grund;
  if (anreiseVorabend) { teile.push({ was: "Anreise am Vorabend", formel: "+ 1 Nacht", naechte: 1 }); summe += 1; }
  if (abreiseFolgetag) { teile.push({ was: "Abreise am Folgetag", formel: "+ 1 Nacht", naechte: 1 }); summe += 1; }
  return {
    naechte: Math.max(0, summe),
    formel: teile.map((t) => t.formel).join(" ; "),
    teile,
    bekannt: true,
  };
}

// ------------------------------------------------------------
//  ③ LA RÈGLE DU TRAJET : l'une OU l'autre, jamais les deux.
// ------------------------------------------------------------
/** WORTLAUT 273 ② : « la règle de trajet est le Tankgeld, avec les valeurs
 *  que le module Kraftstoff utilise déjà ». Quand les paramètres n'en disent
 *  aucune, la règle devient le Tankgeld et ses deux nombres viennent de
 *  Kraftstoff (consommation des réglages Fuhrpark, sinon des Stammdaten ;
 *  prix du litre des Stammdaten). Une règle DITE dans les paramètres garde
 *  la priorité, et un nombre absent chez Kraftstoff reste absent : un prix
 *  du litre manquant rend encore « Regel fehlt », il ne devient pas 2 €. */
export function regelMitKraftstoff(regeln, kraftstoff = null) {
  const P = parameterMitStandard(regeln);
  if (clean(P.fahrtRegel) || !kraftstoff || typeof kraftstoff !== "object") return P;
  const zahl = (v) => (v != null && v !== "" && Number.isFinite(+v) && +v > 0 ? +v : null);
  return { ...P, fahrtRegel: "tankgeld", regelQuelle: "kraftstoff",
    verbrauchL100: zahl(P.verbrauchL100) ?? zahl(kraftstoff.verbrauchL100),
    preisEurL: zahl(P.preisEurL) ?? zahl(kraftstoff.preisEurL) };
}

/** WORTLAUT 273 ④ : « aucun plafond fixe par nuit : la limite de chaque
 *  dossier est son prix de bascule ». Le budget du séjour (ce que la route
 *  tous les jours coûte de plus que l'aller et le retour) divisé par les
 *  nuits. Sans budget ou sans nuit, la limite est inconnue et ne juge rien. */
export function wirtschaftlichkeitsGrenze({ budgetEuro = null, naechte = 0, preisProNachtEuro = null } = {}) {
  const b = Number(budgetEuro), n = Math.trunc(Number(naechte)) || 0;
  if (budgetEuro == null || !Number.isFinite(b) || b <= 0 || n <= 0)
    return { grenzeProNacht: null, ueber: false, bekannt: false };
  const g = rund2(b / n);
  const p = Number(preisProNachtEuro);
  const mitPreis = preisProNachtEuro != null && Number.isFinite(p) && p > 0;
  return { grenzeProNacht: g, bekannt: true, ueber: mitPreis && p > g + 0.004 };
}

/** Quelle règle s'applique, et est-elle complète ?
 *  Sans règle dite, ou avec une règle incomplète, `bereit: false` et
 *  l'écran affiche « Regel fehlt ». C'est un ÉTAT, pas un défaut. */
export function fahrtRegelStand(regeln) {
  const P = parameterMitStandard(regeln);
  const r = clean(P.fahrtRegel);
  if (!r) return { regel: null, bereit: false, fehlt: ["fahrtRegel"], text: "Regel fehlt" };
  if (!FAHRT_REGELN.includes(r))
    return { regel: null, bereit: false, fehlt: ["fahrtRegel"], text: "Regel fehlt" };
  if (r === "km_satz") {
    const ok = Number(P.kmSatzEuro) > 0;
    return { regel: "km_satz", bereit: ok, fehlt: ok ? [] : ["kmSatzEuro"],
      text: ok ? `Kilometersatz ${euro(P.kmSatzEuro)}/km` : "Regel fehlt" };
  }
  const fehlt = [];
  if (!(Number(P.verbrauchL100) > 0)) fehlt.push("verbrauchL100");
  if (!(Number(P.preisEurL) > 0)) fehlt.push("preisEurL");
  return { regel: "tankgeld", bereit: !fehlt.length, fehlt,
    text: fehlt.length ? "Regel fehlt"
      : `Tankgeld ${String(P.verbrauchL100).replace(".", ",")} l/100 km × ${euro(P.preisEurL)}/l` };
}

/** Le coût des trajets répétés, avec sa formule et ses hypothèses.
 *
 *  allers-retours nécessaires × règle retenue + autres frais autorisés.
 *  Une distance inconnue ne se remplace pas par zéro : le montant reste
 *  `null` et le motif se lit. */
export function fahrtKosten({ distanzKm = null, fahrten = 0, regeln = null,
  weitereKostenEuro = null } = {}) {
  const P = parameterMitStandard(regeln);
  const stand = fahrtRegelStand(P);
  const f = Math.trunc(Number(fahrten));
  const d = Number(distanzKm);
  const weitere = weitereKostenEuro == null ? Number(P.weitereFahrtkostenEuro) : Number(weitereKostenEuro);
  const annahmen = [];
  if (!stand.bereit)
    return { betrag: null, grund: "regel_fehlt", regel: stand.regel, formel: "Regel fehlt",
      annahmen, kmGesamt: null, fehlt: stand.fehlt };
  if (!Number.isFinite(d) || d <= 0)
    return { betrag: null, grund: "entfernung_unbekannt", regel: stand.regel,
      formel: "Entfernung unbekannt", annahmen, kmGesamt: null, fehlt: ["distanzKm"] };
  if (!Number.isFinite(f) || f <= 0)
    return { betrag: null, grund: "keine_fahrten", regel: stand.regel,
      formel: "keine Fahrten", annahmen, kmGesamt: null, fehlt: ["fahrten"] };
  const kmGesamt = rund2(f * 2 * d);
  // 01.10.2026 · CLAUSE 307 — LE NOMBRE ET SON UNITÉ NE SE SÉPARENT PAS, ET
  // UN NOMBRE ALLEMAND PORTE UNE VIRGULE. Mesuré à 375 px : cette ligne
  // rendait « … = 469.2 » puis « km » SEUL sur la ligne suivante, et son point
  // décimal jurait avec le « 0,30 €/km » de la formule juste à côté. Une
  // espace insécable tient l'unité contre son nombre.
  annahmen.push(`${f} Hin- und Rückfahrten × 2 × ${kmText(d)} = ${kmText(kmGesamt)}`);
  // « Tankgeld OU coût kilométrique, jamais les deux » : UNE seule de ces
  // deux lignes produit le montant, et la formule dit laquelle.
  const nachKm = stand.regel === "km_satz";
  // ORDRE DE PROPRIETAIRE (24.10, suite) : la Weg-Toleranz du Vorschlag s'applique
  // AUSSI à ce comparatif — la règle Kraftstoff, INJECTÉE à la lecture des
  // Regeln (unterkunft/repository.js#lesen), jamais stockée ici, jamais un
  // second chiffre. Absente (ancien appel, test d'hier) : 0, la formule
  // d'hier. La branche km_satz ne porte pas de Verbrauch : pas de tolérance.
  const wegToleranz = +P.wegToleranzProzent > 0 ? +P.wegToleranzProzent : 0;
  const betrag = nachKm
    ? rund2(kmGesamt * Number(P.kmSatzEuro))
    : betragVorschlag(kmGesamt, Number(P.verbrauchL100), Number(P.preisEurL), wegToleranz);
  // La formule ne ment pas : ce que le montant contient, elle le dit.
  const tolText = !nachKm && wegToleranz > 0
    ? ` × ${String(1 + wegToleranz / 100).replace(".", ",")} (Weg-Toleranz +${String(wegToleranz).replace(".", ",")} %)` : "";
  let formel = nachKm
    ? `${String(kmGesamt).replace(".", ",")} km × ${euro(P.kmSatzEuro)}/km`
    : `${String(kmGesamt).replace(".", ",")} km × ${String(P.verbrauchL100).replace(".", ",")} l/100 km × ${euro(P.preisEurL)}/l${tolText}`;
  if (betrag == null)
    return { betrag: null, grund: "regel_fehlt", regel: stand.regel, formel: "Regel fehlt",
      annahmen, kmGesamt, fehlt: stand.fehlt };
  const zusatz = Number.isFinite(weitere) && weitere > 0 ? rund2(weitere) : 0;
  if (zusatz > 0) {
    formel += ` + ${euro(zusatz)} weitere Fahrtkosten`;
    annahmen.push("weitere zulässige Fahrtkosten laut Spesenpolitik");
  }
  // « Tankgeld ODER coût kilométrique, jamais les deux » : une seule des deux
  // branches ci-dessus a pu écrire `betrag`, et la formule le dit en clair.
  return { betrag: rund2(betrag + zusatz), grund: null, regel: stand.regel, formel,
    annahmen, kmGesamt, fehlt: [] };
}

/** Le coût de l'hébergement : nuits × prix par nuit + frais fixes +
 *  déplacements locaux + annulation éventuelle. Sans prix par nuit, aucun
 *  verdict chiffré : `pruefen`. */
export function unterkunftKosten({ naechte = 0, preisProNachtEuro = null,
  fixkostenEuro = 0, lokaleFahrtenEuro = 0, stornoEuro = 0, regeln = null } = {}) {
  const P = parameterMitStandard(regeln);
  const n = Math.trunc(Number(naechte));
  const preis = Number(preisProNachtEuro);
  const teile = [];
  // ============================================================
  //  LE PLAFOND SE JUGE UNE SEULE FOIS, ET IL SORT DE CHAQUE RETOUR.
  //
  //  DÉFAUT MESURÉ AU BANC DE RENDU (30.09) : les deux sorties anticipées
  //  ci-dessous ne portaient PAS `deckelStand`. L'écran lisait donc
  //  `undefined`, tombait dans sa dernière branche et écrivait « innerhalb
  //  des Deckels » pour un dossier SANS PRIX et SANS PLAFOND. Un inconnu
  //  montré comme un fait, exactement ce que la maison interdit.
  //
  //  Trois états, et le troisième n'est pas le premier : « kein_deckel »
  //  dit qu'aucun plafond n'a été fixé (clause 224 ⑥) ; « unbekannt » dit
  //  qu'un plafond existe mais qu'il n'y a pas de prix à lui comparer.
  // ============================================================
  const deckelWert = Number(P.maxProNachtEuro);
  const hatDeckel = P.maxProNachtEuro != null && Number.isFinite(deckelWert) && deckelWert > 0;
  const deckel = hatDeckel ? deckelWert : null;
  const ohneUrteil = (grundWort, formel) => ({
    betrag: null, grund: grundWort, formel, teile, deckel,
    deckelStand: hatDeckel ? "unbekannt" : "kein_deckel", ueberDeckel: false,
  });
  if (!Number.isFinite(n) || n <= 0) return ohneUrteil("keine_naechte", "0 Nächte");
  if (preisProNachtEuro == null || !Number.isFinite(preis) || preis <= 0)
    return ohneUrteil("preis_unbekannt", "Preis pro Nacht unbekannt");
  const grund = rund2(n * preis);
  teile.push({ was: "Nächte", formel: `${n} × ${euro(preis)}`, betrag: grund });
  let summe = grund;
  for (const [text, wert] of [
    ["Fixkosten", fixkostenEuro],
    ["lokale Fahrten", lokaleFahrtenEuro],
    ["Stornokosten", stornoEuro],
  ]) {
    const v = Number(wert);
    if (!Number.isFinite(v) || v <= 0) continue;
    teile.push({ was: text, formel: `+ ${euro(v)}`, betrag: rund2(v) });
    summe = rund2(summe + v);
  }
  // LE PLAFOND N'EXISTE PAS ENCORE (clause 224 ⑥). Tant que `maxProNachtEuro`
  // vaut `null`, on ne dit pas « dans le budget » : on dit que la limite est
  // à fixer. Un plafond absent n'est pas un plafond infini.
  return {
    betrag: summe,
    grund: null,
    formel: teile.map((t) => t.formel).join(" "),
    teile,
    deckel,
    deckelStand: hatDeckel ? (preis > deckel ? "ueber" : "innerhalb") : "kein_deckel",
    ueberDeckel: hatDeckel && preis > deckel,
  };
}

/** L'économie : trajets moins hébergement, avec le seuil qui la juge.
 *  Un montant manquant des deux côtés rend « pruefen » : on ne compare pas
 *  un chiffre à une absence. */
export function ersparnisRechnen({ fahrtEuro = null, unterkunftEuro = null,
  anAbreiseEuro = null, regeln = null } = {}) {
  const P = parameterMitStandard(regeln);
  const schwelle = Number(P.empfehlungAbErsparnisProzent);
  const f = Number(fahrtEuro), u = Number(unterkunftEuro);
  if (fahrtEuro == null || !Number.isFinite(f) || unterkunftEuro == null || !Number.isFinite(u))
    return { ersparnisEuro: null, ersparnisProzent: null, empfehlung: "pruefen",
      schwelleProzent: Number.isFinite(schwelle) ? schwelle : null,
      formel: "Fahrt oder Unterkunft unbekannt" };
  // WORTLAUT 269 — « lui prendre une Unterkunft et lui donner seulement le
  // Tank pour l'aller au début et le retour à la fin ». Le logement ne
  // supprime pas TOUTE la route : il en reste un aller et un retour, et ils
  // se paient. Les oublier faisait paraître chaque Unterkunft moins chère
  // qu'elle n'est. Absent (`null`), rien ne s'ajoute et la formule le tait.
  const aa = Number(anAbreiseEuro);
  const mitAnAbreise = anAbreiseEuro != null && Number.isFinite(aa) && aa > 0;
  const seiteUnterkunft = mitAnAbreise ? rund2(u + aa) : u;
  const diff = rund2(f - seiteUnterkunft);
  const proz = f > 0 ? Math.round((diff / f) * 1000) / 10 : null;
  const reicht = Number.isFinite(schwelle) && proz != null && proz >= schwelle;
  return {
    ersparnisEuro: diff,
    ersparnisProzent: proz,
    schwelleProzent: Number.isFinite(schwelle) ? schwelle : null,
    empfehlung: reicht ? "unterkunft" : "fahrt",
    anAbreiseEuro: mitAnAbreise ? rund2(aa) : null,
    formel: (mitAnAbreise
      ? `${euro(f)} Fahrten − (${euro(u)} Unterkunft + ${euro(aa)} Hin- und Rückfahrt) = ${euro(diff)}`
      : `${euro(f)} Fahrten − ${euro(u)} Unterkunft = ${euro(diff)}`)
      + (proz == null ? "" : ` (${String(proz).replace(".", ",")} %)`),
  };
}

// ------------------------------------------------------------
//  ④ LE CANDIDAT, ET L'URGENCE.
// ------------------------------------------------------------
/** Clause 224 : candidat dès 400 km OU 3 h 00 aller simple, avec au moins
 *  deux jours consécutifs. La distance déclenche un EXAMEN, pas une
 *  réservation, et les trois nombres sont des propositions. */
export function kandidatPruefen({ entfernung = null, tageInFolge: tif = 0, regeln = null } = {}) {
  const P = parameterMitStandard(regeln);
  const e = entfernung || entfernungLesen({});
  const km = e.km && e.km.bekannt ? e.km.wert : null;
  const min = e.minuten && e.minuten.bekannt ? e.minuten.wert : null;
  const tage = Math.trunc(Number(tif)) || 0;
  const gruende = [];
  if (km == null && min == null)
    return { kandidat: false, stand: "pruefen", gruende: ["Entfernung und Dauer unbekannt"],
      tageReichen: tage >= Number(P.mindestTageInFolge) };
  const kmJa = km != null && km >= Number(P.kandidatAbKm);
  const minJa = min != null && min >= Number(P.kandidatAbMinuten);
  if (kmJa) gruende.push(`${String(km).replace(".", ",")} km ≥ ${String(P.kandidatAbKm).replace(".", ",")} km (einfache Fahrt)`);
  if (minJa) gruende.push(`${min} min ≥ ${P.kandidatAbMinuten} min (einfache Fahrt)`);
  const tageReichen = tage >= Number(P.mindestTageInFolge);
  if (!gruende.length)
    return { kandidat: false, stand: "kein_kandidat", tageReichen,
      gruende: [`unter ${String(P.kandidatAbKm).replace(".", ",")} km und unter ${P.kandidatAbMinuten} min`] };
  // 07.10.2026 — « UND » : les DEUX seuils sont exigés. Une valeur INCONNUE
  // ne se compte ni pour ni contre : on n'exige pas ce qu'on n'a pas mesuré,
  // et on ne le prend pas non plus pour atteint. La phrase dit laquelle manque.
  if (clean(P.kandidatVerknuepfung) === "und" && ((km != null && !kmJa) || (min != null && !minJa)))
    return { kandidat: false, stand: "kein_kandidat", tageReichen,
      gruende: [...gruende, !kmJa && km != null
        ? `aber nur ${String(km).replace(".", ",")} km, verlangt sind beide Schwellen (${String(P.kandidatAbKm).replace(".", ",")} km und ${P.kandidatAbMinuten} min)`
        : `aber nur ${min} min, verlangt sind beide Schwellen (${String(P.kandidatAbKm).replace(".", ",")} km und ${P.kandidatAbMinuten} min)`] };
  if (!tageReichen)
    return { kandidat: false, stand: "kein_kandidat", tageReichen,
      gruende: [...gruende, `nur ${tage} Tag(e) in Folge, nötig sind ${P.mindestTageInFolge}`] };
  return { kandidat: true, stand: "kandidat", tageReichen, gruende };
}

/** L'urgence, et POURQUOI. Cinq raisons se cumulent (départ proche,
 *  plusieurs jours, grande distance, absence de place, économie plausible) ;
 *  le délai de décision se nomme. Sans date de départ, on ne devine pas une
 *  urgence : `unbekannt`. */
export function dringlichkeit({ abfahrtDatum = "", heute = "", tageInFolge: tif = 0,
  entfernung = null, freiePlaetze = null, ersparnis = null, regeln = null } = {}) {
  const P = parameterMitStandard(regeln);
  const ab = clean(abfahrtDatum).slice(0, 10);
  const h = clean(heute).slice(0, 10) || isoDay(new Date());
  const gruende = [];
  if (!/^\d{4}-\d{2}-\d{2}$/.test(ab))
    return { stufe: "unbekannt", gruende: ["Abfahrtsdatum unbekannt"], tageBisAbfahrt: null,
      entscheidenBis: "", vorlaufTage: Number(P.entscheidungsVorlaufTage) };
  const tageBis = Math.round(
    (new Date(ab + "T12:00:00") - new Date(h + "T12:00:00")) / 86400000);
  const vorlauf = Number(P.entscheidungsVorlaufTage);
  const entscheidenBis = (() => {
    const d = revDate(ab + "T12:00:00");
    if (!d) return "";
    d.setDate(d.getDate() - (Number.isFinite(vorlauf) ? vorlauf : 0));
    return isoDay(d);
  })();
  // MESURÉ À L'ÉCRAN LE 30.09 : « Abfahrt in -9 Tag(en) ». Une mission déjà
  // commencée ne part pas dans moins neuf jours : elle court, et on le dit.
  if (tageBis < 0) gruende.push(`Einsatz läuft seit ${-tageBis} Tag(en)`);
  else if (tageBis <= vorlauf) gruende.push(`Abfahrt in ${tageBis} Tag(en), Vorlauf ${vorlauf} Tage`);
  const tage = Math.trunc(Number(tif)) || 0;
  if (tage >= Number(P.mindestTageInFolge)) gruende.push(`${tage} Tage in Folge`);
  const e = entfernung || entfernungLesen({});
  const km = e.km && e.km.bekannt ? e.km.wert : null;
  if (km != null && km >= Number(P.kandidatAbKm)) gruende.push(`${String(km).replace(".", ",")} km einfache Fahrt`);
  // `null` N'EST PAS `0`. Une capacité non mesurée ne prouve pas un manque de
  // place, et ne doit donc pas monter l'urgence.
  if (freiePlaetze === 0) gruende.push("kein freier Platz in den eigenen Unterkünften");
  const ers = ersparnis && ersparnis.empfehlung === "unterkunft" ? ersparnis : null;
  if (ers) gruende.push(`Ersparnis ${euro(ers.ersparnisEuro)} (${String(ers.ersparnisProzent).replace(".", ",")} %)`); // R33 : la virgule allemande
  const nah = tageBis <= vorlauf;
  const stufe = !gruende.length ? "keine"
    : (nah && gruende.length >= 3 ? "hoch" : (gruende.length >= 2 ? "mittel" : "niedrig"));
  return { stufe, gruende, tageBisAbfahrt: tageBis, entscheidenBis, vorlaufTage: vorlauf };
}

/** Le partage de chambre. Chambre individuelle par DÉFAUT (clause 224) :
 *  il faut l'accord explicite ET la capacité ET des horaires compatibles.
 *  Deux hommes qui ne dorment pas aux mêmes heures ne partagent pas un lit. */
export function zimmerTeilenPruefen({ regeln = null, zustimmung = false,
  freieBetten = null, gleicheSchichtzeit = null } = {}) {
  const P = parameterMitStandard(regeln);
  if (!P.zimmerTeilenErlaubt)
    return { erlaubt: false, grund: "einzelzimmer_standard",
      text: "Einzelzimmer ist Standard (Vorschlag, von JOSAN zu bestätigen)" };
  if (!zustimmung)
    return { erlaubt: false, grund: "keine_zustimmung", text: "keine ausdrückliche Zustimmung" };
  if (freieBetten == null)
    return { erlaubt: false, grund: "kapazitaet_unbekannt", text: "Kapazität unbekannt" };
  if (!(Number(freieBetten) > 1))
    return { erlaubt: false, grund: "kapazitaet_reicht_nicht", text: "nicht genug freie Betten" };
  if (gleicheSchichtzeit == null)
    return { erlaubt: false, grund: "zeiten_unbekannt", text: "Schichtzeiten unbekannt" };
  if (!gleicheSchichtzeit)
    return { erlaubt: false, grund: "zeiten_unvereinbar", text: "unvereinbare Schichtzeiten" };
  return { erlaubt: true, grund: null, text: "Teilen möglich: Zustimmung, Kapazität und Zeiten geprüft" };
}

// ------------------------------------------------------------
//  ⑤ LA RECHERCHE EXTERNE : destination et dates, RIEN D'AUTRE.
// ------------------------------------------------------------
/** Le lien de recherche externe, prérempli par la DESTINATION et les DATES.
 *
 *  CE QUE CETTE FONCTION NE PEUT PAS FAIRE, par construction : exposer
 *  l'adresse privée du salarié. Elle n'a pas de paramètre pour elle. Elle ne
 *  scrape rien, n'affirme aucune réservation, et ne sort une URL que si une
 *  base a été VÉRIFIÉE et réglée (`sucheBasisUrl`) : sans base vérifiée, elle
 *  rend les termes de recherche et dit pourquoi il n'y a pas de lien. */
export function sucheVorlage({ ort = "", von = "", bis = "", personen = null, regeln = null } = {}) {
  const P = parameterMitStandard(regeln);
  const ziel = clean(ort);
  const v = clean(von).slice(0, 10);
  const b = clean(bis).slice(0, 10);
  const p = Number(personen);
  const begriffe = { ziel, von: v, bis: b, personen: Number.isFinite(p) && p > 0 ? p : null };
  const basis = clean(P.sucheBasisUrl);
  if (!ziel)
    return { ...begriffe, url: null, grund: "kein_ziel", text: "Zielort unbekannt" };
  if (!basis)
    return { ...begriffe, url: null, grund: "kein_geprueftes_ziel",
      text: "Kein geprüfter Suchdienst hinterlegt — Link und Bedingungen zuerst prüfen" };
  const q = new URLSearchParams();
  q.set("ort", ziel);
  if (v) q.set("von", v);
  if (b) q.set("bis", b);
  if (begriffe.personen != null) q.set("personen", String(begriffe.personen));
  const trenner = basis.includes("?") ? "&" : "?";
  return { ...begriffe, url: `${basis}${trenner}${q.toString()}`, grund: null,
    text: "Suche vorbelegt mit Zielort und Zeitraum" };
}

// ------------------------------------------------------------
//  ⑤ bis LA RECHERCHE DU CONCEPT DU 30.09 (§4) : Booking et Airbnb.
//
//  Le concept nomme les deux plateformes « avec les paramètres effectivement
//  acceptés par leurs liens ». On n'en met pas un de plus : destination,
//  arrivée, départ, adultes, chambres. Les besoins pratiques (parking,
//  arrivée tardive, cuisine, chambres individuelles) n'ont pas de paramètre
//  public garanti : ils vont dans la FICHE à copier, pas dans l'URL.
//  Le nom et l'adresse privée du Mitarbeiter n'ont pas de paramètre ici non
//  plus : ce qui n'entre pas dans la fonction n'en sort pas.
// ------------------------------------------------------------
export const SUCH_DIENSTE = Object.freeze([
  { key: "booking", name: "Booking" },
  { key: "airbnb", name: "Airbnb" },
]);

/** L'arrivée et le départ du séjour : l'arrivée le premier jour (ou la
 *  veille), le départ après la dernière nuit. Cinq jours de travail ne font
 *  pas cinq nuits (concept §6) : on part des NUITS déjà calculées. */
export function aufenthaltDaten({ von = "", naechte = 0, anreiseVorabend = false } = {}) {
  const a = revDate(clean(von).slice(0, 10) + "T12:00:00");
  const n = Math.trunc(Number(naechte)) || 0;
  if (!a || n <= 0) return { anreise: "", abreise: "" };
  if (anreiseVorabend) a.setDate(a.getDate() - 1);
  const b = new Date(a);
  b.setDate(b.getDate() + n);
  return { anreise: isoDay(a), abreise: isoDay(b) };
}

export function suchLinks({ ort = "", anreise = "", abreise = "", personen = 1, zimmer = 1 } = {}) {
  const ziel = clean(ort);
  const ein = clean(anreise).slice(0, 10), aus = clean(abreise).slice(0, 10);
  if (!ziel || !/^\d{4}-\d{2}-\d{2}$/.test(ein) || !/^\d{4}-\d{2}-\d{2}$/.test(aus) || aus <= ein)
    return [];
  const p = Math.max(1, Math.trunc(Number(personen)) || 1);
  const z = Math.max(1, Math.trunc(Number(zimmer)) || 1);
  const b = new URLSearchParams({ ss: ziel, checkin: ein, checkout: aus,
    group_adults: String(p), no_rooms: String(z), group_children: "0" });
  const a = new URLSearchParams({ checkin: ein, checkout: aus, adults: String(p) });
  return [
    { key: "booking", name: "Booking", url: `https://www.booking.com/searchresults.html?${b.toString()}` },
    { key: "airbnb", name: "Airbnb", url: `https://www.airbnb.de/s/${encodeURIComponent(ziel)}/homes?${a.toString()}` },
  ];
}

const tagDe = (t) => clean(t).replace(/^(\d{4})-(\d{2})-(\d{2}).*$/, "$3.$2.$1");
/** La fiche à copier : ce que la recherche demande, sans personne dedans. */
export function suchFiche({ ort = "", anreise = "", abreise = "", naechte = 0, personen = 1,
  zimmer = 1, budgetEuro = null, beduerfnisse = [] } = {}) {
  const zeilen = [
    `Ziel: ${clean(ort) || "unbekannt"}`,
    `Anreise: ${tagDe(anreise) || "offen"} · Abreise: ${tagDe(abreise) || "offen"} · ${naechte} ${Number(naechte) === 1 ? "Nacht" : "Nächte"}`,
    `Personen: ${personen} · Zimmer: ${zimmer}`,
    budgetEuro != null && Number.isFinite(Number(budgetEuro)) && Number(budgetEuro) > 0
      ? `Budget gesamt: bis ${euro(budgetEuro)} (darüber lohnt sich die tägliche Fahrt eher)`
      : "Budget gesamt: offen",
  ];
  const b = (beduerfnisse || []).map((x) => clean(x)).filter(Boolean);
  zeilen.push(`Bedürfnisse: ${b.length ? b.join(", ") : "keine angegeben"}`);
  return zeilen.join("\n");
}

/** Concept §5 : la CHARGE DE CONDUITE, à part du montant. Tous les jours
 *  aller et retour, contre l'aller du début et le retour de la fin (plus les
 *  trajets locaux, s'ils sont connus). Un aller inconnu reste inconnu. */
export function fahrLast({ kmEinfach = null, minutenEinfach = null, planTage = 0,
  lokaleKmProTag = null } = {}) {
  const t = Math.trunc(Number(planTage)) || 0;
  const km = Number(kmEinfach), min = Number(minutenEinfach), lok = Number(lokaleKmProTag);
  const kmOk = kmEinfach != null && Number.isFinite(km) && km > 0;
  const minOk = minutenEinfach != null && Number.isFinite(min) && min > 0;
  const lokOk = lokaleKmProTag != null && Number.isFinite(lok) && lok >= 0;
  return {
    taeglichKm: kmOk && t > 0 ? rund2(t * 2 * km) : null,
    mitUnterkunftKm: kmOk && t > 0 ? rund2(2 * km + (lokOk ? t * lok : 0)) : null,
    lokaleBekannt: lokOk,
    taeglichStunden: minOk && t > 0 ? Math.round((t * 2 * min) / 6) / 10 : null,
    mitUnterkunftStunden: minOk && t > 0 ? Math.round((2 * min) / 6) / 10 : null,
  };
}

// ------------------------------------------------------------
//  ⑥ LE DOSSIER COMPLET, PAR SALARIÉ ET PAR MISSION.
// ------------------------------------------------------------
/** Les états du dossier. Aucun n'est un verdict chiffré tant qu'il manque
 *  une entrée : c'est la règle de la maison. */
export const ENTSCHEIDUNG_STAND = Object.freeze([
  "vorhanden", "regel_fehlt", "pruefen", "kandidat", "kein_kandidat",
]);

/** Le dossier d'UN salarié pour UNE mission planifiée.
 *
 *  L'ORDRE DES QUESTIONS EST CELUI DU CONCEPT, et il n'est pas décoratif :
 *   1. un lit existe déjà pour cette mission ? Alors rien ne se propose, et
 *      surtout rien ne se double (recette : « logement déjà réservé = pas de
 *      doublon »).
 *   2. la règle du trajet est-elle dite ? Sinon « Regel fehlt », et AUCUN
 *      montant ne sort.
 *   3. les entrées suffisent-elles ? Sinon `pruefen`, sans verdict chiffré
 *      (recette : « adresse ou tarif manquant = prüfen »).
 *   4. seulement alors : candidat, économie, urgence. */
// ------------------------------------------------------------
//  ⑥ bis L'ORIENTATION DU CONCEPT DU 30.09 (§3), SUR LES ÉTATS EXISTANTS.
//
//  Le concept demande quatre orientations « à rapprocher des statuts
//  existants » : on ne crée pas un second vocabulaire, on NOMME les états.
//    Kein Prüfbedarf       ← kein_kandidat (et aucun signal)
//    Unterkunft prüfen     ← kandidat, ou un signal Coût ou Repos (Wortlaut 269)
//    Unterkunft vorhanden  ← vorhanden
//    Angaben fehlen        ← pruefen, regel_fehlt, sans signal qui suffise
//
//  « Un signal important dans l'une des deux familles peut suffire » : un
//  homme à 250 km qui fait la route cinq jours pour 437 € est un candidat,
//  même sous le seuil des 400 km. Le prix d'une offre qui manque ne fait pas
//  « Angaben fehlen » pour un candidat : la recherche COMMENCE après la
//  qualification, elle n'en est pas la condition.
// ------------------------------------------------------------
export const ORIENTIERUNGEN = Object.freeze(["kein_pruefbedarf", "unterkunft_pruefen",
  "unterkunft_vorhanden", "angaben_fehlen"]);
export const ORIENTIERUNG_TEXT = Object.freeze({
  kein_pruefbedarf: "Kein Prüfbedarf", unterkunft_pruefen: "Unterkunft prüfen",
  unterkunft_vorhanden: "Unterkunft vorhanden", angaben_fehlen: "Angaben fehlen",
});

const FEHLT_TEXT = { entfernung: "Entfernung", preis_pro_nacht: "Preis pro Nacht",
  fahrtRegel: "Fahrtkostenregel", kmSatzEuro: "Kilometersatz", verbrauchL100: "Verbrauch",
  preisEurL: "Kraftstoffpreis" };

/** L'orientation, le motif et la prochaine action d'un dossier. `signal`
 *  vient de `planSignal` (tankgeld.js) : { aktiv, stark, gruende }. */
export const EL_MOTIV = "Einsatzleitung: Unterkunft nötig";
export function orientierungVon(dossier, signal = null) {
  const d = dossier || {};
  const s = signal && signal.aktiv ? signal : null;
  const signalGruende = s ? (s.gruende || []) : [];
  if (d.stand === "vorhanden")
    return { orientierung: "unterkunft_vorhanden", motiv: [d.grundText].filter(Boolean),
      naechsteAktion: "Belegung prüfen: deckt sie den ganzen Einsatz?", signalStark: false };
  // R34 · U1 — LA CASE 🏠 DE L'EINSATZLEITUNG EST UN PRÜFBEDARF. Une source :
  // `elBerechtigt` (elPrime.js — la marque OU le dossier du plan). Le cas
  // apparaissait sous SUCHEN et ici en « Kein Prüfbedarf » : deux écrans, deux
  // vérités. La décision de l'Einsatzleitung suffit à ouvrir l'examen.
  const el = d.elBerechtigt === true;
  if (d.stand === "kandidat" || s || el) {
    const motiv = [...(el ? [EL_MOTIV] : []),
      ...(d.stand === "kandidat" ? (d.kandidat && d.kandidat.gruende) || [] : []),
      ...signalGruende];
    return { orientierung: "unterkunft_pruefen", motiv,
      naechsteAktion: "Unterkunft suchen, oder tägliche Fahrt mit Grund festhalten",
      signalStark: !!(s && s.stark) || d.stand === "kandidat" || el };
  }
  // MESURÉ À L'ÉCRAN LE 30.09 (démo, 21 dossiers) : 17 tombaient en
  // « Angaben fehlen » pour la seule raison que la règle de trajet n'est pas
  // fixée. Cette règle est UN réglage de la maison, pas un manque du
  // dossier : elle se dit une fois en tête de liste. Sans elle, le dossier
  // se qualifie par ce qu'il sait : la distance (le seuil des 400 km ne
  // dépend d'aucune règle d'argent), sinon la distance manque.
  if (d.stand === "regel_fehlt") {
    if (d.kandidat && d.kandidat.kandidat)
      return { orientierung: "unterkunft_pruefen", motiv: d.kandidat.gruende || [],
        naechsteAktion: "Unterkunft suchen, oder tägliche Fahrt mit Grund festhalten", signalStark: true };
    const ohneStrecke = !(d.entfernung && ((d.entfernung.km && d.entfernung.km.bekannt)
      || (d.entfernung.minuten && d.entfernung.minuten.bekannt)));
    if (ohneStrecke)
      return { orientierung: "angaben_fehlen", motiv: [`fehlt: ${FEHLT_TEXT.entfernung}`],
        naechsteAktion: "Entfernung berechnen oder Startadresse ergänzen", signalStark: false };
    return { orientierung: "kein_pruefbedarf", motiv: [], naechsteAktion: "keine", signalStark: false };
  }
  if (d.stand === "pruefen") {
    const fehlt = (d.fehlt && d.fehlt.length ? d.fehlt
      : ((d.regelStand && d.regelStand.fehlt) || [])).filter((f) => f !== "preis_pro_nacht");
    // Seul le prix de l'offre manquait : ce n'est pas un manque de
    // qualification. Sans signal ni seuil atteint, il n'y a rien à chercher.
    if (!fehlt.length)
      return { orientierung: "kein_pruefbedarf", motiv: [], naechsteAktion: "keine", signalStark: false };
    return { orientierung: "angaben_fehlen",
      motiv: [`fehlt: ${fehlt.map((f) => FEHLT_TEXT[f] || f).join(", ")}`],
      naechsteAktion: fehlt.includes("entfernung") ? "Entfernung berechnen oder Startadresse ergänzen"
        : "Fahrtkostenregel in den Parametern festlegen",
      signalStark: false };
  }
  return { orientierung: "kein_pruefbedarf", motiv: [], naechsteAktion: "keine", signalStark: false };
}

export function entscheidungFuerMitarbeiter(args = {}) {
  const d = entscheidungKern(args);
  const o = orientierungVon({ ...d, elBerechtigt: args.elBerechtigt === true }, args.signal || null);
  // Un candidat né du SIGNAL (et non de la distance) reçoit la même
  // recommandation chiffrée que les autres, dès que l'économie est connue.
  const empfehlung = o.orientierung === "unterkunft_pruefen" && d.stand === "kein_kandidat"
    && d.ersparnis && d.ersparnis.empfehlung !== "pruefen" ? d.ersparnis.empfehlung : d.empfehlung;
  // 01.10.2026 — LE LIT D'AILLEURS SE DIT DANS LE MOTIF, et seulement quand
  // le dossier est de toute façon à examiner. Deux raisons de le dire : celui
  // qui décide ne doit pas chercher un second logement sans savoir que
  // l'homme en occupe déjà un, et la route part de là-bas. Ce n'est pas un
  // reproche (n°145) : un logement peut servir deux chantiers voisins.
  const motiv = d.andereUnterkunft && o.orientierung === "unterkunft_pruefen"
    ? [...(o.motiv || []),
      `Unterkunft vorhanden (${d.andereUnterkunft.name}), aber für eine andere Baustelle`
      + `${d.andereUnterkunft.baustelle ? ` (${d.andereUnterkunft.baustelle})` : ""}`
      + " — die Fahrt beginnt dort, nicht zu Hause"]
    : o.motiv;
  return { ...d, ...o, motiv, empfehlung, signal: args.signal || null };
}

function entscheidungKern({
  mitarbeiterId = "", mitarbeiterName = "", baustelle = "",
  tage = [], nachtSchicht = false, anreiseVorabend = false, abreiseFolgetag = false,
  routeKm = null, routeMinuten = null, plzStufe = "",
  fahrtenProWoche = null,
  angebot = null,
  vorhandeneUnterkunft = null,
  andereUnterkunft = null,
  freiePlaetze = null,
  heute = "",
  // 01.10.2026 — LE SÉJOUR, quand il court sur plusieurs Baustellen proches
  // (concept §8, `verbund.js`). Il voyage avec le dossier pour que l'écran
  // puisse dire combien de jours d'affilée l'homme est loin de chez lui, là
  // où ce dossier là n'en voit qu'un bout. Il ne change aucun calcul de ce
  // dossier : c'est le signal, construit par l'appelant, qui porte le jugement.
  verbund = null,
  regeln = null,
} = {}) {
  const P = parameterMitStandard(regeln);
  const folge = ((alle) => { const h = clean(heute).slice(0, 10) || isoDay(new Date()); const offen = alle.bloecke.filter((b) => b.bis >= h); return !offen.length || offen.length === alle.bloecke.length ? alle : tageInFolge((Array.isArray(tage) ? tage : []).filter((t) => clean(t).slice(0, 10) >= offen[0].von)); })(tageInFolge(tage));   // P019-F3 : un bloc entièrement passé ne date pas le dossier
  const entfernung = entfernungLesen({ routeKm, routeMinuten, plzStufe });
  const naechte = naechteRechnen({ tage: folge.laenge, nachtSchicht, anreiseVorabend, abreiseFolgetag });
  const basis = {
    mitarbeiterId: clean(mitarbeiterId) || null,
    mitarbeiterName: clean(mitarbeiterName),
    baustelle: clean(baustelle),
    tageInFolge: folge,
    entfernung,
    naechte,
    regelStand: fahrtRegelStand(P),
    parameter: parameterMarken(P),
    // 01.10.2026 — LE LIT QU'IL A AILLEURS. Il n'éteint pas le dossier (voir
    // ① ci-dessous) ; il voyage avec lui pour que l'écran puisse dire d'où
    // part la route, et pour qu'on n'aille pas chercher un second logement
    // sans savoir qu'il en occupe déjà un.
    andereUnterkunft: andereUnterkunft && clean(andereUnterkunft.name || andereUnterkunft.id)
      ? { name: clean(andereUnterkunft.name || andereUnterkunft.id),
        id: clean(andereUnterkunft.id) || null,
        baustelle: clean(andereUnterkunft.baustelle) }
      : null,
    verbund: verbund && Array.isArray(verbund.baustellen) && verbund.baustellen.length > 1
      ? { baustellen: [...verbund.baustellen], tage: [...(verbund.tage || [])],
        folge: verbund.folge || tageInFolge(verbund.tage || []), naehe: clean(verbund.naehe) || null }
      : null,
  };

  // ① UN LIT DÉJÀ LÀ POUR CETTE MISSION : rien ne se propose, rien ne double.
  //
  // 01.10.2026 — « POUR CETTE MISSION » N'ÉTAIT PAS VÉRIFIÉ. L'appelant
  // passait le lit que `maUnterkunftAm` trouvait, quelle que soit la
  // Baustelle à laquelle ce lit est rattaché. Un homme logé à Nürnberg pour
  // le chantier A, planifié sur le chantier B à deux cents kilomètres,
  // sortait de la liste en « Unterkunft vorhanden » : la comparaison que la
  // clause 269 exige n'avait jamais lieu pour lui, et c'est exactement le cas
  // qu'elle vise. La séparation vit maintenant dans `bettFuerBaustelle`
  // (logic.js) ; ici, `vorhandeneUnterkunft` ne veut plus dire que « ici ».
  if (vorhandeneUnterkunft && clean(vorhandeneUnterkunft.name || vorhandeneUnterkunft.id))
    return { ...basis, stand: "vorhanden", empfehlung: "keine",
      grundText: `Unterkunft bereits vorhanden: ${clean(vorhandeneUnterkunft.name || vorhandeneUnterkunft.id)}`,
      fahrt: null, unterkunft: null, ersparnis: null,
      dringlichkeit: { stufe: "keine", gruende: ["Unterkunft bereits vorhanden"],
        tageBisAbfahrt: null, entscheidenBis: "", vorlaufTage: Number(P.entscheidungsVorlaufTage) },
      suche: null, vorhandeneUnterkunft };

  // ② LA RÈGLE DU TRAJET. Sans elle, aucun euro de trajet : « Regel fehlt ».
  // WORTLAUT 269 — l'homme qui n'a pas de lit « doit faire tous les jours la
  // route aller-retour ». Sans indication contraire, c'est donc UN aller-retour
  // PAR JOUR planifié, et non un seul pour toute la mission : compter un seul
  // trajet comparait une semaine de logement à une journée de route.
  // ============================================================
  //  BUGS-947 · S197-6 — UN COMPTE PAR SEMAINE SERVAIT DE TOTAL.
  //
  //  Le champ s'appelle `fahrtenProWoche`, et sa valeur partait telle quelle
  //  comme NOMBRE TOTAL de trajets du séjour. Une mission de trois semaines
  //  avec « 5 trajets par semaine » comptait donc 5 trajets au lieu de 15 :
  //  le coût de la route était divisé par trois, et la comparaison
  //  « logement contre navette » penchait du mauvais côté — c'est-à-dire
  //  qu'elle conseillait la route là où le lit était moins cher.
  //
  //  Le repli, lui, était juste et le reste : sans indication, UN
  //  aller-retour par jour planifié (Wortlaut 269, la phrase ci-dessus).
  //
  //  QUAND LE COMPTE EST DONNÉ, on le multiplie par le nombre de SEMAINES
  //  que le séjour touche (`ceil(jours / 7)`) : une mission de cinq jours
  //  touche une semaine et vaut donc bien ses cinq trajets — le banc ㉔ le
  //  mesure depuis toujours — et une mission de trois semaines en vaut
  //  quinze. Diviser par sept aurait rendu 3,57 sur une semaine de travail
  //  de cinq jours, c'est-à-dire moins que ce que l'homme fait vraiment.
  //
  //  ET LE PLAFOND, QUI EST LA RÈGLE D'À CÔTÉ : on ne rentre pas chez soi
  //  plus souvent qu'il n'y a de jours planifiés. C'est exactement le repli
  //  ci-dessus — un aller-retour par jour — pris comme maximum.
  // ============================================================
  const proWoche = fahrtenProWoche == null ? null : Math.trunc(Number(fahrtenProWoche));
  const wochen = Math.max(1, Math.ceil(folge.laenge / 7));
  const fahrten = proWoche == null || !Number.isFinite(proWoche)
    ? folge.laenge
    : (proWoche > 0 && folge.laenge > 0
      ? Math.min(folge.laenge, proWoche * wochen)
      : 0);
  const distanz = entfernung.km.bekannt ? entfernung.km.wert : null;
  const fahrt = fahrtKosten({ distanzKm: distanz, fahrten, regeln: P });
  // …et, du côté du logement, l'aller du début et le retour de la fin.
  const anAbreise = fahrtKosten({ distanzKm: distanz, fahrten: 1, regeln: P });
  const uk = unterkunftKosten({
    naechte: naechte.naechte,
    preisProNachtEuro: angebot && angebot.preisProNachtEuro != null ? angebot.preisProNachtEuro : null,
    fixkostenEuro: angebot ? angebot.fixkostenEuro : 0,
    lokaleFahrtenEuro: angebot ? angebot.lokaleFahrtenEuro : 0,
    stornoEuro: angebot ? angebot.stornoEuro : 0,
    regeln: P,
  });
  const ers = ersparnisRechnen({ fahrtEuro: fahrt.betrag, unterkunftEuro: uk.betrag,
    anAbreiseEuro: anAbreise.betrag, regeln: P });
  const kandidat = kandidatPruefen({ entfernung, tageInFolge: folge.laenge, regeln: P });
  const drg = dringlichkeit({ abfahrtDatum: folge.von, heute, tageInFolge: folge.laenge,
    entfernung, freiePlaetze, ersparnis: ers, regeln: P });
  const suche = sucheVorlage({ ort: clean(baustelle), von: folge.von, bis: folge.bis,
    personen: 1, regeln: P });

  if (!basis.regelStand.bereit)
    return { ...basis, stand: "regel_fehlt", empfehlung: "keine", kandidat,
      grundText: "Regel fehlt: die Fahrtkostenregel ist nicht gesagt",
      fahrt, anAbreise, unterkunft: uk, ersparnis: ers, dringlichkeit: drg, suche,
      vorhandeneUnterkunft: null };

  // ③ UNE ENTRÉE MANQUE : on nomme laquelle, sans verdict chiffré.
  const fehlt = [];
  if (!entfernung.km.bekannt && !entfernung.minuten.bekannt) fehlt.push("entfernung");
  if (uk.betrag == null && uk.grund === "preis_unbekannt") fehlt.push("preis_pro_nacht");
  if (fehlt.length)
    return { ...basis, stand: "pruefen", empfehlung: "keine", fehlt,
      grundText: `prüfen: ${fehlt.join(", ")}`,
      fahrt, anAbreise, unterkunft: uk, ersparnis: ers, dringlichkeit: drg, suche,
      vorhandeneUnterkunft: null };

  return {
    ...basis,
    stand: kandidat.kandidat ? "kandidat" : "kein_kandidat",
    kandidat,
    // PAS DE PRÉFÉRENCE AUTOMATIQUE. On ne recommande que si le dossier EST
    // un candidat ET que l'économie atteint le seuil : sinon la réponse est
    // « Fahrt » ou « prüfen », jamais un logement par défaut.
    empfehlung: kandidat.kandidat ? ers.empfehlung : "keine",
    grundText: kandidat.kandidat
      ? [...kandidat.gruende, ers.formel].join(" ; ")
      : kandidat.gruende.join(" ; "),
    fahrt, anAbreise, unterkunft: uk, ersparnis: ers, dringlichkeit: drg, suche,
    vorhandeneUnterkunft: null,
  };
}

/** Les dossiers d'une liste, triés : l'urgent d'abord, puis la plus grande
 *  économie. Un dossier sans chiffre ne passe pas devant un dossier chiffré :
 *  « prüfen » n'est pas une priorité, c'est une question. */
export const DRINGLICHKEIT_RANG = Object.freeze({ hoch: 0, mittel: 1, niedrig: 2, keine: 3, unbekannt: 4 });

export function entscheidungenSortieren(dossiers = []) {
  return [...(Array.isArray(dossiers) ? dossiers : [])].sort((a, b) => {
    const ra = DRINGLICHKEIT_RANG[(a.dringlichkeit || {}).stufe] ?? 9;
    const rb = DRINGLICHKEIT_RANG[(b.dringlichkeit || {}).stufe] ?? 9;
    if (ra !== rb) return ra - rb;
    const ea = (a.ersparnis || {}).ersparnisEuro;
    const eb = (b.ersparnis || {}).ersparnisEuro;
    if (ea == null && eb == null) return clean(a.mitarbeiterName).localeCompare(clean(b.mitarbeiterName));
    if (ea == null) return 1;
    if (eb == null) return -1;
    return eb - ea;
  });
}

// ------------------------------------------------------------
//  ⑦ CE QUI S'ENREGISTRE, ET CE QUI LE REFUSE.
// ------------------------------------------------------------
export const ENTSCHEIDUNG_WAHL = Object.freeze(["unterkunft", "fahrt", "offen"]);

/** Concept du 30.09, §6 : « Besoin confirmé → offre trouvée → solution
 *  choisie → réservation confirmée → séjour terminé. » Des étapes DISTINCTES :
 *  une offre choisie n'est pas un logement réservé. */
export const UNTERKUNFT_SCHRITTE = Object.freeze(["bedarf_bestaetigt", "angebot_gefunden",
  "gewaehlt", "gebucht", "beendet"]);
export const SCHRITT_TEXT = Object.freeze({
  bedarf_bestaetigt: "Bedarf bestätigt", angebot_gefunden: "Angebot gefunden",
  gewaehlt: "Lösung gewählt", gebucht: "Buchung bestätigt", beendet: "Aufenthalt beendet",
});

/** Le refus d'un pas. Avancer est libre, dans l'ordre ; RECULER exige un
 *  motif (la règle de toute porte de retour de la maison). */
export function schrittFehler(alt, neu, grund = "") {
  const ia = UNTERKUNFT_SCHRITTE.indexOf(clean(alt));
  const ib = UNTERKUNFT_SCHRITTE.indexOf(clean(neu));
  if (ib < 0) return "Unbekannter Schritt.";
  if (ia >= 0 && ib < ia && !clean(grund)) return "Ein Schritt zurück braucht einen Grund.";
  if (ia === ib) return "Dieser Schritt ist bereits gesetzt.";
  return null;
}

/** Un candidat ajouté à la main (concept §3) : il faut savoir qui, où, quand. */
export function kandidatFehler(k) {
  const e = k || {};
  if (!clean(e.mitarbeiterName) && !clean(e.mitarbeiterId)) return "Mitarbeiter ist Pflicht.";
  if (!clean(e.baustelle)) return "Baustelle ist Pflicht.";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(clean(e.von).slice(0, 10)))
    return "Beginn (von) ist Pflicht, Format JJJJ-MM-TT.";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(clean(e.bis).slice(0, 10)))
    return "Ende (bis) ist Pflicht, Format JJJJ-MM-TT.";
  if (clean(e.bis).slice(0, 10) < clean(e.von).slice(0, 10)) return "Ende liegt vor dem Beginn.";
  if (naechteVollAn() && tageAnzahl(e.von, e.bis) > MAX_TAGE_LISTE) return ZEITRAUM_ZU_LANG;
  return null;
}

/** Les jours ISO d'une période, bornes comprises (au plus 62 jours ; dix ans avec
 *  fix:naechte_voll_1222). Pour COMPTER, `tageAnzahl` : il n'a pas de borne. */
export function tageZwischen(von, bis) {
  const out = [];
  const a = revDate(clean(von).slice(0, 10) + "T12:00:00");
  const b = revDate(clean(bis).slice(0, 10) + "T12:00:00");
  if (!a || !b || b < a) return out;
  const max = naechteVollAn() ? MAX_TAGE_LISTE : MAX_TAGE_GESTERN; for (const d = new Date(a); d <= b && out.length < max; d.setDate(d.getDate() + 1)) out.push(isoDay(d));
  return out;
}

/** Le NOMBRE de jours d'une période, bornes comprises. AN : tous, sans liste ni
 *  borne ; AUS : la longueur de la liste d'hier. */
export function tageAnzahl(von, bis) {
  if (!naechteVollAn()) return tageZwischen(von, bis).length;
  const a = revDate(clean(von).slice(0, 10) + "T12:00:00");
  const b = revDate(clean(bis).slice(0, 10) + "T12:00:00");
  return !a || !b || b < a ? 0 : Math.round((b - a) / 86400000) + 1;
}

/** LE PAS D'UN DOSSIER, AVEC LE DEFAUT DE LA PORTE — UNE SEULE AUTORITE.
 *  `entscheidungFesthalten` (repository.js) retient « gewaehlt » quand
 *  l'appelant ne dit aucun pas : la maison suppose que l'offre est deja
 *  choisie. `entscheidungFehler` doit juger AVEC CE MEME defaut, sinon un
 *  dossier muet changerait de verdict selon la porte qui le lit — et tout
 *  dossier existant sans offre deviendrait valable en silence. */
export const schrittVon = (d) =>
  UNTERKUNFT_SCHRITTE.includes(clean(d && d.schritt)) ? clean(d.schritt) : "gewaehlt";

/** Le pas a partir duquel une OFFRE est affirmee, donc exigee. */
export const SCHRITT_MIT_ANGEBOT = "angebot_gefunden";

/** La règle de validité d'un enregistrement, LUE PAR LA PORTE.
 *  Rend le message de refus, ou `null`. Un refus dit toujours pourquoi. */
export function entscheidungFehler(d) {
  const e = d || {};
  if (!clean(e.baustelle)) return "Baustelle ist Pflicht.";
  if (!clean(e.mitarbeiterName) && !clean(e.mitarbeiterId))
    return "Mitarbeiter ist Pflicht.";
  if (!ENTSCHEIDUNG_WAHL.includes(clean(e.wahl)))
    return `Entscheidung: „unterkunft", „fahrt" oder „offen".`;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(clean(e.von).slice(0, 10)))
    return "Beginn (von) ist Pflicht, Format JJJJ-MM-TT.";
  if (clean(e.bis) && clean(e.bis).slice(0, 10) < clean(e.von).slice(0, 10))
    return "Ende liegt vor dem Beginn.";
  if (!clean(e.entschiedenVon)) return "Wer entschieden hat, ist Pflicht.";
  // Concept du 30.09, §3 : « Retenir les trajets quotidiens, avec motif
  // lorsqu'un signal important subsiste. »
  if (clean(e.wahl) === "fahrt" && e.signalStark && !clean(e.notiz))
    return "Ein Grund ist Pflicht: das Signal (Kosten oder Ruhe) bleibt bestehen.";
  // Wortlaut 273 ④ : au-dessus de la limite, possible (le repos), mais dit.
  if (clean(e.wahl) === "unterkunft" && e.ueberGrenze && !clean(e.notiz))
    return "Ein Grund ist Pflicht: die Unterkunft liegt über der Wirtschaftlichkeitsgrenze (z. B. Ruhe).";
  // ============================================================
  //  A15 (22.10.2026) — LE PREMIER PAS ETAIT INATTEIGNABLE.
  //
  //  Mesure : `UNTERKUNFT_SCHRITTE` commence a « bedarf_bestaetigt » — le
  //  besoin est confirme, l'offre reste A CHERCHER — mais ces trois exigences
  //  partaient des que `wahl === "unterkunft"`. Il fallait donc DEJA avoir
  //  trouve l'offre pour avoir le droit de dire qu'on la cherchait, et le pas
  //  n°1 ne s'atteignait jamais. Le refus le disait lui-meme : « Das
  //  GEWAEHLTE Angebot ist Pflicht » — l'offre CHOISIE, exigee au pas ou rien
  //  n'est choisi.
  //
  //  Or c'est exactement l'etat que Proprietaire demande (21 h 00) : le manager
  //  « voit qu il doit chercher le logement ». Sans lui, ni sa tache ni l'avis
  //  au MA ne peuvent exister.
  //
  //  LE VERROU EST DEPLACE, PAS RETIRE : il part du pas ou une offre est
  //  AFFIRMEE (`angebot_gefunden`). Un cout sans sa source reste refuse — a
  //  l'instant ou un cout est avance. Et le defaut reste CELUI DE LA PORTE
  //  (`schrittVon` : sans pas dit, « gewaehlt »), sinon tout dossier muet
  //  deviendrait valable en silence.
  // ============================================================
  if (clean(e.wahl) === "unterkunft"
    && UNTERKUNFT_SCHRITTE.indexOf(schrittVon(e))
      >= UNTERKUNFT_SCHRITTE.indexOf(SCHRITT_MIT_ANGEBOT)) {
    if (!clean(e.angebotName)) return "Das gewählte Angebot ist Pflicht.";
    if (!clean(e.quelle)) return "Die Quelle des Angebots ist Pflicht.";
    const k = Number(e.kostenEuro);
    if (e.kostenEuro == null || !Number.isFinite(k) || k < 0)
      return "Die Kosten des Angebots sind Pflicht.";
  }
  return null;
}

/** Le mois que cet enregistrement touche : celui de son début. Le verrou du
 *  mois clos se pose dessus (clause 232). */
export const entscheidungMonat = (d) => clean(d && d.von).slice(0, 7);

/** LA ZUORDNUNG QUE CETTE DÉCISION DEMANDE, SANS DOUBLE SAISIE.
 *
 *  Le concept l'exige : « Wochenplan et affectation des coûts mis à jour
 *  sans double saisie ». La Zuordnung est ce qui relie une maison, une
 *  Baustelle et une période ; c'est elle que le Wochenplan et le compteur de
 *  coûts (`kostenJeKopf`, `statistik/sammler.js`) lisent. Retaper la même
 *  période dans un second formulaire serait exactement la double saisie que
 *  le concept refuse.
 *
 *  CE QUE CETTE FONCTION N'INVENTE PAS. Elle rend `null` dès qu'il manque de
 *  quoi remplir honnêtement : une décision qui a choisi la route, une
 *  décision reprise, ou une offre EXTERNE (aucune de nos maisons, donc aucun
 *  `unterkunftId`) n'ont pas de Zuordnung à proposer. Une offre externe
 *  devient d'abord une Unterkunft par sa propre porte ; la fabriquer ici
 *  reviendrait à créer une maison que personne n'a décidée. */
export function zuordnungAusEntscheidung(e) {
  const d = e || {};
  if (d.zurueckgenommen) return null;
  if (clean(d.wahl) !== "unterkunft") return null;
  const unterkunftId = clean(d.unterkunftId);
  if (!unterkunftId) return null;
  const von = clean(d.von).slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(von)) return null;
  return {
    unterkunftId,
    baustelle: clean(d.baustelle),
    von,
    bis: clean(d.bis).slice(0, 10),
    geplant: 1,
    quelle: "einsatzplanung",
    notiz: `Aus Unterkunft-Entscheidung vom ${clean(d.entschiedenAm) || von}`
      + ` (${clean(d.entschiedenVon) || "unbekannt"})`,
  };
}
