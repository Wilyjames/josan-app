// ============================================================
//  lnwMaterial.js — LE MOTEUR DU MATERIEL DU LEISTUNGSNACHWEIS.
//
//  29.09.2026, mission L1 de la phase S (clause 230 du Wortlaut, corrigee par
//  les clauses 233, 237, 238, 239 et 240). LA SPECIFICATION EST LE TEXTE DES
//  TROIS MANUELS COCKPIT, dans leur version regeneree du commit 3fd8085b :
//  `docs/handbuch/leistungsnachweis/lnw-infrago-cockpit.html`,
//  `lnw-fwd-cockpit.html`, `lnw-fsg-cockpit.html`. Une version anterieure de
//  ces manuels ne fait plus foi (clause 240 : « le systeme se programme sur ces
//  manuels corriges, pas sur leur version d'avant »).
//
//  ============================================================
//  CE FICHIER EST PUR, ET IL N IMPORTE RIEN.
//
//  Aucune I/O, aucun `new Date()`, aucun `import`. C'est voulu : il est la
//  SOURCE UNIQUE de la regle du materiel, et il est lu des deux cotes —
//  `lib/nachweis.js` (le modele du Schicht-Detail, mission S1) et `lib/lnw.js`
//  (la composition des feuilles). Si ce fichier importait `nachweis.js`, qui
//  l'importe, le cycle rendrait l'ordre d'evaluation dependant de l'ordre des
//  imports : la maison a deja mesure ce que coute une regle en deux copies
//  (« deux copies d'une regle finissent toujours par diverger »), et une regle
//  en cycle coute pire, parce qu'elle diverge SELON L APPELANT.
//
//  ============================================================
//  LES SEPT REGLES DES MANUELS, ET OU CHACUNE VIT ICI.
//
//  ① LE STATUT TIENT AU JOUR, PAS A LA PERSONNE. « am ersten Tag der
//     Bestellung "Aufbau", dazwischen "Vorhaltung", am letzten Tag "Abbau";
//     bei täglichem Auf- und Abbau jeden Tag "Aufbau und Abbau" ».
//     → `materialStatusAmTag`.
//
//  ② LA QUANTITE EST CELLE DE LA COMMANDE, SAUF SI LA SAKRA EN DECLARE PLUS.
//     « Meldet die Sakra eine höhere genutzte Menge, ersetzt diese die
//     bestellte (6 bestellt, 8 genutzt: 8) … Wird weniger genutzt als bestellt
//     (4 bestellt, 3 genutzt), bleibt die bestellte Menge stehen. »
//     → `mengeAmTag`. La difference se NOMME dans la remarque, elle ne se
//     devine pas : « 8 x Sh2 (6 bestellt, 2 zusätzlich) ».
//
//  ③ LES COLONNES NE SONT PAS LES MEMES DES DEUX COTES, et elles ne se
//     rapprochent pas « au plus proche ». → `SPALTEN`, `spaltenFuer`.
//      · FWD et FSG : Betriebszeit MFW (h), Einschaltstellen, Handeinschalter,
//        Baustellenlänge (m), Sh2-Scheiben, Warngeber.
//      · InfraGO : GSM-R, EG, Sh2 — et RIEN d'autre. Les colonnes WGH et EB
//        ont ete RETIREES par Proprietaire (clause 238 ③).
//
//  ④ « GS/SR » N EXISTE PAS. La colonne InfraGO est « GSM-R », le terminal
//     radio, compte en pieces (clause 233). La question ouverte que la clause
//     230 portait sur cette colonne est CLOSE.
//
//  CE FICHIER PORTE Wortlaut 238 : le catalogue et la table des colonnes sont
//  le Leistungsnachweis InfraGO tel que Proprietaire l a corrige — WGH et EB hors
//  colonne, GSM-R jamais dans la remarque, la FA en remarque avec son nombre
//  et ses metres, SVS et NK laissees vides.
//
//  ⑤ GSM-R NE S ECRIT JAMAIS DANS LA REMARQUE (clause 238 ④ : « le gsmr ne
//     doit pas etre ecrit dans la ligne du bemerkung »). Seulement le NOMBRE
//     de terminaux du jour, dans sa colonne, sur la ligne de la Sakra.
//     → `NUR_SPALTE`, et le filtre nomme de `bemerkungLnw`.
//
//  ⑥ LA FA (feste Absperrung) S ECRIT DIFFEREMMENT DES DEUX COTES, et les
//     deux manuels le montrent noir sur blanc :
//      · FWD/FSG : « 350 m FA » — les metres tiennent la colonne
//        Baustellenlänge, et la remarque les repete.
//      · InfraGO : « 1 x FA 350 m » — pas de colonne, donc le NOMBRE de FA ET
//        les metres saisis sur la Schicht (clause 238 ⑤).
//     Un article porte donc DEUX quantites possibles : `menge` (des pieces) et
//     `meter` (des metres). Aucune des deux ne se deduit de l'autre.
//
//  ⑦ LA REMARQUE PREND LE DEBORDEMENT (clause 239). « si la ligne ou on doit
//     remplir le materiel est saturer il peut continuer a remplir dans la
//     colonne bemerkung ». Deux articles qui visent la MEME colonne ne
//     s'additionnent pas — le second part en remarque avec son motif nomme,
//     parce qu'additionner deux articles differents dans une case facturee
//     serait fabriquer une quantite que personne n'a commandee.
//
//  ============================================================
//  CE QUE CE FICHIER REFUSE D INVENTER.
//
//  Une quantite absente reste absente (`null`), jamais zero : sur un document
//  facture, une colonne vide et une colonne a zero ne disent pas la meme chose
//  au donneur d'ordre. Un jour hors periode ne recoit pas de statut. Un mode
//  de commande manquant (`aufenthalt` / `taeglich`) ne se choisit pas tout
//  seul. Un article hors catalogue ne recoit JAMAIS de colonne, meme si son
//  texte ressemble a une en-tete : il part en remarque, ou un humain le lira.
//
//  LES QUATRE STATUTS ET LES EN-TETES DE COLONNE NE SE TRADUISENT PAS : ils
//  s'impriment tels quels sur un formulaire allemand remis au donneur d'ordre.
//  Les cinq langues traduisent la PHRASE qui les entoure, jamais le jeton —
//  meme frontiere que `lib/lnwVordruck.js`, et pour la meme raison.
// ============================================================

import { einheitFamilie } from "../modules/material/materialName.js"; import { lohnSchalterAn, LNW_BIS_2400 } from "./lohn.js";   // D14 L03 (clé AUS)

// ------------------------------------------------------------
//  LE VOCABULAIRE DU CONTRAT
// ------------------------------------------------------------

/** Les trois gabarits (clause 230). FSG n'est pas un formulaire a part : c'est
 *  le gabarit FWD dont l'Auftragnehmer vaut « FSG GmbH ». */
export const VORLAGE = Object.freeze({ INFRAGO: "InfraGO", FWD: "FWD", FSG: "FSG" });
export const VORLAGEN = Object.freeze([VORLAGE.INFRAGO, VORLAGE.FWD, VORLAGE.FSG]);

/** L'Auftragnehmer que chaque gabarit imprime — « Zuordnung der Felder » des
 *  trois manuels. Ce n'est pas un reglage d'ecran. */
export const AUFTRAGNEHMER = Object.freeze({
  [VORLAGE.INFRAGO]: "Josan GmbH",
  [VORLAGE.FWD]: "Josan GmbH",
  [VORLAGE.FSG]: "FSG GmbH",
});

/** L'Auftraggeber imprime d'office par le gabarit InfraGO. Les deux autres le
 *  tiennent du Kunde de la Baustelle et ne l'inventent pas. */
export const AUFTRAGGEBER_INFRAGO = "DB Infrago AG";

/** Les deux modes d'une commande (manuels, regle 1). Il n'y a pas de troisieme
 *  mode, et surtout pas de mode par defaut. */
export const MATERIAL_MODUS = Object.freeze({ AUFENTHALT: "aufenthalt", TAEGLICH: "taeglich" });
export const MATERIAL_MODI = Object.freeze([MATERIAL_MODUS.AUFENTHALT, MATERIAL_MODUS.TAEGLICH]);

