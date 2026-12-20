// ============================================================
//  V2 · MODELL · entscheidung.js (fenêtre V2, Lot F5, 18.12.2026) — CE QUI MANQUE ENCORE POUR DÉCIDER.
//  Concept V2 : 4.1 (« Distinguer une cause avérée, une dépendance et une simple coïncidence temporelle » ; « distinguer
//  l'inédit de l'habituel encore non résolu »), 6.3 (gain combiné : « indique la dernière condition à lever »), 6.6 (expliquer
//  le reliquat : « Ne jamais forcer la somme par ajustement arbitraire »), 7.4 (« Ne pas considérer une personne sans réponse
//  comme disponible avec certitude. Afficher l'effet de son acceptation et celui de son refus »), 7.5 (« une borne sur le
//  manque si elle est établie et la raison de l'arrêt »), 7.7 (« La proposition la plus utile peut être la demande
//  d'information qui départagera réellement les solutions »), 5.3 (« Un déplacement de bloc, une duplication ou une
//  correction ne doivent pas faire disparaître l'historique »).
//  Étude V2·1 : E1-100, 103, 190, 215, 232, 268, 281, 303.
//
//  Fonctions d'aide, toutes pures : elles reçoivent le calcul à refaire (`rechne`, `rang`) et ne lisent rien d'autre.
//  PUR : importe seulement dossier/graph.js (lui-même pur).
// ============================================================
import { graphBauen, abhaengigkeiten } from "../dossier/graph.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
const istObjekt = (o) => !!o && typeof o === "object" && !Array.isArray(o);
const stabil = (x) => {
  if (x === undefined) return "null";
  if (x === null || typeof x !== "object") return JSON.stringify(x);
  if (Array.isArray(x)) return `[${x.map(stabil).join(",")}]`;
  return `{${Object.keys(x).filter((k) => x[k] !== undefined).sort().map((k) => `${JSON.stringify(k)}:${stabil(x[k])}`).join(",")}}`;
};

// ------------------------------------------------------------
//  1. La dernière condition à lever (6.3, E1-215) — sur la sortie de zeit/zahlen.js gewinnKombiniert
// ------------------------------------------------------------
/**
 * @param kombiniert  sortie de gewinnKombiniert (`beste.aktionen`)
 * @param erledigt    actions déjà levées
 * @returns { aktion, offen: [aktion], text } — une seule action restante = la dernière condition ; null sans combinaison
 */
export function letzteBedingung(kombiniert, erledigt = []) {
  const beste = kombiniert && kombiniert.beste;
  if (!beste || !Array.isArray(beste.aktionen) || !beste.aktionen.length) return null;
  const fertig = new Set((Array.isArray(erledigt) ? erledigt : []).map(txt));
  const offen = beste.aktionen.filter((a) => !fertig.has(txt(a)));
  if (!offen.length) return { aktion: null, offen, text: "Alle Bedingungen der besten Kombination sind erfüllt." };
  if (offen.length === 1) return { aktion: offen[0], offen, text: `Letzte Bedingung: ${offen[0]}` };
  return { aktion: null, offen, text: `Noch ${offen.length} Bedingungen offen: ${offen.join(", ")}` };
}

// ------------------------------------------------------------
//  2. « Wenn ja / wenn nein » pour chaque candidat incertain (7.4, E1-268)
// ------------------------------------------------------------
/**
 * @param rechne    (annahmen: { [kandidatId]: true|false }) → résultat (n'importe quelle forme, comparée par contenu)
 * @param unsichere [kandidatId]
 * @param basis     annahmen déjà fixées
 * @returns [{ kandidat, wennJa, wennNein, entscheidet }] — `entscheidet` : la réponse change le résultat
 */
export function wennJaWennNein(rechne, unsichere = [], basis = {}) {
  return [...new Set((Array.isArray(unsichere) ? unsichere : []).map(txt).filter(Boolean))].sort().map((k) => {
    const wennJa = rechne({ ...basis, [k]: true }), wennNein = rechne({ ...basis, [k]: false });
    return { kandidat: k, wennJa, wennNein, entscheidet: stabil(wennJa) !== stabil(wennNein) };
  });
}

// ------------------------------------------------------------
//  3. Une borne sur le manque (7.5, E1-281) — Hall : un ensemble de postes simultanés ne peut recevoir plus de
//     personnes distinctes qu'il n'a de candidats communs
// ------------------------------------------------------------
/**
 * @param posten [{ key, funktion, kandidaten: [ressourceId] }] — postes qui se recouvrent tous dans le temps
 * @returns { mindestensOffen, begruendung } — borne ÉTABLIE (jamais une estimation) ; 0 → aucune borne utile
 *  Ensembles essayés : chaque fonction, chaque paire de fonctions, tous les postes ; le plus fort est gardé.
 */
