// ============================================================
//  W3 · LE CONFORT DE LA LISTE DES NOMS — LE NOYAU PUR (clause 241 ③)
//
//  LE WORTLAUT (clause 241, le propriétaire, 29.09.2026) : « Quand on choisit le nom
//  dans la liste deroulante en tapant le nom ca ne doit plus faire de
//  fehler.. en ecrivant ca doit proposer le nom correspondant dans la liste
//  deroulante. »
//
//  ────────────────────────────────────────────────────────────────────
//  CE QUI ÉTAIT MESURÉ SUR LA TÊTE DE v2-socle AVANT D'ÉCRIRE CE FICHIER.
//
//  ① La proposition venait d'une `<datalist>` NATIVE (App.jsx l.8277,
//    `k2-manames`, citée par les champs l.7268 et l.7269). Trois faits, et
//    aucun n'est un goût :
//      · le navigateur n'y filtre que par PRÉFIXE de la chaîne entière —
//        « müller » ne propose jamais « Thomas Müller » ;
//      · « Muller » sans tréma ne propose rien du tout, et « MÜLLER »
//        dépend du navigateur ;
//      · sur téléphone (Android/Chrome, iOS/Safari) une datalist attachée
//        à un champ de tableau ne s'ouvre pas au doigt — l'ouvrier tape en
//        aveugle.
//  ② `setP` (App.jsx l.6341) RETOURNAIT SEC sur un préfixe de nom connu :
//    `if(f==="gemeldet"&&clean(v)&&istNamensPraefix(data.stammdaten,v))return;`
//    La cellule ne recevait donc rien pendant toute la frappe. C'était le
//    remède du n°423 — mais c'est aussi un refus muet.
//  ③ `nameEntgangen` (App.jsx l.6411) jetait au blur un toast rouge
//    « ⛔ … kann nicht eingeplant werden — Kein Mitarbeiter mit diesem
//    Namen » pour un texte que la personne était en train d'écrire, ou
//    qu'elle avait écrit dans l'autre ordre (« Müller Thomas »).
//
//  ────────────────────────────────────────────────────────────────────
//  CE QUE CE FICHIER EST, ET CE QU'IL N'EST PAS.
//
//  Il est PUR : ni React, ni réseau, ni KV, ni `document`. Il ne connaît
//  pas les Stammdaten — il reçoit des ENTRÉES, au format que `namensListe`
//  (einsatzsteuerung/logic.js l.148) rend déjà : `{ wert, name, maId,
//  mehrfach }`. C'est ce qui lui permet de servir aussi bien la colonne des
//  noms que le champ Kunde et le champ Material, sans qu'aucun des trois
//  n'ait une seconde implémentation de « ce que je tape ressemble à quoi ».
//
//  IL NE DÉCIDE AUCUN DROIT. La porte `darfEingeplantWerden` et le verrou du
//  mois clos restent EXACTEMENT où ils sont : `wahlSchritt` les appelle par
//  `ctx.pruefe(wert, maId)` au moment de la POSE, et rend le refus AVEC son
//  motif. Un noyau qui jugerait lui-même ferait la deuxième autorité que
//  U0.2 a fermée.
//
//  IL N'ÉCRIT JAMAIS PENDANT LA FRAPPE. C'est le remède de ② sans son
//  effet de bord : la cellule ne reçoit que des valeurs RÉSOLUES, donc
//  `setP` n'a plus rien à refuser en silence, et le champ n'a plus besoin de
//  mentir pour garder le texte.
//
//  Garde : src/modules/einsatzsteuerung/__tests__/w3-namenswahl-kern.test.js
// ============================================================
import { clean } from "../../lib/format.js";

// ------------------------------------------------------------
//  ① LE PLIAGE — « Muller », « MÜLLER » et « müller » sont le même mot.
//
//  `slug` (lib/format.js l.232) plie déjà les accents, mais il colle tout
//  en `a-b-c` : les MOTS y disparaissent, et sans mots il n'y a ni ordre
//  inversé ni initiales. On plie donc vers des MOTS séparés par une espace.
//
//  NFD ne décompose PAS tout. Cinq lettres traversent la décomposition
//  intactes et elles sont exactement celles des cinq langues de la maison :
//  le ß allemand, le ł polonais, le ı turc sans point, le đ et le ø. Les
//  nommer ici est la seule façon que « Michał » réponde à « michal », et
//  c'est mesuré au banc, langue par langue.
// ------------------------------------------------------------
const SONDER = [
  [/ß/g, "ss"], [/æ/g, "ae"], [/œ/g, "oe"],
  [/ł/g, "l"], [/ø/g, "o"], [/đ/g, "d"], [/ı/g, "i"], [/ð/g, "d"], [/þ/g, "th"],
];

