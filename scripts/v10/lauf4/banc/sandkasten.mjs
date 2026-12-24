// ============================================================
//  LAUF 4 · LE BANC · L'ÉTAT DU MONDE, PRIS ET RENDU (Wortlaut 540).
//
//  Concept §4.1 point 3 et §0 point 12 : chaque jour se ferme par un
//  instantané, et un jour se rejoue depuis l'instantané de la veille. Les
//  contrôles du Gate Sweep (§5) se jouent chacun sur une COPIE du monde, qui
//  est rendue ensuite : un essai du mauvais acteur ou du double clic ne doit
//  jamais laisser de trace dans l'histoire que le banc raconte.
//
//  CE QUI FAIT LE MONDE EN MÉMOIRE, relevé dans le code :
//    · `MEM` (src/lib/storage.js:43), le magasin de toutes les clefs. `sSet`
//      y range la valeur PAR RÉFÉRENCE (storage.js:687) : on copie donc en
//      profondeur, à la prise comme à la remise ;
//    · les avis de la démo, qui vivent HORS de MEM, dans la variable de module
//      `demoStore` (src/modules/notifications/repository.js:71). Ils se lisent
//      par `meldungenVomTyp(null)` et se remettent par `_resetDemo`, le
//      retrait de tout ce qui a été semé et `sendeAlle` (qui garde l'id et la
//      date fournis, repository.js:270-285) ;
//    · les portes posées à côté du magasin : le tor de la Bestätigung et la
//      Durchführung (src/lib/woche.js:45 et :71, remis par `torenNeuSetzen`
//      de kalender.js), le cache des taux (`lohnsaetzeVergessen`), la
//      surcharge des droits (`setSchreibRechteAktuell`) et l'acteur de session.
//
//  LE FOOTPRINT. Pour dire « une seule écriture » ou « l'état d'avant », on
//  compare deux mondes clef par clef sur une forme CANONIQUE : les champs
//  volatils (ids engendrés, horodatages) sont effacés, les tables rangées par
//  id deviennent des listes triées. Deux mondes qui ne diffèrent que par
//  l'heure d'une écriture ou l'id d'une pièce sont égaux ; un enregistrement
//  de plus ne l'est jamais. Les journaux (`state:eventlog` et ses archives,
//  verlauf.js:30 et :73) sont comptés à part : AUDIT les juge, pas le footprint.
// ============================================================
import { MEM, setDemo, setGlobalDemo } from "../../../../src/lib/storage.js";
import { setVerlaufAkteur } from "../../../../src/lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../../../src/lib/roles.js";
import { lohnsaetzeVergessen } from "../../../../src/lib/lohnsaetze.js";
import { notificationsRepository, _resetDemo, meldungUnveraendert, nichtAvisMotif } from "../../../../src/modules/notifications/repository.js";
import { planungRepository } from "../../../../src/data/repositories/planung.js";
import { torenNeuSetzen } from "../../../../src/__tests__/vt2609/welt/kalender.js";

/** Les clefs de journal : elles grandissent à chaque essai, refus compris.
 *  12.10.2026 · n°484 — `eventlog.*` plutôt que les deux noms qu'on
 *  connaissait. Le journal est devenu une FAMILLE de clefs des deux côtés :
 *  l'archive par tranches de jour depuis la clause 480, et maintenant la
 *  fenêtre vive aussi (`state:eventlog_tag_<jour>`), plus son compteur
 *  (`state:eventlog_stand`). Mesuré : trente-six gestes du 26.11 passaient en
 *  FAIL « refusé, mais le monde a bougé : state:eventlog_stand.anzahl
 *  341 → 342 » — le monde n'avait pas bougé, c'est le journal qui comptait
 *  sa trace de refus, ce que cette ligne existe précisément pour ignorer. */
export const JOURNAL = /^state:eventlog.*$|^state:(kaskade_journal|notifv2|notifstatus)$/;