export function mangelSchranke(posten = []) {
  const l = (Array.isArray(posten) ? posten : []).filter((p) => istObjekt(p) && txt(p.key));
  const funktionen = [...new Set(l.map((p) => txt(p.funktion)))].sort();
  const gruppen = [...funktionen.map((f) => [f]), ...funktionen.flatMap((f, i) => funktionen.slice(i + 1).map((g) => [f, g]))];
  if (funktionen.length > 2) gruppen.push(funktionen);
  let best = { mindestensOffen: 0, begruendung: null };
  for (const g of gruppen) {
    const s = l.filter((p) => g.includes(txt(p.funktion)));
    const n = new Set(s.flatMap((p) => (Array.isArray(p.kandidaten) ? p.kandidaten.map(txt) : [])));
    const d = s.length - n.size;
    if (d > best.mindestensOffen) best = { mindestensOffen: d, begruendung: `${s.length} Posten (${g.join(", ")}) gleichzeitig, nur ${n.size} geeignete ${n.size === 1 ? "Person" : "Personen"}` };
  }
  return best;
}

/** La raison de l'arrêt d'une recherche, en allemand (7.5 : « l'échec d'une tentative ne démontre aucune impossibilité »). */
export function abbruchText({ vollstaendig, knoten = null, grenze = null } = {}) {
  if (vollstaendig !== false) return "Suche vollständig";
  return `Suche nach ${knoten == null ? "?" : knoten} Schritten abgebrochen${grenze != null ? ` (Grenze ${grenze})` : ""} – keine Unmöglichkeit bewiesen`;
}

// ------------------------------------------------------------
//  4. L'information qui départage les variantes (7.7, E1-303)
// ------------------------------------------------------------
/**
 * @param rang       (annahmen) → identifiant de la meilleure variante sous ces hypothèses
 * @param unbekannte [{ id, frage, werte: [w1, w2, …] }]
 * @returns [{ id, frage, entscheidet, beste: { [wert]: varianteId } }] — d'abord celles qui changent la meilleure variante
 */
export function entscheidendeInformation(rang, unbekannte = [], basis = {}) {
  const out = (Array.isArray(unbekannte) ? unbekannte : []).filter((u) => istObjekt(u) && txt(u.id) && Array.isArray(u.werte) && u.werte.length > 1).map((u) => {
    const beste = {};
    for (const w of u.werte) beste[String(w)] = rang({ ...basis, [txt(u.id)]: w });
    const verschiedene = new Set(Object.values(beste).map(stabil)).size;
    return { id: txt(u.id), frage: txt(u.frage), entscheidet: verschiedene > 1, beste };
  });
  return out.sort((a, b) => Number(b.entscheidet) - Number(a.entscheidet) || a.id.localeCompare(b.id));
}

// ------------------------------------------------------------
//  5. Cause, dépendance ou coïncidence (4.1, E1-100) — sur le graphe des relations du dossier
// ------------------------------------------------------------
export const ZUSAMMENHANG = Object.freeze(["ursache", "abhaengigkeit", "koinzidenz", "kein_zusammenhang", "unbekannt"]);
export const ZUSAMMENHANG_TEXT = Object.freeze({
  ursache: "belegte Ursache", abhaengigkeit: "gemeinsame Abhängigkeit", koinzidenz: "nur zeitlich zusammen",
  kein_zusammenhang: "kein Zusammenhang", unbekannt: "nicht bewertbar",
});
/**
 * @param beziehungen  relations du dossier (dossier/beziehung.js)
 * @param a, b         nœuds « art:id » (ex. l'événement et le symptôme)
 * @param o.zeitA, o.zeitB  segments des deux faits (pour la coïncidence)
 *  · cause : b est atteint depuis a en suivant les relations (ou l'inverse) — le chemin est rendu ;
 *  · dépendance : a et b dépendent d'un même nœud ;
 *  · coïncidence : seulement le même moment ; sinon aucun lien.
 */