/** Les quatre statuts, mot pour mot ceux des manuels. */
export const MATERIAL_STATUS = Object.freeze({
  AUFBAU: "Aufbau",
  VORHALTUNG: "Vorhaltung",
  ABBAU: "Abbau",
  AUFBAU_UND_ABBAU: "Aufbau und Abbau",
});
/** Les quatre statuts des manuels, dans leur ordre — ceux que l'écran propose
 *  EN PREMIER. Ce n'est plus la liste fermée des statuts possibles : voir
 *  `statusVon` juste en dessous. */
export const MATERIAL_STATI = Object.freeze(Object.values(MATERIAL_STATUS));

/** 07.10.2026 · Wortlaut 419 : les statuts DE LA MAISON, proposés à l'écran à
 *  côté des quatre des manuels. « Nutzung » est le mot de Proprietaire (« plus
 *  nutzung ») : le matériel est là et sert, sans montage ni démontage ce
 *  jour-là. Ils s'écrivent dans la remarque comme les autres. */
export const HAUS_STATI = Object.freeze(["Nutzung"]);
/** Les statuts dont l'écriture est fixée (manuels puis maison) : qui tape
 *  « nutzung » veut dire « Nutzung ». */
export const FESTE_STATI = Object.freeze([...MATERIAL_STATI, ...HAUS_STATI]);

/**
 *  LE STATUT POSE POUR DIRE « PAS DE STATUT ICI ».
 *
 *  01.10.2026, Proprietaire : « laisse sur tout les materiaux..la ou on ne
 *  souhaiterais pas mettre le statut on laissera vide ». La premiere moitie
 *  de la phrase est la regle des manuels, retrouvee. La seconde demandait
 *  quelque chose qui n existait pas : un materiel qui porte une periode
 *  recevait TOUJOURS un statut deduit, donc on ne pouvait pas le laisser vide.
 *
 *  NE PAS CONFONDRE AVEC L ABSENCE. Retirer un statut (la chaine vide) rend la
 *  main a la deduction des manuels, et le statut revient. Cette marque-ci est
 *  une DECISION : le materiel est bien la ce jour-la, il s ecrit avec sa
 *  quantite, et il n a pas de statut. Elle ne s imprime jamais.
 */
export const OHNE_STATUS = "__ohne__";

/** La longueur d'un statut. Un statut part sur un document facturé, dans une
 *  colonne ou dans la remarque : ce n'est pas un champ de commentaire. */
export const MATERIAL_STATUS_MAX = 40;

/**
 *  Un statut posé, NORMALISÉ — ou « » quand il n'y a rien à poser.
 *
 *  01.10.2026, Proprietaire : « dans le schicht detail nous devons pouvoir ajouter
 *  nous meme les statuts que nous voulons..pas seulement choisir parmis une
 *  liste predefinie ».
 *
 *  CE QUI CHANGE, ET CE QUI NE CHANGE PAS. Jusqu'ici cette porte refusait tout
 *  ce qui n'était pas l'un des quatre statuts des manuels : « Vorhalten » et
 *  « Lager » s'effaçaient en silence. Le Wortlaut ci-dessus lève cette
 *  fermeture, et seulement elle. Les quatre restent les quatre, ils restent
 *  proposés les premiers, et la déduction des manuels (`materialStatusAmTag`)
 *  continue de poser l'un d'eux quand personne n'a rien écrit.
 *
 *  POURQUOI CE N'EST PAS « TOUT ACCEPTER ». La raison d'être de cette porte
 *  n'était pas la liste, c'était la discipline : un statut part imprimé sur un
 *  document facturé, donc il doit être ÉCRIT par la maison et jamais deviné.
 *  Un texte vide, fait d'espaces ou de caractères de commande n'est pas écrit
 *  par quelqu'un : il reste refusé. Les espaces intérieurs se replient, pour
 *  que « Auf  bau » et « Auf bau » ne soient pas deux statuts différents dans
 *  la liste de l'écran. Et la longueur est bornée, parce qu'une colonne de
 *  formulaire n'est pas un champ de commentaire.
 */
function einStatusVon(v) {
  const brut = String(v == null ? "" : v);
  const s = [...brut].map((c) => (c.codePointAt(0) < 32 || c.codePointAt(0) === 127 ? " " : c)).join("").replace(/\s+/g, " ").trim();
  if (!s) return "";
  // LES QUATRE DES MANUELS GARDENT LEUR ECRITURE. Qui tape « aufbau » veut
  // dire « Aufbau » : sans ce repli, la liste de l ecran finirait par proposer
  // les deux comme deux statuts differents, et le document facture porterait
  // l un ou l autre selon qui a tape. Ce repli ne vaut QUE pour les quatre ;
  // un statut de la maison garde exactement l ecriture qu on lui a donnee.
  const connu = FESTE_STATI.find((x) => x.toLowerCase() === s.toLowerCase());
  if (connu) return connu;
  return s.length > MATERIAL_STATUS_MAX ? s.slice(0, MATERIAL_STATUS_MAX).trim() : s;
}

/** 07.10.2026 · Wortlaut 413 — PLUSIEURS STATUTS SUR UN MÊME MATÉRIEL, LE MÊME
 *  JOUR (« on doit pouvoir mettre plusieurs statut par material ( vorhalten,
 *  usw...) et ca doit ressortir dans les leistungsnachweisvorbereitung »).
 *  Ils voyagent dans la MÊME chaîne, séparés par ce signe : le modèle, le
 *  magasin et le document ne changent pas de forme, et une semaine d'avant
 *  se relit telle quelle (un statut = une chaîne sans le signe). Le signe
 *  n'est pas « und », qui appartient au statut « Aufbau und Abbau ». */
export const STATUS_TRENNER = " · ";

/** Les statuts d'une chaîne, un par un, normalisés, sans doublon ni vide.
 *  « ohne Status » est exclusif : s'il est là, il est seul. */
export function statusTeile(v) {
  const brut = String(v == null ? "" : v);
  const aus = [];
  for (const roh of brut.split(/\s*·\s*/)) {
    const t = einStatusVon(roh);
    if (t && !aus.includes(t)) aus.push(t);
  }
  return aus.includes(OHNE_STATUS) ? [OHNE_STATUS] : aus;
}

/** La chaîne d'une liste de statuts, dans l'ordre où ils ont été posés. */
export function statusVerbinden(teile) {
  return statusTeile((Array.isArray(teile) ? teile : [teile]).join(STATUS_TRENNER)).join(STATUS_TRENNER);
}

/** Poser ou retirer UN statut dans la chaîne du jour : le geste d'une puce de
 *  l'écran. Rend la chaîne nouvelle, « » quand il n'en reste aucun. */
export function statusUmschalten(aktuell, x) {
  const neu = einStatusVon(x);
  if (!neu) return statusVerbinden(statusTeile(aktuell));
  if (neu === OHNE_STATUS) return statusTeile(aktuell).includes(OHNE_STATUS) ? "" : OHNE_STATUS;
  const da = statusTeile(aktuell).filter((t) => t !== OHNE_STATUS);
  return statusVerbinden(da.includes(neu) ? da.filter((t) => t !== neu) : [...da, neu]);
}

/** Un ou plusieurs statuts, NORMALISÉS — ou « » quand il n'y a rien à poser.
 *  Un seul statut rend exactement ce qu'il rendait avant la clause 413. */
export function statusVon(v) {
  return statusTeile(v).join(STATUS_TRENNER);
}
/** Wortlaut 262 (30.09) : « dans le pannel du wochen plannung lorsqu on programme ces
 *  materiaux on doit pouvoir mettre le statut du materiel et cela doit ressortir dans
 *  les LN ». Le statut POSÉ par l'Einsatzleitung, jour par jour : `{ "AAAA-MM-JJ": Status }`.
 *  Seuls un jour valide et un statut des manuels entrent ; le reste s'efface. `null`
 *  quand rien n'est posé — pas `{}`. */
