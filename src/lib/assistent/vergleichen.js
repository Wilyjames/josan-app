// ============================================================
//  LOT K · COMPARER — deux périodes, deux chantiers, un seul fait à la fois.
//
//  Wortlaut 340, par la fenêtre 1 : « l'assistant sait comparer deux périodes
//  ou deux chantiers sur des faits qu'il lit déjà ».
//
//  LA RÈGLE QUI COMMANDE TOUT LE RESTE, et elle est écrite avant le code pour
//  qu'on ne puisse pas la contourner sans la lire : UNE COMPARAISON DONT UNE
//  MOITIÉ N'EST PAS LUE LE DIT. Elle ne rend pas zéro, elle ne rend pas « pas
//  de différence », elle ne compare pas l'autre moitié à rien. Les deux côtés
//  vivent séparément dans le résultat, chacun avec son état, son motif et sa
//  source ; `vergleichbar` n'est vrai que si les DEUX sont lus ; et
//  `differenz` n'existe que si `vergleichbar` l'est.
//
//  POURQUOI C'EST LA SEULE FORME HONNÊTE. « Hanau contre Francfort : zéro
//  heure d'écart » se lit comme un fait. Si le plan de Francfort n'a pas été
//  lu, ce n'est pas un fait, c'est une absence déguisée en égalité, et la
//  personne décide sur du vent. Trois états partout : non lu, lu et vide, lu.
//
//  CE QUE CE FICHIER NE FAIT PAS :
//   · il n'écrit rien, et ne rend que des gestes de NAVIGATION ;
//   · il ne crée aucune source : chaque nombre vient de la fonction qui sert
//     déjà l'écran, et il la nomme dans `quelle` ;
//   · il ne juge aucun droit lui-même : il reçoit la lecture déjà filtrée, et
//     refuse de lire si le profil ne l'a pas.
//
//  LA LANGUE N'EST PAS ICI. Ce module rend des CLÉS et des nombres ; la
//  phrase se compose ailleurs, dans `lesart.js` et `formulierung.js`, où les
//  six langues vivent déjà. Un module de logique qui écrit des phrases finit
//  par en écrire dans une seule langue.
//
//  UNE EXCEPTION, ET C'EST LA CONVENTION DE LA MAISON, pas un oubli : le
//  LIBELLÉ d'un geste reste écrit en allemand ici, comme dans
//  `abweichungenAntwort`, et sa traduction vit au dictionnaire. J'avais écrit
//  « aucune phrase dans ce fichier » et posé un libellé allemand trois lignes
//  plus bas ; c'est le banc `i18n.logik` qui me l'a montré, en comptant mon
//  propre fichier parmi les fautifs. La règle juste est donc : aucune phrase
//  COMPOSÉE, et tout libellé passe par le dictionnaire.
// ============================================================

/** Les faits comparables, et rien d'autre : chacun a une source qui sert
 *  déjà un écran. On n'en invente pas un sixième. */
export const MASS = Object.freeze({
  STUNDEN: "stunden",
  ABWEICHUNGEN: "abweichungen",
  LN: "ln",
});

/** Ce que les deux côtés d'une comparaison peuvent être. */
export const SEITE_ART = Object.freeze({ ZEITRAUM: "zeitraum", ORT: "ort" });

/** Les motifs d'une moitié non lue. Ils sont NOMMÉS : « non lu » tout court
 *  ne dit pas quoi rouvrir. */
export const GRUND = Object.freeze({
  PLAN_UNGELESEN: "plan_ungelesen",
  ABWEICHUNGEN_UNGELESEN: "abweichungen_ungelesen",
  LN_UNGELESEN: "ln_ungelesen",
  SEITE_FEHLT: "seite_fehlt",
  MASS_UNBEKANNT: "mass_unbekannt",
  KEIN_RECHT: "kein_recht",
});

// Lus chez leur source unique : trois copies de `zahl` rendaient ZERO pour
// `null`, parce que `+null === 0`. Voir `zahlen.js`, qui porte la raison.
import { zahl, txt } from "./zahlen.js";

/** Une moitié NON LUE, avec son motif et la source qu'il faudrait ouvrir. */
const ungelesen = (titel, grund, quelle) => ({
  titel: txt(titel), gemessen: false, wert: null, leer: false,
  grund, quelle: txt(quelle) || null,
});

/** Une moitié LUE. `leer` distingue le troisième état : la source a été lue
 *  et elle ne contient rien, ce qui n'est pas la même chose que ne pas
 *  l'avoir lue. Un zéro lu est un fait ; un zéro supposé est un mensonge. */
