// ============================================================
//  F1 · UPDATE 12 — UNE SEULE SOURCE DE STOCK ET DE MOUVEMENT.
//  30.09.2026 · concept de professionnalisation, Wortlaut 219.
//
//  LE CONCEPT, MOT POUR MOT. « Material répond de quoi cette Schicht a-t-elle
//  besoin ; Material-QR répond qu'est-il arrivé à cet article. Une seule
//  source de stock et de mouvement (le plan devient une demande). États
//  planifié, réservé, sorti, arrivé, utilisé, retourné, perdu séparés, jamais
//  sorti = utilisé ; type de mouvement `verbrauch` avec quantité, unité,
//  acteur, heure, source, preuve et Schicht. Les IST des checklists et les
//  remarques des LN lisent uniquement le fait confirmé ; sans consommation
//  confirmée, inconnu / à confirmer. Les répétitions du classeur sur sept
//  jours ne valent pas sept sorties. »
//
//  CE FICHIER EST PUR. Aucun magasin, aucun React, aucune horloge implicite :
//  chaque fonction reçoit ce qu'elle lit. La porte (`repository.js`,
//  `verbrauchBuchen` / `verbrauchZuruecknehmen`) l'appelle ; l'écran
//  « Material-Lage mit Verbrauch » l'appelle ; la Checkliste et le
//  Leistungsnachweis l'appellent. Une seule règle, quatre lecteurs.
//
//  POURQUOI SEPT ÉTATS QUAND `bestandslage.js` EN PORTE NEUF. Ce ne sont pas
//  les mêmes questions. Les neuf de `bestandslage.js` (§6.3 du concept
//  d'optimisation) lisent LE STOCK : ce qui est libre, lié, dehors, perdu.
//  Les sept d'ici lisent LA VIE D'UNE POSITION sur une Schicht : ce qui a été
//  demandé, promis, sorti, reçu, consommé, rendu, perdu. `ZUSTAND_AUS_LAGE`
//  dit la correspondance, dans ce sens-là seulement — et `geplant` n'y figure
//  pas, parce qu'il ne vient JAMAIS d'un mouvement : il vient du plan.
//  Aucun des neuf n'est retiré, aucun lecteur existant ne change.
//
//  CE QUE CE FICHIER N'INVENTE PAS. Une consommation non enregistrée reste
//  `null` — jamais `0`, jamais « tout est parti ». Une unité contredite reste
//  `null` avec son motif. Un mode de commande absent n'est pas deviné : il
//  retombe sur la règle du concept (une répétition n'est pas une sortie),
//  et la règle retenue est NOMMÉE dans le résultat.
// ============================================================
import { clean } from "../../lib/format.js"; import { einheitFamilie, stueckGanzFehlerEinheit } from "./materialName.js";
import { istAtws, boxenZahl } from "../../lib/atws.js";
// BUGS-947 · S168-6 et S168-7 — l'autorite des JOURS DE BERLIN du depot
// (`berlinTag`, etalon n°252). `lib/format.js`, deja importe ci-dessus, lit
// `lib/dates.js` : cette ligne n'ajoute aucune arete au graphe des modules,
// donc aucune boucle ESM (la note en tete du fichier tient toujours).
import { berlinTag } from "../../lib/dates.js";
// 01.10.2026 · décision 38 — la règle du Verbrauch par article (fichier pur).
import { verbrauchsartRegel } from "./verbrauchsart.js";

// `lib/format.js` et `lib/atws.js` n'importent rien du module Material : ce
// fichier peut donc être lu par `lib/checkliste.js` et par le moteur du
// Leistungsnachweis sans fabriquer de boucle ESM (la boucle rendrait le
// catalogue `undefined` à l'évaluation — un silence, pas une erreur ;
// `lib/atws.js` porte déjà la leçon en tête).

const txt = (v) => clean(v);
const norm = (v) => txt(v).toLowerCase();
const R3 = (x) => Math.round(x * 1000) / 1000;

/** BUGS-947 · S169-3 et S174-1 — LE POINT DES MILLIERS N'EST PAS UNE VIRGULE
 *  DECIMALE.
 *
 *  `replace(",", ".")` ne remplacait que la PREMIERE virgule et gardait tous
 *  les points. Un clavier allemand ecrit « 1.000 » pour mille et « 1.234,5 »
 *  pour mille deux cent trente-quatre et demi : le premier rendait 1, le
 *  second NaN — donc `null`, donc « rien de saisi » pour une quantite qui
 *  avait bel et bien ete saisie.
 *
 *  La regle est STRICTE, pour ne pas voler sa decimale a « 2.5 » : le point
 *  ne tombe que devant un groupe de TROIS chiffres qui n'est pas suivi d'un
 *  quatrieme — la seule forme qu'un separateur de milliers prenne. « 2.5 »,
 *  « 14.50 » et « 1.2500 » gardent donc exactement leur ancienne lecture.
 *  Le meme juge vit dans `logic.js#mengeZahl`, qui lit des quantites LIBRES
 *  (« 2 Rollen ») : deux formes d'entree, une seule regle de lecture. */
const DE_TAUSENDERPUNKT = /(\d)\.(?=\d{3}(?!\d))/g;
export function deZahlText(v) {
  return String(v).trim().replace(DE_TAUSENDERPUNKT, "$1").replace(/,/g, ".");
}

/** Un nombre de quantité, ou `null`. La virgule décimale de la maison est
 *  acceptée. `null` n'est pas `0` : « rien de saisi » et « zéro » sont deux
 *  faits différents, et les confondre est le défaut n°450. */
export function mengeZahl(v) {
  if (v == null || v === "") return null;
  const n = Number(deZahlText(v));
  return Number.isFinite(n) ? R3(n) : null;
}

// ------------------------------------------------------------
//  ① LES SEPT ÉTATS, SÉPARÉS — ET SURTOUT `ausgegeben` ≠ `benutzt`.
// ------------------------------------------------------------
/** Les sept états d'une position sur une Schicht, dans l'ordre de la vie de
 *  l'objet. C'est l'ordre du concept : planifié, réservé, sorti, arrivé,
 *  utilisé, retourné, perdu. */
export const ZUSTAND = Object.freeze({
  GEPLANT: "geplant", RESERVIERT: "reserviert", AUSGEGEBEN: "ausgegeben",
  ANGEKOMMEN: "angekommen", BENUTZT: "benutzt", ZURUECK: "zurueck",
  VERLOREN: "verloren",
});
export const ZUSTAENDE = Object.freeze([
  ZUSTAND.GEPLANT, ZUSTAND.RESERVIERT, ZUSTAND.AUSGEGEBEN, ZUSTAND.ANGEKOMMEN,
  ZUSTAND.BENUTZT, ZUSTAND.ZURUECK, ZUSTAND.VERLOREN,
]);

/** Le mot allemand de chaque état — la langue de base. L'écran le passe par
 *  `tt()` ; ce fichier reste pur et ne tire pas `i18n.js`. */
export const ZUSTAND_WORT = Object.freeze({
  geplant: "Geplant", reserviert: "Reserviert", ausgegeben: "Ausgegeben",
  angekommen: "Angekommen", benutzt: "Benutzt", zurueck: "Zurückgegeben",
  verloren: "Verloren",
});

/**
 *  LA CORRESPONDANCE AVEC LES NEUF DE `bestandslage.js`, DANS UN SEUL SENS.
 *
 *  `verfuegbar` n'a PAS d'équivalent : il décrit le stock du Lager, pas une
 *  position promise à une Schicht. Il rend `null`, et `null` se lit « cette
 *  lecture-là ne dit rien de cette Schicht » — pas « planifié ».
 *
 *  `unterwegs` devient `ausgegeben` et NON `angekommen` : c'est exactement la
 *  faute que l'update 12 interdit (« ne jamais considérer sorti = utilisé »,
 *  et son frère « sorti = arrivé »). La marchandise a quitté le Lager ; que
 *  quelqu'un l'ait reçue est un AUTRE fait, qui a son propre mouvement.
 */
