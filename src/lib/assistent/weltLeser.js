// ============================================================
//  K3/fn-assistent — LE LECTEUR PARESSEUX DES SOURCES ASYNCHRONES.
//
//  `frageStellen` est synchrone, et deux faits de la procédure « Monatsabschluss »
//  vivent dans des dépôts asynchrones : les Zeitbefunde et les clôtures de mois.
//  L'hôte (App.jsx, grand écran) pose les DÉPÔTS dans `welt` (`zeitbefundeQuelle`,
//  `abschluesseQuelle`) ; ce fichier les lit UNE fois, à la première question, et
//  tient le résultat en cache (30 s).
//
//  Trois états, JAMAIS un faux :
//   · `bereit`        — la lecture est arrivée : la liste (peut être vide, c'est un fait) ;
//   · `wird_gelesen`  — lancée, pas revenue : la valeur est `null`, l'étape reste
//                       « nicht geprüft » et la réponse dit de redemander ;
//   · `fehlt`         — la lecture a échoué ou la source n'existe pas : `null`.
//
//  LECTURE SEULE : seule la méthode `list()` est appelée, jamais une autre ;
//  le dépôt n'est jamais écrit, et le cache vit dans ce module, pas sur le dépôt.
// ============================================================
const FRISCH_MS = 30000;
const cache = new WeakMap();   // dépôt → { t, stand, daten }

function lesen(quelle, jetzt) {
  if (!quelle || typeof quelle.list !== "function") return { stand: "fehlt", daten: null };
  const c = cache.get(quelle);
  if (c && c.stand !== "wird_gelesen" && jetzt - c.t <= FRISCH_MS) return { stand: c.stand, daten: c.daten };
  if (c && c.stand === "wird_gelesen") return { stand: "wird_gelesen", daten: null };
  const neu = { t: jetzt, stand: "wird_gelesen", daten: null };
  cache.set(quelle, neu);
  let p;
  try { p = Promise.resolve(quelle.list()); } catch { p = Promise.reject(new Error("list")); }
  p.then((d) => { neu.t = Date.now(); neu.stand = "bereit"; neu.daten = d; },
    () => { neu.t = Date.now(); neu.stand = "fehlt"; neu.daten = null; });
  return { stand: "wird_gelesen", daten: null };
}

/** Les Zeitbefunde : un tableau d'enregistrements, ou `null` (non lu). */
export function zeitbefundeLesen(welt, jetzt = Date.now()) {
  if (welt && Array.isArray(welt.zeitbefunde)) return { stand: "bereit", daten: welt.zeitbefunde };
  const r = lesen(welt && welt.zeitbefundeQuelle, jetzt);
  if (r.stand !== "bereit") return { stand: r.stand, daten: null };
  const d = r.daten;
  const liste = Array.isArray(d) ? d : (d && typeof d === "object" ? Object.values(d) : null);
  return { stand: liste ? "bereit" : "fehlt", daten: liste };
}

/** Les clôtures : la carte mois → enregistrement, ou `null` (non lue). */
export function abschluesseLesen(welt, jetzt = Date.now()) {
  if (welt && welt.abschluesse && typeof welt.abschluesse === "object") return { stand: "bereit", daten: welt.abschluesse };
  const r = lesen(welt && welt.abschluesseQuelle, jetzt);
  if (r.stand !== "bereit") return { stand: r.stand, daten: null };
  return r.daten && typeof r.daten === "object" && !Array.isArray(r.daten)
    ? { stand: "bereit", daten: r.daten } : { stand: "fehlt", daten: null };
}

/** Pour les bancs : vider le cache. */
export function leserLeeren(quelle) { cache.delete(quelle); }
