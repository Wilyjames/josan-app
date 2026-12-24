// AU-9.6 (audit du 22.12, repris le 24.12.2026) — UNE FRIST POUR UN CLIENT. Clé fix:frist_kunde_1222, AUS par défaut : les trois portées d'hier.
// Une Frist de portée « kunde » vaut sur chaque Baustelle de ce client, aussi sur celle qui arrive demain : la Baustelle dit son client dans le
// plan (jour.kunde). Ordre : profil, Baustelle, client, Firma. Une Baustelle sans client lu : comme hier.
// FEUILLE : planung.js donne ici les semaines qu'il vient de lire (aucune lecture de plus) ; elles ne sont dépliées qu'à la première question.
import { schalterAn } from "./schalterKarte.js";

export const FRIST_KUNDE_SCHALTER = "fix:frist_kunde_1222";
export function fristKundeAn() { try { return schalterAn(FRIST_KUNDE_SCHALTER) === true; } catch { return false; } }

const txt = (v) => (v == null ? "" : String(v).replace(/\s+/g, " ").trim());
const kl = (v) => txt(v).toLowerCase();
const ROH = new Map();      // tag → la semaine lue, pas encore dépliée
const WOCHEN = new Map();   // tag → [{ namen, kunde }] ; une semaine relue remplace la sienne
let auspacken = null, KARTE = null;

/** Range les semaines lues. `einsaetzeVon` : weekEinsaetze (donné par l'appelant). */
export function kundenMerken(wochen, einsaetzeVon) {
  if (!fristKundeAn()) return;
  for (const w of Array.isArray(wochen) ? wochen : []) if (w && w.tag) { ROH.set(w.tag, w); auspacken = einsaetzeVon; KARTE = null; }
}
export function kundenVergessen() { ROH.clear(); WOCHEN.clear(); KARTE = null; }

function karte() {
  for (const [tag, w] of ROH) {
    try { WOCHEN.set(tag, auspacken(w).filter((e) => e && txt(e.status) !== "Storniert").map((e) => ({ namen: [e.baustelle, e.anr, e.pnr].map(kl).filter(Boolean), kunde: txt(e.kunde) }))); } catch { /* cette semaine ne dit rien : comme hier */ }
    ROH.delete(tag);
  }
  if (KARTE) return KARTE;
  const n = new Map();
  for (const l of WOCHEN.values()) for (const { namen, kunde } of l) if (kunde) for (const x of namen) { const m = n.get(x) || new Map(); m.set(kunde, (m.get(kunde) || 0) + 1); n.set(x, m); }
  KARTE = new Map([...n].map(([x, m]) => [x, [...m].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "de"))[0][0]]));   // le plus fréquent parle, comme le registre des Baustellen
  return KARTE;
}
/** Le client d'une Baustelle (nom, A-Nummer ou numéro de projet ; un texte ou une liste) ; null : pas lu. */
export function kundeVon(namen) {
  const k = karte();
  for (const x of Array.isArray(namen) ? namen : [namen]) { const da = k.get(kl(x)); if (da) return da; }
  return null;
}
/** Les clients des semaines lues, par ordre alphabétique ; null : aucune semaine lue. */
export function kundenBekannt() {
  const k = karte(); if (!WOCHEN.size) return null;
  const je = new Map(); for (const v of k.values()) if (!je.has(kl(v))) je.set(kl(v), v);
  return [...je.values()].sort((a, b) => a.localeCompare(b, "de"));
}
/** Le client écrit comme dans le plan (majuscules et espaces sans importance), ou "" : inconnu. */
export const kundeGenau = (name) => (kundenBekannt() || []).find((k) => kl(k) === kl(name) && kl(name)) || "";
/** La Frist du client de ces Baustellen dans `liste` (lignes déjà filtrées sur sorte et élément). null : clé AUS, client inconnu, rien de réglé. */
export function fristDesKunden(liste, namen) {
  if (!fristKundeAn() || !liste.some((f) => f.portee === "kunde")) return null;
  const k = kl(kundeVon(namen));
  return (k && liste.find((f) => f.portee === "kunde" && kl(f.portee_ref) === k)) || null;
}