export const ZUSTAND_AUS_LAGE = Object.freeze({
  verfuegbar: null,
  reserviert: ZUSTAND.RESERVIERT,
  vorbereitet: ZUSTAND.RESERVIERT,
  unterwegs: ZUSTAND.AUSGEGEBEN,
  geliefert: ZUSTAND.ANGEKOMMEN,
  benutzt: ZUSTAND.BENUTZT,
  zurueck: ZUSTAND.ZURUECK,
  defekt: ZUSTAND.VERLOREN,
  verloren: ZUSTAND.VERLOREN,
});

/** L'état des sept qui correspond à une lecture de stock des neuf — ou `null`
 *  quand la lecture ne parle pas d'une position (`verfuegbar`, mot inconnu).
 *  Un mot inconnu ne devient pas `geplant` par défaut : il rend `null`. */
export function zustandAusLage(lage) {
  const l = norm(lage);
  return Object.prototype.hasOwnProperty.call(ZUSTAND_AUS_LAGE, l)
    ? ZUSTAND_AUS_LAGE[l] : null;
}

// ------------------------------------------------------------
//  ② LES TYPES DE MOUVEMENT — ET `verbrauch`, QUI MANQUAIT.
// ------------------------------------------------------------
/**
 *  Les six types. `ausgabe`, `rueckgabe`, `verlust`, `schaden` et `transfer`
 *  existent déjà dans la maison (`material/logic.js`) ; `ankunft` et
 *  `verbrauch` sont ceux que l'update 12 réclame.
 *
 *  `verbrauch` EST LE FAIT QUE PERSONNE N'ÉCRIVAIT. Sans lui, l'application
 *  ne pouvait dire d'une pièce sortie que « elle est dehors » — et les IST des
 *  checklists n'avaient rien à lire. C'est pour cela qu'ils étaient vides.
 */
export const TYP = Object.freeze({
  AUSGABE: "ausgabe", ANKUNFT: "ankunft", VERBRAUCH: "verbrauch",
  RUECKGABE: "rueckgabe", VERLUST: "verlust", TRANSFER: "transfer",
});
export const TYPEN = Object.freeze([TYP.AUSGABE, TYP.ANKUNFT, TYP.VERBRAUCH,
  TYP.RUECKGABE, TYP.VERLUST, TYP.TRANSFER]);

/** Les mots bruts de la maison, rangés sous les six. `schaden` et `verlust`
 *  sont deux constats distincts du module Material et se lisent tous deux
 *  « perdu pour la Schicht » — ce que l'état `verloren` dit déjà. */
const TYP_AUS_ROH = new Map(Object.entries({
  ausgabe: TYP.AUSGABE, ankunft: TYP.ANKUNFT, annahme: TYP.ANKUNFT,
  verbrauch: TYP.VERBRAUCH, verbraucht: TYP.VERBRAUCH, benutzt: TYP.VERBRAUCH,
  rueckgabe: TYP.RUECKGABE, "rückgabe": TYP.RUECKGABE,
  verlust: TYP.VERLUST, schaden: TYP.VERLUST, transfer: TYP.TRANSFER,
}));

/** L'état que produit un mouvement — la seule table qui fasse la loi.
 *  `ausgabe` ne produit PAS `benutzt` : c'est l'interdiction du concept,
 *  écrite ici une fois pour toutes. */
export const ZUSTAND_AUS_TYP = Object.freeze({
  [TYP.AUSGABE]: ZUSTAND.AUSGEGEBEN,
  [TYP.ANKUNFT]: ZUSTAND.ANGEKOMMEN,
  [TYP.VERBRAUCH]: ZUSTAND.BENUTZT,
  [TYP.RUECKGABE]: ZUSTAND.ZURUECK,
  [TYP.VERLUST]: ZUSTAND.VERLOREN,
  [TYP.TRANSFER]: ZUSTAND.AUSGEGEBEN,
});

/** Les sources possibles d'un mouvement. Une source absente reste `null` —
 *  « unbekannt » —, jamais « hand » par défaut : qui a saisi, et par quel
 *  canal, est précisément ce que la preuve doit dire. */
export const QUELLEN = Object.freeze(["scan", "hand", "import", "plan"]);
export const quelleVon = (v) => (QUELLEN.includes(norm(v)) ? norm(v) : null);
/** Le mot allemand de chaque source. Un CODE ne s'affiche pas : « scan » en
 *  minuscules au milieu d'une phrase allemande n'est ni de l'allemand ni du
 *  français, et `tt()` n'a rien à en faire. L'écran lit cette table. */
export const QUELLE_WORT = Object.freeze({
  scan: "Scan", hand: "Von Hand", import: "Import", plan: "Aus dem Plan",
});

// ------------------------------------------------------------
//  ③ LA SCHICHT D'UN MOUVEMENT — SA CLÉ, ET RIEN DE PLUS.
// ------------------------------------------------------------
/**
 *  La clé d'une Schicht. `sid` d'abord (c'est l'identité que porte le
 *  Schicht-Detail) ; sinon la Baustelle et le jour, qui suffisent à ranger un
 *  scan venu du terrain. Sans l'un ni l'autre : `null` — un mouvement sans
 *  Schicht existe (une sortie de Lager le samedi), il n'entre simplement dans
 *  aucun bilan de Schicht, et le dire est plus juste que de le ranger au
 *  hasard.
 */
export function schichtSchluessel(s) {
  const o = (s && typeof s === "object") ? s : {};
  const sid = txt(o.sid);
  if (sid) return "s:" + sid;
  const b = norm(o.baustelle);
  const t = txt(o.tag).slice(0, 10);
  if (b && t) return "b:" + b + "|" + t;
  return null;
}

/** La Schicht d'une ligne de mouvement, quelle que soit la façon dont
 *  l'appelant l'a rangée : objet `schicht`, ou champs à plat.
 *
 *  LE JOUR PEUT VENIR DE L'HEURE, ET ALORS ON LE DIT. Les mouvements déjà
 *  en base (`ausgabe`, `rueckgabe`, `transfer`) ne portent PAS de jour : ils
 *  portent une Baustelle et un `ts`. Sans cette lecture, aucun d'eux
 *  n'entrerait dans un bilan de Schicht, et l'écran montrerait un plan sans
 *  geste — un faux vert de plus. Le jour lu de l'heure est marqué
 *  `tagAusZeit`, pour que le rapprochement reste vérifiable et qu'une Schicht
 *  de nuit ne se range pas en silence du mauvais côté de minuit. */
/** Le jour de Berlin d'un horodatage. Un jour nu reste tel quel ; un instant
 *  illisible ne devient PAS un jour inventé — il rend la chaine vide, et
 *  l'appelant lit « pas de jour ». */
function berlinTagVon(v) {
  const t = String(v || "").trim();
  if (!t) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(t)) return t;
  return berlinTag(t) || t.slice(0, 10);
}

function schichtVon(roh) {
  const o = (roh && typeof roh === "object") ? roh : {};
  const s = (o.schicht && typeof o.schicht === "object") ? o.schicht : o;
  const gesetzt = txt(s.tag || s.datum).slice(0, 10);
  // BUGS-947 · S168-6 et S168-7 — LE JOUR LU DE L'HEURE EST UN JOUR DE BERLIN.
  //
  // `slice(0, 10)` sur un horodatage ISO rend le jour UTC. Un `ts` de
  // 2026-07-14T22:30Z EST le 15.07 a 00:30 a Berlin : la ligne se rangeait
  // sous le 14, donc sous la MAUVAISE Schicht, et la consommation de la nuit
  // comptait du mauvais cote de minuit. Mesure du rapport : 2026-10-01T22:30Z
  // recevait le tag 2026-10-01 au lieu de 2026-10-02.
  //
  // Un jour NU (« 2026-07-15 ») est deja un jour de Berlin : il garde sa
  // valeur. Un instant est converti, par la seule autorite du depot.
  const ausZeit = berlinTagVon(txt(o.zeit || o.ts));
  return {
    sid: txt(s.sid) || null,
    baustelle: txt(s.baustelle) || null,
    tag: gesetzt || ausZeit || null,
    tagAusZeit: !gesetzt && !!ausZeit,
  };
}

