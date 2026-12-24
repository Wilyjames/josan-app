// ============================================================
//  ASSISTANT DE PLANIFICATION — sorti de App.jsx pour devenir testable.
//
//  Wortlaut 18.07 : « Vorschlag des candidats disponibles, classés meilleur
//  candidat = disponible/veut travailler + BONNE NOTE + MOINS CHER + charge
//  équilibrée ». Le moteur existait, mais enfermé dans un composant : aucun
//  test ne pouvait dire si le n°1 proposé était vraiment le bon. C'est
//  pourtant le seul endroit de l'app où la machine CONSEILLE un humain sur
//  le choix d'une personne — l'endroit où une erreur coûte le plus cher.
//
//  Rien de la logique n'a changé : les poids, l'ordre et les exclusions sont
//  ceux d'App.jsx, repris tels quels. Seules les dépendances (Stammdaten,
//  notes, charge, disponibilités) sont passées en argument au lieu d'être
//  capturées par la fermeture du composant.
// ============================================================
import { meldePlanbarkeit } from "./planbarkeitMelder.js";   // T40 B : témoin injecté (sentinelle.js le pose)
import { slug, clean, namensSchluessel, arbzgSchluessel, arbzgHinweise } from "./format.js";
import { isoDay, dayDate, minutenSeitBasis } from "./dates.js";
import { maByName, rateFor } from "./lohn.js";
import { weekEinsaetze, geplanteSchicht } from "./woche.js"; import { nachtMinutenImDienst, ARBZG_NACHT_MINUTEN } from "./arbzg.js";   // FAUTE-A2-plan-09
import { istAbgeleiteteSid } from "./schichtId.js";
import { naehe, NAEHE_BONUS } from "./geoNaehe.js";
import { funktionsCode } from "./funktionen.js"; import { voraussetzungAuchVon } from "../modules/verwaltung/sipo425.js"; import { scheinTitelPasst } from "./pflichten/scheinTitel.js"; import { voraussetzungsFunktionen, dokumentPruefung } from "../modules/verwaltung/logic.js";
// U0.2 : LA porte de la couche A. L'assistant ne rejuge rien — il demande.
import { darfEingeplantWerden, expiredCerts, notenBeitrag, planungsDistanz, MATRIX_ART } from "../modules/einsatzsteuerung/logic.js"; import { baustellenPersonal } from "./einsatzbereich.js";   // EXT-15

// ------------------------------------------------------------
//  Avertissements (JAMAIS bloquants) : certificats expirés + ArbZG
// ------------------------------------------------------------
// U1.1 : `expiredCerts` a DEMENAGE dans le module einsatzsteuerung, parce que
// le Befund le consomme et qu'un import retour d'ici creerait un cycle
// (planungsAssistent -> logic -> planungsAssistent). Il est re-exporte tel
// quel : App.jsx et les quatre bancs qui l'importent ne changent pas d'une
// ligne, et il n'existe toujours qu'UNE implementation.
export { expiredCerts } from "../modules/einsatzsteuerung/logic.js";

