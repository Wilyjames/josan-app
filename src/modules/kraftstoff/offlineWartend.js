// BA-05 · E2E Tank hors ligne (12.11) — une demande envoyée SANS réseau part
// dans la file locale (storage « mis en attente ») ; l'écran disait « Anfrage
// gesendet — die Disposition prüft » et « Meine Anfragen 0 » : le MA ne voyait
// AUCUNE trace et pouvait la renvoyer. Ici : la quittance dit vrai, et la
// demande en file reste visible (« ⏳ wartet auf Netz ») jusqu'à ce que le
// serveur la rende — même `clientRequestId`, elle disparaît d'elle-même.
// KS-10 (C5, train 41) : INTERRUPTEUR `read_from["kraftstoff:offline_wartet_netz"] = "ein"`, STANDARD AUS
// (absent ou toute autre valeur). AUS = l'app d'aujourd'hui : quittance « gesendet », aucune demande en file
// montrée. Fiche : docs/schalter/kraftstoff-offline-wartet-netz.md.
import { schalterWertGemerkt } from "../../lib/schalterKarte.js";
export const OFFLINE_SCHALTER = "kraftstoff:offline_wartet_netz";
/** L'interrupteur : « ein » seulement. */
export function offlineWartendAn(karte = null) {
  try { return (karte ? karte[OFFLINE_SCHALTER] : schalterWertGemerkt(OFFLINE_SCHALTER)) === "ein"; } catch { return false; }
}
export const OFFLINE_QUITTUNG = "Offline gespeichert — wird gesendet, sobald Netz da ist";
export const ONLINE_QUITTUNG = "Anfrage gesendet — die Disposition prüft";
export const WARTET_AUF_NETZ = "wartet auf Netz";

export function anfrageQuittung(offline) { return offline && offlineWartendAn() ? OFFLINE_QUITTUNG : ONLINE_QUITTUNG; }

const WARTEND = new Map();   // maId → [anfrage en file]
let version = 0; const hoerer = new Set();
const melden = () => { version++; for (const h of hoerer) { try { h(); } catch { /* un écran démonté */ } } };
/** Pour `useSyncExternalStore` : chaque instance de `useKraftstoff` redessine. */
export function wartendAbonnieren(h) { hoerer.add(h); return () => hoerer.delete(h); }
export function wartendVersion() { return version; }

export function wartendMerken(maId, anfrage, jetzt = new Date()) {
  if (!maId || !anfrage || !anfrage.clientRequestId || !offlineWartendAn()) return;   // AUS : rien n'est gardé
  const l = (WARTEND.get(maId) || []).filter((a) => a.clientRequestId !== anfrage.clientRequestId);
  l.push({ ...anfrage, maId, id: "wartend-" + anfrage.clientRequestId, status: "eingereicht",
    offlineWartend: true, createdAt: anfrage.createdAt || jetzt.toISOString() });
  WARTEND.set(maId, l); melden();
}

/** Les demandes du serveur, précédées de celles encore en file (plus récentes). */
export function mitWartenden(maId, anfragen) {
  const server = anfragen || [];
  const l = WARTEND.get(maId);
  if (!l || !l.length) return server;
  const da = new Set(server.map((a) => a && a.clientRequestId).filter(Boolean));
  const rest = l.filter((a) => !da.has(a.clientRequestId));
  if (rest.length) WARTEND.set(maId, rest); else WARTEND.delete(maId);
  return rest.length ? [...rest.slice().reverse(), ...server] : server;
}

/** MA-TELEFON 23.12.2026 — hors ligne, la liste relit la copie locale où la demande est DÉJÀ : `mitWartenden` la croyait revenue du serveur
 *  et l'écran disait « eingereicht ». `schlange` = les clientRequestId neufs encore dans la file (lib/storage.js, neueInDerSchlange). */
export function wartendeMarkieren(anfragen, schlange) {
  if (!schlange || !offlineWartendAn()) return anfragen;
  const s = new Set(String(schlange).split("|"));
  return (anfragen || []).map((a) => (a && !a.offlineWartend && a.clientRequestId && s.has(String(a.clientRequestId)) ? { ...a, offlineWartend: true } : a));
}

/** MA-3 24.12.2026 (J1) — le Beleg encore sur le téléphone : la copie locale dit déjà « Beleg erhalten », le serveur n'a rien. `schlange` = les
 *  clientRequestId des Belege neufs encore dans la file. L'Anfrage porte alors `belegWartet` ; ni son statut ni son Beleg ne changent. */
export function wartendeBelegeMarkieren(anfragen, schlange) {
  if (!schlange || !offlineWartendAn()) return anfragen;
  const s = new Set(String(schlange).split("|"));
  return (anfragen || []).map((a) => (a && a.beleg && a.beleg.clientRequestId && s.has(String(a.beleg.clientRequestId)) ? { ...a, belegWartet: true } : a));
}

export function _wartendLeeren() { WARTEND.clear(); version = 0; }