/** Le texte, plié : minuscules, sans accent, ponctuation muée en espace.
 *  Rend des MOTS séparés par une seule espace, jamais une chaîne collée. */
export function falten(x) {
  let s = clean(x).toLowerCase();
  for (const [re, ers] of SONDER) s = s.replace(re, ers);
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, " ").trim();
}

/** Les mots d'un texte plié. */
export const worte = (x) => falten(x).split(" ").filter(Boolean);

/** Le discriminant d'une entrée d'homonyme : ce que `wert` porte EN PLUS du
 *  nom. `trenner` est celui de la liste (logic.js `TRENNER`) — on ne le
 *  redéclare pas ici, une constante recopiée finit par diverger. */
export function zusatzVon(eintrag, trenner) {
  const e = eintrag || {};
  // Le séparateur voyage TEL QUEL : `clean` mangerait les espaces qui
  // l'entourent (« · » et non «  ·  »), et la valeur ne commencerait plus
  // par ce qu'on y cherche. Mesuré au banc, première course.
  const w = clean(e.wert), n = clean(e.name), t = String(trenner == null ? "" : trenner);
  if (!t || !n || !w.startsWith(n + t)) return "";
  return clean(w.slice(n.length + t.length));
}

// ------------------------------------------------------------
//  ② LES SEPT FAÇONS DONT UN TEXTE DÉSIGNE UN NOM, ET LEUR ORDRE.
//
//  L'ordre n'est pas un classement de goût : c'est celui de la CERTITUDE.
//  Ce qui est écrit en entier passe devant ce qui est commencé, qui passe
//  devant ce qui est reconnaissable, qui passe devant ce qui est contenu.
//  le propriétaire : « préfixe exact > préfixe de mot > contenu ».
// ------------------------------------------------------------
export const ART = {
  EXAKT: "exakt",             // le nom entier, écrit entier
  PRAEFIX: "praefix",         // le début du nom entier : « thomas mü »
  UMGESTELLT: "umgestellt",   // les mots, dans un autre ordre : « müller thomas »
  WORT: "wort",               // le début d'un mot du nom : « mül »
  INITIALEN: "initialen",     // les initiales : « tm »
  ENTHALTEN: "enthalten",     // quelque part dans le nom : « ülle »
  ZUSATZ: "zusatz",           // dans le discriminant d'un homonyme : « hamburg »
};
export const ART_RANG = {
  exakt: 0, praefix: 1, umgestellt: 2, wort: 3, initialen: 4, enthalten: 5, zusatz: 6,
};

/** Chaque mot du texte est-il le début d'un mot DISTINCT du nom ?
 *  Affectation par retour arrière : les noms font trois ou quatre mots, la
 *  combinatoire est sans objet, et un appariement glouton se trompe
 *  (« m m » sur « Max Müller » : le premier `m` prendrait `max` et le
 *  second n'aurait plus que `muller`, ce qui est juste — mais l'inverse
 *  existe aussi, et seul le retour arrière est vrai dans les deux sens). */
function jedesWortTrifft(namensWorte, textWorte) {
  const belegt = new Array(namensWorte.length).fill(false);
  const setzen = (i) => {
    if (i >= textWorte.length) return true;
    for (let j = 0; j < namensWorte.length; j++) {
      if (belegt[j] || !namensWorte[j].startsWith(textWorte[i])) continue;
      belegt[j] = true;
      if (setzen(i + 1)) return true;
      belegt[j] = false;
    }
    return false;
  };
  return textWorte.length > 0 && setzen(0);
}