/** Carte `nom|jour` → avertissements ArbZG (>10 h le même jour, <11 h de repos ; avec `nacht`, « Nacht > 8h »). */
export function arbzgMap(week, { nacht = false } = {}) {   // FAUTE-A2-plan-09 : `nacht` = planung:arbzg_nacht, lu par l'appelant (AUS : carte inchangée)
  const out = {}; if (!week) return out;
  // n°177 — une Schicht ANNULÉE ne contraint plus le repos. `ruheVerstoesse`
  // triait depuis toujours (« Storniert / Ausfall unbezahlt zählen nirgends ») ;
  // cette jumelle-ci, qui calcule la même loi pour l'écran de saisie, prenait
  // tout Einsatz nommé et horodaté. Mesuré : une nuit STORNIERT du samedi
  // faisait afficher « ⚠ <11H RUHE » sur le dimanche suivant.
  const E = weekEinsaetze(week).filter((e) => e.name && e.von && e.bis && geplanteSchicht(e));
  // n°321 puis n°393 — LA CLÉ `nom|jour` SE NORMALISE DES DEUX CÔTÉS, ET
  // PLUS PERSONNE NE LA RECOPIE. Elle est posée ici avec le nom de la
  // CELLULE et demandée ailleurs avec celui des STAMMDATEN, qui n'a pas la
  // même casse. Le n°321 avait réparé le seul lecteur des candidats libres ;
  // les trois autres écrans se sont tus jusqu'au 28.08. La clé se fabrique
  // désormais par `arbzgSchluessel` et se lit par `arbzgHinweise` — ici comme
  // chez tous les lecteurs. Un avertissement ArbZG qui manque est un
  // avertissement de SÉCURITÉ qui manque.
  const byName = {}; E.forEach((e) => { const k = namensSchluessel(e.name); (byName[k] = byName[k] || []).push(e); });
  // ------------------------------------------------------------
  //  UNE SCHICHT SAISIE DEUX FOIS N'EST PAS DEUX SCHICHTEN.
  //
  //  Mesure a la fusion avec le lot L05 (son banc S084-6). Une meme vacation
  //  ecrite dans DEUX Kaesten — le meme `sid` sur les deux cellules — comptait
  //  pour deux services, et la cellule en tirait DEUX avertissements inventes
  //  sur une journee parfaitement legale : ses minutes s ADDITIONNAIENT, donc
  //  « >10h » sur huit heures ecrites deux fois ; et l ecart entre les deux
  //  copies etait negatif, donc « <11h Ruhe » entre une Schicht et SA PROPRE
  //  COPIE. Un faux avertissement coute autant qu un silence : celui qui le
  //  lit cherche une infraction qui n existe pas, puis cesse d y croire.
  //
  //  LE DISCRIMINANT EST LA CELLULE, PAS LES HORAIRES. `weekEinsaetze`
  //  fabrique un Einsatz par LIGNE D EQUIPE et lit les bornes sur le JOUR :
  //  deux lignes d une meme cellule sont donc, PAR CONSTRUCTION, deux
  //  ecritures d une seule vacation. Une clef qui reunirait des bornes EGALES
  //  confondrait, elle, une ligne en double avec un homme promis a deux
  //  chantiers a la meme heure, et tairait la pire des infractions. S y ajoute
  //  l identite POSEE (`sid`) pour la meme Schicht ecrite dans deux Kaesten.
  //  Ce qui est retenu ne flatte jamais : enveloppe la plus LARGE, minutes les
  //  plus NOMBREUSES — on ne fabrique pas du repos, on n efface pas d heures.
  //
  //  CE QUE CETTE REUNION NE FAIT PAS : qu une personne soit DECOMPTEE deux
  //  fois sur la meme case reste un probleme de PAIE, intact. Et la maison ne
  //  surveille qu une des deux routes vers le doublon — la pastille
  //  « Doppel » compte sur `gemeldet` SEUL (App.jsx:7762), alors que le nom
  //  retenu ici vient d `effektiveZelle`, ou `abgerechnet` GAGNE : un
  //  REMPLACEMENT ne declenchait aucune pastille et sortait quand meme deux
  //  faux manquements au repos.
  //
  //  LA MEME REUNION VIT DANS `arbzgMessung` (lib/arbzg.js), et le banc G2
  //  croise les deux : deux lois du meme nom qui divergent sont pires qu une
  //  seule qui se trompe.
  // ------------------------------------------------------------
  const sidDerZelle = (e) => {
    const D = week.blocks && week.blocks[e.block] && week.blocks[e.block].days
      && week.blocks[e.block].days[e.tag];
    return clean(e.sid) || clean(D && D.sid);
  };
  const dienste = (list) => {
    const out = [], index = new Map(), mb = (t, mi) => { const v = minutenSeitBasis(week && week.monday, t, mi); return v == null ? t * 1440 + mi : v; };
    for (const e of list) {
      const [vh, vm] = (e.von || "0:0").split(":").map(Number);
      const [bh, bm] = (e.bis || "0:0").split(":").map(Number);
      let s0 = mb(e.tag, vh * 60 + vm), en = mb(e.tag, bh * 60 + bm);
      if (en <= s0) en = mb(e.tag + 1, bh * 60 + bm);
      const sid = sidDerZelle(e);
      // LA CELLULE — meme Kasten, meme jour, meme personne : deux lignes d
      // equipe d une seule vacation (`weekEinsaetze` prend les bornes sur le
      // JOUR). La clef ne regarde AUCUN horaire, donc elle ne peut pas
      // confondre une ligne en double avec un vrai chevauchement.
      const zelle = `z:${e.block}|${e.tag}`;
      // Plus l identite POSEE, pour la meme Schicht ecrite dans deux Kaesten.
      const kennung = sid && !istAbgeleiteteSid(sid) ? `s:${sid}|${e.tag}` : "";
      const schon = index.get(zelle) || (kennung ? index.get(kennung) : null);
      if (!schon) {
        const d = { tag: e.tag, s: s0, en, net: e.net || 0 };
        out.push(d); index.set(zelle, d); if (kennung) index.set(kennung, d);
        continue;
      }
      if (s0 < schon.s) schon.s = s0;
      if (en > schon.en) schon.en = en;
      if ((e.net || 0) > schon.net) schon.net = e.net || 0;
      index.set(zelle, schon); if (kennung) index.set(kennung, schon);
    }
    return out;
  };
  Object.values(byName).forEach((list) => {
    const nm = namensSchluessel(list[0].name);
    const dienst = dienste(list);
    const perDay = {};
    dienst.forEach((d) => { perDay[d.tag] = (perDay[d.tag] || 0) + d.net; });
    Object.entries(perDay).forEach(([d, mins]) => {
      if (mins > 600) { const k = arbzgSchluessel(nm, d); out[k] = out[k] || []; if (!out[k].includes(">10h")) out[k].push(">10h"); }
    });
    if (nacht === true) {   // FAUTE-A2-plan-09 : journée de nuit (> 2 h entre 23 et 6 h) de plus de huit heures — un avertissement, la moyenne se juge à la porte
      const nachtJeTag = {};
      dienst.forEach((x) => { nachtJeTag[x.tag] = (nachtJeTag[x.tag] || 0) + nachtMinutenImDienst(week.monday, x.tag, x.s, x.en); });
      Object.entries(perDay).forEach(([d, mins]) => {
        if (mins > ARBZG_NACHT_MINUTEN.regel && mins <= 600 && (nachtJeTag[d] || 0) > ARBZG_NACHT_MINUTEN.nachtarbeit) {
          const k = arbzgSchluessel(nm, d); out[k] = out[k] || []; if (!out[k].includes("Nacht > 8h")) out[k].push("Nacht > 8h");
        }
      });
    }
    const seg = [...dienst].sort((a, b) => a.s - b.s);
    //  DEFAUT 29 (route par le lot L16) — LE REPOS SE COMPTE DEPUIS LA
    //  DERNIERE FIN, PAS DEPUIS LA FIN DU VOISIN DANS LA LISTE.
    //
    //  La boucle comparait des paires CONSECUTIVES apres un tri
    //  par heure de DEBUT : un service COURT englobe par un service LONG
    //  cassait la chaine. Trois services le meme jour — 06:00-22:00,
    //  08:00-10:00, puis 23:00 — donnaient :
    //    · paire 1 : 480 − 1 320 = −840, negatif, donc ignore ;
    //    · paire 2 : 1 380 − 600 = 780 ≥ 660, donc aucun avertissement ;
    //  alors que la derniere fin reelle est 22:00 (1 320) et que le repos vaut
    //  UNE heure. « >10h » sortait, « <11h Ruhe » jamais — un avertissement de
    //  securite qui manque. On garde donc la fin MAXIMALE deja vue.
    //
    //  Et une lacune NEGATIVE veut dire que deux services se CHEVAUCHENT : le
    //  pire manquement au repos qui soit. Elle compte pour zero minute, comme
    //  `arbzgMessung` depuis JOSAN-V2-R06 — sans quoi les deux mesures de la
    //  maison divergeraient en silence sur le meme cas.
    // ------------------------------------------------------------
    //  DEFAUT ROUTE PAR LE LOT L05 — UN CREUX DE REPOS A DEUX BORDS, ET LA
    //  CELLULE N EN MARQUAIT QU UN.
    //
    //  L avertissement ne se posait que sur le jour d ARRIVEE. Un repos
    //  manquant entre le samedi soir et le dimanche matin ne marquait que le
    //  dimanche : l Einsatzleiter qui regarde la Schicht du SAMEDI — celle
    //  qu il faudrait raccourcir — ne voyait rien, alors que c est de la duree
    //  legale de travail qu il s agit.
    //
    //  Et la maison le dit deja des deux cotes ailleurs : `ruheVerstoesse`
    //  (`lib/woche.js`), l autre loi du repos, rend `vonE` ET `zuE` depuis
    //  toujours. Le texte de la maison lui-meme nomme les deux bords —
    //  « Weniger als elf Stunden Ruhe ZWISCHEN ZWEI SCHICHTEN »
    //  (`ARBZG_TEXT.ruhe`). Les deux cellules portent donc la marque, et la
    //  garde `includes` qui existait deja evite de la poser deux fois sur un
    //  jour qui est le bord de deux creux.
    let maxEn = seg.length ? seg[0].en : 0;
    let maxTag = seg.length ? seg[0].tag : null;
    for (let i = 1; i < seg.length; i++) {
      const gap = Math.max(0, seg[i].s - maxEn);
      if (gap < 660) {
        for (const d of new Set([seg[i].tag, maxTag])) {
          if (d == null) continue;
          const k = arbzgSchluessel(nm, d); out[k] = out[k] || [];
          if (!out[k].includes("<11h Ruhe")) out[k].push("<11h Ruhe");
        }
      }
      if (seg[i].en > maxEn) { maxEn = seg[i].en; maxTag = seg[i].tag; }
    }
  });
  return out;
}

