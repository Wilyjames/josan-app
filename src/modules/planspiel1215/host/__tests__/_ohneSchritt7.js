// 23.12.2026 (25b5d85382b) : le catalogue des Abläufe a UN pas de plus, le 7e de « Projekt aufsetzen ». La ligne et les nombres qui le comptent reviennent
// à hier, mot pour mot, seulement si la ligne est là ; tout autre écart des bancs « à l'octet » reste rouge.
const SCHRITT = "<li>7. Art des Auftrags und Vertragspriorität setzen</li>";
export const ohneSchritt = (h) => (typeof h === "string" && h.includes(SCHRITT) ? h.replace(SCHRITT, "").replace("<b>1.073</b>", "<b>1.072</b>").replace('<span class="pi-anz">1073</span>', '<span class="pi-anz">1072</span>').replace("+1.049 weitere", "+1.048 weitere") : h);
/** L'intérieur « Signale » compte ce même pas parmi ses gestes sans signal (projekte.vertragsdatenSpeichern) : 284 au lieu de 283, trois fois. */
export const ohneSignal = (h) => (typeof h === "string" && h.includes("Alle 284 zeigen") ? h.replace("Alle 284 zeigen", "Alle 283 zeigen").replace("<b>284</b>", "<b>283</b>").replace('<span class="pi-anz">284</span>', '<span class="pi-anz">283</span>') : h);
