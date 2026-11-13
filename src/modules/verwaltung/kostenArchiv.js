// ============================================================
//  M1.ba-02 · T09 (12.11.2026) — IMPUTER UN COÛT À UNE BAUSTELLE ARCHIVÉE.
//  La facture finale arrive après l'archivage. Le formulaire « Kosten » de la
//  Verwaltung reçoit la liste SANS les archivées (legacy/App.jsx → ohneArchivierte) ;
//  sous l'interrupteur, il peut aussi proposer les archivées (« auch
//  archivierte », avec une recherche), marquées « archiviert ».
//  L'imputation NE DÉSARCHIVE PAS : ce module ne fait que lire les Stammdaten.
//  INTERRUPTEUR : read_from["verwaltung:kosten_archiviert"] = "an".
//  STANDARD AUS = l'app d'aujourd'hui à l'identique.
//  docs/schalter/verwaltung-kosten-archiviert.md
// ============================================================
import { istBaustelleArchiviert } from "../../lib/baustellenArchiv.js";
import { schalterAn } from "../../data/backendFlag.js";

export const KOSTEN_ARCHIV_SCHALTER = "verwaltung:kosten_archiviert";

/** L'interrupteur est-il allumé ? Toute erreur de lecture vaut ÉTEINT. */
export function kostenArchivAn() {
  try { return schalterAn(KOSTEN_ARCHIV_SCHALTER) === true; } catch { return false; }
}

const norm = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim().toLowerCase();

/** Les Baustellen archivées qu'on peut viser en plus de la liste active :
 *  hors de `baustellen` (même norme de nom que l'archive), filtrées par la
 *  recherche (sous-chaîne, casse ignorée), triées. Pur : ne touche à rien. */
export function archivierteKostenZiele(sd, baustellen = [], suche = "") {
  const a = (sd && sd.baustellenArchiv) || {};
  const aktiv = new Set((baustellen || []).map(norm));
  const q = norm(suche);
  return Object.keys(a)
    .filter((n) => istBaustelleArchiviert(sd, n) && !aktiv.has(norm(n)) && (!q || norm(n).includes(q)))
    .sort((x, y) => x.localeCompare(y, "de"));
}
