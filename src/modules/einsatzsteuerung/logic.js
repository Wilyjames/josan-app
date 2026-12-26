// ============================================================
//  Dynamische Einsatzsteuerung 360° — logique pure.
//  Rien ici ne lit le réseau, ne lit le KV, ni ne connaît React.
//
//  E0 · U0.1 — L'IDENTIFIANT SUR LA SCHICHT.
//
//  Constat ③ du concept : une Schicht désigne les gens par leur NOM.
//  `perDay[d].gemeldet` est une chaîne, et tout croisement 360° (Unterkunft
//  par `maId`, Fahrzeug par `mitarbeiterId`, Notation par `maId`) passe par
//  `maByName` — un `find` qui rend TOUJOURS le premier homonyme. Deux
//  Thomas Müller, et le coût, le lit et la note d'un homme partent chez
//  l'autre, sans un mot.
//
//  La règle, telle que le prérequis 1 l'écrit : « Écrire les deux, lire
//  l'identifiant d'abord, retomber sur le nom pour l'ancien. » Donc :
//   · à l'ÉCRITURE, l'identifiant est posé à côté du nom — mais seulement
//     quand le nom désigne une personne et une seule. Poser le premier
//     homonyme cimenterait le défaut au lieu de le corriger ;
//   · à la LECTURE, l'identifiant prime ; à défaut le nom sert encore,
//     parce qu'aucune semaine enregistrée n'est migrée ;
//   · quand la lecture ne peut pas trancher, elle LE DIT. Un rapprochement
//     incertain qui se présente comme certain est pire que pas de
//     rapprochement du tout.
// ============================================================
import { tagGeplant, tagNurMitPersonen } from "../../lib/tagMarken.js";
// n°482 : `rund2` est l'arrondi de la maison, écrit une seule fois.
import { clean, rund2 } from "../../lib/format.js"; import { abwesenheitInKraft } from "../abwesenheit/regeln.js";
// U0.2 : la regle des documents vit dans verwaltung et y RESTE. La porte
// l'appelle — la dupliquer ici recreerait le probleme qu'elle ferme.
import { maPlanbar, funktionenVon, PRUEF_LABEL } from "../verwaltung/logic.js";
// 11.09.2026 — le motif d'un document dit POUR QUELLE FONCTION il ferme : le
// sigle vient du catalogue officiel, jamais d'une chaîne recopiée.
import { funktionsKuerzel, funktionenTeilen, mitStandardFunktion } from "../../lib/funktionen.js";
// U1.1 : le Befund APPELLE ce qui existe. `maUnterkunftAm` reste chez elle.
// 16.10.2026 · BUGS-947 S129-2 — `maBedarfStufe` est LE juge du besoin de lit
// de la maison (distance domicile/chantier, seuil réglable). Le Befund
// l'APPELLE : il ne s'en écrit pas un second, et il ne l'attend plus d'un
// appelant qui ne le posait jamais.
import { maUnterkunftAm, maBedarfStufe } from "../unterkunft/logic.js";
// U2.3 : la note evenementielle vient du module Notation et y RESTE.
import { zuverlaessigkeitWert } from "../notation/logic.js";
// U2.1 : les POIDS restent ou ils sont — cette unite ouvre le scalaire,
// elle ne deplace pas un seul chiffre.
import { GEWICHT, SCHEIN_GEWICHT, qualifikationFuer, naeheStufe, zuverlaessigkeitFuer } from "../../lib/planungsAssistent.js";
import { maByName, rateFor } from "../../lib/lohn.js";
import { NAEHE_BONUS } from "../../lib/geoNaehe.js";
import { slug, namensSchluessel, gleicherName, arbzgHinweise } from "../../lib/format.js";
// S34 (05.09.2026) — la porte de confirmation, pour savoir ce qu'un départ
// laisse SANS PROMESSE. `weekEinsaetze` est le seul endroit qui pose
// `unbestaetigt` ; on le LIT, on ne le recalcule pas (loi du n°97).
import { weekEinsaetze } from "../../lib/woche.js";
import { werDaAn, wortAm } from "../../lib/verfuegbarkeit/wirksam1226.js"; import { schalterAn } from "../../lib/schalterKarte.js"; import { fuehrerscheineSicht } from "../../lib/befaehigungen.js"; import { isX } from "../../lib/format.js"; import { fahrzeugDesFahrersAm, tuevAbgelaufenAm } from "./fahrzeugTuevHinweis.js";   // audit L6 v2 (30.11) : le permis du Fahrer, couche B   // vague 3 F2 (30.11) : le TÜV du véhicule du Fahrer, couche B   // P026-1 : interrupteur AUS de la porte (T40 B : lecteur pur, posé par backendFlag)

// Deux champs portent un nom, donc deux portent un identifiant. La
// convention de `weekEinsaetze` est reprise telle quelle : `abgerechnet`
// prime sur `gemeldet` — c'est la personne EFFECTIVE de la ligne.
export const ID_FELD = { gemeldet: "maId", abgerechnet: "abMaId" };
export const NAMENSFELDER = ["abgerechnet", "gemeldet"];

const norm = (x) => clean(x).toLowerCase();

// Tous les Mitarbeiter qui portent ce nom. Pluriel volontaire : c'est la
// seule façon de savoir qu'on ne sait pas.
export function maSuchen(sd, name) {
  const n = norm(name);
  if (!n) return [];
  return ((sd && sd.mitarbeiter) || []).filter((m) => m && norm(m.name) === n);
}

/** n°423 (K-0263, mesuré en production) : un nom tapé CARACTÈRE PAR CARACTÈRE
 *  était refusé à chaque touche (« P kann nicht eingeplant werden ») et le
 *  champ contrôlé revenait vide — seule la sélection dans la liste passait.
 *  Un texte qui est le DÉBUT d'un nom connu n'est pas un inconnu : c'est
 *  quelqu'un qu'on est en train d'écrire. Vrai si `text` est un préfixe
 *  strict (insensible à la casse) d'au moins un nom des Stammdaten. */
export function istNamensPraefix(sd, text) {
  const n = norm(text);
  if (!n) return false;
  const liste = (sd && sd.mitarbeiter) || [];
  // 03.09.2026 · banc PLAN — DEUX FICHES SUFFISAIENT A RETOURNER LE REMEDE.
  // « Anna Müller » et « Anna Müller-Schmidt » : le nom COMPLET de la
  // premiere est le prefixe STRICT du nom de la seconde. Le test ne regardait
  // que `name !== n && name.startsWith(n)` — donc une salariee bel et bien
  // enregistree etait declaree « frappe en cours », et `setP` repartait en
  // RETOUR SEC (App.jsx:3324, sans toast, sans trace) : la cellule ne
  // recevait JAMAIS son nom. n°423 fermait un refus injuste ; il ouvrait une
  // ecriture impossible.
  // La regle exacte, celle que n°423 voulait dire : un texte qui DESIGNE
  // deja quelqu'un n'est pas quelqu'un qu'on est en train d'ecrire — c'est
  // quelqu'un, et la porte le juge. Le prefixe ne vaut que pour ce qui ne
  // designe encore personne.
  if (liste.some((m) => m && norm(m.name) === n)) return false;
  return liste.some((m) => {
    const name = m && norm(m.name);
    return !!name && name !== n && name.startsWith(n);
  });
}

export function maNachId(sd, id) {
  const i = clean(id);
  if (!i) return null;
  return ((sd && sd.mitarbeiter) || []).find((m) => m && m.id === i) || null;
}

// L'identifiant qu'on a le droit d'écrire pour ce nom : celui d'une
// personne unique, ou rien. Jamais « le premier des deux ».
export function idFuerName(sd, name) {
  const t = maSuchen(sd, name);
  return t.length === 1 ? t[0].id : "";
}

// ------------------------------------------------------------
//  DÉSIGNER LEQUEL — mesuré à l'écran le 14.08, défaut n°152.
//
//  Poser l'identifiant seulement quand le nom est univoque revient à
//  l'écrire exactement quand il ne sert à rien, et jamais quand il sert.
//  Le trou n'était pas dans la règle d'écriture : il était dans l'ÉCRAN.
//  La liste `k2-manames` proposait « Mitarbeiter 115 » deux fois, à
//  l'octet près — le planificateur n'avait aucun moyen de dire lequel.
//
//  Donc la liste distingue. Un nom porté par une seule personne reste
//  EXACTEMENT ce qu'il était (rien ne change pour 99 % des lignes) ; un
//  nom partagé reçoit un discriminant, et le choix écrit l'identifiant.
//  La cellule, elle, garde le nom nu : aucun lecteur par nom ne bouge.
// ------------------------------------------------------------
export const TRENNER = " · ";

// De quoi distinguer deux personnes du même nom, aux yeux d'un humain qui
// planifie : d'abord d'où elles partent, sinon leur numéro, sinon leur
// identifiant. Jamais rien qui ne soit déjà affiché ailleurs dans l'app.
//  REVUE SECURITE E0 : le TELEPHONE a ete retire de cette echelle.
//  `data.stammdaten` — numeros compris — est deja charge cote client pour
//  tout profil qui ouvre le plan, donc l'afficher n'ouvrait aucun acces
//  nouveau : ce n'etait pas une faille. Mais cela faisait passer un numero
//  personnel de « en memoire » a « ecrit a l'ecran », dans une liste que
//  lisent aussi des profils en lecture seule (statistiker, material, lohn).
//  Un numero de telephone n'a pas a servir d'etiquette de desambiguisation
//  quand la commune suffit et qu'un rang neutre finit le travail.
export function unterscheider(ma) {
  const start = clean(ma && ma.start);
  if (start) return clean(start.split(",").pop()) || start;
  return "";
}

// Les entrées de la liste de noms. `wert` est ce que le champ reçoit ;
// `name` est ce qui finit dans la cellule.
//
//  REVUE E0 : le discriminant DOIT être unique, sinon la correction du n°152
//  est pire que le défaut. Deux Thomas Müller tous deux à Hambourg rendaient
//  « Thomas Müller · Hamburg » deux fois — et cette fois `eintragFuerWert`
//  prenait le premier EN SILENCE et écrivait son identifiant. La cellule
//  devenait alors certaine ET fausse, ce qui est exactement le contraire du
//  but. On descend donc d'un cran tant que la collision dure : commune →
//  téléphone → identifiant (unique par construction).
export function namensListe(sd) {
  const alle = ((sd && sd.mitarbeiter) || []).filter((m) => m && clean(m.name));
  const zaehler = new Map();
  for (const m of alle) zaehler.set(norm(m.name), (zaehler.get(norm(m.name)) || 0) + 1);

  // 16.10.2026 · BUGS-947 S126-6 — « DEJA PRIS » NE SE LIMITE PAS A CE QU'ON
  // A DEJA PARCOURU. `belegt` se remplissait AU FIL de la boucle : un nom
  // unique qui ressemble à un discriminant — quelqu'un réellement inscrit
  // « Thomas Müller · Hamburg » dans les Stammdaten — n'y était pas encore
  // quand la boucle fabriquait le `wert` des deux homonymes, s'il venait
  // APRES eux dans la liste. Les deux entrées portaient alors la même valeur,
  // et `eintragFuerWert` prend la première : la cellule devenait certaine ET
  // fausse, c'est-à-dire le n°152 que cette fonction répare, retourné.
  // Tous les noms NON partagés sont donc posés d'avance : eux gardent leur nom
  // tel quel comme `wert`, l'ordre de la liste n'y change rien.
  const belegt = new Set();
  for (const m of alle) if ((zaehler.get(norm(m.name)) || 0) === 1) belegt.add(norm(m.name));
  return alle.map((m) => {
    const name = clean(m.name);
    const mehrfach = (zaehler.get(norm(name)) || 0) > 1;
    if (!mehrfach) { belegt.add(norm(name)); return { wert: name, name, maId: m.id, mehrfach: false }; }
    // Paliers, du plus lisible au plus neutre — et JAMAIS une donnee
    // personnelle : la commune, puis un simple rang.
    const ort = unterscheider(m);
    let wert = "";
    for (const u of [ort, ...[2, 3, 4, 5, 6, 7, 8, 9].map((i) => (ort ? `${ort} ${i}` : `${i}`))]) {
      if (!u) continue;
      const kandidat = name + TRENNER + u;
      if (!belegt.has(norm(kandidat))) { wert = kandidat; break; }
    }
    // Filet : on ne laisse JAMAIS deux entrees identiques survivre a cette
    // fonction — c'est elle qui garantit qu'un choix designe quelqu'un.
    if (!wert) wert = `${name}${TRENNER}${clean(m.id)}`;
    belegt.add(norm(wert));
    return { wert, name, maId: m.id, mehrfach: true };
  });
}

// L'entrée de liste qui correspond exactement à ce qui a été saisi.
export function eintragFuerWert(sd, wert) {
  const w = norm(wert);
  if (!w) return null;
  return namensListe(sd).find((e) => norm(e.wert) === w) || null;
}

// Ce que le chemin d'écriture doit poser dans la cellule quand un champ de
// nom change. Effacer le nom efface l'identifiant : une cellule vide ne
// garde jamais la trace de qui l'occupait.
export function namensPatch(sd, feld, wert) {
  const idf = ID_FELD[feld];
  if (!idf) return { [feld]: wert };
  const v = clean(wert);
  if (!v) return { [feld]: "", [idf]: "" };
  // Une entrée choisie dans la liste désigne quelqu'un SANS ambiguïté —
  // c'est le seul chemin par lequel un homonyme peut être nommé.
  const e = eintragFuerWert(sd, v);
  if (e) return { [feld]: e.name, [idf]: e.maId };
  return { [feld]: wert, [idf]: idFuerName(sd, v) };
}

// La personne EFFECTIVE d'une cellule, et le degré de confiance qui va
// avec. `quelle` vaut :
//   "id"        — l'identifiant enregistré a désigné quelqu'un. Certain.
//   "name"      — pas d'identifiant : ancienne semaine, lue par le nom.
//   "unbekannt" — un nom est là, mais il ne désigne personne de sûr.
//   ""          — la cellule est vide.
const stammLeer = (sd) => !((sd && sd.mitarbeiter) || []).length; export function personDerZelle(sd, zelle) {   // A4 24.12 : ohne Personalliste ist niemand « nicht mehr vorhanden »
  const z = zelle || {};
  const leer = { name: "", maId: "", ma: null, feld: "", quelle: "", eindeutig: true, grund: "" };

  const feld = NAMENSFELDER.find((f) => clean(z[f]));
  if (!feld) return leer;

  const name = clean(z[feld]);
  const maId = clean(z[ID_FELD[feld]]);

  if (maId) {
    const ma = maNachId(sd, maId);
    // Le repli sur le nom serait ici la faute exacte que ce module corrige :
    // l'identifiant ne désigne plus personne, donc le nom rendrait un
    // homonyme — avec l'assurance d'un enregistrement, en plus.
    if (!ma) {
      return { name, maId, ma: null, feld, quelle: "unbekannt", eindeutig: false,
        grund: stammLeer(sd) ? "Name nicht gelesen" : "Mitarbeiter nicht mehr vorhanden" };
    }
    return { name, maId, ma, feld, quelle: "id", eindeutig: true, grund: "" };
  }

  const treffer = maSuchen(sd, name);
  if (!treffer.length) {
    return { name, maId: "", ma: null, feld, quelle: "unbekannt", eindeutig: false,
      grund: stammLeer(sd) ? "Name nicht gelesen" : "Kein Mitarbeiter mit diesem Namen" };
  }
  if (treffer.length > 1) {
    // On rend quand même un candidat — éteindre la ligne ferait disparaître
    // un homme du plan — mais la ligne ne se présente plus comme sûre.
    // Le motif est une phrase FIXE et le nombre voyage à côté : une phrase
    // interpolée ne se traduit pas, et l'écran doit parler cinq langues.
    return { name, maId: treffer[0].id, ma: treffer[0], feld, quelle: "name", eindeutig: false,
      anzahl: treffer.length, grund: "Mehrere Mitarbeiter mit diesem Namen" };
  }
  return { name, maId: treffer[0].id, ma: treffer[0], feld, quelle: "name", eindeutig: true, grund: "" };
}

// Raccourci pour les appelants qui ne veulent que l'identifiant.
export const zellenMaId = (sd, zelle) => personDerZelle(sd, zelle).ma?.id || "";

// ============================================================
//  U0.2 — UNE SEULE PORTE POUR LA COUCHE A.
//
//  Prérequis 4 du concept : « une seule porte pour la couche A, appelée par
//  l'écran et par l'écriture ». Garde n°1 : *le cockpit montre vert,
//  l'écriture refuse* — panne déjà vécue (JOSAN-P1-022), où l'assistant
//  classait n°1 quelqu'un que `setP` refusait au clic suivant.
//
//  Ce qu'il y avait avant, mesuré : les deux côtés jugeaient la même
//  question avec deux codes. « En formation » existait en DEUX
//  implémentations — une Map côté écran (`schulungsSperren` + `inSchulung`),
//  un balayage de tableau côté écriture (`absenzGrund`). Deux codes pour une
//  règle, c'est une divergence qui attend son cas limite.
//
//  Cette porte n'invente aucune règle : elle APPELLE les briques qui
//  existent (`maPlanbar` pour les documents) et rassemble les trois autres
//  au même endroit. Elle est pure — ni React, ni réseau, ni KV — pour que
//  l'écran ET l'écriture puissent l'appeler sans se contredire.
//
//  Ce qui n'est PAS ici, et pourquoi : « déjà planifié ce jour ». La
//  Doppelschicht est un cas métier réel — la Wochenbilanz lui consacre une
//  table, le plan affiche « DOPPEL: 2× ». En faire un interdit ferait
//  refuser à l'écran ce que la maison facture. C'est un filtre de
//  PROPOSITION, il reste dans l'assistant et il porte son nom.
// ============================================================
export const SPERRE = {
  DOKUMENT: "dokument",
  ABWESEND: "abwesend",
  SCHULUNG: "schulung",
  NICHT_VERFUEGBAR: "nicht_verfuegbar",
  // n°343 · Wortlaut (171) : « un nom qui ne designe aucun salarie enregistre
  // NE PASSE PLUS la porte du planning ». Cinquieme verrou, et le seul qui ne
  // juge pas la personne : il juge le fait qu'il n'y en ait pas.
  UNBEKANNT: "unbekannt",
  // 03.09.2026 · banc PLAN « la porte et la date de la Schicht » : une date
  // illisible faisait dire OUI a la porte, EN SILENCE — `isoVon` rend "",
  // tous les verrous lisent alors la clef vide et ne trouvent rien. Sixieme
  // verrou, et lui non plus ne juge pas la personne : il juge le fait que la
  // question ne soit pas posable. C'est le n°343 a l'envers — la porte SAIT
  // qu'elle ne sait pas, et elle le DIT au lieu de laisser passer.
  KEIN_DATUM: "kein_datum",
};

// Le motif du cinquieme verrou. La chaine EXISTE DEJA — `personDerZelle` la
// rend depuis U0.1 et les cinq langues la traduisent (i18n.auto.js) : aucun
// libelle neuf n'entre par cette correction.
export const UNBEKANNT_TEXT = "Kein Mitarbeiter mit diesem Namen";

// 03.09.2026 — le motif du sixieme verrou. La chaine EXISTE DEJA et les cinq
// langues la portent (i18n.js pour fr/en, i18n.auto.js pour les cinq) :
// aucun libelle neuf n'entre par cette correction. Elle dit exactement ce
// que la porte demande — une date qu'elle puisse lire.
export const KEIN_DATUM_TEXT = "Bitte Datum wählen.";

const imZeitraum = (iso, von, bis) => !!iso && !!von && iso >= String(von).slice(0, 10)
  && iso <= String(bis || von).slice(0, 10);

const isoVon = (d) => {
  if (!d) return "";
  // REVUE E0 : une chaine « 2026-08-20 » passee a `new Date()` vaut minuit
  // UTC — dans un fuseau negatif, `getDate()` rend le 19. La porte
  // verifierait alors les conges du mauvais jour, en silence. Une date deja
  // ecrite en ISO est prise telle quelle ; le reste doit etre un Date, comme
  // `isoDay` l'exige depuis toujours.
  if (typeof d === "string") return /^\d{4}-\d{2}-\d{2}/.test(d) ? d.slice(0, 10) : "";
  const x = d instanceof Date ? d : new Date(d);
  if (Number.isNaN(x.getTime())) return "";
  const m = String(x.getMonth() + 1).padStart(2, "0");
  const j = String(x.getDate()).padStart(2, "0");
  return `${x.getFullYear()}-${m}-${j}`;
};

/** Le congé ou l'arrêt maladie APPROUVÉ qui couvre ce jour, ou null.
 *
 *  REVUE E0 : cette fonction ne comparait QUE les noms — et la porte se
 *  vantait pourtant de juger « la personne résolue ». Deux homonymes
 *  partageaient donc tous leurs congés : l'un se voyait refuser les
 *  vacances de l'autre, et l'autre pouvait être planifié pendant les
 *  siennes. Exactement le défaut que U0.1 était censé fermer, réintroduit
 *  par la porte elle-même.
 *
 *  Les Anträge portent `mitarbeiterId` (`antragStellen`, `antraegeVon`).
 *  On applique donc ici la MÊME doctrine que pour les cellules :
 *  l'identifiant d'abord, le nom seulement pour les enregistrements qui
 *  n'en portent pas — les anciens, et ceux saisis par téléphone. */
export function abwesenheitAm(quelle, ma, iso) {
  if (!ma || !iso) return null;
  // U1.2 : un contexte construit porte son index. C'est une OPTIMISATION,
  // jamais une deuxième règle — le banc F3 vérifie que l'index et le
  // balayage disent exactement la même chose, sinon les deux divergeraient
  // un jour et personne ne saurait laquelle fait foi.
  if (quelle && quelle.__index) {
    // 03.09.2026 — LE BANC F3, ecrit enfin, a trouve exactement ce que le
    // commentaire de `planungsKontext` redoutait : l'index repondait AUTREMENT
    // que le balayage. Ce qu'il y avait ici :
    //     abw.get(ma.id) || abwName.get(norm(ma.name)) || []
    // Le `||` court-circuite sur une LISTE NON VIDE, pas sur une reponse. Des
    // qu'une personne portait UN SEUL Antrag avec identifiant, la liste par
    // NOM n'etait PLUS JAMAIS consultee — quelle que soit la date demandee.
    // MESURE : Anna Müller, un Urlaub par identifiant (05.–06.01) et un Krank
    // par nom (02.–03.03, fiche ancienne / saisie par telephone). Le balayage
    // rendait `krank` le 02.03 ; l'index rendait `null`, et la porte laissait
    // planifier un homme en arret maladie.
    // Le balayage examine les DEUX (`aid ? aid === ma.id : norm(a.name)`) :
    // l'index les unit donc, et departage comme le balayage le ferait — par
    // l'ordre de la source, jamais par l'ordre des deux Map.
    const parId = (quelle.__index.abw.get(ma.id) || [])
      .find((a) => imZeitraum(iso, a.von, a.bis)) || null;
    const parName = (quelle.__index.abwName.get(norm(ma.name)) || [])
      .find((a) => imZeitraum(iso, a.von, a.bis)) || null;
    if (parId && parName) {
      // Les deux couvrent le meme jour : le `.find` du balayage aurait rendu
      // le PREMIER des deux dans `antraege`. Chemin rare, prix rare.
      const src = quelle.antraege || [];
      const iN = src.indexOf(parName), iI = src.indexOf(parId);
      return iN >= 0 && (iI < 0 || iN < iI) ? parName : parId;
    }
    return parId || parName;
  }
  const antraege = Array.isArray(quelle) ? quelle : (quelle && quelle.antraege);
  const n = norm(ma.name);
  // 27.10.2026 — « abwesend » : un Krank lu sans personal.gesundheit_lesen (W4 RLS-Lesen 040770) reste une absence.
  return ((antraege || []).find((a) => {
    if (!a || !(a.typ === "urlaub" || a.typ === "krank" || a.typ === "abwesend") || !abwesenheitInKraft(a)) return false;
    if (!imZeitraum(iso, a.von, a.bis)) return false;
    const aid = clean(a.mitarbeiterId || a.maId);   // M10-B1 (04.12) : les Anträge portent `maId` (saisie bureau, krankAusDurchfuehrung, antragMitMaId) — même lecture que deckung.js
    // un enregistrement qui SAIT de qui il parle ne se laisse pas
    // rapprocher par le nom : c'est le repli qui rendrait l'homonyme.
    return aid ? aid === ma.id : norm(a.name) === n;
  })) || null;
}

/** La formation qui couvre ce jour, ou null. UNE implémentation, celle qui
 *  gère les périodes (`von`..`bis`) — la variante Map ne voyait qu'un jour. */
export function schulungAm(quelle, ma, iso) {
  if (!ma || !iso) return null;
  // ------------------------------------------------------------
  //  03.09.2026 — LA GRUPPENSCHULUNG VERROUILLAIT D'UN CÔTÉ ET LAISSAIT
  //  PASSER DE L'AUTRE (mesure R07, `agenten-axe-r07-t-quer-…`, dernier it()).
  //
  //  Décision n°425 (Proprietaire, 02.09) : le formulaire offre « Mitarbeiter
  //  (leer = alle) / Gruppenschulung » — « alle » veut dire TOUT LE MONDE.
  //  La Verwaltung l'applique (`schulungsSperren` pose la clef `*|<jour>`,
  //  `inSchulung` la lit après la clef nominative). ICI, le filtre exigeait
  //  `s.mitarbeiterId === ma.id` : une Schulung sans Mitarbeiter nommé ne
  //  verrouillait PERSONNE à la porte du planning, si bien que la Verwaltung
  //  disait l'homme en formation pendant que `darfEingeplantWerden` le
  //  laissait entrer. Même famille que K-0274, prise à l'autre bord.
  //
  //  La porte lit désormais la règle EXACTEMENT comme la Verwaltung : la
  //  sienne d'abord (elle NOMME son thème), la Gruppenschulung ensuite —
  //  l'ordre de `inSchulung`, pour que le motif affiché soit le même des deux
  //  côtés de la frontière.
  // ------------------------------------------------------------
  const deckt = (s) => !!s && imZeitraum(iso, s.von || s.datum,
    s.bis || s.bisDatum || s.von || s.datum);
  const rohe = Array.isArray(quelle) ? quelle : (quelle && quelle.schulungen) || [];
  // « alle » = pas de Mitarbeiter nommé. Cherchée dans la liste BRUTE, que le
  //  contexte garde à côté de son index (`planungsKontext` n'indexe que les
  //  Schulungen nominatives — OFFEN : les grouper sous une clef `*` y ferait
  //  disparaître ce balayage, qui reste petit : une Gruppenschulung est rare).
  const gruppe = () => (rohe.find((s) => s && !clean(s.mitarbeiterId) && deckt(s))) || null;
  if (quelle && quelle.__index) {
    const l = quelle.__index.sch.get(ma.id) || [];
    return l.find(deckt) || gruppe();
  }
  return (rohe.find((s) => s && clean(s.mitarbeiterId) === ma.id && deckt(s))) || gruppe();
}

// 11.11.2026 · FAUTE P026-1 — UNE NACHT SE JUGE AUSSI AU JOUR OÙ ELLE FINIT.
// Une Schicht « Fr 22:00 → Sa 06:00 » passait avec un Pflicht-Nachweis échu le
// samedi : la porte ne jugeait les papiers qu'au jour du début. Elle lit
// `schicht.bis` et juge aussi ce jour-là. Cela change QUI EST PLANIFIABLE :
// interrupteur AUS (PROTOCOLE §5) `read_from["tuer_nachtschicht_ende"] = "an"`,
// que A bascule ; `kontext.nachtEnde` (booléen) le remplace pour les bancs.
// AUS : `bis` est ignoré, la porte juge comme avant.
export const NACHTSCHICHT_ENDE_SCHALTER = "tuer_nachtschicht_ende";
function nachtEndeAn(k) {
  if (typeof k.nachtEnde === "boolean") return k.nachtEnde;
  return schalterAn(NACHTSCHICHT_ENDE_SCHALTER);
}

/** LA PORTE. Rend `{erlaubt, gruende[]}` — et jamais un refus sans motif :
 *  « un refus exige son motif » est une décision de cette maison (09.08).
 *  `schicht` : { datum, funktion } · `kontext` : tout ce qui est nécessaire,
 *  passé en argument, jamais capturé. */
export function darfEingeplantWerden(ma, schicht, kontext) {
  const { datum = null, funktion = null, name = "", zweitfunktion = null, bis = null } = schicht || {};   // P026-1 : `bis` = le jour où la Schicht FINIT (Nacht)
  const k = kontext || {};
  const iso = isoVon(datum);
  const gruende = [];

  // ------------------------------------------------------------
  //  n°343 · WORTLAUT (171) — LE NOM DOIT DÉSIGNER QUELQU'UN.
  //
  //  Ce qu'il y avait : `if (!ma) return {erlaubt:true, gruende:[],
  //  unbekannt:true}`. La porte SAVAIT, la porte le DISAIT — et aucun des six
  //  écrans qui écrivent une cellule ne lisait ce drapeau. Famille (ii), une
  //  valeur que personne ne lit. Proprietaire, Q17 branche (c) : elle devient un
  //  REFUS.
  //
  //  LE NOM EST JUGÉ À CÔTÉ DE `ma`, PAS À SA PLACE. `personDerZelle` rend la
  //  personne EFFECTIVE de la cellule (`abgerechnet` prime sur `gemeldet`) :
  //  se contenter de `!ma` laisserait un fantôme entrer dans `gemeldet` dès
  //  que `abgerechnet` porte quelqu'un de réel.
  //
  //  ET POURQUOI UN EFFECTIF VIDE NE FERME RIEN. `maSuchen` sur un contexte
  //  sans Stammdaten ne trouve personne — donc TOUS les noms deviendraient
  //  inconnus, et un contexte pas encore chargé bloquerait le plan entier.
  //  DÉCISION : le verrou ne s'arme que quand l'effectif est là pour être
  //  consulté. MOTIF : entre « laisser passer parce qu'on ne sait pas » et
  //  « tout refuser parce qu'on ne sait pas », le second casse l'écran de
  //  planification en entier, et pour une raison qui n'est pas métier.
  // ------------------------------------------------------------
  const roster = ((k.stammdaten || {}).mitarbeiter) || [];
  const nameRoh = clean(name);
  const unbekannt = !!nameRoh && roster.length > 0 && !maSuchen(k.stammdaten, nameRoh).length;
  if (unbekannt) gruende.push({ code: SPERRE.UNBEKANNT, text: UNBEKANNT_TEXT });

  // ------------------------------------------------------------
  //  03.09.2026 · banc PLAN — LA DATE ILLISIBLE FAISAIT DIRE OUI, EN SILENCE.
  //
  //  MESURE : `isoVon` rend "" pour toute chaine qui n'est pas ISO
  //  (« 02.03.2026 » a l'allemande) ET pour `null` — or `dayDate(week.monday,
  //  d)` rend precisement NULL quand le lundi de la semaine ne se lit pas
  //  (lib/dates.js:36), et c'est lui qui alimente la porte depuis
  //  App.jsx:3326. La porte continuait alors sur la clef vide :
  //  `abwesenheitAm(k, ma, "")` rend null, `schulungAm` rend null, la
  //  disponibilite lit la clef "" — et le verdict sortait `erlaubt: true`
  //  SANS AUCUN MOTIF. Un homme en arret maladie passait, et rien ne le
  //  disait.
  //
  //  DECISION, et c'est celle de n°343 exactement : entre un OUI muet et un
  //  refus qui se nomme, la maison prend le refus qui se nomme. La porte ne
  //  peut pas juger sans savoir QUAND ; elle le dit, elle ne le devine pas.
  //  Le motif est pousse APRES `UNBEKANNT` : `gruende[0]` reste ce que les
  //  lecteurs du cinquieme verrou y trouvent depuis n°343.
  // ------------------------------------------------------------
  if (!iso) gruende.push({ code: SPERRE.KEIN_DATUM, text: KEIN_DATUM_TEXT });

  // Sans personne résolue, la porte ne peut RIEN vérifier d'autre — ni
  // documents, ni congés. Elle rend ce qu'elle a, et garde le drapeau que le
  // Befund de E1 lit depuis U0.2.
  if (!ma) return { erlaubt: gruende.length === 0, gruende, unbekannt: true };

  const abw = abwesenheitAm(k, ma, iso);
  if (abw) {
    gruende.push({
      code: SPERRE.ABWESEND,
      // R3.3 : « abwesend » (Krank fremder ohne Gesundheitsrecht) ist kein Urlaub.
      text: abw.typ === "krank" ? "Krank" : abw.typ === "abwesend" ? "Abwesend" : "Urlaub genehmigt",
      von: abw.von, bis: abw.bis || abw.von,
    });
  }

  const sch = schulungAm(k, ma, iso);
  if (sch) {
    gruende.push({
      code: SPERRE.SCHULUNG, text: "in Schulung", thema: sch.thema || "",
      von: sch.von || sch.datum, bis: sch.bis || sch.bisDatum || sch.von || sch.datum,
    });
  }

  const selbst = ((k.verfuegbarkeit || {})[ma.id] || {})[iso] || "", da = wortAm(ma, iso, selbst), verf = da ? da.wort : selbst;   // plan:verfuegbarkeit_woche_1226 : le mot de l'Einsatzleitung passe devant ; rien de dit : comme hier
  if (verf === "nein") gruende.push({ code: SPERRE.NICHT_VERFUEGBAR, text: (da && da.text) || "nicht verfügbar" });

  // Les documents : la règle vit dans verwaltung/logic.js et y reste. La
  // porte l'APPELLE — la dupliquer ici recréerait exactement le problème
  // qu'elle est censée fermer.
  const docs = (k.maDokumente || []).filter((x) => x && x.mitarbeiterId === ma.id);
  // 17.09.2026 (Zweitfunktion, décision de Proprietaire) : une personne qui tient
  // deux fonctions le même jour doit avoir les papiers des DEUX — qui travaille
  // aussi comme Bahnerder a besoin des pièces du Bahnerder. La porte juge donc
  // la paire ; la paie, elle, ne compte que la première.
  const fn = clean(funktion)
    ? [clean(funktion), ...(clean(zweitfunktion) && clean(zweitfunktion) !== clean(funktion) ? [clean(zweitfunktion)] : [])]
    : mitStandardFunktion(funktionenVon(ma, k.maFunktionen));   // Meldung 10 : sans fonction = Helfer
  // REVUE E0 — DECISION DECLAREE, pas un effet de bord.
  // `planbarGrund` jugeait les documents a la date d'AUJOURD'HUI ; la porte
  // les juge a la date de LA SCHICHT. C'est un changement de regle, et il est
  // volontaire : un homme dont le Schein expire le 30.09 n'a pas le droit
  // d'etre sur la voie le 20.11. Juger a aujourd'hui le laisserait planifier,
  // et ne bloquerait qu'au moment ou il est trop tard pour replanifier.
  // Effet a assumer : planifier loin devient plus severe qu'avant.
  const p = [datum || new Date(), ...(nachtEndeAn(k) && bis && isoVon(bis) > iso ? [bis] : [])].map((t) => maPlanbar(docs, k.dokumentTypen || [], fn, t, k.stammdaten, { maId: ma.id })).find((x) => x && !x.planbar) || null;   // DROITS-FUITES B2 : la personne, pour le oui / non du serveur ; P026-1 : une Nacht se juge aussi au jour où elle finit (interrupteur AUS)
  if (p && !p.planbar) {
    for (const g of (p.gruende || [])) {
      // S35 : `ablaufAm` vient de `maPlanbar` et traverse la porte tel quel —
      // la porte ne fabrique aucune date, elle transporte celle du dossier.
      // 11.09.2026 : `funktionen` voyage de la même façon — les codes des
      // fonctions que ce papier ferme (vide pour un Pflicht, qui les ferme
      // toutes). La porte ne les calcule pas : elle les porte.
      gruende.push({ code: SPERRE.DOKUMENT, text: g.typName || "Dokument",
        pruef: g.pruef, fehlt: g.fehlt, ablaufAm: g.ablaufAm, funktionen: g.funktionen, ...(g.nichtMoeglich ? { nichtMoeglich: true } : {}) });
    }
  }

  // Le drapeau voyage aussi quand une personne EST résolue : c'est le cas du
  // nom écrit dans `gemeldet` pendant que `abgerechnet` porte quelqu'un.
  if (unbekannt) return { erlaubt: false, gruende, unbekannt: true };
  return { erlaubt: gruende.length === 0, gruende };
}

/** plan:verfuegbarkeit_woche_1226 (ordre du Chef, 26.12.2026) : à la main rien n'est bloqué par la disponibilité, l'écran le DIT seulement (`hinweis`).
 *  Les propositions, elles, demandent la porte directement et n'offrent jamais quelqu'un qui n'est pas là. Clé éteinte : le verdict passe tel quel. */
export const vonHand = (u) => {
  if (!werDaAn() || !u || u.erlaubt !== false || u.unbekannt) return u;
  const weg = (u.gruende || []).filter((g) => g && g.code === SPERRE.NICHT_VERFUEGBAR); if (!weg.length) return u;
  const rest = u.gruende.filter((g) => !weg.includes(g)); return { ...u, erlaubt: !rest.length, gruende: rest, hinweis: weg[0].text };
};

/** La porte, figée sur un contexte — c'est CE qu'on passe aux deux côtés.
 *  L'écran et l'écriture reçoivent la même fonction : il devient
 *  impossible de modifier l'un sans l'autre. */
export const sperrPraedikat = (kontext) => (ma, schicht) => darfEingeplantWerden(ma, schicht, kontext);

/** Le texte d'un refus, prêt pour l'écran. Les libellés existaient déjà et
 *  sont déjà traduits : aucune chaîne neuve n'entre ici.
 *
 *  Le motif garde tout ce qu'il disait AVANT la porte — la période d'un
 *  congé, le thème d'une formation, l'état de contrôle d'un document. Un
 *  refus se juge à ce qu'il apprend à l'Einsatzleiter : « Urlaub genehmigt »
 *  seul l'oblige à aller chercher les dates ailleurs. */
export const sperrText = (gruende, tt = (x) => x, datumLabel = null) => {
  // 16.10.2026 · BUGS-947 S128-7 et S128-8 (meme ligne, meme cause) — UNE
  // DATE SEULE PASSEE A `new Date` EST MINUIT UTC. `datumLabel` formate
  // ensuite dans le fuseau de l'appareil : a l'ouest de Greenwich, le conge
  // du 20 s'affichait « 19 » et le motif de refus nommait le mauvais jour.
  // Midi tient le jour civil sous n'importe quel decalage ; une vraie
  // horodate (qui porte son fuseau) garde son instant.
  const alsTag = (x) => (typeof x === "string" && /^\d{4}-\d{2}-\d{2}$/.test(x.trim())
    ? new Date(`${x.trim()}T12:00:00`)
    : new Date(x));
  const zeit = (von, bis) => {
    if (!datumLabel || !von) return "";
    const a = datumLabel(alsTag(von));
    const b = datumLabel(alsTag(bis || von));
    return ` · ${a}${b && b !== a ? ` – ${b}` : ""}`;
  };
  return (gruende || []).map((g) => {
    const t = tt(g.text);
    if (g.code === SPERRE.SCHULUNG) return `${t}${g.thema ? ` (${g.thema})` : ""}${zeit(g.von, g.bis)}`;
    if (g.code === SPERRE.ABWESEND) return `${t}${zeit(g.von, g.bis)}`;
    if (g.code === SPERRE.DOKUMENT) {
      const d = g.fehlt ? tt("fehlt")
        : g.pruef ? tt(PRUEF_LABEL[g.pruef] || g.pruef)
          : tt("abgelaufen");
      // S35 — DEPUIS QUAND, pas seulement QUOI. La date suit la MÊME règle
      // que celle d'un congé ou d'une formation : elle n'apparaît que si
      // l'appelant a passé son formateur de date (`datumLabel`). Les lecteurs
      // qui appellent sans ce formateur lisent donc exactement le texte
      // d'avant — aucun banc voisin n'est désarmé.
      //
      // 11.09.2026 — ET POUR QUELLE FONCTION. Sans cette queue, la cellule du
      // plan dit « Prüfungsschein (abgelaufen) » et l'Einsatzleitung croit
      // l'homme perdu pour la journée, alors qu'il tient sa Schicht comme
      // Sipo. Un motif qui ne nomme aucune fonction se tait : c'est un
      // Pflicht, il les ferme toutes.
      const als = (g.funktionen || []).length
        ? ` — ${tt("nicht planbar als")} ${g.funktionen.map(funktionsKuerzel).join(", ")}` : "";
      return `${t} (${d}${g.fehlt ? "" : zeit(g.ablaufAm, g.ablaufAm)})${als}`;
    }
    return t;
  }).join(", ");
};

// ============================================================
//  U0.3 — L'ÉTAT DE DONNÉE SUR CHAQUE NOMBRE.
//
//  Prérequis 3 du concept (C3). Le problème qu'il ferme est déjà dans
//  l'app : `calcFuelWeek` compte ses échecs (`fails`) — il SAIT donc qu'il
//  ne sait pas — mais son total sort comme un nombre ordinaire. À l'écran,
//  un zéro qui veut dire « je n'ai pas la donnée » et un zéro qui veut dire
//  « ça ne coûte rien » s'écrivent exactement pareil. Le premier fait
//  budgéter dans le vide.
//
//  Quatre états, et une règle d'agrégation qui ne ment pas :
//   · un poste inconnu SORT du calcul — il n'est jamais compté zéro ;
//   · il est NOMMÉ dans le total, avec son motif ;
//   · un total dont tout est inconnu vaut `null`, pas 0 ;
//   · un total ne peut pas être plus sûr que la moins sûre de ses parties.
//
//  Et la règle de D2 : `geschätzt` s'AFFICHE mais ne DÉPARTAGE jamais.
//  « Un écart de 3 € calculé sur une moyenne d'entreprise n'est pas un
//  écart : c'est du bruit qu'on habille en décision. »
// ============================================================
export const LAGE = {
  GEMESSEN: "gemessen",       // relevé sur cette chose-là. Peut départager.
  BERECHNET: "berechnet",     // déduit de données saisies. Peut départager.
  GESCHAETZT: "geschaetzt",   // moyenne maison. S'affiche, ne départage pas.
  UNBEKANNT: "unbekannt",     // on ne sait pas. N'est ni 0 ni 100.
};

// L'ordre de force. C'est lui qui décide de tout : le total prend le rang
// du plus faible de ses postes.
export const LAGE_RANG = {
  [LAGE.GEMESSEN]: 3,
  [LAGE.BERECHNET]: 2,
  [LAGE.GESCHAETZT]: 1,
  [LAGE.UNBEKANNT]: 0,
};

/** Départager deux candidats sur ce nombre est-il honnête ?
 *  Non dès qu'on descend sous `berechnet` — D2. */
export const darfRanken = (lage) => (LAGE_RANG[lage] || 0) >= LAGE_RANG[LAGE.BERECHNET];

/** Un poste du total. `betrag` est `null` quand l'état est `unbekannt` —
 *  et on le force, pour qu'un appelant distrait ne puisse pas glisser un 0
 *  sous une étiquette « inconnu ». */
export function posten(name, betrag, lage = LAGE.UNBEKANNT, grund = "") {
  const unbekannt = lage === LAGE.UNBEKANNT || betrag == null || typeof betrag === "boolean" || (typeof betrag === "string" && !betrag.trim()) || !Number.isFinite(Number(betrag));   // revue 11.11 : « » n'est pas 0 €
  return {
    name: clean(name),
    betrag: unbekannt ? null : Number(betrag),
    lage: unbekannt ? LAGE.UNBEKANNT : lage,
    grund: clean(grund),
  };
}

/** Le total, et ce qu'il sait de lui-même.
 *  `vollstaendig` : aucun poste ne manque.
 *  `vergleichbar` : ce total a le droit d'être opposé à un autre — donc
 *    complet ET assez solide pour départager. Un total troué qui se
 *    compare est le retournement le plus dangereux de tout ce cockpit :
 *    celui dont on ignore l'Unterkunft passerait pour le moins cher. */
export function summe(postenListe) {
  const liste = (postenListe || []).filter(Boolean);
  const bekannt = liste.filter((p) => p.lage !== LAGE.UNBEKANNT && p.betrag != null);
  const fehlend = liste.filter((p) => p.lage === LAGE.UNBEKANNT)
    .map((p) => ({ name: p.name, grund: p.grund }));

  // Rien de connu → `null`. Surtout pas 0 : « ça ne coûte rien » et « je ne
  // sais pas » ne doivent jamais s'écrire du même caractère.
  const betrag = bekannt.length ? bekannt.reduce((s, p) => s + p.betrag, 0) : null;

  // Le maillon le plus faible commande — y compris les postes manquants,
  // qui tirent l'ensemble vers `unbekannt`.
  const rang = liste.length
    ? Math.min(...liste.map((p) => LAGE_RANG[p.lage] ?? 0))
    : LAGE_RANG[LAGE.UNBEKANNT];
  const lage = Object.keys(LAGE_RANG).find((k) => LAGE_RANG[k] === rang) || LAGE.UNBEKANNT;

  // REVUE E0 : `summe([])` rendait `vollstaendig: true` avec `betrag: null` —
  // « rien n'a ete fourni » se lisait « rien ne manque ». Un total vide n'est
  // pas un total complet.
  const vollstaendig = liste.length > 0 && fehlend.length === 0;
  return {
    betrag, lage, vollstaendig, fehlend, posten: liste,
    vergleichbar: vollstaendig && betrag != null && darfRanken(lage),
  };
}

/** La phrase du concept : « ca. 274 EUR, ohne Unterkunft — Adresse fehlt ».
 *  Un total sûr et complet ne dit rien de plus : si tout nombre s'affichait
 *  « ca. », l'avertissement cesserait de vouloir dire quoi que ce soit. */
/** `gruende:false` retire les MOTIFS, jamais les NOMS. La distinction est la
 *  regle, pas un detail de mise en page : « ohne Unterkunft » dit au lecteur
 *  que le total est troue — c'est la part qui doit survivre a toutes les
 *  largeurs d'ecran. Le pourquoi peut vivre dans une infobulle ; le QUE ce
 *  n'est pas compte, non. Sur une puce a `white-space:nowrap`, tout ecrire
 *  revenait a tronquer les deux : le motif mangeait le nom qu'il expliquait. */
export function lageText(s, { einheit = "", tt = (x) => x, dezimalen = 0, gruende = true } = {}) {
  if (!s) return "";
  const zahl = s.betrag == null ? "—" : s.betrag.toFixed(dezimalen);
  const kopf = s.betrag == null
    ? `${tt("unbekannt")}${einheit ? ` (${einheit})` : ""}`
    // REVUE E0 : « ca. » ne se met QUE sur un nombre vraiment approche. Un
    // total complet et `berechnet` est assez sur pour departager (darfRanken)
    // — l'afficher comme approximatif contredit le moteur, et surtout use le
    // marqueur : s'il apparait partout, il ne veut plus rien dire.
    : `${s.vollstaendig && darfRanken(s.lage) ? "" : `${tt("ca.")} `}${zahl}${einheit ? ` ${einheit}` : ""}`;
  if (!s.fehlend.length) return kopf;
  const namen = s.fehlend.map((f) => f.name).filter(Boolean).join(", ");
  const gr = gruende
    ? [...new Set(s.fehlend.map((f) => f.grund).filter(Boolean))].join(", ")
    : "";
  return `${kopf}, ${tt("ohne")} ${namen}${gr ? ` — ${gr}` : ""}`;
}

// ============================================================
//  E1 · U1.1 — LE BEFUND : TROIS COUCHES, JAMAIS FONDUES.
//
//  §6 étape 1 du concept : « le Befund en lecture seule — ne touche à rien,
//  et révèle immédiatement si la donnée est assez bonne pour le reste ».
//
//    A · les INTERDITS      — viennent de la porte (U0.2). Ils bloquent.
//    B · les AVERTISSEMENTS — ArbZG, repos, certificat périmé, pas de lit.
//                             Ils ne bloquent JAMAIS.
//    D · la DATENLAGE       — ce que l'app ne sait pas.
//
//  Pourquoi la séparation EST l'invariant, et pas un détail de présentation :
//   · fondre B dans A ferait refuser ce que la maison accepte — un
//     certificat en cours de renouvellement, une Doppelschicht assumée.
//     Le concept est explicite : « l'app avertit, elle ne décide pas à la
//     place de l'Einsatzleiter — il peut avoir une raison » ;
//   · fondre D dans B ferait passer « je ne sais pas » pour « c'est
//     mauvais ». C'est le retournement que tout ce cockpit combat : ne rien
//     savoir de quelqu'un ne doit jamais devenir un jugement sur lui.
//
//  Chaque item porte son motif ET SA RÉPARATION. Un constat sans réparation
//  est une plainte : il dit au planificateur qu'il a un problème, pas quoi
//  en faire. C'est cette clause qui fait de E1 le moteur de qualité des
//  données de toute la campagne.
// ============================================================
/** Les certificats PÉRIMÉS ce jour-là. Vient de `planungsAssistent.js`, où
 *  il vivait depuis le 06.08 — il déménage ici parce que le Befund le
 *  consomme et qu'un import retour créerait un cycle. Le fichier d'origine
 *  le RÉ-EXPORTE : aucun appelant ne change, et il n'existe toujours qu'une
 *  implémentation. Un certificat périmé AVERTIT, il ne bloque jamais. */
// DEFAUT n155 — les Scheine s ecrivent avec l IDENTIFIANT et se lisaient par
// slug(nom). Sur 69 Mitarbeiter de production, 64 ont `id === slug(nom)` :
// ca tombait juste PAR ACCIDENT. Les 5 autres ont un identifiant aleatoire —
// dont deux vraies personnes — et c est le format de toute fiche creee
// desormais. Le defaut s aggravait avec le temps.
//
// L identifiant D ABORD, le slug ensuite (doctrine U0.1) : les 64 fiches
// historiques continuent de fonctionner, les nouvelles aussi.
//
// B3 (01.10.2026) — `[]` ICI NE VEUT PAS DIRE « RIEN N'EST PÉRIMÉ » QUAND LE
// REGISTRE N'A PAS RÉPONDU. La forme rendue reste une liste (dix lecteurs
// font `.length` dessus) ; c'est `befund` qui dit « Nachweise noch nicht
// gelesen » une fois par Schicht (`HINWEIS.QUALIS_UNGELESEN`), et c'est
// `qualifikationFuer` qui rend `ungelesen` au lieu de `fehlt`. Qui veut
// distinguer « lu, rien de périmé » de « pas lu » le demande à
// `Array.isArray(qualis)` — jamais à la longueur de cette liste.
// 16.10.2026 · BUGS-947 S129-1 — `nurId` : LA LECTURE QUI NE DEVINE RIEN.
// Le second chemin (le slug du nom) est ce qui rend cette fonction aveugle
// aux homonymes, et c'est pour lui que le Befund tait l'avertissement quand
// un nom est partagé. Mais quand la personne a été résolue PAR IDENTIFIANT,
// le certificat clé par identifiant est le sien, sans aucun doute : `nurId`
// coupe le chemin du nom, et l'appelant peut alors lire SANS le garde-fou des
// homonymes. Sans l'option, la fonction est mot pour mot celle d'hier.
export function expiredCerts(qualis, name, dd, maId = "", { nurId = false } = {}) {
  if (!Array.isArray(qualis) || !dd) return [];
  const mid = String(maId || "");
  if (nurId && !mid) return [];
  if (!nurId && !name) return [];
  const id = nurId ? "" : slug(name), today = isoVon(dd);
  // `mid` VIDE ne matche rien : sinon un certificat sans identifiant serait
  // attribue a quiconque appelle sans identifiant. Trou trouve par le banc
  // F4 de n155 — la correction ne doit pas devenir une passoire.
  const meine = qualis.filter((q) => q && ((mid && q.maId === mid) || (id && q.maId === id))); const scheinName = (q) => String(q.name || "").trim().toLowerCase(); const erneuert = new Set(meine.filter((q) => !q.ablauf || String(q.ablauf) >= today).map(scheinName));   // 27.10.2026 : un Schein RENOUVELÉ s'ajoute (qualisMit) — l'ancien, échu, ne dit plus « abgelaufen » quand un titre du même nom est valide
  return meine.filter((q) => q.ablauf && String(q.ablauf) < today && !erneuert.has(scheinName(q)))
    .map((q) => q.name || "Zertifikat");
}

export const EBENE = { A: "verboten", B: "warnung", D: "datenlage" };

export const HINWEIS = {
  ARBZG: "arbzg",
  RUHEZEIT: "ruhezeit",
  ZERTIFIKAT: "zertifikat",
  KEIN_BETT: "kein_bett",
  KEINE_ADRESSE: "keine_adresse",
  PERSON_UNKLAR: "person_unklar",
  KEINE_ENTFERNUNG: "keine_entfernung",
  // B3 : `state:qualis` n'a pas encore répondu. Ni « Schein fehlt » ni
  // « aucun certificat périmé » : on ne sait pas.
  QUALIS_UNGELESEN: "qualis_ungelesen",
  // 27.10.2026 · R3.3 Inhaber-Entscheid : die Doppelbuchung wird nicht
  // blockiert, aber sie steht im Befund (Banner und Schicht-Schublade),
  // nicht nur als Chip in der Zelle.
  DOPPELT: "doppelt_eingeplant",
  // AUDIT L6 v2 (30.11.2026) · C37 — le Fahrer de la Schicht (case « auto ») dont le permis est
  // expiré au jour de la Schicht : un AVERTISSEMENT (couche B), jamais un blocage, rien sur
  // Plansperre ni sur l'envoi. Interrupteur read_from["planung:fahrer_fuehrerschein_warnung_1130"], AUS.
  FUEHRERSCHEIN: "fahrer_fuehrerschein",
  // VAGUE 3 F2 (30.11.2026) · C36 — le véhicule du Fahrer de la Schicht (case « auto ») dont le TÜV est
  // échu au jour de la Schicht : un AVERTISSEMENT (couche B), jamais un blocage, rien sur Plansperre ni
  // sur l'envoi. Interrupteur read_from["planung:fahrzeug_tuev_warnung_1130"], AUS.
  FAHRZEUG_TUEV: "fahrzeug_tuev",
};
export const FAHRER_FS_WARNUNG_SCHALTER = "planung:fahrer_fuehrerschein_warnung_1130";
const fahrerFsWarnungAn = () => { try { return schalterAn(FAHRER_FS_WARNUNG_SCHALTER) === true; } catch { return false; } };
export const FAHRZEUG_TUEV_WARNUNG_SCHALTER = "planung:fahrzeug_tuev_warnung_1130";
const fahrzeugTuevWarnungAn = () => { try { return schalterAn(FAHRZEUG_TUEV_WARNUNG_SCHALTER) === true; } catch { return false; } };

/** La réparation de chaque constat. Une par code, en un seul endroit —
 *  sinon la même situation recevrait deux conseils différents selon
 *  l'écran qui la montre. */
export const REPARATUR = {
  [SPERRE.DOKUMENT]: "Nachweis erneuern oder prüfen lassen",
  [SPERRE.ABWESEND]: "Abwesenheit prüfen oder andere Person wählen",
  [SPERRE.SCHULUNG]: "Schulung verschieben oder andere Person wählen",
  [SPERRE.NICHT_VERFUEGBAR]: "Verfügbarkeit klären",
  [HINWEIS.ARBZG]: "Schicht kürzen oder Person tauschen",
  [HINWEIS.RUHEZEIT]: "Schicht kürzen oder Person tauschen",
  [HINWEIS.ZERTIFIKAT]: "Nachweis erneuern oder prüfen lassen",
  [HINWEIS.KEIN_BETT]: "Unterkunft buchen",
  [HINWEIS.KEINE_ADRESSE]: "Adresse in den Stammdaten hinterlegen",
  [HINWEIS.PERSON_UNKLAR]: "Person im Namensfeld eindeutig auswählen",
  // U4.3 : la reparation honnete d'une case en file, c'est de ne pas s'y
  // appuyer. Dire « attends » serait une plainte ; dire ce que ca coute a
  // la decision en cours, c'est utilisable.
  [HINWEIS.KEINE_ENTFERNUNG]: "Kostenschätzung noch ohne Fahrtweg",
  // B3 : la réparation honnête d'un registre qui n'a pas répondu est d'attendre
  // sa réponse — et de ne PAS conclure d'ici là. Pas d'alarme : rien n'est faux.
  [HINWEIS.QUALIS_UNGELESEN]: "Antwort des Nachweis-Registers abwarten — bis dahin nichts bewertet",
  [HINWEIS.DOPPELT]: "Prüfen, ob beide Einsätze gewollt sind",
  [HINWEIS.FUEHRERSCHEIN]: "Anderen Fahrer einteilen oder neuen Führerschein eintragen",
  [HINWEIS.FAHRZEUG_TUEV]: "Anderes Fahrzeug zuordnen oder neuen TÜV eintragen",
};

/** Der Schluessel der Person einer Zelle fuer die Doppelbuchung: die
 *  eindeutig aufgeloeste Person, sonst ihr Name (wie der Chip der Zelle). */
const doppelSchluessel = (pers) => (pers && pers.ma && pers.eindeutig !== false && clean(pers.ma.id)
  ? `id:${clean(pers.ma.id)}` : `n:${namensSchluessel((pers && (pers.name || (pers.ma && pers.ma.name))) || "")}`);

/** Wie oft jede Person am Tag `tag` der Woche eingeplant ist, und wo.
 *  Dieselbe Auswahl der Zellen wie `wochenBefund`. Rend Map Schluessel ->
 *  { anzahl, baustellen }. */
export function doppelteAmTag(sd, woche, tag) {
  const out = new Map();
  const d = Number(tag);
  if (!woche || !Number.isInteger(d) || d < 0 || d > 6) return out;
  for (const b of (woche.blocks || [])) {
    if (!b) continue;
    const D = (b.days && b.days[d]) || {};
    const titel = (b.titles && (b.titles[d] || b.titles.find(Boolean))) || "";
    if (!(tagGeplant(D) || titel || tagNurMitPersonen(b, d))) continue;   // HOTFIX 1119 : sous AN, le jour qui ne porte que des personnes compte aussi (AUS : inchangé)
    for (const p of (b.pers || [])) {
      const z = p && p.perDay && p.perDay[d];
      if (!z || !(clean(z.gemeldet) || clean(z.abgerechnet))) continue;
      const k = doppelSchluessel(personDerZelle(sd, z));
      if (k === "n:") continue;
      const e = out.get(k) || { anzahl: 0, baustellen: [] };
      e.anzahl++;
      if (clean(titel) && !e.baustellen.includes(clean(titel))) e.baustellen.push(clean(titel));
      out.set(k, e);
    }
  }
  return out;
}

const item = (ebene, code, wer, text, zusatz = {}) => ({
  ebene, code, wer, text, fix: REPARATUR[code] || "", ...zusatz,
});

/** Le Befund d'un brouillon de Schicht. PUR : ni réseau, ni KV, ni React.
 *  `entwurf` : { datum, tag, baustelle, posten:[{ma, funktion, zelle}] }
 *  Rend `{a, b, d, erlaubt, zahlen}` — et `erlaubt` ne regarde QUE la
 *  couche A. C'est la seule chose qui bloque. */
export function befund(kontext, entwurf) {
  const k = kontext || {};
  const e = entwurf || {};
  const posten = (e.posten || []).filter((p) => p && (p.ma || p.zelle));
  const a = [], b = [], d = [];
  const iso = isoVon(e.datum);
  let ohneStrecke = 0, ungeprueft = 0;
  const doppelt = e.doppelt || (e.woche ? doppelteAmTag(k.stammdaten, e.woche, e.tag) : null);   // 11.11 (audit F19) : wochenBefund le calcule UNE fois par jour

  for (const p of posten) {
    // La personne est celle que U0.1 sait résoudre — jamais une chaîne.
    const pers = p.ma ? { ma: p.ma, quelle: "id", eindeutig: true }
      : personDerZelle(k.stammdaten, p.zelle);
    const ma = pers.ma;
    const wer = (ma && clean(ma.name)) || pers.name || "";

    // ---- D : la personne elle-même n'est pas sûre --------------------
    if (!ma || !pers.eindeutig) {
      d.push(item(EBENE.D, HINWEIS.PERSON_UNKLAR, wer || "—",
        pers.grund || "Kein Mitarbeiter mit diesem Namen"));
      if (!ma) continue;            // sans personne, rien d'autre n'est jugeable
    }

    // ---- A : LA PORTE. Le Befund ne rejuge rien, il rapporte. --------
    const tuer = darfEingeplantWerden(ma, { datum: e.datum, funktion: p.funktion, zweitfunktion: p.zweitfunktion || (p.zelle && p.zelle.zweitfunktion) || null }, k);   // 11.11 (audit F3) : la seconde fonction passe la même porte
    for (const g of tuer.gruende) { if (g.nichtMoeglich) { ungeprueft += 1; continue; }   // 24.12 : pas de réponse n'est pas un conflit ; la porte, elle, reste fermée (`erlaubt`)
      a.push(item(EBENE.A, g.code, wer, g.text, { von: g.von, bis: g.bis, thema: g.thema, grund: g }));   // P036-F1 : le motif complet de la porte (état, date) voyage
    }
    const dop = doppelt && doppelt.get(doppelSchluessel(pers));
    if (dop && dop.anzahl > 1) {
      b.push(item(EBENE.B, HINWEIS.DOPPELT, wer, "Am selben Tag mehrfach eingeplant",
        { zahl: dop.anzahl, baustellen: dop.baustellen }));
    }

    // ---- B : les avertissements. Ils ne bloquent jamais. -------------
    //
    // REVUE E1 : `arbzg` et `qualis` sont clees par NOM (arbzgMap construit
    // depuis weekEinsaetze, expiredCerts par slug(nom)). Deux homonymes y
    // partagent donc TOUT. La porte a ete corrigee en U0.2 ; ces deux
    // magasins ne l'ont pas ete — les re-cler par IDENTIFIANT reste un
    // chantier a part. Le n°393 n'a corrige que la CASSE de cette clé-ci
    // (`arbzgHinweise`, l'autorite du nom) : la lecture ci-dessous trouvait
    // « Mitarbeiter 113|5 » la ou le plan avait ecrit « mitarbeiter 113
    // nguemnang|5 », et ne trouvait donc jamais rien. L'homonymie, elle, est
    // toujours tenue par le garde-fou ci-dessous.
    //
    // MISE A JOUR 03.09.2026 : pour `qualis`, ce n'est plus tout a fait vrai.
    // Depuis n155 les Scheine s'ecrivent avec l'IDENTIFIANT et `expiredCerts`
    // lit l'identifiant D'ABORD, le slug ensuite. Ce qui manquait ici, c'est
    // que le Befund ne lui passait AUCUN identifiant utilisable — voir le
    // commentaire de l'appel, quelques lignes plus bas. Il lui passe desormais
    // celui de la personne resolue. `arbzg`, lui, reste cle par NOM.
    //
    // En attendant, on ne PRETE a personne ce qu'on ne sait pas lui
    // attribuer : quand le nom est porte par plusieurs personnes, ces deux
    // avertissements sont tus et la Datenlage dit pourquoi. Afficher
    // « Mitarbeiter 115 a depasse 10 h » a celui qui en a fait six est une
    // affirmation fausse sur une personne nommee.
    const namensDoppel = maSuchen(k.stammdaten, wer).length > 1;
    if (namensDoppel) {
      d.push(item(EBENE.D, HINWEIS.PERSON_UNKLAR, wer,
        "Mehrere Mitarbeiter mit diesem Namen"));
      // 16.10.2026 · BUGS-947 S129-1 — UN NOM PARTAGE N'EFFACE PAS UN
      // IDENTIFIANT. Le garde-fou ci-dessus existe pour les magasins cles par
      // NOM (`arbzg`, et le second chemin d'`expiredCerts`) : on ne prête
      // à personne ce qu'on ne sait pas lui attribuer. Mais quand la cellule
      // porte un IDENTIFIANT (`pers.quelle === "id"`), on sait exactement de
      // qui il s'agit — et depuis n155 les Scheine s'écrivent avec
      // l'identifiant. Le silence faisait donc disparaître l'avertissement
      // « Schein périmé » PRECISEMENT pour les homonymes, c'est-à-dire là où
      // la porte de la fonction compte le plus. `nurId` coupe le chemin du
      // nom : rien n'est deviné, et ce qui est su se dit.
      if (pers.quelle === "id" && ma.id) {
        for (const z of expiredCerts(k.qualis, wer, e.datum, ma.id, { nurId: true })) {
          b.push(item(EBENE.B, HINWEIS.ZERTIFIKAT, wer, z));
        }
      }
    } else {
      for (const w of arbzgHinweise(k.arbzg, wer, e.tag)) {
        const ruhe = String(w).toLowerCase().includes("ruhe");
        b.push(item(EBENE.B, ruhe ? HINWEIS.RUHEZEIT : HINWEIS.ARBZG, wer, w));
      }
      // 03.09.2026 · banc `agenten-plan-befund-zertifikat` — l'identifiant se
      // perdait en route. On lisait `zellenMaId(e)` : l'ENTWURF partait en
      // place des Stammdaten et la CELLULE n'etait pas passee du tout, donc
      // `personDerZelle(entwurf, undefined)` rendait la cellule vide et
      // `zellenMaId(e)` rendait "" A TOUS LES COUPS ; l'entwurf ne porte pas
      // non plus de `maId`. Mesure : `expiredCerts(QUALIS, "Anna Müller",
      // "2026-05-05", "7f3a91")` rend ["SKT-Schein"], le meme Schein vu par
      // `befund` rendait []. Un certificat cle par IDENTIFIANT — le format de
      // toute fiche recente (n155 ci-dessus) — n'atteignait donc jamais la
      // couche B. La personne du poste est deja resolue plus haut par U0.1 :
      // c'est SON identifiant qu'`expiredCerts` attend, et le slug du nom
      // reste le second chemin, a l'interieur d'`expiredCerts`.
      for (const z of expiredCerts(k.qualis, wer, e.datum, ma.id || "")) {
        b.push(item(EBENE.B, HINWEIS.ZERTIFIKAT, wer, z));
      }
    }
    // L6 v2 : le Fahrer au permis expiré (la carte du Fuhrpark, fuehrerscheineSicht : la pièce de la
    // Verwaltung d'abord). Seulement un permis DATÉ et échu au jour de la Schicht ; « kein Führerschein
    // erfasst » ne dit rien (le doute n'avertit pas). Personne non résolue : rien.
    if (iso && ma.id && pers.eindeutig !== false && isX(p.zelle && p.zelle.auto) && fahrerFsWarnungAn()) {
      const fs = fuehrerscheineSicht(k.fuehrerscheine || null, { maDokumente: k.maDokumente || [] })[ma.id];
      const bis = fs && typeof fs.gueltigBis === "string" ? fs.gueltigBis : "";
      if (/^\d{4}-\d{2}-\d{2}$/.test(bis) && bis < iso)
        b.push(item(EBENE.B, HINWEIS.FUEHRERSCHEIN, wer, `Fahrer mit abgelaufenem Führerschein (seit ${bis.slice(8, 10)}.${bis.slice(5, 7)}.${bis.slice(0, 4)})`, { ablaufAm: bis }));
    }
    // Vague 3 F2 · C36 : le véhicule de ce Fahrer ce jour-là (période d'abord, sinon le conducteur courant,
    // comme fuhrpark/planBedarf.js), au TÜV échu au jour de la Schicht. Sans flotte lue (`null`) : rien.
    if (iso && ma.id && pers.eindeutig !== false && isX(p.zelle && p.zelle.auto) && Array.isArray(k.fahrzeuge) && fahrzeugTuevWarnungAn()) {
      const fz = fahrzeugDesFahrersAm({ zuordnungen: k.fahrzeugZuordnungen || [], fahrzeuge: k.fahrzeuge, maId: ma.id, datum: iso });
      const tb = tuevAbgelaufenAm(fz, iso);
      if (tb) b.push(item(EBENE.B, HINWEIS.FAHRZEUG_TUEV, wer,
        `Fahrzeug ${clean(fz.kennzeichen) || "—"} mit abgelaufenem TÜV (seit ${tb.slice(8, 10)}.${tb.slice(5, 7)}.${tb.slice(0, 4)})`,
        { fahrzeugId: fz.id || null, tuevBis: tb }));
    }
    // Pas de lit : seulement quand la Baustelle en demande un. Signaler
    // « pas d'Unterkunft » sur un chantier de proximité serait du bruit,
    // et le bruit finit par masquer les vrais manques.
    //
    // 16.10.2026 · BUGS-947 S129-2 — UNE PORTE INSATISFAISABLE EST UN MUR.
    // La garde lisait `e.unterkunftNoetig`, et AUCUN appelant ne le posait :
    // ni `wochenBefund` (datum/tag/baustelle/posten), ni le tiroir. Le
    // KEIN_BETT ne pouvait donc jamais paraître — un homme attendu à trois
    // cents kilomètres sans lit ne se signalait nulle part. Le besoin se
    // MESURE, par la même autorité que l'écran des Unterkünfte
    // (`maBedarfStufe` : l'adresse de l'homme, celle du chantier, le seuil
    // réglable) ; sans adresse elle rend « pruefen », donc rien ne se
    // déclenche à faux. L'appelant garde le dernier mot s'il tranche
    // lui-même : `true` force la lecture, `false` la tait.
    const bettNoetig = e.unterkunftNoetig === true ? true
      : (e.unterkunftNoetig === false ? false
        : maBedarfStufe(ma.start, e.baustellenAdr || "", k.ukRegeln || null) === "bedarf");
    if (bettNoetig
      && !maUnterkunftAm(k.unterkuenfte, ma.id, e.datum)
      && (maSuchen(k.stammdaten, wer).length > 1 || !maUnterkunftAm(k.unterkuenfte, wer, e.datum))) {   // 11.11 (audit F4) : un nom partagé ne prête pas le lit de l'homonyme
      b.push(item(EBENE.B, HINWEIS.KEIN_BETT, wer, "Keine Unterkunft für diesen Tag"));
    }

    // ---- D : ce que l'app ne sait pas de lui -------------------------
    // `wert: null` explicite — la Datenlage ne remplit JAMAIS par un zéro.
    if (!clean(ma.start)) {
      d.push(item(EBENE.D, HINWEIS.KEINE_ADRESSE, wer,
        "Keine Startadresse hinterlegt", { wert: null }));
    } else if (k.distanzMatrix && clean(e.baustelle)) {
      // U4.3 : la LECTURE, et rien d'autre. `planungsDistanz` est synchrone
      // et ne connait pas le reseau — le tiroir ne geocode jamais pendant
      // qu'on planifie (risque n°11 du registre §8).
      // Et on ne compte QUE ceux dont l'adresse est connue : pour les
      // autres, `KEINE_ADRESSE` dit deja le meme manque. Deux lignes pour
      // un seul fait, c'est du bruit, et le bruit masque les vrais trous.
      const dist = planungsDistanz(k.distanzMatrix,
        { art: MATRIX_ART.MA_BAU, von: ma.start, nach: e.baustelle });
      if (!dist.bekannt) ohneStrecke++;
    }
  }

  // Une ligne par SCHICHT, avec son compte — jamais une par personne. Six
  // hommes sans trajet calcule font UN chantier a completer, pas six
  // constats a lire. Meme doctrine que le bandeau U1.4 : on compte, on ne
  // pourcente pas, et on ne repete pas.
  if (ohneStrecke > 0) {
    d.push(item(EBENE.D, HINWEIS.KEINE_ENTFERNUNG, "—",
      "Entfernung nicht berechnet", { wert: null, zahl: ohneStrecke }));
  }

  // B3 — UNE ligne par Schicht, pas une par personne : le registre est un seul
  // magasin, il a répondu ou non pour tous. Elle ne bloque jamais (couche D) ;
  // elle dit seulement que les lignes « Zertifikat » et le jugement du Schein
  // n'ont pas été rendus, au lieu de laisser le silence passer pour un « tout
  // va bien ». Sans personne au poste, rien n'est à juger : elle se tait.
  if (posten.length > 0 && !Array.isArray(k.qualis)) {
    d.push(item(EBENE.D, HINWEIS.QUALIS_UNGELESEN, "—",
      "Nachweise noch nicht gelesen", { wert: null }));
  }

  void iso;
  // ============================================================
  //  TEST 16 · DÉFAUT n°178 — LE PANNEAU COMPTAIT DES LIGNES,
  //  PAS DES PROBLÈMES.
  //
  //  Le Befund parcourt les POSTES de la Schicht. Quand la même personne y
  //  figure deux fois — cas métier réel, la Doppelschicht a sa propre
  //  pastille « DOPPEL: 2× » — chaque constat la concernant était poussé
  //  deux fois. Mesuré à l'écran le 16.08, en ajoutant T4-MA-STORNO une
  //  seconde fois sur la Schicht du dimanche :
  //
  //      ⚠ HINWEISE (2)
  //         T4-MA-STORNO >10H → Schicht kürzen … >10H → Schicht kürzen …
  //      ❓ DATENLAGE (3)
  //         T4-MA-STORNO KEINE STARTADRESSE … KEINE STARTADRESSE …
  //
  //  Un seul problème, compté deux fois, écrit deux fois de suite.
  //
  //  CAUSE, famille (ii) — une valeur que personne ne lit. `arbzgMap` prend
  //  soin de ne pas se répéter (`if (!out[k].includes(w))`) : l'unicité est
  //  établie à la source, par personne et par jour. Ce consommateur-ci ne la
  //  lisait pas — il ré-émettait par POSTE ce qui vaut par PERSONNE. Et
  //  l'app sait déjà faire : l'agrégat des Befunde dédoublonne par code.
  //
  //  Même famille que le n°171 : un compteur qui n'est pas le total de ce
  //  qu'il annonce. « HINWEISE (2) » sur un seul fait, c'est un écran qui
  //  exagère — et un écran qui exagère se fait ignorer.
  //
  //  Un constat est identifié par ce qu'il DIT et sur QUI : même niveau,
  //  même code, même personne, même texte = le même constat. Deux personnes
  //  ayant le même problème restent deux constats ; une personne ayant deux
  //  problèmes distincts aussi.
  // ============================================================
  const einmal = (liste) => {
    const vu = new Set(), out = [];
    for (const it of liste) {
      const k = `${it.ebene}|${it.code}|${it.wer}|${it.text}`;
      if (vu.has(k)) continue;
      vu.add(k); out.push(it);
    }
    return out;
  };
  const [aE, bE, dE] = [einmal(a), einmal(b), einmal(d)];
  return { a: aE, b: bE, d: dE, erlaubt: aE.length === 0 && !ungeprueft, ...(ungeprueft ? { ungeprueft } : {}),
    zahlen: { a: aE.length, b: bE.length, d: dE.length } };
}

// ============================================================
//  E1 · U1.2 — LE CONTEXTE SE CHARGE UNE FOIS.
//
//  Risque n°11 du registre §8 : « le glisser-déposer rame et la saisie
//  s'efface ». Et le motif, qui n'est pas théorique dans cette maison :
//  la garde anti-écho de `storage.js:126-138` existe parce que des
//  relectures pendant la frappe EFFAÇAIENT LES CARACTÈRES QUE LES GENS
//  TAPAIENT. Un cockpit qui recalcule en permanence est, par nature, une
//  machine à relire.
//
//  D'où trois propriétés, et pas une de plus :
//   · le contexte est une VALEUR — gelée, sans fonction, sans promesse.
//     Rien dedans ne peut partir lire quoi que ce soit plus tard ;
//   · il porte ses INDEX, construits une fois. Sans eux, chaque personne
//     de chaque jour rebalayait tous les Anträge : sept jours × dix
//     personnes × N demandes, à chaque frappe ;
//   · l'index ne remplace pas la règle, il remplace le balayage. Le banc
//     F3 vérifie que les deux disent la même chose — un index qui peut
//     répondre autrement que le balayage est une deuxième règle qui
//     s'ignore, et les deux finiront par diverger.
// ============================================================
export function planungsKontext(roh) {
  const r = roh || {};
  const abw = new Map(), abwName = new Map(), sch = new Map();

  for (const a of (r.antraege || [])) {
    if (!a || !(a.typ === "urlaub" || a.typ === "krank" || a.typ === "abwesend") || !abwesenheitInKraft(a)) continue;
    // Doctrine U0.1 : l'identifiant d'abord, le nom pour les enregistrements
    // qui n'en portent pas (les anciens, et ceux saisis par téléphone).
    const id = clean(a.mitarbeiterId || a.maId);   // M10-B1 (04.12) : `maId` aussi, comme le balayage
    if (id) { if (!abw.has(id)) abw.set(id, []); abw.get(id).push(a); }
    else { const n = norm(a.name); if (!abwName.has(n)) abwName.set(n, []); abwName.get(n).push(a); }
  }
  for (const s of (r.schulungen || [])) {
    const id = clean(s && s.mitarbeiterId);
    if (!id) continue;
    if (!sch.has(id)) sch.set(id, []);
    sch.get(id).push(s);
  }

  return Object.freeze({
    stammdaten: r.stammdaten || { mitarbeiter: [] },
    maDokumente: r.maDokumente || [], dokumentTypen: r.dokumentTypen || [],
    maFunktionen: r.maFunktionen, antraege: r.antraege || [],
    schulungen: r.schulungen || [], verfuegbarkeit: r.verfuegbarkeit || {},
    // B3 : `null` = PAS LU, `[]` = lu et vide. Le repli « liste vide » faisait
    // dire « aucun titre » à un registre qui n'avait pas répondu.
    qualis: Array.isArray(r.qualis) ? r.qualis : null, arbzg: r.arbzg || {}, unterkuenfte: r.unterkuenfte || [],
    // U1.5 : les heures entrent LUES depuis leur source unique (`MaStunden`
    // les calcule via allEinsaetze + net). `null` = pas cablees, donc
    // `unbekannt` a l'ecran — jamais 0, qui dirait « il n'a pas travaille ».
    stunden: r.stunden == null ? null : r.stunden,
    stundenLage: r.stundenLage || null,
    // U4.3 : la matrice entre dans le contexte comme une VALEUR — donc
    // figee, sans promesse, incapable de partir lire quoi que ce soit
    // pendant un glisser-deposer. C'est la meme regle que le reste du
    // contexte (U1.2), et c'est elle qui rend « ne jamais geocoder pendant
    // la planification » VRAI plutot que promis.
    // `null` et `{}` ne disent PAS la meme chose : `null` = l'appelant n'a
    // pas cable les distances, le cockpit n'en parle pas ; `{}` = cable et
    // vide, donc il le DIT. Confondre les deux ferait taire un vrai trou.
    distanzMatrix: r.distanzMatrix || null,
    // Vague 3 F2 (30.11) · C37 §5.8 : l'ancienne fiche Fuhrpark (state:fuhrpark.fuehrerscheine), repli de
    // `fuehrerscheineSicht` quand la Verwaltung n'a pas de pièce — `befund` la lisait, personne ne la passait.
    // · C36 : la flotte et ses périodes (state:fuhrpark), pour le TÜV du véhicule du Fahrer. `null` = pas lue.
    fuehrerscheine: r.fuehrerscheine && typeof r.fuehrerscheine === "object" ? r.fuehrerscheine : null,
    fahrzeuge: Array.isArray(r.fahrzeuge) ? r.fahrzeuge : null,
    fahrzeugZuordnungen: Array.isArray(r.fahrzeugZuordnungen) ? r.fahrzeugZuordnungen : null,
    __index: Object.freeze({ abw, abwName, sch }),
  });
}

/** Le Befund de TOUTE une semaine, à partir du contexte SEUL.
 *  C'est la mesure du budget : si ceci dépasse 50 ms, le tiroir ne
 *  recalcule plus que la Schicht ouverte — et il le dit. */
export function wochenBefund(kontext, week) {
  const schichten = [];
  const zahlen = { a: 0, b: 0, d: 0 };
  const w = week || {}; const dop = [];
  (w.blocks || []).forEach((b, bi) => {
    if (!b) return;
    for (let d = 0; d < 7; d++) {
      const D = (b.days && b.days[d]) || {};
      const titel = (b.titles && (b.titles[d] || b.titles.find(Boolean))) || "";
      if (!(tagGeplant(D) || titel || tagNurMitPersonen(b, d))) continue;   // HOTFIX 1119 : idem (AUS : inchangé)
      const posten = (b.pers || [])
        .map((p) => (p && p.perDay && p.perDay[d]) || null)
        .filter((z) => z && (clean(z.gemeldet) || clean(z.abgerechnet)))
        .map((z) => ({ zelle: z, funktion: z.funktion }));
      if (!posten.length) continue;
      // S129-2 : l'adresse du Kasten part avec le brouillon — c'est elle qui
      // rend le besoin de lit mesurable, et sans elle la garde reste muette.
      const r = befund(kontext, { datum: dayDateVon(w.monday, d), tag: d, baustelle: titel,
        baustellenAdr: clean(b.addr), posten, woche: w, doppelt: (dop[d] = dop[d] || doppelteAmTag(kontext && kontext.stammdaten, w, d)) });
      schichten.push({ bi, tag: d, baustelle: titel, ...r });
      zahlen.a += r.zahlen.a; zahlen.b += r.zahlen.b; zahlen.d += r.zahlen.d;
    }
  });
  return { schichten, zahlen };
}

// Le lundi + n jours, sans dépendre de `lib/dates.js` (qui tire d'autres
// modules) : ce fichier reste pur et sans surprise à l'import.
function dayDateVon(monday, tag) {
  if (!monday) return null;
  // 16.10.2026 · BUGS-947 S126-2 — « 2026-08-17 » N'EST PAS MINUIT ICI.
  // `new Date("2026-08-17")` vaut minuit UTC, tandis que `setDate/getDate`
  // travaillent en heure LOCALE : dans un fuseau derriere UTC, le lundi lu
  // etait deja le dimanche, et tous les jours de la semaine glissaient d'un
  // cran. Meme porte que `isoVon` l.318-325, qui refuse deja de passer une
  // chaine ISO a `new Date`. Une date deja ecrite en ISO se construit depuis
  // ses morceaux, donc sans fuseau du tout.
  // 27.10.2026 · R3.3 — NUR der nackte Tag « AAAA-MM-JJ » (ohne Uhrzeit).
  // Der Plan speichert `monday` als Zeitstempel (`m.toISOString()`, Berlin:
  // « 2026-08-16T22:00:00.000Z » = Mo 17.08) : dessen erste zehn Zeichen
  // nennen den Sonntag. Ein Zeitstempel geht wie in `dayDate` ueber `new Date`.
  const iso = typeof monday === "string" ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(monday.trim()) : null;
  const m = iso
    ? new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]))
    : (monday instanceof Date ? new Date(monday) : new Date(monday));
  if (Number.isNaN(m.getTime())) return null;
  m.setDate(m.getDate() + tag);
  return m;
}

// ------------------------------------------------------------
//  U1.3 — CE QUE LE TIROIR DESSINE.
//
//  Le concept dit : « le tiroir dans App.jsx — appel + rendu SEULEMENT, pas
//  de logique métier dans le monolithe ». Pour que ce soit vrai et pas
//  seulement promis, c'est ICI que les sections sont formées, ordonnées et
//  regroupées. Si le monolithe devait grouper par personne ou décider de
//  l'ordre des couches, la logique y serait revenue par la porte de service.
//
//  L'ordre est fixe et il a un sens : ce qui EMPÊCHE d'abord, ce qui alerte
//  ensuite, ce qu'on ignore en dernier. Une couche vide ne produit pas de
//  section — un tiroir qui affiche trois titres vides apprend au lecteur à
//  ne plus le lire.
// ------------------------------------------------------------
export const EBENE_TITEL = {
  [EBENE.A]: "Nicht möglich",
  [EBENE.B]: "Hinweise",
  [EBENE.D]: "Datenlage",
};

export function befundAnsicht(b) {
  if (!b) return [];
  return [[EBENE.A, b.a], [EBENE.B, b.b], [EBENE.D, b.d]]
    .filter(([, liste]) => liste && liste.length)
    .map(([ebene, liste]) => ({
      ebene,
      titel: EBENE_TITEL[ebene],
      anzahl: liste.length,
      // groupé par personne : l'Einsatzleiter raisonne par homme, pas par
      // code. Deux constats sur le même homme se lisent ensemble.
      zeilen: [...new Map(liste.map((i) => [i.wer, null])).keys()].map((wer) => ({
        wer,
        punkte: liste.filter((i) => i.wer === wer).map((i) => ({
          // `zahl` : un constat agrege porte son COMPTE, et le compte est un
          // nombre — donc il traverse `tt` sans se faire traduire. C'est ce
          // qui permet a un libelle allemand de rester une chaine FIXE.
          code: i.code, text: i.text, fix: i.fix, zahl: i.zahl, grund: i.grund,
        })),
      })),
    }));
}

// ------------------------------------------------------------
//  U1.4 — LE BANDEAU COMPTE. IL NE POURCENTE PAS.
//
//  §6 étape 1 : « Planungsqualität en NOMBRES, jamais en pourcentages ;
//  chaque ligne clique vers la LISTE des Schichten concernées ». Et §17
//  donne la forme : « 11 Schichten nicht bewertbar: Adresse fehlt (7),
//  Schein nicht hinterlegt (4) — CETTE LISTE VAUT PLUS QUE L'OPTIMISATION,
//  c'est le plan de nettoyage des données. »
//
//  Pourquoi jamais de pourcentage : « 92 % de qualité » ne dit à personne
//  quelle Schicht réparer. Un pourcentage se contemple, un nombre de
//  Schichten se corrige. Et il ment par construction — 92 % sur huit
//  Schichten et 92 % sur deux cents ne demandent pas le même après-midi.
//
//  On compte des SCHICHTEN, pas des constats : deux hommes sans adresse sur
//  la même Schicht font UNE Schicht à réparer. Le planificateur ouvre un
//  écran, pas deux.
// ------------------------------------------------------------
export function qualitaetsZeilen(wb) {
  const schichten = (wb && wb.schichten) || [];
  const rang = { [EBENE.A]: 0, [EBENE.B]: 1, [EBENE.D]: 2 };
  const proCode = new Map();

  for (const s of schichten) {
    const gesperrt = new Set((s.a || []).map((it) => it.text));   // A1 23.12 : ce qui EMPÊCHE ne se redit pas en avertissement pour la même Schicht (« SiPo-Schein » comptait deux fois)
    for (const [ebene, liste] of [[EBENE.A, s.a], [EBENE.B, s.b], [EBENE.D, s.d]]) {
      for (const it of (liste || [])) {
        if (ebene !== EBENE.A && gesperrt.has(it.text)) continue;
        // REVUE E1 : grouper par CODE SEUL fusionnait tous les verrous
        // documents sous une seule etiquette. Ils partagent le code
        // « dokument » mais portent chacun le NOM de leur certificat : deux
        // Schichten bloquees par un BUEP et une par un ATWS s'affichaient
        // « 3 × BÜP-Schein », et le bandeau disait de renouveler le mauvais
        // titre. Son interet entier est de dire QUOI reparer.
        const schluesselCode = `${it.code}|${it.text}`;
        if (!proCode.has(schluesselCode)) {
          proCode.set(schluesselCode, { ebene, code: it.code, text: it.text, fix: it.fix, schichten: [], __vu: new Set() });
        }
        const z = proCode.get(schluesselCode);
        // dédoublonnage par Schicht : c'est l'unité de réparation
        const schluessel = `${s.bi}:${s.tag}`;
        if (z.__vu.has(schluessel)) continue;
        z.__vu.add(schluessel);
        z.schichten.push({ bi: s.bi, tag: s.tag, baustelle: s.baustelle });
      }
    }
  }

  return [...proCode.values()]
    .map((z) => ({ ebene: z.ebene, code: z.code, text: z.text, fix: z.fix,
      schichten: z.schichten, anzahl: z.schichten.length }))
    .filter((z) => z.anzahl > 0)          // on ne félicite pas : zéro = pas de ligne
    .sort((a, b) => (rang[a.ebene] - rang[b.ebene]) || (b.anzahl - a.anzahl));
}

// ------------------------------------------------------------
//  U1.5 — « MEINE ANGABEN » : SES FAITS, JAMAIS SON RANG.
//
//  §7 D3, verbatim : « Ce qu'il voit — SES FAITS : ses Scheine et leurs
//  dates d'expiration, son adresse de départ, ses déclarations de
//  disponibilité, ses heures, ses absences validées. Rien de comparatif. »
//  Et : « Ce qu'il ne voit pas : le score agrégé, son rang parmi les
//  candidats, la note 0-100, et tout ce qui le situe par rapport à un
//  collègue. »
//
//  Pourquoi cet écran existe : le blocage n°1 du concept, c'est la donnée
//  manquante — et les seules personnes capables de la réparer à grande
//  échelle sont les Mitarbeiter eux-mêmes. Leur montrer LEURS trous est le
//  programme de qualité le moins cher qui existe, et il n'a aucun effet de
//  bord social : « un homme qui apprend que son ATWS expire le 24.08
//  n'apprend rien sur son voisin ».
//
//  Cette fonction ne reçoit JAMAIS `noten` et ne calcule aucun classement.
//  Le verrou serveur `noteSichtbar()` n'est pas touché : la campagne
//  n'ouvre aucune voie de fuite nouvelle. La garantie ne tient pas à une
//  promesse mais à ce qui n'est pas écrit ici.
// ------------------------------------------------------------
export function meineAngaben(kontext, ma, { heute = new Date() } = {}) {
  const k = kontext || {};
  if (!ma) return { name: "", adresse: "", scheine: [], abwesenheiten: [], luecken: [], unvollstaendig: 0 };

  const iso = isoVon(heute);
  const id = slug(ma.name);

  // REVUE E1 : `qualis` est clee par `slug(nom)`. Deux homonymes ont le
  // MEME slug — chacun recevait donc l'union des deux dossiers : l'un se
  // voyait reprocher un titre perime qu'il n'a jamais eu, l'autre voyait le
  // sien attribue a un collegue. C'est la famille du n152, et cela casse la
  // promesse D3 « rien de comparatif » : un homme voyait les donnees d'un
  // autre. Tant que les qualis ne portent pas d'identifiant, on n'attribue
  // RIEN quand le nom est partage — et on le dit.
  const nameGeteilt = maSuchen(k.stammdaten, ma.name).length > 1;

  // DÉFAUT n°155, mesuré le 14.08 — LES SCHEINE S'ÉCRIVENT AVEC UNE CLÉ QUE
  // PERSONNE NE LIT.
  //
  // Les DEUX points de saisie écrivent l'identifiant réel :
  //   ZertPflege (Disposition) : maId = sd.mitarbeiter[x].id
  //   addQuali   (Mitarbeiter) : maId = me.id
  // Les TROIS lecteurs lisent un slug de nom :
  //   expiredCerts · qualifikationFuer · meineAngaben  ->  slug(name)
  //
  // Mesure sur les 69 Mitarbeiter de production : 64 ont `id === slug(nom)`
  // — d'anciennes fiches dont l'identifiant EST le slug, donc ça tombe juste
  // par accident. Les 5 autres ont un identifiant aleatoire (`6so0i53`,
  // `qj97n7h`…), le format des fiches recentes — dont DEUX vraies personnes,
  // Mitarbeiter 13 et Danel. Toute fiche creee desormais tombera du mauvais
  // cote : le defaut s'aggrave avec le temps, il ne se resorbe pas.
  //
  // Ici on accepte les DEUX cles — l'identifiant d'abord, le slug ensuite
  // (doctrine U0.1). Ce n'est pas la reparation de fond : `expiredCerts` et
  // `qualifikationFuer` restent aveugles pour ces gens, et c'est un chantier
  // de 11 sites d'appel. Fait mesure qui le rend abordable : `state:qualis`
  // est VIDE en production — aucune donnee a migrer, seulement du code.
  // B3 : registre non lu = AUCUNE pièce attribuée ET une ligne qui le dit
  // (plus bas), jamais « aucun titre ». `[]` ici garde la forme pour l'écran.
  const scheineGelesen = Array.isArray(k.qualis);
  const scheine = (nameGeteilt || !scheineGelesen) ? [] : k.qualis
    .filter((q) => q && (q.maId === ma.id || q.maId === id))
    .map((q) => ({
      name: q.name || "Zertifikat",
      ablauf: q.ablauf || "",
      abgelaufen: !!(q.ablauf && iso && String(q.ablauf) < iso),
    }));

  // Ses absences validées — les SIENNES, jamais celles d'un autre.
  //
  // 16.10.2026 · BUGS-947 S126-3 — LE GARDE DES HOMONYMES VALAIT POUR LES
  // SCHEINE, PAS POUR LES ABSENCES. Juste au-dessus, `nameGeteilt` fait rendre
  // `[]` plutôt que d'attribuer le certificat d'un homonyme ; ici, un Antrag
  // SANS `mitarbeiterId` était rapproché par le NOM SEUL, sans ce garde. Deux
  // personnes du même nom voyaient donc chacune les congés et les maladies de
  // l'autre — une donnée de santé montrée à qui n'y a aucun droit, et un
  // planificateur qui croit l'homme en congé quand il est au chantier.
  // Même doctrine que les Scheine : un identifiant répond, un nom partagé se
  // tait, et la lacune PERSON_UNKLAR plus bas dit déjà pourquoi.
  const abwesenheiten = (k.antraege || [])
    .filter((a) => a && (a.typ === "urlaub" || a.typ === "krank" || a.typ === "abwesend") && abwesenheitInKraft(a)
      && (clean(a.mitarbeiterId || a.maId)   // M10-B1 (04.12) : `maId` aussi
        ? clean(a.mitarbeiterId || a.maId) === ma.id
        : (!nameGeteilt && norm(a.name) === norm(ma.name))))
    .map((a) => ({ art: a.typ === "krank" ? "Krank" : a.typ === "abwesend" ? "Abwesend" : "Urlaub genehmigt", von: a.von, bis: a.bis || a.von }));

  const adresse = clean(ma.start);

  // Ses trous, nommés, avec leur réparation. Rien d'autre.
  const luecken = [];
  if (nameGeteilt) {
    luecken.push({ code: HINWEIS.PERSON_UNKLAR, text: "Mehrere Mitarbeiter mit diesem Namen",
      fix: REPARATUR[HINWEIS.PERSON_UNKLAR] });
  }
  if (!adresse) {
    luecken.push({ code: HINWEIS.KEINE_ADRESSE, text: "Keine Startadresse hinterlegt",
      fix: REPARATUR[HINWEIS.KEINE_ADRESSE] });
  }
  for (const s of scheine.filter((x) => x.abgelaufen && !scheine.some((y) => !y.abgelaufen && norm(y.name) === norm(x.name)))) {   // 11.11 (audit F6) : règle du 27.10 (expiredCerts) — un Schein renouvelé n'est plus une lacune
    luecken.push({ code: HINWEIS.ZERTIFIKAT, text: s.name, ablauf: s.ablauf,
      fix: REPARATUR[HINWEIS.ZERTIFIKAT] });
  }
  // B3 : le registre n'a pas répondu. La ligne est une LÜCKE de lecture, pas
  // de la personne : elle ne compte pas dans `unvollstaendig` (ci-dessous),
  // sinon l'homme se verrait reprocher une fiche « incomplète » pour une
  // requête qui n'est pas revenue.
  const ungelesen = !scheineGelesen && !nameGeteilt;
  if (ungelesen) {
    luecken.push({ code: HINWEIS.QUALIS_UNGELESEN, text: "Nachweise noch nicht gelesen",
      fix: REPARATUR[HINWEIS.QUALIS_UNGELESEN], ungelesen: true });
  }

  // Ses jours declares — « frei / veut travailler / pas disponible ». C'est
  // un FAIT le concernant, et le seul de cette liste qu'il pilote lui-meme.
  const vTage = (k.verfuegbarkeit || {})[ma.id] || {};
  const verfuegbarTage = Object.entries(vTage)
    // 16.10.2026 · BUGS-947 S126-4 — SANS AUJOURD'HUI, AUCUN JOUR N'EST « A
    // VENIR ». `isoVon` rend "" pour un `heute` illisible (l.318-325), et
    // `tag >= ""` est VRAI pour toute chaine : la liste des jours declares
    // partait alors depuis le debut des temps, et l'homme voyait ses conges de
    // mars comme des jours a venir. Sans repere, on ne dit rien — la meme
    // doctrine que partout ici.
    .filter(([tag, v]) => !!iso && tag >= iso && (v === "plus" || v === "nein"))
    .map(([tag, v]) => ({ tag, wunsch: v === "plus" }))
    .sort((a, b) => (a.tag < b.tag ? -1 : 1));

  // Ses heures : LUES, jamais recalculees ici. `MaStunden` les tient deja
  // (allEinsaetze + net) ; en refaire le calcul creerait deux implementations
  // d'une meme regle — la famille fermee en U0.2. Absentes, elles valent
  // `unbekannt` et JAMAIS 0 : un zero dirait « il n'a pas travaille ».
  const stunden = k.stunden == null
    ? { wert: null, lage: LAGE.UNBEKANNT }
    : { wert: +k.stunden, lage: k.stundenLage || LAGE.BERECHNET };

  return {
    name: clean(ma.name),
    adresse, scheine, scheineGelesen, abwesenheiten,
    verfuegbarkeit: vTage,
    verfuegbarTage,
    stunden,
    luecken, unvollstaendig: luecken.filter((l) => !l.ungelesen).length,
  };
}

// ------------------------------------------------------------
//  E2 · U2.1 — LE SCORE REND SES CONTRIBUTIONS.
//
//  Constat ① du concept : « l'assistant existe déjà, et il est bon […] un
//  score pondéré nommé, et un rapport de transparence. Beaucoup de ce que
//  demande le §2 est là ; **il est enfermé dans un scalaire**. »
//
//  Et D4-③ : « tout classement est explicable en faits. Une recommandation
//  qu'on ne peut pas expliquer six mois plus tard est indéfendable devant
//  n'importe qui — Betriebsrat, salarié, ou soi-même. »
//
//  Cette fonction ouvre la boîte : chaque terme devient une contribution
//  NOMMÉE, avec sa valeur brute, son poids et son produit. Elle ne change
//  AUCUN poids — c'est U2.2 qui applique D1. Un refactoring qui déplacerait
//  les chiffres en même temps que la structure ne se relirait pas : on ne
//  saurait plus si un classement a bougé pour la forme ou pour le fond.
//
//  Une contribution nulle reste PRÉSENTE et vaut 0. Un terme qui disparaît
//  quand il ne joue pas rend le total inexplicable : le lecteur ne sait plus
//  s'il valait zéro ou s'il n'a pas été calculé.
// ------------------------------------------------------------
export function scoreBeitraege(name, ctx = {}, opt = {}) {
  // `noten` n est plus lu ici non plus — meme raison qu en face.
  const { sd = {}, monatsMinuten = {}, wochenMinuten = {},
    qualis = null, arbzg = {}, verfuegbar = () => "" } = ctx;
  // E7 branchee : meme surcharge que `kandidatScore`, meme defaut. Les deux
  // implementations doivent rester d accord — u2-1 F7 le verifie sur sept
  // formes d options.
  const { datum = null, tag = null, funktion = null, adresse = null,
    gewichte = null, bereitsGeplant = false } = opt;
  const G = gewichte || GEWICHT;

  const m = maByName(sd, name);
  // DETTE 4 / D1 BASCULEE — meme regle que `kandidatScore`, meme source.
  // L etoile manuelle quitte le score ; la note evenementielle la remplace,
  // sous la regle de couverture de U2.3 (calculee par l appelant, parce
  // qu elle depend du groupe compare). V1 (07.11.2026) : celle de la fonction quand le
  // contexte la sait — la MEME lecture que kandidatScore.
  const zuv = zuverlaessigkeitFuer(ctx, funktion);
  const notenWert = (zuv && zuv.aktiv && m)
    ? (zuv.werte && zuv.werte[m.id] != null ? zuv.werte[m.id] : zuv.median)
    : null;
  // E2b (décision 43) : le coût se chiffre au barème du JOUR proposé (`datum`),
  // le même que la paie lira pour cette Schicht ; sans jour, le barème reçu.
  const satz = m ? rateFor(sd, m.id, funktion, datum) : 0;
  // n°321 : la BEGRÜNDUNG doit lire exactement ce que lit le SCORE. Ces trois
  // cartes sont posées sous le nom normalisé (`arbzgMap`, `weekAuslastung`) —
  // les demander sous le nom brut des Stammdaten ferait dire à l'écran
  // « charge 0 h » pour un homme qui travaille.
  const nk = namensSchluessel(name);
  const wl = monatsMinuten[nk] || 0;
  const wh = wochenMinuten[nk] || 0;
  // V2 (07.11.2026, n°321) : la proximité du SCORE — la route mesurée de la matrice d'abord, le
  // code postal sinon (planungsAssistent naeheStufe). Avant : le code postal seul, donc « fern −8 »
  // expliqué pour un candidat classé « nah +40 ».
  const stufe = adresse ? naeheStufe(ctx, (m && m.start) || "", adresse) : "";
  const nh = adresse ? (NAEHE_BONUS[stufe] || 0) : 0;
  const exp = datum ? expiredCerts(qualis, name, datum, m && m.id).length : 0;
  const az = tag != null ? arbzgHinweise(arbzg, name, tag).length : 0;
  const scheinStand = qualifikationFuer(qualis, name, funktion, datum, m && m.id);

  // L'ORDRE EST FIXE : on compare deux candidats ligne a ligne.
  const beitraege = [
    { code: "willArbeiten", text: "Hat sich gemeldet", wert: verfuegbar(name) || "",
      gewicht: G.willArbeiten,
      punkte: verfuegbar(name) === "plus" ? G.willArbeiten : 0 },
    { code: "schein", text: "Schein für die Funktion", wert: scheinStand,
      gewicht: SCHEIN_GEWICHT[scheinStand] || 0, punkte: SCHEIN_GEWICHT[scheinStand] || 0 },
    { code: "naehe", text: "Nähe zur Baustelle", wert: stufe || "",
      gewicht: nh, punkte: nh },
    // La ligne reste PRESENTE meme eteinte : un terme qui disparait quand il
    // ne joue pas rend le total inexplicable (U2.1 F5). Elle dit alors
    // pourquoi elle vaut zero.
    { code: "note", text: "Leistungsnote", wert: notenWert,
      gewicht: NOTE_GEWICHT_PRO_PUNKT,
      punkte: notenWert == null ? 0 : notenBeitrag(notenWert),
      grund: notenWert == null
        ? (zuv ? ABDECKUNG_AUS_TEXT : "Zuverlässigkeit nicht berücksichtigt") : "" },
    { code: "satz", text: "Stundensatz", wert: satz, gewicht: G.satz,
      punkte: satz * G.satz },
    { code: "monatsLast", text: "Minuten im Monat", wert: wl, gewicht: G.monatsLast,
      punkte: wl * G.monatsLast },
    { code: "zertifikat", text: "Abgelaufene Zertifikate", wert: exp,
      gewicht: G.zertifikatExpiriert, punkte: exp * G.zertifikatExpiriert },
    { code: "arbzg", text: "Arbeitszeit-Hinweise", wert: az, gewicht: G.arbzgWarnung,
      punkte: az * G.arbzgWarnung },
    // Le plafond fait partie de la regle : on montre le produit RETENU,
    // sinon la somme ne retomberait pas sur le scalaire.
    { code: "wochenLast", text: "Minuten in der Woche", wert: wh, gewicht: G.wochenLast,
      punkte: Math.max(G.wochenLastMax, wh * G.wochenLast) },
  ];

  if (bereitsGeplant && +G.bereitsGeplant) {
    beitraege.push({ code: "bereitsGeplant", text: "Bereits eingeplant",
      wert: true, gewicht: +G.bereitsGeplant, punkte: +G.bereitsGeplant });
  }
  return { name, beitraege, gesamt: beitraege.reduce((s, x) => s + x.punkte, 0) };
}

// ------------------------------------------------------------
//  E2 · U2.2 — D1 APPLIQUÉE : LA NOTE QUI PILOTE LA PLANIFICATION.
//
//  Constat ⑥ : « il y a DEUX notes, et l'assistant lit la mauvaise ».
//  L'assistant score avec `stammdaten.noten[maId]` — l'★ manuelle 0–5,
//  pondérée × 8 — pendant que le module Notation tient une note 0–100
//  événementielle, réversible, transparente au sens de l'art. 22.
//
//  D1 tranche : la dimension « Arbeitsqualität » devient
//  `zuverlaessigkeitWert()`. L'★ SORT DU SCORE et devient un événement.
//
//  ① NE PAS CONVERTIR LE PASSÉ. « Traduire un ★ 3,5/5 en delta sur 100
//     serait un chiffre inventé attaché au nom d'une personne. » Il n'existe
//     donc AUCUNE fonction de conversion dans ce fichier — c'est une absence
//     délibérée, pas un oubli. Les ★ restent lisibles, marquées
//     « alte Bewertung (bis 14.08.2026) », et cessent de peser.
//
//  ② GARDER L'AMPLITUDE. 0–5 × 8 = 40 points d'écart maximum aujourd'hui.
//     Donc 0,4 point par point de note : 100 → +40, 60 → +24.
//     Effet assumé, et le concept l'écrit : « la note devient moins
//     décisive — et c'est correct : une note construite sur des faits doit
//     peser MOINS qu'une opinion, pas plus, parce qu'elle ne prétend plus
//     résumer quelqu'un. »
//
//  ③ L'ABSENCE DE NOTE NE DOIT JAMAIS DEVENIR UN MÉRITE. `zuverlaessigkeitWert`
//     part de 100 : sans événement, celui dont on n'a rien enregistré passe
//     DEVANT celui qui a un incident documenté. Le danger est réel et il est
//     mesuré par le banc F5. **Il n'est PAS fermé ici** — la règle de
//     couverture qui l'annule est U2.3. Le nommer sans le refermer serait
//     malhonnête ; le refermer ici, hors de son unité, le rendrait
//     introuvable.
// ------------------------------------------------------------

/** 0,4 point de score par point de note — l'amplitude d'hier, au point près.
 *  Ce nombre n'est pas un réglage : c'est la conversion qui garantit qu'aucun
 *  classement ne bascule le jour de la bascule. */
export const NOTE_GEWICHT_PRO_PUNKT = 0.4;

/** La date à partir de laquelle les ★ cessent de peser. Elles restent
 *  lisibles sous cette étiquette — on ne réécrit pas le passé, on le date. */
export const ALT_BEWERTUNG_STICHTAG = "2026-08-14";
export const ALT_BEWERTUNG_LABEL = "alte Bewertung (bis 14.08.2026)";

/** La contribution de la note au score. Une note absente vaut la note de
 *  départ — pas zéro : `zuverlaessigkeitWert` part de 100 et un dossier
 *  vierge n'est pas un mauvais dossier. C'est précisément ce qui rend la
 *  garde ③ nécessaire, et U2.3 la posera. */
export function notenBeitrag(note) {
  const n = note == null || !Number.isFinite(Number(note)) ? 100 : Number(note);
  return Math.max(0, Math.min(100, n)) * NOTE_GEWICHT_PRO_PUNKT;
}

// ------------------------------------------------------------
//  E2 · U2.3 — LA RÈGLE DE COUVERTURE. GARDE G2.
//
//  D1-③ : « `zuverlaessigkeitWert` part de 100. Sans événement, tout le
//  monde est à 100 — donc celui dont on n'a rien enregistré passerait DEVANT
//  celui qui a un incident documenté. C'est le retournement le plus
//  dangereux de toute cette refonte : ne rien savoir de quelqu'un
//  deviendrait un avantage. »
//
//  La règle n'est pas inventée pour l'occasion : c'est la garde déjà écrite
//  pour les Scheine (`planungsAssistent.js:72-79`) — « si personne n'a le
//  titre enregistré, on garde tout le monde et on dit que le fichier est
//  muet ». Même situation, même réponse : **quand la donnée est trop rare
//  pour départager, on ne départage pas, et on l'annonce.**
//
//  Pourquoi la MÉDIANE et pas 100, ni 0 :
//   · 100 ferait de l'ignorance un mérite — le danger lui-même ;
//   · 0 ferait de l'ignorance une faute, ce qui est aussi faux et bien plus
//     injuste : personne ne choisit de n'avoir aucun dossier ;
//   · la médiane place l'inconnu AU MILIEU du groupe comparé. C'est la seule
//     position qui n'affirme rien — ni mérite, ni reproche.
// ------------------------------------------------------------
export const ABDECKUNG_SCHWELLE = 0.5;
export const ABDECKUNG_AUS_TEXT = "Zuverlässigkeit nicht berücksichtigt";
export const ABDECKUNG_UNBEKANNT = "unbekannt";

const median = (zahlen) => {
  const a = [...zahlen].sort((x, y) => x - y);
  if (!a.length) return null;
  const m = Math.floor(a.length / 2);
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
};

/** La dimension « fiabilité » pour UNE comparaison.
 *  `kandidaten` : [{ maId, ereignisse }] — les événements de notation de
 *  chacun, tels que le module Notation les tient.
 *  Rend `{aktiv, mitDaten, ohneDaten, gesamt, text, werte:Map}` — et `werte`
 *  marque chaque inconnu comme tel. */
export function zuverlaessigkeitsDimension(kandidaten) {
  const liste = (kandidaten || []).filter((k) => k && k.maId);
  const gesamt = liste.length;
  const mit = liste.filter((k) => (k.ereignisse || []).length > 0);
  const mitDaten = mit.length;
  const ohneDaten = gesamt - mitDaten;

  const werte = new Map();
  // Une comparaison sans candidat ne compare rien : dimension éteinte, et
  // ce n'est pas une exception.
  const aktiv = gesamt > 0 && (mitDaten / gesamt) >= ABDECKUNG_SCHWELLE;

  if (!aktiv) {
    for (const k of liste) werte.set(k.maId, { wert: null, unbekannt: true });
    return { aktiv, mitDaten, ohneDaten, gesamt, werte,
      text: gesamt ? ABDECKUNG_AUS_TEXT : "" };
  }

  const bekannt = mit.map((k) => zuverlaessigkeitWert(k.ereignisse));
  const mitte = median(bekannt);
  liste.forEach((k, i) => {
    const hat = (k.ereignisse || []).length > 0;
    werte.set(k.maId, hat
      ? { wert: zuverlaessigkeitWert(k.ereignisse), unbekannt: false }
      // JAMAIS 100 : la médiane du groupe comparé, qui n'affirme rien.
      : { wert: mitte, unbekannt: true });
    void i;
  });

  return { aktiv, mitDaten, ohneDaten, gesamt, werte, text: "" };
}

// ------------------------------------------------------------
//  E2 · U2.4 — LA BASCULE MESURÉE AVANT D'ÊTRE FAITE.
//
//  D1-④ : « afficher les deux classements côte à côte et regarder où ils
//  divergent. S'ils divergent partout, ce n'est pas le nouveau qui est
//  faux : c'est que l'ancien pilotait la maison depuis des mois. »
//
//  MESURE DU 14.08 SUR LA PRODUCTION — 69 Mitarbeiter :
//    ★ anciennes renseignées ....... 0   (couverture 0 %)
//    événements de notation ........ 3   (couverture 4,3 %)
//  Donc la divergence est NULLE, et le motif n'est pas la concordance :
//  **ni l'une ni l'autre note ne pilote quoi que ce soit**. Le poids
//  `GEWICHT.note = 8` multiplie zéro pour tout le monde depuis toujours.
//
//  Cette fonction rend la mesure REPRODUCTIBLE. Elle ne bascule rien par
//  elle-même : elle compare, et c'est un humain qui lit.
// ------------------------------------------------------------
export function bascheVergleich(kandidaten, { alteNoten = {} } = {}) {
  const liste = (kandidaten || []).filter((k) => k && k.maId);
  const dim = zuverlaessigkeitsDimension(liste);

  const zeilen = liste.map((k) => {
    // ANCIEN : ★ 0–5 × 8. Une ★ absente vaut 0 — c'est le comportement
    // d'aujourd'hui, et c'est précisément ce qui le rend inerte.
    const stern = Number(alteNoten[k.maId] || 0);
    const altPunkte = stern * GEWICHT.note;
    // NOUVEAU : note 0–100 × 0,4, éteinte si la couverture est trop faible.
    const w = dim.werte.get(k.maId);
    const neuPunkte = dim.aktiv && w && w.wert != null ? notenBeitrag(w.wert) : 0;
    return { maId: k.maId, stern, altPunkte, neuPunkte,
      unbekannt: !!(w && w.unbekannt), differenz: +(neuPunkte - altPunkte).toFixed(2) };
  });

  const rang = (feld) => [...zeilen].sort((a, b) => b[feld] - a[feld]).map((z) => z.maId);
  const altRang = rang("altPunkte");
  const neuRang = rang("neuPunkte");
  const platzwechsel = altRang.filter((id, i) => neuRang[i] !== id).length;

  return {
    zeilen, altRang, neuRang, platzwechsel,
    dimensionAktiv: dim.aktiv, abdeckung: { mitDaten: dim.mitDaten, gesamt: dim.gesamt },
    // Le fait qui explique tout le reste : combien de gens portent une note
    // dans CHAQUE système. Sans ces deux nombres, une divergence de 0 se lit
    // « tout va bien » alors qu'elle veut dire « rien ne pilote ».
    alteNotenGesetzt: liste.filter((k) => Number(alteNoten[k.maId] || 0) > 0).length,
  };
}

// La cellule vide, en un seul endroit. Elle était écrite à la main dans six
// fichiers ; deux d'entre eux servent à EFFACER une case (`delP`, « Tag
// leeren ») et auraient laissé l'identifiant derrière eux — une case sans
// nom qui désigne encore quelqu'un. Un champ nouveau ne doit pas obliger à
// retrouver six littéraux.
export const leereZelle = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "", maId: "", abMaId: "", zweitfunktion: "" });
export const leereZeile = () => ({ perDay: Array(7).fill(null).map(() => leereZelle()) });

// ------------------------------------------------------------
//  R08/A6 (03.09.2026) — QUAND UNE LIGNE DE PERSONNEL PARAIT-ELLE ?
//
//  `b.pers` est COMMUN aux sept jours : chaque ligne porte sept cellules.
//  L'ecran d'un jour ne doit donc montrer que les lignes qui ont quelque
//  chose CE jour-la, sinon lundi afficherait l'equipe de toute la semaine.
//  C'est ce filtre qui vivait inline dans App.jsx.
//
//  CE QU'IL LUI MANQUAIT : le poste que le planificateur VIENT d'ouvrir.
//  Depuis Q25 (le poste ouvert n'herite plus de « 100 SI »), la cellule neuve
//  est entierement vide — le filtre la rejetait, et « + Mitarbeiter » ne
//  produisait plus rien a l'ecran : aucun champ ou taper un nom, la porte du
//  planning close. Mesure en production, R08-A6-REPETITION.json du 03.09.
//
//  Un poste ouvert est un fait de l'ECRAN, pas une donnee de plus : il ne
//  s'ecrit pas dans la semaine (rien ne doit ressusciter les lignes fantomes
//  comptees par K-0079), il vit tant que l'ecran le montre.
export const zeileSichtbarAmTag = (zelle, frischGeoeffnet = false) =>
  !!(frischGeoeffnet
    || (zelle && (clean(zelle.gemeldet) || clean(zelle.abgerechnet) || clean(zelle.funktion))));

// ============================================================
//  05.09.2026 · S33 — LA BRANCHE WOCHENPLAN DE LA CASCADE DE L'AUSTRITT.
//
//  CE QUE LE SCÉNARIO EXIGE (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md, S33,
//  tableau d'impact, verbatim) :
//
//    | Wochenplan | trois cases vidées, les autres intactes |
//      Kasten B-A2-03, KW40 | Lu/Ma/Me vides ; Do/Fr des autres inchangés |
//
//  et, au Verlauf : « une entrée par conséquence, jamais une seule ligne
//  fourre-tout … `aus_schicht_entfernt` ×3 ».
//
//  CE QUE LE CORRECTEUR DE S33 A RENDU EN `offen`, mot pour mot
//  (docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-04/33.fix.json) :
//
//    « la branche WOCHENPLAN … n'existe toujours pas. Le plan vit dans
//      l'etat de App.jsx … et non dans un repository de module : y toucher
//      demande une porte propre cote einsatzsteuerung, pas un Edit dans le
//      composant. C'est le prochain morceau de S33. »
//
//  VOICI CETTE PORTE. Elle est PURE : elle ne mute rien, elle ne lit aucun
//  magasin, elle RÉPOND. L'écran applique et trace — comme `zellenEntscheidung`
//  répond pour la pose d'un nom et laisse `setP` écrire.
//
//  LES TROIS RÈGLES, ET AUCUNE N'EST NOUVELLE :
//
//   ① LE PASSÉ NE S'EFFACE PAS. « 62,50 h déjà travaillées en septembre »
//      doivent survivre au départ — S33 le dit, et S34 en fait tout son
//      sujet (« la ligne orpheline garde son nom et son montant »). Seules
//      les cases APRÈS le Stichtag partent. C'est exactement la doctrine de
//      la branche Unterkunft, écrite le même jour : « le lit se libère À LA
//      DATE ». Le jour du départ lui-même reste à l'homme : il l'a travaillé.
//
//   ② LE POSTE RESTE OUVERT, la personne s'en va. La `funktion` de la case
//      n'est pas effacée : l'Einsatzleitung doit VOIR ce qu'il y a à
//      repourvoir. C'est mot pour mot ce que `dupB` fait déjà quand la porte
//      écarte un nom (App.jsx : « la duplication ne doit pas effacer le
//      travail à faire, seulement le nom que la porte refuse »).
//
//   ③ LA COLONNE `abgerechnet` NE SE TOUCHE PAS. C'est la personne
//      FACTURÉE, un fait d'argent déjà arrêté (`weekEinsaetze` : « abgerechnet
//      prime sur gemeldet »). Un départ ne réécrit pas une facture. Elle est
//      RAPPORTÉE (`abgerechnet`) pour que l'écran puisse la montrer, jamais
//      vidée.
//
//  L'IDENTITÉ SE LIT PAR L'IDENTIFIANT D'ABORD (`maId`), le nom ensuite
//  (`gleicherName`, n°319/320) : chez deux homonymes, le départ de l'un ne
//  doit pas vider les cases de l'autre.
// ============================================================
/** Le libellé du motif — un seul mot pour un seul fait, cité par la trace
 *  et par la cellule vidée. */
export const AUSTRITT_PLAN_GRUND = "Mitarbeiter wurde aus dem Datencenter entfernt";

/** Ce qu'un Austritt emporte au Wochenplan, et ce qu'il laisse.
 *
 *  `weeks`      les semaines DÉPLIÉES (forme `unpackWeek`).
 *  `name`/`maId` la personne qui part — l'identifiant prime.
 *  `stichtag`   jour du départ, `YYYY-MM-DD` ; les cases de CE jour et
 *               d'avant restent. Sans lui, RIEN n'est retiré : on ne vide
 *               pas un plan sur une date qu'on ne connaît pas.
 *  `gesperrt`   `(isoTag) => bool` — un mois clos ne se touche jamais.
 *
 *  Rendu : `{ entfernen, behalten, gesperrt }`, chaque entrée nommant sa
 *  semaine, son Kasten, son jour, sa ligne, sa Baustelle et sa fonction —
 *  de quoi écrire UNE ligne de Verlauf par conséquence. */
export function austrittSchichten(weeks, { name = "", maId = "", stichtag = "",
  gesperrt = () => false } = {}) {
  const out = { entfernen: [], behalten: [], gesperrt: [] };
  const id = clean(maId);
  const nm = clean(name);
  const tag0 = String(stichtag || "").slice(0, 10);
  if ((!id && !nm) || !/^\d{4}-\d{2}-\d{2}$/.test(tag0)) return out;
  for (const w of weeks || []) {
    if (!w || !Array.isArray(w.blocks)) continue;
    w.blocks.forEach((b, block) => {
      if (!b || !Array.isArray(b.pers)) return;
      b.pers.forEach((p, pi) => {
        const perDay = (p && p.perDay) || [];
        for (let tag = 0; tag < perDay.length; tag++) {
          const z = perDay[tag];
          if (!z) continue;
          // L'identifiant tranche ; le nom ne sert QUE si la case n'en porte
          // aucun (les cellules écrites avant que `maId` n'existe).
          // Wortlaut 378 (07.10.2026) : l'homme parti se cherche dans les
          // DEUX colonnes, « gemeldet als » ET « abgerechnet als ».
          const istEr = (feldName, feldId) => {
            if (!clean(z[feldName])) return false;
            const zid = clean(z[feldId]);
            return id && zid ? zid === id : (!zid && !!nm && gleicherName(z[feldName], nm));
          };
          const spalten = [];
          if (istEr("gemeldet", "maId")) spalten.push("gemeldet");
          if (istEr("abgerechnet", "abMaId")) spalten.push("abgerechnet");
          if (!spalten.length) continue;
          const d = dayDateVon(w.monday, tag);
          const datum = d ? new Date(d.getTime() - d.getTimezoneOffset() * 60000)
            .toISOString().slice(0, 10) : "";
          const eintrag = { weekTag: w.tag || "", block, tag, pi, datum,
            baustelle: clean((b.titles || [])[tag]) || clean((b.titles || []).find(Boolean)) || "—",
            funktion: clean(z.funktion) || null,
            name: clean(spalten[0] === "gemeldet" ? z.gemeldet : z.abgerechnet),
            // ③ (revu le 07.10.2026, Wortlaut 378) : la colonne
            // « abgerechnet als » est vidée elle aussi quand elle porte
            // l'homme parti, mais seulement APRÈS le Stichtag, sur des cases
            // que personne n'a encore travaillées ni facturées. Le jour du
            // départ et ceux d'avant restent intacts (`behalten`).
            spalten,
            abgerechnet: clean(z.abgerechnet) || null };
          if (!datum || datum <= tag0) { out.behalten.push(eintrag); continue; }
          if (gesperrt(datum)) { out.gesperrt.push(eintrag); continue; }
          out.entfernen.push(eintrag);
        }
      });
    });
  }
  return out;
}

/** Applique UNE conséquence à la semaine dépliée (mutation en place, à
 *  l'intérieur de l'updater de l'écran). Le poste reste ouvert : seuls le
 *  nom, son identifiant et la case « mit Auto » partent — la `funktion` et
 *  la colonne `abgerechnet` restent. Rendu : `true` si quelque chose a
 *  vraiment changé (l'écran ne trace pas un non-geste). */
export function austrittZelleLeeren(week, { block, tag, pi, spalten = ["gemeldet"] }) {
  const z = week && week.blocks && week.blocks[block]
    && week.blocks[block].pers && week.blocks[block].pers[pi]
    && week.blocks[block].pers[pi].perDay && week.blocks[block].pers[pi].perDay[tag];
  if (!z) return false;
  const sp = Array.isArray(spalten) && spalten.length ? spalten : ["gemeldet"];
  // La case « mit Auto » appartient à l'homme qui part (la personne
  // effective). Elle ne s'efface que si c'est lui qu'on retire : vider
  // « gemeldet als » sous un « abgerechnet als » d'un autre homme ne doit
  // pas lui ôter sa voiture.
  const effektivWeg = clean(z.abgerechnet) ? sp.includes("abgerechnet") : sp.includes("gemeldet");
  let geaendert = false;
  if (sp.includes("abgerechnet") && clean(z.abgerechnet)) { z.abgerechnet = ""; z.abMaId = ""; geaendert = true; }
  if (sp.includes("gemeldet") && clean(z.gemeldet)) { z.gemeldet = ""; z.maId = ""; geaendert = true; }
  if (geaendert && effektivWeg) z.auto = "";
  return geaendert;
}

// ============================================================
//  05.09.2026 · S34 — LES PROMESSES QUI NE VIENDRONT PLUS.
//
//  S33 a construit ce qu'un départ EMPORTE au plan (`entfernen`) et ce qu'il
//  LAISSE (`behalten` : le jour du départ et tout ce qui précède — « il l'a
//  travaillé »). S34 vit sur ce qui reste : « la ligne orpheline garde son
//  nom et son montant … elle se lit, s'exporte et se paie une dernière fois ».
//
//  CE QUI MANQUAIT, ET C'EST DE L'ARGENT. Depuis le Stichtag du 04.08
//  (`BESTAETIGUNG_PFLICHT_AB`, lib/woche.js), une Schicht ne produit RIEN
//  tant que le Mitarbeiter ne l'a pas confirmée : `weekEinsaetze` lui pose
//  `wirk = NICHT_BESTAETIGT`, et le Lohn-Monat filtre sur `wirk.zaehlt`
//  (App.jsx, `LohnMonatView`). Le retrait de la fiche lui ôte le MOYEN de
//  confirmer — plus de compte, plus de session. Ses heures non confirmées
//  deviennent donc, à la seconde du clic, DÉFINITIVEMENT muettes : aucune
//  ligne au Lohn-Monat, aucun euro au DATEV, aucun mot nulle part. La maison
//  connaît cette famille et la nomme depuis le n°110 : « 7:30 h et 135,00 €
//  jamais versés, en silence ».
//
//  MESURÉ le 05.09 à l'écran (confirmation KONF2, S34) : témoin retiré le
//  jour même, une Schicht de septembre jamais confirmée — VERWALTUNG >
//  Lohn-Monat > Alle Mitarbeiter, septembre 2026 : « le nom du témoin
//  n'apparaît NULLE PART sur la page entière ». Le marqueur « ausgeschieden
//  05.09.2026 » construit le 04.09 ne pouvait pas se lire : il n'y avait
//  aucune ligne pour le porter.
//
//  CE QUE CETTE PORTE FAIT — ET CE QU'ELLE NE FAIT PAS. Elle COMPTE, elle
//  ne paie pas. Ouvrir le tor pour un homme parti ferait compter des
//  Schichten que personne n'a constatées : ce serait INVENTER de l'argent,
//  et l'exemption de l'Ausfall payé (woche.js, S-073) est justement l'inverse
//  — elle cesse de punir un poids qui vient d'une DÉCISION, pas d'une
//  promesse. Ici la promesse manque vraiment. La maison a déjà le geste qui
//  la remplace : la Bestätigung STELLVERTRETEND de l'Einsatzleitung (motif,
//  canal et nom exigés — bestaetigung/befehle.js). Ce qui manquait n'était
//  pas le geste, c'était de SAVOIR qu'il reste à faire, à la seconde où il
//  devient le seul possible.
// ============================================================
/** Les Schichten que l'homme GARDE (`behalten` d'`austrittSchichten`) et
 *  qui n'ont jamais reçu de confirmation — celles qui, après le retrait de
 *  la fiche, ne pourront plus jamais en recevoir de LUI.
 *
 *  `weeks`     les semaines dépliées, les mêmes qu'`austrittSchichten`.
 *  `behalten`  sa liste `behalten` (le passé et le jour du départ).
 *
 *  Rendu : le sous-ensemble de `behalten`, dans son ordre. Vide quand la
 *  porte de confirmation n'est pas branchée (banc, ancien monde) ou quand
 *  la Schicht est d'avant le Stichtag — `Bestand geschützt` : elle compte
 *  déjà, elle n'a jamais rien eu à promettre. */
export function austrittOffeneZusagen(weeks, behalten) {
  const out = [];
  if (!Array.isArray(weeks) || !Array.isArray(behalten) || !behalten.length) return out;
  // On ne déplie que les semaines vraiment concernées : `behalten` porte
  // déjà le `weekTag` de chaque case.
  const gesucht = new Set(behalten.map((b) => (b && b.weekTag) || ""));
  const ohneZusage = new Map();
  for (const w of weeks) {
    if (!w || !gesucht.has(w.tag || "")) continue;
    const keys = new Set();
    for (const e of weekEinsaetze(w))
      if (e && e.unbestaetigt) keys.add(`b${e.block}:t${e.tag}:p${e.pi}`);
    ohneZusage.set(w.tag || "", keys);
  }
  for (const b of behalten) {
    const keys = ohneZusage.get((b && b.weekTag) || "");
    if (keys && keys.has(`b${b.block}:t${b.tag}:p${b.pi}`)) out.push(b);
  }
  return out;
}

// ============================================================
//  06.09.2026 · S34 (CONFIRMATION KONF2, 2e PASSE) — L'ÉCRAN QUI SE TAIT.
//
//  CE QUE LA CONFIRMATION A LU, DEUX RONDES DE SUITE, mot pour mot :
//    « VERWALTUNG > Lohn-Monat > Alle Mitarbeiter, septembre 2026 : table
//      quasi vide, témoin absent … la table ne porte QU'1 ligne au total »
//  — sur une base de PRODUCTION qui porte 66 Mitarbeiter réels.
//
//  LA CAUSE N'EST PAS LA MESURE, ELLE EST DANS L'ÉCRAN. `LohnMonatView`
//  construit sa table sur `all = allEinsaetze(data).filter(e.wirk.zaehlt)`.
//  Depuis le Stichtag du 04.08 (`BESTAETIGUNG_PFLICHT_AB`, lib/woche.js) une
//  Schicht non confirmée vaut `NICHT_BESTAETIGT` — `zaehlt:false`. Elle ne
//  produit donc pas une ligne à 0,00 € : elle ne produit AUCUNE LIGNE. Le nom
//  disparaît de la page entière. Personne n'est averti que de l'argent est
//  retenu à une porte ; l'écran ressemble exactement à un mois où il ne s'est
//  rien passé.
//
//  C'EST LE JUMEAU EXACT DU n°188, RESTÉ À MOITIÉ RÉPARÉ. Le n°188 avait
//  constaté que la BARRE DES MOIS se construisait sur ce même `wirk.zaehlt`
//  et rendait trois mois inatteignables ; il a donné à la barre sa propre
//  source (`monatsQuelle`, `geplanteSchicht`). La LISTE DES LIGNES, elle, est
//  restée sur le filtre de paie. On peut donc atteindre le mois — et n'y rien
//  lire.
//
//  ET C'EST LA CAUSE ENTIÈRE DU ROUGE DE S34. Le marqueur « ausgeschieden
//  JJ.MM.AAAA » construit le 04.09 se pose SUR UNE LIGNE DU TABLEAU. Un homme
//  parti dont les Schichten gardées n'ont jamais été confirmées n'a pas de
//  ligne : le marqueur ne peut pas se lire — ni pour le témoin de la sonde,
//  ni pour un homme réel. Le correctif du 04.09 n'était pas faux, il était
//  posé sur un support que la porte de confirmation avait déjà retiré.
//
//  CE QUE CETTE PORTE FAIT — ET CE QU'ELLE NE FAIT PAS. Elle rend le SILENCE
//  LISIBLE : par homme, le nombre de Schichten planifiées que la porte retient
//  et leurs minutes PLANIFIÉES. Elle ne rend AUCUN euro, ne prend aucun taux,
//  n'appelle pas `lohnVoll` : un montant écrit ici serait de l'argent inventé
//  (personne n'a constaté ces Schichten), et la maison a déjà tranché ce point
//  au-dessus — l'Einsatzleitung confirme stellvertretend, l'app n'invente rien.
//  Elle ne touche donc ni la somme du mois, ni le CSV, ni le DATEV : l'écran
//  gagne une seconde table, les fichiers du Steuerberater ne bougent pas.
//
//  ELLE NE RE-JUGE RIEN NON PLUS (loi du n°97) : `unbestaetigt` n'est posé
//  qu'à un seul endroit, `weekEinsaetze` (lib/woche.js l.437). On le LIT.
// ============================================================
/** Ce que la porte de confirmation retient, par homme, sur une liste
 *  d'Einsätze DÉJÀ dépliés (ceux de l'écran, filtrés sur son mois).
 *
 *  `einsaetze`  des Einsätze au sens de `weekEinsaetze` — c'est-à-dire
 *               portant déjà `unbestaetigt`, `name` et `net` (minutes).
 *
 *  Rendu : `[{ key, nom, anzahl, net }]`, trié par nom, `key` étant le
 *  `namensSchluessel` — la MÊME clé que le Lohn-Monat indexe ses lignes
 *  (n°321/n°377), pour qu'un homme ne paraisse jamais deux fois. Aucun
 *  euro : cette porte compte des heures qui n'en ont pas encore. */
export function stummeLohnzeilen(einsaetze) {
  const m = new Map();
  for (const e of einsaetze || []) {
    if (!e || !e.unbestaetigt) continue;
    const nom = clean(e.name);
    if (!nom) continue;
    const key = namensSchluessel(nom);
    const A = m.get(key) || { key, nom, anzahl: 0, net: 0 };
    A.anzahl += 1;
    A.net += Number(e.net) || 0;
    m.set(key, A);
  }
  return [...m.values()].sort((a, b) => a.nom.localeCompare(b.nom));
}

// ============================================================
//  E3 · U3.1 — LE FALL, ET SA CLÉ QUI NE SE DÉDOUBLE PAS.
//
//  Contrat : « DERIVED STABLE KEY (fall:<art>:<baustelle>:<datum>) —
//  reopening a screen never creates a second one. »
//
//  CE QUI EXISTE DÉJÀ, ET POURQUOI ÇA NE SUFFIT PAS.
//  `bestaetigung/repository.js` crée des Fälle depuis 2026 :
//      { id: uid(), tag, name, schichtKey, … }
//  L'`id` est un UUID ALÉATOIRE. L'anti-doublon existe, mais c'est une
//  chaîne ad-hoc `tag|name|schichtKey` construite DANS une fonction et
//  filtrée sur `quelle === "abwesenheit"`. Deux conséquences :
//
//   ① toute autre source de Fall devra réinventer sa déduplication —
//      c'est la famille « la règle recopiée » (n≈75), celle que U0.2 a
//      fermée en posant UNE porte ;
//   ② la clé est par PERSONNE. Le contrat la veut par BAUSTELLE + DATE,
//      avec `betroffene[]` au pluriel. Quatre personnes sans logement sur
//      un chantier un jour donné, c'est UN cas à remettre au service
//      Unterkunft — pas quatre cas identiques à quatre exemplaires.
//
//  LE DANGER QUE LE CONTRAT NE NOMME PAS, ET QUE E1 M'A APPRIS.
//  Une clé dérivée d'un TEXTE LIBRE peut faire l'inverse du doublon : elle
//  peut FUSIONNER. Deux chantiers différents dont les noms se normalisent
//  pareil produiraient un seul cas — portant des gens de deux sites, remis
//  à un service qui ne verrait jamais le second. C'est exactement le défaut
//  n152 vu à l'envers : là le discriminant n'était pas garanti unique et on
//  écrivait le mauvais identifiant AVEC CONFIANCE.
//
//  Fusionner est PIRE que dupliquer : un doublon se voit et s'agace, une
//  fusion se tait et perd des gens. Donc :
//   · la normalisation est minimale et déclarée (espaces, casse, séparateur) ;
//   · le libellé D'ORIGINE est conservé dans le cas ;
//   · `schluesselKonflikt` DÉTECTE deux libellés distincts sous une même
//     clé. On ne se contente pas d'espérer qu'il n'y en ait pas.
//
//  Le séparateur `:` est réservé : un nom qui en contient casserait la
//  lecture de la clé. Il est remplacé, pas ignoré — et le remplacement fait
//  partie de la normalisation déclarée, donc reproductible.
// ------------------------------------------------------------

/** Les `art` qui ont un PRODUCTEUR aujourd'hui. On n'en pose pas d'autres :
 *  « poser une constante sans son usage, c'est poser une décision que
 *  personne ne relira au moment où elle comptera » (leçon U0.3). */
export const FALL_ART = {
  ABWESENHEIT: "abwesenheit", // producteur : bestaetigung/abwesenheitAbgleichen
  UNTERKUNFT: "unterkunft",   // producteur : U3.2 (cas nommé par le contrat)
};

export const FALL_STATUS = {
  OFFEN: "offen",
  UEBERNOMMEN: "uebernommen",
  GELOEST: "geloest",
  HINFAELLIG: "hinfaellig",
};

// PAS d'`Object.values(...)` au niveau du module : un appel top-level ne se
// prouve pas sans effet de bord, donc le bundler le GARDE — et emporte
// l'énum avec lui. Mesuré : la version précédente faisait passer le hash de
// build de `JnbjELS-` à `CCufLqZu` pour du code que personne n'appelle.
//
// Ça compte plus que quelques octets. Le hash identique a servi
// d'INSTRUMENT DE MESURE pendant tout E2 : c'est lui qui a prouvé que les
// quatre fonctions étaient réellement inertes. Un appel top-level casse
// l'instrument. L'appel vit donc DANS la fonction, qui disparaît entière
// tant que personne ne l'utilise.

/** Normalisation DÉCLARÉE d'un segment de clé. Minimale par choix : chaque
 *  règle en plus est une occasion de fusionner deux choses distinctes. */
export function schluesselTeil(v) {
  return String(v == null ? "" : v)
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")   // « T4  BAU » et « T4 BAU » sont le meme chantier
    .replace(/:/g, "-");    // le separateur est RESERVE, jamais ignore
}

/** `fall:<art>:<baustelle>:<datum>` — pure, dérivée, stable.
 *  Rend "" si un segment manque : une clé à trou n'est pas une clé, et un
 *  cas sans clé ne doit pas se ranger à côté des autres comme s'il en
 *  avait une. */
export function fallSchluessel({ art, baustelle, datum } = {}) {
  const a = schluesselTeil(art);
  const b = schluesselTeil(baustelle);
  const d = isoVon(datum);
  if (!a || !b || !d) return "";
  return `fall:${a}:${b}:${d}`;
}

/** Deux libellés d'origine DIFFÉRENTS sous une même clé : la normalisation
 *  a fusionné deux chantiers. On le rend visible plutôt que de l'espérer
 *  absent. */
export function schluesselKonflikt(faelle = []) {
  const gesehen = new Map();
  const konflikte = [];
  for (const f of faelle || []) {
    if (!f || !f.schluessel) continue;
    const alt = gesehen.get(f.schluessel);
    if (alt == null) { gesehen.set(f.schluessel, f.baustelle); continue; }
    if (alt !== f.baustelle && !konflikte.some((k) => k.schluessel === f.schluessel))
      konflikte.push({ schluessel: f.schluessel, labels: [alt, f.baustelle] });
  }
  return konflikte;
}

/** Le cas, dans la forme que le contrat impose. `betroffene` est un TABLEAU
 *  d'identifiants — jamais de noms : la leçon n152 vaut ici aussi, un cas
 *  qui désigne « Müller » désigne peut-être deux personnes. */
export function fallAnlegen(entwurf = {}) {
  const { art, baustelle, datum, ref = null, betroffene = [],
    zielBereich = "", frist = "", antwort = "", beschreibung = "" } = entwurf;
  const schluessel = fallSchluessel({ art, baustelle, datum });
  return {
    id: schluessel,            // l'id EST la cle : pas d'UUID a re-tirer
    schluessel,
    art: schluesselTeil(art),
    baustelle: baustelle == null ? "" : String(baustelle), // libelle D'ORIGINE
    datum: isoVon(datum),
    ref,
    betroffene: [...new Set((betroffene || []).filter(Boolean).map(String))],
    zielBereich,
    status: FALL_STATUS.OFFEN,
    frist,
    // U3.4 : `antwort` est un FIL, pas une case. Le contrat nomme le champ,
    // pas sa cardinalite — et une reponse qui ecrase la precedente detruit
    // la trace. Or tout l'interet d'un cas est de se relire six mois plus
    // tard : « on vous avait dit quoi, et quand ? »
    antwort: Array.isArray(antwort) ? [...antwort] : (antwort ? [antwort] : []),
    beschreibung,
  };
}

/** Poser un cas dans le stock SANS jamais en créer un second pour le même
 *  fait. Rouvrir un écran dix fois donne dix appels et un seul cas.
 *
 *  Ce qui est FUSIONNÉ quand le cas existe déjà : les `betroffene` (une
 *  personne de plus concernée par le même problème enrichit le cas, elle
 *  n'en ouvre pas un autre). Ce qui n'est PAS écrasé : le statut, la reprise,
 *  la réponse — sinon rouvrir un écran effacerait le travail d'un service. */
export function fallEinordnen(bestand = [], entwurf = {}) {
  const neu = fallAnlegen(entwurf);
  if (!neu.schluessel) return { faelle: [...(bestand || [])], fall: null, neu: false };
  const i = (bestand || []).findIndex((f) => f && f.schluessel === neu.schluessel);
  if (i < 0) return { faelle: [...(bestand || []), neu], fall: neu, neu: true };
  const alt = bestand[i];
  const zusammen = {
    ...alt,
    betroffene: [...new Set([...(alt.betroffene || []), ...neu.betroffene])],
    // le libelle d'origine du PREMIER est garde : `schluesselKonflikt` doit
    // pouvoir voir la divergence, pas la lisser.
  };
  const faelle = [...bestand];
  faelle[i] = zusammen;
  return { faelle, fall: zusammen, neu: false };
}

/** Un statut inconnu n'est pas « ouvert par défaut » : il est REFUSÉ, avec
 *  son motif. Un cas dont le statut ne se lit pas ne doit pas se déguiser en
 *  cas résolu — ni en cas ouvert de plus. */
export const istFallStatus = (s) => Object.values(FALL_STATUS).includes(s);

// ============================================================
//  E3 · U3.2 — UN FALL SE FERME QUAND LE FAIT CHANGE, JAMAIS SUR UN CLIC.
//
//  Contrat : « a Fall closes when the FACT changes, never on a click. the
//  Unterkunft case closes when a Belegung covers those people on those
//  dates. same doctrine as the bell: "disparait quand le probleme est
//  RESOLU — pas quand elle a ete lue". »
//
//  LA DOCTRINE EXISTE DÉJÀ DANS L'APP, on ne la réinvente pas.
//  `lib/aktionen.js` la tient pour les notifications, et sa ligne la plus
//  importante est celle-ci :
//
//      if (!clean(m.typ) || !clean(m.refId)) return true;  // sans référence,
//                                                          // on ne juge pas
//
//  Un item qu'on ne sait pas juger SURVIT. C'est G2 vu depuis les cas :
//  l'inconnu n'obtient jamais le bénéfice. Ici l'enjeu est plus lourd que
//  pour une cloche — fermer un cas à tort, c'est dire à un service « c'est
//  réglé » alors que quelqu'un dort dans sa voiture.
//
//  QUATRE STATUTS, ET UNE DISTINCTION QUI N'EST PAS COSMÉTIQUE.
//  `geloest` = le problème a été RÉSOLU.
//  `hinfaellig` = le problème a cessé de S'APPLIQUER (la Schicht est
//                 annulée : personne n'a rien réglé, l'objet a disparu).
//  Les confondre dirait à un service « vous avez réglé ça » alors que la
//  Schicht a simplement sauté. C'est le même mensonge tranquille que le
//  zéro de U0.3 — un chiffre exact qui raconte autre chose que le fait.
//
//  RÉVERSIBILITÉ. Le statut est RECALCULÉ depuis les faits, ce n'est pas un
//  cliquet. Si la Belegung est annulée, le problème revient et le cas se
//  rouvre : c'est la conséquence directe de « se ferme quand le fait
//  change ». Une seule chose n'est jamais effacée par un recalcul :
//  `uebernommen` tant que le fait tient — quelqu'un s'en occupe, et l'app
//  n'a pas à défaire son engagement.
//
//  CE QUE JE N'ÉCRIS PAS, ET POURQUOI.
//  Il n'y a PAS de vérificateur pour la famille `abwesenheit`. Elle a un
//  producteur vivant (`bestaetigung`) qui traite de vraies personnes (I4),
//  et son fait — « une affectation confirmée entre en conflit avec une
//  absence approuvée » — dépend d'un état que ce module ne lit pas. Un
//  vérificateur deviné fermerait ces cas à tort. Sans quoi juger, on ne
//  juge pas : ces cas restent OUVERTS, et le trou est nommé ici plutôt que
//  silencieux.
// ------------------------------------------------------------

/** Trois réponses, jamais deux. `UNKLAR` n'est pas « non » : c'est
 *  « je ne sais pas », et ça ne ferme rien. */
export const FAKT = { BESTEHT: "besteht", WEG: "weg", UNKLAR: "unklar" };

/** Unterkunft : le cas se ferme quand une Belegung couvre CES gens-là à CETTE
 *  date-là. TOUS : si trois personnes sur quatre sont logées, le problème
 *  n'est pas résolu — il reste entier pour la quatrième. Un cas qui se
 *  fermerait à 3/4 laisserait quelqu'un dehors, et le service ne le saurait
 *  jamais. C'est pour ça que `betroffene` est une LISTE. */
function unterkunftFakt(fall, ktx) {
  const uk = ktx && ktx.unterkuenfte;
  if (!Array.isArray(uk)) return FAKT.UNKLAR;      // pas de donnee -> pas de jugement
  const ids = (fall && fall.betroffene) || [];
  if (!ids.length || !fall.datum) return FAKT.UNKLAR;
  const ohne = ids.filter((id) => !maUnterkunftAm(uk, id, fall.datum));
  return ohne.length ? FAKT.BESTEHT : FAKT.WEG;
}

/** Le registre : UN endroit où l'on sait juger, pas un par producteur.
 *  Une `art` absente d'ici n'est pas jugeable — ses cas restent ouverts. */
export const FALL_FAKT_PRUEFER = {
  [FALL_ART.UNTERKUNFT]: unterkunftFakt,
  // [FALL_ART.ABWESENHEIT] : volontairement ABSENT — voir l'en-tete.
};

/** Le fait tient-il encore ? Sans vérificateur pour cette `art`, la réponse
 *  est `UNKLAR` — jamais `WEG`. */
export function fallFakt(fall, kontext = {}) {
  const ktx = kontext || {};
  const pruefer = FALL_FAKT_PRUEFER[fall && fall.art];
  if (typeof pruefer !== "function") return FAKT.UNKLAR;
  return pruefer(fall, ktx);
}

/** 16.10.2026 · BUGS-947 S129-3 — TROIS REPONSES, JAMAIS DEUX, SUR LA
 *  SCHICHT D'UN CAS. `gegenstandslos` ne pouvait dire que « caduc » ou
 *  « pas caduc », et ce second mot couvrait DEUX choses très différentes :
 *  « la Schicht est bien là » et « je n'ai pas la liste, je ne sais pas ».
 *  Les confondre, c'est rouvrir un classement sur une ignorance.
 *
 *  Rend `"weg"`, `"da"` ou `"unbekannt"` — la même grammaire que `FAKT`. */
// 16.10.2026 · BUGS-947 — LE NOM PORTE SON MODULE. `src/data/schichtTor.js`
// exporte DEJA un `schichtLage(ref)`, asynchrone et d'un tout autre sens.
// Deux noms identiques pour deux choses differentes sont un piege : qui
// importerait le mauvais recevrait une Promise, toujours vraie et jamais
// `=== "da"`, et la reouverture ci-dessous ne partirait plus jamais — en
// silence. Celui-ci juge un FAIT, pas une reference de Schicht.
export function schichtLageDesFalls(fall, kontext = {}) {
  const aktiv = (kontext || {}).aktiveSchichten;
  const key = fall && fall.ref && fall.ref.schichtKey;
  if (!key) return "unbekannt";                    // sans reference, on ne juge pas
  if (!(aktiv instanceof Set) && !Array.isArray(aktiv)) return "unbekannt";
  const set = aktiv instanceof Set ? aktiv : new Set(aktiv);
  return set.has(key) ? "da" : "weg";
}

/** L'objet du cas existe-t-il encore ? `aktiveSchichten` absent = on ne
 *  juge pas : une liste manquante ne doit pas faire passer tous les cas
 *  pour caducs d'un coup. */
export function gegenstandslos(fall, kontext = {}) {
  return schichtLageDesFalls(fall, kontext) === "weg";
}

/** Les motifs sont des CODES, pas des phrases. La convention du depot
 *  (`sperrText(gruende, tt, …)`) veut que la logique produise un code stable
 *  et que l'ecran le rende — sinon la phrase allemande vit dans la logique,
 *  echappe a `tt()`, et I6 est violee le jour ou un ecran l'affiche.
 *
 *  Un code se teste aussi par ce qu'il EST, pas par sa prose : un banc qui
 *  verifie `grund === "gegenstandslos"` ne casse pas quand on reformule la
 *  phrase, et casse quand on change le sens. C'est l'inverse d'un grep. */
export const FALL_GRUND = {
  GEGENSTANDSLOS: "gegenstandslos",  // la Schicht a saute : rien n'a ete resolu
  FAKT_WEG: "fakt_weg",              // le probleme a disparu : resolu
  WIEDER_DA: "wieder_da",            // le probleme est revenu : rouvert
};

const FALL_GRUND_TEXT = {
  [FALL_GRUND.GEGENSTANDSLOS]: "Die Schicht gibt es nicht mehr — nicht gelöst, gegenstandslos.",
  [FALL_GRUND.FAKT_WEG]: "Der Grund ist weg — nicht angeklickt, gelöst.",
  [FALL_GRUND.WIEDER_DA]: "Der Grund besteht wieder.",
};

/** Le motif, pour l'écran. `tt` vient de l'appelant, comme `sperrText`. */
export const fallGrundText = (code, tt = (x) => x) =>
  (FALL_GRUND_TEXT[code] ? tt(FALL_GRUND_TEXT[code]) : "");

/** Recalcule les statuts DEPUIS LES FAITS, et dit pourquoi chacun a bougé.
 *  Aucun clic n'entre ici : la signature ne prend que des faits.
 *
 *  Rend `{ faelle, aenderungen }` — `aenderungen` porte le MOTIF de chaque
 *  bascule. Un statut qui change sans motif est une décision que personne
 *  ne pourra relire (même exigence que pour un refus). */
export function faelleAbgleichen(faelle = [], kontext = {}) {
  // REVUE E3 : une valeur par defaut ne s'applique qu'a `undefined`, JAMAIS a
  // `null` — et `null` est exactement ce qu'un store rend quand rien n'a
  // encore ete persiste. C'est donc le PREMIER appel qui plante, pas un cas
  // tordu. Mesure faite : `faelleAbgleichen(f, null)` levait un TypeError.
  const ktx = kontext || {};
  const aenderungen = [];
  const neu = (faelle || []).map((f) => {
    if (!f || !f.schluessel) return f;
    const von = f.status;
    let nach = von, grund = "";

    if (gegenstandslos(f, ktx)) {
      nach = FALL_STATUS.HINFAELLIG;
      grund = FALL_GRUND.GEGENSTANDSLOS;
    } else {
      const fakt = fallFakt(f, ktx);
      if (fakt === FAKT.WEG) {
        nach = FALL_STATUS.GELOEST;
        grund = FALL_GRUND.FAKT_WEG;
      } else if (fakt === FAKT.BESTEHT) {
        // le probleme tient : `uebernommen` survit (quelqu'un s'en occupe),
        // tout le reste redevient ouvert — y compris un `geloest` d'hier,
        // parce que le probleme est REVENU.
        nach = von === FALL_STATUS.UEBERNOMMEN ? von : FALL_STATUS.OFFEN;
        if (nach !== von) grund = FALL_GRUND.WIEDER_DA;
      } else if (von === FALL_STATUS.HINFAELLIG && schichtLageDesFalls(f, ktx) === "da") {
        // 16.10.2026 · BUGS-947 S129-3 — HINFAELLIG N'EST PAS UN ETAT FINAL.
        // `hinfaellig` ne se pose QUE par `gegenstandslos` : la Schicht avait
        // disparu, donc la question ne se posait plus. Quand la Schicht
        // REVIENT, le motif du classement n'existe plus. Avec `BESTEHT` le cas
        // rouvrait déjà ; avec `UNKLAR`, la règle « on ne touche a rien » le
        // laissait classe POUR TOUJOURS — contre le contrat de cette fonction
        // (« recalcule DEPUIS LES FAITS », donc reversible). Ne pas savoir si
        // le probleme tient n'est pas une raison de tenir pour disparue une
        // Schicht qu'on voit dans la liste des actives.
        //
        // La condition est `schichtLageDesFalls === "da"`, jamais `!gegenstandslos` :
        // sans la liste des Schichten actives on ne sait RIEN, et une
        // ignorance ne rouvre pas un classement (banc u3-2, F7).
        nach = FALL_STATUS.OFFEN;
        grund = FALL_GRUND.WIEDER_DA;
      }
      // FAKT.UNKLAR ailleurs : on ne touche a RIEN. « sans reference, on ne
      // juge pas ».
    }

    if (nach === von) return f;
    aenderungen.push({ schluessel: f.schluessel, von, nach, grund });
    return { ...f, status: nach, grund };
  });
  return { faelle: neu, aenderungen };
}

/** Les `art` que l'app sait juger aujourd'hui. Sert à l'écrire à l'écran
 *  plutôt qu'à le laisser deviner : un cas d'une autre famille ne se
 *  fermera pas tout seul, et c'est voulu. */
export const jugeableArten = () => Object.keys(FALL_FAKT_PRUEFER);

// ============================================================
//  E3 · U3.3 — LA TÂCHE EST PROPOSÉE, DATÉE SUR LA SCHICHT, ET NE MEURT
//              JAMAIS EN SILENCE.
//
//  Contrat : « Aufgaben are PROPOSED (autoTodos pattern), taken over by a
//  named owner. deadline computed from the SCHICHT date, never from today.
//  the proposal dies when its cause dies. an untaken proposal escalates
//  after N days — it never dies in silence. »
//
//  DÉFAUT n°154 — MESURÉ, pas supposé.
//  `todo/logic.js:autoTodos` calcule ses SEPT échéances depuis `now` :
//  `deadline: isoInTagen(2, now)`. Sonde exécutée, sur une Schicht du 19.08 :
//
//      radar le 14.08 -> échéance 15.08 · überfällig: false
//      radar le 20.08 -> échéance 21.08 · überfällig: false   (Schicht passée)
//      radar le 30.09 -> échéance 01.10 · überfällig: false   (six semaines après)
//
//  L'échéance POURSUIT la date d'observation. Et comme une proposition non
//  reprise n'est persistée nulle part — `vorschlagKey` n'est stocké qu'une
//  fois REPRISE (`koordination/repository.js:85`) — elle est re-dérivée à
//  chaque rendu avec une échéance neuve. Donc :
//
//      `istUeberfaellig` ne peut JAMAIS être vrai pour une proposition non
//      reprise. Elle ne peut jamais être en retard, donc jamais escalader.
//
//  Ce n'est pas un oubli, c'est pire : le mécanisme a l'air de marcher.
//  L'échéance s'affiche, `istUeberfaellig` existe et est câblée — elle ne
//  peut simplement pas se déclencher. Un cadran qui reste au vert parce
//  qu'il n'est branché à rien. Et six semaines plus tard l'app dit encore
//  « à confirmer pour le 01.10 » d'une Schicht passée depuis longtemps.
//
//  CE QUE JE CORRIGE ICI, ET CE QUE JE N'ÉLARGIS PAS.
//  Les anomalies de `autoTodos` NE PORTENT PAS de date d'événement — les
//  corriger exige de changer leurs producteurs (App.jsx et ailleurs). C'est
//  un chantier réel, nommé au journal, pas un ajout discret sous couvert de
//  cette unité (I1/I2). U3.3 pose le mécanisme juste pour les Aufgaben
//  issues d'un Fall ; le raccordement des sept autres est décidé à part.
//
//  LES DEUX MÉMOIRES QUI RENDENT L'ESCALADE POSSIBLE.
//   ① l'échéance vient de la SCHICHT — un point fixe dans le monde, pas
//      dans l'observateur. Elle ne bouge pas quand on regarde plus tard ;
//      une proposition en retard le RESTE.
//   ② la proposition se souvient de sa PREMIÈRE apparition (`seitTag`).
//      Sans ça, « escalade après N jours » n'a rien à compter. C'est
//      l'appelant qui persiste l'estampille — la fonction la rend.
// ------------------------------------------------------------

export const ESKALATION = {
  RUHIG: "ruhig", ERINNERUNG: "erinnerung", DRINGEND: "dringend", ALARM: "alarm",
};

/** Les paliers, en JOURS depuis la première apparition. Réglables, mais
 *  posés ici pour être relus à un seul endroit. */
export const ESKALATION_TAGE = { erinnerung: 2, dringend: 5, alarm: 10 };

const TAG_MS = 86400000;
const tageZwischen = (vonIso, bisIso) => {
  if (!vonIso || !bisIso) return null;
  const a = Date.parse(`${vonIso}T00:00:00Z`), b = Date.parse(`${bisIso}T00:00:00Z`);
  if (Number.isNaN(a) || Number.isNaN(b)) return null;
  return Math.round((b - a) / TAG_MS);
};

/** L'échéance vient de la SCHICHT, jamais d'aujourd'hui. `tageVorher` jours
 *  AVANT elle : on répare avant, pas après.
 *
 *  Conséquence voulue : si la Schicht est passée, l'échéance est passée —
 *  et elle le reste, quelle que soit la date à laquelle on regarde. C'est
 *  exactement ce que n°154 rendait impossible. */
export function fristAusSchicht(schichtDatum, tageVorher = 1) {
  const iso = isoVon(schichtDatum);
  if (!iso) return "";
  const t = Date.parse(`${iso}T00:00:00Z`);
  if (Number.isNaN(t)) return "";
  return new Date(t - Math.max(0, tageVorher) * TAG_MS).toISOString().slice(0, 10);
}

/** En retard ? Comparé à la date du jour, pas à un `now` glissant.
 *
 *  NOM DELIBERE. `koordination/logic.js` exporte deja `istUeberfaellig`,
 *  mais elle prend un TODO (`istUeberfaellig(t, now)`) la ou celle-ci prend
 *  une DATE. Deux fonctions homonymes aux contrats differents, c'est le
 *  defaut n152 transpose au code : appeler la mauvaise rendrait `false` en
 *  silence — soit exactement la forme de n154. Elle s'appelle donc
 *  `fristUeberschritten`, et on ne peut plus se tromper.  */
export function fristUeberschritten(frist, heuteIso) {
  const f = isoVon(frist), h = isoVon(heuteIso);
  if (!f || !h) return false;      // sans date, on ne juge pas
  return f < h;
}

/** L'escalade se compte depuis la PREMIÈRE apparition. Sans estampille, on
 *  ne sait pas depuis quand : la réponse est `RUHIG` — jamais un palier
 *  inventé. Mais l'appelant reçoit l'estampille à persister, pour que la
 *  fois d'après on sache. */
export function eskalation(seitTag, heuteIso) {
  const tage = tageZwischen(isoVon(seitTag), isoVon(heuteIso));
  if (tage == null || tage < 0) return { stufe: ESKALATION.RUHIG, tage: null };
  if (tage >= ESKALATION_TAGE.alarm) return { stufe: ESKALATION.ALARM, tage };
  if (tage >= ESKALATION_TAGE.dringend) return { stufe: ESKALATION.DRINGEND, tage };
  if (tage >= ESKALATION_TAGE.erinnerung) return { stufe: ESKALATION.ERINNERUNG, tage };
  return { stufe: ESKALATION.RUHIG, tage };
}

/** Un cas VIVANT porte une proposition ; un cas mort n'en porte plus.
 *  « the proposal dies when its cause dies ». */
const fallLebt = (f) => f && (f.status === FALL_STATUS.OFFEN
  || f.status === FALL_STATUS.UEBERNOMMEN);

export const vorschlagKeyVon = (fall) => (fall && fall.schluessel
  ? `aufgabe:${fall.schluessel}` : "");

/** Les propositions issues des cas — PROPOSÉES, jamais créées d'autorité :
 *  aucune ne porte de propriétaire tant qu'un humain nommé ne l'a pas reprise.
 *
 *  Rend `{ vorschlaege, seit }`. `seit` est la mémoire à REPERSISTER par
 *  l'appelant : les estampilles des cas encore vivants, et RIEN d'autre.
 *  Un cas mort perd la sienne — s'il revient, l'horloge repart à zéro, ce
 *  qui est honnête : prétendre « en attente depuis 40 jours » alors que le
 *  problème était réglé pendant 39 d'entre eux serait un chiffre faux. */
export function aufgabenVorschlaege(faelle = [], optionen = {}) {
  // Meme raison qu'a `faelleAbgleichen` : on ne destructure pas un argument
  // qui peut arriver a `null` depuis un store vide.
  const { heute, seit, tageVorher = 1 } = optionen || {};
  const memoire = seit || {};
  const h = isoVon(heute);
  const vorschlaege = [], seitNeu = {};
  for (const f of faelle || []) {
    if (!fallLebt(f) || !f.schluessel) continue;
    const key = vorschlagKeyVon(f);
    const seitTag = isoVon(memoire[key]) || h;   // premiere vue = aujourd'hui
    if (seitTag) seitNeu[key] = seitTag;
    const frist = fristAusSchicht(f.datum, tageVorher);
    const esk = eskalation(seitTag, h);
    vorschlaege.push({
      vorschlagKey: key,
      fallSchluessel: f.schluessel,
      art: f.art,
      zielBereich: f.zielBereich || "",
      betroffene: [...(f.betroffene || [])],
      besitzer: "",                    // PROPOSEE : personne ne l'a reprise
      frist,
      ueberfaellig: fristUeberschritten(frist, h),
      seitTag,
      eskalation: esk.stufe,
      eskalationTage: esk.tage,
    });
  }
  return { vorschlaege, seit: seitNeu };
}

/** Reprise par un propriétaire NOMMÉ. Un nom vide n'est pas une reprise :
 *  « übernommen von (leer) » est exactement la trace qu'on ne peut pas
 *  relire six mois plus tard. */
export function vorschlagUebernehmen(vorschlag, besitzer) {
  const wer = String(besitzer == null ? "" : besitzer).trim();
  if (!wer) return { ok: false, grund: "kein_besitzer", vorschlag };
  return { ok: true, grund: "", vorschlag: { ...vorschlag, besitzer: wer } };
}

// ============================================================
//  E3 · U3.4 — L'ABTEILUNG RÉPOND DANS LE CAS. LA RÉPONSE NE LE FERME PAS.
//
//  Contrat : « the Abteilung answers inside the case. the answer does not
//  close it (U3.2 does). »
//
//  POURQUOI CETTE SÉPARATION EST LA CHOSE IMPORTANTE DE L'UNITÉ.
//  Répondre et résoudre sont deux actes différents, et les confondre est le
//  défaut le plus courant des outils de ce genre : quelqu'un écrit « c'est
//  fait », le cas se ferme, et personne ne vérifie jamais que c'était vrai.
//  Ici, une réponse est une PAROLE ; seul un FAIT ferme (U3.2). Le service
//  peut écrire « erledigt » cent fois : tant qu'aucune Belegung ne couvre
//  ces gens à cette date, le cas reste ouvert et continue d'escalader.
//
//  C'est la même exigence que la cloche, poussée d'un cran : la notification
//  ne disparaît pas quand elle a été LUE ; le cas ne se ferme pas quand il a
//  été RÉPONDU.
//
//  `antwort` EST UN FIL, PAS UNE CASE. Le contrat nomme le champ, pas sa
//  cardinalité. Une réponse qui écrase la précédente détruit la trace — et
//  un cas existe pour être relu plus tard : « on vous avait dit quoi, et
//  quand ? » Un service qui répond « on regarde » le lundi puis « trois sur
//  quatre sont logés » le jeudi raconte quelque chose que l'écrasement
//  effacerait.
//
//  Une réponse porte un NOM. « beantwortet von (leer) » est exactement la
//  trace qu'on ne peut pas relire — même règle que la reprise (U3.3).
// ------------------------------------------------------------

/** Ajoute une réponse AU FIL, sans jamais toucher au statut.
 *
 *  Rend `{ ok, grund, fall }`. En cas de refus, `fall` revient INCHANGÉ :
 *  une réponse rejetée ne doit pas laisser un cas à moitié modifié. */
export function fallBeantworten(fall, { bereich = "", wer = "", text = "", am = "" } = {}) {
  const f = fall || null;
  if (!f || !f.schluessel) return { ok: false, grund: "kein_fall", fall: f };
  const nom = String(wer == null ? "" : wer).trim();
  const txt = String(text == null ? "" : text).trim();
  if (!nom) return { ok: false, grund: "kein_absender", fall: f };
  if (!txt) return { ok: false, grund: "kein_text", fall: f };

  const ber = String(bereich == null ? "" : bereich).trim();
  const eintrag = {
    bereich: ber,
    wer: nom,
    text: txt,
    am: isoVon(am) || "",
    // Le cas a ete remis a un service ; une reponse peut venir d'ailleurs —
    // on ne l'interdit pas (quelqu'un d'autre peut savoir), on le MONTRE.
    vomZielbereich: !!ber && schluesselTeil(ber) === schluesselTeil(f.zielBereich),
  };

  return {
    ok: true,
    grund: "",
    fall: {
      ...f,
      antwort: [...(Array.isArray(f.antwort) ? f.antwort : []), eintrag],
      // LE STATUT N'EST PAS TOUCHE. C'est U3.2 qui ferme, sur un FAIT.
      status: f.status,
    },
  };
}

/** La dernière réponse, pour un écran qui n'affiche qu'une ligne — sans
 *  jamais perdre les précédentes, qui restent dans `fall.antwort`. */
export const letzteAntwort = (fall) => {
  const a = (fall && Array.isArray(fall.antwort)) ? fall.antwort : [];
  return a.length ? a[a.length - 1] : null;
};

/** Un cas RÉPONDU mais toujours ouvert : c'est l'état qu'un tableau de bord
 *  doit savoir montrer, parce que c'est celui où l'on croit à tort que
 *  quelque chose est réglé. */
export const beantwortetAberOffen = (fall) =>
  !!(fall && Array.isArray(fall.antwort) && fall.antwort.length
    && (fall.status === FALL_STATUS.OFFEN || fall.status === FALL_STATUS.UEBERNOMMEN));

// ============================================================
//  E4 · U4.1 — LA MATRICE DES DISTANCES, ET SON ÉTAT DE DONNÉE.
//
//  Contrat : « its own store: Startadresse(MA) x Baustelle, plus Baustelle x
//  Baustelle. background fill at the rate Nominatim tolerates (1 call /
//  1100 ms, geoPause). » Et le motif de l'étape : « without it, §11 §12 §17
//  print invented numbers. »
//
//  LE NOMBRE INVENTÉ EXISTE DÉJÀ, ET IL EST DANS `lib/geo.js`.
//  `routeKm(a, b)` interroge OSRM. Quand l'appel échoue :
//
//      if (km == null) km = Math.round(hav(a, b) * 1.3 * 10) / 10;
//
//  …une distance à VOL D'OISEAU majorée de 30 %, retournée comme un nombre
//  ordinaire. À l'écran, « 47,3 km » mesuré sur route et « 47,3 km » deviné
//  s'écrivent des mêmes caractères. Le second sert à calculer un
//  remboursement de carburant.
//
//  Ce n'est pas un bug de `routeKm` : le repli est RAISONNABLE. Le défaut est
//  qu'il ne se DÉCLARE pas. C'est exactement ce que U0.3 a posé — `LAGE` :
//  `gemessen | berechnet | geschaetzt | unbekannt` — et E4 est l'endroit où
//  cette échelle sert enfin à quelque chose. On réutilise, on ne réinvente
//  pas.
//
//  DEUX DÉCISIONS DE CLÉ, ET CE QU'ELLES COÛTENT.
//
//  ① MA×Baustelle n'est PAS symétrique et le reste : le trajet part du
//     domicile. Baustelle×Baustelle l'EST, par décision déclarée — une route
//     A→B et B→A diffèrent (sens uniques), mais de quelques centaines de
//     mètres sur des trajets de dizaines de kilomètres. Trier la paire divise
//     par deux le nombre d'appels, et à 1 appel / 1100 ms ça se compte en
//     heures. L'approximation est donc ASSUMÉE et écrite, pas subie.
//
//  ② La clé porte les ADRESSES normalisées, pas des coordonnées. `routeKm`
//     cache par `lat,lon` — donc un géocodage raté ou décalé produit une
//     entrée introuvable depuis l'adresse. La matrice doit se relire depuis
//     ce que l'humain a saisi, sinon on ne peut pas l'invalider quand
//     l'adresse change (c'est U4.2).
// ------------------------------------------------------------

export const MATRIX_ART = { MA_BAU: "ma_bau", BAU_BAU: "bau_bau" };

/** Le rythme que Nominatim tolère. La constante vit ICI, à côté de son
 *  usage, mais elle DOIT rester d'accord avec `geoPause` de `lib/geo.js` —
 *  un banc le vérifie plutôt que de l'espérer. */
export const GEO_PAUSE_MS = 1100;

/** Clé stable, dérivée des ADRESSES normalisées. Même normalisation déclarée
 *  qu'en U3.1 : espaces, casse, séparateur réservé. */
export function distanzSchluessel({ art, von, nach } = {}) {
  const a = schluesselTeil(art), v = schluesselTeil(von), n = schluesselTeil(nach);
  if (!a || !v || !n) return "";
  if (a === MATRIX_ART.BAU_BAU) {
    // symetrie ASSUMEE (voir l'en-tete) : la paire est triee, donc A→B et
    // B→A tombent sur la meme case et ne consomment qu'un appel.
    const [x, y] = [v, n].sort();
    return `dist:${a}:${x}:${y}`;
  }
  return `dist:${a}:${v}:${n}`;
}

/** Une case de la matrice PORTE SON ÉTAT. Un kilométrage sans sa `lage` est
 *  exactement le nombre inventé que cette étape existe pour empêcher. */
// n°174 : `grund` et `endgueltig` TRAVERSENT désormais l'écriture. Ils
// étaient composés par `geoTakt` — « unbekannt avec son motif est une
// réponse », dit son commentaire — et jetés ici, à la porte. Un motif qui
// n'atteint pas le magasin n'a jamais existé : l'écran ne pouvait pas dire
// POURQUOI une case est inconnue, et la file ne pouvait pas savoir qu'on
// avait renoncé. Les deux champs ne sont posés QUE s'ils valent quelque
// chose : une case ordinaire garde exactement la forme qu'elle avait
// (invariant « aller-retour sans perte »).
export function distanzEintrag({ km, lage, quelle = "", am = "", grund = "", endgueltig = false } = {}) {
  // 16.10.2026 · BUGS-947 S129-4 — ZERO KILOMETRE EST UNE AFFIRMATION.
  // La garde ne refusait que `null` et `NaN` : `+""` vaut 0, `+" "` vaut 0,
  // `+false` vaut 0, `+[]` vaut 0 — tous finissaient à `km: 0` AVEC une
  // `lage` réelle, donc une case que `matrixLesen` tient pour mesurée et que
  // la file ne recalcule plus. Or le commentaire de `matrixLesen`, vingt
  // lignes plus bas, le dit : « Jamais zéro. Un zéro voudrait dire que le
  // chantier est à la porte — et il se multiplierait par un tarif
  // kilométrique sans que personne ne le voie. » Seuls un nombre fini et une
  // chaîne non blanche qui en est un portent une distance.
  const zahl = (typeof km === "number" || (typeof km === "string" && km.trim() !== ""))
    && Number.isFinite(+km);
  const wert = zahl ? Math.round(+km * 10) / 10 : null;
  return {
    km: wert,
    // sans valeur il n'y a pas de `lage` a choisir : c'est `unbekannt`.
    lage: wert == null ? LAGE.UNBEKANNT : (lage || LAGE.UNBEKANNT),
    quelle,
    am: isoVon(am) || "",
    ...(grund ? { grund: String(grund) } : {}),
    ...(endgueltig ? { endgueltig: true } : {}),
  };
}

/** LA RÈGLE DE U4.3, POSÉE ICI PARCE QU'UN STORE SANS LECTURE N'EN EST PAS
 *  UN : une case absente rend `unbekannt` avec `km: null`. **Jamais zéro.**
 *  Un zéro voudrait dire « le chantier est à la porte » — et il se
 *  multiplierait par un tarif kilométrique sans que personne ne le voie. */
export function matrixLesen(matrix, kriterien) {
  const k = distanzSchluessel(kriterien);
  const e = k && matrix ? matrix[k] : null;
  if (!e || e.km == null) return { km: null, lage: LAGE.UNBEKANNT, quelle: "", am: "" };
  return { km: e.km, lage: e.lage || LAGE.UNBEKANNT, quelle: e.quelle || "", am: e.am || "" };
}

export function matrixSchreiben(matrix, kriterien, eintrag) {
  const k = distanzSchluessel(kriterien);
  if (!k) return { ...(matrix || {}) };
  return { ...(matrix || {}), [k]: distanzEintrag(eintrag) };
}

/** Les trajets qui MANQUENT — la file de remplissage en tâche de fond.
 *  Une case déjà connue n'y revient pas ; une case `unbekannt` y revient,
 *  parce que « on a essayé et on n'a pas su » n'est pas « on sait ». */
export function fehlendeStrecken(matrix, { mitarbeiter = [], baustellen = [] } = {}) {
  const m = matrix || {};
  const offen = [], gesehen = new Set();
  const pruefen = (art, von, nach) => {
    const k = distanzSchluessel({ art, von, nach });
    if (!k || gesehen.has(k)) return;
    gesehen.add(k);
    const e = m[k];
    // ============================================================
    //  TEST 15 · DÉFAUT n°174 — LA FILE NE VOYAIT PAS QU'ON AVAIT RENONCÉ.
    //
    //  Mesuré en production le 16.08, adresse volontairement fausse posée sur
    //  un chantier de test : l'avancement figé à 1/47, l'estimation immobile,
    //  et le compteur d'inconnus montant à 110 pour 47 trajets — il comptait
    //  des tentatives. Sans le bouton d'arrêt, l'app interrogeait le service
    //  public en boucle, indéfiniment.
    //
    //  POURQUOI. `geoTakt` a DEUX façons de ne pas savoir, et elles n'ont pas
    //  le même statut :
    //    · l'échec RÉSEAU — on ne sait rien, on n'écrit rien, on retentera ;
    //    · la réponse DÉFINITIVE — le service a répondu qu'il ne connaît pas,
    //      ou l'on a renoncé après trois essais. Là, on écrit `unbekannt`.
    //  Cette file ne retenait une case que sur `km != null` : la réponse
    //  définitive était relue comme une question ouverte, la case repartait
    //  au tour suivant, était réécrite, repartait encore.
    //
    //  ON NE FERME DONC QUE CE QUI EST DÉFINITIF (`endgueltig`), et le banc
    //  F7 de U4.1 garde tout son sens : une case simplement `unbekannt`,
    //  sans renoncement écrit, RETOURNE dans la file — « on a essayé et on
    //  n'a pas su » n'est toujours pas « on sait ».
    //
    //  CAUSE, famille (ii) — une valeur que personne ne lit.
    // ============================================================
    if (e && (e.km != null || e.endgueltig === true)) return;   // déjà tranchée
    offen.push({ schluessel: k, art, von, nach });
  };
  for (const ma of mitarbeiter || []) {
    const start = ma && (ma.start || ma.adresse);
    if (!start) continue;                    // sans adresse, rien a calculer
    for (const b of baustellen || []) if (b) pruefen(MATRIX_ART.MA_BAU, start, b);
  }
  const liste = (baustellen || []).filter(Boolean);
  for (let i = 0; i < liste.length; i++)
    for (let j = i + 1; j < liste.length; j++)
      if (schluesselTeil(liste[i]) !== schluesselTeil(liste[j])) pruefen(MATRIX_ART.BAU_BAU, liste[i], liste[j]);   // 11.11 (audit F10) : pas de trajet A → A
  return offen;
}

/** Le rythme, décidé sans horloge cachée : l'appelant fournit `jetzt` et la
 *  date du dernier appel. Rend `{ darf, wartenMs }`.
 *
 *  Pourquoi pas un `setTimeout` ici : une file qui tient sa propre horloge
 *  ne se teste pas, et se met à tourner toute seule quand l'écran se ferme. */
export function darfGeoAufrufen({ letzterAufruf = 0, jetzt = 0, pauseMs = GEO_PAUSE_MS } = {}) {
  const warten = Math.max(0, (+letzterAufruf || 0) + pauseMs - (+jetzt || 0));
  return { darf: warten === 0, wartenMs: warten };
}

// ============================================================
//  E4 · U4.2 — INVALIDÉE QUAND UNE ADRESSE CHANGE. JAMAIS RECONSTRUITE
//              EN BLOC.
//
//  Contrat : « invalidated when an address changes. never rebuilt wholesale
//  on screen open. »
//
//  POURQUOI « JAMAIS EN BLOC » N'EST PAS UNE COQUETTERIE.
//  Un remplissage coûte 1 appel / 1100 ms. Pour 69 Mitarbeiter et une
//  dizaine de chantiers, la matrice se compte en centaines de cases, donc en
//  HEURES d'horloge. Reconstruire à l'ouverture d'un écran, ce serait
//  recommencer ces heures à chaque fois que quelqu'un clique — et cogner
//  Nominatim au passage.
//
//  D'où la forme de l'invalidation : elle retire les cases QUI TOUCHENT
//  l'adresse changée, et rien d'autre. `fehlendeStrecken` les remettra
//  d'elle-même dans la file, une par une, au rythme toléré.
//
//  LE PIÈGE QUE JE FERME ICI, ET QUI COÛTERAIT CES HEURES.
//  Une « modification » d'adresse n'en est pas toujours une : ajouter une
//  espace, corriger une majuscule, retirer un point. La normalisation (U3.1)
//  les ramène à la même clé — donc **rien ne doit être jeté**. Une
//  invalidation qui compare les chaînes BRUTES viderait la matrice pour une
//  espace en trop. À 1100 ms la case, c'est des heures perdues pour rien.
//
//  On compare donc ce que la CLÉ voit, pas ce que l'humain a tapé.
//
//  ET ON PARSE LA CLÉ, ON NE LA CHERCHE PAS EN SOUS-CHAÎNE. Une adresse peut
//  être contenue dans une autre (« Hauptstr. 1 » ⊂ « Hauptstr. 12 ») : un
//  `includes()` invaliderait la mauvaise case, ou l'oublierait. Comme `:`
//  est réservé et remplacé à la normalisation (U4.1), la clé se découpe
//  toujours en exactement quatre segments — donc elle se relit sans
//  ambiguïté.
// ------------------------------------------------------------

/** Relit une clé en ses segments. Rend `null` si ce n'en est pas une —
 *  on ne devine pas la forme d'une clé qu'on ne reconnaît pas. */
export function distanzSchluesselTeile(schluessel) {
  const t = String(schluessel || "").split(":");
  if (t.length !== 4 || t[0] !== "dist" || !t[1] || !t[2] || !t[3]) return null;
  return { art: t[1], von: t[2], nach: t[3] };
}

// ------------------------------------------------------------
//  04.09.2026, ronde 7 — LES CASES, RENDUES LISIBLES POUR UN ÉCRAN.
//
//  L'écran de correction du km (DistanzKorrektur) doit montrer des TRAJETS,
//  pas des clés. La relecture passe par `distanzSchluesselTeile`, la seule
//  fonction qui sache défaire une clé — et, comme `matrixInvalidieren` juste
//  en dessous, une clé qu'on ne sait pas relire n'est PAS affichée comme un
//  trajet : on ne montre pas ce qu'on ne comprend pas, et on ne l'offre
//  surtout pas à la correction.
// ------------------------------------------------------------
/** Les cases d'une matrice, en lignes triées : `{schluessel, art, von, nach,
 *  km, quelle, lage}`. `filter` cherche des DEUX côtés du trajet. */
export function zeilenAusMatrix(matrix, filter = "") {
  const f = String(filter || "").trim().toLowerCase();
  return Object.keys(matrix || {})
    .map((k) => {
      const t = distanzSchluesselTeile(k);
      if (!t) return null;
      const e = matrix[k] || {};
      return { schluessel: k, art: t.art, von: t.von, nach: t.nach,
        km: e.km == null ? null : e.km, quelle: e.quelle || "", lage: e.lage || "" };
    })
    .filter(Boolean)
    .filter((z) => !f || z.von.includes(f) || z.nach.includes(f))
    .sort((a, b) => a.von.localeCompare(b.von) || a.nach.localeCompare(b.nach));
}

/** Retire les cases qui touchent l'une des adresses données — et RIEN
 *  d'autre.
 *
 *  Rend `{ matrix, entfernt, unveraendert }` : le compte de ce qui a été
 *  jeté ET de ce qui a survécu. Un écran qui dit « matrice mise à jour »
 *  sans dire combien doit être regardé de près : c'est exactement là qu'une
 *  reconstruction en bloc se cache. */
export function matrixInvalidieren(matrix, adressen = []) {
  const m = matrix || {};
  const ziel = new Set((Array.isArray(adressen) ? adressen : [adressen])
    .map(schluesselTeil).filter(Boolean));
  if (!ziel.size) return { matrix: { ...m }, entfernt: [], unveraendert: Object.keys(m).length };

  const neu = {}, entfernt = [];
  for (const k of Object.keys(m)) {
    const t = distanzSchluesselTeile(k);
    // Une cle qu'on ne sait pas relire n'est PAS jetee : on ne detruit pas
    // ce qu'on ne comprend pas. Meme doctrine que « sans reference, on ne
    // juge pas » (U3.2), appliquee a une suppression.
    if (t && (ziel.has(t.von) || ziel.has(t.nach))) { entfernt.push(k); continue; }
    neu[k] = m[k];
  }
  return { matrix: neu, entfernt, unveraendert: Object.keys(neu).length };
}

/** L'adresse a-t-elle VRAIMENT changé, du point de vue de la matrice ?
 *  Une espace en trop, une majuscule, un point retiré : la clé est la même,
 *  donc il n'y a rien à jeter. */
export const adresseGeaendert = (alt, neu) =>
  schluesselTeil(alt) !== schluesselTeil(neu);

/** Le geste complet, pour que l'appelant n'ait pas à le recomposer :
 *  si l'adresse n'a pas bougé au sens de la clé, la matrice sort INTACTE. */
export function adresseAktualisieren(matrix, { alt, neu } = {}) {
  if (!adresseGeaendert(alt, neu))
    return { matrix: { ...(matrix || {}) }, entfernt: [], geaendert: false };
  const r = matrixInvalidieren(matrix, [alt]);
  return { matrix: r.matrix, entfernt: r.entfernt, geaendert: true };
}

// ============================================================
//  E4 · U4.3 — LE COCKPIT NE LIT QUE LA MATRICE. IL NE GÉOCODE JAMAIS
//              PENDANT QU'ON PLANIFIE.
//
//  Contrat : « a missing cell is unbekannt, NEVER zero, NEVER "wird
//  berechnet" turned into a number. the cockpit reads ONLY the matrix — it
//  never geocodes during planning. »
//
//  LA MOITIÉ « JAMAIS ZÉRO » EST DÉJÀ TENUE par `matrixLesen` (U4.1). Ce qui
//  reste, et qui est le vrai sujet, tient en deux clauses que rien ne
//  garantissait encore.
//
//  ① « JAMAIS "wird berechnet" TRANSFORMÉ EN NOMBRE. »
//     Il y a TROIS raisons distinctes de ne pas avoir de kilométrage, et les
//     confondre est l'erreur :
//       · l'adresse manque         → ça ne se résoudra PAS tout seul. C'est
//                                    un défaut de donnée, il se répare à la
//                                    main, et il alimente la liste
//                                    « nicht bewertbar » de U9.1 ;
//       · la case est en file      → ça SE résoudra tout seul. Il n'y a rien
//                                    à faire, sinon ne pas s'appuyer dessus ;
//       · la case existe, devinée  → il y a un nombre, mais il ne départage
//                                    personne (F11).
//     Un écran qui écrit « 0 km » pour les trois, ou « wird berechnet » pour
//     les deux premières, ment deux fois. D'où `DISTANZ_GRUND`.
//
//  ② « IL NE GÉOCODE JAMAIS PENDANT LA PLANIFICATION. »
//     C'est le risque n°11 du registre §8, et il n'est pas théorique dans
//     cette maison : la garde anti-écho de `storage.js` existe parce que des
//     relectures pendant la frappe EFFAÇAIENT les caractères tapés. Un
//     kilométrage qui part chercher le réseau au moment où on glisse une
//     carte, c'est la même panne, avec 1100 ms de latence en prime.
//     `planungsDistanz` est donc SYNCHRONE, sans promesse et sans repli
//     réseau : ce qu'elle ne trouve pas, elle le DIT.
//
//  ET LE NOMBRE INVENTÉ, IDENTIFIÉ EN U4.1, SE FERME ICI.
//  `lib/geo.js:routeKm` rend `hav(a,b) × 1.3` quand OSRM échoue — un vol
//  d'oiseau majoré de 30 %, rendu comme un nombre ordinaire. À l'écran,
//  « 47,3 km » mesuré et « 47,3 km » deviné s'écrivent des mêmes caractères,
//  et le second sert à calculer un remboursement de carburant.
//  Le repli est RAISONNABLE ; le défaut est qu'il ne se déclare pas. La
//  matrice l'oblige à se déclarer : `DISTANZ_QUELLE` nomme les trois voies,
//  `distanzLage` les range sur l'échelle de U0.3, et `darfRanken` fait le
//  reste — une distance devinée S'AFFICHE, elle ne DÉPARTAGE PAS.
//
//  On réutilise, on ne réinvente pas : `LAGE`, `darfRanken`, `posten` et
//  `summe` viennent tous de U0.3. C'est G2 sous sa quatrième forme, après le
//  total troué (U0.3), la note absente (U2.3) et le cas qu'on ne sait pas
//  juger (U3.2) — la même doctrine, appliquée à un kilométrage.
// ------------------------------------------------------------

/** Les trois voies par lesquelles un kilométrage entre dans la matrice.
 *  Nommées, parce qu'une valeur dont on ignore l'origine ne peut pas
 *  déclarer son état — et c'est exactement le défaut qu'on ferme. */
export const DISTANZ_QUELLE = {
  ROUTE: "route",           // OSRM a repondu : releve sur route.
  MANUELL: "manuell",       // saisi par quelqu'un qui connait le trajet.
  LUFTLINIE: "luftlinie",   // le repli `hav x 1.3` de lib/geo.js.
};

/** Le rangement sur l'échelle de U0.3. `luftlinie` est `geschaetzt` : elle
 *  s'affiche, et `darfRanken` la refuse pour départager. */
export const DISTANZ_LAGE = {
  [DISTANZ_QUELLE.ROUTE]: LAGE.GEMESSEN,
  [DISTANZ_QUELLE.MANUELL]: LAGE.BERECHNET,
  [DISTANZ_QUELLE.LUFTLINIE]: LAGE.GESCHAETZT,
};

/** Une source qu'on ne connaît pas ne devient pas `gemessen` par défaut :
 *  elle reste `unbekannt`. L'inconnu ne se promeut jamais tout seul. */
export const distanzLage = (quelle) =>
  DISTANZ_LAGE[schluesselTeil(quelle)] || LAGE.UNBEKANNT;

/** POURQUOI il n'y a pas de nombre. Trois motifs qui ne se réparent pas de
 *  la même façon — les fondre, c'est perdre l'information utile. */
export const DISTANZ_GRUND = {
  ADRESSE_FEHLT: "adresse_fehlt",   // ne se resoudra pas tout seul
  NICHT_BERECHNET: "nicht_berechnet", // en file, se resoudra tout seul
  NICHT_ERMITTELBAR: "nicht_ermittelbar" };   // 11.11 (audit F9) : case abandonnée (endgueltig) — la file ne la redemande plus

export const DISTANZ_TEXT = {
  [DISTANZ_GRUND.ADRESSE_FEHLT]: "Adresse fehlt",
  [DISTANZ_GRUND.NICHT_BERECHNET]: "wird berechnet",
  [DISTANZ_GRUND.NICHT_ERMITTELBAR]: "nicht ermittelbar" };

/** LA LECTURE DU COCKPIT. Synchrone, pure, sans réseau : c'est la seule
 *  porte par laquelle une distance entre dans un écran de planification.
 *
 *  Rend `{ km, lage, bekannt, rankfaehig, grund }` :
 *   · `km` vaut `null` quand on ne sait pas. JAMAIS 0 — un 0 voudrait dire
 *     « le chantier est à la porte », et il se multiplierait par un tarif
 *     kilométrique sans que personne ne le voie ;
 *   · `rankfaehig` est `false` pour une distance devinée : elle a le droit
 *     de s'afficher, pas celui de décider qui part sur le chantier. */
export function planungsDistanz(matrix, kriterien) {
  const k = kriterien || {};
  // Sans adresse des deux cotes, il n'y a meme pas de question a poser a la
  // matrice — et le motif n'est pas le meme que « pas encore calcule ».
  if (!schluesselTeil(k.von) || !schluesselTeil(k.nach)) {
    return {
      km: null, lage: LAGE.UNBEKANNT, bekannt: false, rankfaehig: false,
      grund: DISTANZ_GRUND.ADRESSE_FEHLT, quelle: "", am: "",
    };
  }
  const e = matrixLesen(matrix, k);
  if (e.km == null) {
    return {
      km: null, lage: LAGE.UNBEKANNT, bekannt: false, rankfaehig: false,
      grund: ((matrix || {})[distanzSchluessel(k)] || {}).endgueltig ? DISTANZ_GRUND.NICHT_ERMITTELBAR : DISTANZ_GRUND.NICHT_BERECHNET, quelle: "", am: "",
    };
  }
  return {
    km: e.km, lage: e.lage, bekannt: true, rankfaehig: darfRanken(e.lage),
    grund: "", quelle: e.quelle, am: e.am,
  };
}

/** Ce que l'écran écrit. Une distance devinée ne s'écrit PAS des mêmes
 *  caractères qu'une distance relevée — sinon le défaut de `routeKm`
 *  ressort intact à l'affichage, et tout ce qui précède n'aura servi à
 *  rien. Rend `{ text, zahl, geschaetzt }` : le texte est une chaîne fixe
 *  traduisible, le nombre reste à part. */
export function distanzAnzeige(d) {
  const x = d || {};
  if (x.km == null) {
    return {
      text: DISTANZ_TEXT[x.grund] || DISTANZ_TEXT[DISTANZ_GRUND.NICHT_BERECHNET],
      zahl: null, geschaetzt: false,
    };
  }
  return {
    text: x.lage === LAGE.GESCHAETZT ? "geschätzt" : "",
    zahl: x.km,
    geschaetzt: x.lage === LAGE.GESCHAETZT,
  };
}

/** Un cumul de trajets qui contient un inconnu LE DIT. Composé sur `posten`
 *  et `summe` de U0.3 : la règle d'agrégation n'existe qu'à un seul endroit,
 *  et un kilométrage manquant tire l'ensemble vers `unbekannt` exactement
 *  comme un euro manquant. */
export function streckenSumme(strecken = []) {
  return summe((strecken || []).filter(Boolean).map((s) =>
    posten(s.name || "", s.km, s.lage || LAGE.UNBEKANNT,
      s.km == null ? (DISTANZ_TEXT[s.grund] || DISTANZ_TEXT[DISTANZ_GRUND.NICHT_BERECHNET]) : "")));
}

// ============================================================
//  E5 · U5.1 — LES BRIQUES DE COÛT, CHACUNE AVEC SON ÉTAT.
//
//  Contrat : « Lohn + Zuschlaege (lohnVoll) · Fahrzeuganteil (kostenmodell
//  auto_tag) · Unterkunft (module) · VMA. each brick carries its data-state
//  (U0.3). » Et le mot d'ordre de l'étape : « five bricks of six already
//  exist. DERIVE, NEVER DUPLICATE. »
//
//  CE QUE CETTE UNITÉ FAIT — ET SURTOUT CE QU'ELLE NE FAIT PAS.
//  Elle ne calcule AUCUN coût. Les cinq briques existent et ont chacune leur
//  source unique :
//
//      lohnVoll(sd,e,…)          lib/lohn.js
//      kostenmodellRechnen(F,…)  lib/geld.js
//      kostenJeKopf(u,…)         modules/unterkunft/logic.js
//      vmaRegel(sd)              modules/lohn/nachweis.js
//      calcFuelWeek(…)           lib/geld.js
//
//  En recalculer une seule ici créerait une deuxième implémentation — la
//  famille fermée en U0.2, et celle que n°155 vient de rouvrir sous une
//  autre forme. L'appelant calcule ; U5.1 ASSEMBLE, et ne garde du calcul
//  que ce qui manquait : SON ÉTAT.
//
//  POURQUOI L'ÉTAT EST TOUT L'INTÉRÊT.
//  `calcFuelWeek` compte déjà ses échecs (`fails`) — elle SAIT donc qu'elle
//  ne sait pas. Mais son total sort comme un nombre ordinaire. À l'écran, un
//  « 0 € » qui veut dire « je n'ai pas la donnée » et un « 0 € » qui veut
//  dire « ça ne coûte rien » s'écrivent du même caractère. Le premier fait
//  budgéter dans le vide.
//
//  U0.3 avait posé `posten` et `summe` pour ce moment précis, et les avait
//  laissés sans usage réel. C'est ici qu'ils servent — et U5.4 (« ca. 274
//  EUR, ohne Unterkunft — Adresse fehlt ») sera gratuite, parce que
//  `lageText` sait déjà l'écrire.
// ------------------------------------------------------------

/** Les cinq briques. Nommées ici parce qu'un total qui ne dit pas DE QUOI il
 *  est fait ne se conteste pas — et un coût qu'on ne peut pas contester est
 *  un coût que personne ne corrige. */
export const KOSTEN_ART = {
  LOHN: "lohn",
  FAHRZEUG: "fahrzeug",
  UNTERKUNFT: "unterkunft",
  VMA: "vma",
  KRAFTSTOFF: "kraftstoff",
};

export const KOSTEN_LABEL = {
  [KOSTEN_ART.LOHN]: "Lohn + Zuschläge",
  [KOSTEN_ART.FAHRZEUG]: "Fahrzeuganteil",
  [KOSTEN_ART.UNTERKUNFT]: "Unterkunft",
  [KOSTEN_ART.VMA]: "Verpflegungsmehraufwand",
  [KOSTEN_ART.KRAFTSTOFF]: "Kraftstoff",
};

/** L'ORDRE EST FIXE : on compare deux Schichten ligne à ligne, pas en
 *  cherchant. Même raison qu'en U2.1 pour les contributions du score. */
export const KOSTEN_REIHENFOLGE = [
  KOSTEN_ART.LOHN, KOSTEN_ART.FAHRZEUG, KOSTEN_ART.UNTERKUNFT,
  KOSTEN_ART.VMA, KOSTEN_ART.KRAFTSTOFF,
];

/** Une brique absente n'est PAS zéro : elle est `unbekannt`, et elle dit
 *  pourquoi. Sans motif, un trou ne se répare pas — on ne sait même pas à
 *  qui le signaler. */
const MOTIV_STANDARD = {
  [KOSTEN_ART.LOHN]: "Kein Stundensatz hinterlegt",
  [KOSTEN_ART.FAHRZEUG]: "Kein Kostenmodell für diese Funktion",
  [KOSTEN_ART.UNTERKUNFT]: "Keine Unterkunft zugeordnet",
  [KOSTEN_ART.VMA]: "Arbeitszeit unbekannt",
  [KOSTEN_ART.KRAFTSTOFF]: "Entfernung nicht berechnet",
};

/** Assemble les briques FOURNIES par l'appelant.
 *
 *  `bricks` : `{ [art]: { betrag, lage, grund } }` — ou l'art absent, ce qui
 *  vaut `unbekannt` avec son motif standard.
 *
 *  Rend le résultat de `summe()` (U0.3) — donc `betrag`, `lage`,
 *  `vollstaendig`, `vergleichbar`, `fehlend[]` — augmenté de la liste
 *  ordonnée des postes, pour que l'écran puisse détailler sans recalculer.
 *
 *  `null` et `0` ne se confondent jamais : une brique dont le montant est
 *  RÉELLEMENT zéro (personne n'est logé, donc 0 € d'Unterkunft) reste
 *  `gemessen` à 0 — c'est `summe` qui la comptera. Une brique dont on ignore
 *  le montant sort du calcul et se fait nommer. */
export function schichtKosten(bricks = {}) {
  const b = bricks || {};
  const liste = KOSTEN_REIHENFOLGE.map((art) => {
    const roh = b[art];
    if (!roh || roh.betrag == null || (typeof roh.betrag === "string" && !roh.betrag.trim()) || !Number.isFinite(Number(roh.betrag))) {   // revue 11.11 : un montant vide est inconnu
      return posten(KOSTEN_LABEL[art],
        null, LAGE.UNBEKANNT,
        (roh && clean(roh.grund)) || MOTIV_STANDARD[art]);
    }
    return posten(KOSTEN_LABEL[art], Number(roh.betrag),
      roh.lage || LAGE.UNBEKANNT, clean(roh.grund));
  });
  return { ...summe(liste), posten: liste };
}

/** Le coût par tête d'une Schicht : certaines briques appartiennent à la
 *  PERSONNE (Lohn, VMA), d'autres au TRAJET ou au LOGEMENT et se partagent.
 *  U5.3 tranchera le carburant ; ici on pose seulement que le partage EXISTE
 *  et qu'il se déclare — un coût réparti sans dire par combien est un chiffre
 *  qu'on ne peut pas refaire. */
export const KOSTEN_GETEILT = [KOSTEN_ART.FAHRZEUG, KOSTEN_ART.KRAFTSTOFF];

export function jeKopf(bricks = {}, koepfe = 1) {
  const n = Math.max(1, Math.floor(+koepfe || 1));
  const geteilt = {};
  for (const art of KOSTEN_REIHENFOLGE) {
    const roh = (bricks || {})[art];
    if (!roh || roh.betrag == null) { geteilt[art] = roh; continue; }
    geteilt[art] = KOSTEN_GETEILT.includes(art)
      ? { ...roh, betrag: Number(roh.betrag) / n,
          grund: clean(roh.grund) || `geteilt durch ${n}` }
      : roh;
  }
  return { ...schichtKosten(geteilt), koepfe: n };
}

// ============================================================
//  E5 · U5.2 — LE CARBURANT À TROIS NIVEAUX, ET CELUI QUI NE CLASSE PAS.
//
//  Contrat : « consommation réellement mesurée du véhicule, consommation
//  constructeur/configurée, puis moyenne entreprise. La moyenne entreprise
//  peut être affichée mais NE DOIT JAMAIS SERVIR AU CLASSEMENT. »
//
//  LES TROIS NIVEAUX EXISTENT DÉJÀ, DISPERSÉS :
//    · le réel   — `(liter / km) * 100`, calculé DANS `fahrzeugEffizienz`
//                  (fuhrpark/effizienz.js) mais ni nommé ni exporté ;
//    · la norme  — `fahrzeug.verbrauch`, sur la fiche du véhicule ;
//    · la maison — `sd.verbrauch`, une valeur unique pour toute l'entreprise
//                  (8 l/100 par défaut, héritée de l'import Excel).
//
//  Le premier n'avait pas de nom : il vivait au milieu d'un calcul de score,
//  donc personne ne pouvait s'en servir ailleurs sans le recopier. C'est la
//  forme discrète de la duplication — pas deux implémentations, mais une
//  seule inatteignable, qui en appelle une deuxième.
//
//  LA RÈGLE QUI COMPTE, ET POURQUOI ELLE EST GRATUITE.
//  « La moyenne entreprise peut s'afficher mais ne doit jamais classer. »
//  C'est G2 sous sa CINQUIÈME forme, et `darfRanken` (U0.3) la tient déjà :
//  la moyenne maison est `geschaetzt`, et `darfRanken(geschaetzt)` est faux.
//  Il n'y a rien à écrire — seulement à ne pas contourner.
//
//  Et la nuance que l'existant avait déjà raison de poser :
//  « contre SA norme — sinon on ne juge pas. » Comparer la consommation d'un
//  véhicule à la moyenne maison ne dit rien : un camion n'est pas une
//  camionnette. Le réel ne se juge que contre la norme DU véhicule.
// ------------------------------------------------------------

export const VERBRAUCH_QUELLE = {
  GEMESSEN: "gemessen_fahrzeug",   // liter/km de CE vehicule -> peut classer
  NORM: "fahrzeug_norm",           // fiche du vehicule       -> peut classer
  HAUS: "hausmittel",              // moyenne entreprise      -> N EN CLASSE PAS
};

export const VERBRAUCH_LAGE = {
  [VERBRAUCH_QUELLE.GEMESSEN]: LAGE.GEMESSEN,
  [VERBRAUCH_QUELLE.NORM]: LAGE.BERECHNET,
  [VERBRAUCH_QUELLE.HAUS]: LAGE.GESCHAETZT,
};

export const VERBRAUCH_GRUND = {
  [VERBRAUCH_QUELLE.GEMESSEN]: "Aus Tankbelegen dieses Fahrzeugs",
  [VERBRAUCH_QUELLE.NORM]: "Herstellerangabe aus der Fahrzeugakte",
  [VERBRAUCH_QUELLE.HAUS]: "Hausmittelwert — kein Fahrzeugwert hinterlegt",
};

/** Le meilleur niveau DISPONIBLE, et il dit lequel c'est.
 *
 *  L'ordre est une descente, jamais un mélange : on ne moyenne pas une
 *  mesure avec une estimation — le résultat aurait l'air plus sûr que sa
 *  moitié la plus faible, ce qui est exactement le mensonge que U0.3
 *  interdit. */
export function verbrauchJe100({ messung = null, fahrzeug = null, hausmittel = null } = {}) {
  const km = +((messung || {}).km) || 0;
  const liter = +((messung || {}).liter) || 0;
  if (km > 0 && liter > 0) {
    return { wert: Math.round((liter / km) * 1000) / 10,
      quelle: VERBRAUCH_QUELLE.GEMESSEN, lage: LAGE.GEMESSEN,
      grund: VERBRAUCH_GRUND[VERBRAUCH_QUELLE.GEMESSEN] };
  }
  const norm = +((fahrzeug || {}).verbrauch) || 0;
  if (norm > 0) {
    return { wert: norm, quelle: VERBRAUCH_QUELLE.NORM, lage: LAGE.BERECHNET,
      grund: VERBRAUCH_GRUND[VERBRAUCH_QUELLE.NORM] };
  }
  const haus = +hausmittel || 0;
  if (haus > 0) {
    return { wert: haus, quelle: VERBRAUCH_QUELLE.HAUS, lage: LAGE.GESCHAETZT,
      grund: VERBRAUCH_GRUND[VERBRAUCH_QUELLE.HAUS] };
  }
  return { wert: null, quelle: null, lage: LAGE.UNBEKANNT,
    grund: "Kein Verbrauchswert — weder gemessen, noch Akte, noch Hausmittel" };
}

/** Le coût carburant d'un trajet, en poste `U0.3` prêt pour `summe`.
 *
 *  Le maillon le plus faible commande : une distance `geschaetzt` et une
 *  consommation `gemessen` donnent un coût `geschaetzt`. Un prix au litre
 *  absent rend le tout `unbekannt` — pas 0, qui voudrait dire gratuit. */
export function kraftstoffKosten({ km = null, kmLage = LAGE.UNBEKANNT,
  verbrauch = null, preisJeLiter = null } = {}) {
  const v = verbrauch || { wert: null, lage: LAGE.UNBEKANNT, grund: "" };
  const d = +km, p = +preisJeLiter;
  if (!Number.isFinite(d) || km == null || (typeof km === "string" && !km.trim())) {   // revue 11.11 : « » km n'est pas 0 km
    return posten(KOSTEN_LABEL[KOSTEN_ART.KRAFTSTOFF], null, LAGE.UNBEKANNT,
      MOTIV_STANDARD[KOSTEN_ART.KRAFTSTOFF]);
  }
  if (v.wert == null || (typeof v.wert === "string" && !v.wert.trim()) || !Number.isFinite(+v.wert)) {   // revue 11.11 : consommation vide = inconnue
    return posten(KOSTEN_LABEL[KOSTEN_ART.KRAFTSTOFF], null, LAGE.UNBEKANNT, v.grund || MOTIV_STANDARD[KOSTEN_ART.KRAFTSTOFF]);
  }
  if (!Number.isFinite(p) || preisJeLiter == null || p <= 0) {
    return posten(KOSTEN_LABEL[KOSTEN_ART.KRAFTSTOFF], null, LAGE.UNBEKANNT,
      "Kein Literpreis hinterlegt");
  }
  const betrag = Math.round((d * v.wert / 100) * p * 100) / 100;
  // Le maillon le plus faible : min du rang entre distance et consommation.
  const rang = Math.min(LAGE_RANG[kmLage] ?? 0, LAGE_RANG[v.lage] ?? 0);
  const lage = Object.keys(LAGE_RANG).find((k) => LAGE_RANG[k] === rang) || LAGE.UNBEKANNT;
  return posten(KOSTEN_LABEL[KOSTEN_ART.KRAFTSTOFF], betrag, lage,
    lage === LAGE.GESCHAETZT ? [(LAGE_RANG[kmLage] ?? 0) === rang ? "Entfernung geschätzt" : "", (LAGE_RANG[v.lage] ?? 0) === rang ? clean(v.grund) : ""].filter(Boolean).join(" · ") : "");   // revue 11.11 : le motif nomme le maillon faible
}

/** Le réel ne se juge QUE contre la norme du véhicule — jamais contre la
 *  moyenne maison. « Un camion n'est pas une camionnette » : l'écart d'un
 *  véhicule à une moyenne d'entreprise ne veut rien dire, et servirait
 *  pourtant à reprocher quelque chose à quelqu'un. */
export function verbrauchAbweichung(messung, fahrzeug) {
  const echt = verbrauchJe100({ messung });
  const norm = +((fahrzeug || {}).verbrauch) || 0;
  if (echt.quelle !== VERBRAUCH_QUELLE.GEMESSEN || !norm) {
    return { vergleichbar: false, abweichung: null,
      grund: !norm ? "Keine Herstellerangabe in der Fahrzeugakte"
        : "Kein gemessener Verbrauch für dieses Fahrzeug" };
  }
  return { vergleichbar: true, echt: echt.wert, norm,
    abweichung: Math.round(((echt.wert - norm) / norm) * 1000) / 1000, grund: "" };
}

// ============================================================
//  E5 · U5.3 — LE CARBURANT APPARTIENT AU TRAJET, PAS AU CONDUCTEUR.
//
//  Contrat : « Le carburant appartient au TRAJET, pas au Fahrer. Le coût
//  doit être réparti entre les occupants du véhicule. »
//
//  CE QUE ÇA CHANGE CONCRÈTEMENT. Aujourd'hui, une Kraftstoff-Anfrage est
//  attachée à un Mitarbeiter — celui qui a payé. Le rattacher au TRAJET, ce
//  n'est pas un détail comptable : c'est la différence entre « Anna coûte
//  cher » et « le trajet vers Mainz coûte cher, et Anna le conduit ». Le
//  premier énoncé finit dans une évaluation de personne ; le second dans une
//  décision de planification.
//
//  LE DANGER PRÉCIS QUE CETTE UNITÉ FERME.
//  Si les occupants ne sont pas connus, la tentation est de diviser par 1 —
//  et le conducteur porte tout. Ce n'est pas une approximation prudente :
//  c'est une IMPUTATION, silencieuse, à une personne nommée. « Je ne sais
//  pas combien ils étaient » doit rester `unbekannt`, exactement comme un
//  total troué (U0.3) ou une note absente (U2.3).
//
//  C'est G2 sous sa SIXIÈME forme, et la première où l'inconnu ne fausse pas
//  un classement mais désigne un coupable.
// ------------------------------------------------------------

/** Répartit le coût d'un trajet entre ses occupants.
 *
 *  `insassen` : les identifiants des occupants (conducteur COMPRIS — il
 *  occupe une place comme les autres ; en faire un cas à part est
 *  précisément l'erreur que cette unité corrige).
 *
 *  Rend `{ jeKopf, anteile[], lage, grund }`. Occupants inconnus ou vides →
 *  `unbekannt`, JAMAIS une division par 1. */
export function fahrtKostenTeilen(kostenPosten, insassen = null) {
  const p = kostenPosten || null;
  const liste = Array.isArray(insassen)
    ? [...new Set(insassen.filter(Boolean).map(String))] : null;

  if (!p || p.betrag == null || p.lage === LAGE.UNBEKANNT) {
    return { jeKopf: null, anteile: [], lage: LAGE.UNBEKANNT,
      grund: (p && p.grund) || MOTIV_STANDARD[KOSTEN_ART.KRAFTSTOFF] };
  }
  if (!liste || !liste.length) {
    // NE PAS diviser par 1. Le conducteur porterait tout, et ce serait une
    // imputation nominative deguisee en arrondi.
    return { jeKopf: null, anteile: [], lage: LAGE.UNBEKANNT,
      grund: "Insassen unbekannt — Kosten werden niemandem zugerechnet" };
  }
  // n°482 : huitième écriture du même arrondi, trouvée en rassemblant les
  // autres. Le partage, lui, ne change pas d'un centime.
  //
  // 12.10.2026, mesuré : la somme des parts ARRONDIES peut manquer le coût
  // d'un ou deux centimes (10,00 € à trois têtes donne 3,33 € × 3 = 9,99 €).
  // Ce centime n'est PAS donné à quelqu'un ici, et c'est délibéré : le choisir
  // serait « une imputation nominative déguisée en arrondi », ce que le garde
  // juste au-dessus refuse pour la division par 1. Qui porte le reste est une
  // décision de la maison, pas d'un algorithme ; elle est posée au compte
  // rendu K8 (§9.8) et attend Proprietaire.
  const teil = rund2(p.betrag / liste.length);
  return {
    jeKopf: teil,
    anteile: liste.map((maId) => ({ maId, betrag: teil, lage: p.lage })),
    lage: p.lage,
    grund: `geteilt durch ${liste.length}`,
  };
}

/** Le trajet porte le coût ; la personne n'en porte qu'une part.
 *  Rend un poste au nom du TRAJET — pour qu'un écran ne puisse pas écrire
 *  « Anna : 47 € de carburant » sans dire de quel trajet il s'agit. */
export function fahrtPosten(fahrt = {}, kostenPosten = null) {
  const p = kostenPosten;
  const ziel = clean(fahrt.ziel || fahrt.baustelle || "");
  const nom = ziel ? `${KOSTEN_LABEL[KOSTEN_ART.KRAFTSTOFF]} — ${ziel}` : KOSTEN_LABEL[KOSTEN_ART.KRAFTSTOFF];
  if (!p || p.betrag == null) {
    return posten(nom, null, LAGE.UNBEKANNT,
      (p && p.grund) || MOTIV_STANDARD[KOSTEN_ART.KRAFTSTOFF]);
  }
  return posten(nom, p.betrag, p.lage, p.grund);
}

// ============================================================
//  E5 · U5.4 — UN TOTAL QUI IGNORE QUELQUE CHOSE LE DIT.
//
//  Contrat : « Un coût total comportant une donnée inconnue doit le dire
//  explicitement, par exemple : `ca. 274 EUR, ohne Unterkunft — Adresse
//  fehlt`. »
//
//  CETTE UNITÉ N'AJOUTE PRESQUE RIEN, ET C'EST LE POINT.
//  `lageText` (U0.3) écrit déjà exactement cette phrase, et `schichtKosten`
//  (U5.1) lui donne exactement la structure qu'elle attend. Ce qui manquait
//  n'était pas du code : c'était que **chaque morceau du texte soit
//  traduisible**. Un total qui s'explique en allemand à un Mitarbeiter
//  roumain ne s'explique pas.
//
//  Vérifié plutôt que supposé : sur les onze fragments que cette phrase peut
//  contenir, HUIT n'avaient aucune traduction — et le banc `i18n.logik` ne
//  les avait PAS signalés. Une garde qui passe ne prouve pas que la règle
//  tient ; elle prouve qu'elle n'a pas regardé là.
// ------------------------------------------------------------

/** La phrase du contrat, prête pour l'écran.
 *
 *  `ca. 274,00 EUR, ohne Unterkunft — Keine Unterkunft zugeordnet`
 *
 *  Le « ca. » n'apparaît QUE sur un total réellement approché : un marqueur
 *  qui s'affiche partout cesse d'avertir de quoi que ce soit (revue E0).
 *  Les motifs passent par `tt` — c'est là que les huit traductions servent. */
export function kostenText(kosten, { tt = (x) => x, einheit = "EUR", dezimalen = 2, gruende = true } = {}) {
  if (!kosten) return "";
  const s = {
    ...kosten,
    fehlend: (kosten.fehlend || []).map((f) => ({
      name: tt(f.name), grund: tt(f.grund),
    })),
  };
  return lageText(s, { tt, einheit, dezimalen, gruende });
}

/** Le détail, ligne à ligne, pour l'écran qui veut montrer d'où vient le
 *  total. Chaque ligne dit son état — un montant sans son état est
 *  exactement ce que E5 existe pour empêcher. */
export function kostenZeilen(kosten, { tt = (x) => x, dezimalen = 2 } = {}) {
  return ((kosten && kosten.posten) || []).map((p) => ({
    name: tt(p.name),
    betrag: p.betrag,
    text: p.betrag == null ? tt("unbekannt") : p.betrag.toFixed(dezimalen),
    lage: p.lage,
    darfRanken: darfRanken(p.lage),
    grund: tt(p.grund),
  }));
}

// ============================================================
//  E6 · U6.1 — LA SIMULATION EST UNE LISTE D'ACTIONS, JAMAIS UNE COPIE.
//
//  Contrat : « Créer la Simulation sous forme d'une liste d'actions
//  précises, jamais en copiant toute la semaine. Cela évite d'écraser le
//  travail simultané d'un autre utilisateur. »
//
//  POURQUOI LA COPIE EST LE PIÈGE ÉVIDENT — ET POURQUOI ELLE EST PIRE
//  QU'ELLE N'EN A L'AIR.
//  Copier la semaine, simuler dessus, puis réécrire la semaine : c'est la
//  solution qui vient en premier, et elle marche parfaitement… tant qu'une
//  seule personne planifie. Dès qu'un collègue touche une AUTRE Baustelle
//  pendant la simulation, la réécriture efface son travail — et personne ne
//  le voit, parce que rien n'a échoué. Le plan est simplement revenu en
//  arrière pour lui.
//
//  Une liste d'actions ne peut pas faire ça : elle ne touche que ce qu'elle
//  nomme.
//
//  LA SECONDE MOITIÉ, MOINS ÉVIDENTE : `vorher`.
//  Nommer la cellule ne suffit pas. Si quelqu'un a modifié CETTE cellule-là
//  entre la simulation et son application, rejouer l'action écrase quand
//  même. Chaque action porte donc la valeur qu'elle a VUE — et si elle ne
//  s'y retrouve plus au moment de l'appliquer, elle est PÉRIMÉE : on la
//  signale, on ne l'applique pas.
//
//  C'est la même doctrine que partout ailleurs ici : ce qu'on ne sait plus
//  n'autorise rien.
// ------------------------------------------------------------

export const AKTION_ART = {
  ZUWEISEN: "zuweisen",       // poser une personne sur une cellule
  ENTFERNEN: "entfernen",     // la retirer
  FUNKTION: "funktion",       // changer la fonction d'une cellule
};

/** Une action nomme EXACTEMENT la cellule qu'elle touche, et rien d'autre.
 *  `vorher` est ce qu'elle a vu — sans lui, on ne peut pas savoir si le
 *  monde a bougé sous elle. */
export function aktion({ art, bi, pi, tag, wert = "", vorher = "" } = {}) {
  const a = clean(art);
  if (!Object.values(AKTION_ART).includes(a)) return null;
  // 16.10.2026 · BUGS-947 S129-7 — `+null` VAUT 0, `+""` VAUT 0, `+true` VAUT
  // 1. Une action sans `bi`, avec une cellule vide ou un drapeau a la place
  // d'un rang passait donc la porte et visait la cellule 0/0 — ou 0/0/1 — bien
  // reelle : on retirait quelqu'un d'une case que personne n'avait nommee.
  // Seul un entier, ou la chaine de chiffres qui en est l'ecriture, nomme une
  // cellule.
  const n = (x) => ((typeof x === "number" || (typeof x === "string" && /^\d+$/.test(x.trim())))
    && Number.isInteger(+x) && +x >= 0 ? +x : null);
  const [b, p, t] = [n(bi), n(pi), n(tag)];
  if (b == null || p == null || t == null) return null;
  return { art: a, bi: b, pi: p, tag: t,
    wert: String(wert == null ? "" : wert),
    vorher: String(vorher == null ? "" : vorher) };
}

/** La clé d'une cellule — deux actions sur la même cellule se voient. */
export const zellSchluessel = (a) => (a ? `${a.bi}:${a.pi}:${a.tag}` : "");

/** Une simulation : des actions, une date de péremption, et RIEN de la
 *  semaine. Aucun champ ne peut accueillir un instantané — c'est structurel,
 *  pas une consigne. */
export function simulationAnlegen({ aktionen = [], angelegtAm = "", gueltigBis = "",
  wer = "" } = {}) {
  const liste = (aktionen || []).map(aktion).filter(Boolean);
  // Deux actions sur la MEME cellule : la derniere gagne, mais on garde la
  // trace du `vorher` de la PREMIERE — c'est l'etat du monde qu'on a vu.
  const parZelle = new Map();
  for (const a of liste) {
    const k = zellSchluessel(a) + (a.art === AKTION_ART.FUNKTION ? ":f" : "");   // 11.11 (audit F7) : le nom et la fonction sont deux champs — l'un n'écrase plus l'autre
    const dejaVu = parZelle.get(k);
    parZelle.set(k, dejaVu ? { ...a, vorher: dejaVu.vorher } : a);
  }
  return {
    aktionen: [...parZelle.values()],
    angelegtAm: isoVon(angelegtAm) || "",
    gueltigBis: isoVon(gueltigBis) || "",
    wer: clean(wer),
  };
}

/** Une action est-elle encore applicable ? Elle l'est si la cellule contient
 *  toujours ce qu'elle a vu. Sinon quelqu'un est passé — et l'écraser
 *  effacerait son travail sans que rien n'échoue. */
export function aktionNochGueltig(a, aktuellerWert) {
  if (!a) return { gueltig: false, grund: "keine_aktion" };
  const jetzt = String(aktuellerWert == null ? "" : aktuellerWert);
  if (jetzt !== a.vorher)
    return { gueltig: false, grund: "zelle_geaendert", gesehen: a.vorher, jetzt };
  return { gueltig: true, grund: "" };
}

/** Les cellules qu'une simulation touche — et donc, en creux, TOUTES CELLES
 *  QU'ELLE NE TOUCHE PAS. C'est cette liste qui remplace la copie de la
 *  semaine, et c'est elle qui garantit qu'un collègue travaillant ailleurs
 *  ne perd rien. */
export const betroffeneZellen = (sim) =>
  [...new Set(((sim && sim.aktionen) || []).map(zellSchluessel))];

/** Une simulation périmée ne s'applique pas. Elle a vu un monde qui n'existe
 *  peut-être plus, et le contrat lui donne une date de péremption pour
 *  cette raison précise. */
export function simulationAbgelaufen(sim, heute) {
  const bis = isoVon((sim || {}).gueltigBis), h = isoVon(heute);
  if (!bis || !h) return false;      // sans date, on ne juge pas
  return bis < h;
}

// ============================================================
//  E6 · U6.2 — REJOUER UNE PAR UNE, PAR LE CHEMIN NORMAL.
//
//  Contrat : « `Übernehmen` rejoue les actions UNE PAR UNE via le chemin
//  normal : droits, contrôles, impacts, Verlauf, notifications. Les actions
//  devenues impossibles doivent être SIGNALÉES. »
//
//  CE QUE « PAR LE CHEMIN NORMAL » INTERDIT.
//  La tentation, en appliquant vingt actions d'un coup, est de court-circuiter
//  les vérifications « puisqu'on a déjà vérifié pendant la simulation ». Deux
//  choses rendent ce raisonnement faux :
//   · la simulation a pu être faite hier, et le monde a bougé ;
//   · surtout, une vérification qu'on saute une fois est une vérification
//     qui n'existe plus. Il y a alors DEUX chemins d'écriture — celui qui
//     contrôle et celui qui se dépêche — et c'est la famille que U0.2 a
//     fermée au prix d'une refonte.
//
//  Cette unité n'applique donc RIEN. Elle produit le VERDICT par action, en
//  demandant à la porte existante (`darfEingeplantWerden`), et laisse
//  l'application au chemin d'écriture réel. C'est U6.5 qui sortira ce
//  chemin d'`App.jsx` — pas avant, et pas ici.
//
//  ET RIEN NE DISPARAÎT EN SILENCE.
//  Une action impossible n'est pas retirée de la liste : elle est rendue
//  avec son motif. Un `Übernehmen` qui applique 17 actions sur 20 sans dire
//  lesquelles ni pourquoi laisse le planificateur croire qu'il a fait ce
//  qu'il voulait — et c'est exactement au moment où il ferme l'écran que ça
//  compte.
// ------------------------------------------------------------

export const UEBERNAHME = {
  ANWENDBAR: "anwendbar",     // rejouable telle quelle
  VERALTET: "veraltet",       // la cellule a bouge depuis
  GESPERRT: "gesperrt",       // la porte refuse (documents, absence, …)
  UNGUELTIG: "ungueltig",     // l action elle-meme est malformee
};

/** Le verdict d'une action, sans rien appliquer.
 *
 *  `lesen(bi, pi, tag)` rend la valeur ACTUELLE de la cellule — fournie par
 *  l'appelant, parce que c'est lui qui détient la semaine. `tuer(wert, tag)`
 *  est la porte U0.2, passée telle quelle : on ne la réimplémente pas. */
export function aktionVerdikt(a, { lesen = null, tuer = null } = {}) {
  if (!a || !a.art) return { stand: UEBERNAHME.UNGUELTIG, grund: "keine_aktion", aktion: a };

  if (typeof lesen === "function") {
    const v = aktionNochGueltig(a, lesen(a.bi, a.pi, a.tag));
    if (!v.gueltig)
      return { stand: UEBERNAHME.VERALTET, grund: v.grund, aktion: a,
        gesehen: v.gesehen, jetzt: v.jetzt };
  }
  // Retirer quelqu un ne demande aucune autorisation de planification : on ne
  // bloque pas une LIBERATION de place parce que la personne est absente —
  // ce serait refuser de reparer precisement ce qui est casse.
  if (a.art !== AKTION_ART.ENTFERNEN && typeof tuer === "function") {
    const porte = tuer(a.wert, a.tag) || {};
    if (porte.erlaubt === false)
      return { stand: UEBERNAHME.GESPERRT, grund: "tuer", aktion: a,
        gruende: porte.gruende || [] };
  }
  return { stand: UEBERNAHME.ANWENDBAR, grund: "", aktion: a };
}

/** Le plan de reprise : ce qui passera, ce qui ne passera pas, et pourquoi.
 *
 *  Rend TOUJOURS les quatre listes — même vides. Un écran qui ne reçoit que
 *  « 17 appliquées » ne peut pas dire ce qu'il est advenu des trois autres,
 *  et il ne le dira donc pas. */
export function uebernahmePlan(sim, kontext = {}) {
  const verdikte = ((sim && sim.aktionen) || []).map((a) => aktionVerdikt(a, kontext));
  const par = (s) => verdikte.filter((v) => v.stand === s);
  return {
    verdikte,
    anwendbar: par(UEBERNAHME.ANWENDBAR),
    veraltet: par(UEBERNAHME.VERALTET),
    gesperrt: par(UEBERNAHME.GESPERRT),
    ungueltig: par(UEBERNAHME.UNGUELTIG),
    gesamt: verdikte.length,
  };
}

/** Le compte-rendu, en une phrase, pour que l'écran ne puisse pas taire ce
 *  qui n'est pas passé. Les codes sont traduits par l'appelant (I6). */
export function uebernahmeBericht(plan, tt = (x) => x) {
  const p = plan || { anwendbar: [], veraltet: [], gesperrt: [], ungueltig: [], gesamt: 0 };
  const teile = [`${p.anwendbar.length}/${p.gesamt} ${tt("übernommen")}`];
  if (p.veraltet.length) teile.push(`${p.veraltet.length} ${tt("inzwischen geändert")}`);
  if (p.gesperrt.length) teile.push(`${p.gesperrt.length} ${tt("nicht mehr möglich")}`);
  if (p.ungueltig.length) teile.push(`${p.ungueltig.length} ${tt("ungültig")}`);
  return teile.join(" · ");
}

// ============================================================
//  E6 · U6.3 — UNE SIMULATION NE TOUCHE À RIEN, ET ELLE LE DIT.
//
//  Contrat : « Une simulation ne doit envoyer aucune notification, ne doit
//  pas reset les confirmations, réserver une Unterkunft, créer un Fall ou
//  toucher Tank. Elle doit être clairement marquée et expirer. »
//
//  PROUVER UNE ABSENCE : LE PROBLÈME DE CETTE UNITÉ.
//  Toutes les autres unités prouvent qu'une chose ARRIVE. Celle-ci doit
//  prouver que cinq choses N'ARRIVENT PAS — et une absence ne se teste pas
//  en la constatant une fois. « Aucune notification n'est partie pendant mon
//  essai » ne dit rien du prochain essai.
//
//  La seule preuve qui tienne est STRUCTURELLE : la simulation ne doit pas
//  AVOIR LES MOYENS d'envoyer une notification. Pas « ne le fait pas » —
//  « ne le peut pas ».
//
//  D'où la forme retenue : le plan de reprise n'accepte que DEUX capacités,
//  `lesen` et `tuer`, toutes deux en lecture. Lui tendre un notificateur,
//  un réservateur d'Unterkunft ou un écrivain de Tank est SANS EFFET — la
//  fonction ne les regarde même pas. C'est la même idée qu'en U4.3, où une
//  fonction synchrone ne peut pas attendre un `fetch` : on ne promet pas, on
//  rend impossible.
//
//  Ce qui reste une promesse, et qu'on écrit comme telle : l'appelant qui
//  APPLIQUERA le plan, lui, aura ces moyens — c'est son métier. La garantie
//  s'arrête à la frontière de cette unité, et U6.5 devra la reprendre quand
//  le chemin d'écriture sortira d'`App.jsx`.
// ------------------------------------------------------------

/** Ce qu'une simulation ne doit jamais déclencher. Nommé pour qu'un banc
 *  puisse l'énumérer — et pour qu'un ajout futur soit une décision, pas un
 *  oubli. */
export const SIMULATION_VERBOTEN = [
  "benachrichtigung",     // aucune notification a un Mitarbeiter
  "bestaetigung_reset",   // aucune confirmation remise a zero
  "unterkunft_belegung",  // aucune reservation de logement
  "fall_anlegen",         // aucun Planungsfall cree
  "tank",                 // rien touche cote carburant
];

/** Les SEULES capacités qu'un plan de reprise reçoit. Les deux lisent.
 *  Aucune n'écrit, aucune ne notifie. */
export const SIMULATION_FAEHIGKEITEN = ["lesen", "tuer"];

/** Une simulation est MARQUÉE — un écran ne doit jamais pouvoir la présenter
 *  comme un plan réel. Le marquage n'est pas décoratif : c'est ce qui
 *  empêche quelqu'un de croire que les gens ont été prévenus. */
export function simulationMarkieren(sim, { heute = "" } = {}) {
  const s = sim || {};
  const abgelaufen = simulationAbgelaufen(s, heute);
  return {
    ...s,
    istSimulation: true,
    marke: "SIMULATION",
    abgelaufen,
    hinweis: abgelaufen
      ? "Simulation abgelaufen — niemand wurde benachrichtigt"
      : "Simulation — niemand wurde benachrichtigt, nichts wurde reserviert",
  };
}

/** Le filtre de capacités : tout ce qui n'est pas `lesen` ou `tuer` est
 *  ÉCARTÉ avant d'entrer. Un appelant distrait qui passerait son
 *  notificateur ne le retrouvera pas de l'autre côté. */
export function nurLesefaehigkeiten(kontext = {}) {
  const k = kontext || {};
  const out = {};
  for (const f of SIMULATION_FAEHIGKEITEN)
    if (typeof k[f] === "function") out[f] = k[f];
  return out;
}

// ============================================================
//  E6 · U6.4 — UNE SEULE NOTIFICATION PAR MITARBEITER.
//
//  Contrat : « Lors d'une application groupée, envoyer UNE SEULE
//  notification par Mitarbeiter, regroupant tous ses changements. »
//
//  POURQUOI C'EST PLUS QU'UN CONFORT.
//  Vingt actions appliquées d'un coup peuvent produire onze notifications à
//  la même personne. Ce n'est pas seulement pénible : c'est ce qui fait que
//  la douzième ne sera plus lue. Une messagerie qui crie ne se lit plus, et
//  l'information qui compte — « ta Schicht de jeudi a changé » — se noie
//  dans les dix autres.
//
//  C'est le même raisonnement que la cloche du §11 : « dix Tankbelege
//  manquants sur quatre Baustellen » plutôt que dix cloches. Un fait par
//  PROBLÈME, pas un par ligne modifiée.
//
//  LE CAS QU'ON OUBLIE : CELUI QU'ON RETIRE.
//  Quelqu'un qu'on sort d'une Schicht doit être prévenu autant que celui
//  qu'on y met — davantage, même : il a peut-être déjà organisé sa journée.
//  Le regroupement le compte donc comme destinataire à part entière, et son
//  message dit ce qu'il PERD, pas seulement ce qu'il gagne.
//
//  ET LES CODES, PAS LES PHRASES. Chaque changement porte un code
//  (`hinzugefuegt` / `entfernt` / `funktion_geaendert`) que l'écran rend
//  avec `tt`. Une phrase allemande dans la logique échappe à `tt` et I6
//  saute le jour où elle s'affiche — la leçon de U3.2, appliquée d'emblée.
// ------------------------------------------------------------

export const AENDERUNG = {
  HINZUGEFUEGT: "hinzugefuegt",
  ENTFERNT: "entfernt",
  FUNKTION_GEAENDERT: "funktion_geaendert",
};

const AENDERUNG_TEXT = {
  [AENDERUNG.HINZUGEFUEGT]: "Neue Schicht zugewiesen",
  [AENDERUNG.ENTFERNT]: "Schicht entfernt",
  [AENDERUNG.FUNKTION_GEAENDERT]: "Funktion geändert",
};

export const aenderungText = (code, tt = (x) => x) =>
  (AENDERUNG_TEXT[code] ? tt(AENDERUNG_TEXT[code]) : "");

/** Qui est concerné par une action, et comment.
 *  Une action de remplacement touche DEUX personnes : celle qui arrive et
 *  celle qui part. Ne compter que la première est l'erreur qui fait qu'on
 *  oublie de prévenir celui qu'on a sorti. */
export function betroffenePersonen(a) {
  if (!a) return [];
  const zelle = zellSchluessel(a);
  const out = [];
  const partant = clean(a.vorher), arrivant = clean(a.wert);
  if (a.art === AKTION_ART.ENTFERNEN) {
    if (partant) out.push({ wer: partant, was: AENDERUNG.ENTFERNT, zelle, tag: a.tag });
    return out;
  }
  if (a.art === AKTION_ART.FUNKTION) {
    if (arrivant) out.push({ wer: arrivant, was: AENDERUNG.FUNKTION_GEAENDERT, zelle, tag: a.tag });
    return out;
  }
  // zuweisen : quelqu un arrive, et peut-etre quelqu un part
  if (partant && partant !== arrivant)
    out.push({ wer: partant, was: AENDERUNG.ENTFERNT, zelle, tag: a.tag });
  if (arrivant && arrivant !== partant)
    out.push({ wer: arrivant, was: AENDERUNG.HINZUGEFUEGT, zelle, tag: a.tag });
  return out;
}

/** UNE entrée par personne, quels que soient le nombre d'actions.
 *
 *  Ne regroupe QUE ce qui a réellement été appliqué : prévenir quelqu'un
 *  d'un changement qui n'a pas eu lieu est pire que ne rien dire — il
 *  organiserait sa semaine sur une information fausse. */
export function benachrichtigungenBuendeln(plan) {
  const anwendbar = ((plan && plan.anwendbar) || []).map((v) => v.aktion).filter(Boolean);
  const jePerson = new Map();
  for (const a of anwendbar) {
    for (const b of betroffenePersonen(a)) {
      if (!jePerson.has(b.wer)) jePerson.set(b.wer, { wer: b.wer, aenderungen: [] });
      jePerson.get(b.wer).aenderungen.push({ was: b.was, zelle: b.zelle, tag: b.tag });
    }
  }
  return [...jePerson.values()].map((p) => ({
    ...p,
    anzahl: p.aenderungen.length,
    // Le TRI par jour : un message qui liste les changements dans le
    // desordre oblige a les relire tous pour trouver le sien.
    aenderungen: [...p.aenderungen].sort((x, y) => x.tag - y.tag),
  }));
}

/** Le texte d'UN message, pour UNE personne. Les codes passent par `tt`. */
export function benachrichtigungText(buendel, tt = (x) => x) {
  const b = buendel || { aenderungen: [] };
  const n = (b.aenderungen || []).length;
  if (!n) return "";
  const parType = new Map();
  for (const a of b.aenderungen) parType.set(a.was, (parType.get(a.was) || 0) + 1);
  return [...parType.entries()]
    .map(([code, c]) => (c > 1 ? `${c}× ${aenderungText(code, tt)}` : aenderungText(code, tt)))
    .join(" · ");
}

// ============================================================
//  E6 · U6.5 — LA DÉCISION D'ÉCRITURE SORT D'App.jsx.
//
//  Contrat : « Seulement à ce moment, sortir le vrai chemin d'écriture de
//  l'Einsatzplanung du gros App.jsx vers un repository dédié. »
//
//  CE QUI SORT, ET CE QUI RESTE — parce que la distinction décide de tout.
//
//  La PERSISTANCE était déjà sortie : `planungRepository` (readWeek /
//  writeWeek / listWeeks) existe depuis longtemps et App.jsx l'utilise. Ce
//  qui n'était pas sorti, c'est la DÉCISION : `setP` résolvait l'identifiant,
//  interrogeait la porte, décidait qui prévenir, puis mutait — cinq gestes
//  métier dans une fermeture de composant React, donc intestables.
//
//  Ce qui RESTE légitimement dans App.jsx : `updateWeek`/`mut`, qui sont de
//  la plomberie d'état React, et l'envoi effectif des notifications, qui est
//  un effet. Sortir ça n'aurait rien gagné — on aurait déplacé du React dans
//  un fichier qui n'en fait pas.
//
//  POURQUOI « SEULEMENT À CE MOMENT » (I1).
//  Le contrat interdisait de toucher ce chemin pendant six étapes. La raison
//  se voit ici : la décision qu'on extrait s'appuie sur `namensPatch` (U0.1),
//  `darfEingeplantWerden` (U0.2) et `personDerZelle` (U0.1). Extraite en E0,
//  elle aurait dû emporter tout ça avec elle, ou le dupliquer. Six étapes
//  plus tard, il ne reste plus qu'à assembler.
//
//  RIEN NE CHANGE DE COMPORTEMENT. Cette unité déplace ; elle ne corrige
//  pas. Un refactoring qui répare en même temps qu'il déplace ne se relit
//  pas : on ne saurait plus si un changement vient de la forme ou du fond
//  (même principe qu'en U2.1).
// ------------------------------------------------------------

/** La décision complète d'une écriture de cellule, sans aucun effet.
 *
 *  Rend :
 *    `erlaubt`      — l'écriture peut-elle avoir lieu ?
 *    `patch`        — ce qu'il faut poser sur la cellule (jamais un remplacement)
 *    `gruende`      — si refusée : les motifs de la porte
 *    `entfernt`     — le nom DÉPLACÉ dans CETTE colonne (ou "")
 *    `zugewiesen`   — l'identifiant AFFECTÉ dans CETTE colonne (ou "")
 *    `zelleVorher`  — la cellule avant le geste
 *    `zelleNachher` — la cellule après le geste (`{...zelle, ...patch}`)
 *
 *  W1 · 29.09.2026 — POURQUOI LES DEUX CELLULES SORTENT D'ICI.
 *
 *  `entfernt` / `zugewiesen` disent ce qui change DANS LA COLONNE ÉCRITE :
 *  c'est ce qu'il faut pour la ligne du Verlauf, et `wenDesFeldes` ampute
 *  exprès la cellule de son « abgerechnet » quand on écrit « gemeldet »,
 *  pour que l'une ne réponde pas pour l'autre.
 *
 *  Mais l'appelant se servait de la MÊME valeur pour adresser la CLOCHE — et
 *  le destinataire, lui, n'est pas « qui a changé de colonne » : c'est la
 *  personne EFFECTIVE de la ligne (clause 241 : « c est les mitarbeiter de
 *  abgerechnet als qui recoivent les notification »). Sur une ligne
 *  « gemeldet X · abgerechnet Y », corriger X ne change aucun destinataire :
 *  Y y va avant comme après.
 *
 *  Deux métiers, deux valeurs. Le destinataire se calcule par
 *  `empfaengerWechsel(zelleVorher, zelleNachher, stammdaten)`
 *  (einsatzsteuerung/personen.js) — qui n'est PAS appelée ici, pour que ce
 *  fichier n'importe pas celui qui l'importe. `zellenEntscheidung` rend les
 *  deux états qu'elle a déjà en main ; elle ne les fait pas redeviner à
 *  l'appelant, qui pourrait les remonter autrement (c'est précisément une
 *  erreur de remontage qui a fait ce défaut).
 *
 *  L'appelant applique, affiche et notifie. Il ne re-décide rien. */
export function zellenEntscheidung({
  zelle = null, feld = "", wert = "", stammdaten = null,
  tuer = null, funktion = "", zweitfunktion = "", nurLesen = false,
} = {}) {
  const f = clean(feld);
  if (!f) return { erlaubt: false, patch: null, grund: "kein_feld", gruende: [], entfernt: "", zugewiesen: "",
    zelleVorher: zelle || {}, zelleNachher: zelle || {} };

  // ------------------------------------------------------------
  //  17.09.2026 — ZWEITFUNKTION : une personne, deux fonctions le même jour.
  //  Décision de Proprietaire : « pour le Lohn, seule la première compte », et
  //  l'écran montre les deux. Ce que la cellule garantit ici :
  //    · une seconde fonction sans première n'existe pas (vider la première
  //      vide la seconde) ;
  //    · la seconde n'est jamais la même que la première ;
  //    · LA FONCTION AUSSI PASSE LA PORTE quand la cellule a déjà quelqu'un.
  //      Jusqu'ici seule la pose d'un NOM était jugée : poser un homme en
  //      100 SI puis basculer la cellule en 375 HIB contournait le
  //      Prüfungsschein HIB. La porte juge désormais la PAIRE de fonctions,
  //      par le même appel que l'écriture d'un nom (U0.2 : une seule porte).
  // ------------------------------------------------------------
  const z0 = zelle || {};
  const istFunktion = f === "funktion" || f === "zweitfunktion";
  if (istFunktion) {
    const neu = clean(wert);
    // 17.09.2026, second geste (« ça sort SA/BE ») : le menu du Kasten est UNIQUE
    // et sa valeur porte la paire entière (« 150 SA / 250 BE ») ou une seule
    // fonction. Un choix simple EFFACE donc la seconde — c'est ce que l'œil a
    // choisi. Le champ « zweitfunktion » reste écrivable seul (import, outils).
    const teile = f === "funktion" ? funktionenTeilen(wert) : null;
    const paar = f === "funktion"
      ? { funktion: clean(teile.funktion),
          zweitfunktion: clean(teile.zweitfunktion) === clean(teile.funktion) ? "" : clean(teile.zweitfunktion) }
      : { funktion: clean(z0.funktion), zweitfunktion: (!clean(z0.funktion) || neu === clean(z0.funktion)) ? "" : neu };
    // Le patch ne porte la seconde que s'il la CHANGE (U6.5 F7 : changer une
    // fonction sur une cellule sans seconde rend `{ funktion }`, rien de plus).
    const patchFn = f === "funktion"
      ? { funktion: teile.funktion, ...(paar.zweitfunktion !== clean(z0.zweitfunktion) ? { zweitfunktion: paar.zweitfunktion } : {}) }
      : { zweitfunktion: paar.zweitfunktion };
    const wer = personDerZelle(stammdaten, { ...z0, ...patchFn }) || {};
    const nameAlt = clean(wer.name) || clean(z0.abgerechnet) || clean(z0.gemeldet);
    if (!nurLesen && nameAlt && paar.funktion && typeof tuer === "function") {
      const urteil = tuer(wer.ma || null, paar.funktion, nameAlt, paar.zweitfunktion) || {};
      if (urteil.erlaubt === false) {
        return { erlaubt: false, patch: null, grund: "tuer",
          gruende: urteil.gruende || [], entfernt: "", zugewiesen: "", name: nameAlt,
          zelleVorher: z0, zelleNachher: z0 };
      }
    }
    // Une fonction ne déplace personne : la ligne porte la même personne
    // avant et après. Les deux cellules sortent quand même — l'appelant ne
    // doit jamais avoir à distinguer « ce champ-là ne bouge pas de
    // destinataire » d'un champ absent.
    return { erlaubt: true, patch: patchFn, grund: "", gruende: [],
      entfernt: "", entferntId: "", zugewiesen: "", name: nameAlt,
      zelleVorher: z0, zelleNachher: { ...z0, ...patchFn } };
  }

  // U0.1 : l identifiant AVANT tout le reste. La liste peut rendre
  // « Mitarbeiter 115 · Hamburg » — qui designe quelqu un sans ambiguite
  // mais n est PAS un nom. Les verrous en aval travaillent sur le nom nu.
  const patch = ID_FELD[f] ? namensPatch(stammdaten, f, wert) : { [f]: wert };
  const nameNu = ID_FELD[f] ? patch[f] : wert;
  // 09.10.2026 · Proprietaire : « c'est le nom abgerechnet als qui va tatsächlich au
  // chantier, c'est lui qui est payé… tout sauf la Doppelschicht se calcule avec
  // abgerechnet als, il n'y a pas d'alternative ». La colonne ne reste donc
  // jamais vide derrière un nom : écrire « Gemeldet als » y recopie le nom
  // quand elle est vide ou qu'elle portait l'ancien nom (comme l'Excel de la
  // Dispo). Un remplaçant déjà écrit en « Abgerechnet als » n'est jamais écrasé.
  if (f === "gemeldet") {
    const altGm = clean(z0.gemeldet), altAb = clean(z0.abgerechnet);
    if (!altAb || altAb === altGm) Object.assign(patch, namensPatch(stammdaten, "abgerechnet", wert));
  }

  const istName = f === "gemeldet" || f === "abgerechnet";
  if (!nurLesen && istName && clean(nameNu) && typeof tuer === "function") {
    // U0.2 : LE MEME appel que l ecran. La personne est celle que le patch
    // vient de resoudre — pas une chaine relue, qui aurait rendu le premier
    // homonyme et juge les documents de quelqu un d autre.
    const zelleNeu = { ...(zelle || {}), ...patch };
    const ma = personDerZelle(stammdaten, zelleNeu).ma;
    // n°343 : le NOM ÉCRIT part avec la personne résolue. Sans lui, la porte
    // ne pourrait juger que `!ma` — et `personDerZelle` rendant la personne
    // EFFECTIVE (`abgerechnet` d'abord), un fantôme posé dans `gemeldet`
    // passerait derrière quelqu'un de réel. Le 3ᵉ argument est optionnel :
    // un appelant qui ne le donne pas retrouve exactement l'ancienne porte.
    // 17.09.2026 : la seconde fonction de la cellule part avec la première —
    // la porte juge les papiers des deux (Zweitfunktion).
    const urteil = tuer(ma, funktion, clean(nameNu), clean(zweitfunktion)) || {};
    if (urteil.erlaubt === false) {
      return { erlaubt: false, patch: null, grund: "tuer",
        gruende: urteil.gruende || [], entfernt: "", zugewiesen: "", name: clean(nameNu),
        // Refusé : rien n'est écrit, donc la ligne ne change pas de
        // destinataire. Les deux états sont le même — et surtout pas
        // l'état projeté, qui ferait partir une cloche pour une écriture
        // que la porte vient de refuser.
        zelleVorher: zelle || {}, zelleNachher: zelle || {} };
    }
  }

  // Qui part, qui arrive — calcule ICI pour que l appelant n ait pas a le
  // redeviner, et pour qu on n oublie pas celui qu on deplace (U6.4).
  //
  // Q01 · « la colonne qui decide de la paie (abgerechnet) n'a pas de temoin :
  // ni notification, ni Verlauf » (02.09.2026, agents). Ce calcul etait enferme
  // dans `f === "gemeldet"`. Or `abgerechnet` est le champ que `personDerZelle`
  // fait PRIMER — la personne EFFECTIVE de la ligne, celle que la Lohn lira
  // (A11 : la cellule posee est la MERE de la paie). Y taper un autre nom
  // changeait donc la main sans prevenir personne : l'appelant n'ecrit au
  // Verlauf et ne notifie QUE si `entfernt` ou `zugewiesen` est plein.
  // REGLE RETENUE PAR PROPRIETAIRE : « prevenir les deux (celui qui part, celui qui
  // arrive) et tracer au Verlauf, comme pour gemeldet ». Les DEUX champs de nom
  // passent donc ici.
  //
  // « L'echange de deux homonymes est un geste muet » (02.09.2026, agents) :
  // on ne compare plus deux NOMS. `gleicherName` disait « c'est le meme » quand
  // A1 cedait la place a A2 — meme nom, autre personne, aucun « Aus Schicht
  // entfernt » pour celui qui reste sur le carreau. La comparaison porte
  // desormais sur la PERSONNE que la colonne designait avant / apres, lue par
  // `personDerZelle` — la meme autorite que l'ecran et que la paie. Le nom ne
  // sert de recours que lorsqu'aucun des deux cotes n'est identifiable.
  let entfernt = "", entferntId = "", zugewiesen = "";
  if (!nurLesen && istName) {
    // « wie gemeldet » : une colonne `abgerechnet` VIDE designe la personne de
    // `gemeldet` — c'est ce que dit `personDerZelle`. Pour ce champ, on lit
    // donc la cellule ENTIERE. Pour `gemeldet`, on isole sa propre paire
    // nom/identifiant : un `abgerechnet` deja pose primerait et repondrait pour
    // une autre colonne que celle qu'on ecrit.
    const wenDesFeldes = (z) => (f === "abgerechnet"
      ? personDerZelle(stammdaten, z)
      : personDerZelle(stammdaten, { gemeldet: clean(z.gemeldet), maId: clean(z.maId) }));
    const vorher = wenDesFeldes(zelle || {});
    const nachher = wenDesFeldes({ ...(zelle || {}), ...patch });
    zugewiesen = clean(patch[ID_FELD[f]]) || clean(idFuerName(stammdaten, clean(nameNu)))
      || clean(nachher.maId);
    const andere = (clean(vorher.maId) && clean(nachher.maId))
      ? clean(vorher.maId) !== clean(nachher.maId)
      : !gleicherName(vorher.name, nachher.name);
    // n°345 : l'autorité, pas une copie
    if (clean(vorher.name) && andere) { entfernt = clean(vorher.name); entferntId = clean(vorher.maId); }
  }
  // `entferntId` voyage a cote du nom : chez deux homonymes, un nom ne designe
  // personne — l'appelant qui notifie le retrait doit pouvoir viser l'ID.
  //
  // W1 : `entfernt` / `zugewiesen` restent EXACTEMENT ce qu'ils étaient — la
  // colonne écrite, pour le Verlauf. Le destinataire de la cloche se lit dans
  // les deux cellules, par `empfaengerWechsel`. Rien n'est retiré à personne :
  // une valeur s'ajoute, et c'est l'appelant qui cesse de faire dire à
  // l'ancienne ce qu'elle n'a jamais dit.
  return { erlaubt: true, patch, grund: "", gruende: [],
    entfernt, entferntId, zugewiesen, name: clean(nameNu),
    zelleVorher: zelle || {}, zelleNachher: { ...(zelle || {}), ...patch } };
}

/** Le texte du refus, pour que l'appelant n'ait pas à le composer — et pour
 *  que les six écrans qui écrivent disent tous la même chose. */
export const zellenRefusText = (e, tt = (x) => x, datumLabel = "") =>
  (e && e.erlaubt === false && e.grund === "tuer"
    ? `⛔ ${e.name} ${tt("kann nicht eingeplant werden")} — ${sperrText(e.gruende, tt, datumLabel)}`
    : "");

// ============================================================
//  E7 · U7.1 — QUATRE STRATÉGIES, UN SEUL MOTEUR.
//
//  Contrat : « Ausgewogen, Günstig, Wenigste Änderungen, Benutzerdefiniert.
//  UN SEUL MOTEUR, plusieurs jeux de poids. »
//
//  CE QUE « UN SEUL MOTEUR » INTERDIT.
//  La tentation est d'écrire quatre fonctions de classement — une par
//  stratégie — parce que chacune « a sa logique ». Six mois plus tard, une
//  correction faite dans l'une manque dans les trois autres, et personne ne
//  sait plus laquelle fait foi. C'est la famille fermée en U0.2, appliquée
//  au classement.
//
//  Une stratégie ne change donc QUE des NOMBRES. Elle ne change jamais un
//  chemin.
//
//  ET LA FRONTIÈRE QUE U7.3 DEVRA DÉFENDRE, POSÉE ICI D'AVANCE.
//  Un poids et un verrou ne sont pas la même chose :
//    · `SCHEIN_GEWICHT.fehlt = -400` est un POIDS — il écrase, mais il se
//      discute, et une stratégie peut légitimement le durcir ;
//    · `darfEingeplantWerden` est un VERROU — il ne se pondère pas, il
//      refuse. Personne ne doit pouvoir le ramener à « une préférence ».
//
//  D'où la forme retenue : un jeu de poids ne peut contenir QUE des clés
//  déjà connues. Une stratégie qui voudrait désactiver un verrou n'a
//  nulle part où l'écrire. Ce n'est pas une consigne — c'est une absence
//  de place.
//
//  « WENIGSTE ÄNDERUNGEN » A DEMANDÉ UN POIDS NEUF.
//  Les autres stratégies se font en déplaçant les poids existants ; celle-ci
//  ne le pouvait pas — « préférer qui est déjà planifié » n'était exprimé
//  nulle part. Un poids `bereitsGeplant` est donc ajouté, à ZÉRO par défaut :
//  `Ausgewogen` reste rigoureusement le classement d'aujourd'hui, et U2.1
//  continue de tomber sur le même scalaire.
// ------------------------------------------------------------

export const STRATEGIE = {
  AUSGEWOGEN: "ausgewogen",
  GUENSTIG: "guenstig",
  WENIGSTE_AENDERUNGEN: "wenigste_aenderungen",
  // 01.10.2026 · clause 306 — LE BARÈME ÉLARGI. « Les choix couvrent ce qu'un
  // planificateur veut vraiment obtenir. » Les trois premiers couvraient le
  // coût et la stabilité du plan ; ni le volontariat, ni l'expérience, ni le
  // partage de la charge n'avaient de choix, alors que les poids existaient
  // déjà. Aucune clé neuve n'est inventée : les trois nouvelles déplacent des
  // poids que `GEWICHT_SCHLUESSEL` autorise déjà.
  FREIWILLIGE: "freiwillige",
  ERFAHRUNG: "erfahrung",
  LAST_TEILEN: "last_teilen",
  KURZE_WEGE: "kurze_wege",   // A1 SMART 24.12.2026, V5 §7.4.3 : « Bevorzuge diese Woche kurze Wege »
  BENUTZERDEFINIERT: "benutzerdefiniert",
};

// ------------------------------------------------------------
//  01.10.2026 · clause 306 — CHAQUE CHOIX DIT CE QU'IL FAIT, EN MÉTIER.
//
//  Proprietaire, mot pour mot : « il faut juste simplifier les touches … que les
//  commandes soient plus intuitives plus modernes et raffinées », et sur les
//  anciens libellés : « Wenigste Änderungen ne se comprend pas »,
//  « Benutzerdefiniert est trop compliqué ».
//
//  J'AI MESURÉ LES POIDS AVANT DE RENOMMER, parce qu'un libellé qui promet
//  autre chose que le poids est pire que le mot technique. Deux chiffres
//  tiennent toute la table (poids de base dans `lib/planungsAssistent.js`) :
//    · `willArbeiten` vaut 100 : s'être déclaré volontaire est le fait le plus
//      lourd du classement de base.
//    · `satz` vaut -0,6 par euro. En « Günstig » il passe à -1,8, donc un
//      écart de 56 €/h annule le volontariat ; en base il en faudrait 167.
//      Le libellé doit donc dire que le tarif PASSE DEVANT, et non qu'il
//      « compte un peu plus ».
//    · `bereitsGeplant` vaut 120 en « Wenigste Änderungen — PLUS que le
//      volontariat. Être déjà prévu l'emporte donc sur s'être proposé, et le
//      libellé doit le dire au planificateur avant qu'il ne le découvre.
//
//  LE LIBELLÉ EST COURT, LA PHRASE EST À CÔTÉ. Un menu déroulant dont chaque
//  ligne fait trente mots ne se lit pas ; `STRATEGIE_SATZ` porte la phrase de
//  métier, que l'hôte montre sous le choix.
// ------------------------------------------------------------
export const STRATEGIE_LABEL = {
  [STRATEGIE.AUSGEWOGEN]: "Ausgewogen",
  [STRATEGIE.GUENSTIG]: "Zuerst die günstigsten Stundensätze",
  [STRATEGIE.WENIGSTE_AENDERUNGEN]: "Den bestehenden Plan möglichst wenig ändern",
  [STRATEGIE.FREIWILLIGE]: "Zuerst, wer sich gemeldet hat",
  [STRATEGIE.ERFAHRUNG]: "Zuerst die erfahrensten Leute",
  [STRATEGIE.LAST_TEILEN]: "Die Arbeit gleichmäßig verteilen",
  [STRATEGIE.KURZE_WEGE]: "Zuerst die kürzesten Wege",
  [STRATEGIE.BENUTZERDEFINIERT]: "Eigene Gewichtung",
};

/** CE QUE LE CHOIX VA FAIRE, dit avant le geste et en une phrase de métier.
 *
 *  « Chaque commande explique ce qu'elle va faire AVANT. » Les nombres y sont
 *  parce qu'ils sont la seule manière honnête de dire à quel point un critère
 *  passe devant les autres : « compte un peu plus » ne se vérifie pas, « un
 *  écart de 56 €/h l'emporte sur le volontariat » se vérifie. */
export const STRATEGIE_SATZ = {
  [STRATEGIE.AUSGEWOGEN]:
    "Die übliche Abwägung des Hauses: Bereitschaft, Bewertung, Stundensatz und schon geleistete Zeit zählen nebeneinander. Nichts wird besonders betont.",
  [STRATEGIE.GUENSTIG]:
    "Der Stundensatz wiegt dreimal so schwer. Ein Unterschied von rund 56 €/h wiegt dann schwerer als eine Meldung „ich will arbeiten“.",
  [STRATEGIE.WENIGSTE_AENDERUNGEN]:
    "Wer für diesen Tag schon eingeplant ist, bleibt stehen — stärker noch als eine Meldung „ich will arbeiten“. Weniger Rückfragen, weniger umgestellte Leben.",
  [STRATEGIE.FREIWILLIGE]:
    "Wer sich für den Tag gemeldet hat, steht doppelt so weit vorn. Stundensatz und Bewertung entscheiden erst danach.",
  [STRATEGIE.ERFAHRUNG]:
    "Die Leistungsbewertung wiegt dreimal so schwer. Bei gleicher Bereitschaft geht der erfahrenere Mensch vor.",
  [STRATEGIE.LAST_TEILEN]:
    "Schon geleistete Stunden des Monats und der Woche wiegen dreimal so schwer. Wer viel gearbeitet hat, rückt nach hinten, damit sich die Arbeit verteilt.",
  [STRATEGIE.KURZE_WEGE]:
    "Die Nähe zur Baustelle wiegt dreimal so schwer. Wer höchstens 15 km entfernt wohnt, steht dann auch vor einer Meldung „ich will arbeiten“ aus mehr als 50 km. Ohne berechnete Strecke zählt die Postleitzahl.",
  [STRATEGIE.BENUTZERDEFINIERT]:
    "Die Gewichte werden von Hand gesetzt. Nur für den Fall, dass keine der Vorgaben passt.",
};

/** L'ORDRE DE LA LISTE, ET LE RÉGLAGE FIN DERRIÈRE. « Moins de commandes et
 *  le réglage fin derrière, jamais devant » : `BENUTZERDEFINIERT` n'est pas
 *  dans cette liste, et l'hôte l'ouvre par un geste séparé. La liste est
 *  EXPORTÉE pour qu'un écran cesse de la recopier à la main — c'est ce qui
 *  empêche qu'un choix neuf existe dans la logique sans porte à l'écran. */
export const STRATEGIE_REIHENFOLGE = [
  STRATEGIE.AUSGEWOGEN,
  STRATEGIE.FREIWILLIGE,
  STRATEGIE.ERFAHRUNG,
  STRATEGIE.GUENSTIG,
  STRATEGIE.KURZE_WEGE,
  STRATEGIE.LAST_TEILEN,
  STRATEGIE.WENIGSTE_AENDERUNGEN,
];

/** LES CLÉS AUTORISÉES, et rien d'autre. C'est cette liste qui empêche une
 *  stratégie de toucher autre chose que des nombres de classement. */
export const GEWICHT_SCHLUESSEL = [
  "willArbeiten", "note", "satz", "monatsLast", "zertifikatExpiriert",
  "arbzgWarnung", "wochenLastMax", "wochenLast",
  "bereitsGeplant",   // U7.1 : neuf, ZERO par defaut
  "naehe",   // A1 24.12 : combien de fois compte la proximité (NAEHE_BONUS) ; UN par défaut, donc le classement d'hier
];

/** Le jeu de base : EXACTEMENT les poids d'aujourd'hui, plus le nouveau à
 *  zéro. `Ausgewogen` ne doit rien changer au classement existant — sinon
 *  on ne saurait pas si une différence vient de la stratégie ou de nous.
 *
 *  DES FONCTIONS, PAS DES CONSTANTES — et j'ai appris pourquoi en le cassant.
 *  Écrites `export const GEWICHTE_BASIS = { ...GEWICHT }`, ces tables
 *  s'évaluaient AU CHARGEMENT du module. Or `logic.js` et
 *  `planungsAssistent.js` s'importent mutuellement : le cycle tenait tant
 *  que `GEWICHT` n'était lu que DANS des fonctions. Au chargement, il vaut
 *  `undefined` — cinq fichiers ont cessé de se charger, avec
 *  `Cannot read properties of undefined (reading 'satz')`.
 *
 *  C'est la même leçon qu'en U4.1 (`Object.values()` au niveau du module),
 *  et je l'ai réintroduite trois étapes plus tard. Une évaluation
 *  paresseuse ne coûte rien ; une évaluation au chargement coûte un cycle
 *  d'imports. */
export const gewichteBasis = () => ({ ...GEWICHT, bereitsGeplant: 0, naehe: 1 });

export const strategieGewichte = () => ({
  [STRATEGIE.AUSGEWOGEN]: gewichteBasis(),
  // Le cout pese davantage — le tarif horaire, pas le reste.
  // ARRONDI A LA SOURCE, pas a l'affichage. `-0.6 * 3` vaut
  // `-1.7999999999999998` en virgule flottante. Mesure a l'ecran : la trace
  // d'un changement de bareme affichait « satz -1.7999999999999998 → -0.6 ».
  //
  // Ce n'est pas un detail cosmetique. Cette trace existe pour etre relue six
  // mois plus tard par quelqu'un qui conteste un classement — et un nombre
  // pareil se lit comme un bug, donc discredite tout ce qui l'entoure. Pire :
  // `baremId` est DERIVE des valeurs, donc l'empreinte portait la bavure.
  //
  // Arrondir a l'affichage aurait laisse la valeur sale en base et l'ID avec.
  [STRATEGIE.GUENSTIG]: { ...gewichteBasis(), satz: Math.round(GEWICHT.satz * 3 * 1000) / 1000 },
  // Preferer qui est deja la : moins de confirmations a redemander, moins de
  // vies bousculees. C'est le seul jeu qui utilise le poids neuf.
  [STRATEGIE.WENIGSTE_AENDERUNGEN]: { ...gewichteBasis(), bereitsGeplant: 120 },
  // 01.10.2026 . clause 306 — LES TROIS CHOIX NEUFS DEPLACENT DES POIDS QUI
  // EXISTAIENT DEJA. Aucune cle n est inventee, aucune garde n est touchee :
  // `STRATEGIE_UNANTASTBAR` reste hors d atteinte, et le verrou
  // `darfEingeplantWerden` ne se pondere pas.
  //
  // Le facteur TROIS n est pas choisi au hasard : c est celui que « Guenstig »
  // emploie depuis le debut, mesure et vecu. Prendre le meme partout rend les
  // choix comparables entre eux, et chaque phrase de `STRATEGIE_SATZ` peut
  // alors dire « dreimal so schwer » sans mentir.
  //
  // L arrondi a la source vaut ici comme pour `satz` : `-0.02 * 3` vaut
  // `-0.060000000000000005` en virgule flottante, et `baremId` est DERIVE des
  // valeurs. Une bavure dans l empreinte discrediterait la trace qu on relira
  // dans six mois pour expliquer un classement.
  [STRATEGIE.FREIWILLIGE]: { ...gewichteBasis(), willArbeiten: GEWICHT.willArbeiten * 2 },
  [STRATEGIE.ERFAHRUNG]: { ...gewichteBasis(), note: GEWICHT.note * 3 },
  [STRATEGIE.LAST_TEILEN]: {
    ...gewichteBasis(),
    monatsLast: Math.round(GEWICHT.monatsLast * 3 * 1000) / 1000,
    wochenLast: Math.round(GEWICHT.wochenLast * 3 * 1000) / 1000,
    wochenLastMax: Math.round(GEWICHT.wochenLastMax * 3 * 1000) / 1000,
  },
  [STRATEGIE.KURZE_WEGE]: { ...gewichteBasis(), naehe: 3 },
});

/** Les poids d'une stratégie. `Benutzerdefiniert` part de la base et
 *  n'accepte QUE les clés connues — une clé inventée est ignorée, pas
 *  refusée en silence : `unbekannteSchluessel` la rend visible. */
export function gewichteFuer(strategie, eigene = null) {
  const s = clean(strategie) || STRATEGIE.AUSGEWOGEN;
  const tabelle = strategieGewichte();
  if (s !== STRATEGIE.BENUTZERDEFINIERT)
    return { ...(tabelle[s] || gewichteBasis()) };
  const out = gewichteBasis();
  for (const k of GEWICHT_SCHLUESSEL) {
    const v = (eigene || {})[k];
    if (typeof v === "number" && Number.isFinite(v)) out[k] = v;
  }
  return out;
}

/** Ce qu'un barème personnalisé a proposé et qu'on n'a pas retenu.
 *  Un réglage ignoré en silence est un réglage que son auteur croit actif —
 *  et il expliquera un classement par une valeur qui n'a jamais servi. */
export const unbekannteSchluessel = (eigene) =>
  Object.keys(eigene || {}).filter((k) => !GEWICHT_SCHLUESSEL.includes(k));

/** Ce que la stratégie NE PEUT PAS toucher. Nommé pour être benché — et
 *  pour qu'un ajout futur soit une décision, pas un glissement. */
export const STRATEGIE_UNANTASTBAR = [
  "darfEingeplantWerden",   // le verrou : documents, absence, Schulung, dispo
  "SPERRE",                 // ses motifs
  "SCHEIN_GEWICHT",         // le titre : pondere ailleurs, pas par strategie
];

// ============================================================
//  E7 · U7.2 — LE BARÈME UTILISÉ EST ENREGISTRÉ AVEC LA PROPOSITION.
//
//  Contrat : « Chaque proposition acceptée doit enregistrer l'ID du barème
//  utilisé. Un changement de barème ne doit s'appliquer qu'aux FUTURES
//  propositions. »
//
//  POURQUOI. Six mois après, quelqu'un demande « pourquoi Anna et pas
//  Bernd ? ». Si on rejoue le classement avec le barème d'AUJOURD'HUI, on
//  répond à une question qu'on n'a pas posée : la décision a été prise avec
//  d'autres poids. Sans l'ID, l'explication est fausse — et elle a l'air
//  vraie, ce qui est pire que de ne pas savoir.
//
//  C'est exactement la doctrine de U2.2 : « ne pas convertir le passé ». Une
//  note d'hier ne se retraduit pas avec le barème de demain ; un classement
//  d'hier non plus.
//
//  L'ID EST DÉRIVÉ, PAS TIRÉ.
//  Un identifiant aléatoire (`uid()`) obligerait à faire confiance à ce
//  qu'on a écrit à côté. Un identifiant DÉRIVÉ des poids se re-vérifie : on
//  recalcule, on compare, et un barème modifié en douce se voit. C'est la
//  même décision qu'en U3.1 pour la clé des Fälle — et pour la même raison.
//
//  ET LE CHANGEMENT NE REGARDE QUE L'AVENIR. `barometerGilt` ne demande pas
//  « quel est le barème actuel ? » mais « quel barème valait CE jour-là ? ».
//  Un historique qui se réécrit n'est pas un historique.
// ------------------------------------------------------------

/** L'empreinte d'un jeu de poids : dérivée, stable, re-vérifiable.
 *  Les clés sont triées — deux barèmes identiques écrits dans un ordre
 *  différent doivent donner la MÊME empreinte, sinon l'historique se
 *  fragmente sans raison. */
export function baremId(gewichte) {
  const g = gewichte || {};
  const teile = GEWICHT_SCHLUESSEL
    .filter((k) => typeof g[k] === "number" && Number.isFinite(g[k]) && !(k === "naehe" && g[k] === 1))   // A1 24.12 : la proximité au poids d'hier ne change pas l'empreinte des barèmes déjà écrits
    .map((k) => `${k}=${g[k]}`);
  if (!teile.length) return "";
  // Somme de controle simple et STABLE — pas un hachage cryptographique :
  // on protege d une derive silencieuse, pas d un adversaire.
  let h = 0;
  const s = teile.join("|");
  for (let i = 0; i < s.length; i++) { h = ((h << 5) - h + s.charCodeAt(i)) | 0; }
  return `barem:${(h >>> 0).toString(36)}`;
}

/** Une proposition ACCEPTÉE porte le barème qui l'a produite. Sans lui, elle
 *  n'est pas explicable — et une recommandation inexplicable est
 *  indéfendable devant n'importe qui (contrainte D4-③). */
export function vorschlagFestschreiben({ wer = "", wann = "", strategie = "",
  gewichte = null, kandidat = "" } = {}) {
  const g = gewichte || gewichteFuer(strategie);
  return {
    kandidat: clean(kandidat),
    wer: clean(wer),
    wann: isoVon(wann) || "",
    strategie: clean(strategie) || STRATEGIE.AUSGEWOGEN,
    baremId: baremId(g),
    gewichte: { ...g },     // fige les nombres, pas seulement leur empreinte
  };
}

/** Le barème d'une proposition passée s'est-il conservé intact ?
 *  Recalcule l'empreinte depuis les poids figés : si elle ne retombe pas
 *  juste, quelqu'un a modifié l'enregistrement. */
export const festschreibungIntakt = (v) =>
  !!(v && v.baremId && v.baremId === baremId(v.gewichte));

/** Quel barème valait CE jour-là ? On ne demande jamais « quel est le barème
 *  actuel ? » pour expliquer une décision passée.
 *
 *  `historie` : `[{ abIso, strategie, gewichte, wer }]`, dans n'importe quel
 *  ordre. Rend le dernier barème entré en vigueur AVANT ou LE jour demandé —
 *  et `null` si aucun, parce qu'inventer le barème actuel serait précisément
 *  le mensonge que cette unité empêche. */
export function baremAm(historie = [], iso) {
  const tag = isoVon(iso);
  if (!tag) return null;
  const gueltig = (historie || [])
    .filter((h) => h && isoVon(h.abIso) && isoVon(h.abIso) <= tag)
    .sort((a, b) => (isoVon(a.abIso) < isoVon(b.abIso) ? -1 : 1));
  return gueltig.length ? gueltig[gueltig.length - 1] : null;
}

// ============================================================
//  E7 · U7.3 — LA PRÉFÉRENCE ET L'INTERDICTION NE SONT PAS DU MÊME ORDRE.
//
//  Contrat : « Séparer techniquement les préférences du Geschäftsführer des
//  interdictions obligatoires. Le Geschäftsführer ne doit JAMAIS pouvoir
//  transformer un blocage légal en simple préférence. »
//
//  CE QUE « TECHNIQUEMENT » VEUT DIRE ICI.
//  Une note dans la documentation ne sépare rien. Une vérification à
//  l'enregistrement non plus : elle protège l'écran qu'on a pensé à
//  protéger, et pas le prochain. La seule séparation qui tienne est celle
//  où le mauvais réglage N'A PAS DE PLACE OÙ S'ÉCRIRE.
//
//  C'est ce que U7.1 a déjà fait sans le dire : `gewichteFuer` ne recopie
//  que les clés de `GEWICHT_SCHLUESSEL`. Un GF qui écrirait
//  `darfEingeplantWerden: false` dans son barème verrait sa valeur
//  disparaître — pas parce qu'on la refuse, parce qu'il n'y a pas de champ.
//
//  U7.3 NOMME cette frontière et la rend vérifiable dans les deux sens.
//
//  ET LA LISTE DES VERROUS EST DÉRIVÉE, PAS RECOPIÉE.
//  Écrire ici « les interdictions sont : documents, absence, Schulung,
//  indisponibilité » créerait une deuxième liste — qui vieillirait à part de
//  `SPERRE`. Le jour où U0.2 ajoute un motif, la liste du GF ne le
//  connaîtrait pas, et il deviendrait négociable par oubli. Elle est donc
//  lue depuis `SPERRE`, c'est-à-dire depuis la porte elle-même.
//
//  POURQUOI CETTE UNITÉ EXISTE, EN CLAIR.
//  Un Geschäftsführer sous pression a de bonnes raisons de vouloir que
//  quelqu'un parte sur un chantier. Le rôle du logiciel n'est pas de l'en
//  empêcher moralement — c'est de rendre impossible qu'une absence de permis
//  se transforme en « préférence à -50 points ». Le refus doit rester un
//  refus, y compris pour celui qui commande.
// ------------------------------------------------------------

/** Ce qui NE SE PONDÈRE PAS — dérivé de la porte (U0.2), jamais recopié.
 *  Le jour où `SPERRE` gagne un motif, il devient automatiquement
 *  non négociable ici. */
export const unantastbareGruende = () => Object.values(SPERRE);

/** Ce qui se règle : exactement les poids du classement, et rien d'autre. */
export const verhandelbareSchluessel = () => [...GEWICHT_SCHLUESSEL];

/** Les deux ensembles se touchent-ils ? Ils ne DOIVENT pas. Une clé
 *  présente des deux côtés serait une interdiction devenue réglable. */
export const grenzeIntakt = () => {
  const verrous = new Set(unantastbareGruende());
  return !verhandelbareSchluessel().some((k) => verrous.has(k));
};

/** Examine un réglage de Geschäftsführer AVANT de l'accepter.
 *
 *  Rend `{ gewichte, abgelehnt[], grund }` — ce qui a été retenu, et ce qui
 *  a été ÉCARTÉ avec son motif. Écarter en silence serait le pire des deux
 *  mondes : le GF croirait avoir desserré un verrou, et personne ne saurait
 *  qu'il a essayé. */
export function gfEinstellungPruefen(eigene = {}) {
  const e = eigene || {};
  const verrous = new Set(unantastbareGruende());
  const abgelehnt = [];
  for (const k of Object.keys(e)) {
    if (GEWICHT_SCHLUESSEL.includes(k)) continue;
    abgelehnt.push({
      schluessel: k,
      grund: verrous.has(k) || /darf|sperre|verbot|pflicht/i.test(k)
        ? "gesetzliche_sperre"     // il a vise un VERROU
        : "unbekannter_schluessel", // il a vise autre chose
    });
  }
  return {
    gewichte: gewichteFuer(STRATEGIE.BENUTZERDEFINIERT, e),
    abgelehnt,
    grund: abgelehnt.some((a) => a.grund === "gesetzliche_sperre")
      ? "Eine gesetzliche Sperre lässt sich nicht gewichten"
      : "",
  };
}

/** Un motif de refus reste-t-il un refus, quel que soit le barème ?
 *  La question se pose à l'envers de l'habitude : on ne demande pas si le
 *  barème autorise, on vérifie qu'il n'a AUCUN moyen d'autoriser. */
export const sperreBleibtSperre = (grund, gewichte) => {
  const g = gewichte || {};
  return unantastbareGruende().includes(grund) && !(grund in g);
};

// ============================================================
//  E7 · U7.4 — LE BARÈME ACTIF EST AFFICHÉ, ET TOUT CHANGEMENT S'ANNONCE.
//
//  Contrat : « Afficher le barème actif dans le cockpit. Tout changement
//  doit être annoncé, daté et attribué afin que le classement ne change
//  JAMAIS SILENCIEUSEMENT. »
//
//  LE DÉFAUT QUE ÇA FERME EST PARTICULIER : IL NE PRODUIT AUCUNE ERREUR.
//  Un barème modifié sans annonce ne casse rien. L'assistant continue de
//  proposer, les écrans continuent de s'afficher, et les propositions
//  changent — sans que personne puisse relier le changement à sa cause. Un
//  planificateur qui remarque « l'assistant propose n'importe quoi depuis
//  quelques jours » n'a aucun moyen de savoir que quelqu'un a déplacé un
//  poids. Il conclura que l'outil s'est dégradé.
//
//  C'est la troisième famille de cette campagne — le déclencheur manquant —
//  vue depuis la confiance : la règle est juste, elle s'applique, et rien ne
//  DIT qu'elle a changé.
//
//  D'OÙ LE REFUS D'UN CHANGEMENT ANONYME.
//  Un changement sans auteur ni date n'est pas enregistrable. Ce n'est pas
//  de la bureaucratie : c'est ce qui permet, six mois après, de répondre
//  « le 14.08, la direction a décidé de peser le coût trois fois plus » au
//  lieu de « je ne sais pas ». Même exigence que « un refus exige son motif »
//  et que la reprise nommée de U3.3.
// ------------------------------------------------------------

/** Ce que le cockpit affiche en permanence : quel barème classe, depuis
 *  quand, décidé par qui. Les trois ensemble — un seul des trois ne suffit
 *  pas à rendre un classement explicable. */
export function baremAnzeige(historie = [], heute = "", tt = (x) => x) {
  const aktiv = baremAm(historie, heute);
  if (!aktiv) {
    return { aktiv: null, text: tt("Noch nichts gewählt: es gilt die übliche Abwägung"),
      strategie: STRATEGIE.AUSGEWOGEN, seit: "", wer: "" };
  }
  const label = tt(STRATEGIE_LABEL[aktiv.strategie] || aktiv.strategie);
  const seit = isoVon(aktiv.abIso);
  const wer = clean(aktiv.wer);
  return {
    aktiv,
    strategie: aktiv.strategie,
    seit,
    wer,
    // « Günstig · seit 10.08.2026 · Geschäftsführung »
    // 16.10.2026 · BUGS-947 S127-6 — LE COMMENTAIRE PROMETTAIT « 10.08.2026 »,
    // LE TEXTE ECRIVAIT « 2026-08-10 ». `seit` reste ISO dans le champ, parce
    // que c'est une donnee et qu'elle se trie ; seul le TEXTE, qui se lit, se
    // met a l'allemand.
    text: [label, seit ? `${tt("seit")} ${seit.split("-").reverse().join(".")}` : "", wer]
      .filter(Boolean).join(" · "),
  };
}

/** Un changement de barème EXIGE son auteur et sa date. Sans eux, il n'est
 *  pas enregistré — parce qu'un classement qui change sans qu'on puisse dire
 *  qui l'a décidé n'est pas défendable devant la personne qu'il déclasse. */
export function baremWechsel({ von = null, nach = null, wer = "", abIso = "" } = {}) {
  const w = clean(wer), tag = isoVon(abIso);
  if (!nach || !clean(nach.strategie))
    return { ok: false, grund: "kein_barem", eintrag: null };
  if (!w) return { ok: false, grund: "kein_urheber", eintrag: null };
  if (!tag) return { ok: false, grund: "kein_datum", eintrag: null };

  const gAlt = von ? gewichteFuer(von.strategie, von.gewichte) : null;
  const gNeu = gewichteFuer(nach.strategie, nach.gewichte);
  const geaendert = gAlt
    ? GEWICHT_SCHLUESSEL.filter((k) => gAlt[k] !== gNeu[k])
      .map((k) => ({ schluessel: k, von: gAlt[k], nach: gNeu[k] }))
    : [];

  return {
    ok: true,
    grund: "",
    eintrag: {
      abIso: tag, wer: w, strategie: clean(nach.strategie),
      gewichte: gNeu, baremId: baremId(gNeu),
      // ce qui a REELLEMENT bouge — un « changement » qui ne change rien
      // doit se voir comme tel, sinon l historique se remplit de bruit.
      geaendert,
      ohneWirkung: !!gAlt && geaendert.length === 0,
    },
  };
}

/** L'annonce, en une phrase : ce qui a bougé, de combien, par qui.
 *  Les libellés passent par `tt` ; les nombres n'en ont pas besoin. */
/** 01.10.2026 · clause 306 — LES POIDS, PAR LEUR NOM DE MÉTIER. Un seul
 *  endroit : l'éditeur du réglage fin et la phrase d'après les lisent ici. */
export const GEWICHT_LABEL = {
  willArbeiten: "Meldung „ich will arbeiten“",
  note: "Leistungsbewertung",
  satz: "Stundensatz",
  monatsLast: "Stunden im Monat",
  zertifikatExpiriert: "Abgelaufener Nachweis",
  arbzgWarnung: "Warnung zur Arbeitszeit",
  wochenLastMax: "Wochenstunden überschritten",
  wochenLast: "Stunden in der Woche",
  bereitsGeplant: "Schon eingeplant",
  naehe: "Nähe zur Baustelle",
};

/** Ce qu'un poids est devenu, en un mot de métier : il pèse PLUS, MOINS, il
 *  ne compte PLUS, ou il compte DÉSORMAIS. On compare les valeurs absolues :
 *  « -1,8 » pèse plus que « -0,6 », quel que soit son signe. */
export function gewichtRichtung(von, nach) {
  const a = Math.abs(Number(von) || 0), b = Math.abs(Number(nach) || 0);
  if (a === b) return "gleich";
  if (b === 0) return "aus";
  if (a === 0) return "neu";
  return b > a ? "staerker" : "schwaecher";
}
export const RICHTUNG_TEXT = {
  staerker: "zählt stärker", schwaecher: "zählt schwächer",
  aus: "zählt nicht mehr", neu: "zählt jetzt mit", gleich: "unverändert",
};

/** CE QUE LE GESTE A FAIT, en phrase de métier (clause 306 ② : « ce qu'elle a
 *  fait après »). Avant : « satz -1.8 → -0.6 », que seul l'auteur du code
 *  lisait. Maintenant : « Stundensatz zählt schwächer ». Les nombres restent
 *  dans l'historique, pour le jour d'une contestation ; ils ne sont plus ce
 *  qu'on lit d'abord. */
export function baremWechselText(eintrag, tt = (x) => x) {
  const e = eintrag || null;
  if (!e) return "";
  const kopf = `${tt(STRATEGIE_LABEL[e.strategie] || e.strategie)} · ${e.abIso} · ${e.wer}`;
  if (e.ohneWirkung) return `${kopf} — ${tt("keine Auswirkung auf die Reihenfolge")}`;
  if (!e.geaendert.length) return kopf;
  const det = e.geaendert
    .map((g) => `${tt(GEWICHT_LABEL[g.schluessel] || g.schluessel)} ${tt(RICHTUNG_TEXT[gewichtRichtung(g.von, g.nach)])}`)
    .join(" · ");
  return `${kopf} — ${det}`;
}

// ============================================================
//  E8 · U8.1 — CE QU'ON AVAIT PRÉVU, CE QUI A EU LIEU.
//
//  Contrat : « Après Abschluss, enregistrer PRÉVISION VS RÉALITÉ : heures,
//  kilomètres, carburant, présence, coût. »
//
//  CE QUI EXISTE DÉJÀ, ET POURQUOI ÇA NE RÉPOND PAS.
//  `abschluss/logic.js` tient un `schnappschuss` et un
//  `abweichungZumSchnappschuss`. Mais il compare une PHOTO au MOIS QU'ELLE A
//  PHOTOGRAPHIÉ — « le mois clôturé a-t-il bougé depuis ? ». C'est utile, et
//  ce n'est pas la question de E8 : on veut savoir si ce qu'on avait PRÉVU
//  ressemblait à ce qui a EU LIEU.
//
//  LE PIÈGE, ET C'EST LE PLUS IMPORTANT DE L'UNITÉ.
//  Une prévision de 8 h face à une réalité INCONNUE donne un écart de… rien.
//  Pas de zéro : de rien. Écrire « écart : −8 h » reviendrait à reprocher au
//  plan une mesure qui n'a pas été prise. Et cet écart-là nourrirait ensuite
//  un coefficient de correction (U8.3) qui déformerait les prévisions
//  futures — sur la foi d'une donnée qui n'a jamais existé.
//
//  C'est G2 sous sa HUITIÈME forme, et la plus insidieuse : ici l'inconnu ne
//  se contente pas de fausser un affichage, il **s'apprend**.
//
//  D'où : un axe dont l'un des deux côtés manque est `unbekannt` et
//  `vergleichbar: false`. Il s'affiche — on veut voir qu'on ne sait pas —
//  mais il ne compte dans aucune moyenne.
// ------------------------------------------------------------

export const ACHSE = {
  STUNDEN: "stunden",
  KILOMETER: "kilometer",
  KRAFTSTOFF: "kraftstoff",
  ANWESENHEIT: "anwesenheit",
  KOSTEN: "kosten",
};

export const ACHSE_LABEL = {
  [ACHSE.STUNDEN]: "Stunden",
  [ACHSE.KILOMETER]: "Kilometer",
  [ACHSE.KRAFTSTOFF]: "Kraftstoff",
  [ACHSE.ANWESENHEIT]: "Anwesenheit",
  [ACHSE.KOSTEN]: "Kosten",
};

export const ACHSEN_REIHENFOLGE = [
  ACHSE.STUNDEN, ACHSE.KILOMETER, ACHSE.KRAFTSTOFF,
  ACHSE.ANWESENHEIT, ACHSE.KOSTEN,
];

// 16.10.2026 · BUGS-947 S127-8 — UNE CASE VIDE N'EST PAS UN ZERO MESURE.
// `Number("")` et `Number("   ")` valent 0, et 0 est fini : une mesure
// ABSENTE devenait donc un vrai zéro. L'écart s'affichait « -100 % » avec
// `vergleichbar: true`, et l'axe entrait au classement — alors que le
// commentaire juste en dessous dit l'inverse : « les deux côtés doivent être
// connus — sinon ce n'est pas un écart, c'est une ignorance ». Le vide, le
// blanc et le booléen rendent `null`, c'est-à-dire « unbekannt ».
const zahlOderNull = (x) => {
  if (x == null || typeof x === "boolean") return null;
  if (typeof x === "string" && x.trim() === "") return null;
  const n = Number(x);
  return Number.isFinite(n) ? n : null;
};

/** L'écart sur UN axe. Les deux côtés doivent être connus — sinon ce n'est
 *  pas un écart, c'est une ignorance, et elle se dit comme telle. */
export function achsenAbweichung(plan, ist, { lagePlan = LAGE.BERECHNET,
  lageIst = LAGE.GEMESSEN } = {}) {
  const p = zahlOderNull(plan), i = zahlOderNull(ist);
  if (p == null || i == null) {
    return { plan: p, ist: i, differenz: null, prozent: null,
      lage: LAGE.UNBEKANNT, vergleichbar: false,
      grund: p == null && i == null ? "beides_unbekannt"
        : (p == null ? "keine_prognose" : "keine_messung") };
  }
  // Le maillon le plus faible commande, comme partout (U0.3).
  const rang = Math.min(LAGE_RANG[lagePlan] ?? 0, LAGE_RANG[lageIst] ?? 0);
  const lage = Object.keys(LAGE_RANG).find((k) => LAGE_RANG[k] === rang) || LAGE.UNBEKANNT;
  const diff = Math.round((i - p) * 100) / 100;
  return {
    plan: p, ist: i, differenz: diff,
    // Un pourcentage sur une prevision NULLE n'existe pas : diviser par zero
    // donnerait « +infini % », qu un ecran afficherait sans sourciller.
    prozent: p === 0 ? null : Math.round((diff / Math.abs(p)) * 1000) / 10,
    lage, vergleichbar: darfRanken(lage), grund: "",
  };
}

/** La ligne complète d'une Schicht close : cinq axes, chacun avec son état.
 *
 *  `ref` identifie CE qu'on compare (semaine, chantier, jour, fonction) —
 *  sans quoi U8.2 ne pourrait pas regrouper, et une erreur systématique
 *  resterait invisible dans la masse. */
/** LES MOTIFS D'ÉCART, EN CLAIR.
 *
 *  `achsenAbweichung` produit des CODES (`keine_messung`…) — c'est la
 *  convention du dépôt : la logique rend un code stable, l'écran le rend
 *  lisible. Sans cette table l'écran affichait `keine_messung` tel quel, et
 *  seulement en allemand : `tt()` renvoie sa clé quand la langue EST
 *  l'allemand, donc le code passait en clair devant le lecteur allemand — le
 *  seul qui ne pouvait pas le prendre pour une traduction manquante.
 *
 *  Un code se teste par ce qu'il EST, une phrase se traduit. Les deux ont
 *  leur place, à condition qu'un seul endroit fasse le pont. */
const ABWEICHUNG_GRUND_TEXT = {
  keine_prognose: "Nichts geplant",
  keine_messung: "Nichts gemessen",
  beides_unbekannt: "Weder geplant noch gemessen",
};

export const abweichungGrundText = (code, tt = (x) => x) =>
  (ABWEICHUNG_GRUND_TEXT[code] ? tt(ABWEICHUNG_GRUND_TEXT[code]) : "");

export function prognoseGegenRealitaet({ ref = null, plan = {}, ist = {}, lagen = {} } = {}) {
  const achsen = {};
  for (const a of ACHSEN_REIHENFOLGE) {
    const l = (lagen || {})[a] || {};   // revue 11.11 : `lagen: null` ne fait plus tomber l'écran
    achsen[a] = achsenAbweichung((plan || {})[a], (ist || {})[a], l);
  }
  const vergleichbare = ACHSEN_REIHENFOLGE.filter((a) => achsen[a].vergleichbar);
  return {
    ref: ref || null,
    achsen,
    // Ce qui MANQUE est nomme — un bilan qui ne dit pas ce qu il ignore
    // laisse croire qu il a tout vu.
    fehlend: ACHSEN_REIHENFOLGE.filter((a) => !achsen[a].vergleichbar)
      .map((a) => ({ achse: a, name: ACHSE_LABEL[a], grund: achsen[a].grund })),
    vollstaendig: vergleichbare.length === ACHSEN_REIHENFOLGE.length,
    vergleichbareAchsen: vergleichbare.length,
  };
}

// ============================================================
//  E8 · U8.2 — UNE ERREUR SYSTÉMATIQUE N'EST PAS UN ÉCART.
//
//  Contrat : « Calculer les erreurs SYSTÉMATIQUES par Baustelle et fonction,
//  par exemple : `Frankfurt : temps sous-estimé de 12 % depuis 4 mois`. »
//
//  LA DIFFÉRENCE EST TOUT LE SUJET.
//  Une Schicht qui déborde de deux heures, c'est la vie. Le MÊME chantier qui
//  déborde de 12 % pendant quatre mois, c'est une prévision fausse — et une
//  chose qu'on peut corriger. Confondre les deux produit soit du bruit
//  permanent, soit des corrections appliquées à des accidents.
//
//  TROIS GARDES, ET CHACUNE FERME UNE FAÇON DE SE TROMPER.
//
//  ① LE NOMBRE DE MESURES, TOUJOURS DIT. Depuis le 24.12.2026 (ordre du
//     Chef) l'écart se dit dès la première Schicht mesurée, avec « 1
//     Messung » à côté : la personne juge ce que vaut le chiffre.
//
//  ② UN SENS COMMUN. Des écarts qui s'annulent (+30 %, −28 %, +25 %, −27 %)
//     ont une moyenne proche de zéro et ne sont PAS un système : c'est de
//     l'imprécision, pas un biais. On exige donc qu'une nette majorité
//     pointe dans la même direction.
//
//  ③ LA MÉDIANE, PAS LA MOYENNE. Une Schicht catastrophique (+400 %) tirerait
//     une moyenne à elle seule et inventerait un biais là où il n'y en a pas.
//     La médiane résiste ; c'est exactement pour ça qu'elle est là (même
//     raison qu'en U2.3).
//
//  ET CE QUI NE COMPTE PAS. Seuls les axes `vergleichbar` de U8.1 entrent :
//  un écart bâti sur une mesure manquante ne doit pas devenir une tendance.
//  Sans cette règle, l'unité apprendrait sur du vide — et U8.3 corrigerait
//  les prévisions futures d'après.
// ------------------------------------------------------------

/** En dessous, on ne conclut pas. Réglable, mais posé ici pour être relu à
 *  un seul endroit — et pour qu'un changement soit une décision. */
export const SYSTEMATIK_MIN_PROBEN = 1;   // ordre du Chef, 24.12.2026 : plus de minimum inventé (hier 5) : la phrase dit sur combien de mesures

/** Part des écarts qui doivent pointer dans le même sens. En dessous, c'est
 *  de l'imprécision, pas un biais. */
export const SYSTEMATIK_EINIGKEIT = 0.7;

/** Le seuil au-delà duquel un biais mérite d'être dit. Un système de 1 % est
 *  vrai et sans intérêt : le signaler userait l'attention pour rien. */
export const SYSTEMATIK_SCHWELLE_PROZENT = 5;

/** Regroupe les lignes de U8.1 et cherche un BIAIS, pas un écart.
 *
 *  `schluesselVon(ref)` dit comment grouper — par Baustelle, par fonction,
 *  ou par les deux. L'appelant choisit : ce n'est pas à cette fonction de
 *  décider ce qui fait sens dans l'entreprise.
 *
 *  Rend une entrée par groupe, TOUJOURS — y compris ceux dont on ne peut
 *  rien dire, avec leur motif. Un groupe qui disparaît parce qu'on n'a pas
 *  assez de mesures se lit comme un groupe sans problème. */
export function systematischeFehler(zeilen = [], {
  achse = ACHSE.STUNDEN,
  schluesselVon = (ref) => clean((ref || {}).baustelle),
  minProben = SYSTEMATIK_MIN_PROBEN,
  einigkeit = SYSTEMATIK_EINIGKEIT,
  schwelle = SYSTEMATIK_SCHWELLE_PROZENT,
} = {}) {
  const gruppen = new Map();
  for (const z of zeilen || []) {
    const a = z && z.achsen && z.achsen[achse];
    if (!a) continue;
    const k = schluesselVon(z.ref);
    if (!k) continue;
    if (!gruppen.has(k)) gruppen.set(k, { gruppe: k, proben: [], verworfen: 0 });
    const g = gruppen.get(k);
    // SEULS les axes comparables entrent. Un ecart bati sur une mesure
    // manquante ne doit pas devenir une tendance.
    if (!a.vergleichbar || a.prozent == null) { g.verworfen++; continue; }
    g.proben.push(a.prozent);
  }

  // 16.10.2026 · BUGS-947 S130-1 — LE CONSTAT PORTE SON AXE.
  // Aucun des objets rendus ne portait `achse` : `systematikText` lit
  // `ACHSE_LABEL[b.achse]` et retombait donc TOUJOURS sur « Stunden ». Un
  // biais de KILOMETRES ou de COUTS s'annonçait « Frankfurt : temps
  // sous-estimé de 12 % » — le bon chiffre sous le mauvais nom, et c'est le
  // pire des deux mondes : la phrase a l'air juste. L'axe est l'une des
  // entrées de cette fonction ; il ressort avec chaque constat.
  return [...gruppen.values()].map((g) => {
    const n = g.proben.length;
    if (n < minProben) {
      return { ...g, achse, n, systematisch: false, medianProzent: null, richtung: "",
        einigkeit: null, grund: "zu_wenige_proben" };
    }
    const hoch = g.proben.filter((p) => p > 0).length;
    const tief = g.proben.filter((p) => p < 0).length;
    const anteil = Math.max(hoch, tief) / n;
    const med = Math.round(median(g.proben) * 10) / 10;   // 11.11 (audit F11) : « 10.350000000000001 % » à l'écran
    const richtung = med > 0 ? "unterschaetzt" : (med < 0 ? "ueberschaetzt" : "");
    if (anteil < einigkeit) {
      return { ...g, achse, n, systematisch: false, medianProzent: med, richtung: "",
        einigkeit: Math.round(anteil * 100) / 100, grund: "kein_gemeinsamer_sinn" };
    }
    if (Math.abs(med) < schwelle) {
      return { ...g, achse, n, systematisch: false, medianProzent: med, richtung,
        einigkeit: Math.round(anteil * 100) / 100, grund: "unter_schwelle" };
    }
    return { ...g, achse, n, systematisch: true, medianProzent: med, richtung,
      einigkeit: Math.round(anteil * 100) / 100, grund: "" };
  });
}

/** La phrase du contrat : « Frankfurt : temps sous-estimé de 12 % ».
 *  Les libellés passent par `tt` ; les nombres et le nom du groupe non. */
export function systematikText(befund, tt = (x) => x) {
  const b = befund || null;
  if (!b || !b.systematisch) return "";
  const was = tt(ACHSE_LABEL[b.achse] || ACHSE_LABEL[ACHSE.STUNDEN]);
  const wie = tt(b.richtung === "unterschaetzt" ? "unterschätzt" : "überschätzt");
  return `${b.gruppe} : ${was} ${wie} ${tt("um")} ${Math.abs(b.medianProzent)} % (${b.n} ${tt(b.n === 1 ? "Messung" : "Messungen")})`;
}

// ============================================================
//  E8 · U8.3 — UN COEFFICIENT VISIBLE, BORNÉ, ET QU'ON PEUT REMETTRE À ZÉRO.
//
//  Contrat : « Toute correction des futures prévisions doit utiliser un
//  coefficient VISIBLE et RÉINITIALISABLE. PAS D'APPRENTISSAGE OPAQUE. »
//
//  POURQUOI CETTE UNITÉ EST LA PLUS DANGEREUSE DE E8.
//  Les deux précédentes constatent. Celle-ci AGIT : elle modifie les
//  prévisions futures. Un logiciel qui s'ajuste tout seul et sans le dire
//  devient une boîte noire — et le jour où ses propositions dérivent,
//  personne ne peut remonter à la cause, parce qu'il n'y a pas de geste
//  humain à retrouver. C'est U7.4 en pire : là au moins il y avait quelqu'un
//  à qui attribuer le changement.
//
//  TROIS DANGERS, TROIS GARDES.
//
//  ① L'EMPILEMENT. Si la prévision est déjà corrigée de +12 % et qu'on
//     mesure encore +12 % d'écart sur la prévision CORRIGÉE, appliquer un
//     second facteur donne +25 %, puis +40 %… Le coefficient diverge sans
//     que rien ne signale l'emballement. Il REMPLACE donc, il ne se
//     multiplie jamais — et il se calcule toujours contre la prévision
//     BRUTE.
//
//  ② L'ABSENCE DE BORNE. Une mauvaise série (un chantier exceptionnel, une
//     panne) produirait un facteur de 3 ou 4 qui ruinerait toute la
//     planification. Le facteur est borné, et quand la borne mord, ELLE LE
//     DIT — un plafond silencieux ferait croire à une mesure.
//
//  ③ L'OPACITÉ. Un facteur qui ne dit pas d'où il vient n'est pas
//     contestable, donc jamais corrigé. Chacun porte son constat, son nombre
//     de mesures et sa date. « 1,12 depuis le 15.08, sur 6 mesures à
//     Frankfurt » se discute ; « 1,12 » ne se discute pas.
//
//  ET LA REMISE À ZÉRO EST UN GESTE, PAS UNE OPTION. `korrekturZuruecksetzen`
//  rend exactement 1 — pas « la valeur d'avant », qui serait encore une
//  mémoire. Remettre à zéro doit être une sortie complète.
// ------------------------------------------------------------

/** La borne. Au-delà, ce n'est plus une correction : c'est un autre métier,
 *  et il faut un humain. */
export const KORREKTUR_MAX = 1.5;
export const KORREKTUR_MIN = 0.5;
export const KORREKTUR_NEUTRAL = 1;

/** Fabrique un coefficient DEPUIS un constat de U8.2 — jamais depuis un
 *  écart isolé. Si le constat n'est pas systématique, il n'y a pas de
 *  correction à faire : rendre `1` est la bonne réponse, et il le dit. */
export function korrekturFaktor(befund, { am = "" } = {}) {
  const b = befund || null;
  if (!b || !b.systematisch || b.medianProzent == null) {
    return { faktor: KORREKTUR_NEUTRAL, gruppe: (b && b.gruppe) || "", n: (b && b.n) || 0,
      seit: isoVon(am) || "", begrenzt: false, aktiv: false,
      grund: (b && b.grund) || "kein_befund" };
  }
  const roh = 1 + (b.medianProzent / 100);
  const faktor = Math.min(KORREKTUR_MAX, Math.max(KORREKTUR_MIN, roh));
  return {
    faktor: Math.round(faktor * 1000) / 1000,
    gruppe: b.gruppe, n: b.n, richtung: b.richtung,
    seit: isoVon(am) || "",
    // Quand la borne mord, ELLE LE DIT : un plafond silencieux ferait croire
    // a une mesure.
    begrenzt: roh !== faktor,
    rohFaktor: Math.round(roh * 1000) / 1000,
    aktiv: true, grund: "",
  };
}

/** Applique la correction à une prévision BRUTE.
 *
 *  `prognoseRoh` est toujours la prévision NON corrigée — c'est ce qui
 *  empêche l'empilement. Rend aussi la valeur brute, pour qu'un écran
 *  puisse montrer les deux et que personne n'ait à croire sur parole. */
export function korrigiertePrognose(prognoseRoh, korrektur) {
  const p = (prognoseRoh == null || !Number.isFinite(+prognoseRoh)) ? null : +prognoseRoh;
  const k = korrektur || { faktor: KORREKTUR_NEUTRAL, aktiv: false };
  if (p == null) return { roh: null, korrigiert: null, faktor: k.faktor || KORREKTUR_NEUTRAL,
    aktiv: false, grund: "keine_prognose" };
  if (!k.aktiv || k.faktor === KORREKTUR_NEUTRAL)
    return { roh: p, korrigiert: p, faktor: KORREKTUR_NEUTRAL, aktiv: false, grund: "" };
  return {
    roh: p,
    korrigiert: Math.round(p * k.faktor * 100) / 100,
    faktor: k.faktor, aktiv: true, gruppe: k.gruppe, n: k.n, seit: k.seit, grund: "",
  };
}

/** La remise à zéro : un geste, une sortie complète. Pas « la valeur
 *  d'avant » — qui serait encore une mémoire. */
export const korrekturZuruecksetzen = (gruppe = "") => ({
  faktor: KORREKTUR_NEUTRAL, gruppe: clean(gruppe), n: 0, seit: "",
  begrenzt: false, aktiv: false, grund: "zurueckgesetzt",
});

/** La phrase qui rend le coefficient contestable. Sans elle, il n'est qu'un
 *  nombre — et un nombre ne se discute pas. */
export function korrekturText(k, tt = (x) => x) {
  const x = k || null;
  if (!x || !x.aktiv) return tt("Keine Korrektur — Prognose unverändert");
  const teile = [`${tt("Korrektur")} ×${x.faktor}`];
  if (x.gruppe) teile.push(x.gruppe);
  if (x.n) teile.push(`${x.n} ${tt(x.n === 1 ? "Messung" : "Messungen")}`);
  if (x.seit) teile.push(`${tt("seit")} ${x.seit}`);
  if (x.begrenzt) teile.push(tt("begrenzt — Rohwert wäre") + ` ×${x.rohFaktor}`);
  return teile.join(" · ");
}

// ============================================================
//  E9 · U9.1 — CE QUI N'EST PAS ÉVALUABLE NE S'OPTIMISE PAS.
//
//  Contrat : « L'optimiseur ne travaille que sur les Schichten dont les
//  données sont suffisamment complètes. Les autres apparaissent dans une
//  liste `nicht bewertbar` AVEC LES CAUSES. »
//
//  POURQUOI C'EST LA PREMIÈRE UNITÉ DE E9 ET PAS LA DERNIÈRE.
//  Un optimiseur qui accepte des données trouées produit des économies
//  imaginaires. Il proposera de déplacer quelqu'un « pour économiser 40 € »
//  alors que le 40 € vient d'un poste manquant compté zéro. Et comme le
//  chiffre est précis, il sera cru.
//
//  Toute la campagne a construit de quoi refuser ça : `schichtKosten` (U5.1)
//  rend déjà `vollstaendig` et `fehlend[]`. **Il n'y a rien à réinventer —
//  seulement à s'en servir comme d'une porte.**
//
//  ET LA LISTE DES ÉCARTÉS EST LE VRAI PRODUIT DE L'UNITÉ.
//  On pourrait croire que l'important est ce qui passe. C'est l'inverse : la
//  liste `nicht bewertbar`, avec ses causes, est **la liste des réparations
//  à faire**. Une Schicht écartée parce qu'il manque une adresse de départ
//  n'est pas un échec de l'optimiseur — c'est un travail identifié, nommé et
//  attribuable. C'est le même geste qu'en U1.5 : montrer le trou à l'endroit
//  où quelqu'un peut le combler.
//
//  Un optimiseur qui SILENCIEUSEMENT ignore ce qu'il ne sait pas évaluer
//  fait exactement le contraire : il fait disparaître le travail à faire.
// ------------------------------------------------------------

/** Combien de postes de coût doivent être connus pour qu'une Schicht soit
 *  jugeable. Pas tous : exiger la perfection viderait l'optimiseur. Mais
 *  assez pour qu'une économie annoncée veuille dire quelque chose. */
export const BEWERTBAR_MIN_POSTEN = 3;

/** Une Schicht est-elle évaluable ? Rend TOUJOURS le motif — c'est lui qui
 *  transforme un rejet en travail identifié. */
export function bewertbarkeit(kosten, { minPosten = BEWERTBAR_MIN_POSTEN } = {}) {
  const k = kosten || null;
  if (!k || !Array.isArray(k.posten)) {
    return { bewertbar: false, bekannt: 0, fehlend: [], grund: "keine_kosten" };
  }
  const bekannt = k.posten.filter((p) => p && p.betrag != null).length;
  const fehlend = (k.fehlend || []).map((f) => ({ name: f.name, grund: f.grund }));

  // Un total qui n a le droit d etre oppose a aucun autre (U0.3) ne peut pas
  // servir a dire « celle-ci coute moins cher que celle-la » — et c est
  // exactement ce qu un optimiseur fait toute la journee.
  if (!k.vergleichbar) {
    return { bewertbar: false, bekannt, fehlend,
      grund: bekannt < minPosten ? "zu_wenige_posten" : "nicht_vergleichbar" };
  }
  if (bekannt < minPosten) {
    return { bewertbar: false, bekannt, fehlend, grund: "zu_wenige_posten" };
  }
  return { bewertbar: true, bekannt, fehlend, grund: "" };
}

/** Sépare ce qui s'optimise de ce qui se répare.
 *
 *  Rend `{ bewertbar[], nichtBewertbar[] }` — jamais une liste seule. Un
 *  optimiseur qui ne rendrait que les évaluables ferait disparaître le
 *  travail à faire, et personne ne saurait pourquoi il propose si peu. */
export function optimierbareSchichten(schichten = [], { minPosten = BEWERTBAR_MIN_POSTEN } = {}) {
  const ok = [], nein = [];
  for (const s of schichten || []) {
    if (!s) continue;
    const b = bewertbarkeit(s.kosten, { minPosten });
    (b.bewertbar ? ok : nein).push({ ...s, bewertung: b });
  }
  return {
    bewertbar: ok,
    nichtBewertbar: nein,
    gesamt: ok.length + nein.length,
    // La proportion dit a elle seule si l optimiseur a de quoi travailler.
    anteilBewertbar: (ok.length + nein.length)
      ? Math.round((ok.length / (ok.length + nein.length)) * 100) / 100 : null,
  };
}

/** Les réparations à faire, regroupées par cause et comptées.
 *  C'est le VRAI produit de U9.1 : « 4 × Keine Startadresse » se répare ;
 *  « 4 Schichten non évaluables » ne se répare pas. */
export function reparaturenListe(nichtBewertbar = []) {
  const je = new Map();
  for (const s of nichtBewertbar || []) {
    for (const f of ((s.bewertung && s.bewertung.fehlend) || [])) {
      const k = `${f.name}|${f.grund}`;
      if (!je.has(k)) je.set(k, { name: f.name, grund: f.grund, anzahl: 0, schichten: [] });
      const e = je.get(k);
      e.anzahl++;
      if (s.ref) e.schichten.push(s.ref);
    }
  }
  return [...je.values()].sort((a, b) => b.anzahl - a.anzahl);
}

// ============================================================
//  E9 · U9.2 — LE GAIN NE SE MONTRE JAMAIS SEUL.
//
//  Contrat : « Présenter les optimisations UNE PAR UNE, avec le gain ET les
//  conséquences humaines, ex. `4 € économisés / 6 confirmations à
//  redemander`. »
//
//  L'EXEMPLE DU CONTRAT EST CHOISI, ET IL FAUT LE LIRE.
//  Quatre euros contre six confirmations : c'est une mauvaise affaire, et
//  elle ne se voit QUE si les deux nombres sont côte à côte. Un écran qui
//  annonce « économisez 4 € » obtiendra un clic ; le même écran qui annonce
//  « 4 € · 6 personnes à rappeler » obtiendra une hésitation. **C'est
//  l'hésitation qu'on cherche.**
//
//  UNE PAR UNE, ET POURQUOI.
//  Vingt optimisations présentées ensemble se lisent comme un total — « 340 €
//  d'économies » — et on les accepte en bloc. Séparées, chacune doit
//  justifier son propre coût humain. Le contrat dit « une par une » pour
//  cette raison, pas pour la mise en page.
//
//  CE QUI COMPTE COMME CONSÉQUENCE HUMAINE.
//  Pas « des changements » : des gens. Une confirmation à redemander est un
//  message à quelqu'un qui avait déjà répondu. Un retrait est une journée
//  qu'on retire à quelqu'un qui l'avait peut-être organisée. Ces choses se
//  COMPTENT, et le compte se montre.
//
//  ET LE RAPPORT SE DIT, SANS DÉCIDER À LA PLACE DE PERSONNE.
//  `verhaeltnis` dit combien d'euros par personne dérangée. Il ne cache
//  rien, ne trie rien, ne refuse rien — U9.3 garantit que la décision reste
//  humaine. Il donne juste au planificateur le chiffre qu'il aurait calculé
//  de tête, et plus vite que lui.
// ------------------------------------------------------------

/** Le seuil sous lequel une optimisation est signalée comme « chère en
 *  humain » : moins de 5 € par personne dérangée. Un choix, pas une loi —
 *  posé ici pour être relu et discuté. */
export const MAGERER_GEWINN_JE_PERSON = 5;

/** UNE optimisation, avec tout ce qu'il faut pour la refuser en connaissance
 *  de cause.
 *
 *  `ersparnis` doit venir d'un coût `vergleichbar` (U9.1) — sinon le gain
 *  est imaginaire et cette unité refuse de l'annoncer. */
export function optimierungVorschlag({
  titel = "", aktionen = [], ersparnis = null, ersparnisLage = LAGE.UNBEKANNT,
  bestaetigungenNeu = 0, entfernte = [], hinzugefuegte = [],
} = {}) {
  const gewinn = (ersparnis == null || !Number.isFinite(+ersparnis)) ? null : +ersparnis;
  const darfGezeigt = gewinn != null && darfRanken(ersparnisLage);

  // Les personnes DERANGEES, comptees une seule fois chacune : quelqu un
  // qu on retire ET qu on replace ailleurs n est pas deux personnes.
  const personen = [...new Set([
    ...(entfernte || []).map(String).filter(Boolean),
    ...(hinzugefuegte || []).map(String).filter(Boolean),
  ])];
  const nBest = Math.max(0, Math.floor(+bestaetigungenNeu || 0));

  const jePerson = (darfGezeigt && personen.length)
    ? Math.round((gewinn / personen.length) * 100) / 100 : null;

  return {
    titel: clean(titel),
    aktionen: [...(aktionen || [])],
    gewinn: darfGezeigt ? Math.round(gewinn * 100) / 100 : null,
    gewinnLage: ersparnisLage,
    // Un gain qu on n a pas le droit d opposer a un autre ne s annonce pas
    // comme une economie — il se declare inconnu (U0.3 / G2).
    gewinnGrund: darfGezeigt ? "" : (gewinn == null ? "keine_ersparnis" : "nicht_vergleichbar"),
    folgen: {
      bestaetigungenNeu: nBest,
      personen,
      anzahlPersonen: personen.length,
      entfernte: [...new Set((entfernte || []).map(String).filter(Boolean))],
      hinzugefuegte: [...new Set((hinzugefuegte || []).map(String).filter(Boolean))],
    },
    verhaeltnis: jePerson,
    mager: jePerson != null && jePerson < MAGERER_GEWINN_JE_PERSON,
  };
}

/** La phrase du contrat : « 4 € économisés / 6 confirmations à redemander ».
 *  Les deux moitiés, toujours — c'est la juxtaposition qui informe. */
export function optimierungText(v, tt = (x) => x, waehrung = "EUR") {
  const o = v || null;
  if (!o) return "";
  const gauche = o.gewinn == null
    ? tt("Ersparnis unbekannt")
    : `${o.gewinn} ${waehrung} ${tt("gespart")}`;
  const rechts = [];
  if (o.folgen.bestaetigungenNeu)
    rechts.push(`${o.folgen.bestaetigungenNeu} ${tt("Bestätigungen erneut einholen")}`);
  if (o.folgen.anzahlPersonen)
    rechts.push(`${o.folgen.anzahlPersonen} ${tt("Personen betroffen")}`);
  // Meme sans consequence chiffree, on ne laisse pas le gain seul : on dit
  // qu il n y en a pas. Un gain sans contrepartie affichee se lit comme un
  // cadeau, et un cadeau ne se refuse pas.
  if (!rechts.length) rechts.push(tt("keine Rückfragen nötig"));
  return `${gauche} / ${rechts.join(" · ")}`;
}

/** Une par une, jamais en bloc. Rend la liste des propositions INDIVIDUELLES,
 *  et refuse de fournir un total : « 340 € d'économies » se signe d'un clic,
 *  vingt décisions séparées non. */
export function optimierungenEinzeln(vorschlaege = []) {
  const liste = (vorschlaege || []).filter(Boolean);
  return {
    vorschlaege: liste,
    anzahl: liste.length,
    // On NE rend PAS de somme des gains. C est deliberé, et c est ecrit ici
    // pour qu un ajout futur soit une decision consciente.
    mager: liste.filter((v) => v.mager).length,
  };
}

// ============================================================
//  E9 · U9.3 — JAMAIS D'APPLICATION AUTOMATIQUE.
//
//  Contrat : « JAMAIS d'application automatique. Le bouton doit être
//  `Lösungen vorschlagen`, pas `Probleme automatisch lösen`.
//  L'Einsatzleiter choisit. »
//
//  LE CONTRAT PARLE D'UN LIBELLÉ DE BOUTON, ET CE N'EST PAS ANECDOTIQUE.
//  « Résoudre automatiquement les problèmes » promet que la machine sait
//  mieux. « Proposer des solutions » dit qu'elle aide. Entre les deux il n'y
//  a qu'un mot, et toute la différence entre un outil et une autorité.
//
//  Un Einsatzleiter qui clique sur « résoudre automatiquement » n'a pas
//  décidé — il a accepté. Et quand la proposition était mauvaise, il devra
//  quand même l'expliquer à la personne qu'elle a déplacée. On ne lui rend
//  pas service en lui retirant le geste.
//
//  MAIS UN LIBELLÉ NE GARANTIT RIEN.
//  On pourrait écrire le bon texte et laisser une fonction `alleAnwenden()`
//  à côté. La garantie doit être la même qu'en U6.3 : **il n'existe aucune
//  fonction qui applique**. Ce module propose, compte, explique — et
//  s'arrête. L'application passe par U6.2 (verdict par action) puis par le
//  chemin d'écriture réel, avec un humain nommé à chaque bout.
//
//  ET L'ACCEPTATION PORTE UN NOM.
//  Comme la reprise d'une Aufgabe (U3.3) et le changement de barème (U7.4) :
//  sans humain nommé, rien n'est enregistré. « Accepté par (vide) » est
//  exactement la trace qu'on ne peut pas relire six mois plus tard — et
//  celle qu'on cherche justement quand une décision a mal tourné.
// ------------------------------------------------------------

/** Le libellé, fixé ici pour qu'un écran ne puisse pas l'inventer. */
export const OPTIMIERER_BESCHRIFTUNG = "Lösungen vorschlagen";

/** Ce qu'aucun bouton de cet écran ne doit jamais dire. Nommé pour être
 *  benché — et pour qu'un ajout futur soit une décision. */
export const OPTIMIERER_VERBOTENE_BESCHRIFTUNG = [
  "Probleme automatisch lösen",
  "Automatisch anwenden",
  "Alle übernehmen",
];

/** Accepter UNE proposition — un humain nommé, une date, et la proposition
 *  telle qu'elle a été vue. Ne l'applique pas : rend de quoi l'appliquer
 *  par le chemin normal (U6.2). */
export function optimierungAnnehmen(vorschlag, { wer = "", am = "" } = {}) {
  const v = vorschlag || null;
  if (!v) return { ok: false, grund: "kein_vorschlag", aktionen: [] };
  const w = clean(wer);
  if (!w) return { ok: false, grund: "kein_einsatzleiter", aktionen: [] };
  const tag = isoVon(am);
  if (!tag) return { ok: false, grund: "kein_datum", aktionen: [] };
  return {
    ok: true, grund: "",
    // Les actions partent vers U6.2, qui les rejouera UNE PAR UNE par le
    // chemin normal — droits, controles, impacts, Verlauf, notifications.
    aktionen: [...(v.aktionen || [])],
    angenommen: {
      titel: v.titel || "", wer: w, am: tag,
      gewinn: v.gewinn, folgen: v.folgen,
      // Ce qu il a VU en acceptant : si la proposition change ensuite, on
      // saura qu il n a pas accepte celle-la.
      mager: !!v.mager, verhaeltnis: v.verhaeltnis == null ? null : v.verhaeltnis,
    },
  };
}

/** Refuser est un acte aussi, et il vaut d'être gardé : un refus répété sur
 *  le même motif dit quelque chose du barème ou des données. Le motif est
 *  obligatoire — « refusé » sans raison n'apprend rien à personne. */
export function optimierungAblehnen(vorschlag, { wer = "", am = "", grund = "" } = {}) {
  const w = clean(wer), g = clean(grund), tag = isoVon(am);
  if (!vorschlag) return { ok: false, grund: "kein_vorschlag" };
  if (!w) return { ok: false, grund: "kein_einsatzleiter" };
  if (!g) return { ok: false, grund: "kein_motiv" };
  if (!tag) return { ok: false, grund: "kein_datum" };
  return { ok: true, grund: "",
    abgelehnt: { titel: vorschlag.titel || "", wer: w, am: tag, motiv: g } };
}

// ============================================================
//  DETTE 5 — GROUPER PAR PERSONNE DOIT ÊTRE UNE DÉCISION.
//
//  `systematischeFehler` (U8.2) groupe par ce que l'appelant veut : par
//  Baustelle, par fonction, par les deux. C'est correct — ce n'est pas à
//  elle de décider ce qui fait sens dans l'entreprise.
//
//  MAIS UN REGROUPEMENT EST DANGEREUX, ET UN SEUL.
//  `schluesselVon: (ref) => ref.mitarbeiter` produirait « Anna dépasse ses
//  horaires de 12 % depuis 4 mois » — c'est-à-dire une NOTE DE PERSONNE,
//  calculée à partir d'écarts de planification, sans qu'elle le sache et
//  sans qu'aucun humain l'ait décidé.
//
//  C'est exactement ce que D1 et U2.2 ont passé une étape entière à
//  empêcher : la note d'un Mitarbeiter doit être ÉVÉNEMENTIELLE, datée,
//  motivée, réversible (art. 22 RGPD). Une moyenne d'écarts n'est rien de
//  tout ça — et elle aurait l'air plus objective, ce qui la rendrait plus
//  difficile à contester.
//
//  CE QUE JE FAIS, ET CE QUE JE NE FAIS PAS.
//  Je n'interdis pas. Une entreprise peut avoir une raison légitime de
//  regarder ça, et un logiciel qui refuse sans expliquer se contourne. Mais
//  ça ne doit pas pouvoir arriver **par distraction** : le paramètre existe,
//  il porte un nom qui dit ce qu'il fait, et sans lui le regroupement par
//  personne est écarté avec son motif.
//
//  Une porte qu'on doit ouvrir volontairement n'empêche personne. Elle
//  empêche seulement de passer sans s'en apercevoir.
// ------------------------------------------------------------

/** Les champs d'une `ref` qui désignent une PERSONNE. Dérivés d'un seul
 *  endroit pour qu'un champ ajouté demain n'échappe pas à la règle. */
export const PERSONEN_FELDER = ["mitarbeiter", "maId", "name", "person", "wer"];

/** Un regroupement vise-t-il une personne ? On teste la CLÉ PRODUITE contre
 *  les valeurs personnelles de la `ref` — pas le code de la fonction, qu'on
 *  ne peut pas lire de façon fiable. */
export function gruppiertNachPerson(schluesselVon, refs = []) {
  if (typeof schluesselVon !== "function") return false;
  for (const ref of refs || []) {
    if (!ref) continue;
    const k = clean(schluesselVon(ref));
    if (!k) continue;
    for (const f of PERSONEN_FELDER) {
      const v = clean(ref[f]);
      if (v && (k === v || k.split(/\s*[·|:,/;]\s*/).includes(v))) return true;   // revue 11.11 : « Baustelle · Mitarbeiter » groupe aussi par personne
    }
  }
  return false;
}

/** `systematischeFehler`, mais qui refuse de juger une PERSONNE tant que
 *  personne ne l'a décidé.
 *
 *  `ueberPersonen: true` est le geste explicite. Sans lui, le résultat est
 *  vide et dit pourquoi — au lieu de produire un chiffre qui pèsera sur
 *  quelqu'un. */
export function systematikOhnePersonenurteil(zeilen = [], optionen = {}) {
  const o = optionen || {};
  const refs = (zeilen || []).map((z) => z && z.ref).filter(Boolean);
  const vise = gruppiertNachPerson(o.schluesselVon
    || ((ref) => clean((ref || {}).baustelle)), refs);

  if (vise && !o.ueberPersonen) {
    return {
      befunde: [],
      abgelehnt: true,
      grund: "personenurteil_nicht_angefordert",
      hinweis: "Ein Befund je Person ist eine Bewertung von Menschen — "
        + "sie muss ausdrücklich angefordert werden",
    };
  }
  return {
    befunde: systematischeFehler(zeilen, o),
    abgelehnt: false,
    grund: "",
    // Meme quand c est demande, on le DIT : un ecran qui affiche des
    // constats par personne doit pouvoir signaler ce qu il montre.
    ueberPersonen: !!vise,
    hinweis: vise ? "Bewertung von Personen — ausdrücklich angefordert" : "",
  };
}

// ============================================================
//  DETTE 1 — LE MOTEUR DE LA FILE DE REMPLISSAGE (SANS LA LANCER).
//
//  U4.1 avait posé la matrice, sa clé, son état de donnée et la liste des
//  trajets manquants. Ce qui restait, c'était le RUNNER : ce qui prend un
//  élément de la file, respecte le rythme, encaisse un échec et s'arrête.
//
//  POURQUOI JE L'ÉCRIS SANS LE LANCER.
//  Le lancer veut dire solliciter Nominatim — un service public gratuit —
//  en rafale sur des centaines de trajets, et écrire dans le KV de
//  production. Ce sont deux actes qui se décident, pas qui s'entreprennent
//  en passant. Le moteur, lui, se teste entièrement à sec.
//
//  QUATRE CHOSES QU'UN RUNNER NAÏF FAIT MAL, ET QU'ON FERME ICI.
//
//  ① IL NE S'ARRÊTE PAS. Une file de 400 trajets à 1,1 s tient plus de sept
//     minutes. Si l'écran se ferme, le travail doit cesser — sinon il
//     continue de cogner un service public pour un écran que personne ne
//     regarde. D'où `weiter()` : le runner DEMANDE la permission à chaque
//     tour, il ne la suppose pas.
//
//  ② IL RÉESSAIE ÉTERNELLEMENT. Une adresse introuvable le restera. La
//     réessayer à chaque passage, c'est boucler sur la même erreur pour
//     toujours. On compte les échecs, et au-delà d'un seuil on RENONCE — en
//     inscrivant `unbekannt` avec son motif, ce qui est une réponse.
//
//  ③ IL CONFOND « PAS TROUVÉ » ET « PAS PU DEMANDER ». Une adresse que le
//     service ne connaît pas est une donnée manquante DÉFINITIVE ; une
//     coupure réseau est temporaire. Les traiter pareil fait perdre l'une ou
//     boucler sur l'autre.
//
//  ④ IL AVANCE MÊME QUAND IL N'A RIEN APPRIS. Un tour qui n'écrit rien doit
//     se voir, sinon on croit progresser.
// ------------------------------------------------------------

/** Au-delà, on renonce à ce trajet et on écrit `unbekannt` avec son motif.
 *  Renoncer est une réponse ; réessayer indéfiniment n'en est pas une. */
export const GEO_MAX_VERSUCHE = 3;

export const GEO_ERGEBNIS = {
  GESCHRIEBEN: "geschrieben",     // une case de plus est connue
  NICHT_GEFUNDEN: "nicht_gefunden", // le service ne connait pas -> definitif
  NETZ: "netz",                   // coupure -> temporaire, on retentera
  AUFGEGEBEN: "aufgegeben",       // trop d essais -> `unbekannt` inscrit
  GEWARTET: "gewartet",           // le rythme n etait pas venu
  GESTOPPT: "gestoppt",           // l appelant a dit stop
};

/** UN tour de file, sans horloge cachée et sans réseau propre.
 *
 *  `holen(strecke)` est fourni par l'appelant : c'est LUI qui parle au
 *  réseau. Ce moteur décide seulement s'il faut demander, quoi écrire, et
 *  quand renoncer. Il se teste donc entièrement à sec.
 *
 *  Rend `{ ergebnis, matrix, versuche, wartenMs }` — jamais d'effet. */
export async function geoTakt({
  matrix = {}, strecken = [], versuche = {},
  holen = null, weiter = () => true,
  letzterAufruf = 0, jetzt = 0, pauseMs = GEO_PAUSE_MS,
  maxVersuche = GEO_MAX_VERSUCHE,
} = {}) {
  if (!weiter()) {
    return { ergebnis: GEO_ERGEBNIS.GESTOPPT, matrix: { ...matrix }, versuche: { ...versuche }, wartenMs: 0 };
  }
  const naechste = (strecken || [])[0];
  if (!naechste || typeof holen !== "function") {
    return { ergebnis: GEO_ERGEBNIS.GESTOPPT, matrix: { ...matrix }, versuche: { ...versuche }, wartenMs: 0 };
  }
  const rythme = darfGeoAufrufen({ letzterAufruf, jetzt, pauseMs });
  if (!rythme.darf) {
    return { ergebnis: GEO_ERGEBNIS.GEWARTET, matrix: { ...matrix },
      versuche: { ...versuche }, wartenMs: rythme.wartenMs };
  }

  const k = naechste.schluessel;
  const dejaVersucht = +((versuche || {})[k] || 0);   // revue 11.11 : `versuche: null`
  if (dejaVersucht >= maxVersuche) {
    // On RENONCE, et on l ecrit : `unbekannt` avec son motif est une reponse.
    return {
      ergebnis: GEO_ERGEBNIS.AUFGEGEBEN, wartenMs: 0,
      versuche: { ...versuche },
      // n°174 : `endgueltig` dit que la QUESTION est close pour cette matrice.
      // Sans lui, la file redemandait la case au tour suivant — et la boucle
      // de l'écran ne s'arrêtait jamais. Une adresse qui change périme la
      // case (U4.2) : c'est là qu'on redemande, pas en tournant en rond.
      matrix: matrixSchreiben(matrix, naechste,
        { km: null, lage: LAGE.UNBEKANNT, endgueltig: true,
          grund: `Nach ${maxVersuche} Versuchen nicht ermittelbar` }),
    };
  }

  let antwort;
  try { antwort = await holen(naechste); }
  catch { antwort = { fehler: "netz" }; }
  // 16.10.2026 · BUGS-947 S128-6 — PAS DE REPONSE N'EST PAS UNE REPONSE.
  // `antwort || {}` transformait un `undefined` — un `holen` qui ne rend rien
  // parce que le réseau est tombé — en objet vide, donc en `km == null`,
  // donc en NICHT_GEFUNDEN ÉCRIT `endgueltig`. Une panne passagère devenait
  // un inconnu définitif que la file ne redemande plus jamais. Rien reçu se
  // retente, comme une panne de réseau nommée.
  const a = antwort && typeof antwort === "object" ? antwort : { fehler: "netz" };

  if (a.fehler === "netz" || (a.km != null && distanzEintrag({ km: a.km }).km == null)) {   // 11.11 (audit F8) : un km illisible (NaN) est une panne, pas une écriture
    // TEMPORAIRE : on compte l essai, on n ecrit rien, on retentera.
    return { ergebnis: GEO_ERGEBNIS.NETZ, matrix: { ...matrix },
      versuche: { ...versuche, [k]: dejaVersucht + 1 }, wartenMs: 0 };
  }
  if (a.km == null) {
    // DEFINITIF : le service a repondu, il ne connait pas. On l inscrit tout
    // de suite — pas la peine d user trois essais sur une reponse claire.
    return {
      ergebnis: GEO_ERGEBNIS.NICHT_GEFUNDEN, wartenMs: 0,
      versuche: { ...versuche, [k]: maxVersuche },
      // n°174 : le service a TRANCHÉ. On le note comme définitif, sinon la
      // file redemande éternellement une adresse qu'aucun service ne trouve.
      matrix: matrixSchreiben(matrix, naechste,
        { km: null, lage: LAGE.UNBEKANNT, endgueltig: true,
          grund: a.grund || "Adresse nicht gefunden" }),
    };
  }
  return {
    ergebnis: GEO_ERGEBNIS.GESCHRIEBEN, wartenMs: 0,
    versuche: { ...versuche, [k]: 0 },
    matrix: matrixSchreiben(matrix, naechste,
      { km: a.km, lage: a.lage || LAGE.BERECHNET, quelle: a.quelle || "" }),
  };
}

/** L'avancement, pour qu'un écran ne dise jamais « en cours » sans dire
 *  combien. Un tour qui n'apprend rien doit se voir. */
export function geoFortschritt(matrix, { mitarbeiter = [], baustellen = [] } = {}) {
  const offen = fehlendeStrecken(matrix, { mitarbeiter, baustellen });
  const alle = fehlendeStrecken({}, { mitarbeiter, baustellen });
  const gesamt = alle.length;
  const fertig = gesamt - offen.length;
  return {
    gesamt, fertig, offen: offen.length,
    anteil: gesamt ? Math.round((fertig / gesamt) * 100) / 100 : null,
    // A 1,1 s par trajet — un ecran qui annonce sept minutes est plus honnete
    // qu un ecran qui tourne.
    restSekunden: Math.round((offen.length * GEO_PAUSE_MS) / 1000),
  };
}
