// ============================================================
//  ZWILLING · LA BASE DU RÉSEAU — les sources normalisées et `netzBauen` (extrait d'ablaufNetz.js, 28.11).
//  SANS AUCUN IMPORT : ce fichier se charge tel quel dans une fonction edge (Deno), sans React, sans Vite,
//  sans magasin, sans module de paie (condition a de M3, bus netz). ablaufNetz.js le réexporte à l'identique.
// ============================================================
const text = (v) => (v == null ? "" : String(v).trim());
const liste = (v) => (Array.isArray(v) ? v.filter(Boolean) : []);
const istObjekt = (v) => !!v && typeof v === "object" && !Array.isArray(v);

/** Les sources que le réseau lit. Chacune peut manquer (`null`) : elle est alors nommée, jamais devinée. */
export const NETZ_QUELLEN = Object.freeze(["funktionen", "aufgaben", "ablaeufe", "signalRegeln", "ketten", "verknuepfungen"]);

/** Les sortes de nœuds. */
export const KNOTEN = Object.freeze({
  FUNKTION: "funktion", AUFGABE: "aufgabe", ABLAUF: "ablauf", SCHRITT: "schritt", SIGNAL: "signal", KETTE: "kette",
});

/**
 * Les sortes de liens. Les trois premiers sont LUS dans les sources ; les deux derniers sont DÉCLARÉS
 * (`verknuepfungen`) et ne servent qu'à lire et simuler (P5).
 *  · traegt     funktion → aufgabe          la fonction porte cette Aufgabe (Stamm)
 *  · fuehrt     signal → funktion/aufgabe   la règle du signal (SIGNAL_VORSCHLAEGE)
 *  · schritt    ablauf → schritt → funktion l'étape n de l'Ablauf, portée par la fonction
 *  · startet    signal → ablauf             ce signal PROPOSE de démarrer cet Ablauf
 *  · meldet     ablauf (fin) → signal       la fin de cet Ablauf produit ce signal
 *  · ergaenzt   ablauf → kette              l'Ablauf complète une chaîne du code (« Ergänzung zur Kette »)
 */
export const KANTE = Object.freeze({
  TRAEGT: "traegt", FUEHRT: "fuehrt", SCHRITT: "schritt", STARTET: "startet", MELDET: "meldet", ERGAENZT: "ergaenzt",
});
export const VERKNUEPFUNG_ARTEN = Object.freeze([KANTE.STARTET, KANTE.MELDET, KANTE.ERGAENZT]);

// ------------------------------------------------------------
//  1. LE RÉSEAU
// ------------------------------------------------------------

function normFunktion(f) {
  if (!istObjekt(f) || !text(f.id)) return null;
  return { id: text(f.id), name: text(f.name) || text(f.id), abteilung: text(f.abteilung_id || f.abteilung) || null,
    position: Number.isFinite(Number(f.position)) ? Number(f.position) : null,
    archiviert: !!(f.archiviert || f.archiviert_am) };
}
const TAG_RE = /^\d{4}-\d{2}-\d{2}$/;
/**
 * Une Aufgabe est INACTIVE au jour `stichtag` si elle est archivée, si son `gueltig_bis` est PASSÉ (strictement
 * avant le jour : elle vaut encore le jour même, comme le filtre du serveur « gueltig_bis null ou ≥ aujourd'hui »)
 * ou si son `gueltig_ab` n'est pas encore atteint. Sans `stichtag`, les bornes de validité ne sont PAS jugées
 * (aucune horloge ici) : seule l'archive compte, et `gueltigkeit_beurteilt` le dit.
 * (Coordinateur zwab, 28.11 : 6 Aufgaben de la prod ont un `gueltig_bis` futur — des fins programmées, pas des archives.)
 */