// ------------------------------------------------------------
//  LA COPIE : CE QUI EST IMMUABLE NE SE RECOPIE PAS (15.10.2026)
// ------------------------------------------------------------
//  Né de la porte de sortie de la phase A, qu'on ne pouvait pas JUGER parce que
//  la suite ne finissait pas. Mesuré sur CE monde-ci, celui du 05.12 lu dans
//  `SCHNAPPSCHUSS-BANC-2026-12-05.json` — 459 clefs, 30,2 Mo de JSON :
//
//    structuredClone                93 ms par copie du monde
//    copie à la main, cycles gardés 31 ms par copie du monde
//
//  La cause de l'écart n'est pas une astuce : ce monde porte des PIÈCES
//  (`file:doku-*`, jusqu'à 1,68 Mo de base64 chacune) et des SAUVEGARDES
//  (`backup:admin_reset:latest`, 8,1 Mo ; `backup:vor_monat_oeffnen:latest`,
//  6,5 Mo), donc l'essentiel de ces 30 Mo est fait de CHAÎNES. `structuredClone`
//  sérialise une chaîne dans son tampon, c'est-à-dire la RECOPIE octet par
//  octet. Une chaîne JavaScript est immuable : la partager est sûr, et la
//  recopier ne protège de rien. Même raison pour un nombre, un booléen, `null`
//  et `undefined`.
//
//  CE QUI CONTINUE D'ÊTRE COPIÉ EN PROFONDEUR : tout ce qui est MUTABLE —
//  objets, tableaux, et par `structuredClone` lui-même tout ce qui n'est pas un
//  objet nu (Date, Map, Set, tampons…), de sorte qu'aucune forme déjà portée
//  par un monde ne change de comportement. Les cycles restent gardés, comme
//  `structuredClone` les gardait : sans la carte `vu`, un monde cyclique
//  passerait d'une copie à un débordement de pile, et ce serait un rouge
//  FABRIQUÉ par ce correctif-ci.
// ------------------------------------------------------------
/** Copie en profondeur ce qui est mutable, partage ce qui est immuable. */
export function tiefeKopie(x, vu = new Map()) {
  // UNE FONCTION OU UN SYMBOLE DOIT LEVER, COMME AVANT. `structuredClone` les
  // refusait (DataCloneError) : un monde qui en porterait un se serait dit tout
  // de suite. Les rendre tels quels aurait DÉSARMÉ cette garde, et un monde
  // impossible aurait traversé le banc en silence.
  const t = typeof x;
  if (t === "function" || t === "symbol") return structuredClone(x);
  if (x === null || t !== "object") return x;   // chaîne, nombre, booléen, undefined
  const deja = vu.get(x);
  if (deja !== undefined) return deja;
  if (Array.isArray(x)) {
    const n = new Array(x.length); vu.set(x, n);
    for (let i = 0; i < x.length; i++) n[i] = tiefeKopie(x[i], vu);
    return n;
  }
  const proto = Object.getPrototypeOf(x);
  if (proto === Object.prototype || proto === null) {
    const o = {}; vu.set(x, o);
    for (const k of Object.keys(x)) o[k] = tiefeKopie(x[k], vu);
    return o;
  }
  // Date, Map, Set, tampons, et toute forme que ce module ne connaît pas : la
  // copie reste celle d'avant, à l'octet près.
  //
  //  AMENDEMENT K2 (15.10.2026), MESURÉ ET NON CORRIGÉ, parce que le nommer
  //  vaut mieux que le taire : un cycle qui REPASSE par une de ces formes perd
  //  son identité. Avec `p.carte = new Map([["retour", p]])`, `structuredClone`
  //  rendait `c.carte.get("retour") === c` ; ici la Map part entière chez
  //  `structuredClone`, qui ne connaît pas la carte `vu`, et l'ancêtre est
  //  DUPLIQUÉ au lieu d'être partagé. CE QUE ÇA COÛTE AUJOURD'HUI : rien de
  //  jugeable — les mondes du banc traversent `JSON` à chaque instantané,
  //  donc ils ne portent ni cycle ni Map, et `fussabdruck` sérialise, où
  //  partagé et dupliqué s'écrivent pareil. Le jour où un monde portera une
  //  Map cyclique, c'est ici qu'il faudra passer `vu` à la main.
  const c = structuredClone(x); vu.set(x, c); return c;
}

