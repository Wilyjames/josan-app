// AU-9.6 (audit du 22.12) — UNE FRIST POUR UN CLIENT. Clé fix:frist_kunde_1222, AUS par défaut : les trois portées d'hier.
// Une Frist de portée « kunde » vaut sur chaque Baustelle de ce client, aussi sur celle qui arrive demain : la Baustelle dit
// son client dans le plan (jour.kunde). Ordre : profil, Baustelle, client, Betrieb. Une Baustelle sans client lu : comme hier.
// FEUILLE : planung.js donne ici les semaines qu'il vient de lire (aucune lecture de plus) ; fristenWirken.js demande le client.
import { schalterAn } from "./schalterKarte.js";

export const FRIST_KUNDE_SCHALTER = "fix:frist_kunde_1222";
export function fristKundeAn() { try { return schalterAn(FRIST_KUNDE_SCHALTER) === true; } catch { return false; } }

const txt = (v) => (v == null ? "" : String(v).replace(/\s+/g, " ").trim());
const kl = (v) => txt(v).toLowerCase();
const WOCHEN = new Map();   // tag → [{ namen, kunde }] ; une semaine relue remplace la sienne
let KARTE = null;

/** Range les Baustellen et leurs clients des semaines lues. `einsaetzeVon` : weekEinsaetze (donné par l'appelant). */
export function kundenMerken(wochen, einsaetzeVon) {
  if (!fristKundeAn()) return;
  for (const w of Array.isArray(wochen) ? wochen : []) {
    if (!w || !w.tag) continue;
    try {
      WOCHEN.set(w.tag, einsaetzeVon(w).filter((e) => e && txt(e.status) !== "Storniert").map((e) => ({ namen: [e.baustelle, e.anr, e.pnr].map(kl).filter(Boolean), kunde: txt(e.kunde) })));
      KARTE = null;
    } catch { /* cette semaine ne dit rien : comme hier */ }
  }
}
export function kundenVergessen() { WOCHEN.clear(); KARTE = null; }

function karte() {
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
/** La Frist du client de ces Baustellen dans `liste` (lignes déjà filtrées sur sorte et élément). null : clé AUS, client inconnu, rien de réglé. */
export function fristDesKunden(liste, namen, kunde = null) {
  if (!fristKundeAn()) return null;
  const k = kl(kunde || kundeVon(namen));
  return (k && liste.find((f) => f.portee === "kunde" && kl(f.portee_ref) === k)) || null;
}