/** Comment ce texte désigne cette entrée — ou `null` s'il ne la désigne pas. */
export function treffer(eintrag, text) {
  const e = eintrag || {};
  const t = falten(text);
  if (!t) return null;
  const nRoh = clean(e.name) || clean(e.wert);
  const n = falten(nRoh);
  if (!n) return null;
  const nw = n.split(" ").filter(Boolean);
  const tw = t.split(" ").filter(Boolean);

  if (n === t) return { art: ART.EXAKT, rang: ART_RANG.exakt };
  if (n.startsWith(t)) return { art: ART.PRAEFIX, rang: ART_RANG.praefix };
  if (tw.length > 1 && jedesWortTrifft(nw, tw)) return { art: ART.UMGESTELLT, rang: ART_RANG.umgestellt };
  if (tw.length === 1 && nw.some((w) => w.startsWith(t))) return { art: ART.WORT, rang: ART_RANG.wort };
  // Les initiales : « tm » pour Thomas Müller. Deux lettres au moins — une
  // seule lettre est un préfixe de mot, et elle a déjà répondu au-dessus.
  const ini = nw.map((w) => w[0]).join("");
  const tk = t.replace(/ /g, "");
  if (tk.length >= 2 && nw.length >= 2 && ini.startsWith(tk)) {
    return { art: ART.INITIALEN, rang: ART_RANG.initialen };
  }
  if (n.includes(t)) return { art: ART.ENTHALTEN, rang: ART_RANG.enthalten };
  // Le discriminant d'un homonyme : « Thomas Müller · Hamburg » répond à
  // « hamburg ». C'est le SEUL moyen de départager deux fiches à l'écran,
  // donc il doit être atteignable au clavier.
  const zusatz = falten(e.zusatz) || falten(clean(e.wert).slice(nRoh.length));
  if (zusatz && zusatz.includes(t)) return { art: ART.ZUSATZ, rang: ART_RANG.zusatz };
  return null;
}

// ------------------------------------------------------------
//  W7 · LA FONCTION DE LA LIGNE PASSE DEVANT — MAIS NE RETIRE PERSONNE.
//
//  Wortlaut 372 : « les nom des mitarbeiter qui sont proposer doivent etre
//  ceux qui match avec la fonction voulu..par exemple dans la planification ».
//  Wortlaut 259, la réponse de le propriétaire à « les autres visibles mais
//  marqués ? » : « oui mais les noms ne sont pas encore classé.. ».
//
//  LES DEUX PHRASES ENSEMBLE DONNENT UNE SEULE RÈGLE : les qualifiés
//  D'ABORD, les autres MARQUÉS — jamais retirés. Et c'est la seconde
//  phrase qui l'exige : tant que la maison n'a pas fini de classer, un
//  filtre qui retire viderait la liste de ceux dont on ne sait rien
//  encore, et l'Einsatzleitung ne pourrait plus planifier du tout.
//
//  `passt` N'EST PAS UN BOOLÉEN À TROIS ÉTATS PAR HASARD. `undefined` =
//  « personne n'a posé la question » (aucune fonction demandée, ou un
//  appelant qui n'a pas marqué) ; `true` = la fiche porte la fonction ;
//  `false` = elle ne la porte pas, et le `hinweis` dit laquelle des deux
//  raisons. Confondre `undefined` et `false` ferait descendre TOUTE la
//  maison au bas de la liste le jour où un appelant oublie de marquer.
// ------------------------------------------------------------
const nichtPassend = (e) => (e && e.passt === false ? 1 : 0);

/** Tri stable et sans locale : ce qui CONVIENT d'abord, puis le rang, puis
 *  le nom plié, puis la valeur. Une comparaison par `localeCompare`
 *  dépendrait de la langue active et rendrait deux ordres pour la même
 *  liste. */
function vergleichen(a, b) {
  const pa = nichtPassend(a), pb = nichtPassend(b);
  if (pa !== pb) return pa - pb;
  if (a.rang !== b.rang) return a.rang - b.rang;
  const an = falten(a.name || a.wert), bn = falten(b.name || b.wert);
  if (an !== bn) return an < bn ? -1 : 1;
  const aw = falten(a.wert), bw = falten(b.wert);
  if (aw !== bw) return aw < bw ? -1 : 1;
  return 0;
}

/** Les propositions, classées. `max` coupe la liste ; une valeur non finie
 *  ou nulle ne coupe pas (c'est ce dont `aufloesenAus` a besoin pour savoir
 *  s'il y a UNE réponse, et non « une dans les huit premières »). */
export function vorschlaegeAus(eintraege, text, { max = 8 } = {}) {
  const liste = Array.isArray(eintraege) ? eintraege : [];
  if (!clean(text)) return [];
  const treffe = [];
  for (const e of liste) {
    if (!e || (!clean(e.wert) && !clean(e.name))) continue;
    const t = treffer(e, text);
    if (t) treffe.push({ ...e, art: t.art, rang: t.rang });
  }
  treffe.sort(vergleichen);
  const grenze = Number.isFinite(max) && max > 0 ? max : treffe.length;
  return treffe.slice(0, grenze);
}

const gewaehlt = (e) => ({
  wert: clean(e.wert) || clean(e.name),
  name: clean(e.name) || clean(e.wert),
  maId: clean(e.maId),
});