/**
 *  `gehoertZu(bewegung, schicht)` — ce mouvement appartient-il à cette
 *  Schicht ?
 *
 *  DEUX VOIES, DANS L'ORDRE DE LA CERTITUDE.
 *   ① L'IDENTITÉ. Quand les deux portent un `sid`, c'est lui qui tranche, et
 *      lui seul : deux Schichten du même jour sur la même Baustelle existent
 *      (une équipe de jour, une de nuit), et les confondre mélangerait leurs
 *      consommations.
 *   ② LA BAUSTELLE ET LE JOUR. C'est le seul rapprochement possible pour les
 *      mouvements déjà en base, qui n'ont jamais porté de `sid`.
 *
 *  LA NUIT NE SE DEVINE PAS. Une Schicht 22:00 → 06:30 touche deux jours du
 *  calendrier, et l'application ne peut pas l'inventer. L'appelant le DIT, en
 *  passant `tage: ["…", "…"]` sur la Schicht ; sans cela, seul `tag` compte.
 *  Une fenêtre élargie d'office rangerait le matériel du lendemain dans la
 *  nuit d'avant, sur toutes les Schichten de la maison.
 */
export function gehoertZu(bewegung, schicht) {
  const sk = schichtSchluessel(schicht);
  if (!sk) return true;               // aucun filtre de Schicht demandé
  const b = (bewegung && bewegung.schicht) ? bewegung.schicht : {};
  const s = (schicht && typeof schicht === "object") ? schicht : {};
  const bSid = txt(b.sid), sSid = txt(s.sid);
  if (bSid && sSid) return bSid === sSid;
  const bOrt = norm(b.baustelle), sOrt = norm(s.baustelle);
  if (!bOrt || !sOrt || bOrt !== sOrt) return false;
  const bTag = txt(b.tag).slice(0, 10);
  if (!bTag) return false;
  const tage = Array.isArray(s.tage) && s.tage.length
    ? s.tage.map((t) => txt(t).slice(0, 10))
    : [txt(s.tag).slice(0, 10)];
  return tage.includes(bTag);
}

// ------------------------------------------------------------
//  ④ LIRE UN MOUVEMENT — UNE FORME, SIX TYPES, AUCUNE INVENTION.
// ------------------------------------------------------------
/**
 *  `bewegungLesen(roh)` → la forme canonique, ou `null`.
 *
 *  Elle accepte les lignes du magasin d'aujourd'hui (`{ id, artikelId, typ,
 *  menge, baustelle, wer, einheitNr, fotoId, ts, storniert }`) ET les
 *  `verbrauch` du jour, qui portent en plus `einheit`, `quelle`, `beleg`,
 *  `schicht` et `ereignisId`.
 *
 *  Une ligne STORNIERTE reste lue et rendue, avec `storniert: true` : le bilan
 *  l'écarte de ses totaux, mais elle ne DISPARAÎT pas — « annulation … sans
 *  effacer un mouvement constaté ». Un mouvement effacé serait un trou dans la
 *  preuve, pas une correction.
 *
 *  `menge` reste `null` quand rien n'est saisi. Un mouvement sans quantité est
 *  un mouvement quand même (le scan d'une unité QR unique), et sa quantité
 *  vaut alors 1 seulement si `einheitNr` le dit — jamais par défaut.
 */
export function bewegungLesen(roh) {
  if (!roh || typeof roh !== "object") return null;
  const typ = TYP_AUS_ROH.get(norm(roh.typ)) || null;
  if (!typ) return null;
  const artikelId = txt(roh.artikelId) || null;
  const name = txt(roh.name || roh.artikel);
  if (!artikelId && !name) return null;   // sans article, ce n'est rien
  const einheitNr = Number.isFinite(+roh.einheitNr) && +roh.einheitNr > 0
    ? Math.trunc(+roh.einheitNr) : null;
  let menge = mengeZahl(roh.menge);
  // Une unité QR unique EST une pièce : son scan vaut 1, et c'est un fait
  // porté par le numéro d'unité, pas une valeur par défaut posée sur du vide.
  if (menge == null && einheitNr != null) menge = 1;
  const beleg = belegVon(roh);
  return {
    id: txt(roh.id) || null,
    typ,
    zustand: ZUSTAND_AUS_TYP[typ],
    artikelId, name,
    schluessel: artikelId ? "a:" + norm(artikelId) : "n:" + norm(name),
    menge,
    einheit: txt(roh.einheit) || null,
    einheitNr,
    boxen: boxenZahl(roh.boxen),
    akteur: txt(roh.akteur || roh.wer) || null,
    empfaenger: txt(roh.empfaenger) || null,
    zeit: txt(roh.zeit || roh.ts) || null,
    quelle: quelleVon(roh.quelle),
    beleg,
    schicht: schichtVon(roh),
    ereignisId: txt(roh.ereignisId) || null,
    storniert: roh.storniert === true, stornoVon: txt(roh.stornoVon) || null, vorgang: txt(roh.transferId) ? "transfer:" + txt(roh.transferId) : (txt(roh.stornoVon) ? "storno:" + txt(roh.stornoVon) : null),   // P024-06/07 : la jambe d'un transfert et le retour d'un storno se nomment
    notiz: txt(roh.notiz) || null,
  };
}

/** La preuve d'un mouvement — une photo, un document, une signature. `null`
 *  quand il n'y en a pas : une preuve absente n'est pas une preuve vide. */
function belegVon(roh) {
  const id = txt(roh.belegId || roh.fotoId);
  const name = txt(roh.belegName || roh.fotoName);
  const art = txt(roh.belegArt);
  if (!id && !name) return null;
  return { id: id || null, name: name || null, art: art || null };
}

/** Une liste de mouvements, lus et triés par l'heure. Les lignes illisibles
 *  sont écartées — et leur nombre est rendu, pour que l'écran puisse le dire
 *  au lieu de laisser croire à un magasin complet. */
export function bewegungenLesen(liste) {
  const gut = [], verworfen = [];
  for (const roh of Array.isArray(liste) ? liste : []) {
    const b = bewegungLesen(roh);
    if (b) gut.push(b); else verworfen.push(roh);
  }
  gut.sort((a, b) => String(a.zeit || "").localeCompare(String(b.zeit || "")));
  return { bewegungen: gut, verworfen: verworfen.length };
}

// ------------------------------------------------------------
//  ⑤ DEUX SCANS DU MÊME ÉVÉNEMENT NE FONT PAS DEUX MOUVEMENTS.
// ------------------------------------------------------------
/**
 *  L'EMPREINTE D'UN ÉVÉNEMENT — et pourquoi elle ne contient pas l'heure.
 *
 *  La maison avait déjà une garde : le repository refuse une écriture
 *  identique à la précédente dans les dix secondes (« Doppelter Scan
 *  erkannt »). Elle protège le double appui ; elle ne protège pas les deux
 *  téléphones qui scannent le même carton à trois minutes d'écart, ni le
 *  renvoi d'une file hors ligne le lendemain (doctrine B : la file réessaie).
 *  Une fenêtre de temps plus large ne serait qu'un nombre inventé de plus.
 *
 *  LA RÈGLE RETENUE, ET ELLE EST DITE À L'ÉCRAN. Deux enregistrements sont LE
 *  MÊME ÉVÉNEMENT quand ils portent le même `ereignisId` — celui que le
 *  lecteur QR produit —, ou, à défaut, la même empreinte : type, article,
 *  numéro d'unité, Schicht, quantité, unité et acteur. Un second geste
 *  RÉELLEMENT distinct se nomme : l'appelant pose un `ereignisId` propre.
 *
 *  ET SURTOUT : LA FUSION SE VOIT. `bewegungenEntdoppeln` rend les doublons
 *  sous `zusammengefasst`, avec les identifiants fusionnés. L'écran écrit
 *  « 2 Scans · 1 Ereignis » ; rien ne disparaît en silence, ce qui serait la
 *  version matérielle du n°450.
 */
