// 23.12.2026 (25b5d85382b) : le catalogue des Abläufe a UN pas de plus, le 2e de « Projekt aufsetzen » (les suivants montent d'un rang). La ligne et les nombres qui le comptent reviennent
// à hier, mot pour mot, seulement si la ligne est là ; tout autre écart des bancs « à l'octet » reste rouge.
const SCHRITT = "<li>2. Art des Auftrags und Vertragspriorität setzen</li>";
/** Les pas qui suivent dans la MÊME liste reprennent leur rang d'hier ; une suite qui ne compte pas 3, 4, 5… reste telle quelle, donc rouge. */
const zurueck = (h) => { const i = h.indexOf(SCHRITT), rest = h.slice(i + SCHRITT.length), ende = rest.search(/<\/[ou]l>/); let nr = 3; return h.slice(0, i) + rest.slice(0, ende).replace(/<li>(\d+)\. /g, (m, n) => (Number(n) === nr ? `<li>${nr++ - 1}. ` : m)) + rest.slice(ende); };
export const ohneSchritt = (h) => (typeof h === "string" && h.includes(SCHRITT) ? zurueck(h).replace("<b>1.073</b>", "<b>1.072</b>").replace('<span class="pi-anz">1073</span>', '<span class="pi-anz">1072</span>').replace("+1.049 weitere", "+1.048 weitere") : h);
/** L'intérieur « Signale » compte ce même pas parmi ses gestes sans signal (projekte.vertragsdatenSpeichern) : 284 au lieu de 283, trois fois. */
export const ohneSignal = (h) => (typeof h === "string" && h.includes("Alle 284 zeigen") ? h.replace("Alle 284 zeigen", "Alle 283 zeigen").replace("<b>284</b>", "<b>283</b>").replace('<span class="pi-anz">284</span>', '<span class="pi-anz">283</span>') : h);