/** Un jour AAAA-MM-JJ qui existe au calendrier : « 2026-13-05 » a la forme et pas le sens. */
export function tagEchtesDatum(t) {
  const d = new Date(t + "T00:00:00Z");
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === t;
}
export function statusProTagLesen(v) {
  if (!v || typeof v !== "object" || Array.isArray(v)) return null;
  const out = {};
  for (const [k, s] of Object.entries(v)) {
    const t = tagVon(k), st = statusVon(s);
    if (t && st && tagEchtesDatum(t)) out[t] = st;
  }
  return Object.keys(out).length ? out : null;
}

/** Dix lignes par feuille, pour LES TROIS gabarits — « Ein Blatt hat 10
 *  Zeilen, so wie die Vorlage », ecrit dans les trois manuels, InfraGO
 *  compris. La feuille InfraGO en portait douze avant la correction : ce
 *  nombre-la ne fait plus foi. */
export const ZEILEN_PRO_BLATT = 10;

/** Les articles dont la quantite ne va QUE dans leur colonne, jamais dans la
 *  remarque (clause 238 ④). Une LISTE, et pas un `if` sur `"gsmr"` : le jour
 *  ou un deuxieme article suit la meme regle, il s'ajoute ici et nulle part
 *  ailleurs. */
export const NUR_SPALTE = Object.freeze(["gsmr"]);

// ------------------------------------------------------------
//  LES COLONNES DE MATERIEL, PAR GABARIT.
//
//  `id` est la cle interne ; `kopf` est ce qui s'imprime en tete de colonne,
//  tel que le formulaire le porte ; `einheit` dit comment la quantite s'ecrit.
//  `quelle` nomme CE QUI remplit la colonne : `menge` (des pieces) ou `meter`
//  (des metres) — la Baustellenlänge du FWD est en metres de feste Absperrung
//  (manuel FWD, repere 7), pas en nombre de FA.
// ------------------------------------------------------------
const SP = (id, kopf, einheit, quelle) => Object.freeze({ id, kopf, einheit, quelle: quelle || "menge" });

export const SPALTEN = Object.freeze({
  [VORLAGE.FWD]: Object.freeze([
    SP("mfw", "Betriebszeit MFW", "h"),
    SP("einschaltstellen", "Einschaltstellen", "st"),
    SP("handeinschalter", "Handeinschalter", "st"),
    SP("baustellenlaenge", "Baustellenlänge", "m", "meter"),
    SP("sh2", "Sh2-Scheiben", "st"),
    SP("warngeber", "Warngeber", "st"),
  ]),
  // Clause 238 ③ : WGH et EB retires. Clause 233 : « GS/SR » devient GSM-R.
  [VORLAGE.INFRAGO]: Object.freeze([
    SP("gsmr", "GSM-R", "st"),
    SP("eg", "EG", "st"),
    SP("sh2", "Sh2", "st"),
  ]),
});

/**
 *  LE CATALOGUE DU MATERIEL, ET SA COLONNE PAR GABARIT.
 *
 *  `spalte` vaut `null` quand le gabarit n'a PAS de colonne pour cet article :
 *  il part alors dans la remarque seule, avec sa quantite et le statut du jour
 *  (« Allgemeine Regel für alle Nachweise », les trois manuels).
 *
 *  LE PIEGE QUI SE LIT DANS LE WORTLAUT ET PAS SUR LE FORMULAIRE. Le gabarit
 *  FWD porte une colonne « Warngeber », et le manuel FWD dit pourtant, repere
 *  8 : « Material, für das diese Vorlage keine Spalte hat (Erdungsgarnitur,
 *  Warnsignalgeber), steht nur hier ». Le WGH (Warnsignalgeber) ne va donc PAS
 *  dans la colonne « Warngeber » du FWD : ce sont deux choses, et le Wortlaut
 *  tranche. `wgh.spalte[FWD]` vaut `null`, et `warngeber` est un article a
 *  part, celui de la colonne.
 *
 *  `schreibweise` dit comment l'article s'ecrit dans la remarque, PAR GABARIT,
 *  quand les deux manuels ne l'ecrivent pas pareil (la FA, regle ⑥).
 */
const ART = (o) => Object.freeze({ ...o, spalte: Object.freeze(o.spalte) });

export const ARTIKEL_KATALOG = Object.freeze([
  ART({
    id: "sh2", kuerzel: "Sh2", name: "Sh2-Scheiben", einheit: "st",
    spalte: { [VORLAGE.FWD]: "sh2", [VORLAGE.INFRAGO]: "sh2" },
  }),
  ART({
    id: "fa", kuerzel: "FA", name: "Feste Absperrung", einheit: "st",
    // Les metres tiennent la Baustellenlänge du FWD ; InfraGO n'a pas de
    // colonne pour la FA et l'ecrit donc entierement dans la remarque.
    spalte: { [VORLAGE.FWD]: "baustellenlaenge", [VORLAGE.INFRAGO]: null },
    meterFeld: true,
  }),
  ART({
    id: "eg", kuerzel: "EG", name: "Erdungsgarnitur", einheit: "st",
    spalte: { [VORLAGE.FWD]: null, [VORLAGE.INFRAGO]: "eg" },
  }),
  ART({
    id: "wgh", kuerzel: "WGH", name: "Warnsignalgeber", einheit: "st",
    // Clause 238 ③ : la colonne WGH de l'InfraGO est retiree. L'article reste
    // — le materiel existe et se commande — et il part en remarque des deux
    // cotes, ce qui est exactement ce que le manuel FWD montre deja.
    spalte: { [VORLAGE.FWD]: null, [VORLAGE.INFRAGO]: null },
  }),
  ART({
    id: "eb", kuerzel: "EB", name: "Erdungsbesteck", einheit: "st",
    // Clause 238 ③ : colonne EB retiree elle aussi.
    spalte: { [VORLAGE.FWD]: null, [VORLAGE.INFRAGO]: null },
  }),
  ART({
    id: "gsmr", kuerzel: "GSM-R", name: "GSM-R-Funkgerät", einheit: "st",
    // Clause 233 : la colonne se nomme GSM-R. Clause 238 ④ : sa quantite ne
    // va QUE dans sa colonne (voir `NUR_SPALTE`).
    spalte: { [VORLAGE.FWD]: null, [VORLAGE.INFRAGO]: "gsmr" },
  }),
  ART({
    id: "mfw", kuerzel: "MFW", name: "Betriebszeit MFW", einheit: "h",
    spalte: { [VORLAGE.FWD]: "mfw", [VORLAGE.INFRAGO]: null },
  }),
  ART({
    id: "einschaltstellen", kuerzel: "Einschaltstellen", name: "Einschaltstellen", einheit: "st",
    spalte: { [VORLAGE.FWD]: "einschaltstellen", [VORLAGE.INFRAGO]: null },
  }),
  ART({
    id: "handeinschalter", kuerzel: "Handeinschalter", name: "Handeinschalter", einheit: "st",
    spalte: { [VORLAGE.FWD]: "handeinschalter", [VORLAGE.INFRAGO]: null },
  }),
  ART({
    id: "warngeber", kuerzel: "Warngeber", name: "Warngeber", einheit: "st",
    // Voir le piege ci-dessus : la colonne « Warngeber » du FWD n'est PAS le
    // Warnsignalgeber. InfraGO n'a pas cette colonne du tout.
    spalte: { [VORLAGE.FWD]: "warngeber", [VORLAGE.INFRAGO]: null },
  }),
]);

export const ARTIKEL_IDS = Object.freeze(ARTIKEL_KATALOG.map((a) => a.id));

// ------------------------------------------------------------
//  OUTILS DE FORME — aucun repli, aucune valeur par defaut.
//  `x || {}` est interdit ici : sur un champ absent il rendrait des unites
//  inertes qui se lisent comme un fait (« le garde-fou qui cache le manque »).
// ------------------------------------------------------------
const txt = (v) => (v == null ? "" : String(v)).trim();
const liste = (v) => (Array.isArray(v) ? v : []);
const objekt = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : null);

/** Un nombre, ou `null`. La virgule allemande est acceptee a la LECTURE : une
 *  Sakra qui tape « 8,5 » a saisi huit et demi, pas rien. Un nombre NEGATIF
 *  n'est pas une quantite : il est refuse, pas rabote. */