export function ereignisSchluessel(b) {
  if (!b) return null;
  if (b.ereignisId) return "e:" + norm(b.ereignisId);
  // BUGS-947 · S169-1 — LE STORNO FAIT PARTIE DE L'EMPREINTE.
  // Mesure : une Ausgabe stornierte puis RESAISIE a l'identique (meme article,
  // meme Schicht, meme quantite, meme acteur) portait la MEME empreinte que la
  // ligne annulee. L'entdoublement gardait la PREMIERE — la stornierte —, et
  // `schichtBilanz` passe les lignes `storniert` : la saisie valide
  // disparaissait du bilan sans un mot, la forme materielle du n°450. Deux
  // faits opposes ne sont pas le meme evenement : le drapeau les separe.
  return ["f", b.typ, b.schluessel, b.einheitNr == null ? "" : b.einheitNr,
    schichtSchluessel(b.schicht) || "", b.menge == null ? "" : b.menge,
    norm(b.einheit), norm(b.akteur), b.storniert ? "s" : "", b.vorgang || ""].join("|");   // P024-06 : un retour et la jambe d'un transfert ne sont pas deux scans du même geste
}

/**
 *  `bewegungenEntdoppeln(bewegungen)` → `{ bewegungen, zusammengefasst }`.
 *
 *  Le PREMIER enregistrement est conservé (c'est lui qui porte l'heure du
 *  geste) ; les suivants entrent dans sa liste `scans`. Une ligne dont
 *  l'empreinte n'est pas calculable (pas de Schicht, pas d'acteur) n'est
 *  jamais fusionnée : dans le doute, on garde les deux et on ne perd rien.
 */
export function bewegungenEntdoppeln(bewegungen) {
  const gesehen = new Map();
  const out = [];
  const zusammengefasst = [];
  for (const b of Array.isArray(bewegungen) ? bewegungen : []) {
    if (!b) continue;
    const k = ereignisSchluessel(b);
    // Sans Schicht ET sans identifiant d'événement, l'empreinte ne distingue
    // plus rien d'utile : on ne fusionne pas.
    const fusionierbar = !!b.ereignisId || !!schichtSchluessel(b.schicht);
    if (!k || !fusionierbar) { out.push({ ...b, scans: 1, scanIds: b.id ? [b.id] : [] }); continue; }
    const alt = gesehen.get(k);
    if (!alt) {
      const kopie = { ...b, scans: 1, scanIds: b.id ? [b.id] : [] };
      gesehen.set(k, kopie);
      out.push(kopie);
      continue;
    }
    alt.scans += 1;
    if (b.id) alt.scanIds.push(b.id);
    // La preuve du second scan complète le premier quand le premier n'en avait
    // pas : deux photos du même événement valent mieux qu'aucune.
    if (!alt.beleg && b.beleg) alt.beleg = b.beleg;
    zusammengefasst.push({ schluessel: k, behalten: alt.id, verschmolzen: b.id, zeit: b.zeit });
  }
  return { bewegungen: out, zusammengefasst };
}

// ------------------------------------------------------------
//  ⑥ LE PLAN DEVIENT UNE DEMANDE — ET SEPT LIGNES NE FONT PAS SEPT SORTIES.
// ------------------------------------------------------------
/**
 *  LES DEUX RÈGLES D'UNE LIGNE RÉPÉTÉE, ET LEUR NOM.
 *
 *  Le classeur de la Dispo écrit la même position sur chaque jour du Kasten :
 *  « 130m ATWS » lundi, mardi, mercredi. Ce sont TROIS LIGNES DE PLAN et UN
 *  SEUL besoin — le matériel reste sur place. Les additionner donnerait 390 m
 *  que personne n'a jamais demandés.
 *
 *  Les deux régimes portent le nom que les manuels emploient déjà
 *  (`lib/lnwMaterial.js#MATERIAL_MODUS`) :
 *   · `vorhaltung` (mode « aufenthalt ») — le matériel est mis à disposition
 *     pour la durée : la demande est le MAXIMUM des jours, jamais la somme ;
 *   · `taeglich` — il est fourni et repris chaque jour : la demande est la
 *     somme.
 *
 *  QUAND LE MODE N'EST PAS DIT, la règle du concept tranche : « les
 *  répétitions … ne valent pas sept sorties ». On retient donc `vorhaltung`,
 *  et le résultat le DIT (`regelQuelle: "konzept"`), pour que l'écran écrive
 *  « angenommen: Vorhaltung » au lieu de laisser croire à une saisie.
 *  Ce n'est pas une valeur inventée : c'est une règle nommée, avec sa source.
 */
export const REGEL = Object.freeze({ VORHALTUNG: "vorhaltung", TAEGLICH: "taeglich" });
export const REGEL_QUELLE = Object.freeze({ GESETZT: "gesetzt", KONZEPT: "konzept" });
/** Le mot allemand des deux régimes, pour l'écran. Même raison que
 *  `QUELLE_WORT` : un code n'est pas une langue. */
export const REGEL_WORT = Object.freeze({ vorhaltung: "Vorhaltung", taeglich: "Täglich" });

/** Le mode d'une ligne de plan, rangé sous les deux régimes. Les mots des
 *  manuels (`aufenthalt`, `taeglich`) sont acceptés tels quels. */
function regelVon(v) {
  const m = norm(v);
  if (m === "taeglich" || m === REGEL.TAEGLICH) return REGEL.TAEGLICH;
  if (m === "aufenthalt" || m === REGEL.VORHALTUNG) return REGEL.VORHALTUNG;
  return null;
}

/**
 *  `planBedarf(positionen, { regelJeArtikel })` → une demande par article.
 *
 *  `positionen` sont les lignes de plan d'une Schicht ou d'un Kasten, telles
 *  que `postfachMaterial` les rend : `{ name, artikelId, menge, einheit,
 *  boxen, d, dd, ohneAusgang, status }`.
 *
 *  UNE LIGNE ANNULÉE NE DEMANDE RIEN. `ohneAusgang` est la règle de la maison
 *  (`keinMaterialAusgang`, Wortlaut 116) : un jour storniert ne sort pas de
 *  matériel. La ligne n'est pas cachée — elle entre dans `widerrufen`, avec
 *  son jour — mais elle ne compte pas dans la demande.
 *
 *  LES UNITÉS NE SE MÉLANGENT PAS. Des mètres et des pièces ne s'additionnent
 *  jamais (`sollText` de la Checkliste tient déjà cette règle) : quand un
 *  article porte deux unités, `menge` reste `null`, `einheitKonflikt` vaut
 *  vrai, et `proEinheit` porte le détail. Un nombre unique serait faux.
 *
 *  LES BOX SUIVENT LEUR QUANTITÉ, JAMAIS LEUR PROPRE ADDITION. « 4 Box » sur
 *  trois jours de Vorhaltung font 4 Box (clause 220 : les Box sont une valeur
 *  à côté de la quantité, pas une conversion).
 */