// ------------------------------------------------------------
//  ③ LA RÉSOLUTION — CE QUE CE TEXTE DÉSIGNE, ET AVEC QUELLE CERTITUDE.
//
//  Quatre réponses, et pas une de plus. La quatrième — `leer` — n'est pas
//  un cas limite oublié : VIDER une cellule est un geste réel du plan (un
//  homme retiré d'une Schicht), il passe par `setP(…, "")`, il écrit sa
//  ligne au Verlauf et il prévient celui qui part. Le confondre avec
//  « personne ne répond » effacerait ce geste ou le transformerait en
//  refus. `null` n'est pas `[]`, et « rien d'écrit » n'est pas « inconnu ».
// ------------------------------------------------------------
export function aufloesenAus(eintraege, text) {
  const roh = clean(text);
  if (!roh) return { leer: true };
  const liste = Array.isArray(eintraege) ? eintraege : [];
  const t = falten(roh);

  // (a) LA VALEUR EXACTE d'une entrée — c'est ce que la liste POSE, y
  //     compris la forme décorée d'un homonyme (« Thomas Müller · Hamburg »).
  const exakt = liste.filter((e) => e && falten(e.wert) === t);
  if (exakt.length === 1) return { eindeutig: gewaehlt(exakt[0]) };

  // (b) LE NOM NU. Deux fiches du même nom ne se départagent PAS ici : la
  //     certitude manque, et l'inventer serait le défaut n°152 remis en
  //     place (le premier homonyme, en silence).
  const nam = liste.filter((e) => e && falten(e.name || e.wert) === t);
  if (nam.length === 1) return { eindeutig: gewaehlt(nam[0]) };
  if (nam.length > 1) return { mehrdeutig: nam.map(gewaehlt) };
  if (exakt.length > 1) return { mehrdeutig: exakt.map(gewaehlt) };

  // (c) LE CONFORT, et c'est exactement ce que le propriétaire demande : si ce qui
  //     est écrit ne désigne qu'UNE personne, il la désigne. « mül » avec un
  //     seul Müller à la maison, c'est Müller. Avec deux, c'est une question.
  const v = vorschlaegeAus(liste, roh, { max: Infinity });
  if (v.length === 1) return { eindeutig: gewaehlt(v[0]) };
  if (v.length > 1) return { mehrdeutig: v.map(gewaehlt) };
  return { niemand: true, text: roh };
}

// ------------------------------------------------------------
//  21.10.2026 · WORTLAUT 552 — LE NOM POSÉ HORS DE SA FONCTION SE VOIT.
//
//  le propriétaire, mot pour mot : « lorsqu on veut planifier et qu on choisi un nom
//  qui n est pas zugeordnet a la fonction la couleur du nom doit etre
//  Violet..pour montrer qu il sagit d un nom qui est planifier dans une
//  fonction qui ne lui es pas zugeordnet ».
//
//  La liste le savait déjà (`passt: false`, posé par `fuerFunktionMarkieren`
//  sur la fonction de la ligne) ; la cellule, une fois le nom choisi,
//  l'oubliait. On relit donc l'entrée que la cellule PORTE, par la même
//  règle que `aufloesenAus` (a) : la valeur exacte, pliée, et une seule. Deux
//  entrées de même valeur ne se départagent pas ici : la marque se tait
//  plutôt que d'accuser la mauvaise personne.
// ------------------------------------------------------------
/** L'entrée que la cellule porte déjà, ou `null`. */
export function eintragDerZelle(eintraege, wert) {
  const t = falten(wert);
  if (!t || !Array.isArray(eintraege)) return null;
  return gefalteteWerte(eintraege).get(t) || null;
}

// 11.11.2026 · Revue M1 — LA LISTE SE PLIE UNE FOIS, PAS UNE FOIS PAR CELLULE.
// Toutes les cellules d'une fonction reçoivent le MÊME tableau (App.jsx
// `maEintraegeFuer`) ; chacune le repliait en entier pour y chercher son nom :
// 1 680 cellules × 300 noms = 504 000 pliages au montage du grand plan
// (~700 ms mesurées), autant à chaque changement d'identité de la liste. La
// table « valeur pliée → entrée » se range contre le tableau lui-même
// (WeakMap : elle part avec lui) ; une valeur portée par DEUX entrées y vaut
// `null` — la règle d'au-dessus, « la marque se tait ». Un tableau allongé ou
// raccourci après coup se replie (la longueur est relue à chaque appel).
const GEFALTET = new WeakMap();
function gefalteteWerte(eintraege) {
  const da = GEFALTET.get(eintraege);
  if (da && da.laenge === eintraege.length) return da.tabelle;
  const tabelle = new Map();
  for (const e of eintraege) {
    if (!e) continue;
    const k = falten(e.wert);
    if (!k) continue;
    tabelle.set(k, tabelle.has(k) ? null : e);
  }
  GEFALTET.set(eintraege, { laenge: eintraege.length, tabelle });
  return tabelle;
}