export function zahlVon(v) {
  if (v === true || v === false) return null;
  if (typeof v === "number") return Number.isFinite(v) && v >= 0 ? v : null;   // K1-KLEIN 30.10 : un VRAI nombre n'est jamais relu comme texte allemand (5.625 → 5625)
  let s = txt(v);
  if (!s) return null;
  // DEFAUTS S071-3, S071-4 et S075-4 — LE POINT DES MILLIERS.
  // On ne remplacait que la PREMIERE virgule : « 1.234,5 » devenait
  // « 1.234.5 », donc NaN, donc une quantite effacee sans un mot, et
  // « 1.500 » se lisait 1,5. En allemand le point groupe les milliers par
  // TROIS, et la virgule seule porte les decimales :
  //   · une virgule presente → les points sont des milliers, on les ote ;
  //   · sinon, un groupage strict (1.000, 1.234, 1.000.000) → milliers ;
  //   · tout autre point (8.5, 0.1) reste une decimale.
  if (s.includes(",")) s = s.replace(/\./g, "").replace(",", ".");
  else if (/^-?[1-9]\d{0,2}(?:\.\d{3})+$/.test(s)) s = s.replace(/\./g, "");   // audit 11.11 (mod-lib N1) : « 0.125 » reste un huitième (un groupe de milliers ne commence pas par 0 — règle de deZahl)
  const n = Number(s);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

/** Une date `YYYY-MM-DD`, ou `""`. Aucune autre ecriture n'est devinee. */
export function tagVon(v) {
  const s = txt(v);
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : "";
}

/** Un des trois gabarits, ou `""`. Un gabarit inconnu n'est jamais rapproche
 *  du « plus proche » : sans gabarit, il n'y a pas de colonnes. */
export function vorlageVon(v) {
  const s = txt(v);
  return VORLAGEN.includes(s) ? s : "";
}

/** Le gabarit dont les COLONNES s'appliquent : FSG lit celles de FWD. */
export const spaltenGabarit = (v) => (vorlageVon(v) === VORLAGE.FSG ? VORLAGE.FWD : vorlageVon(v));

/** Les colonnes de materiel d'un gabarit — `[]` pour un gabarit inconnu, et
 *  jamais une colonne inventee. */
export function spaltenFuer(vorlage) {
  const g = spaltenGabarit(vorlage);
  return g ? SPALTEN[g] || [] : [];
}

/** L'article du catalogue, ou `null`. Un article inconnu reste inconnu : il ne
 *  se rapproche jamais d'un voisin qui, lui, a une colonne. */
export function artikelVon(id) {
  const s = txt(id).toLowerCase();
  if (!s) return null;
  return ARTIKEL_KATALOG.find((a) => a.id === s) || null;
}

/** R35 · 27.10.2026 — L'UNITE PAR SA FAMILLE. Le selecteur du plan ecrit
 *  « Meter » ; la regle des metres (`faMengen`, `unterschreitungenAmTag`,
 *  `postenText`) lit « m ». Mesure en production : la Pflichtangabe
 *  material.meter restait ouverte et le document imprimait « 100 x FA »
 *  (cent barrieres) pour cent metres. Toute la famille metre de la maison
 *  (`einheitFamilie`, materialName.js) se lit donc « m » ; une autre unite
 *  reste telle qu'ecrite. */
function einheitLesen(e) { const s = txt(e); return s && einheitFamilie(s) === "meter" ? "m" : s; }
/** K4-FA-METER · l'unite du PLAN ne remplace le catalogue que s'il compte en pieces (FA « st » → « Meter ») ou dans sa famille : « 8 h MFW » ne devient jamais « 8 x MFW ». */
export const planEinheit = (artikel, e) => { const s = txt(e), k = artikelVon(artikel), f = k && einheitFamilie(k.einheit); return !s || !f || f === "stück" || f === einheitFamilie(s) ? s : ""; };

/** La lecture d'une ligne de commande, sans aucun repli. Rend `null` quand il
 *  n'y a rien a lire — `null` et `[]` ne se confondent pas. */
export function bestellungLesen(z) {
  const o = objekt(z);
  if (!o) return null;
  const artikel = txt(o.artikel).toLowerCase();
  const kat = artikelVon(artikel);
  const out = {
    artikel,
    menge: zahlVon(o.menge),
    meter: zahlVon(o.meter),
    einheit: einheitLesen(o.einheit) || (kat ? kat.einheit : ""),
    von: tagVon(o.von),
    bis: tagVon(o.bis),
    modus: MATERIAL_MODI.includes(txt(o.modus)) ? txt(o.modus) : "",
    text: txt(o.text),
  };
  // 01.10.2026 · le NOM tel que le plan l'écrit (« ATWS », « Warnweste »).
  // L'article se range en minuscules pour se comparer ; un matériel hors
  // catalogue s'imprimait donc « atws ». Le nom garde la casse du plan ; à
  // défaut (la ligne repassée par `materialZeileNormalisieren`, qui ne garde
  // pas le nom), l'article HORS catalogue tel qu'il a été écrit.
  const anzeige = txt(o.name) || (kat ? "" : txt(o.artikel));
  if (anzeige) out.name = anzeige;
  // Wortlaut 262 : le statut posé par jour voyage avec la commande.
  const spt = statusProTagLesen(o.statusProTag);
  if (spt) out.statusProTag = spt;
  if (!out.artikel && !out.text) return null;
  return out;
}

/**
 *  LES DEUX QUANTITES D UN ARTICLE QUI SE COMPTE EN METRES (la FA).
 *
 *  LE PIEGE, ET POURQUOI IL EXISTE. Une commande peut porter ses metres de
 *  DEUX facons, toutes deux vraies : dans `meter` (le champ neuf, clause
 *  238 ⑤), ou dans `menge` avec l'unite `m` — c'est ainsi que la feste
 *  Absperrung se saisissait avant que le nombre de FA soit demande, et c'est
 *  ce que le manuel FWD montre toujours (« Baustellenlänge = Meter der festen
 *  Absperrung (350) »). Lire `menge` comme un NOMBRE de FA dans ce cas
 *  ecrirait « 350 x FA » : trois cent cinquante barrieres au lieu de trois
 *  cent cinquante metres, sur un document facture.
 *
 *  L unite declaree tranche, et rien n'est devine : `einheit === "m"` veut
 *  dire que `menge` compte des metres, point. Le nombre de FA reste alors
 *  inconnu — et inconnu, pas « un ».
 */
export function faMengen(z, { gemeldet = null, gemeldetMeter = null } = {}) {
  const inMetern = z.einheit === "m";
  const meterRoh = z.meter != null ? z.meter : (inMetern ? z.menge : null);
  const stueckRoh = inMetern ? null : z.menge;
  return {
    meter: mengeAmTag(meterRoh, gemeldetMeter),
    stueck: mengeAmTag(stueckRoh, gemeldet),
  };
}

// ------------------------------------------------------------
//  LES MATERIELS QUI PORTENT UN STATUT (Wortlaut 262, repris le 01.10).
// ------------------------------------------------------------
/**
 *  01.10.2026, Proprietaire : « ce nest que certain materiel qui doivent avoir les
 *  statuts ». Le 30.09 il avait deja nomme lesquels, et ce sont ses mots qui
 *  font la liste, pas une deduction de ma part :
 *
 *  « la precision du statut c est pour les FA( Feste absperrung) , ATWS,
 *    sh2 Scheiben , Lf signae , EL6 , TD( Technische Detektion) »
 *
 *  SIX FAMILLES, ET C EST LE SEUL ENDROIT A MODIFIER quand une septieme
 *  arrive. Chaque famille porte les mots qui la nomment : l identifiant du
 *  catalogue quand il existe (fa, sh2) et le mot que le plan ecrit quand le
 *  materiel vit hors catalogue (ATWS, EL6, TD).
 *
 *  LA COMPARAISON SE FAIT PAR MOT ENTIER, jamais par morceau. « fa » ne doit
 *  pas attraper « Warnfackel », ni « td » attraper « Stdkontrolle ». Le nom se
 *  replie d abord en minuscules, et tout ce qui n est ni lettre ni chiffre
 *  devient une coupure : « Sh2-Scheiben » rend les mots « sh2 » et
 *  « scheiben », « EL 6 » rend « el » et « 6 ».
 */
export const STATUS_MATERIALIEN = Object.freeze([
  Object.freeze({ familie: "FA",   woerter: Object.freeze(["fa", "feste absperrung", "absperrung"]) }),
  Object.freeze({ familie: "ATWS", woerter: Object.freeze(["atws"]) }),
  Object.freeze({ familie: "Sh2",  woerter: Object.freeze(["sh2", "sh 2"]) }),
  Object.freeze({ familie: "Lf",   woerter: Object.freeze(["lf", "lf signal", "lf signale"]) }),
  Object.freeze({ familie: "EL6",  woerter: Object.freeze(["el6", "el 6"]) }),
  Object.freeze({ familie: "TD",   woerter: Object.freeze(["td", "technische detektion"]) }),
]);

/** Le nom replie en mots : minuscules, et tout ce qui n est ni lettre ni
 *  chiffre devient une coupure. Rend un tableau de mots, jamais une chaine :
 *  c est ce qui permet de comparer par mot ENTIER. */
function woerterVon(x) {
  return String(x == null ? "" : x).toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
}

/**
 *  `fuehrtStatus(bestellungOderName)` : ce materiel porte-t-il un statut ?
 *
 *  Rend `true` pour les six familles nommees par Proprietaire, `false` sinon. Une
 *  commande entiere, un identifiant ou un nom libre entrent tous les trois :
 *  une ligne du plan porte « ATWS » dans son nom et rien dans l identifiant du
 *  catalogue.
 */
export function fuehrtStatus(x) {
  const o = x && typeof x === "object" ? x : null;
  const quellen = o ? [o.artikel, o.name] : [x];
  const mots = [];
  for (const q of quellen) for (const m of woerterVon(q)) mots.push(m);
  if (!mots.length) return false;
  const phrase = " " + mots.join(" ") + " ";
  for (const f of STATUS_MATERIALIEN) {
    for (const w of f.woerter) {
      if (phrase.indexOf(" " + w + " ") >= 0) return true;
    }
  }
  return false;
}

// ------------------------------------------------------------
//  ① LE STATUT DU MATERIEL A UN JOUR (manuels, regle 1).
// ------------------------------------------------------------
/**
 *  `materialStatusAmTag({ von, bis, modus }, tag)` →
 *  `"Aufbau" | "Vorhaltung" | "Abbau" | "Aufbau und Abbau" | null`.
 *
 *  « Der Status hängt am Tag, nicht an der Person: am ersten Tag der
 *  Bestellung "Aufbau", dazwischen "Vorhaltung", am letzten Tag "Abbau"; bei
 *  täglichem Auf- und Abbau jeden Tag "Aufbau und Abbau". »
 *
 *  Rend `null` quand le jour est hors periode, ou quand la periode ou le mode
 *  manquent : un statut suppose serait imprime sur un document facture.
 *
 *  LE JOUR UNIQUE EN MODE SEJOUR. `von === bis` veut dire que le materiel est
 *  pose et repris le meme jour — mot pour mot la definition de « Aufbau und
 *  Abbau » des manuels (« Material wird am gleichen Tag montiert und
 *  demontiert »). Il ne rend donc ni « Aufbau » seul ni « Abbau » seul :
 *  aucun des deux ne serait vrai.
 */
export function materialStatusAmTag(bestellung, tag) {
  const b = bestellungLesen(bestellung);
  const t = tagVon(tag);
  if (!b || !t) return null;
  // Wortlaut 262 (30.09) : le statut POSÉ par l'Einsatzleitung pour ce jour prime
  // sur tout ce qui suit — même hors de la période, même sans mode : c'est elle
  // qui dit que le matériel est là et dans quel état. Sans statut posé, la
  // déduction des manuels garde la main.
  if (b.statusProTag && b.statusProTag[t]) {
    // la marque « sans statut » ne rend rien : le materiel reste la, le statut
    // ne s ecrit pas. C est `istAmTag` qui dit la presence, pas cette fonction.
    return b.statusProTag[t] === OHNE_STATUS ? null : b.statusProTag[t];
  }
  // 01.10.2026 : ICI, RIEN NE FILTRE, ET C EST UNE DECISION PAYEE AU BANC.
  // Proprietaire a dit « ce nest que certain materiel qui doivent avoir les
  // statuts », et le Wortlaut 262 nomme lesquels (voir `STATUS_MATERIALIEN`).
  // J ai d abord pose ce filtre ICI, dans le moteur qui ecrit le document.
  // Onze lectures ont rougi, et elles avaient raison : les trois manuels
  // disent le contraire pour ce qui s IMPRIME. « Alle an diesem Tag genutzten
  // oder bestellten Materialarten stehen auf der Sakra-Zeile, jede in ihrer
  // Spalte, und alle zusammen mit dem Status in der Bemerkung », et leur
  // exemple porte « 2 x EG, 1 x WGH, Vorhaltung », deux materiels qui ne sont
  // PAS dans les six familles.
  // La restriction de Proprietaire et les manuels ne disent donc pas la meme chose,
  // et ce n est pas a moi de trancher un document qui part chez le donneur
  // d ordre. `fuehrtStatus` reste declaree et disponible pour l ECRAN du
  // Schicht-Detail, ou la question est celle du geste a offrir. Le document,
  // lui, suit les manuels tant que personne n a tranche.
  if (!b.von || !b.bis || !b.modus) return null;
  if (t < b.von || t > b.bis) return null;
  if (b.modus === MATERIAL_MODUS.TAEGLICH) return MATERIAL_STATUS.AUFBAU_UND_ABBAU;
  if (b.von === b.bis) return MATERIAL_STATUS.AUFBAU_UND_ABBAU;
  if (t === b.von) return MATERIAL_STATUS.AUFBAU;
  if (t === b.bis) return MATERIAL_STATUS.ABBAU;
  return MATERIAL_STATUS.VORHALTUNG;
}

/**
 *  `istAmTag(bestellung, tag)` : ce materiel est-il LA ce jour-la ?
 *
 *  POURQUOI CETTE FONCTION EXISTE. Le code demandait sa presence a
 *  `materialStatusAmTag`, en lisant « pas de statut » comme « pas la ». Les
 *  deux se confondaient tant qu un materiel present avait toujours un statut.
 *  Depuis qu on peut laisser un statut VIDE a dessein, les confondre ferait
 *  DISPARAITRE du document un materiel reellement commande.
 */
export function istAmTag(bestellung, tag) {
  const b = bestellungLesen(bestellung);
  const t = tagVon(tag);
  if (!b || !t) return false;
  if (b.statusProTag && b.statusProTag[t]) return true;
  if (!b.von || !b.bis || !b.modus) return false;
  return t >= b.von && t <= b.bis;
}

// ------------------------------------------------------------
//  ② LA QUANTITE D UN JOUR (manuels, regle 3).
// ------------------------------------------------------------
/**
 *  `mengeAmTag(bestellt, gemeldet)` → `{ menge, bestellt, gemeldet, zusatz }`
 *  ou `null`.
 *
 *  La plus GRANDE des deux gagne, et la difference est NOMMEE : `zusatz` vaut
 *  ce qu'il faudra expliquer dans la remarque, et `0` quand il n'y a rien a
 *  expliquer. Moins que commande ne change rien (« bleibt die bestellte Menge
 *  stehen »).
 *
 *  Rend `null` quand aucune des deux valeurs n'existe : « keine Menge wird
 *  gerundet oder ergänzt, die nicht aus Bestellung oder Meldung der Sakra
 *  kommt » — une quantite inconnue reste inconnue.
 */
export function mengeAmTag(bestellt, gemeldet) {
  const b = zahlVon(bestellt);
  const g = zahlVon(gemeldet);
  if (b == null && g == null) return null;
  if (b == null) return { menge: g, bestellt: null, gemeldet: g, zusatz: 0 };
  if (g == null || g <= b) return { menge: b, bestellt: b, gemeldet: g, zusatz: 0 };
  return { menge: g, bestellt: b, gemeldet: g, zusatz: g - b };
}

/** Le nombre tel qu'il s'ecrit sur le formulaire : allemand, sans decimale
 *  inutile. « 350 », « 8,5 », jamais « 350.0 ». */
export function zahlSchreiben(n) {
  const v = zahlVon(n);
  if (v == null) return "";
  const s = Number.isInteger(v) ? String(v) : String(Math.round(v * 1000) / 1000);   // K1-KLEIN 30.10 : jusqu'a TROIS decimales (5,625 m³), comme `sollText`
  return s.replace(".", ",");
}

// ------------------------------------------------------------
//  DECISION 39 (01.10.2026, agent D-MATERIAL) — LE CONFIRME SOUS LA COMMANDE.
//
//  « Les manuels font foi, donc la quantite COMMANDEE descend dans le
//  document, et l'ecart est signale. [...] quand le confirme est inferieur au
//  commande, l'ecran le dit avant l'envoi, nommement, avec les deux nombres.
//  Celui qui envoie sait ce qu'il envoie. »
//  (`docs/DECISIONS-21-57-TRANCHEES-2026-10-01.md`, n°39.)
//
//  `mengeAmTag` NE CHANGE PAS : elle ecrivait deja la commande (regle ② des
//  manuels, « bleibt die bestellte Menge stehen »), et ses bancs tiennent sa
//  forme exacte. Ce qui manquait, c'est que l'ecart SE DISE. Il se lit ici, a
//  cote, par la meme lecture des quantites, et rien ne l'imprime sur le
//  formulaire : le document porte la commande, l'ecran porte l'ecart.
// ------------------------------------------------------------
/** La phrase que l'ecran met en tete de la liste des ecarts. */
export const UNTERSCHREITUNG_HINWEIS =
  "Bestätigte Menge unter der Bestellung — im Nachweis steht die bestellte Menge";

/**
 *  `mengeUnterschreitung(bestellt, gemeldet)` → `{ bestellt, gemeldet, fehlt }`
 *  ou `null`.
 *
 *  `null` quand il n'y a RIEN a dire : l'une des deux valeurs manque (un
 *  inconnu ne fabrique pas d'ecart), ou le confirme atteint ou depasse la
 *  commande (le depassement, lui, se nomme deja dans la remarque, « 8 x Sh2
 *  (6 bestellt, 2 zusätzlich) »). Un confirme a ZERO sous une commande de 4
 *  est un ecart de 4 : zero est une mesure, pas une absence.
 */
export function mengeUnterschreitung(bestellt, gemeldet) {
  const b = zahlVon(bestellt);
  const g = zahlVon(gemeldet);
  if (b == null || g == null || g >= b) return null;
  return { bestellt: b, gemeldet: g, fehlt: Math.round((b - g) * 1000) / 1000 };   // l-revue-c 11.11 : au millième, comme les quantités (N1/N2) — 5,625 − 5,5 = 0,125, pas 0,13
}

/**
 *  `unterschreitungenAmTag({ vorlage, material, tag, gemeldet })` →
 *  `[{ tag, artikel, kuerzel, feld, einheit, bestellt, gemeldet, fehlt }]`.
 *
 *  Chaque commande active ce jour-la (`materialStatusAmTag`), comparee a la
 *  quantite declaree de SON article. Un article qui se compte en metres (la
 *  FA) se compare deux fois, pieces et metres, chacun avec SA declaration —
 *  la meme lecture que `faMengen`, pour que l'ecart dise exactement ce que
 *  la case aurait dit. `feld` vaut `"menge"` ou `"meter"`.
 */
export function unterschreitungenAmTag({ material, tag, gemeldet } = {}) {
  // Le gabarit (`vorlage`) ne change ni la quantite ni l'ecart : il n'est pas
  // lu, meme si l'appelant le passe par symetrie avec `spaltenAmTag`.
  const t = tagVon(tag);
  const { mengen, meter } = gemeldetTabelle(gemeldet);
  const raus = [];
  for (const roh of liste(material)) {
    const z = bestellungLesen(roh);
    if (!z || !z.artikel) continue;
    if (!istAmTag(z, t)) continue;
    const art = artikelVon(z.artikel);
    const kuerzel = art ? art.kuerzel : (z.text || z.name || z.artikel);
    const gem = mengen.has(z.artikel) ? mengen.get(z.artikel) : null;
    const gemM = meter.has(z.artikel) ? meter.get(z.artikel) : null;
    const paare = [];
    if (art && art.meterFeld) {
      const inMetern = z.einheit === "m";
      paare.push(["menge", inMetern ? null : z.menge, gem, inMetern ? "" : (z.einheit || art.einheit || "")]);
      paare.push(["meter", z.meter != null ? z.meter : (inMetern ? z.menge : null), gemM, "m"]);
    } else {
      paare.push(["menge", z.menge, gem, z.einheit || (art ? art.einheit : "")]);
    }
    for (const [feld, b, g, einheit] of paare) {
      const u = mengeUnterschreitung(b, g);
      if (u) raus.push({ tag: t, artikel: z.artikel, kuerzel, feld, einheit: einheit || "", ...u });
    }
  }
  return raus;
}

// ------------------------------------------------------------
//  LA LECTURE DES QUANTITES DECLAREES PAR LA SAKRA.
// ------------------------------------------------------------
/** `[{ artikel, menge, meter }]` → deux tables par article. Une ligne sans
 *  quantite n'entre pas : elle ne remplacerait rien, et elle masquerait la
 *  commande. */
export function gemeldetTabelle(gemeldet) {
  const mengen = new Map();
  const meter = new Map();
  for (const roh of liste(gemeldet)) {
    const o = objekt(roh);
    if (!o) continue;
    const artikel = txt(o.artikel).toLowerCase();
    if (!artikel) continue;
    // DEFAUT S071-6 — `Map.set` ECRASE, IL N ADDITIONNE PAS. Deux lignes
    // declarees pour le MEME article — deux releves de la Sakra, un ajout
    // apres coup — ne gardaient que la DERNIERE : la quantite declaree
    // passait de 4 + 2 a 2, et la remarque du Nachweis sous-declarait au
    // donneur d ordre. Deux lignes du meme article sont deux quantites du
    // meme article : elles s additionnent, pour `menge` comme pour `meter`.
    const m = zahlVon(o.menge);
    if (m != null) mengen.set(artikel, Math.round(((mengen.get(artikel) || 0) + m) * 1000) / 1000);   // audit 11.11 (mod-lib N2) : au millième, la précision de `zahlSchreiben` — 1,1 + 2,2 = 3,3, pas 3,3000000000000003
    const mt = zahlVon(o.meter);
    if (mt != null) meter.set(artikel, Math.round(((meter.get(artikel) || 0) + mt) * 1000) / 1000);
  }
  return { mengen, meter };
}

// ------------------------------------------------------------
//  ⑥ UN POSTE DE LA REMARQUE.
// ------------------------------------------------------------
/**
 *  `postenText(bestellung, { gemeldet, gemeldetMeter, vorlage })` →
 *  « 2 x Sh2 » · « 350 m FA » (FWD/FSG) · « 1 x FA 350 m » (InfraGO) ·
 *  « 8 x Sh2 (6 bestellt, 2 zusätzlich) ».
 *
 *  L UNITE DECIDE DU SEPARATEUR : `m` et `h` s'ecrivent avec leur symbole
 *  (« 350 m FA », « 4 h MFW »), tout le reste avec le « x » du formulaire
 *  (« 2 x Sh2 »). C'est exactement ce que montrent les exemples des manuels.
 *
 *  LA FA A SA PROPRE ECRITURE, parce que les deux manuels ne l'ecrivent pas
 *  pareil et que ce n'est pas un detail de style : cote FWD les metres
 *  tiennent deja une colonne (Baustellenlänge) et la remarque les repete
 *  (« 350 m FA ») ; cote InfraGO il n'y a pas de colonne, et la remarque doit
 *  donc porter le NOMBRE de FA et les metres (« 1 x FA 350 m », clause 238 ⑤).
 *  Sans metres saisis, aucune des deux ecritures ne s'invente : le poste sort
 *  avec ce qui est connu, et `bemerkungBefund` le porte en `offen`.
 */
export function postenText(bestellung, { gemeldet = null, gemeldetMeter = null, vorlage = "" } = {}) {
  const z = bestellungLesen(bestellung);
  if (!z) return "";
  const art = artikelVon(z.artikel);
  const kuerzel = art ? art.kuerzel : (z.text || z.name || z.artikel);
  if (!kuerzel) return "";
  const v = vorlageVon(vorlage);
  const m = mengeAmTag(z.menge, gemeldet);

  if (art && art.meterFeld) {
    const { meter: mt, stueck: st } = faMengen(z, { gemeldet, gemeldetMeter });
    const meterText = mt ? `${zahlSchreiben(mt.menge)} m` : "";
    // FWD et FSG : les metres suffisent, la colonne Baustellenlänge les porte
    // deja — « 350 m FA ».
    if (spaltenGabarit(v) === VORLAGE.FWD) {
      const kern = meterText ? `${meterText} ${kuerzel}` : (st ? `${zahlSchreiben(st.menge)} x ${kuerzel}` : kuerzel);
      return mitZusatz(kern, mt && mt.zusatz ? mt : st);
    }
    // InfraGO : nombre ET metres, parce qu'aucune colonne ne les porte —
    // « 1 x FA 350 m ». Sans nombre saisi, les metres seuls s'ecrivent : un
    // « 1 x » ajoute serait une barriere que personne n'a commandee.
    const stueckText = st ? `${zahlSchreiben(st.menge)} x ${kuerzel}` : "";
    const kern = stueckText && meterText ? `${stueckText} ${meterText}`
      : stueckText || (meterText ? `${meterText} ${kuerzel}` : kuerzel);
    return mitZusatz(kern, st && st.zusatz ? st : mt);
  }

  if (!m) return kuerzel;
  const einheit = z.einheit || (art ? art.einheit : "");
  const zahl = zahlSchreiben(m.menge);
  const kern = (einheit === "m" || einheit === "h")
    ? `${zahl} ${einheit} ${kuerzel}`
    : `${zahl} x ${kuerzel}`;
  return mitZusatz(kern, m);
}

/** « 8 x Sh2 (6 bestellt, 2 zusätzlich) » — la difference se NOMME, elle ne se
 *  devine pas : le Nachweis est facture tel quel. */
function mitZusatz(kern, m) {
  if (!m || !m.zusatz) return kern;
  return `${kern} (${zahlSchreiben(m.bestellt)} bestellt, ${zahlSchreiben(m.zusatz)} zusätzlich)`;
}

// ------------------------------------------------------------
//  ③ ⑤ ⑦ LES COLONNES, REMPLIES POUR UN JOUR.
// ------------------------------------------------------------
/**
 *  `spaltenAmTag({ vorlage, material, tag, gemeldet })` →
 *  `{ spalten: [{ id, kopf, einheit, quelle, wert, artikel }], nurBemerkung: [...] }`.
 *
 *  `wert` vaut `null` quand la colonne reste vide — JAMAIS zero : une colonne
 *  vide et une colonne a zero ne disent pas la meme chose au donneur d'ordre.
 *
 *  `nurBemerkung` porte, avec son MOTIF nomme, tout ce qui ne tient pas dans
 *  une colonne :
 *   · `ohne_spalte` — le gabarit n'a pas de colonne pour cet article
 *     (« Allgemeine Regel für alle Nachweise ») ;
 *   · `spalte_belegt` — la colonne est deja prise par un autre article, donc
 *     la ligne deborde dans la remarque (clause 239). Les deux quantites ne
 *     s'additionnent PAS : ce sont deux articles, et un total invente serait
 *     facture ;
 *   · `unbekannter_artikel` — l'article n'est pas au catalogue ;
 *   · `ohne_menge` — l'article A une colonne dans ce gabarit, mais sa
 *     quantite est inconnue (defaut S071-7 : ce cas portait « ohne_spalte »,
 *     donc un motif qui accusait le formulaire au lieu de la quantite).
 */
export function spaltenAmTag({ vorlage, material, tag, gemeldet } = {}) {
  const v = vorlageVon(vorlage);
  const t = tagVon(tag);
  const spalten = spaltenFuer(v).map((s) => ({ ...s, wert: null, artikel: "" }));
  const nurBemerkung = [];
  const { mengen, meter } = gemeldetTabelle(gemeldet);

  for (const roh of liste(material)) {
    const z = bestellungLesen(roh);
    if (!z) continue;
    if (!istAmTag(z, t)) continue;
    const art = artikelVon(z.artikel);
    const gem = mengen.has(z.artikel) ? mengen.get(z.artikel) : null;
    const gemM = meter.has(z.artikel) ? meter.get(z.artikel) : null;
    const spalteId = art && v ? art.spalte[spaltenGabarit(v)] || null : null;
    const ziel = spalteId ? spalten.find((s) => s.id === spalteId) : null;
    // La colonne se remplit de `menge` ou de `meter`, selon ce que le
    // formulaire compte dans cette case (la Baustellenlänge compte des metres).
    const m = ziel && ziel.quelle === "meter"
      ? faMengen(z, { gemeldet: gem, gemeldetMeter: gemM }).meter
      : mengeAmTag(z.menge, gem);

    if (ziel && ziel.wert != null) {
      nurBemerkung.push({ artikel: z.artikel, grund: "spalte_belegt", spalte: ziel.id, text: postenText(z, { gemeldet: gem, gemeldetMeter: gemM, vorlage: v }) });
      continue;
    }
    if (ziel && m) {
      ziel.wert = m.menge;
      ziel.artikel = art.id;
      continue;
    }
    // DEFAUT S071-7 — UN MOTIF QUI SE TROMPE DE MANQUE. Un article qui a
    // BIEN une colonne dans ce gabarit mais dont la quantite est inconnue
    // tombait ici avec le motif « ohne_spalte » : l ecran annoncait que le
    // formulaire n a pas de case, alors que c est la quantite qui manque. Le
    // motif nomme ce qui manque VRAIMENT.
    nurBemerkung.push({
      artikel: z.artikel,
      grund: ziel ? "ohne_menge" : (art ? "ohne_spalte" : "unbekannter_artikel"),
      spalte: ziel ? ziel.id : null,
      text: postenText(z, { gemeldet: gem, gemeldetMeter: gemM, vorlage: v }),
    });
  }
  return { spalten, nurBemerkung };
}

// ------------------------------------------------------------
//  LA REMARQUE DE LA LIGNE DE LA SAKRA, POUR UN JOUR.
// ------------------------------------------------------------
/**
 *  `bemerkungBefund({ vorlage, material, tag, gemeldet, freitext })` →
 *  `{ text, posten, statusse, ausgelassen, offen }`.
 *
 *  `text` est la remarque telle qu'elle s'imprime :
 *  « 2 x Sh2, 350 m FA, 2 x EG, 1 x WGH, Vorhaltung » (FWD) ou
 *  « 2 x EG, 2 x Sh2, 1 x FA 350 m, Vorhaltung » (InfraGO).
 *
 *  L ORDRE EST CELUI DE LA COMMANDE, et c'est une decision qui se dit : les
 *  deux manuels montrent deux ordres DIFFERENTS pour le meme materiel, et
 *  aucun des deux ne suit l'ordre des colonnes de son propre formulaire. Faute
 *  d'une regle ecrite, la remarque garde l'ordre dans lequel la commande a ete
 *  saisie : c'est le seul ordre que quelqu'un a reellement voulu.
 *
 *  LE STATUT VIENT EN DERNIER (« dann der Status des Tages »), et le texte
 *  libre de la Sakra s'insere juste avant lui.
 *
 *  DEUX STATUTS LE MEME JOUR (01.10.2026, tranché par la fenêtre 1 sur les
 *  trois Vorlagen, clause 314). Les écrire à la suite (« …, Aufbau, Aufbau
 *  und Abbau ») ne disait plus lequel allait à quel matériel. Règle : un
 *  statut commun à tous s'écrit UNE fois, en fin ; des statuts qui diffèrent
 *  s'écrivent chacun JUSTE APRÈS la quantité de son matériel (« 1 x ATWS
 *  Aufbau, 4 x Warnweste Aufbau und Abbau »), sans statut global. Jamais deux
 *  statuts à la suite.
 *
 *  GSM-R EST ECARTE, NOMMEMENT (clause 238 ④). Et s'il est le SEUL materiel du
 *  jour, la remarque reste VIDE plutot que de porter un statut tout seul : le
 *  nombre de terminaux est dans sa colonne, et « Vorhaltung » sans rien devant
 *  se lirait comme une valeur dont on a perdu le sujet. `ausgelassen` le dit,
 *  pour que l'ecran puisse l'expliquer au lieu de laisser croire a un oubli.
 */
export function bemerkungBefund({ vorlage, material, tag, gemeldet, freitext } = {}) {
  const v = vorlageVon(vorlage);
  const t = tagVon(tag);
  const { mengen, meter } = gemeldetTabelle(gemeldet);
  const posten = [];
  const postenStatus = [];           // le statut de chaque poste, même rang
  const statusse = [];
  const ausgelassen = [];
  const offen = [];

  for (const roh of liste(material)) {
    const z = bestellungLesen(roh);
    if (!z) continue;
    // DEFAUTS S072-1 et S071-8 — LA REMARQUE ET LA COLONNE LISAIENT DEUX
    // REGLES DIFFERENTES. `istAmTag` tient le materiel pour PRESENT des qu un
    // statut est pose pour CE jour (`statusProTag[t]`), meme sans periode ni
    // mode : `spaltenAmTag` remplissait donc la colonne. Ici, les gardes
    // von/bis/modus passaient AVANT cette question, envoyaient la commande
    // dans `offen` et ne l ecrivaient JAMAIS dans la remarque. Le document
    // partait avec une colonne remplie et une remarque qui l ignorait, sur
    // le meme materiel. Un statut pose pour le jour repond donc d abord.
    const statusGesetzt = !!(z.statusProTag && z.statusProTag[t]);
    if (!statusGesetzt) {
      if (!z.von || !z.bis) {
        offen.push({ feld: "material.zeitraum", artikel: z.artikel, grund: "Für diese Bestellung fehlt der Zeitraum" });
        continue;
      }
      if (!z.modus) {
        offen.push({ feld: "material.modus", artikel: z.artikel, grund: "Für diese Bestellung fehlt die Art: Aufenthalt oder täglich" });
        continue;
      }
    }
    // Hors periode : ce materiel n'est PAS la ce jour-la, et il ne s'ecrit pas.
    if (!istAmTag(z, t)) continue;
    // Il est la. Son statut peut etre vide, par decision (`OHNE_STATUS`) : il
    // s'ecrit alors avec sa quantite, et sans statut.
    const st = materialStatusAmTag(z, t);
    const art = artikelVon(z.artikel);
    // Clause 238 ④ : la quantite du GSM-R ne quitte pas sa colonne, statut
    // compris. MAIS SEULEMENT LA OU IL A UNE COLONNE. Le gabarit FWD n'en a
    // pas : l'y taire ferait DISPARAITRE du document un materiel reellement
    // commande, ce qui est bien pire que de le repeter. La regle generale
    // reprend alors la main (« Jedes Material der Baustelle, für das die
    // Vorlage keine Spalte hat, wird in die Bemerkung geschrieben »).
    if (NUR_SPALTE.includes(z.artikel) && art && v && art.spalte[spaltenGabarit(v)]) {
      ausgelassen.push({ artikel: z.artikel, grund: "nur_spalte" });
      continue;
    }
    if (art && art.meterFeld
      && !faMengen(z, { gemeldetMeter: meter.has(z.artikel) ? meter.get(z.artikel) : null }).meter) {
      offen.push({ feld: "material.meter", artikel: z.artikel, grund: "Für die feste Absperrung fehlen die auf der Schicht erfassten Meter" });
    }
    const p = postenText(z, {
      gemeldet: mengen.has(z.artikel) ? mengen.get(z.artikel) : null,
      gemeldetMeter: meter.has(z.artikel) ? meter.get(z.artikel) : null,
      vorlage: v,
    });
    if (p) { posten.push(p); postenStatus.push(st || ""); }
    if (st && !statusse.includes(st)) statusse.push(st);
  }

  if (!posten.length) return { text: "", posten: [], statusse: [], ausgelassen, offen };
  const ft = txt(freitext);
  // DEFAUTS S072-2, S072-3 et S072-4 — UN STATUT ECRIT EN FIN SE LIT COMME
  // COMMUN A TOUS. `statusse` n enregistre que les statuts NON VIDES : un
  // « Aufbau » melange a des postes decides SANS statut (`OHNE_STATUS`)
  // donnait `statusse.length === 1`, et le mot s imprimait UNE fois a la fin
  // — « 1 x ATWS, 4 x Warnweste Aufbau » se lit comme si les deux etaient en
  // Aufbau, contre la regle « un statut commun a tous s ecrit une fois en
  // fin ». Il n est commun a tous que si TOUS les postes en portent un. Des
  // qu un poste n en a pas, chaque statut s ecrit juste apres SA quantite.
  const gemeinsam = statusse.length === 1 && postenStatus.every((x) => !!x);
  return {
    text: (gemeinsam
      ? [...posten, ...(ft ? [ft] : []), ...statusse]
      : [...posten.map((p, i) => (postenStatus[i] ? `${p} ${postenStatus[i]}` : p)), ...(ft ? [ft] : [])]).join(", "),
    posten, statusse, ausgelassen, offen,
  };
}

/** `bemerkungLnw(...)` — la remarque SEULE, telle qu'elle s'imprime. C'est la
 *  porte que le moteur des feuilles appelle ; l'ecran, lui, prend
 *  `bemerkungBefund` pour pouvoir expliquer ce qui manque. */
export function bemerkungLnw(arg) {
  return bemerkungBefund(arg).text;
}

// ------------------------------------------------------------
//  LA PAUSE DU NACHWEIS — ET NON CELLE DE LA PAIE.
// ------------------------------------------------------------
/**
 *  `pauseMinuten(von, bis)` → `30` | `60` | `null`.
 *
 *  Les manuels : « Arbeitszeit bis 10 Std.: 30 Min. · Arbeitszeit über 10
 *  Std.: 60 Min. » CE N EST PAS LA PAUSENREGEL DE LA PAIE, et c'est pour cela
 *  qu'elle est ecrite ici et pas empruntee a `lib/lohn.js` : le Nachweis est un
 *  document remis au donneur d'ordre, la paie est un calcul interne, et les
 *  deux peuvent differer sans qu'aucun des deux ait tort.
 *
 *  Une fin AVANT le debut est une nuit (22:00 → 06:30, 21:00 → 09:45), et elle
 *  se compte comme telle : c'est le cas courant du metier, pas une exception.
 *  Rend `null` quand la duree est inconnue — une pause supposee serait une
 *  heure de travail supposee.
 */
export function pauseMinuten(von, bis) {
  const lire = (s) => {
    const m = /^(\d{1,2}):(\d{2})$/.exec(txt(s));
    if (!m) return null;
    const h = Number(m[1]), mi = Number(m[2]);
    return ((h >= 0 && h <= 23 && mi >= 0 && mi <= 59) || (h === 24 && mi === 0 && lohnSchalterAn(LNW_BIS_2400))) ? h * 60 + mi : null; /* audit-1111 L03 (clé lohn:lnw_bis_2400, AUS) : « 24:00 » = 1440, comme la paie (lohn.js echteUhrzeit) */
  };
  const a = lire(von), b = lire(bis);
  if (a == null || b == null) return null;
  let dauer = b - a;
  // DEFAUTS S071-1 et S071-2 — UNE FIN IDENTIQUE AU DEBUT N EST PAS UNE
  // GARDE DE VINGT-QUATRE HEURES. `dauer <= 0` ajoutait un jour entier :
  // « 07:00-07:00 », la faute de frappe courante, se lisait comme 24 h et
  // rendait 60 minutes de pause. L en-tete de cette fonction promet `null`
  // pour une duree inconnue, et c est ce que vaut une duree nulle : une
  // pause supposee serait une heure de travail supposee. Le franchissement
  // de minuit (fin STRICTEMENT avant le debut) reste traite comme avant —
  // c est le cas courant du metier. Meme regle que `netMinutes` (lohn.js).
  if (dauer === 0) return null;
  if (dauer < 0) dauer += 24 * 60;
  return dauer > 10 * 60 ? 60 : 30;
}