// ------------------------------------------------------------
//  LA QUALIFICATION — Wortlaut 25.07 (30)
//
//  « les nom des mitarbeiter qui sont proposer doivent etre ceux qui match
//    avec la fonction voulu..par exemple dans la planification »
//
//  LE DÉFAUT : l'assistant recevait bien `qualis`, mais ne s'en servait que
//  pour repérer les certificats EXPIRÉS. Il ne demandait JAMAIS si la personne
//  possède le titre correspondant à la fonction. Quelqu'un sans Sakra-Schein
//  pouvait sortir en TÊTE pour un poste « 150 SA » — sur une voie ferrée.
//
//  LA PRUDENCE NÉCESSAIRE : un titre absent du fichier ne prouve pas un titre
//  absent de la poche. Les qualifications ne sont pas toutes saisies. On ne
//  cache donc personne en silence : quand AU MOINS UN candidat porte le titre
//  demandé, seuls les titulaires sont proposés (les autres restent
//  accessibles à la demande) ; quand PERSONNE ne l'a enregistré, tout le monde
//  reste — avec la mention que le fichier est muet. Un assistant vide serait
//  pire qu'un assistant prudent.
// ------------------------------------------------------------

/** Le titre qu'exige une fonction. On compare des MOTS-CLÉS, pas des libellés
 *  exacts : « 150 SA » exige un titre qui parle de « SA » (Sakra), « 325 BÜP »
 *  un titre « BÜP ». Les intitulés des Scheine varient d'un organisme à
 *  l'autre — imposer une orthographe exacte reviendrait à ne jamais matcher. */
// Clée par CODE, pas par libellé : le code ne bouge pas, l'écriture si. La
// version d'avant utilisait « ATWS-BED » et « 100 SiPO » — le jour où le
// catalogue officiel est arrivé, la table entière serait devenue muette.
export const FUNKTION_SCHEIN = {
  "100": ["SIPO", "SICHERUNGSPOSTEN"],
  "150": ["SAKRA", "SA-"],
  "175": ["SAKRA", "SA-"],
  // 21.10.2026 (Wortlaut 552) : le 200 s'appelle HELFER, et son Prüfungsschein
  // « Prüfungsschein 200 HELFER Helfer » ; le 225 partage ce papier depuis le
  // 11.09 (PRUEFUNGSSCHEIN_FUSIONEN). Sans « HELFER », le Schein renommé ne
  // couvrirait plus ni l'un ni l'autre.
  "200": ["ARB", "ARBEITER", "HELFER"],
  "225": ["ARB", "ARBEITER", "HELFER"],
  "250": ["BAHNERDER", "BEDIENER"],
  "275": ["MO", "LF", "LOKFÜHRER", "LOKFUEHRER", "MONTEUR"],
  "300": ["SAS", "SELBSTSICHERUNG", "SCHALTANTRAGSTELLER"],
  "325": ["BÜP", "BUEP", "BUP"],
  "350": ["HBÜP", "HBUEP", "BÜP"],
  "375": ["HIB", "HILFSBEDIENER"],
  "400": ["ATWS"],
  "425": ["HFE", "WEICHENSCH"],
};


/** Le Mitarbeiter porte-t-il le titre exigé par cette fonction, ce jour-là ?
 *  → "ja" | "abgelaufen" | "fehlt" | "unbekannt" (fonction sans exigence
 *  connue, ou aucun titre enregistré pour personne) | "ungelesen" (B3 : le
 *  registre `state:qualis` n'a pas encore répondu — ni « ja » ni « fehlt »). */
// DEFAUT n155 : l identifiant D ABORD, le slug ensuite (doctrine U0.1).
//
// Les deux formulaires de saisie ecrivent `maId = ma.id` ; ce lecteur ne
// cherchait que `slug(nom)`. Sur 69 Mitarbeiter de production, 64 ont
// `id === slug(nom)` — ca tombait juste PAR ACCIDENT. Les 5 autres ont un
// identifiant aleatoire, dont deux vraies personnes, et c est le format de
// toute fiche creee desormais.
//
// LE SENS DE LA PANNE (je l avais d abord ecrit A L ENVERS). `unbekannt`
// n arrive QUE si la fonction n a pas d exigence repertoriee. Quand `meine`
// est vide, cette fonction rend `fehlt` = -400. Donc pour ces gens, un
// titre VALABLE en poche devenait « fehlt » :
//   · -400 au score, alors qu ils sont qualifies ;
//   · et `freieKandidaten` filtre sur `=== "ja"` : ils DISPARAISSENT
//     purement et simplement de la liste des propositions.
// Le danger n est pas de proposer un non-qualifie — c est d effacer un
// qualifie, en silence, et de le faire passer pour le contraire.
// ------------------------------------------------------------
//  S2 · 01.10.2026 (Wortlaut 274) — LE RAPPROCHEMENT TITRE / FONCTION SORT DE
//  SA FONCTION, SANS CHANGER D UN IOTA CE QU ELLE REPOND.
//
//  POURQUOI. La Vorschau (`lib/vorschauAblauf.js`) doit NOMMER la piece qui
//  arrive a echeance : son libelle et sa date de fin, pas seulement le mot
//  « abgelaufen ». Elle avait deux chemins : recopier ici les trois lignes de
//  rapprochement (la table `FUNKTION_SCHEIN`, le filtre par identifiant, le
//  mot-cle contenu dans le libelle), ou les DEMANDER. Une copie aurait fait
//  deux verites, et la premiere correction les aurait fait diverger — c est la
//  lecon de `KOORD_ROLLEN` et celle de « en formation en deux
//  implementations ».
//
//  CE QUI NE CHANGE PAS. `qualifikationFuer` est reecrite SUR cette fonction
//  et rend exactement les memes quatre mots dans les memes cas : fonction sans
//  exigence repertoriee -> `unbekannt` ; aucun titre a son nom ou aucun titre
//  qui corresponde -> `fehlt` ; un seul titre valable suffit -> `ja` ; sinon
//  `abgelaufen`. Le banc de n°155 et les lecteurs d `expiredCerts` ne voient
//  aucune difference, et le banc de S2 remet les cinq cas a l epreuve.
// ------------------------------------------------------------
/** Les titres de CETTE personne et ceux qui repondent a CETTE fonction.
 *  `null` quand la fonction n a aucune exigence repertoriee — l `unbekannt` de
 *  `qualifikationFuer`, dit par la forme et non par un mot.
 *  @returns {{noetig:string[], meine:object[], passt:object[]}|null} */
export function scheineFuer(qualis, name, funktion, maId = "") {
  const auch = voraussetzungAuchVon(funktion); const noetig = auch ? [...(FUNKTION_SCHEIN[funktionsCode(funktion)] || []), ...FUNKTION_SCHEIN[auch]] : FUNKTION_SCHEIN[funktionsCode(funktion)];   // Sipo⇒425 (12.11, interrupteur funktion.sipo_425) : les Scheine du Sipo valent pour le 425, jamais l'inverse
  if (!noetig || !noetig.length) return null;
  const id = slug(name), mid = String(maId || "");
  // `mid` VIDE ne matche rien : sinon un certificat sans identifiant serait
  // attribue a quiconque appelle sans identifiant (banc F4 de n155).
  // B3 : un registre NON LU n'a pas « aucun titre » : il n'a pas répondu. La
  // forme rendue le dit (`gelesen: false`) — `meine` et `passt` restent des
  // listes pour que les lecteurs de forme ne tombent pas, mais NI `meine` NI
  // `passt` ne veulent rien dire tant que `gelesen` est faux.
  if (!Array.isArray(qualis)) return { noetig, meine: [], passt: [], gelesen: false };
  const meine = qualis.filter((q) => q && ((mid && q.maId === mid) || q.maId === id));
  const passt = meine.filter((q) => noetig.some((n) => scheinTitelPasst(q.name, n))   /* 11.11.2026 (candidate 1) : par MOT, plus par sous-chaîne (« LF » dans « HELFER ») */ || (Array.isArray(q.fuerFunktionen) && (q.fuerFunktionen.includes(funktionsCode(funktion)) || (auch && q.fuerFunktionen.includes(auch)))));   // 27.10.2026 : un document de « Dokumente & Scheine » (qualisMitDokumenten) dit lui-même ses fonctions
  return { noetig, meine, passt, gelesen: true };
}