// ------------------------------------------------------------
//  LA COPIE DES ARGUMENTS N'EST PAS LA COPIE D'UN MONDE (31.10.2026 · GS-0)
// ------------------------------------------------------------
//  `tiefeKopie` ci-dessus tient la garde du MONDE : un monde qui porte une
//  fonction ou un symbole LÈVE, et doit continuer de lever — sans elle, un
//  monde impossible traverserait le banc en silence. Cette garde est juste,
//  et elle reste armée : rien ici ne la touche.
//
//  CE QU'ELLE N'EST PAS. Un ARGUMENT D'APPEL peut être une fonction par
//  CONTRAT. `abwesenheitTor.erfassen` refuse de partir sans son écrivain
//  (`src/modules/abwesenheit/repository.js:68-69`, « Diese Tuer schreibt nie
//  allein — der Schreiber fehlt ») : `setAntraege` reste l'unique écrivain de
//  `state:antraege`, et l'écran le passe à la porte. Recopier CES arguments
//  avec la garde du monde retirait ce que la porte exige, puis le banc en
//  accusait la porte — « l'essai a levé : async (liste) => … » sur la cellule
//  IDEMPOTENCE de cette porte, au geste
//  `2026-12-14|mitarbeiter|urlaub-antrag|M06#woche3`.
//
//  CE QUE CELLE-CI FAIT, ET RIEN DE PLUS. Les fonctions et les symboles sont
//  PARTAGÉS — la même référence, comme le pouce de l'utilisateur renvoie le
//  même formulaire. Tout le reste est copié comme avant : une porte qui
//  annote son entrée ne transmet donc toujours rien au rejeu, les cycles
//  restent gardés par la carte `vu`, et toute forme que ce module ne connaît
//  pas (Date, Map, Set, tampons) retombe sur `tiefeKopie`, garde comprise.
/** Copie des ARGUMENTS d'un appel : partage les fonctions, copie le reste. */
export function kopieDerArgumente(x, vu = new Map()) {
  const t = typeof x;
  if (t === "function" || t === "symbol") return x;
  if (x === null || t !== "object") return x;
  const deja = vu.get(x);
  if (deja !== undefined) return deja;
  if (Array.isArray(x)) {
    const n = new Array(x.length); vu.set(x, n);
    for (let i = 0; i < x.length; i++) n[i] = kopieDerArgumente(x[i], vu);
    return n;
  }
  const proto = Object.getPrototypeOf(x);
  if (proto === Object.prototype || proto === null) {
    const o = {}; vu.set(x, o);
    for (const k of Object.keys(x)) o[k] = kopieDerArgumente(x[k], vu);
    return o;
  }
  return tiefeKopie(x, vu);
}

const kopie = (x) => (x === undefined ? undefined : tiefeKopie(x));

/** Les avis de la démo, copiés. */
export async function meldungenLesen() {
  return kopie(await notificationsRepository.meldungenVomTyp(null)) || [];
}

/** L'état entier : le magasin et les avis. */
export async function zustandNehmen() {
  return { mem: kopie({ ...MEM }), meldungen: await meldungenLesen() };
}

/** Rend un état pris par `zustandNehmen` (ou lu d'un instantané). */
/** La surcharge des droits d'un magasin (app:stammdaten.schreibrechte), ou null. */
export function rechteVon(mem) {
  const sd = mem && mem["app:stammdaten"];
  const o = sd && sd.schreibrechte;
  return o && typeof o === "object" && Object.keys(o).length ? o : null;
}

// ============================================================
//  14.11.2026 · UNE REMISE EN PLACE N'EST PAS UNE ÉMISSION.
//
//  LE DÉFAUT, mesuré. `zustandSetzen` reposait les avis d'un monde enregistré
//  en les faisant passer par `notificationsRepository.sendeAlle` — la porte
//  d'ÉMISSION. Depuis que cette porte refuse ce qui n'est PAS un avis (P72,
//  décision du propriétaire : un refus dans le lot refuse le lot, parce qu'une
//  cloche passée sous silence serait pire), un monde enregistré qui porte un
//  objet mal formé faisait JETER la remise en place, et le jour ne se jouait
//  plus du tout. Six essais de `m4-rejeu-des-presumes` mouraient ainsi :
//  2026-12-06, 12-11, 12-14, 12-15, 2027-01-06 et la chaîne du 12-06.
//
//  ET L'OBJET EST RÉEL, PAS UNE HYPOTHÈSE : UNE seule entrée, la même dans 19
//  instantanés (propres jusqu'au 2026-12-04, porteurs du 2026-12-05 au
//  2027-01-07). C'est le descripteur `basis` d'un geste de couverture, fusionné
//  au contexte d'acteur et rangé comme une cloche sous un id FABRIQUÉ, du temps
//  où la porte l'acceptait. Le geste qui l'a produit ATTEND un refus : c'est son
//  métier, et lui donner un destinataire le détruirait.
//
//  CE QUE FAIT CE TRI, ET CE QU'IL NE FAIT PAS. Il n'ADOUCIT RIEN : la règle de
//  la porte reste intacte, et rien n'est réécrit. Il reconnaît seulement qu'une
//  REMISE EN PLACE doit reproduire un monde, pas le réémettre : ce qui n'est pas
//  un avis ne peut pas être reposé, donc on l'écarte — mais JAMAIS en silence.
//  On le COMPTE et on le NOMME, à l'écran et pour les bancs
//  (`letzteAussortierung()`). Un monde taré reste visible comme taré.
//
//  LA RÈGLE N'EST PAS RECOPIÉE ICI. `nichtAvisMotif` vient du dépôt lui-même
//  (notifications/repository.js) : une règle recopiée dans l'outil dériverait de
//  celle de la porte, et le jour où l'une changerait l'autre mentirait.
//
//  AUCUN NOM DE PERSONNE DANS L'AVERTISSEMENT. Ces entrées portent un champ
//  `akteur` qui est un nom ; on ne nomme que l'`id`, le `clientRequestId` (qui
//  dit QUEL geste l'a produite) et le motif de la règle.
//  Banc : src/__tests__/lauf4/banc-remise-en-place-sans-emission.test.js.
// ============================================================
let AUSSORTIERT = [];
/** Ce que la DERNIÈRE remise en place a écarté : [{ id, geste, motif }]. */
export const letzteAussortierung = () => AUSSORTIERT.map((x) => ({ ...x }));
/** Sépare ce qui peut être reposé de ce qui n'est pas un avis. Ne jette jamais. */
export function avisAussortieren(liste) {
  const avis = [], aussortiert = [];
  for (const n of Array.isArray(liste) ? liste : []) {
    const motif = nichtAvisMotif(n);
    if (!motif) { avis.push(n); continue; }
    aussortiert.push({
      id: (n && typeof n === "object" && n.id) || null,
      geste: (n && typeof n === "object" && n.clientRequestId) || null,
      motif,
    });
  }
  return { avis, aussortiert };
}

