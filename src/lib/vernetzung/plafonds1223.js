// ============================================================
//  C2-PLAFONDS (23.12.2026, ordre du Chef : « tout réglé pour que ça tourne seul ») — SEPT PETITS PAS PARTENT SEULS. Clé
//  zwilling:plafonds_1223 (AUS : rien ne change, les plafonds d'hier). Ces sept pas ont DÉJÀ un fait qui les déclenche et DÉJÀ la porte de
//  l'app ; seul leur plafond (3 = « nach Ja ») les arrêtait. Clé AN : niveau 4, donc 24 h pour dire Einspruch, puis exécution.
//  Jamais ici : la paie, Lexoffice, un départ, une note, une validation, une signature, un effacement définitif, un message hors de l'app.
//  Deux garde-fous que le Ja d'une personne donnait, et que le niveau 4 n'a pas : juste avant d'écrire,
//   · le fait est RELU : s'il n'est plus là, rien n'est écrit ; absent encore 24 h plus tard, le serveur retire l'ordre, avec la raison ;
//   · la session doit avoir le droit d'écrire dans le Bereich : sinon l'ordre attend une session qui l'a (pas d'ordre en erreur).
//  Le niveau réglé au Regler et les plafonds du serveur restent au-dessus : réglé sur 3, tout se passe comme hier.
// ============================================================
import { schalterAn } from "../schalterKarte.js";
import { darfSchreiben, istProfil, schreibRechteAktuell } from "../roles.js";
import { ich } from "./ich.js";
import { hebungSetzen, gesteVon, gesteDeckel } from "./gesten.js";

export const PLAFONDS_SCHALTER = "zwilling:plafonds_1223";
export const plafondsAn = (lies = schalterAn) => { try { return lies(PLAFONDS_SCHALTER) === true; } catch { return false; } };

/** Après sept jours de retard, un rappel de plus ne sert à rien : une personne décide (niveau 3, une question Ja / Nein). */
export const ERINNERN_TAGE = 7;
/** geste → { bereich : le domaine d'écriture de sa porte (null : le serveur juge), gleich : les champs du brouillon qui nomment le fait, wenn?(ctx) }. */
export const HEBUNGEN = Object.freeze({
  "pl.anforderungen.anforderungStellen.anforderungErinnern": { bereich: null, gleich: ["anforderung"], wenn: (c) => Number.isInteger(c.seitTage) && c.seitTage >= 0 && c.seitTage <= ERINNERN_TAGE },
  "qm.nachfassen": { bereich: "nachfassen", gleich: ["refId", "stufe"] },
  "vw.nachweisAblauf.dokumentAnfordern": { bereich: "verwaltung", gleich: ["dok", "stufe"] },
  "vw.nachweisAblauf.dokumentLoeschen": { bereich: "verwaltung", gleich: ["dok", "neuer"] },
  "vw.psaAusgabe.psaBestandZurueckbuchen": { bereich: "verwaltung", gleich: ["ausgabe", "artikel"] },
  "dc.zeigerSchliessen": { bereich: "dateien", gleich: ["zeiger"] },
  "dateien.fotoLoeschen": { bereich: "dateien", gleich: ["kasten", "fotoId", "erstes"] },
});
/** 25.12. (Concept 1 n° 6) : ein Schritt mit eigenem Schlüssel, der schon ein Rückgängig hat. Nichts wird angehoben, nur der Fund wird vor dem Schreiben neu gelesen wie bei den sieben. Schlüssel AUS : wie gestern. */
export const FUND_NEU_LESEN = Object.freeze({ "ln.ln.anfordern.lnAnfordern": { schalter: "vernetzung:ln_anfordern_1225", bereich: "ln_anforderung", gleich: ["key"] },
  "pl.bestaetigung.abwesenheitKonflikt.planungsfallErledigen": { schalter: "vernetzung:konflikt_weg_1225", bereich: "bestaetigung", gleich: ["id"] },
  "pl.app.abwesenheitAbgleich.abwesenheitAbgleichen": { schalter: "planung:nur_einsatzleitung_1225", bereich: "bestaetigung", gleich: ["wocheId", "schichtId", "personId"] } });
const fundVon = (id, lies) => { const h = Object.hasOwn(FUND_NEU_LESEN, id) ? FUND_NEU_LESEN[id] : null; try { return h && lies(h.schalter) === true ? h : null; } catch { return null; } };
const hebungVon = (id) => (Object.hasOwn(HEBUNGEN, id) ? HEBUNGEN[id] : null);

/** Le plafond relevé d'un geste, ou null = celui du code. Sans `ctx` : ce que le geste peut au mieux. */
export function hebungFuer(g, ctx = undefined, lies = schalterAn) {
  const h = g && hebungVon(g.id);
  if (!h || !g.ausfuehren || !plafondsAn(lies)) return null;
  return ctx !== undefined && h.wenn && !h.wenn(ctx || {}) ? null : 4;
}
hebungSetzen(hebungFuer);