export function qualifikationFuer(qualis, name, funktion, dd, maId = "") {
  const treffer = scheineFuer(qualis, name, funktion, maId);
  if (!treffer) return "unbekannt";                    // fonction sans exigence répertoriée
  // B3 : le registre n'a pas répondu. Ni « ja » ni « fehlt » : « fehlt » est un
  // verdict qui pèse -400 et fait sortir l'homme du premier étage ; ici on ne
  // sait pas. Le mot est DISTINCT de `unbekannt` (fonction sans exigence) :
  // l'écran dit pourquoi, et la requête à faire n'est pas la même.
  if (!treffer.gelesen) return "ungelesen";
  const { meine, passt } = treffer;
  if (!meine.length) return "fehlt";
  if (!passt.length) return "fehlt";
  const heute = dd ? isoDay(dd) : null;
  // Un seul titre valable suffit : on ne punit pas quelqu'un pour un vieux
  // certificat périmé s'il en a un neuf.
  const gueltig = passt.some((q) => !q.ablauf || !heute || String(q.ablauf) >= heute);
  return gueltig ? "ja" : "abgelaufen";
}

/** Poids du titre dans le classement — délibérément écrasants : aucun cumul de
 *  bonne note, de bas tarif et de proximité ne doit faire passer devant
 *  quelqu'un qui n'a pas le titre. */
// B3 : `ungelesen` n'a PAS de ligne ici, et c'est voulu : les lecteurs font
// `SCHEIN_GEWICHT[mot] || 0`, donc il vaut 0 comme `unbekannt` — un registre
// qui n'a pas répondu ne classe personne ni devant ni derrière. Surtout pas
// -400 : « fehlt » est un verdict sur une personne, et personne n'a été jugé.
// Deux bancs (u2-1 F4, u7-1 F7) figent cette table à quatre poids : y ajouter
// un mot serait changer un poids de classement, pas nommer un état.
export const SCHEIN_GEWICHT = { ja: 60, unbekannt: 0, fehlt: -400, abgelaufen: -500 };

// ------------------------------------------------------------
//  Le score
// ------------------------------------------------------------
/** Poids du classement — nommés pour qu'un test parle d'eux, et pour qu'on
 *  voie d'un coup d'œil ce que l'app tient pour important. */
export const GEWICHT = {
  willArbeiten: 100,   // s'est déclaré disponible (« plus ») : il VEUT ce jour
  note: 8,             // par point de Leistungsnote (0-5)
  satz: -0.6,          // par euro de taux horaire : moins cher = mieux
  monatsLast: -0.02,   // par minute déjà travaillée dans le mois
  zertifikatExpiriert: -30,  // par certificat expiré ce jour-là
  arbzgWarnung: -20,   // par avertissement ArbZG le jour visé
  wochenLastMax: -25,  // plafond de la pénalité de charge hebdomadaire
  wochenLast: -0.3,    // par minute déjà planifiée cette semaine
};

/** Le score d'un candidat pour un jour donné. Plus grand = meilleur.
 *  `ctx` : { sd, noten, monatsMinuten, wochenMinuten, qualis, arbzg, verfuegbar }
 *   · `verfuegbar(name)` rend "plus" | "nein" | "" (déclaration du MA)
 *   · `monatsMinuten` / `wochenMinuten` : maps nom → minutes déjà comptées */
// E7 · U7.1 branchee — LE JEU DE POIDS EST SURCHARGEABLE, ET LE DEFAUT EST
// EXACTEMENT CELUI D AVANT.
//
// `gewichte` absent -> `GEWICHT`, donc aucun classement ne bouge. C est la
// condition que u7-1 F1 fige : « Ausgewogen ne change RIEN au classement
// d aujourd hui ». Un branchement qui deplacerait les nombres en meme temps
// qu il ouvre le mecanisme serait irrelisable — on ne saurait plus si une
// difference vient de la strategie ou de nous (principe U2.1).
//
// `bereitsGeplant` est le signal du poids neuf : l appelant seul sait si la
// personne est deja sur cette Schicht. Faux par defaut, donc inerte tant que
// personne ne le passe.
export function kandidatScore(name, ctx = {}, { datum = null, tag = null, funktion = null,
  adresse = null, gewichte = null, bereitsGeplant = false, ohneSatz = false } = {}) {
  const G = gewichte || GEWICHT;
  // `noten` (l ancienne etoile) N EST PLUS LU : D1 l a sortie du score. Le
  // lint l a signale des la bascule — c est la preuve qu elle est reelle et
  // pas doublee. Les appelants peuvent continuer a le passer : il est
  // simplement ignore, comme U2.2 le prevoyait (« lisible, sans peser »).
  const { sd = {}, monatsMinuten = {}, wochenMinuten = {},
    qualis = null, arbzg = {}, verfuegbar = () => "" } = ctx;
  const m = maByName(sd, name);
  // DETTE 4 / D1 BASCULEE — L ETOILE MANUELLE QUITTE LE SCORE.
  //
  // `noten` est l ancienne etoile 0-5, saisie a la main, ponderee x8. D1 la
  // remplace par la note EVENEMENTIELLE 0-100 (module notation), a 0,4 point
  // par point — meme amplitude, mais construite sur des faits dates et
  // reversibles (art. 22 RGPD).
  //
  // La dimension arrive DEJA CALCULEE par l appelant, parce qu elle depend
  // du groupe compare : U2.3 l eteint quand moins de la moitie des candidats
  // ont une note exploitable — sinon celui dont on ne sait rien passerait
  // devant celui qui a un incident documente.
  //
  // MESURE AVANT BASCULE (U2.4, sur les 69 Mitarbeiter reels) : 0 etoile
  // renseignee (0 %), 3 evenements de notation (4,3 %). L ancien terme
  // multipliait zero pour tout le monde, et la nouvelle dimension est
  // ETEINTE sous le seuil. La bascule ne change donc aucun classement
  // aujourd hui — elle change ce qui se passera quand les donnees arriveront.
  // V1 (07.11.2026, Wortlaut 157 « bonne note DANS LA FONCTION ») : la dimension de la
  // fonction demandée quand le contexte la fournit (assistCtx.js), sinon celle du groupe.
  const zuv = zuverlaessigkeitFuer(ctx, funktion);
  const notenPunkte = (zuv && zuv.aktiv && m)
    ? notenBeitrag(zuv.werte && zuv.werte[m.id] != null ? zuv.werte[m.id] : zuv.median)
    : 0;
  // E2b (décision 43) : le tarif d'un candidat se lit au barème du JOUR qu'on
  // planifie (`datum`), celui que la paie appliquera à cette Schicht.
  // N3 (n3:q2_reste_1213, Z1 13.12) : `ohneSatz` — aucun tarif lu, `rateFor` n'est pas appelé (faux par défaut : rien ne bouge).
  const satz = (m && !ohneSatz) ? rateFor(sd, m.id, funktion, datum) : 0;
  // n°321 : les trois cartes ci-dessous sont indexées PAR NOM et remplies
  // depuis le plan ; `name` arrive ici depuis les Stammdaten. Même autorité
  // des deux côtés, sinon la charge du mois, celle de la semaine et
  // l'avertissement ArbZG valent zéro pour l'homme dont le nom diverge — et
  // il remonte en tête du classement précisément parce qu'il paraît libre.
  const nk = namensSchluessel(name);
  const wl = monatsMinuten[nk] || 0;
  const nh = adresse ? (NAEHE_BONUS[naeheStufe(ctx, startVon(sd, name), adresse)] || 0) : 0;   // 27.10.2026 : la route mesurée de la matrice d'abord, le code postal sinon
  const exp = datum ? expiredCerts(qualis, name, datum, m && m.id).length : 0;
  const az = tag != null ? arbzgHinweise(arbzg, name, tag).length : 0;
  const wh = wochenMinuten[nk] || 0;
  // Wortlaut (30) : le TITRE d'abord. Son poids écrase tout le reste — aucune
  // addition de bonne note, de bas tarif et de proximité ne doit faire passer
  // devant quelqu'un qui n'a pas le Schein de la fonction.
  const schein = SCHEIN_GEWICHT[qualifikationFuer(qualis, name, funktion, datum, m && m.id)] || 0;
  return (verfuegbar(name) === "plus" ? G.willArbeiten : 0)
    + schein
    + nh * (Number.isFinite(G.naehe) ? G.naehe : 1)
    + notenPunkte
    + satz * G.satz
    + wl * G.monatsLast
    + exp * G.zertifikatExpiriert
    + az * G.arbzgWarnung
    + Math.max(G.wochenLastMax, wh * G.wochenLast)
    + (bereitsGeplant ? (+G.bereitsGeplant || 0) : 0);
}

