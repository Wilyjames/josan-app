// BA-05 · E2E Tank hors ligne (12.11) — une demande envoyée SANS réseau part
// dans la file locale (storage « mis en attente ») ; l'écran disait « Anfrage
// gesendet — die Disposition prüft » et « Meine Anfragen 0 » : le MA ne voyait
// AUCUNE trace et pouvait la renvoyer. Ici : la quittance dit vrai, et la
// demande en file reste visible (« ⏳ wartet auf Netz ») jusqu'à ce que le
// serveur la rende — même `clientRequestId`, elle disparaît d'elle-même.
export const OFFLINE_QUITTUNG = "Offline gespeichert — wird gesendet, sobald Netz da ist";
export const ONLINE_QUITTUNG = "Anfrage gesendet — die Disposition prüft";
export const WARTET_AUF_NETZ = "wartet auf Netz";

export function anfrageQuittung(offline) { return offline ? OFFLINE_QUITTUNG : ONLINE_QUITTUNG; }

const WARTEND = new Map();   // maId → [anfrage en file]
let version = 0; const hoerer = new Set();
const melden = () => { version++; for (const h of hoerer) { try { h(); } catch { /* un écran démonté */ } } };
/** Pour `useSyncExternalStore` : chaque instance de `useKraftstoff` redessine. */
export function wartendAbonnieren(h) { hoerer.add(h); return () => hoerer.delete(h); }
export function wartendVersion() { return version; }

export function wartendMerken(maId, anfrage, jetzt = new Date()) {
  if (!maId || !anfrage || !anfrage.clientRequestId) return;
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

export function _wartendLeeren() { WARTEND.clear(); version = 0; }