export async function zustandSetzen(z) {
  const wochen = new Set([...Object.keys(MEM), ...Object.keys(z.mem || {})]
    .filter((k) => k.startsWith("plan:week:")).map((k) => k.slice("plan:week:".length)));
  for (const k of Object.keys(MEM)) delete MEM[k];
  Object.assign(MEM, kopie(z.mem));
  setDemo(true);
  setGlobalDemo(false);
  setVerlaufAkteur(null);
  // 05.11.2026 : la surcharge des droits est celle du magasin rendu (App.jsx
  // l'y relit à chaque changement des Stammdaten), plus « aucune » d'office —
  // un droit retiré par la matrice reste retiré jusqu'à ce qu'on le rende.
  setSchreibRechteAktuell(rechteVon(MEM));
  lohnsaetzeVergessen();
  await torenNeuSetzen();
  _resetDemo();
  const gesaet = await notificationsRepository.meldungenVomTyp(null);
  await notificationsRepository.zurueckziehenAlle(gesaet.map((n) => n.id));
  AUSSORTIERT = [];
  if (z.meldungen && z.meldungen.length) {
    const { avis, aussortiert } = avisAussortieren(kopie(z.meldungen));
    AUSSORTIERT = aussortiert;
    if (aussortiert.length) console.warn(`[bac] remise en place : ${aussortiert.length} entrée(s) `
      + "ÉCARTÉE(S) — ce ne sont pas des avis, elles ne peuvent pas être reposées :\n"
      + aussortiert.map((x) => `  · ${x.id || "(sans id)"} | geste ${x.geste || "(inconnu)"} | ${x.motif}`).join("\n"));
    if (avis.length) await notificationsRepository.sendeAlle(avis);
  }
  // LA BASE DE LA FUSION DU PLAN vit hors de MEM (`_basis`, planung.js:710,
  // sans remise à zéro exportée) : la semaine que CETTE page a lue en dernier.
  // Après un essai, elle garderait la semaine du bac à sable, et la fusion
  // suivante prendrait l'état rendu pour une suppression faite par un collègue
  // (mesuré le 11.10 : la Schicht posée disparaissait). On la relit donc du
  // magasin rendu, comme l'écran relit la semaine qu'il ouvre.
  for (const tag of wochen) await planungRepository.readWeek(tag, { basis: true });
}

/** Joue `fn` sur une copie de `z`, puis rend `z` : l'essai ne laisse rien. */
export async function imSandkasten(z, fn) {
  await zustandSetzen(z);
  try { return await fn(); }
  finally { await zustandSetzen(z); }
}

