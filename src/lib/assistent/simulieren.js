// ============================================================
//  LOT K · SIMULER — « que se passerait-il si », sans rien écrire.
//
//  DEUX SIMULATIONS, UNE SEULE GRAMMAIRE. La maison en produit deux, dans
//  `lib/planung/wochenLots.js` :
//   · `wasWaereWenn`        retirer UNE personne de la semaine, et voir qui
//                           reprend chacun de ses postes ;
//   · `variantenVergleich`  deux ordres de préférence côte à côte, et les
//                           postes où ils ne proposent pas la même personne.
//  Ce module ne les refait pas. Il les LIT, et il traduit leur résultat en une
//  réponse d'assistant : des clés, des nombres, et pour chaque nombre sa
//  source.
//
//  LE DÉFAUT QU'IL EXISTE POUR EMPÊCHER. `wochenLots.js` écrit en toutes
//  lettres dans son en-tête : « ce fichier n'a ni la matrice des distances ni
//  les cas de logement, et il ne les invente pas ». Là où il expose un coût
//  (`variantenVergleich` par `zahlen`, `ersatzVorschlag` par `kosten`), il met
//  donc `km: null` et `naechte: null`. Une simulation qui additionnerait ces
//  champs afficherait « 0 km », et « aucun kilomètre » est un MENSONGE là où la
//  vérité est « pas calculé ». Ce module ne somme donc jamais un champ nul : il
//  le NOMME dans `nichtBerechnet`, et il le nomme en le LISANT plutôt qu'en
//  portant sa propre liste. Le jour où la maison mesurera les kilomètres, ce
//  module cessera tout seul de dire qu'ils manquent ; une liste écrite ici
//  aurait menti dans l'autre sens, et personne ne l'aurait vue.
//
//  ET UN CRAN PLUS LOIN, APPRIS AU BANC : `wasWaereWenn` n'expose AUCUN coût.
//  Ses lignes portent l'horaire du poste, jamais ses minutes. « Le champ est
//  nul » et « le producteur ne mesure pas » sont deux absences différentes, et
//  ce module les sépare : `ohneKosten` compte les reprises sans coût lu, et
//  `nichtBerechnet` vaut `null` — pas `[]` — quand aucun coût n'a été lu, parce
//  qu'une liste vide se lirait « tout est calculé ».
//
//  TROIS ÉTATS, et le troisième est celui qui coûte cher à oublier :
//   ① pas mesuré, avec son motif (`gemessen: false`, `grund`) ;
//   ② mesuré et complet ;
//   ③ MESURÉ MAIS INCOMPLET — des heures illisibles (`ungemessen`), des
//     champs non calculés. Le résultat se rend, et il se rend AVEC sa réserve :
//     la clé de phrase porte « mit_vorbehalt ». Un chiffre juste présenté comme
//     certain alors qu'une Schicht n'a pas d'horaire est pire qu'un refus.
//
//  CE QU'IL NE FAIT PAS, et ce n'est pas un manque : il n'écrit rien, il ne
//  choisit pas de variante, il ne retire personne. Une simulation qui
//  appliquerait son résultat ne serait plus une simulation. Le seul geste rendu
//  est une NAVIGATION vers l'écran qui montre la chose, et cet écran est `plan`
//  — lu chez son producteur (`PlanungsPanel` vit dans `PlanEdit`, qui est la
//  vue « plan » de la coque), pas devine. La fenetre 1 m'a appris sur l'autre
//  verbe ce que coute une vue devinee : `view: "statistik"` est un nom de
//  GROUPE et ne designe aucun ecran ; le bouton ne menait nulle part et aucun
//  banc de logique ne pouvait le voir.
// ============================================================

/** Les deux sortes de simulation que la maison produit. */
export const ART = Object.freeze({
  OHNE_PERSON: "ohne_person",
  VARIANTEN: "varianten",
});