function normAufgabe(a, stichtag) {
  if (!istObjekt(a) || !text(a.funktion_id) || !text(a.titel)) return null;
  const bis = text(a.gueltig_bis).slice(0, 10);
  const ab = text(a.gueltig_ab).slice(0, 10);
  const tag = TAG_RE.test(text(stichtag)) ? text(stichtag) : null;
  const vorbei = !!tag && TAG_RE.test(bis) && bis < tag;
  const nochNicht = !!tag && TAG_RE.test(ab) && ab > tag;
  return { id: text(a.id) || `${text(a.funktion_id)}|${text(a.titel)}`, funktion_id: text(a.funktion_id), titel: text(a.titel),
    gueltig_ab: ab || null, gueltig_bis: bis || null, gueltigkeit_beurteilt: !!tag,
    archiviert: !!(a.archiviert || a.archiviert_am) || vorbei || nochNicht };
}
function normAblauf(a) {
  if (!istObjekt(a) || !text(a.id)) return null;
  const schritte = liste(a.schritte).map((s, i) => ({ nr: Number(s.nr) || i + 1, funktion_id: text(s.funktion_id),
    titel: text(s.titel), frist_werktage: Math.max(0, Math.floor(Number(s.frist_werktage) || 0)),
    aufgabe_id: text(s.aufgabe_id) || null }));   // l'ancre de l'étape (verdrahtung.js) ; absente aujourd'hui en prod
  return { id: text(a.id), name: text(a.name) || text(a.id), version: Number(a.version) || 1, schritte,
    archiviert: !!(a.archiviert || a.archiviert_am) };
}
function normRegel(r) {
  if (!istObjekt(r) || !text(r.typ)) return null;
  return { typ: text(r.typ), funktion_id: text(r.funktion_id) || null, aufgabe: text(r.aufgabe) || null, quelle: text(r.quelle) || null };
}
function normKette(k) {
  if (!istObjekt(k) || !text(k.code)) return null;
  return { code: text(k.code), schritte: liste(k.schritte).map((s) => text(s.code || s)).filter(Boolean) };
}
function normVerknuepfung(v) {
  if (!istObjekt(v) || !VERKNUEPFUNG_ARTEN.includes(text(v.art))) return null;
  return { art: text(v.art), von: text(v.von), nach: text(v.nach), notiz: text(v.notiz) || null };
}

const lesen = (q, name, norm) => (Array.isArray(q && q[name]) ? q[name].map(norm).filter(Boolean) : null);

/**
 * Le réseau à partir des sources. Rien n'est inventé : une source absente reste `null` et entre dans
 * `nichtGelesen`. Les objets archivés sont gardés (marqués) : on doit pouvoir dire « étape d'une fonction
 * archivée » au lieu de la taire. `stichtag` (AAAA-MM-JJ, Berlin) est le jour auquel on juge la validité des
 * Aufgaben ; il est toujours PASSÉ par l'appelant, jamais lu ici.
 */
export function netzBauen(quellen = {}, { stichtag = null } = {}) {
  const q = istObjekt(quellen) ? quellen : {};
  const tag = TAG_RE.test(text(stichtag)) ? text(stichtag) : null;
  const funktionen = lesen(q, "funktionen", normFunktion);
  const aufgaben = Array.isArray(q.aufgaben) ? q.aufgaben.map((a) => normAufgabe(a, tag)).filter(Boolean) : null;
  const ablaeufe = lesen(q, "ablaeufe", normAblauf);
  const signalRegeln = lesen(q, "signalRegeln", normRegel);
  const ketten = lesen(q, "ketten", normKette);
  const verknuepfungen = lesen(q, "verknuepfungen", normVerknuepfung);
  const nichtGelesen = NETZ_QUELLEN.filter((n) => !Array.isArray(q[n]));

  const kanten = [];
  for (const a of aufgaben || []) kanten.push({ art: KANTE.TRAEGT, von: a.funktion_id, nach: a.id });
  for (const r of signalRegeln || []) if (r.funktion_id) kanten.push({ art: KANTE.FUEHRT, von: r.typ, nach: r.funktion_id, aufgabe: r.aufgabe });
  for (const a of ablaeufe || []) for (const s of a.schritte) kanten.push({ art: KANTE.SCHRITT, von: a.id, nach: s.funktion_id, nr: s.nr });
  for (const v of verknuepfungen || []) kanten.push({ ...v });

  return Object.freeze({ funktionen, aufgaben, ablaeufe, signalRegeln, ketten, verknuepfungen, kanten, nichtGelesen, stichtag: tag });
}