/** Le nom posé dans la cellule est-il planifié dans une fonction qui ne lui
 *  est pas zugeordnet ? Les deux silences comptent (« d'autres fonctions » et
 *  « pas encore classé ») : dans les deux cas, la fonction ne lui est pas
 *  zugeordnet. Sans fonction demandée, `passt` n'existe pas et rien ne marque. */
export function fremdEingeplant(eintraege, wert) {
  const e = eintragDerZelle(eintraege, wert);
  return !!e && e.passt === false;
}

// ============================================================
//  ④ LE GESTE — UNE MACHINE PURE, POUR QUE CHAQUE TOUCHE SE MESURE.
//
//  « Un geste se mesure par son effet dans le magasin » : le composant ne
//  décide rien, il rend. Toute la conduite du champ (frappe, flèches,
//  Entrée, Échap, Tab, choix, perte de focus) tient dans `wahlSchritt`,
//  qui rend un ÉTAT et un EFFET. Le banc joue les touches sans navigateur
//  et lit l'effet — ce dépôt n'a ni jsdom ni testing-library, et un banc
//  qui simulerait un navigateur en mentirait le rendu (« un banc n'est pas
//  un navigateur »).
// ============================================================

/** L'état d'un champ de choix. `text` est ce que l'œil lit PENDANT la
 *  frappe ; il n'atteint la cellule que résolu. */
export const WAHL_LEER = Object.freeze({
  text: "", offen: false, markiert: -1, refus: "", refusGrund: "",
});

/** Les effets que le champ demande à son appelant. Aucun n'est appliqué
 *  ici : c'est l'appelant qui possède le magasin. */
export const WIRKUNG = {
  KEINE: "keine",
  SETZEN: "setzen",        // pose { wert, maId } dans la cellule
  LEEREN: "leeren",        // la cellule doit être vidée
  VERWEIGERT: "verweigert",// la porte a refusé, avec son motif
  UNBEKANNT: "unbekannt",  // aucune personne ne répond à ce texte
};

const KEINE = Object.freeze({ art: WIRKUNG.KEINE });

/** Les propositions visibles pour un état donné. Le composant et la
 *  machine lisent la MÊME liste — deux calculs donneraient deux index, et
 *  la flèche du bas choisirait quelqu'un d'autre que ce que l'œil voit. */
export function sichtbareVorschlaege(zustand, ctx) {
  const z = zustand || WAHL_LEER;
  const c = ctx || {};
  if (!z.offen) return [];
  // `allesZeigen` sert les listes COURTES (Kunde, Einheit) : ouvrir un champ
  // vide et voir les dix entrées existantes évite d'en réécrire une
  // treizième fois une qui est déjà là. Sur les Mitarbeiter, l'appelant ne
  // l'arme pas : trois cents noms d'un coup ne se lisent pas.
  if (!clean(z.text)) {
    if (!c.allesZeigen) return [];
    const liste = (Array.isArray(c.eintraege) ? c.eintraege : [])
      .filter((e) => e && (clean(e.wert) || clean(e.name)))
      .map((e) => ({ ...e, art: ART.EXAKT, rang: ART_RANG.exakt }));
    const grenze = Number.isFinite(c.max) && c.max > 0 ? c.max : liste.length;
    return liste.slice(0, grenze);
  }
  return vorschlaegeAus(c.eintraege, z.text, { max: c.max });
}

/** La porte, appelée au moment de la POSE et jamais avant. Sans `pruefe`,
 *  la pose passe : c'est l'appelant qui possède le droit, pas le champ. */
function posen(gew, ctx) {
  const c = ctx || {};
  if (typeof c.pruefe === "function") {
    const u = c.pruefe(gew.wert, gew.maId) || {};
    if (u.erlaubt === false) {
      return {
        zustand: { text: gew.wert, offen: false, markiert: -1,
          refus: WIRKUNG.VERWEIGERT, refusGrund: clean(u.grund) },
        wirkung: { art: WIRKUNG.VERWEIGERT, grund: clean(u.grund), wert: gew.wert, maId: gew.maId },
      };
    }
  }
  return {
    zustand: { text: gew.wert, offen: false, markiert: -1, refus: "", refusGrund: "" },
    wirkung: { art: WIRKUNG.SETZEN, wert: gew.wert, name: gew.name, maId: gew.maId },
  };
}

