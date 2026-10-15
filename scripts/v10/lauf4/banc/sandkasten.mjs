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

const kopie = (x) => (x === undefined ? undefined : structuredClone(x));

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
const istIdSchluessel = (k) => ID_WERT.test(k) || /\d{10,}/.test(k);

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
    if (ID_WERT.test(x)) return "<id>";
  }
  return x;
}

/** Le footprint d'un état : clef → forme canonique sérialisée (journaux exclus). */
export function fussabdruck(z) {
  const out = {};
  for (const [k, v] of Object.entries(z.mem || {})) {
    if (JOURNAL.test(k)) continue;
    out[k] = JSON.stringify(kanonisch(v));
  }
  out["<meldungen>"] = JSON.stringify((z.meldungen || []).map((n) => kanonisch(n)).map((n) => JSON.stringify(n)).sort());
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

/** La forme JUGÉE d'un avis : tout ce que `sende` range sous son id. */
const avisForm = (n) => JSON.stringify(Object.keys(n || {}).sort().map((k) => [k, n[k]]));

/** Les avis apparus OU réémis entre deux états. Un avis réémis sous un id
 *  déjà présent porte `wieder: true` : la cloche a sonné, et le relevé dit
 *  laquelle des deux façons. */
export function neueMeldungen(vor, nach) {
  const alt = new Map((vor.meldungen || []).filter(Boolean).map((n) => [n.id, avisForm(n)]));
  const raus = [];
  for (const n of nach.meldungen || []) {
    if (!n) continue;
    if (!alt.has(n.id)) { raus.push(n); continue; }
    if (alt.get(n.id) !== avisForm(n)) raus.push({ ...n, wieder: true });
  }
  return raus;
}