// ------------------------------------------------------------
//  La forme canonique
// ------------------------------------------------------------
const VOLATIL = /^(id|uid|uuid|ts|at|zeit|stamp|timestamp|created_at|updated_at|createdAt|updatedAt|gelesen_am|erstelltAm|geaendertAm|gesetztAm|aktualisiertAm|bearbeitetAm|entschiedenAm|zuletzt|version|rev|_rev)$/;
const ISO_ZEIT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?$/;
const ISO_MINUIT = /^\d{4}-\d{2}-\d{2}T00:00(:00(\.0+)?)?Z$/;
// Un id engendré : un uuid, ou des segments séparés par « - » ou « _ », sans
// espace, avec des chiffres ET des lettres, assez long pour ne pas être un code
// métier (« s1-mwx32u80-8-oeucvl », « nx-1764140700000-ab12cd », « rid-… »).
const ID_WERT = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$|^(?=[^\s]{12,}$)(?=.*\d)(?=.*[a-z])[0-9a-z]+([-_][0-9a-z]+)+$/i;
// ------------------------------------------------------------
//  UN CARACTÈRE SUFFIT À DIRE QUE CE N'EST PAS UN ID (15.10.2026)
// ------------------------------------------------------------
//  `ID_WERT` ne décrit que des caractères de `[0-9A-Za-z_-]` : l'uuid est fait
//  de chiffres hexadécimaux et de traits, l'autre branche de `[0-9a-z]` sous
//  `/i` et de « - » ou « _ ». DONC un texte qui porte UN SEUL caractère hors de
//  cette classe ne peut matcher NI l'une NI l'autre. Ce pré-contrôle est
//  exactement équivalent, et il sort au premier caractère fautif.
//
//  POURQUOI IL EXISTE, mesuré sur le monde du 05.12. Ce monde porte des pièces
//  (`file:doku-*`) dont la donnée est une URL de données de 1,68 Mo :
//  « data:application/pdf;filename=generated.pdf;base64,JVBERi0xL… ». Le
//  deuxième « ^ » d'`ID_WERT` commence par `(?=[^\s]{12,}$)`, une anticipation
//  qui, pour échouer, doit PARCOURIR la chaîne entière : 1,68 million de pas
//  pour une réponse connue dès le « : » du quatrième caractère. La seule clef
//  `file:doku-y2ucblv` coûtait 84 ms par empreinte, et une empreinte se prenait
//  jusqu'à vingt fois par geste.
//
//  Rien du jugement ne change : `kanonisch` rend « <id> » pour exactement les
//  mêmes textes qu'avant. Garde : `banc-spielen.test.js` ④, le témoin contraire
//  d'un monde modifié.
// ------------------------------------------------------------
const PAS_ID = /[^0-9A-Za-z_-]/;
const istIdWert = (x) => !PAS_ID.test(x) && ID_WERT.test(x);
const istIdSchluessel = (k) => istIdWert(k) || /\d{10,}/.test(k);

/** La forme canonique d'une valeur : sans volatils, les tables par id rangées. */
export function kanonisch(x) {
  if (Array.isArray(x)) return x.map(kanonisch);
  if (x && typeof x === "object") {
    const keys = Object.keys(x);
    if (keys.length && keys.every(istIdSchluessel)) {
      return { "<ids>": keys.map((k) => kanonisch(x[k])).map((v) => JSON.stringify(v)).sort() };
    }
    const out = {};
    for (const k of keys.sort()) {
      if (VOLATIL.test(k)) continue;
      out[istIdSchluessel(k) ? "<id>" : k] = kanonisch(x[k]);
    }
    return out;
  }
  if (typeof x === "string") {
    // 05.11.2026 — UNE FRIST N'EST PAS UNE HORLOGE. Un champ date de l'écran
    // (`<input type="date">`, puis `new Date(v).toISOString()`) rend MINUIT
    // UTC pile : « 2026-12-03T00:00:00.000Z » est une échéance que l'homme a
    // choisie, pas l'heure d'une écriture. La rendre « <zeit> » rendait
    // aveugle toute porte qui change une Frist (todoOrganisation : 02.12 →
    // 03.12 jugé « le geste n'écrit rien », relevé du 26.11). Le banc joue
    // entre 18:00 et 23:59 à Berlin : aucune horloge d'écriture ne tombe sur
    // minuit UTC pile, la date reste donc juge et l'horloge reste volatile.
    if (ISO_MINUIT.test(x)) return x.slice(0, 10);
    if (ISO_ZEIT.test(x)) return "<zeit>";
    if (istIdWert(x)) return "<id>";
  }
  return x;
}

