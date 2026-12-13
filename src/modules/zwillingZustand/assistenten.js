// ============================================================
//  Z1 · ÉTAPE 2b (13.12.2026) — LE PONT DES ASSISTANTS ET DES ÉVÉNEMENTS (clé zwilling:ein_zustand_1213).
//  Un assistant publie ce qu'il calcule DÉJÀ (rien n'est recalculé ici) ; un événement du ch. 13 part une fois.
//  AUS : le constructeur des constats ne tourne même pas, aucun appel ne part (à l'octet).
//  AN : un passage identique au précédent ne repart pas (empreinte par assistant) ; un refus se retente au passage suivant.
//  Les identifiants partent HACHÉS : un nom, une clé de chantier ou un identifiant de document ne quittent pas le poste.
//  Le Lohn-Prüfassistent n'est pas branché ici (module de paie : hors périmètre).
// ============================================================
import { useEffect } from "react";
import { zustandAn } from "./zustand.js";
import { assistentMelden, ereignisMelden } from "./laden.js";

/** Empreinte courte, stable, [0-9a-f]{16} (FNV-1a 32 bits, deux passes) : un identifiant sûr pour le serveur. */
export function kurzHash(s) {
  const t = String(s == null ? "" : s);
  const fnv = (seed) => {
    let h = seed >>> 0;
    for (let i = 0; i < t.length; i += 1) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return h.toString(16).padStart(8, "0");
  };
  return fnv(2166136261) + fnv(374761393);
}

const letzte = new Map();
const gemeldet = new Set();
export function _bruckeZuruecksetzen() { letzte.clear(); gemeldet.clear(); }

/** Publie les constats d'un assistant, sauf si ce passage est identique au précédent. */
export async function assistentAbgleichen(name, konstate, opt = {}) {
  const an = opt.an || zustandAn;
  if (!an()) return null;
  const sig = JSON.stringify(Array.isArray(konstate) ? konstate : []);
  if (letzte.get(name) === sig) return null;
  letzte.set(name, sig);
  const r = await assistentMelden(name, konstate, opt);
  if (!r || r.fehler) letzte.delete(name);
  return r;
}

/** Un événement ne part qu'une fois par poste et par objet (le serveur, lui, est idempotent). */
export async function ereignisEinmal(e, opt = {}) {
  const an = opt.an || zustandAn;
  if (!an() || !e || !e.art || !e.objektRef) return null;
  const k = `${e.art}|${e.objektArt}|${e.objektRef}`;
  if (gemeldet.has(k)) return null;
  gemeldet.add(k);
  const r = await ereignisMelden(e, opt);
  if (!r || r.fehler) gemeldet.delete(k);
  return r;
}

/** Crochet : `bauen(quelle)` rend les constats, ou `null` quand rien n'a été mesuré (rien ne part alors).
 *  AUS : `bauen` n'est pas appelé. */
export function useAssistentMelden(name, bauen, quelle) {
  const an = zustandAn();
  const konstate = an ? bauen(quelle) : null;
  const sig = Array.isArray(konstate) ? JSON.stringify(konstate) : "";
  useEffect(() => {
    if (sig) assistentAbgleichen(name, JSON.parse(sig));
  }, [name, sig]);
}

/** Crochet : `bauen(quelle)` rend des événements [{ art, objektArt, objektRef, titel, frist? }]. AUS : rien n'est bâti. */
export function useEreignisseMelden(bauen, quelle) {
  const an = zustandAn();
  const liste = an ? bauen(quelle) : null;
  const sig = Array.isArray(liste) && liste.length ? JSON.stringify(liste) : "";
  useEffect(() => {
    if (sig) for (const e of JSON.parse(sig)) ereignisEinmal(e);
  }, [sig]);
}

// ---- les constats des assistants LN (calculés par eux, mis en forme ici) ----------------------------------------

/** LN-Prüfscore : chaque LN reçu dont la relecture montre des différences. `scores` = [{ e, s }] du panneau. */
export function lnPruefscoreKonstate(scores) {
  if (!Array.isArray(scores)) return null;
  return scores.filter((x) => x && x.e && x.s && Array.isArray(x.s.unterschiede) && x.s.unterschiede.length).map(({ e, s }) => {
    const ref = kurzHash(e.key);
    const n = s.unterschiede.length;
    return {
      id: `ln:${ref}`, regel: "ln_pruefscore", objekt_art: "ln", objekt_ref: ref,
      titel: `LN prüfen · ${String(e.title || "Baustelle").slice(0, 120)} · ${n} ${n === 1 ? "Abweichung" : "Abweichungen"}`,
      schwere: s.stufe === "kritisch" ? "orange" : "info", inhaber: ["lnb", "qm"],
      daten: { text: "Abweichungen zum Plan", anzahl: n, stand: String(s.stufe || "") },
    };
  });
}

/** LN abgelehnt (ch. 13) : chaque LN de la liste au statut « abgelehnt ». */
export function lnAbgelehntEreignisse(liste) {
  if (!Array.isArray(liste)) return null;
  return liste.filter((e) => e && e.key && e.lnStatus === "abgelehnt").map((e) => ({
    art: "ln_abgelehnt", objektArt: "ln", objektRef: kurzHash(e.key),
    titel: `LN abgelehnt · ${String(e.title || "Baustelle").slice(0, 120)}`,
  }));
}

/** Postfach-Radar : les prestations confirmées que rien ne couvre, une ligne par chantier. `deck` = deckung(). */
export function postfachRadarKonstate(deck) {
  if (!deck || deck.gemessen !== true || !Array.isArray(deck.erwartungen)) return null;
  const jeBaustelle = new Map();
  for (const e of deck.erwartungen) {
    if (!e || !e.bestaetigt || e.stand === "gedeckt" || e.stand === "ausnahme") continue;   // ERWARTUNG_STAND (postfach.js)
    const k = String(e.baustelleKey || e.baustelle || "ohne");
    const g = jeBaustelle.get(k) || { titel: e.baustelle || "Baustelle", n: 0, frist: null };
    g.n += 1;
    const d = /^\d{4}-\d{2}-\d{2}/.test(String(e.datum || "")) ? String(e.datum).slice(0, 10) : null;
    if (d && (!g.frist || d < g.frist)) g.frist = d;
    jeBaustelle.set(k, g);
  }
  return [...jeBaustelle.entries()].map(([k, g]) => {
    const ref = kurzHash(k);
    return {
      id: `baustelle:${ref}`, regel: "ln_fehlt", objekt_art: "baustelle", objekt_ref: ref,
      titel: `LN fehlt · ${String(g.titel).slice(0, 120)} · ${g.n} ${g.n === 1 ? "Schicht" : "Schichten"}`,
      frist: g.frist, schwere: g.n >= 5 ? "orange" : "info", inhaber: ["lnb"],
      daten: { text: "Bestätigte Schichten ohne LN", anzahl: g.n },
    };
  });
}