// AUD-D04-G2-001 (04.11.2026) — LE REFUS SE REJUGE QUAND LA LIGNE CHANGE.
// Mesuré à l'écran (Wochenplan, EL) : « ⛔ … nicht planbar als SI », puis la
// Funktion passe à 250 BAE — le motif restait celui de SI et la cellule restait
// vide (« Name fehlt ») sous un nom affiché. Le refus était MÉMORISÉ. Quand le
// contexte de la ligne change (fonction, paire), le nom refusé repasse par la
// MÊME porte (`posen`, donc `ctx.pruefe`) : accepté → il se pose (SETZEN),
// refusé → le motif est celui de la nouvelle fonction. Sans refus en cours :
// rien (KEINE). Banc : __tests__/aud-d04-g2-001-refus-neu-bewerten.test.js
export function refusNeuBewerten(z, abgelehnt, ctx) {
  if (!z || z.refus !== WIRKUNG.VERWEIGERT || !abgelehnt || !clean(abgelehnt.wert) || clean(z.text) !== clean(abgelehnt.wert)) {
    return { zustand: z, wirkung: KEINE };
  }
  return posen({ wert: abgelehnt.wert, name: abgelehnt.name || abgelehnt.wert, maId: abgelehnt.maId || "" }, ctx);
}

/** Ce que la perte de focus, Entrée et Tab font tous les trois : résoudre.
 *  Une seule implémentation — trois auraient trois comportements. */
function abschliessen(z, ctx) {
  const c = ctx || {};
  // 11.11.2026 · Revue M1 — CE QUE PERSONNE N'A TOUCHÉ N'ÉCRASE PAS UN COLLÈGUE
  // (Wortlaut 241 ② : « sans qu il y ai collision »). Le champ a le focus,
  // un autre Disponent enregistre un nom dans la même cellule : le temps réel
  // change `aktuell`, le texte du champ, lui, ne bouge pas (S01). En sortant
  // sans avoir rien tapé, ce texte ancien passait pour une saisie — il
  // réécrivait l'ancien nom, ou RETIRAIT l'homme du collègue quand la cellule
  // était vide. `gesehen` est ce que le champ a adopté ou émis en dernier
  // (la `letzteEmission` du composant) : un texte encore égal à ce repère
  // n'est pas une saisie. Rien ne s'écrit ; le composant adopte le magasin au
  // blur. Le même repère éteint la seconde pose d'Entrée puis blur avant le
  // retour de l'écho. Sans repère (appelant ancien), rien ne change.
  if (c.gesehen != null && clean(z.text) === clean(c.gesehen) && clean(c.gesehen) !== clean(c.aktuell)) {
    return { zustand: { text: z.text, offen: false, markiert: -1, refus: "", refusGrund: "" }, wirkung: KEINE };
  }
  const r = aufloesenAus(c.eintraege, z.text);
  if (r.leer) {
    // Vider un champ qui portait quelqu'un est un GESTE, pas un silence.
    // Vider un champ déjà vide n'en est pas un.
    const hatte = clean(c.aktuell);
    return {
      zustand: { text: "", offen: false, markiert: -1, refus: "", refusGrund: "" },
      wirkung: hatte ? { art: WIRKUNG.LEEREN } : KEINE,
    };
  }
  // 27.10.2026 · R3.3 — UNVERAENDERT IST KEINE EINGABE. Wer nur durch die
  // Zelle geht (blur, Tab, Enter ohne Markierung), hat nichts gewaehlt: ein
  // alter Name (« Ali », nicht mehr im Stamm) wurde sonst per Teiltreffer
  // still auf eine andere Person (« Alina Schmidt ») umgeschrieben.
  if (clean(z.text) === clean(c.aktuell)) {
    return { zustand: { text: z.text, offen: false, markiert: -1, refus: "", refusGrund: "" }, wirkung: KEINE };
  }
  if (r.eindeutig) return posen(r.eindeutig, c);
  if (r.mehrdeutig) {
    // AUCUNE ERREUR : la question reste posée, la liste reste ouverte, et
    // le premier candidat est marqué pour qu'Entrée suffise à trancher.
    return {
      zustand: { text: z.text, offen: true, markiert: 0, refus: "", refusGrund: "" },
      wirkung: KEINE,
    };
  }
  // LA SAISIE LIBRE N'EST PAS UNE ERREUR — QUAND ELLE EST LÉGITIME.
  // Un Mitarbeiter inconnu est un refus (n°343 : « un nom qui ne désigne
  // aucun salarié enregistré NE PASSE PLUS la porte du planning »). Un
  // Kunde inconnu, lui, est un client neuf, et `kundeMerken` (App.jsx
  // l.4566) l'ajoute d'ailleurs aux Stammdaten ; un Material inconnu est un
  // article libre, que `matCatalog` accepte depuis toujours. Le champ ne
  // décide pas lequel des deux : l'appelant le dit, et la porte tranche.
  if (c.freieEingabe) return posen({ wert: z.text, name: z.text, maId: "" }, c);

  // Personne : le refus se NOMME, et le texte reste à l'écran pour être
  // corrigé. C'est `nameEntgangen` sans le toast — un motif attaché au
  // champ se lit quand on y revient ; un toast est parti.
  return {
    zustand: { text: z.text, offen: false, markiert: -1, refus: WIRKUNG.UNBEKANNT, refusGrund: "" },
    wirkung: { art: WIRKUNG.UNBEKANNT, text: z.text },
  };
}