const txt = (v) => (v == null ? "" : String(v).trim());
let gelesen = new Map(); let gelesenAm = 0;
/**
 * Avant d'exécuter un ordre relevé (niveau 4) : null = continuer, sinon { lief: false, grund } et rien n'est écrit.
 * @param ausloeser les déclencheurs enregistrés (lauf.js les donne, ausloeserLeserSetzen).
 */
export async function hebungHalt(auftrag, { lies = schalterAn, jetzt = Date.now(), person = ich, ausloeser = leserAusloeser, porten = null } = {}) {
  const h = auftrag && auftrag.stufe === 4 ? hebungVon(auftrag.geste) || fundVon(auftrag.geste, lies) : null;
  if (!h) return null;
  const g = plafondsAn(lies) ? null : gesteVon(auftrag.geste);   // 24.12 : un geste qui a son Rückgängig est à 4 sans cette clé ; son fait est relu de même
  if (!plafondsAn(lies) && !(g && gesteDeckel(g, auftrag.entwurf || {}) === 4)) return zurueckgeben(auftrag, "plafond_aus", porten);   // clé rééteinte : ce qui n'est pas encore parti redevient une question Ja / Nein
  const i = person();
  if (!i || !istProfil(i.drole) || (h.bereich && !darfSchreiben(h.bereich, i.drole, schreibRechteAktuell()))) return { lief: false, grund: "kein_recht" };
  if (jetzt - gelesenAm > 60000) { gelesen = new Map(); gelesenAm = jetzt; }   // une lecture par minute et par geste, pas une par ordre
  if (!gelesen.has(auftrag.geste)) gelesen.set(auftrag.geste, faktenLesen(ausloeser().find((x) => x.geste === auftrag.geste)));
  const l = await gelesen.get(auftrag.geste);
  if (!l) return { lief: false, grund: "nicht_gelesen" };   // lecture tombée : ni écrit, ni « weg » ; le prochain passage réessaie
  const e = auftrag.entwurf || {};
  return l.some((f) => f && h.gleich.every((k) => txt((f.ctx || {})[k]) === txt(e[k]))) ? null : schonNotiert(auftrag, jetzt) ? { lief: false, grund: "fakt_weg" } : zurueckgeben(auftrag, "fakt_weg", porten);
}
/** Les faits d'aujourd'hui, ou null si une source n'a pas été lue (les déclencheurs gardent null dans leur cache quand une lecture tombe). */
async function faktenLesen(a) {
  const cache = new Map();
  try { const l = a ? await a.finden(cache) : null; return Array.isArray(l) && (await Promise.all(cache.values())).every((v) => v != null) ? l : null; } catch { return null; }
}
/** 24.12. (138 appels toutes les 5 min pour 69 ordres, compté en production) : le serveur a déjà noté depuis quand le fait manque, et ne fera rien avant
 *  24 h (20261223158000). L'ordre lu porte cette heure : on ne le redit pas. Heure absente, illisible ou passée : l'appel part comme avant. */
export const FAKT_WEG_MS = 24 * 3600 * 1000;
export function schonNotiert(auftrag, jetzt = Date.now()) {
  const seit = Date.parse(String(((auftrag && auftrag.ergebnis) || {}).fakt_fehlt_seit || ""));
  return Number.isFinite(seit) && jetzt - seit < FAKT_WEG_MS;
}
/** L'ordre ne part pas : le serveur le garde visible ou le ferme avec sa raison ; il n'attend jamais sans suite. */
async function zurueckgeben(auftrag, grund, porten) {
  if (porten && typeof porten.hebungHalt === "function") { try { await porten.hebungHalt({ p_id: auftrag.id, p_grund: grund }); } catch { /* il reste « faellig », la carte des blocages le montre */ } }
  return { lief: false, grund };
}
let leserAusloeser = () => [];
export function ausloeserLeserSetzen(f) { leserAusloeser = typeof f === "function" ? f : () => []; }

/** Les ordres qui attendaient encore un Ja pour ces pas : le serveur leur donne le même délai d'Einspruch de 24 h (migration 20261223158000). → combien */
export async function wartendeHeben(schluessel, porten, lies = schalterAn) {
  if (!plafondsAn(lies) || !porten || typeof porten.heben !== "function") return 0;
  const keys = [...new Set((schluessel || []).map(txt).filter(Boolean))];
  let n = 0;
  try { for (let i = 0; i < keys.length; i += 1000) { const r = await porten.heben({ p_schluessel: keys.slice(i, i + 1000) }); if (!r || r.fehler) return n; n += Number(r.gehoben) || 0; } } catch { /* migration absente : ils attendent un Ja comme hier */ }
  return n;
}
/** Bancs seulement. */
export function _bancPlafondsLeeren() { gelesen = new Map(); gelesenAm = 0; }