export const GRUND = Object.freeze({
  KEIN_RECHT: "kein_recht",
  ART_UNBEKANNT: "art_unbekannt",
  NICHT_GELESEN: "simulation_ungelesen",
  NICHTS_ZU_VERTRETEN: "nichts_zu_vertreten",
  EINE_VARIANTE: "nur_eine_variante",
});

/** La source, pour que chaque nombre rendu se vérifie chez son producteur. */
const QUELLE = Object.freeze({
  [ART.OHNE_PERSON]: "planung/wochenLots.wasWaereWenn",
  [ART.VARIANTEN]: "planung/wochenLots.variantenVergleich",
});

// Lus chez leur source unique : trois copies de `zahl` rendaient ZÉRO pour
// `null`, parce que `+null === 0`. Voir `zahlen.js`, qui porte la raison.
import { zahl, txt, zahlOder0 } from "./zahlen.js";

/**
 *  LES CHAMPS QUE LE PRODUCTEUR N'A PAS CALCULÉS, lus chez lui.
 *
 *  `null` veut dire « pas calculé » et `0` veut dire « zéro » : ce sont deux
 *  choses, et c'est la seule raison de cette fonction. On ne porte PAS la liste
 *  des champs manquants : on regarde lesquels sont nuls dans l'objet qu'on
 *  vient de lire. Une liste écrite ici serait vraie aujourd'hui et fausse le
 *  jour où la maison mesurera les kilomètres, et personne ne reviendrait la
 *  corriger.
 */
export function nichtBerechnet(obj, felder) {
  if (!obj || typeof obj !== "object") return null;    // pas lu, pas « rien »
  return felder.filter((f) => f in obj && obj[f] == null);
}

/** Pas mesuré, avec son motif. Jamais un zéro. */
const ungelesen = (art, grund, quelle) => ({
  art, gemessen: false, grund, quelle: quelle || QUELLE[art] || null,
  vollstaendig: false, nichtBerechnet: null,
});

// ------------------------------------------------------------
//  ① RETIRER UNE PERSONNE.
// ------------------------------------------------------------
/**
 *  Lit le résultat de `wasWaereWenn`. Rend
 *  `{ art, gemessen, ohne, posten, uebernommen, offen, ohneFunktion,
 *  vollstaendig, nichtBerechnet, quelle }`.
 *
 *  TROIS NOMBRES QUI NE SE CONFONDENT PAS, et le troisième est celui qu'on
 *  perd : `offen` sont les postes que personne ne peut reprendre, et
 *  `ohneFunktion` sont les postes de cette personne qui n'ont AUCUNE fonction
 *  écrite. Les additionner donnerait un seul chiffre rouge, alors que l'un se
 *  répare en cherchant quelqu'un et l'autre en écrivant une fonction. Le
 *  producteur les sépare déjà ; on ne les recolle pas.
 */