const startVon = (sd, n) => { const m = maByName(sd, n); return (m && m.start) || ""; };

/** Les candidats LIBRES ce jour-là, du meilleur au moins bon.
 *  Exclusions dures, jamais négociables : déjà planifié ce jour · absent
 *  (congé / maladie) · en formation · indisponible (« nein ») · DOCUMENTS
 *  invalides. Tout le reste n'est qu'un classement — un avertissement ne
 *  retire personne.
 *
 *  AUDIT 06.08 (JOSAN-P1-022) — la dernière exclusion MANQUAIT. `maPlanbar`
 *  est lue par la Verwaltung, le GF-Cockpit, le Teamleiter, le Lohn et le
 *  point d'écriture `setP` : cinq endroits déclarent le Mitarbeiter
 *  « gesperrt ». L'Assistent, lui, ne la consultait pas — il classait donc
 *  n° 1 quelqu'un que `setP` refuse aussitôt. L'Einsatzleiter cliquait sur la
 *  meilleure proposition de l'app et recevait « ⛔ kann nicht eingeplant
 *  werden ». La machine se contredisait elle-même à un clic d'intervalle.
 *
 *  Le prédicat vient de l'APPELANT (`gesperrt`), comme `darfName` pour le
 *  Team vom Vortag et `gueltigeBaustellen` côté Material : la règle vit à un
 *  seul endroit, les écrans la passent. Sans lui, rien n'est exclu — on
 *  n'invente pas un blocage qu'on ne sait pas juger. */
// ------------------------------------------------------------
//  n°325 — LA PORTE RÉPOND, ET SA RÉPONSE NE SE JETTE PLUS SUR LE PAS.
//
//  Mesuré en production le 22.08 sur la semaine 17.08-23.08.26 : l'assistant
//  annonçait `🧠 Assistent: 0` sur trois jours, le panneau disait « niemand
//  frei », et rien d'autre. Personne n'était planifié ce jour-là — `busy`
//  était donc VIDE : le zéro venait entièrement de la porte, qui écartait
//  les 69 Mitarbeiter pour cinq documents `Pflicht` sous le régime
//  `auch_fehlend`. L'Einsatzleiter lisait « il n'y a personne » là où la
//  machine voulait dire « je les ai tous bloqués, et voici pourquoi ».
//
//  L'information EXISTAIT : `darfEingeplantWerden` rend `{erlaubt, gruende}`
//  depuis la décision du 09.08 (« un refus exige son motif »). C'est le
//  prédicat `zu(n)` qui n'en gardait que le booléen. Famille (ii) — une
//  valeur que personne ne lit — et le code se contredisait lui-même : le
//  commentaire de `kandidatenBefund` écrit « un filtre silencieux est un
//  filtre dangereux », règle posée pour le titre et jamais appliquée à la
//  porte, qui écarte pourtant le plus de monde.
//
//  Le tri de la porte se fait maintenant UNE fois, ici, et rend les deux
//  moitiés : ceux qui passent et ceux qu'on écarte AVEC leur motif. C'est
//  aussi une passe de moins qu'avant — `kandidatenBefund` interrogeait la
//  porte deux fois pour les mêmes 69 personnes.
// ------------------------------------------------------------

/** Le tri de la porte pour ce jour-là : `{frei, abgewiesen, datum}`.
 *  `abgewiesen` porte `{name, gruende}` — les `gruende` sont ceux de
 *  `darfEingeplantWerden`, tels quels, pour que l'écran puisse les rendre
 *  par `sperrText` sans qu'aucun libellé neuf n'entre ici.
 *
 *  Les « déjà planifiés ce jour » ne sont PAS des refus de la porte : ce
 *  filtre-là est une convenance de proposition (la Doppelschicht reste un
 *  cas métier réel), et l'écran les nomme déjà ailleurs. Les compter comme
 *  bloqués ferait dire à l'écran une chose que la porte n'a pas dite. */
