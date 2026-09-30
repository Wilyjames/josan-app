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
//      15 % : ce sont les valeurs que Wilfrid a corrigées le 29.09, et il a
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
//  sort jamais (Wilfrid, update 13 : « Ne pas exposer l'adresse privée du
//  salarié au destinataire d'un lien externe »).
// ============================================================
import { clean, euro } from "../../lib/format.js";
import { isoDay, revDate } from "../../lib/dates.js";
// LA RÈGLE DU TANKGELD NE SE RECOPIE PAS. `betragVorschlag` est la seule
// écriture de la maison pour « km × consommation × prix », et le rôle
// Kraftstoff en approuve les paramètres (clause 224 ④). Une seconde copie ici
// divergerait le jour où le rôle change un chiffre.
import { betragVorschlag, rund2 } from "../kraftstoff/logic.js";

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
});

/** Les champs que la clause 224 marque « Vorschlag ». */
export const VORSCHLAG_FELDER = Object.freeze(["kandidatAbKm", "kandidatAbMinuten",
  "mindestTageInFolge", "empfehlungAbErsparnisProzent", "zimmerTeilenErlaubt",
  "maxProNachtEuro", "entscheidungsVorlaufTage"]);

export const parameterMitStandard = (p) =>
  ({ ...ENTSCHEIDUNG_PARAMETER_STANDARD, ...(p && typeof p === "object" ? p : {}) });

/** Chaque paramètre AVEC sa marque. L'écran ne devine pas laquelle : il la
 *  lit ici, et un paramètre confirmé cite le jour et le nom de qui a
 *  confirmé (clause 224). */
