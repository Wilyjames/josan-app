// ============================================================
//  09.11.2026 · KOMM-12 · lot ② — RÉPONDRE À UN MESSAGE PRÉCIS dans « Alle Mitarbeiter » et les groupes Team (Dispo ET MA).
//  Le serveur (20261109111000) bâtit la citation depuis le message cité : le client n'envoie que son id. Les citations se lisent
//  à côté des messages ({ id : citation } — team_alle_zitate / team_gruppe_zitate) et se mêlent ici au message, en `zitat`.
//  Un message cité puis retiré garde la citation, sans texte : « Nachricht zurückgezogen ».
// ============================================================
import { zitatLesen, ZITAT_MAX } from "./msgZitat.js"; import { ganzSchnitt } from "./zeichen.js";

export const ZITAT_WEG = "Nachricht zurückgezogen";
const sauber = (x) => String(x == null ? "" : x).replace(/\s+/g, " ").trim();

/** La citation d'un message d'Alle ou d'un groupe (pour la bande « Antwort an … ») ; null pour un message retiré ou vide. */
export function teamZitatVon(n) {
  if (!n || !sauber(n.id) || n.zurueckgezogen) return null;
  const text = sauber(n.text);
  if (!text) return null;
  const name = sauber(n.wer).includes("@") ? "" : ganzSchnitt(sauber(n.wer), 80);
  return { id: sauber(n.id), name, text: text.length > ZITAT_MAX ? ganzSchnitt(text, ZITAT_MAX - 1) + "…" : text };
}

/** Une citation reçue du serveur, prête à montrer ; null si elle ne tient pas. */
export function teamZitatLesen(z) {
  if (!z || typeof z !== "object" || !sauber(z.id)) return null;
  if (z.zurueckgezogen) return { id: sauber(z.id), name: sauber(z.name).includes("@") ? "" : ganzSchnitt(sauber(z.name), 80), text: ZITAT_WEG, weg: true };
  return zitatLesen(z);
}

/** Les messages, chacun avec sa citation (`zitat`) quand le serveur en a une. Sans carte (RPC absente, Nur-Ansicht) : inchangés. */
export function zitateEinmischen(nachrichten, karte) {
  const liste = Array.isArray(nachrichten) ? nachrichten : [];
  if (!karte || typeof karte !== "object") return liste;
  return liste.map((n) => { const z = n && n.id != null ? teamZitatLesen(karte[n.id]) : null; return z ? { ...n, zitat: z } : n; });
}