export function tuerLage(week, tag, ctx = {}, { funktion = null } = {}) {
  const { sd = {}, namen = null, gesperrt = null, tuerKontext = null } = ctx;
  const E = weekEinsaetze(week);
  // « Deja planifie ce jour » n'est PAS un interdit : la Doppelschicht est un
  // cas metier reel (la Wochenbilanz lui consacre une table, le plan affiche
  // « DOPPEL: 2x »). C'est un filtre de PROPOSITION — on ne suggere pas
  // quelqu'un qui travaille deja, mais l'ecriture reste permise.
  // n°177 — une Schicht ANNULEE ne rend plus personne « occupe ». Sans ce tri,
  // quelqu un dont la seule Schicht du jour est stornierte etait presente comme
  // « SCHON EINGEPLANT » — un motif faux, sur une personne libre.
  // DEFAUT S078-1 — LA CLE DU NOM SE NORMALISE DES DEUX COTES, ICI AUSSI.
  // `busy` se remplissait du nom BRUT de la cellule (`eff.name`, woche.js) et
  // se lisait avec le nom des STAMMDATEN, sans normalisation : « Hans Müller »
  // et « hans müller » ne se reconnaissaient pas, et une personne qui
  // travaille deja ce jour-la ressortait comme LIBRE — donc proposee pour une
  // seconde Schicht. C est la meme faute que les n°321 et n°393, soignee pour
  // la cle `nom|jour` juste au-dessus et oubliee pour celle-ci.
  const busy = new Set(E.filter((x) => x.tag === tag && geplanteSchicht(x))
    .map((x) => namensSchluessel(x.name)));
  const datum = week && week.monday ? dayDate(week.monday, tag) : null;
  const alle = namen || baustellenPersonal(sd.mitarbeiter || []).map((m) => m.name);   // EXT-15
  // U0.2 — LES INTERDITS VIENNENT D'UNE SEULE PORTE.
  // Cette fonction refaisait a la main les conges, les formations et la
  // disponibilite pendant que `setP` les refaisait de son cote : deux codes
  // pour une regle, dont « en formation » en DEUX implementations (une Map
  // ici, un balayage de tableau la-bas). C'est la panne JOSAN-P1-022 qui
  // attend son cas limite. Le predicat vient desormais de l'appelant, et
  // c'est LE MEME objet que celui qu'appelle l'ecriture.
  // Trois bancs ecrits a des mois d'intervalle affirment que l'assistant
  // LUI-MEME garantit les exclusions dures. Le rendre dependant d'un predicat
  // qu'un appelant peut oublier remplacerait un refus par un silence : on
  // proposerait des gens en conge sans que rien ne le signale. L'assistant
  // appelle donc la porte DIRECTEMENT quand il en a le contexte.
  const frei = [], abgewiesen = [];
  for (const n of alle) {
    if (busy.has(namensSchluessel(n))) continue;   // S078-1 : la meme cle des deux cotes
    if (tuerKontext) {
      const ma = (sd.mitarbeiter || []).find((m) => m && clean(m.name) === clean(n));
      // n°343 · Wortlaut (171) : le nom part AVEC la personne. Un nom que
      // `namen` apporte et que l'effectif ne porte pas etait propose en
      // « 1-Klick einplanen » — l'ecran proposait donc ce que l'ecriture
      // allait refuser, JOSAN-P1-022 exactement retournee.
      const r = darfEingeplantWerden(ma, { datum, funktion, name: n }, tuerKontext) || {};
      if (r.erlaubt) frei.push(n);
      else abgewiesen.push({ name: n, gruende: r.gruende || [] });
      continue;
    }
    // Le prédicat de l'appelant refuse sans dire pourquoi : on le dit AINSI
    // (`gruende` vide), au lieu de fabriquer un motif que personne n'a donné.
    if (gesperrt && gesperrt(n, funktion)) abgewiesen.push({ name: n, gruende: [] });
    else frei.push(n);
  }
  return { frei, abgewiesen, datum };
}

/** Le filtre par titre, puis le classement — la part qui ne touche PAS à la
 *  porte. Sortie sur une COPIE : `frei` est désormais partagé entre les deux
 *  classements de `kandidatenBefund`, et `sort` trie en place. */
function rangliste(frei, ctx, { datum, tag, funktion, adresse, alleZeigen, gewichte, ohneSatz = false }) {
  const { sd = {}, qualis = null } = ctx;
  // ----------------------------------------------------------
  //  n°409 — LE TITRE RECULE, IL N'EFFACE PLUS.
  //
  //  Ce qui était écrit ici jusqu'au 29.08 : `basis = mitSchein`, c'est-à-dire
  //  que dès qu'UNE personne portait le Schein de la fonction, toutes les
  //  autres SORTAIENT de la liste. L'écran le disait lui-même, et c'est ce
  //  mot qui a trahi la règle : « 4 ohne Schein ausgeblendet » — masqués.
  //  Mesuré en production le 29.08 (K-0190) sur P-R08-BAUSTELLE : Funktion
  //  « 150 SA » posée, un seul des six candidats porteur du Sakra, et les
  //  CINQ autres, nommés dans le témoin d'avant, absents de la liste d'après.
  //
  //  Or le Wortlaut (30) dit « celui qui n'a pas la qualification de cette
  //  fonction n'a rien à faire EN TÊTE DE LISTE » — un rang, pas une porte.
  //  Et `SCHEIN_GEWICHT.fehlt = -400` est un POIDS : le commentaire qui le
  //  porte dit qu'il écrase, jamais qu'il retire. Le filtre le court-circuitait
  //  en un seuil : le poids ne servait plus à rien puisque l'écarté n'était
  //  déjà plus là pour être classé.
  //
  //  Ce qu'il coûtait : le seul homme libre un samedi, sans Sakra saisi mais
  //  parfaitement employable sur une autre ligne du même jour, disparaît de
  //  l'assistant sans qu'aucun écran ne le nomme — `inReserve` était calculé
  //  et n'était affiché NULLE PART (vérifié le 29.08 : aucun lecteur hors
  //  bancs). Un filtre silencieux, exactement ce que le n°325 avait chassé de
  //  la porte et qui restait ici.
  //
  //  Le classement se fait donc en DEUX ÉTAGES, et personne ne quitte la
  //  liste : les titulaires d'abord (par score), les autres ensuite (par
  //  score). L'étage garantit ce que l'arithmétique ne garantissait pas —
  //  -400 est un grand nombre, mais une charge mensuelle assez lourde
  //  finissait par le rattraper, et le titulaire repassait deuxième.
  //  `alleZeigen` ne décide plus QUI est vu (tout le monde l'est) mais dans
  //  quel ORDRE : le score brut, ou le titre d'abord.
  // ----------------------------------------------------------
  const hatSchein = (n) => qualifikationFuer(qualis, n, funktion, datum,
    (maByName(sd, n) || {}).id) === "ja";

  // E7 branchee : `gewichte` traverse jusqu'ici. Absent -> `kandidatScore`
  // retombe sur `GEWICHT`, donc AUCUN classement existant ne bouge tant que
  // personne ne choisit de strategie. C'est la meme precaution qu'a
  // l'introduction du parametre : une option qui change le tri par defaut
  // change des decisions deja prises, sans que personne l'ait demande.
  const punkte = new Map(frei.map((n) => [n, kandidatScore(n, ctx, { datum, tag, funktion, adresse, gewichte, ohneSatz })]));   // 27.10.2026 : chaque score UNE fois (le tri en recalculait deux par comparaison : n·log n appels, mesuré 110–340 ms par rendu)
  const sortiert = frei.slice().sort((a, b) => punkte.get(b) - punkte.get(a));
  if (alleZeigen || !funktion) return sortiert;
  // Deux étages, un seul parcours, ordre stable à l'intérieur de chacun. Si
  // PERSONNE n'a le titre enregistré, `mit` est vide et le résultat est
  // exactement `sortiert` : un fichier muet ne déclasse personne.
  const mit = [], ohne = [];
  for (const n of sortiert) (hatSchein(n) ? mit : ohne).push(n);
  return mit.concat(ohne);
}