// ------------------------------------------------------------
//  UNE EMPREINTE NE SE RECALCULE PAS POUR LE MÊME ÉTAT (15.10.2026)
// ------------------------------------------------------------
//  Mesuré sur le monde du 05.12 (459 clefs, 30,2 Mo) : UNE empreinte coûte
//  288 ms, parce qu'elle met le monde entier en forme canonique puis le
//  sérialise, clef par clef, pièces et sauvegardes comprises.
//
//  Or `abweichung()` (pruefer.mjs:183) prend DEUX empreintes à chaque appel, et
//  les dix essais du Gate Sweep l'appellent chacun sur le MÊME `k.vor` ou le
//  MÊME `k.nach` — l'état d'avant et l'état d'après du geste, pris UNE fois
//  (spieler.mjs) et jamais modifiés ensuite. Le banc recalculait donc jusqu'à
//  vingt fois par geste une valeur qui ne pouvait pas avoir changé.
//
//  LA MÉMOIRE EST UNE `WeakMap` SUR L'OBJET D'ÉTAT, et elle est exacte parce
//  que `fussabdruck` est une fonction PURE de cet objet : deux appels sur le
//  même objet doivent rendre le même résultat, sinon c'est que quelqu'un a
//  modifié un état déjà pris, ce que ce banc n'a pas le droit de faire (relevé
//  avant d'écrire ceci : aucune écriture dans `.mem` de part et d'autre ;
//  `zustandSetzen` recopie, il ne touche pas sa source). Un monde MODIFIÉ est
//  un objet NEUF — `{ ...relu, mem: { ...relu.mem, … } }` — donc une entrée
//  neuve, et son empreinte diffère : c'est exactement ce que le témoin
//  contraire ④ de `banc-spielen.test.js` mesure.
//
//  `WeakMap` : l'empreinte meurt avec l'état, rien ne s'accumule d'un geste à
//  l'autre.
// ------------------------------------------------------------
const ABDRUECKE = new WeakMap();

// ------------------------------------------------------------
//  UNE VALEUR STRICTEMENT ÉGALE N'EST PAS REMISE EN FORME DEUX FOIS (24.12.2026, Z5)
// ------------------------------------------------------------
//  Un geste change une ou deux clefs sur 459 ; les autres valeurs de l'état suivant sont des COPIES de celles d'avant. On garde donc,
//  par clef, les dernières valeurs vues avec leur texte, et on ne reprend ce texte que si la nouvelle valeur est égale EN PROFONDEUR :
//  mêmes types, mêmes textes, mêmes clefs DANS LE MÊME ORDRE. `kanonisch` est une fonction pure : à valeur égale, texte égal. Toute
//  différence, et toute forme qui n'est ni un objet nu ni un tableau, repasse par le calcul entier. Les textes longs se partagent d'une
//  copie à l'autre (`tiefeKopie`) : les comparer ne coûte rien.
//  La valeur gardée est une copie À NOUS : modifier après coup un état déjà pris, même en profondeur, se voit ici.
//  Garde : banc-pruefer.test.js, « l'empreinte réutilisée ».
// ------------------------------------------------------------
const GESEHEN = new Map(), GESEHEN_JE_SCHLUESSEL = 4;
/** Égalité stricte en profondeur, ordre des clefs compris ; dans le doute : non. */
export function strenggleich(a, b) {
  if (Object.is(a, b)) return true;
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;
  if (Array.isArray(a)) {
    if (!Array.isArray(b) || a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) if (!strenggleich(a[i], b[i])) return false;
    return true;
  }
  const proto = Object.getPrototypeOf(a);
  if (proto !== Object.getPrototypeOf(b) || (proto !== Object.prototype && proto !== null)) return false;
  const ka = Object.keys(a), kb = Object.keys(b);
  if (ka.length !== kb.length) return false;
  for (let i = 0; i < ka.length; i++) if (ka[i] !== kb[i] || !strenggleich(a[ka[i]], b[kb[i]])) return false;
  return true;
}
function einmalJeWert(k, v, rechnen) {
  if (v === null || typeof v !== "object") return rechnen(v);
  let liste = GESEHEN.get(k);
  if (!liste) GESEHEN.set(k, liste = []);
  const i = liste.findIndex((e) => strenggleich(e.v, v));
  if (i > 0) liste.unshift(...liste.splice(i, 1));
  if (i < 0) { liste.unshift({ v: tiefeKopie(v), text: rechnen(v) }); liste.length = Math.min(liste.length, GESEHEN_JE_SCHLUESSEL); }
  return liste[0].text;
}
const kanonText = (v) => JSON.stringify(kanonisch(v));
const meldungenText = (l) => JSON.stringify(l.map((n) => kanonisch(n)).map((n) => JSON.stringify(n)).sort());

