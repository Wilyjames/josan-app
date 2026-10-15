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
import { notificationsRepository, _resetDemo } from "../../../../src/modules/notifications/repository.js";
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
  const c = structuredClone(x); vu.set(x, c); return c;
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
export async function zustandSetzen(z) {
  const wochen = new Set([...Object.keys(MEM), ...Object.keys(z.mem || {})]
    .filter((k) => k.startsWith("plan:week:")).map((k) => k.slice("plan:week:".length)));
  for (const k of Object.keys(MEM)) delete MEM[k];
  Object.assign(MEM, kopie(z.mem));
  setDemo(true);
  setGlobalDemo(false);
  setVerlaufAkteur(null);
  setSchreibRechteAktuell(null);
  lohnsaetzeVergessen();
  await torenNeuSetzen();
  _resetDemo();
  const gesaet = await notificationsRepository.meldungenVomTyp(null);
  await notificationsRepository.zurueckziehenAlle(gesaet.map((n) => n.id));
  if (z.meldungen && z.meldungen.length) await notificationsRepository.sendeAlle(kopie(z.meldungen));
  // LA BASE DE LA FUSION DU PLAN vit hors de MEM (`_basis`, planung.js:640,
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

/** Le footprint d'un état : clef → forme canonique sérialisée (journaux exclus). */
export function fussabdruck(z) {
  if (z && typeof z === "object") {
    const deja = ABDRUECKE.get(z);
    if (deja) return { ...deja };   // une copie : l'appelant en retire des clefs
  }
  const out = {};
  for (const [k, v] of Object.entries(z.mem || {})) {
    if (JOURNAL.test(k)) continue;
    out[k] = JSON.stringify(kanonisch(v));
  }
  out["<meldungen>"] = JSON.stringify((z.meldungen || []).map((n) => kanonisch(n)).map((n) => JSON.stringify(n)).sort());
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

/** Les avis apparus entre deux états. */
export function neueMeldungen(vor, nach) {
  const alt = new Set((vor.meldungen || []).map((n) => n && n.id));
  return (nach.meldungen || []).filter((n) => n && !alt.has(n.id));
}