export function planBedarf(positionen, { regelJeArtikel = null } = {}) {
  const gruppen = new Map();
  for (const p of Array.isArray(positionen) ? positionen : []) {
    if (!p || typeof p !== "object") continue;
    const artikelId = txt(p.artikelId) || null;
    const name = txt(p.name);
    if (!artikelId && !name) continue;
    const k = artikelId ? "a:" + norm(artikelId) : "n:" + norm(name);
    if (!gruppen.has(k)) {
      gruppen.set(k, {
        schluessel: k, artikelId, name,
        proEinheit: new Map(), tage: [], widerrufen: [],
        boxenJeTag: [], zeilen: 0, atws: istAtws(p), zeilenRegel: null,
      });
    }
    const g = gruppen.get(k);
    g.zeilen += 1;
    //  16.10.2026, ordre de le propriétaire — « le einsatzleiter doit pouvoir dire que
    //  c'est le meme materiel qui laufen sur le reste du chantier ou pas » :
    //  la ligne du Kasten porte sa regle. « taeglich » domine : il suffit
    //  qu'une ligne du groupe le dise pour que la semaine se COMPTE par jour.
    {const rz = regelVon(p.regel);
      if (rz === REGEL.TAEGLICH) g.zeilenRegel = REGEL.TAEGLICH;
      else if (rz && g.zeilenRegel == null) g.zeilenRegel = rz;}
    if (!g.name && name) g.name = name;
    if (!g.atws && istAtws(p)) g.atws = true;
    const tag = p.d == null ? (txt(p.tag) || null) : p.d;
    if (p.ohneAusgang === true) {
      g.widerrufen.push({ tag, grund: txt(p.dayStatus) || null });
      continue;
    }
    if (tag != null && !g.tage.includes(tag)) g.tage.push(tag);
    const menge = mengeZahl(p.menge);
    if (menge != null) {
      const e = txt(p.einheit);
      if (!g.proEinheit.has(e)) g.proEinheit.set(e, []);
      g.proEinheit.get(e).push({ tag, menge });
    }
    const bx = g.atws ? boxenZahl(p.boxen) : null;
    if (bx != null) g.boxenJeTag.push(bx);
  }

  const out = [];
  for (const g of gruppen.values()) {
    //  La hierarchie : le parametre explicite, puis la regle que la LIGNE du
    //  plan porte (la main de l'Einsatzleiter sur le Kasten), puis le concept.
    const gesetzt = (regelJeArtikel && typeof regelJeArtikel === "object"
      ? regelVon(regelJeArtikel[g.schluessel] ?? regelJeArtikel[g.artikelId] ?? regelJeArtikel[g.name])
      : null) || g.zeilenRegel;
    const regel = gesetzt || REGEL.VORHALTUNG;
    const regelQuelle = gesetzt ? REGEL_QUELLE.GESETZT : REGEL_QUELLE.KONZEPT;
    const falten = (werte) => (regel === REGEL.TAEGLICH
      ? R3(werte.reduce((s, w) => s + w, 0))
      : R3(werte.reduce((s, w) => Math.max(s, w), 0)));

    const proEinheit = [...g.proEinheit.entries()]
      .map(([einheit, zeilen]) => ({
        einheit: einheit || null,
        menge: falten(zeilen.map((z) => z.menge)),
        tage: zeilen.map((z) => z.tag).filter((t) => t != null),
      }))
      .sort((a, b) => String(a.einheit || "").localeCompare(String(b.einheit || "")));

    const einheitKonflikt = proEinheit.length > 1;
    const eine = proEinheit.length === 1 ? proEinheit[0] : null;
    out.push({
      schluessel: g.schluessel, artikelId: g.artikelId, name: g.name,
      // « Wiederholungen » = le nombre de lignes de plan qui disent la même
      // chose. C'est LUI que l'écran montre à côté de la quantité, pour que
      // personne ne relise le classeur en croyant à sept sorties.
      wiederholungen: g.zeilen,
      tage: g.tage.slice().sort((a, b) => (a > b ? 1 : a < b ? -1 : 0)),
      regel, regelQuelle,
      menge: eine ? eine.menge : null,
      einheit: eine ? eine.einheit : null,
      einheitKonflikt,
      proEinheit,
      // `boxen` n'existe QUE pour un ATWS (clause 220). Ailleurs le champ est
      // absent, pas à zéro : `0 Box` sur une Erdungsgarnitur serait un fait
      // inventé.
      ...(g.atws && g.boxenJeTag.length ? { boxen: falten(g.boxenJeTag) } : {}),
      widerrufen: g.widerrufen,
      herkunft: {
        feld: "bedarf", quelle: "plan",
        text: regelQuelle === REGEL_QUELLE.KONZEPT
          ? `Wochenplan · ${g.zeilen} Zeile(n), als Vorhaltung gelesen (Wiederholung ist keine Ausgabe)`
          : `Wochenplan · ${g.zeilen} Zeile(n), Modus ${regel}`,
      },
    });
  }
  return out.sort((a, b) => String(a.name).localeCompare(String(b.name)));
}

// ------------------------------------------------------------
//  ⑦ LE BILAN D'UNE SCHICHT — LE PLAN CONTRE LE GESTE, AVEC SA PROVENANCE.
// ------------------------------------------------------------
const LEERE_IST = () => ({
  ausgegeben: 0, angekommen: 0, benutzt: 0, zurueck: 0, verloren: 0,
});

/**
 *  `schichtBilanz({ bedarf, bewegungen, schicht, storniert })`
 *
 *  Une ligne par article, le plan à gauche, le geste à droite, et pour chaque
 *  nombre D'OÙ il vient. C'est la matière de l'écran « Material-Lage mit
 *  Verbrauch », et c'est aussi ce que lisent la Checkliste et le
 *  Leistungsnachweis — une seule source, deux vues.
 *
 *  `bestaetigterVerbrauch` EST LE CŒUR. Il vaut un nombre quand un mouvement
 *  `verbrauch` non storniert existe pour cet article sur cette Schicht ; il
 *  vaut `null` sinon — et `null` ne veut PAS dire zéro. Les lecteurs IST le
 *  traduisent par « unbekannt / zu bestätigen ». Une sortie de Lager ne le
 *  remplit jamais : c'est toute la règle de l'update 12.
 *
 *  `offen` = sorti − rendu − perdu, MOINS utilisé SEULEMENT POUR UN
 *  CONSOMMABLE RENSEIGNÉ (décision 38, 01.10.2026) : ce qui est encore dehors
 *  et dont personne n'a dit ce qu'il devenait. Un durable utilisé revient — le
 *  compter comme soldé ferait croire rentrée une pièce qui est encore sur la
 *  voie ; un article que personne n'a renseigné compte comme durable, parce
 *  que le défaut penche du côté qui garde la trace. `inventar` (les fiches du
 *  catalogue) porte la colonne ; sans lui, chaque article prend le défaut.
 *  Il vaut `null` quand rien n'est sorti — « rien dehors » et « zéro en
 *  suspens » ne se disent pas pareil.
 *
 *  UNE SCHICHT ANNULÉE (`storniert`) révoque la demande et la réservation,
 *  et LAISSE les mouvements constatés. Le concept l'écrit ainsi ; la maison
 *  l'écrit déjà pour le plan (`ohneAusgang`). Rien n'est effacé : `widerrufen`
 *  porte ce que la demande valait.
 */