/** Le footprint d'un état : clef → forme canonique sérialisée (journaux exclus). */
export function fussabdruck(z) {
  if (z && typeof z === "object") {
    const deja = ABDRUECKE.get(z);
    if (deja) return { ...deja };   // une copie : l'appelant en retire des clefs
  }
  // ----------------------------------------------------------
  //  AMENDEMENT K2 (15.10.2026) : L'INVARIANT DEVIENT EXIGIBLE.
  // ----------------------------------------------------------
  //  La mémoire ci-dessus est juste TANT QUE personne ne modifie un état déjà
  //  pris. C'est vrai du code d'aujourd'hui — relevé des deux côtés — mais
  //  rien ne l'EXIGEAIT, et la panne qu'un oubli produirait est la pire de
  //  toutes. MESURÉ avant d'écrire ces lignes, sur leur version : un
  //  `z.mem[k] = …` après une première empreinte fait rendre l'empreinte
  //  PÉRIMÉE — le banc dit « rien n'a bougé » sur un monde qui a bougé.
  //  UN FAUX VERT SILENCIEUX, sur la garde même qui sert à les attraper.
  //
  //  Le gel de surface le rend BRUYANT : en module ESM, donc en mode strict,
  //  poser, remplacer ou retirer une clef de `mem` LÈVE au lieu de passer. Il
  //  est en O(clefs), gratuit devant les 288 ms que la mémoire économise.
  //
  //  CE QU'IL NE COUVRE PAS, et qui reste à la charge de l'appelant : une
  //  écriture EN PROFONDEUR dans une valeur (`z.mem[k].champ = …`). Geler en
  //  profondeur coûterait ce que ce correctif vient de gagner. Le gel attrape
  //  le chemin réaliste — poser ou remplacer une clef du monde — et le dit.
  if (z && typeof z === "object" && z.mem && typeof z.mem === "object") Object.freeze(z.mem);
  const out = {};
  // 18.10.2026 · train 4 — LES CLEFS DE MAGASIN FRAPPÉES À L'EXÉCUTION se
  // comparent par GROUPE, comme `kanonisch` le fait déjà pour les tables
  // rangées par id. Un artefact (`file:doku-4cfhgqw`, `foto:…`) naît sous une
  // clef tirée au sort : deux mondes au MÊME contenu portaient deux clefs
  // différentes, et DOUBLE CLICK accusait six portes de dokumentation d'un
  // doublon que personne ne pouvait voir (« file:doku-A : {…} → absent ;
  // file:doku-B : absent → {…} »). Le groupe garde tout son tranchant : un
  // fichier EN PLUS (vrai doublon) rend deux contenus contre un, un fichier
  // CHANGÉ rend des contenus inégaux — seule la loterie du nom s'éteint.
  const gruppen = new Map();
  for (const [k, v] of Object.entries(z.mem || {})) {
    if (JOURNAL.test(k)) continue;
    const m = /^([a-z]+):(.+)$/i.exec(k);
    if (m && istIdSchluessel(m[2])) {
      if (!gruppen.has(m[1])) gruppen.set(m[1], []);
      gruppen.get(m[1]).push(einmalJeWert(k, v, kanonText));
      continue;
    }
    out[k] = einmalJeWert(k, v, kanonText);
  }
  for (const [präfix, liste] of gruppen) out[`${präfix}:<ids>`] = JSON.stringify(liste.sort());
  out["<meldungen>"] = einmalJeWert("<meldungen>", z.meldungen || [], meldungenText);
  if (z && typeof z === "object") ABDRUECKE.set(z, { ...out });
  return out;
}

/** Les clefs où deux footprints diffèrent (liste vide = mondes égaux). */
export function unterschiede(a, b) {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  return [...keys].filter((k) => a[k] !== b[k]).sort();
}

/** Les entrées de journal apparues entre deux états. */
export function neueJournalEintraege(vor, nach) {
  const alt = new Set(((vor.mem && vor.mem["state:eventlog"]) || []).map((e) => e && e.id));
  return ((nach.mem && nach.mem["state:eventlog"]) || []).filter((e) => e && !alt.has(e.id));
}