/**
 * Un geste, un état, un effet.
 *
 * `geste` : { art: "tippen", text } | { art: "taste", taste }
 *         | { art: "waehlen", index } | { art: "blur" } | { art: "oeffnen" }
 * `ctx`   : { eintraege, max, pruefe(wert, maId) -> {erlaubt, grund}, aktuell }
 */
export function wahlSchritt(zustand, geste, ctx) {
  const z = { ...WAHL_LEER, ...(zustand || {}) };
  const g = geste || {};
  const c = ctx || {};
  const kein = (neu) => ({ zustand: { ...z, ...neu }, wirkung: KEINE });

  if (g.art === "tippen") {
    const text = g.text == null ? "" : String(g.text);
    // LA FRAPPE N'ÉCRIT PAS. C'est le remède de ② : plus aucun retour sec
    // dans `setP`, parce que plus rien de non résolu ne lui est proposé.
    return kein({ text, offen: clean(text) !== "" || !!c.allesZeigen, markiert: -1, refus: "", refusGrund: "" });
  }

  // PRENDRE LE FOCUS N'OUVRE PAS LA LISTE SUR UNE CELLULE DÉJÀ REMPLIE.
  // Mesure de conception : une cellule occupée rouvrirait à chaque Tab une
  // liste d'UNE ligne, celle du nom déjà posé — du bruit à chaque passage,
  // et la ligne d'en dessous cachée. La liste s'ouvre à la frappe et à la
  // flèche. Les listes COURTES (Kunde, Einheit) s'ouvrent au focus, parce
  // que là le catalogue entier tient à l'écran et rend service.
  if (g.art === "oeffnen") return kein({ offen: !!c.allesZeigen, markiert: -1 });

  if (g.art === "waehlen") {
    const liste = sichtbareVorschlaege(z, c);
    const e = liste[g.index];
    if (!e) return kein({});
    return posen(gewaehlt(e), c);
  }

  if (g.art === "taste") {
    const taste = clean(g.taste);
    const liste = sichtbareVorschlaege({ ...z, offen: true }, c);
    if (taste === "ArrowDown" || taste === "ArrowUp") {
      if (!liste.length) return kein({ offen: clean(z.text) !== "" });
      if (!z.offen) return kein({ offen: true, markiert: taste === "ArrowDown" ? 0 : liste.length - 1, refus: "", refusGrund: "" });
      const n = liste.length;
      const pas = taste === "ArrowDown" ? 1 : -1;
      const markiert = z.markiert < 0
        ? (pas === 1 ? 0 : n - 1)
        : ((z.markiert + pas) % n + n) % n;
      return kein({ markiert, refus: "", refusGrund: "" });
    }
    if (taste === "Escape") {
      // Échap ferme la liste et EFFACE le motif ; il ne remet pas l'ancienne
      // valeur : ce qui est écrit reste écrit, c'est la règle de ③.
      return kein({ offen: false, markiert: -1, refus: "", refusGrund: "" });
    }
    if (taste === "Enter" || taste === "Tab") {
      if (z.offen && z.markiert >= 0 && liste[z.markiert]) return posen(gewaehlt(liste[z.markiert]), c);
      return abschliessen(z, c);
    }
    return kein({});
  }

  if (g.art === "blur") return abschliessen(z, c);
  return kein({});
}