export function zusammenhang(beziehungen = [], a, b, { zeitA = null, zeitB = null } = {}) {
  if (!txt(a) || !txt(b)) return { art: "unbekannt", text: ZUSAMMENHANG_TEXT.unbekannt, pfad: null, gemeinsam: [] };
  const g = graphBauen(Array.isArray(beziehungen) ? beziehungen : []);
  const vonA = abhaengigkeiten(g, a, { richtung: "vor" }), vonB = abhaengigkeiten(g, b, { richtung: "vor" });
  if (vonA.erreicht.includes(b)) return { art: "ursache", text: ZUSAMMENHANG_TEXT.ursache, pfad: (vonA.pfade[b] || [])[0] || null, gemeinsam: [] };
  if (vonB.erreicht.includes(a)) return { art: "ursache", text: ZUSAMMENHANG_TEXT.ursache, pfad: (vonB.pfade[a] || [])[0] || null, gemeinsam: [] };
  const rA = new Set(abhaengigkeiten(g, a, { richtung: "rueck" }).erreicht.concat(vonA.erreicht));
  const gemeinsam = [...new Set(abhaengigkeiten(g, b, { richtung: "rueck" }).erreicht.concat(vonB.erreicht))].filter((k) => rA.has(k) && k !== a && k !== b).sort();
  if (gemeinsam.length) return { art: "abhaengigkeit", text: ZUSAMMENHANG_TEXT.abhaengigkeit, pfad: null, gemeinsam };
  const zusammen = zeitA && zeitB && Number.isInteger(zeitA.von) && Number.isInteger(zeitB.von) && zeitA.von < zeitB.bis && zeitB.von < zeitA.bis;
  return zusammen ? { art: "koinzidenz", text: ZUSAMMENHANG_TEXT.koinzidenz, pfad: null, gemeinsam: [] }
    : { art: "kein_zusammenhang", text: ZUSAMMENHANG_TEXT.kein_zusammenhang, pfad: null, gemeinsam: [] };
}

// ------------------------------------------------------------
//  6. L'inédit et l'habituel encore non résolu (4.1, E1-103)
// ------------------------------------------------------------
/**
 * @param ereignisse [{ id, art, objekt, zeit: minute, geloest?: bool }]
 * @param o.fensterMin  la fenêtre de mémoire (l'appelant la fixe) ; o.jetzt
 * @returns [{ signatur, art, objekt, anzahl, offen, einstufung: "neu" | "wiederkehrend", ids }]
 */
export function wiederkehr(ereignisse = [], { fensterMin = null, jetzt = null } = {}) {
  const l = (Array.isArray(ereignisse) ? ereignisse : []).filter((e) => istObjekt(e) && txt(e.art) && Number.isInteger(e.zeit)
    && (!Number.isInteger(fensterMin) || !Number.isInteger(jetzt) || (e.zeit <= jetzt && jetzt - e.zeit <= fensterMin)));
  const m = new Map();
  for (const e of l) {
    const s = `${txt(e.art)}|${txt(e.objekt)}`;
    if (!m.has(s)) m.set(s, { signatur: s, art: txt(e.art), objekt: txt(e.objekt), anzahl: 0, offen: 0, ids: [] });
    const x = m.get(s); x.anzahl += 1; if (e.geloest !== true) x.offen += 1; x.ids.push(txt(e.id));
  }
  return [...m.values()].map((x) => ({ ...x, ids: x.ids.sort(), einstufung: x.anzahl > 1 ? "wiederkehrend" : "neu" }))
    .sort((a, b) => b.offen - a.offen || a.signatur.localeCompare(b.signatur));
}

// ------------------------------------------------------------
//  7. Expliquer le reliquat sans forcer la somme (6.6, E1-232)
// ------------------------------------------------------------
export const REST_GRUENDE = Object.freeze({
  SPAETE_KORREKTUR: "späte Korrektur", ANDERES_FENSTER: "anderes Zeitfenster", AUSGESCHLOSSEN: "Zustand ausgeschlossen",
  OHNE_IDENTITAET: "ohne Schicht-Kennung", UNERKLAERT: "nicht erklärt",
});
/**
 * a, b : { name, fenster, stand: minute (heure de lecture), schichten: [{ id, stunden, beginn, korrigiertAm?, zustand? }],
 *          ausgeschlossen?: [zustand] }
 * @returns { gemeinsam, gruende: { [grund]: { stunden, ids } }, rundung, text } — les heures « propres » à chaque lecture
 *  sont ventilées par motif ; ce qui reste sans motif est « nicht erklärt », jamais réparti.
 */