// ------------------------------------------------------------
//  CORRECTIF ⑤ · 15.10.2026 — UNE CLOCHE QUI RESONNE SOUS LE MÊME
//  IDENTIFIANT SONNE QUAND MÊME. (Question de D1, par COORD, sur les avis
//  comptés en absolu ; mesurée ici dans l'autre sens.)
//
//  LE FAIT, LU À LA SOURCE. `sende` DONNE UN SENS À L'IDENTIFIANT FOURNI :
//  réémis à l'identique, l'avis d'origine est rendu tel quel avec sa date
//  (`meldungUnveraendert`, notifications/repository.js:280) ; réémis AVEC UN
//  AUTRE CONTENU, l'ancien est RETIRÉ et le neuf prend sa place sous le même
//  id (repository.js:282-284). Et la maison réutilise ces identifiants
//  exprès : `ln-erwartung:<sid>:<rôle>` est l'id de la cloche de
//  `erwartungBestaetigen` ET de celle de `erwartungZuruecknehmen`
//  (ln/postfachRepository.js:315 et :359) — une seule cloche par Schicht et
//  par rôle, qui porte la dernière décision.
//
//  CE QUE MON COMPTE PAR ID SEUL DISAIT ALORS, ET QUI ÉTAIT FAUX. Le
//  28.11, `erwartungZuruecknehmen` a sonné chez les cinq profils de la vue
//  ln — le titre est passé de « Erwartung bestätigt » à « Erwartung
//  zurückgenommen » — et mon relevé a écrit « aucun avis n'est parti ».
//  C'est une FAUSSE ACCUSATION de mon instrument, de la famille de toutes
//  celles de ce lot : une mesure prise sur la mauvaise clef.
//  ET LE MÊME TROU VERDIT DANS L'AUTRE SENS : sous N0 (« aucun avis ne
//  part »), une porte qui REMPLACE une cloche passait pour muette.
//
//  LA RÈGLE, DONC : un avis est PARTI si son id est neuf, OU si l'entrée
//  rangée sous cet id n'est plus la même. La seconde moitié est exacte
//  parce que `sende` ne touche à rien quand le contenu est inchangé : ce
//  qui a bougé a été réémis.
// ------------------------------------------------------------

//  AFFINÉ LE 15.10.2026, SUR UNE REMARQUE DE D2 RELAYÉE PAR LA COORDINATION,
//  ET C'EST LA BONNE FAÇON DE LE DIRE : « un instrument qui définit un mot
//  autrement que le programme qu'il mesure ne mesure pas ce programme ».
//  Ma première version comparait les avis par une forme À MOI. Or l'app a
//  DÉJÀ sa définition, exportée pour cela : `meldungUnveraendert`
//  (notifications/repository.js:319), et c'est elle que `sende` consulte
//  pour trancher entre GARDER l'entrée d'origine et la REMPLACER (:277-285).
//  Elle nomme aussi ce qu'elle ignore — `created_at`, et rien d'autre.
//  Le banc emploie donc la fonction de la maison, et non une imitation : si
//  la maison change d'avis sur ce qu'est « le même avis », le banc suit sans
//  que personne ait à s'en souvenir.

/** Les avis apparus OU réémis entre deux états. Un avis réémis sous un id
 *  déjà présent porte `wieder: true` : la cloche a sonné, et le relevé dit
 *  laquelle des deux façons. */
// 18.10.2026 · train 4 — LA MARQUE DU LECTEUR N'EST PAS UNE ÉMISSION. Mesuré
// sur notificationsRepository.markAlleGelesen : « N0 affirmé, mais 66 avis
// partent », tous `wieder: true` — c'étaient les 66 `gelesen_am` que `list()`
// fond dans l'objet, posés par celui qui LIT, pas par une porte qui sonne.
// `meldungUnveraendert` sert `sende` (garder ou remplacer une réémission) et
// n'a jamais eu à trancher cette question-là ; ici on la tranche : les champs
// du lecteur (gelesen_am, bestaetigt_am, erinnerung_am) sortent de la
// comparaison. La `deadline`, elle, RESTE comparée : un rappel différé qui
// ré-émerge non lu est une vraie réémission, et il continue de compter.
const LESERMARKEN = ["gelesen_am", "bestaetigt_am", "erinnerung_am"];
const ohneLesermarken = (n) => {
  const o = { ...n };
  for (const k of LESERMARKEN) delete o[k];
  return o;
};
export function neueMeldungen(vor, nach) {
  const alt = new Map((vor.meldungen || []).filter(Boolean).map((n) => [n.id, n]));
  const raus = [];
  for (const n of nach.meldungen || []) {
    if (!n) continue;
    const avant = alt.get(n.id);
    if (avant === undefined) { raus.push(n); continue; }
    if (!meldungUnveraendert(ohneLesermarken(avant), ohneLesermarken(n))) raus.push({ ...n, wieder: true });
  }
  return raus;
}