export function schichtBilanz({ bedarf = [], bewegungen = [], schicht = null,
  storniert = false, inventar = null } = {}) {
  const sk = schichtSchluessel(schicht);
  // La fiche du catalogue de chaque article, par son id — la colonne de la
  // décision 38 y vit. `inventar` absent : aucune fiche, chaque article prend
  // le défaut (durable), et la ligne le DIT (`verbrauchsart: null`).
  const fiche = new Map((Array.isArray(inventar) ? inventar : [])
    .filter((a) => a && a.id != null).map((a) => [String(a.id), a]));
  const { bewegungen: eindeutig, zusammengefasst } = bewegungenEntdoppeln(bewegungen); const annulliert = new Set((Array.isArray(bewegungen) ? bewegungen : []).filter((b) => b && b.storniert && b.id).map((b) => b.id));   // P024-07 : lu sur la liste ENTIÈRE — une sortie annulée fusionnée garde son retour de compensation hors du compte

  const zeilen = new Map();
  const nimm = (schluessel, artikelId, name) => {
    if (!zeilen.has(schluessel)) {
      zeilen.set(schluessel, {
        schluessel, artikelId: artikelId || null, name: name || "",
        plan: null, ist: LEERE_IST(), einheiten: new Set(),
        ereignisse: 0, scans: 0, verbrauchZeilen: [], herkunft: [],
        // BUGS-947 · S169-4 — « une ligne de Verbrauch n'a pas dit combien ».
        verbrauchOhneMenge: false,
      });
    }
    const z = zeilen.get(schluessel);
    if (!z.artikelId && artikelId) z.artikelId = artikelId;
    if (!z.name && name) z.name = name;
    return z;
  };

  for (const b of Array.isArray(bedarf) ? bedarf : []) {
    if (!b) continue;
    const z = nimm(b.schluessel, b.artikelId, b.name);
    z.plan = b;
    if (b.einheit) z.einheiten.add(b.einheit);
    z.herkunft.push({ feld: "bedarf", quelle: "plan", text: b.herkunft ? b.herkunft.text : null });
  }

  for (const b of eindeutig) {
    if (!gehoertZu(b, schicht)) continue;
    const z = nimm(b.schluessel, b.artikelId, b.name);
    if (b.einheit) z.einheiten.add(b.einheit);
    z.ereignisse += 1;
    z.scans += b.scans || 1;
    if (b.storniert || (b.stornoVon && annulliert.has(b.stornoVon))) {   // P024-07 : la sortie annulée ET son retour de compensation ne comptent pas
      z.herkunft.push({ feld: b.zustand, quelle: "storno", wer: b.akteur, wann: b.zeit,
        text: "storniert — der Vorgang bleibt sichtbar, er zählt nicht" });
      continue;
    }
    const menge = b.menge == null ? 0 : b.menge;
    if (b.zustand === ZUSTAND.AUSGEGEBEN) z.ist.ausgegeben = R3(z.ist.ausgegeben + menge);
    else if (b.zustand === ZUSTAND.ANGEKOMMEN) z.ist.angekommen = R3(z.ist.angekommen + menge);
    else if (b.zustand === ZUSTAND.BENUTZT) {
      z.ist.benutzt = R3(z.ist.benutzt + menge);
      z.verbrauchZeilen.push(b);
      // BUGS-947 · S169-4 et S169-5 — UNE CONSOMMATION SANS QUANTITE N'EST
      // PAS UNE CONSOMMATION DE ZERO. `menge` null devenait 0, la ligne
      // entrait quand meme dans `verbrauchZeilen`, et `bestaetigterVerbrauch`
      // sortait a 0 : la Checkliste ecrivait un « 0 » CONFIRME pour du
      // materiel dont personne n'avait dit combien avait servi. C'est le
      // defaut n°450 sous sa forme la plus couteuse — un faux fait, pas un
      // vide. On le NOMME, et `istWert` rend alors « unbekannt ».
      if (b.menge == null) z.verbrauchOhneMenge = true;
    } else if (b.zustand === ZUSTAND.ZURUECK) z.ist.zurueck = R3(z.ist.zurueck + menge);
    else if (b.zustand === ZUSTAND.VERLOREN) z.ist.verloren = R3(z.ist.verloren + menge);
    z.herkunft.push({
      feld: b.zustand, quelle: b.quelle, wer: b.akteur, wann: b.zeit,
      beleg: b.beleg, scans: b.scans || 1, ereignisId: b.ereignisId,
      // Le rapprochement se dit : ce mouvement a été rangé sous cette Schicht
      // par son heure, faute de jour écrit. C'est vérifiable, donc ce n'est
      // pas une invention — mais ça ne se tait pas non plus.
      tagAusZeit: !!(b.schicht && b.schicht.tagAusZeit),
      text: b.menge == null ? null : `${b.menge}${b.einheit ? " " + b.einheit : ""}`,
    });
  }

  const out = [...zeilen.values()].map((z) => {
    const einheiten = [...z.einheiten];
    const hatVerbrauch = z.verbrauchZeilen.length > 0;
    const draussen = z.ist.ausgegeben > 0 || z.ist.angekommen > 0;
    const regel = verbrauchsartRegel(z.artikelId != null ? fiche.get(String(z.artikelId)) : null);
    const plan = z.plan;
    const widerrufen = storniert && plan
      ? { menge: plan.menge, einheit: plan.einheit, grund: "Schicht storniert" }
      : null;
    return {
      schluessel: z.schluessel, artikelId: z.artikelId, name: z.name,
      einheit: einheiten.length === 1 ? einheiten[0] : null,
      einheitKonflikt: einheiten.length > 1,
      einheiten,
      // LA DEMANDE. Révoquée par une Schicht annulée — et le montant révoqué
      // reste lisible, parce qu'un chiffre qui disparaît n'explique rien.
      geplant: (storniert || !plan) ? null : plan.menge,
      reserviert: (storniert || !plan) ? null : plan.menge,
      widerrufen,
      plan: plan || null,
      // LE GESTE. Cinq nombres, jamais confondus.
      ...z.ist,
      // LE FAIT CONFIRMÉ, ET RIEN D'AUTRE.
      // BUGS-947 · S169-4, S169-5 et S169-6 — LE FAIT CONFIRME N'EST RENDU
      // QUE QUAND IL EST LISIBLE. Deux cas le rendaient faux sans le dire :
      // une ligne de Verbrauch sans quantite (comptee 0), et des unites
      // MELANGEES — `benutzt` additionnait alors des metres et des pieces, et
      // `istWert` imprimait la somme SANS unite parce qu'il n'y en avait plus
      // qu'une seule a nommer. `einheitKonflikt` etait deja pose, mais
      // personne ne le lisait. Les deux rendent desormais `null` : inconnu se
      // dit, il ne se chiffre pas.
      bestaetigterVerbrauch: (hatVerbrauch && !z.verbrauchOhneMenge && einheiten.length <= 1)
        ? z.ist.benutzt : null,
      verbrauchBelege: z.verbrauchZeilen.map((b) => b.beleg).filter(Boolean),
      // CE QUI EST ENCORE DEHORS SANS RÉPONSE. Le Verbrauch ne s'en retire
      // que pour un consommable renseigné (décision 38).
      // BUGS-947 · S169-7 — CE QUI EST DEHORS SE COMPTE SUR CE QUI EST PARTI
      // OU ARRIVE. `draussen` devenait vrai des qu'une ARRIVEE existait, mais
      // `offen` ne partait que d'`ausgegeben` : une arrivee de 5 sans sortie
      // (une livraison directe du fournisseur sur le chantier) rendait
      // `offen: -5`. Une quantite encore dehors n'est jamais negative : la
      // base est le plus grand des deux faits, et le reste est borne a zero.
      offen: (draussen && einheiten.length <= 1)   // BUGS-947 · S169-6, seconde moitié (11.11, fin du fichier) : deux unités ne font pas un nombre
        ? Math.max(0, R3(Math.max(z.ist.ausgegeben, z.ist.angekommen)
          - (regel.soldiert ? z.ist.benutzt : 0) - z.ist.zurueck - z.ist.verloren))
        : null,
      // LA RÈGLE QUI A JOUÉ, NOMMÉE : la valeur renseignée (`null` = nicht
      // angegeben, le défaut a joué), et sa phrase.
      verbrauchsart: regel.art,
      verbrauchSoldiert: regel.soldiert,
      verbrauchsartSatz: regel.satz,
      zustand: dominanterZustand(z.ist, plan, storniert),
      ereignisse: z.ereignisse, scans: z.scans,
      herkunft: z.herkunft,
    };
  });

  out.sort((a, b) => String(a.name).localeCompare(String(b.name)));
  return { schicht: sk, storniert: !!storniert, zeilen: out, zusammengefasst };
}

/**
 *  L'ÉTAT QUI RÉSUME UNE LIGNE — le plus avancé qui porte encore quelque
 *  chose. Une Schicht annulée retombe sur `null` si rien n'est sorti : elle
 *  n'a plus d'état, et « geplant » serait faux.
 */
export function dominanterZustand(ist, plan, storniert = false) {
  const i = (ist && typeof ist === "object") ? ist : LEERE_IST();
  if (i.verloren > 0) return ZUSTAND.VERLOREN;
  if (i.zurueck > 0 && i.zurueck >= i.ausgegeben && i.benutzt === 0) return ZUSTAND.ZURUECK;
  if (i.benutzt > 0) return ZUSTAND.BENUTZT;
  if (i.angekommen > 0) return ZUSTAND.ANGEKOMMEN;
  if (i.ausgegeben > 0) return ZUSTAND.AUSGEGEBEN;
  if (storniert) return null;
  if (plan) return ZUSTAND.RESERVIERT;
  return null;
}