export function restErklaeren(a, b) {
  const R1 = (x) => Math.round(x * 10) / 10;
  const map = (x) => new Map((x.schichten || []).filter((s) => txt(s.id)).map((s) => [txt(s.id), s]));
  const A = map(a), B = map(b);
  const gruende = Object.fromEntries(Object.keys(REST_GRUENDE).map((k) => [k, { stunden: 0, ids: [] }]));
  const add = (k, s) => { gruende[k].stunden = R1(gruende[k].stunden + Number(s.stunden || 0)); gruende[k].ids.push(txt(s.id) || "?"); };
  const innen = (f, t) => f && Number.isInteger(t) && t >= f.von && t < f.bis;
  for (const [x, y, X] of [[A, B, a], [B, A, b]]) {
    const anderer = X === a ? b : a;
    for (const [id, s] of x) {
      if (y.has(id)) continue;
      if (Number.isInteger(s.korrigiertAm) && Number.isInteger(anderer.stand) && s.korrigiertAm > anderer.stand) add("SPAETE_KORREKTUR", s);
      else if (Number.isInteger(s.beginn) && !innen(anderer.fenster, s.beginn)) add("ANDERES_FENSTER", s);
      else if (txt(s.zustand) && (anderer.ausgeschlossen || []).map(txt).includes(txt(s.zustand))) add("AUSGESCHLOSSEN", s);
      else add("UNERKLAERT", s);
    }
  }
  for (const s of [...(a.schichten || []), ...(b.schichten || [])].filter((s) => !txt(s.id))) add("OHNE_IDENTITAET", s);
  const gemeinsam = [...A.keys()].filter((k) => B.has(k)).sort();
  const rundung = R1(gemeinsam.reduce((s, k) => s + Number(A.get(k).stunden || 0) - Number(B.get(k).stunden || 0), 0));
  const teile = Object.entries(gruende).filter(([, v]) => v.ids.length).map(([k, v]) => `${REST_GRUENDE[k]}: ${String(v.stunden).replace(".", ",")} Std.`);
  for (const v of Object.values(gruende)) v.ids.sort();
  return { gemeinsam: gemeinsam.length, gruende, rundung, text: teile.length ? teile.join(" · ") : "kein Rest" };
}

// ------------------------------------------------------------
//  8. L'identité d'un bloc déplacé (5.3, E1-190) — l'historique ne disparaît pas
// ------------------------------------------------------------
/**
 * alt, neu : [{ sid?, engagementId, funktion, dauer }] — `sid` natif s'il existe.
 * @returns { paare: [{ alt, neu, wie: "sid" | "eindeutig" }], zuKlaeren: [{ alt, kandidaten }], weg: [alt], neu: [neu] }
 *  Sans `sid`, un bloc n'est rattaché que s'il est le SEUL de même engagement, fonction et durée des deux côtés ;
 *  sinon le rapprochement est demandé (jamais deviné).
 */
export function blockIdentitaet(alt = [], neu = []) {
  const A = (Array.isArray(alt) ? alt : []).filter(istObjekt), N = (Array.isArray(neu) ? neu : []).filter(istObjekt);
  const id = (x, i) => txt(x.sid) || `#${i}`;
  const frei = new Set(N.map((_, i) => i));
  const paare = [], zuKlaeren = [], weg = [], fertig = new Set();
  A.forEach((x, i) => {
    if (!txt(x.sid)) return;
    const j = N.findIndex((y, k) => frei.has(k) && txt(y.sid) === txt(x.sid));
    if (j >= 0) { paare.push({ alt: id(x, i), neu: id(N[j], j), wie: "sid" }); frei.delete(j); fertig.add(i); }
  });
  const sig = (x) => `${txt(x.engagementId)}|${txt(x.funktion)}|${Number(x.dauer)}`;
  A.forEach((x, i) => {
    if (fertig.has(i)) return;
    const kand = [...frei].filter((k) => sig(N[k]) === sig(x));
    const gleicheAlt = A.filter((y) => !txt(y.sid) && sig(y) === sig(x)).length;
    if (kand.length === 1 && gleicheAlt === 1) { paare.push({ alt: id(x, i), neu: id(N[kand[0]], kand[0]), wie: "eindeutig" }); frei.delete(kand[0]); }
    else if (kand.length) zuKlaeren.push({ alt: id(x, i), kandidaten: kand.map((k) => id(N[k], k)) });
    else weg.push(id(x, i));
  });
  const verklammert = new Set(zuKlaeren.flatMap((z) => z.kandidaten));
  return { paare, zuKlaeren, weg, neu: [...frei].map((k) => id(N[k], k)).filter((k) => !verklammert.has(k)) };
}