export function freieKandidaten(week, tag, ctx = {}, { funktion = null, adresse = null, alleZeigen = false, gewichte = null, ziel = null } = {}) {
  const lage = tuerLage(week, tag, ctx, { funktion });
  return arbzgHintanstellen(rangliste(lage.frei, ctx, { datum: lage.datum, tag, funktion, adresse, alleZeigen, gewichte }), week, tag, ctx, ziel).liste;
}

// ------------------------------------------------------------
//  FAUTE-A2-plan-05 (audit 13.11) — CE QUE LA PORTE ArbZG REFUSERAIT NE PASSE PLUS
//  EN TÊTE. Le score ne lit que les avertissements DÉJÀ posés (`az`) : le repos que
//  la Schicht proposée créerait n'existe pas encore, et l'assistant classait n° 1
//  quelqu'un que la porte de T37 refuse (la faute JOSAN-P1-022, pour l'ArbZG).
//  Avec `ziel: { bi }` (le Kasten visé), chaque candidat est posé à l'essai sur une
//  ligne neuve de ce Kasten et jugé par `arbzgZelle` — le MÊME juge que l'écran et
//  la porte. Refusé → il passe derrière les autres (personne ne disparaît, n°409),
//  et `arbzgNachgereiht` le nomme. Clés AUS (`josan.arbzg_tor`, `planung:arbzg_streng`)
//  ou sans `ziel` : la liste d'aujourd'hui, au rang près.
// ------------------------------------------------------------
function arbzgHintanstellen(liste, week, tag, ctx, ziel) {
  const bi = ziel && Number.isInteger(ziel.bi) ? ziel.bi : null;
  const block = bi != null && week && week.blocks ? week.blocks[bi] : null;
  if (!block || !Array.isArray(liste) || !liste.length) return { liste, nach: [] };
  const zeile = { perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) };
  const pers = [...(block.pers || []), zeile];
  const probe = { ...week, blocks: week.blocks.map((b, i) => (i === bi ? { ...b, pers } : b)) };
  const vorne = [], nach = [];
  for (const n of liste) {
    const z = arbzgZelle({ week: probe, bi, pi: pers.length - 1, d: tag, feld: "gemeldet", wert: n,
      drole: null, recht: () => false, schalter: (ctx && ctx.arbzgSchalter) || null, wochen: (ctx && ctx.weeks) || null });
    (z && z.erlaubt === false ? nach : vorne).push(n);
  }
  return { liste: nach.length ? vorne.concat(nach) : liste, nach };
}

/** Ce que l'assistant doit DIRE au planificateur, en plus de la liste : combien
 *  de personnes le titre a fait RECULER, et lesquelles. Un filtre silencieux
 *  est un filtre dangereux — et depuis le n°409, un RECUL silencieux l'est
 *  tout autant : personne ne sort de la liste, donc l'écran doit dire pourquoi
 *  un nom se trouve derrière les autres. */
export function kandidatenBefund(week, tag, ctx = {}, { funktion = null, adresse = null, gewichte = null, ziel = null, ohneSatz = false } = {}) {
  // UNE seule interrogation de la porte pour les deux classements. Avant, les
  // deux appels à `freieKandidaten` la refaisaient chacun pour les mêmes 69
  // personnes — et surtout, aucun des deux ne rapportait ce qu'elle avait dit.
  const lage = tuerLage(week, tag, ctx, { funktion });
  const datum = lage.datum;
  // n°409 : UN SEUL classement, parce qu'il n'y a plus deux populations. Les
  // deux appels d'avant (`mitFilter` tronqué, `ohneFilter` complet) existaient
  // uniquement pour mesurer ce que le filtre avait retiré ; il ne retire plus
  // rien, il reclasse. Le second appel était donc devenu un calcul complet
  // pour une différence toujours nulle.
  const arbzgR = arbzgHintanstellen(rangliste(lage.frei, ctx, { datum, tag, funktion, adresse, alleZeigen: false, gewichte, ohneSatz }), week, tag, ctx, ziel);   // FAUTE-A2-plan-05
  const kandidaten = arbzgR.liste;
  const { qualis = null, sd = {} } = ctx;
  const stand = (n) => qualifikationFuer(qualis, n, funktion, datum,
    (maByName(sd, n) || {}).id);
  // Ceux que le titre a fait passer DERRIÈRE — ils sont dans `kandidaten`, à
  // leur rang, et l'écran les marque. S'il n'y a aucun titulaire, personne
  // n'est reculé : la liste est simplement celle du score.
  const nachgereihtNamen = kandidaten.some((n) => stand(n) === "ja")
    ? kandidaten.filter((n) => stand(n) !== "ja") : [];
  // n°325 — LE COMPTE PAR MOTIF, ET LA RÈGLE D'ADDITION DITE.
  // Une personne peut porter DEUX motifs (documents ET congé) : elle compte
  // dans les deux colonnes, une seule fois dans chacune. La somme des motifs
  // peut donc dépasser `anzahl`, et l'écran doit le dire plutôt que de
  // laisser croire à une arithmétique fausse.
  const nachCode = {};
  let ohneGrund = 0;
  const signatur = new Map();
  for (const p of lage.abgewiesen) {
    const codes = new Set((p.gruende || []).map((g) => g && g.code).filter(Boolean));
    if (!codes.size) ohneGrund++;
    for (const c of codes) nachCode[c] = (nachCode[c] || 0) + 1;
    const sig = [...codes].sort().join("+") || "?";
    signatur.set(p, sig);
  }
  // L'ORDRE DE LA LISTE EST UNE DÉCISION, ET LA VOICI. L'écran n'en montre
  // qu'une dizaine : mesuré en production, 68 hommes bloqués par les mêmes
  // cinq documents et UN par un arrêt maladie en plus. Dans l'ordre des
  // Stammdaten, le cas exceptionnel — le seul que le planificateur puisse
  // traiter autrement — tombe hors de la fenêtre et son nom disparaît, alors
  // que l'écran d'avant le montrait. Les groupes de motif identique passent
  // donc du plus RARE au plus fréquent : le petit groupe est celui qui
  // apprend quelque chose, le grand est déjà résumé par son compte.
  // Tri stable et déterministe : à taille égale, la signature départage, et
  // à l'intérieur d'un groupe l'ordre des Stammdaten est conservé.
  const gruppe = {};
  for (const sig of signatur.values()) gruppe[sig] = (gruppe[sig] || 0) + 1;
  const personen = lage.abgewiesen.map((p, i) => ({ p, i }))
    .sort((a, b) => {
      const sa = signatur.get(a.p), sb = signatur.get(b.p);
      return (gruppe[sa] - gruppe[sb]) || (sa < sb ? -1 : sa > sb ? 1 : 0) || (a.i - b.i);
    })
    .map((x) => x.p);
  // V10 · SENTINELLE S2 (concept 6.3) — le cas fondateur : un réglage
  // strict et deux documents au coffre ont bloqué les 69 d'un coup,
  // découvert des semaines trop tard. L'autorité que TOUS les écrans
  // consultent est ici : si la porte écarte tout le monde, le témoin
  // le constate au journal (jamais un blocage, jamais une correction).
  meldePlanbarkeit({ gesperrt: lage.abgewiesen.length,
    gesamt: lage.frei.length + lage.abgewiesen.length, quelle: "kandidatenBefund" });
  return {
    kandidaten,
    // n°409 — `gefiltert` (un compte de disparus) et `inReserve` (leurs noms,
    // calculés et affichés NULLE PART) sont remplacés par ce qui est vrai
    // maintenant : ils sont TOUS proposés, et voici ceux qui sont derrière
    // faute de titre. L'écran nomme le rang, plus jamais une disparition.
    nachgereiht: { anzahl: nachgereihtNamen.length, namen: nachgereihtNamen },
    // 23.12.2026, ordre du Chef (« sans la Sperre il ne doit y avoir aucun blocage ») : qui un BROUILLON ne propose pas.
    // Un papier échu ou absent n'écarte plus (la porte a jugé les Sperren) ; seul reste qui n'a ni titre ni fonction.
    ohneFunktion: nachgereihtNamen.filter((n) => ohneFunktionUndTitel(stand(n), maByName(sd, n), (ctx.tuerKontext || {}).maFunktionen, funktion)),
    // Aucun titre enregistré nulle part : on le dit, au lieu de laisser croire
    // que tout le monde est habilité.
    keinScheinHinterlegt: !!funktion && kandidaten.length > 0
      && kandidaten.every((n) => stand(n) === "fehlt" || stand(n) === "unbekannt"),
    // B3 : le registre n'a pas répondu — « personne n'a de titre » serait faux,
    // et « fehlt » aussi. L'écran dit « Nachweise noch nicht gelesen » à la
    // place de la mention « keine Scheine hinterlegt ».
    scheineUngelesen: !!funktion && !Array.isArray(qualis),
    abgelaufen: kandidaten.filter((n) => stand(n) === "abgelaufen"),
    // Ce que la porte a écarté — le nombre, les personnes, leurs motifs. Sans
    // ce champ, « niemand frei » est indiscernable de « il n'y a personne dans
    // l'entreprise ». `ohneGrund` compte les refus d'un prédicat d'appelant,
    // qui n'a rien à dire : on ne lui invente pas de motif.
    gesperrt: { anzahl: lage.abgewiesen.length, personen, nachCode, ohneGrund },
  };
}