export function ohnePersonLesen(r) {
  const art = ART.OHNE_PERSON;
  if (!r || typeof r !== "object") return ungelesen(art, GRUND.NICHT_GELESEN);
  if (r.gemessen !== true) return ungelesen(art, txt(r.grund) || GRUND.NICHT_GELESEN);

  //  BUGS-947/S038-8 — « RIEN À REPRENDRE » SE DISAIT D'UN POSTE NON LU.
  //  `zahlOder0` rend ZÉRO pour un `posten` absent ou illisible, et zéro poste
  //  mène tout droit à `NICHTS_ZU_VERTRETEN` : la phrase affirmait qu'il n'y
  //  avait rien à reprendre alors qu'on ne savait pas ce qu'il y avait. Un
  //  nombre qu'on n'a pas lu n'est pas zéro.
  if (r.posten == null || !Number.isFinite(Number(r.posten))) {
    return ungelesen(art, GRUND.NICHT_GELESEN);
  }
  const posten = zahlOder0(r.posten);
  const z = (r && r.zahl) || null;
  // La porte du producteur rend toujours `zahl` quand il a mesuré. Si elle
  // manque, on ne complète pas par des zéros : on dit qu'on n'a pas lu.
  if (!z) return ungelesen(art, GRUND.NICHT_GELESEN);

  // UNE PERSONNE SANS AUCUN POSTE N'EST PAS « ENTIÈREMENT REMPLACÉE ». Zéro
  // poste libéré et zéro poste repris donnent le même couple de nombres que
  // « tout est repris », et la phrase serait un contresens : il n'y avait rien
  // à reprendre.
  if (!posten) {
    return { ...ungelesen(art, GRUND.NICHTS_ZU_VERTRETEN), ohne: txt(r.ohne) || null, posten: 0 };
  }

  const uebernommen = zahlOder0(z.uebernommen);
  const offen = zahlOder0(z.offen);
  const ohneFunktion = zahlOder0(z.ohneFunktion);

  // LES HEURES D'UN REMPLAÇANT, quand le producteur les a mises dans la ligne.
  // `kosten` vaut `null` sur une ligne que personne ne reprend, et ses champs
  // `km` et `naechte` valent `null` : non calculés. On relève les deux faits
  // sans en inventer un troisième.
  // CE PRODUCTEUR NE MESURE PAS LE COÛT, et c'est le banc à deux étages qui me
  // l'a appris le 02.10 : une ligne de `wasWaereWenn` porte `bi`, `pi`, `d`,
  // `datum`, `funktion`, `baustelle`, `adresse`, `uhrzeit`, `von`, `bis`,
  // `vorschlag`, `fakten`, `alternativen`, `uebergangen`, `gesperrt` et
  // `offenGrund` — et AUCUN `kosten`. C'est `ersatzVorschlag` qui en pose un,
  // pour UN poste. J'avais lu `zeile.kosten` ici par ressemblance avec le
  // voisin, et en service cela aurait compté zéro minute sur chaque reprise.
  //
  // On lit donc le coût QUAND IL EST LÀ, et on dit qu'il n'est pas mesuré
  // quand il n'y est pas. Déduire les minutes de `uhrzeit` serait recalculer
  // au lieu de lire, et un nombre recalculé cesse de porter sa source : la
  // maison déduit des minutes NETTES, pause ôtée, et j'ai déjà rendu 960 là
  // où elle comptait 900.
  const zeilen = Array.isArray(r.zeilen) ? r.zeilen : [];
  let minuten = 0, ohneUhrzeit = 0, mitKosten = 0, ohneKosten = 0;
  const fehlende = new Set();
  for (const zeile of zeilen) {
    if (!zeile || !zeile.vorschlag) continue;
    const k = zeile.kosten || null;
    if (!k) { ohneKosten += 1; continue; }
    mitKosten += 1;
    const m = zahl(k.minuten);
    if (m === null) ohneUhrzeit += 1; else minuten += m;
    for (const f of nichtBerechnet(k, ["km", "naechte"]) || []) fehlende.add(f);
  }

  // QUATRE CAS DES MINUTES, et aucun ne se dit du même mot :
  //  · personne n'a repris de poste : il n'y a AUCUNE mesure à faire, et
  //    `null` le dit. Un `0` se lirait « reprendre ces postes ne coûte rien »,
  //    ce qui est faux : rien n'a été repris.
  //  · le producteur ne porte aucun coût (le cas de `wasWaereWenn`) : `null`
  //    encore, et `ohneKosten` nomme combien de reprises sont concernées.
  //  · des postes repris avec leur coût, tous horaires lus : la somme.
  //  · des postes repris dont AUCUN horaire ne se lit : `null`, parce qu'une
  //    somme de rien vaut zéro et que zéro serait un mensonge.
  // Un total PARTIEL (certains horaires lus, d'autres non) se rend tel quel,
  // avec `ohneUhrzeit` et `vollstaendig: false` pour le qualifier : c'est la
  // convention de la maison, celle de `stundenJePerson`.
  const keineMessung = uebernommen === 0 || mitKosten === 0 || (ohneUhrzeit > 0 && minuten === 0);

  return {
    art, gemessen: true, quelle: QUELLE[art],
    ohne: txt(r.ohne) || null,
    posten, uebernommen, offen, ohneFunktion,
    minuten: keineMessung ? null : minuten,
    ohneUhrzeit, ohneKosten, kostenGelesen: mitKosten,
    // COMPLET veut dire : tout poste repris a son horaire, et rien n'est resté
    // sans fonction. Un poste ouvert ne rend PAS la mesure incomplète : c'est
    // un résultat, et un résultat franc.
    vollstaendig: ohneUhrzeit === 0 && ohneFunktion === 0 && ohneKosten === 0,
    // ET ICI AUSSI, `null` N'EST PAS UNE LISTE VIDE. Sans aucun coût lu, il n'y
    // a pas de champ dont on puisse dire qu'il manque : une liste vide se
    // lirait « tout est calculé », alors que rien ne l'a été. C'est la règle
    // que ce module existe pour tenir ; elle vaut d'abord contre lui-même.
    nichtBerechnet: mitKosten === 0 ? null : [...fehlende].sort(),
  };
}