export function parameterMarken(regeln) {
  const P = parameterMitStandard(regeln);
  const wann = clean(P.bestaetigtAm);
  const wer = clean(P.bestaetigtVon);
  const bestaetigt = !!wann;
  return VORSCHLAG_FELDER.map((feld) => ({
    feld,
    wert: P[feld],
    marke: bestaetigt ? "bestaetigt" : "vorschlag",
    text: bestaetigt
      ? `Von JOSAN bestätigt am ${wann}${wer ? ` (${wer})` : ""}`
      : PARAMETER_MARKE,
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
    formel: nachtSchicht ? `${n} Nächte (Nachtschicht: der Folgetag wird geschlafen)`
      : `${n} Tage − 1 = ${n - 1} Nächte`, naechte: grund });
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
      : `Tankgeld ${P.verbrauchL100} l/100 km × ${euro(P.preisEurL)}/l` };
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
  annahmen.push(`${f} Hin- und Rückfahrten × 2 × ${d} km = ${kmGesamt} km`);
  // « Tankgeld OU coût kilométrique, jamais les deux » : UNE seule de ces
  // deux lignes produit le montant, et la formule dit laquelle.
  const nachKm = stand.regel === "km_satz";
  const betrag = nachKm
    ? rund2(kmGesamt * Number(P.kmSatzEuro))
    : betragVorschlag(kmGesamt, Number(P.verbrauchL100), Number(P.preisEurL));
  let formel = nachKm
    ? `${kmGesamt} km × ${euro(P.kmSatzEuro)}/km`
    : `${kmGesamt} km × ${P.verbrauchL100} l/100 km × ${euro(P.preisEurL)}/l`;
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
export function ersparnisRechnen({ fahrtEuro = null, unterkunftEuro = null, regeln = null } = {}) {
  const P = parameterMitStandard(regeln);
  const schwelle = Number(P.empfehlungAbErsparnisProzent);
  const f = Number(fahrtEuro), u = Number(unterkunftEuro);
  if (fahrtEuro == null || !Number.isFinite(f) || unterkunftEuro == null || !Number.isFinite(u))
    return { ersparnisEuro: null, ersparnisProzent: null, empfehlung: "pruefen",
      schwelleProzent: Number.isFinite(schwelle) ? schwelle : null,
      formel: "Fahrt oder Unterkunft unbekannt" };
  const diff = rund2(f - u);
  const proz = f > 0 ? Math.round((diff / f) * 1000) / 10 : null;
  const reicht = Number.isFinite(schwelle) && proz != null && proz >= schwelle;
  return {
    ersparnisEuro: diff,
    ersparnisProzent: proz,
    schwelleProzent: Number.isFinite(schwelle) ? schwelle : null,
    empfehlung: reicht ? "unterkunft" : "fahrt",
    formel: `${euro(f)} Fahrten − ${euro(u)} Unterkunft = ${euro(diff)}`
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
  if (km != null && km >= Number(P.kandidatAbKm))
    gruende.push(`${km} km ≥ ${P.kandidatAbKm} km (einfache Fahrt)`);
  if (min != null && min >= Number(P.kandidatAbMinuten))
    gruende.push(`${min} min ≥ ${P.kandidatAbMinuten} min (einfache Fahrt)`);
  const tageReichen = tage >= Number(P.mindestTageInFolge);
  if (!gruende.length)
    return { kandidat: false, stand: "kein_kandidat", tageReichen,
      gruende: [`unter ${P.kandidatAbKm} km und unter ${P.kandidatAbMinuten} min`] };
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
  if (tageBis <= vorlauf) gruende.push(`Abfahrt in ${tageBis} Tag(en), Vorlauf ${vorlauf} Tage`);
  const tage = Math.trunc(Number(tif)) || 0;
  if (tage >= Number(P.mindestTageInFolge)) gruende.push(`${tage} Tage in Folge`);
  const e = entfernung || entfernungLesen({});
  const km = e.km && e.km.bekannt ? e.km.wert : null;
  if (km != null && km >= Number(P.kandidatAbKm)) gruende.push(`${km} km einfache Fahrt`);
  // `null` N'EST PAS `0`. Une capacité non mesurée ne prouve pas un manque de
  // place, et ne doit donc pas monter l'urgence.
  if (freiePlaetze === 0) gruende.push("kein freier Platz in den eigenen Unterkünften");
  const ers = ersparnis && ersparnis.empfehlung === "unterkunft" ? ersparnis : null;
  if (ers) gruende.push(`Ersparnis ${euro(ers.ersparnisEuro)} (${ers.ersparnisProzent} %)`);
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
export function entscheidungFuerMitarbeiter({
  mitarbeiterId = "", mitarbeiterName = "", baustelle = "",
  tage = [], nachtSchicht = false, anreiseVorabend = false, abreiseFolgetag = false,
  routeKm = null, routeMinuten = null, plzStufe = "",
  fahrtenProWoche = null,
  angebot = null,
  vorhandeneUnterkunft = null,
  freiePlaetze = null,
  heute = "",
  regeln = null,
} = {}) {
  const P = parameterMitStandard(regeln);
  const folge = tageInFolge(tage);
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
  };

  // ① UN LIT DÉJÀ LÀ POUR CETTE MISSION : rien ne se propose, rien ne double.
  if (vorhandeneUnterkunft && clean(vorhandeneUnterkunft.name || vorhandeneUnterkunft.id))
    return { ...basis, stand: "vorhanden", empfehlung: "keine",
      grundText: `Unterkunft bereits vorhanden: ${clean(vorhandeneUnterkunft.name || vorhandeneUnterkunft.id)}`,
      fahrt: null, unterkunft: null, ersparnis: null,
      dringlichkeit: { stufe: "keine", gruende: ["Unterkunft bereits vorhanden"],
        tageBisAbfahrt: null, entscheidenBis: "", vorlaufTage: Number(P.entscheidungsVorlaufTage) },
      suche: null, vorhandeneUnterkunft };

  // ② LA RÈGLE DU TRAJET. Sans elle, aucun euro de trajet : « Regel fehlt ».
  const fahrten = fahrtenProWoche == null
    ? (folge.laenge > 0 ? 1 : 0)   // une mission, un aller-retour, sauf indication contraire
    : Math.trunc(Number(fahrtenProWoche)) || 0;
  const fahrt = fahrtKosten({ distanzKm: entfernung.km.bekannt ? entfernung.km.wert : null,
    fahrten, regeln: P });
  const uk = unterkunftKosten({
    naechte: naechte.naechte,
    preisProNachtEuro: angebot && angebot.preisProNachtEuro != null ? angebot.preisProNachtEuro : null,
    fixkostenEuro: angebot ? angebot.fixkostenEuro : 0,
    lokaleFahrtenEuro: angebot ? angebot.lokaleFahrtenEuro : 0,
    stornoEuro: angebot ? angebot.stornoEuro : 0,
    regeln: P,
  });
  const ers = ersparnisRechnen({ fahrtEuro: fahrt.betrag, unterkunftEuro: uk.betrag, regeln: P });
  const kandidat = kandidatPruefen({ entfernung, tageInFolge: folge.laenge, regeln: P });
  const drg = dringlichkeit({ abfahrtDatum: folge.von, heute, tageInFolge: folge.laenge,
    entfernung, freiePlaetze, ersparnis: ers, regeln: P });
  const suche = sucheVorlage({ ort: clean(baustelle), von: folge.von, bis: folge.bis,
    personen: 1, regeln: P });

  if (!basis.regelStand.bereit)
    return { ...basis, stand: "regel_fehlt", empfehlung: "keine",
      grundText: "Regel fehlt: die Fahrtkostenregel ist nicht gesagt",
      fahrt, unterkunft: uk, ersparnis: ers, dringlichkeit: drg, suche,
      vorhandeneUnterkunft: null };

  // ③ UNE ENTRÉE MANQUE : on nomme laquelle, sans verdict chiffré.
  const fehlt = [];
  if (!entfernung.km.bekannt && !entfernung.minuten.bekannt) fehlt.push("entfernung");
  if (uk.betrag == null && uk.grund === "preis_unbekannt") fehlt.push("preis_pro_nacht");
  if (fehlt.length)
    return { ...basis, stand: "pruefen", empfehlung: "keine", fehlt,
      grundText: `prüfen: ${fehlt.join(", ")}`,
      fahrt, unterkunft: uk, ersparnis: ers, dringlichkeit: drg, suche,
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
    fahrt, unterkunft: uk, ersparnis: ers, dringlichkeit: drg, suche,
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
  if (clean(e.wahl) === "unterkunft") {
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