// ------------------------------------------------------------
//  27.10.2026 — UNE SEULE SOURCE DES TITRES POUR L'ASSISTANT.
//
//  Mesuré (audit Wochenplan) : la porte (`maPlanbar`) lit « Dokumente &
//  Scheine », le classement et le brouillon lisaient `state:qualis` seul.
//  Quelqu'un avec un Sakra valable AU REGISTRE mais sans ligne qualis passait
//  « ohne gültigen Nachweis » dès qu'un autre avait une ligne qualis ; et
//  depuis que les Nachweise se saisissent au registre, chaque nouveau titre
//  manquait au classement.
//
//  Les documents qui COMPTENT pour la porte (non effacés, contrôlés, d'un type
//  Voraussetzung de fonctions nommées) entrent dans la liste des titres, avec
//  leurs fonctions (`fuerFunktionen`) : `scheineFuer` les reconnaît par la
//  fonction, pas par le libellé. Un Pflicht sans fonction nommée n'y entre
//  pas — il ne dit pas quel métier il ouvre. qualis non lus (B3) : `null`
//  reste `null`, on ne juge personne sur la moitié du dossier.
// ------------------------------------------------------------
export function qualisMitDokumenten(qualis, maDokumente, dokumentTypen) {
  if (!Array.isArray(qualis)) return qualis;
  const typen = new Map((dokumentTypen || []).map((t) => [t && t.id, t]));
  const aus = [];
  const schon = new Set(qualis.map((q) => q && q.ausDokument).filter(Boolean));   // déjà là par `nachweisSicht` (lib/befaehigungen.js) : pas deux fois
  for (const d of maDokumente || []) {
    if (!d || d.deletedAt || !d.mitarbeiterId || schon.has(d.id)) continue;
    const t = typen.get(d.typId);
    const fuer = t ? voraussetzungsFunktionen(t) : [];
    if (!fuer.length || dokumentPruefung(d) !== "geprueft") continue;
    aus.push({ id: `dok:${d.id}`, maId: d.mitarbeiterId, name: t.name || "Nachweis", ablauf: d.ablaufAm || "",
      fuerFunktionen: fuer, quelle: "dokument" });
  }
  return aus.length ? qualis.concat(aus) : qualis;
}

// ------------------------------------------------------------
//  27.10.2026 — LA PROXIMITÉ DU CLASSEMENT LIT LA MATRICE.
//
//  Mesuré (audit Wochenplan) : le classement estimait la proximité par le
//  code postal (`naehe`), alors que le Befund et les coûts lisent la VRAIE
//  distance de la matrice (`planungsDistanz`). Deux personnes au même code
//  postal sur la carte, l'une à 5 km, l'autre à 40 km par la route, valaient
//  le même bonus ; et la matrice qu'on remplit ne départageait personne.
//
//  Une distance ne départage que si elle a le DROIT de ranger
//  (`rankfaehig` : relevée sur route ou saisie à la main ; la vol d'oiseau
//  majorée s'affiche sans décider). Sinon, l'estimation d'hier, inchangée.
//  Seuils : jusqu'à 15 km « nah », jusqu'à 50 km « mittel », au-delà « fern »
//  — l'ordre de grandeur des trois paliers du code postal (même code, même
//  région, ailleurs).
// ------------------------------------------------------------
export const NAEHE_KM = Object.freeze({ nah: 15, mittel: 50 });

/** V1 (07.11.2026) : la note de la fonction si le contexte la sait (`zuverlaessigkeitFuer`), sinon
 *  la dimension du groupe (`zuverlaessigkeit`), sinon rien. Lue par le score ET par la Begründung. */
export function zuverlaessigkeitFuer(ctx, funktion) {
  const fuer = ctx && typeof ctx.zuverlaessigkeitFuer === "function" && funktion ? ctx.zuverlaessigkeitFuer(funktion) : null;
  return fuer || (ctx && ctx.zuverlaessigkeit) || null;
}

/** V2 (07.11.2026) : exportée — la Begründung (einsatzsteuerung scoreBeitraege) lit la MÊME proximité. */
export function naeheStufe(ctx, start, adresse) {
  const matrix = ctx && ctx.tuerKontext && ctx.tuerKontext.distanzMatrix;
  if (matrix && start) {
    const d = planungsDistanz(matrix, { art: MATRIX_ART.MA_BAU, von: start, nach: adresse });
    if (d.bekannt && d.rankfaehig && d.km != null)
      return d.km <= NAEHE_KM.nah ? "nah" : d.km <= NAEHE_KM.mittel ? "mittel" : "fern";
  }
  return naehe(start, adresse).stufe;
}
import { arbzgZelle } from "../modules/assistent/arbzgZelle.js";   // FAUTE-A2-plan-05 : le même juge que l'écran et la porte (import en bas : les lignes du haut ne bougent pas)
import { ohneFunktionUndTitel } from "../modules/verwaltung/sperreFrage1223.js";   // 23.12.2026 : un papier n'écarte que par une Sperre activée
