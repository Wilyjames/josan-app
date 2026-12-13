// ============================================================
//  N1 (13.12.2026, lot réseau) — LE DOUBLON QUE LE MITARBEITER NE PEUT PAS VOIR.
//  Le Mitarbeiter lit state:fuelreq EN PART : ses propres Belege seulement. Le
//  contrôle d'avant (einreichDoppel contre S.belege) ne voyait donc jamais le
//  même ticket déjà envoyé par un collègue (même voiture) — le garde serveur
//  trg_11_tankbeleg_doppel, lui, compare à tous les Belege et refusait l'envoi
//  par un 23514 que l'écran disait « Die Eingabe ist ungültig ».
//  Ici : le même garde, rejoué À BLANC par le serveur avant l'envoi
//  (migration 20261213600200, kraftstoff_beleg_doppel_vorpruefen). Rend un
//  `befund` de la même forme que einreichDoppel, ou null.
//  TOLÉRANT : serveur sans la fonction (inverse posé, migration pas encore là),
//  refus, réseau — null ; l'envoi réel reste jugé par le garde serveur.
//  Banc : src/__tests__/n1-reseau-1213/reseau-n1-tankbeleg-doppel-23514-pglite.test.js.
// ============================================================
import { DOPPEL_SPERR_GRUND, DOPPEL_SPERR_RANG } from "./doppelbeleg.js";

const listeOderLeer = (x) => (Array.isArray(x) ? x.filter((v) => v != null && v !== "") : (x ? [x] : []));

/** Le candidat tel que le garde le lit : seulement les champs qu'il compare. */
export function doppelKandidatFuerServer(kandidat, transaktionId) {
  const k = kandidat || {};
  return {
    transaktionId: String(transaktionId || "").trim(),
    dateiId: k.dateiId || null,
    dateien: listeOderLeer(k.dateien),
    dateienSha256: listeOderLeer(k.dateienSha256).map((h) => String(h).toLowerCase()),
    ocrTickets: Array.isArray(k.ocrTickets) ? k.ocrTickets : [],
    kmStand: k.kmStand == null || k.kmStand === "" ? null : +k.kmStand,
    belegBetrag: k.belegBetrag == null || k.belegBetrag === "" ? null : +k.belegBetrag,
  };
}

/** La réponse du serveur → `befund` (rang, grund, andere: { id }) ou null. */
export function doppelBefundAusServer(data) {
  if (!data || typeof data !== "object" || data.doppelt !== true) return null;
  const rang = DOPPEL_SPERR_RANG.includes(data.rang) ? data.rang : "datei";
  const gegen = Array.isArray(data.gegen) ? data.gegen.filter(Boolean) : [];
  return { rang, grund: DOPPEL_SPERR_GRUND[rang], andere: { id: gegen[0] || null }, server: true };
}

/** Demande au serveur. `rpc(name, params)` rend `{ data, error }`. Jamais d'exception. */
export async function doppelServerBefund(kandidat, { transaktionId, rpc } = {}) {
  if (typeof rpc !== "function" || !String(transaktionId || "").trim()) return null;
  try {
    const r = await rpc("kraftstoff_beleg_doppel_vorpruefen", { p_beleg: doppelKandidatFuerServer(kandidat, transaktionId) });
    if (!r || r.error) return null;
    return doppelBefundAusServer(r.data);
  } catch {
    return null;
  }
}
