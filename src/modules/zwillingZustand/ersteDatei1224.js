// ============================================================
//  24.12.2026 — LA PREMIÈRE LECTURE DE LA FILE DU SERVEUR : en route, tombée, ou finie ?
//  Avant elle, l'écran range la file locale, souvent vide. La Lage disait alors « Die Warteschlange wurde gelesen »,
//  « Keine offenen Aufgaben », 0, pendant que le serveur se taisait. Un refus de droits (42501) n'est pas une panne : la
//  file locale reste la bonne. Une fois lue, une relecture qui tombe ne change rien : l'écran tient un état lu.
//  Seul laden.js écrit ici. Clé zwilling:ein_zustand_1213 AUS : rien n'est lu, `false`.
// ============================================================
let stand = false, gelesen = false;   // false | "unterwegs" | "fehler"
const HOERER = new Set();
const setzen = (neu) => { if (stand === neu) return; stand = neu; HOERER.forEach((f) => { try { f(); } catch { /* rien */ } }); };

export const ersteDateiBeginnt = () => { if (!gelesen) setzen("unterwegs"); };
export const ersteDateiGelesen = () => { gelesen = true; setzen(false); };
export const ersteDateiGefallen = (code = "") => { if (!gelesen) setzen(String(code) === "42501" ? false : "fehler"); };
/** false = lue (ou jamais demandée) ; "unterwegs" ; "fehler". */
export const ersteDateiFehlt = () => stand;
export const ersteDateiAbonnieren = (f) => { HOERER.add(f); return () => HOERER.delete(f); };
/** Bancs. */
export const _ersteDateiZuruecksetzen = () => { gelesen = false; setzen(false); };