const gelesen = (titel, wert, quelle, einheit, stuecke) => ({
  titel: txt(titel), gemessen: true, wert: zahl(wert) === null ? 0 : zahl(wert),
  leer: !stuecke || stuecke === 0, grund: null,
  quelle: txt(quelle), einheit: txt(einheit) || null, stuecke: zahl(stuecke) || 0,
});

// ------------------------------------------------------------
//  LA LECTURE D UNE MOITIÉ, UN FAIT À LA FOIS
// ------------------------------------------------------------

/**
 *  Les heures d'un côté. La source est `stundenJePerson` de
 *  `lib/planung/wochenLots.js`, celle qui sert déjà le plan de la semaine :
 *  on ne recalcule pas des heures ici, on les lit là où elles sont déjà
 *  justes. Le module est passé en paramètre (`lots`) pour que ce fichier
 *  reste PUR et que le banc puisse lui donner une doublure.
 */
function stundenSeite(seite, welt, lots) {
  const titel = txt(seite && seite.titel);
  if (!lots || typeof lots.stundenJePerson !== "function") {
    return ungelesen(titel, GRUND.PLAN_UNGELESEN, "planung/wochenLots.stundenJePerson");
  }
  const week = seite && seite.week;
  if (!week || !Array.isArray(week.blocks)) {
    return ungelesen(titel, GRUND.PLAN_UNGELESEN, "planung/wochenLots.stundenJePerson");
  }
  const je = lots.stundenJePerson(week);
  // La fonction de la maison peut elle-même dire qu'elle n'a pas pu lire :
  // on relaie SON motif au lieu d'en inventer un.
  if (je && je.gemessen === false) {
    return ungelesen(titel, txt(je.grund) || GRUND.PLAN_UNGELESEN, "planung/wochenLots.stundenJePerson");
  }
  // LA FORME EXACTE DE LA MAISON, pas une forme supposee : `stundenJePerson`
  // rend `{ minuten: Map, ungemessen: number }`. Mon premier adaptateur
  // attendait un TABLEAU et aurait lu zero minute sur la vraie fonction,
  // c est-a-dire exactement le faux zero que ce module existe pour empecher.
  // Ecrit ici parce que le banc, lui, ne l aurait pas vu : il donnait une
  // doublure a la forme que j avais imaginee.
  const carte = je && je.minuten instanceof Map ? je.minuten
    : (je && je.minuten && typeof je.minuten === "object" ? new Map(Object.entries(je.minuten)) : null);
  if (!carte) return ungelesen(titel, GRUND.PLAN_UNGELESEN, "planung/wochenLots.stundenJePerson");
  let minuten = 0;
  for (const m of carte.values()) minuten += zahl(m) || 0;

  // ET UN TROISIEME ETAT DANS LE NOMBRE LUI-MEME. `ungemessen` compte les
  // services dont la duree n a pas pu etre lue : la somme est alors VRAIE
  // mais PARTIELLE. Comparer deux cotes dont l un est partiel sans le dire
  // serait rendre un inconnu pour un fait, au centime pres.
  const gelesene = gelesen(titel, minuten, "planung/wochenLots.stundenJePerson", "minuten", carte.size);
  gelesene.ungemessen = zahl(je.ungemessen) || 0;
  gelesene.vollstaendig = gelesene.ungemessen === 0;
  return gelesene;
}

/** Les écarts d'un côté, lus là où l'écran du registre les lit. */
function abweichungenSeite(seite, welt) {
  const titel = txt(seite && seite.titel);
  const roh = welt && welt.abweichungen;
  if (!Array.isArray(roh)) {
    return ungelesen(titel, GRUND.ABWEICHUNGEN_UNGELESEN, "assistent/faktenraum.abweichungenAntwort");
  }
  const filtre = typeof seite.passt === "function" ? seite.passt : () => true;
  const dedans = roh.filter((n) => n && filtre(n));
  return gelesen(titel, dedans.length, "assistent/faktenraum.abweichungenAntwort", "anzahl", dedans.length);
}

/** Les Leistungsnachweise d'un côté. */
function lnSeite(seite, welt) {
  const titel = txt(seite && seite.titel);
  const roh = welt && welt.lnState;
  if (!roh || typeof roh !== "object") {
    return ungelesen(titel, GRUND.LN_UNGELESEN, "lib/ln.lnWarteschlange");
  }
  const liste = Array.isArray(seite && seite.ln) ? seite.ln : null;
  if (!liste) return ungelesen(titel, GRUND.LN_UNGELESEN, "lib/ln.lnWarteschlange");
  const filtre = typeof seite.passt === "function" ? seite.passt : () => true;
  const dedans = liste.filter((x) => x && filtre(x));
  return gelesen(titel, dedans.length, "lib/ln.lnWarteschlange", "anzahl", dedans.length);
}