// ------------------------------------------------------------
//  ② DEUX VARIANTES CÔTE À CÔTE.
// ------------------------------------------------------------
/**
 *  Lit le résultat de `variantenVergleich`. Rend
 *  `{ art, gemessen, varianten: [{ strategie, besetzt, leer, personen,
 *  minuten, ungemessen, spanne }], unterschiede, vollstaendig, nichtBerechnet }`.
 *
 *  DEUX VARIANTES IDENTIQUES SONT UNE RÉPONSE, pas un vide. « L'ordre de
 *  préférence ne change rien cette semaine » est exactement ce qu'un
 *  planificateur a besoin de savoir avant de passer une heure à choisir. Ce
 *  module la dit donc par sa propre clé, et jamais en rendant une liste vide
 *  qui se lirait « je n'ai pas regardé ».
 */
export function variantenLesen(r) {
  const art = ART.VARIANTEN;
  if (!r || typeof r !== "object") return ungelesen(art, GRUND.NICHT_GELESEN);
  if (r.gemessen !== true) return ungelesen(art, txt(r.grund) || GRUND.NICHT_GELESEN);

  const liste = Array.isArray(r.varianten) ? r.varianten : null;
  if (!liste) return ungelesen(art, GRUND.NICHT_GELESEN);
  // UNE SEULE VARIANTE NE SE COMPARE PAS. Le producteur accepte une liste de
  // stratégies, et rien n'interdit d'en passer une : on rend alors sa mesure,
  // mais on refuse le mot « comparaison ».
  if (liste.length < 2) {
    return { ...ungelesen(art, GRUND.EINE_VARIANTE), varianten: liste.length ? lesenVarianten(liste) : [] };
  }

  const varianten = lesenVarianten(liste);
  const unterschiede = (Array.isArray(r.unterschiede) ? r.unterschiede : []).map((u) => ({
    bi: zahl(u && u.bi), pi: zahl(u && u.pi), d: zahl(u && u.d),
    datum: txt(u && u.datum) || null, funktion: txt(u && u.funktion) || null,
    baustelle: txt(u && u.baustelle) || null,
    a: txt(u && u.a) || null, b: txt(u && u.b) || null,
  }));

  const fehlende = new Set();
  let ungemessen = 0;
  for (const v of varianten) {
    ungemessen += v.ungemessen || 0;
    for (const f of v.nichtBerechnet || []) fehlende.add(f);
  }

  return {
    art, gemessen: true, quelle: QUELLE[art], varianten, unterschiede,
    ungemessen,
    // Une Schicht sans horaire lisible rend les minutes des deux variantes
    // incomparables sur ce poste. On le dit, on ne lisse pas.
    vollstaendig: ungemessen === 0 && !fehlende.size,
    nichtBerechnet: [...fehlende].sort(),
  };
}

