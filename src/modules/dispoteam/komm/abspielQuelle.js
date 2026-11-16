// ============================================================
//  09.11.2026 · KOMM-12 — LA SOURCE JOUABLE D'UNE SPRACHNACHRICHT.
//  Le CSP de production (public/_headers) : `media-src 'self' blob:`. Une
//  <audio src="data:…"> y est refusée (→ « nicht verfügbar »). On décode donc la
//  data-URL sur place (lib/data-url.js, comme DateiVorschau) et on joue une URL
//  blob:. Sans URL.createObjectURL (vieux moteur) : la data-URL telle quelle.
// ============================================================
import { dataUrlZuBlob } from "../../../lib/data-url.js";

/** data:audio/… → URL blob: ("" si la data-URL est illisible). */
export function abspielUrl(data, U = typeof URL !== "undefined" ? URL : null) {
  if (!U || typeof U.createObjectURL !== "function") return data;
  const blob = dataUrlZuBlob(data);
  return blob ? U.createObjectURL(blob) : "";
}

/** Rend une URL blob: créée par abspielUrl (rien pour une data-URL ou "") . */
export function urlFreigeben(url, U = typeof URL !== "undefined" ? URL : null) {
  if (!url || !String(url).startsWith("blob:") || !U || typeof U.revokeObjectURL !== "function") return;
  try { U.revokeObjectURL(url); } catch { /* rien */ }
}