/** La lecture d'une moitié, quel que soit le fait demandé. */
export function seiteLesen(seite, mass, welt, lots = null) {
  const titel = txt(seite && seite.titel);
  if (!seite) return ungelesen("", GRUND.SEITE_FEHLT, null);
  if (mass === MASS.STUNDEN) return stundenSeite(seite, welt, lots);
  if (mass === MASS.ABWEICHUNGEN) return abweichungenSeite(seite, welt);
  if (mass === MASS.LN) return lnSeite(seite, welt);
  return ungelesen(titel, GRUND.MASS_UNBEKANNT, null);
}

// ------------------------------------------------------------
//  LA COMPARAISON
// ------------------------------------------------------------

/**
 *  Compare deux côtés sur UN fait.
 *
 *  `p` : { mass, art, a:{titel,…}, b:{titel,…}, darf }
 *  `welt` : le monde que l'assistant lit déjà.
 *  `lots` : le module `planung/wochenLots.js`, injecté.
 *
 *  LE DROIT SE JUGE AVANT TOUTE LECTURE, et c'est pour cela que `darf` est
 *  lu en premier : un refus qui arrive après la lecture a déjà lu.
 */
export function vergleichen(p, welt, lots = null) {
  const mass = txt(p && p.mass);
  const basis = {
    frage: "vergleich",
    mass: mass || null,
    art: txt(p && p.art) || SEITE_ART.ZEITRAUM,
  };

  if (p && p.darf === false) {
    return { ...basis, vergleichbar: false, grund: GRUND.KEIN_RECHT,
      a: null, b: null, differenz: null, richtung: null, gesten: [] };
  }

  const a = seiteLesen(p && p.a, mass, welt, lots);
  const b = seiteLesen(p && p.b, mass, welt, lots);
  const vergleichbar = a.gemessen && b.gemessen;

  // LA DIFFÉRENCE N'EXISTE QUE SI LES DEUX CÔTÉS EXISTENT. Pas de `|| 0`,
  // pas de `?? 0` : une moitié absente ne vaut pas zéro, elle vaut inconnue.
  const differenz = vergleichbar ? a.wert - b.wert : null;
  // La comparaison est POSSIBLE mais SOUS RESERVE quand une somme est
  // partielle : la phrase de tete doit le dire, sinon le chiffre ment par
  // omission.
  const vorbehalt = [a, b].filter((s) => s && s.gemessen && s.vollstaendig === false)
    .map((s) => ({ titel: s.titel, ungemessen: s.ungemessen }));
  const richtung = differenz === null ? null
    : (differenz > 0 ? "mehr" : (differenz < 0 ? "weniger" : "gleich"));

  return {
    ...basis,
    a, b, vergleichbar, differenz, richtung,
    vorbehalt, mitVorbehalt: vorbehalt.length > 0,
    // Ce qui manque, nommé : la phrase de tête s'en sert pour dire LAQUELLE
    // des deux moitiés manque et pourquoi, au lieu d'un « je ne sais pas ».
    fehlendeSeiten: [a, b].filter((s) => !s.gemessen)
      .map((s) => ({ titel: s.titel, grund: s.grund, quelle: s.quelle })),
    // Un seul geste, et il n'écrit rien.
    gesten: vergleichbar ? [{ id: "vergleich_oeffnen", art: "navigation",
      // 02.10.2026 : la vue s appelle « monat » (Monat & Statistik) ; « statistik »
    // ne designait aucun ecran (banc des cibles de cloche).
    label: "Statistik öffnen", ziel: { view: "monat" } }] : [],
  };
}

/** La clé de phrase que la couche de langue doit composer. Elle ne contient
 *  aucun texte : les six langues vivent dans le dictionnaire, pas ici. */
export function satzSchluessel(ergebnis) {
  if (!ergebnis) return null;
  if (ergebnis.grund === GRUND.KEIN_RECHT) return "vergleich.kein_recht";
  if (!ergebnis.vergleichbar) {
    return ergebnis.fehlendeSeiten.length === 2
      ? "vergleich.beide_ungelesen" : "vergleich.eine_seite_ungelesen";
  }
  if (ergebnis.a.leer && ergebnis.b.leer) return "vergleich.beide_leer";
  if (ergebnis.mitVorbehalt) return "vergleich." + ergebnis.richtung + ".mit_vorbehalt";
  return "vergleich." + ergebnis.richtung;
}