// ============================================================
//  ⑤ OÙ LA LISTE SE POSE — LE PIÈGE DÉJÀ PAYÉ DEUX FOIS (n°301, n°438).
//
//  La liste doit sortir de la cellule. Or `.k2-teamwrap` porte
//  `overflow-x:auto` (styles.js l.558) : dès qu'un axe n'est pas `visible`,
//  l'autre CLIPPE aussi, et une liste `position:absolute` y serait coupée.
//  `position:fixed` échappe au découpage — mais un ancêtre qui porte un
//  `transform`, un `filter` ou un `backdrop-filter` RECADRE un `fixed` sur
//  lui : c'est le défaut n°301 et le n°438, et la feuille en porte
//  plusieurs (`.mainbar`, `.modal-bg`, `.demo-bar`).
//
//  On ne devine donc pas : le composant LIT les styles calculés de ses
//  ancêtres et demande ici, sur des valeurs et non sur des éléments. Le
//  défaut sûr est `absolut` — celui qui coupe, jamais celui qui déplace la
//  liste à l'autre bout de l'écran.
// ============================================================

const nichtLeer = (v) => {
  const x = clean(v).toLowerCase();
  return !!x && x !== "none" && x !== "normal" && x !== "auto" && x !== "0s";
};

/** Cet ancêtre recadre-t-il un `position:fixed` ? */
export function rahmenBricht(stil) {
  const s = stil || {};
  return nichtLeer(s.transform) || nichtLeer(s.filter) || nichtLeer(s.perspective)
    || nichtLeer(s.backdropFilter) || nichtLeer(s.webkitBackdropFilter)
    || /\b(paint|layout|strict|content)\b/.test(clean(s.contain).toLowerCase())
    || /\b(transform|filter|perspective)\b/.test(clean(s.willChange).toLowerCase());
}

/** Cet ancêtre coupe-t-il un `position:absolute` ? */
export function klemmt(stil) {
  const s = stil || {};
  const v = (x) => clean(x).toLowerCase() || "visible";
  return [s.overflow, s.overflowX, s.overflowY].some((x) => v(x) !== "visible");
}

/** La stratégie de pose, à partir des styles calculés des ancêtres, du plus
 *  proche au plus lointain. `"fest"` seulement quand elle est NÉCESSAIRE
 *  (quelque chose coupe) et SÛRE (rien ne recadre). */
export function lageArt(ahnenStile) {
  const l = Array.isArray(ahnenStile) ? ahnenStile : [];
  if (l.some(rahmenBricht)) return "absolut";
  return l.some(klemmt) ? "fest" : "absolut";
}

export const SCHMAL = 430;   // le seuil du téléphone, celui de la clause 228
const MIN_BREITE = 220;      // en dessous, un nom et son discriminant ne tiennent pas
const MIN_PLATZ = 160;       // moins que cela sous le champ, la liste bascule

/** Où poser la liste, en pixels de fenêtre. Pure : elle reçoit le rectangle
 *  du champ et la fenêtre, elle ne les lit pas.
 *  `feld` : { oben, links, unten, breite } · `fenster` : { breite, hoehe } */
export function listenLage({ feld, fenster, hoehe = 280, rand = 8 } = {}) {
  const f = feld || {}, w = fenster || {};
  const fb = Math.max(0, Number(w.breite) || 0);
  const fh = Math.max(0, Number(w.hoehe) || 0);
  const oben = Number(f.oben) || 0;
  const unten = Number(f.unten) || oben;
  const platzUnten = Math.max(0, fh - unten - rand);
  const platzOben = Math.max(0, oben - rand);
  const nachOben = platzUnten < Math.min(hoehe, MIN_PLATZ) && platzOben > platzUnten;
  const maxHoehe = Math.max(0, Math.min(hoehe, nachOben ? platzOben : platzUnten));

  // Sous 430 px la liste prend la largeur : un nom et son discriminant ne
  // tiennent pas dans une cellule de tableau sur un téléphone.
  if (fb > 0 && fb < SCHMAL) {
    return { richtung: nachOben ? "oben" : "unten", links: rand, breite: Math.max(0, fb - 2 * rand),
      oben: nachOben ? Math.max(rand, oben - maxHoehe) : unten, maxHoehe, schmal: true, abUnten: nachOben ? Math.max(0, fh - oben) : null };   // P036-F3
  }
  const breiteRoh = Math.max(Number(f.breite) || 0, MIN_BREITE);
  const breite = fb > 0 ? Math.min(breiteRoh, Math.max(0, fb - 2 * rand)) : breiteRoh;
  const linksRoh = Number(f.links) || 0;
  const links = fb > 0 ? Math.max(rand, Math.min(linksRoh, fb - breite - rand)) : linksRoh;
  return { richtung: nachOben ? "oben" : "unten", links, breite,
    oben: nachOben ? Math.max(rand, oben - maxHoehe) : unten, maxHoehe, schmal: false, abUnten: nachOben ? Math.max(0, fh - oben) : null };   // P036-F3
}