// ------------------------------------------------------------
//  ⑧ LES LECTEURS — LA CHECKLISTE ET LA REMARQUE DU NACHWEIS.
// ------------------------------------------------------------
/** Ce que l'IST d'une Checkliste écrit quand aucune consommation n'est
 *  confirmée. Un mot, pas un vide : le vide se lit « oublié ». */
export const IST_UNBEKANNT = "unbekannt / zu bestätigen";

/** Le motif que la liste « à compléter » porte alors. Il nomme la CAUSE —
 *  une sortie de Lager n'est pas une consommation — pour que le lecteur sache
 *  quel geste manque. */
export const IST_OHNE_VERBRAUCH =
  "Für dieses Material ist kein bestätigter Verbrauch erfasst — eine Lagerausgabe ist kein Verbrauch.";

/**
 *  `istWert(zeile)` → `{ wert, bestaetigt, grund, herkunft }`.
 *
 *  `zeile` est une ligne de `schichtBilanz`. Le lecteur ne lit QUE
 *  `bestaetigterVerbrauch` : ni `ausgegeben`, ni `angekommen`, ni la demande.
 *  C'est la phrase du concept, appliquée à la lettre.
 */
export function istWert(zeile) {
  const z = (zeile && typeof zeile === "object") ? zeile : null;
  if (!z || z.bestaetigterVerbrauch == null) {
    return { wert: null, bestaetigt: false, grund: IST_OHNE_VERBRAUCH, herkunft: null };
  }
  const e = z.einheit;
  const n = Number.isInteger(z.bestaetigterVerbrauch)
    ? String(z.bestaetigterVerbrauch)
    : String(z.bestaetigterVerbrauch).replace(".", ",");
  const quellen = (z.herkunft || []).filter((h) => h && h.feld === ZUSTAND.BENUTZT);
  return {
    wert: e ? `${n} ${e}` : n,
    bestaetigt: true,
    grund: null,
    herkunft: quellen.length ? quellen : null,
  };
}

/**
 *  `istJeArtikel(bilanz)` → une table `schluessel → istWert`, plus deux
 *  index de secours par `artikelId` et par nom normalisé.
 *
 *  La Checkliste groupe ses lignes de matériel exactement comme `planBedarf`
 *  (article du catalogue quand il est pointé, sinon nom) : les clés se
 *  correspondent sans conversion. Les deux index secondaires servent aux
 *  lignes dont le plan ne porte pas d'`artikelId`.
 */
export function istJeArtikel(bilanz) {
  const zeilen = (bilanz && Array.isArray(bilanz.zeilen)) ? bilanz.zeilen : [];
  const jeSchluessel = new Map(), jeId = new Map(), jeName = new Map();
  for (const z of zeilen) {
    const w = istWert(z);
    jeSchluessel.set(z.schluessel, w);
    if (z.artikelId) jeId.set(norm(z.artikelId), w);
    if (z.name) jeName.set(norm(z.name), w);
  }
  return { jeSchluessel, jeId, jeName };
}

/**
 *  `istFuer(index, { artikelId, name })` — la lecture d'une ligne de
 *  Checkliste. Sans index, elle rend l'inconnu MOTIVÉ, jamais `0` et jamais
 *  une case vide : c'est l'état ② de la Checkliste, enfin nommé.
 */
export function istFuer(index, { artikelId = null, name = "" } = {}) {
  const leer = { wert: null, bestaetigt: false, grund: IST_OHNE_VERBRAUCH, herkunft: null };
  if (!index) return leer;
  const id = norm(artikelId);
  if (id && index.jeId && index.jeId.has(id)) return index.jeId.get(id);
  const n = norm(name);
  if (n && index.jeName && index.jeName.has(n)) return index.jeName.get(n);
  return leer;
}

/**
 *  `verbrauchAlsGemeldet(bilanz, { artikelKatalog })` → la table `gemeldet`
 *  que `lib/lnwMaterial.js#bemerkungBefund` attend : `[{ artikel, menge,
 *  meter }]`.
 *
 *  ELLE NE PORTE QUE LE FAIT CONFIRMÉ. Une ligne sans `bestaetigterVerbrauch`
 *  n'entre pas — et c'est voulu : `gemeldetTabelle` ignore les lignes sans
 *  quantité, la commande reste alors seule sur la remarque, ce qui est la
 *  vérité (« on a commandé ceci, personne n'a confirmé ce qui a servi »).
 *  Remplir avec la quantité SORTIE écrirait sur un document client un chiffre
 *  que personne n'a constaté.
 *
 *  `artikelId` DOIT correspondre à l'identifiant du catalogue du Nachweis
 *  (`lnwMaterial.js#ARTIKEL_KATALOG` : `sh2`, `fa`, `eg`, `gsmr` …). La
 *  correspondance est donnée par l'appelant (`zuordnung`), jamais devinée : un
 *  rapprochement de noms poserait sur la feuille client un article pour un
 *  autre.
 */
export function verbrauchAlsGemeldet(bilanz, { zuordnung = null } = {}) {
  const zeilen = (bilanz && Array.isArray(bilanz.zeilen)) ? bilanz.zeilen : [];
  // BUGS-947 · S170-1 — DEUX LIGNES POUR UN ARTICLE DU CATALOGUE S'AJOUTENT.
  //
  // Cette porte poussait une entree PAR LIGNE de bilan. `gemeldetTabelle`
  // (lib/lnwMaterial.js) les range ensuite par `mengen.set(artikel, m)` : la
  // SECONDE ecrasait la premiere. Quand deux lignes pointent le meme article
  // du catalogue — le cas normal d'un article du Lager et de son jumeau saisi
  // a la main sous un autre nom —, le document CLIENT sous-declarait la
  // consommation, et aucune erreur ne le disait. On additionne ici, a la
  // source, pour que le lecteur n'ait plus a choisir entre deux chiffres.
  const jeArtikel = new Map();
  const ohneZuordnung = [];
  for (const z of zeilen) {
    if (z.bestaetigterVerbrauch == null) continue;
    const artikel = zuordnung && typeof zuordnung === "object"
      ? norm(zuordnung[z.schluessel] ?? zuordnung[z.artikelId] ?? zuordnung[z.name])
      : "";
    if (!artikel) { ohneZuordnung.push({ schluessel: z.schluessel, name: z.name }); continue; }
    const feld = einheitFamilie(z.einheit) === "meter" ? "meter" : "menge"; /* R35 27.10 : « Meter », « lfm »… sont des metres (einheitFamilie), pas seulement « m » */
    const alt = jeArtikel.get(artikel);
    if (!alt) { jeArtikel.set(artikel, { artikel, [feld]: z.bestaetigterVerbrauch }); continue; }
    // Les METRES et les PIECES ne s'additionnent pas entre eux : chacun garde
    // son champ, et `gemeldetTabelle` lit celui qu'il attend.
    alt[feld] = R3((alt[feld] || 0) + z.bestaetigterVerbrauch);
  }
  return { gemeldet: [...jeArtikel.values()], ohneZuordnung };
}

// ------------------------------------------------------------
//  ⑨ L'ANNULATION — CE QU'ELLE RÉVOQUE, CE QU'ELLE NE TOUCHE PAS.
// ------------------------------------------------------------
/**
 *  `stornoWirkung(bilanz)` → ce qu'une annulation change, article par article,
 *  AVANT qu'on l'applique. C'est la phrase que le bouton montre : « la
 *  réservation tombe, les trois sorties restent ».
 *
 *  La règle est celle du concept : « annulation révoque la réservation selon
 *  règles sans effacer un mouvement constaté ». Un mouvement constaté se
 *  storne un par un, avec son motif, par la porte — pas par la Schicht.
 */