function lesenVarianten(liste) {
  return liste.map((v) => {
    const z = (v && v.zahlen) || null;
    return {
      strategie: txt(v && v.strategie) || null,
      besetzt: z ? zahl(z.besetzt) : null,
      leer: z ? zahl(z.leer) : null,
      personen: z ? zahl(z.personen) : null,
      minuten: z ? zahl(z.minuten) : null,
      ungemessen: z ? zahlOder0(z.ungemessen) : 0,
      spanne: z ? zahl(z.spanne) : null,
      gelesen: !!z,
      nichtBerechnet: nichtBerechnet(z, ["km", "naechte", "spanne"]),
    };
  });
}

// ------------------------------------------------------------
//  LA RÉPONSE DE L'ASSISTANT.
// ------------------------------------------------------------
/**
 *  `p` : `{ darf, art, ergebnis }` — le droit, la sorte de simulation, et le
 *  résultat BRUT du producteur. Ce module ne va rien chercher lui-même : qui
 *  l'appelle a déjà la porte et le contexte, et deux chemins vers la même
 *  donnée finissent par diverger.
 *
 *  LE DROIT SE JUGE AVANT TOUTE LECTURE. Pas après, pas « et on filtre
 *  ensuite » : un résultat calculé puis masqué a quand même été calculé, et il
 *  finit un jour dans un journal.
 */
export function simulieren(p) {
  const art = txt(p && p.art) || null;
  if (p && p.darf === false) {
    return { frage: "simulation", art, gemessen: false, grund: GRUND.KEIN_RECHT, gesten: [] };
  }
  if (art !== ART.OHNE_PERSON && art !== ART.VARIANTEN) {
    return { frage: "simulation", art, gemessen: false, grund: GRUND.ART_UNBEKANNT, gesten: [] };
  }

  const e = art === ART.OHNE_PERSON
    ? ohnePersonLesen(p && p.ergebnis)
    : variantenLesen(p && p.ergebnis);

  return {
    frage: "simulation", ...e,
    // UN SEUL GESTE, ET IL NAVIGUE. Appliquer une variante serait écrire, et ce
    // module ne propose jamais d'écrire. On ne propose même pas d'aller voir
    // quand il n'y a rien à voir.
    gesten: e.gemessen ? [{ id: "simulation_oeffnen", art: "navigation",
      label: "Wochenplan öffnen", ziel: { view: "plan" } }] : [],
  };
}

/**
 *  La clé de phrase, sans aucun texte. « mit_vorbehalt » n'est pas une
 *  politesse : c'est la différence entre un chiffre et un chiffre dont une
 *  part n'a pas pu être mesurée.
 */
export function satzSchluessel(e) {
  if (!e) return null;
  const v = (k) => (e.vollstaendig === false && e.gemessen ? `${k}.mit_vorbehalt` : k);

  if (e.grund === GRUND.KEIN_RECHT) return "simulation.kein_recht";
  if (e.grund === GRUND.ART_UNBEKANNT) return "simulation.art_unbekannt";
  if (e.grund === GRUND.NICHTS_ZU_VERTRETEN) return "simulation.ohne_person.nichts_zu_vertreten";
  if (e.grund === GRUND.EINE_VARIANTE) return "simulation.varianten.nur_eine";
  if (e.gemessen !== true) return `simulation.ungelesen.${e.grund || GRUND.NICHT_GELESEN}`;

  if (e.art === ART.OHNE_PERSON) {
    if (!e.uebernommen) return v("simulation.ohne_person.niemand");
    if (e.offen || e.ohneFunktion) return v("simulation.ohne_person.teils");
    return v("simulation.ohne_person.alle");
  }
  if (!e.unterschiede.length) return v("simulation.varianten.gleich");
  return v("simulation.varianten.unterschiedlich");
}