export function stornoWirkung(bilanz) {
  const zeilen = (bilanz && Array.isArray(bilanz.zeilen)) ? bilanz.zeilen : [];
  const widerrufen = [], bleibt = [];
  for (const z of zeilen) {
    if (z.reserviert != null && z.reserviert > 0) {
      widerrufen.push({ schluessel: z.schluessel, name: z.name,
        menge: z.reserviert, einheit: z.einheit });
    }
    const fest = ["ausgegeben", "angekommen", "benutzt", "zurueck", "verloren"]
      .filter((f) => z[f] > 0)
      .map((f) => ({ zustand: f, menge: z[f] }));
    if (fest.length) {
      bleibt.push({ schluessel: z.schluessel, name: z.name, einheit: z.einheit, fest });
    }
  }
  return { widerrufen, bleibt };
}

// ------------------------------------------------------------
//  ⑩ CE QU'UNE PORTE DOIT REFUSER — LES MÊMES MOTS QUE L'ÉCRAN.
// ------------------------------------------------------------
/**
 *  `verbrauchFehler(eingabe)` → la phrase du refus, ou `null`.
 *
 *  Le même juge sert l'écran (avant le clic) et la porte (avant l'écriture) —
 *  la loi de la maison : deux juges divergent au premier correctif. Chaque
 *  refus DIT POURQUOI ; aucun ne se contente de « ungültig ».
 */
export const VERBRAUCH_OHNE_ARTIKEL =
  "Ohne Artikel gibt es keinen Verbrauch — welches Material wurde benutzt?";
export const VERBRAUCH_OHNE_MENGE =
  "Ohne Menge ist der Verbrauch nicht erfasst — eine leere Menge ist keine Null.";
export const VERBRAUCH_MENGE_NEGATIV =
  "Eine verbrauchte Menge ist nicht negativ — eine Rückgabe wird als Rückgabe gebucht.";
export const VERBRAUCH_OHNE_SCHICHT =
  "Ein Verbrauch gehört zu einer Schicht — ohne Schicht weiß niemand, wofür das Material verbraucht wurde.";
export const VERBRAUCH_OHNE_AKTEUR =
  "Ohne Erfasser ist der Verbrauch nicht belegt — wer hat ihn bestätigt?";
export const VERBRAUCH_UEBER_AUSGABE =
  "Mehr verbraucht als ausgegeben — die Ausgabe fehlt oder die Menge ist falsch.";
export const STORNO_OHNE_GRUND =
  "Eine Rücknahme braucht einen Grund — ohne ihn lässt sich später nicht erklären, warum der Vorgang verschwand.";
/** Le refus de DROIT de la porte. Il est distinct de celui des corrections de
 *  Menge (« … darf eine Buchung korrigieren ») parce qu'il refuse un AUTRE
 *  geste : un refus qui ne nomme pas ce qu'il refuse n'apprend rien à celui
 *  qui le lit. */
export const VERBRAUCH_OHNE_RECHT =
  "Nur die Materialverwaltung darf einen Verbrauch bestätigen";
export const VERBRAUCH_UNBEKANNT =
  "Diesen Verbrauch gibt es nicht — er wurde bereits entfernt oder nie erfasst";

export function verbrauchFehler({ artikelId, name, menge, schicht, akteur, einheit = null } = {},
  { ausgegeben = null } = {}) {
  if (!txt(artikelId) && !txt(name)) return VERBRAUCH_OHNE_ARTIKEL;
  const m = mengeZahl(menge);
  if (m == null) return VERBRAUCH_OHNE_MENGE;
  if (m < 0) return VERBRAUCH_MENGE_NEGATIV;
  // §17.28 — LA CINQUIÈME PORTE DE P004-01. Les quatre du magasin la tiennent depuis le §17.22 ; un Verbrauch de 0,5 Stück en sortait libre. Jugé sur l'unité de LA LIGNE (`einheit`), pas sur celle de la fiche : la maison dit elle-même qu'elles diffèrent. Sans unité écrite, le catalogue dit « Stück ».
  const ganz = stueckGanzFehlerEinheit(einheit, m); if (ganz) return ganz;
  if (!schichtSchluessel(schicht)) return VERBRAUCH_OHNE_SCHICHT;
  if (!txt(akteur)) return VERBRAUCH_OHNE_AKTEUR;
  // Le plafond ne s'applique QUE si l'appelant a mesuré ce qui est sorti.
  // `null` veut dire « non mesuré » : on ne refuse pas sur une absence de
  // mesure, on ne l'invente pas non plus (n°450).
  if (ausgegeben != null && m > ausgegeben) return VERBRAUCH_UEBER_AUSGABE;
  return null;
}

/** Le refus d'une reprise sans motif. La clause 232 le veut sur tout chemin
 *  de retour : un mouvement retiré sans motif ne s'explique plus. */
export function stornoGrundFehler({ grund } = {}) {
  return txt(grund) ? null : STORNO_OHNE_GRUND;
}

// ============================================================
//  11.11.2026 · BUGS-947 · S169-6, LA SECONDE MOITIÉ (revue du module,
//  M1.c-material) — LA NOTE DU `offen` DE `schichtBilanz`.
//
//  Elle vit EN FIN DE FICHIER, et c'est voulu : le banc du Gate Sweep cite
//  `src/modules/material/bewegung.js:962` pour le motif de
//  `STORNO_OHNE_GRUND` et ne le cherche qu'à ±3 lignes de là
//  (`src/__tests__/lauf4/kontrollen.test.js`, ⑦). Treize lignes de
//  commentaire posées plus haut déplaçaient la citation et rendaient ce banc
//  rouge pour une explication. L'idiome de la maison est celui de
//  `repository.js:804` : une marque courte au code, la note à la fin.
//
//  CE QUI A ÉTÉ MESURÉ. S169-6 a tranché « des unités mélangées ne font pas
//  un nombre » et a rendu `bestaetigterVerbrauch` à `null` dès que la ligne
//  porte deux unités, en laissant les sommes brutes (`benutzt`) lisibles
//  pour qui enquête, sans les PRÉSENTER comme un fait. `offen` se calcule
//  sur CES MÊMES sommes et n'avait jamais reçu la garde : 5 m sortis et
//  2 Stück rendus donnaient `offen: 3`.
//
//  POURQUOI C'EST UNE FAUTE ET PAS UNE SOMME RANGÉE DANS UN COIN. `offen`
//  est le nombre que `MaterialLageVerbrauch` IMPRIME comme « noch draußen »
//  (l. 315 et 352), sans unité puisque `z.einheit` vaut alors `null`, suivi
//  de la phrase de la règle de Verbrauch comme s'il était mesuré — et
//  imprimé juste à côté de la phrase que le même écran écrit sur la même
//  ligne : « Mehrere Einheiten — keine Summe möglich ». L'écran disait
//  qu'aucune somme n'est possible, puis affichait la somme. `repository.js:118`
//  désigne par ailleurs ce champ comme l'endroit « où le solde par Schicht se
//  lit exact ». Un Materialwirt courait après « 3 » de quelque chose.
//
//  ATTEIGNABLE PAR UNE PORTE, pas seulement par le plan : `verbrauchBuchen`
//  accepte une `einheit` de l'appelant (`repository.js:390`), donc un
//  Verbrauch peut porter « Stück » pour un article dont la fiche dit « m » ;
//  et le conflit naît aussi du PLAN contre le geste (ordre de le propriétaire du
//  16.10 : « 60 Meter au plan s'abgleicht avec 60 + Meter »).
//
//  LA GARDE. `offen` vaut `null` quand la ligne porte deux unités. Les cinq
//  nombres bruts ne bougent pas : l'enquête garde sa matière.
//  `einheitKonflikt` reste posé sur la ligne, et l'écran nomme les deux
//  unités au lieu de dire « nicht gemessen », qui serait faux — c'est
//  mesuré, mais pas en une seule unité.
//  Banc : `offen-mit-zwei-einheiten-ist-keine-zahl.test.js` (8 cas).
// ============================================================
