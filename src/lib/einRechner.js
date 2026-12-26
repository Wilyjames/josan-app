// ============================================================
//  AM TELEFON RECHNET IMMER NUR EINER (JUMEAU-1, 26.12.2026). Gemessen (120 Personen, 390 breit, base d'essai): hinter der offenen Stadt lief der Rechner von « Mein Überblick »
//  weiter; zwei Rechner, zwei Städte und die App hielten zusammen 2,3 bis 3,4 GB. So viel gibt ein Telefon keiner Seite: es beendet sie, und die App fängt von vorn an.
//   · solange die Stadt offen ist, ruht der Rechner der Liste (kern/faelle.js#schlafen). Was er wusste, bleibt mit seiner Uhrzeit stehen; geht die Stadt zu, rechnet er neu;
//   · geht die Stadt zu, wartet ihr Rechner nicht mehr fünf Minuten im Hintergrund (host/halten.js); ihre letzte Lesung bleibt für das nächste Öffnen (host/buehne.js#SITZUNG);
//   · im Voraus gelesen wird nur, wenn kein anderer rechnet.
//  Am Computer (Zeiger: Maus) ändert sich nichts.
// ============================================================

/** Telefon oder Tablet: der Finger ist der Zeiger. Nicht lesbar: wie bisher. */
export function nurEiner(w = globalThis) { try { return w.matchMedia("(pointer: coarse)").matches === true; } catch { return false; } }

let vorn = 0, liste = 0; const hoerer = new Set();
const sagen = () => { for (const f of [...hoerer]) { try { f(vorn > 0); } catch (e) { console.error(e); } } };
/** Die Stadt steht offen (Host.jsx). → sie geht zu */
export function stadtKommt() { vorn += 1; sagen(); let zu = false; return () => { if (zu) return; zu = true; vorn -= 1; queueMicrotask(sagen); }; }
export const stadtVorn = () => vorn > 0;
/** f(offen) bei jedem Öffnen und Schließen. → aufhören */
export function stadtHoeren(f) { hoerer.add(f); return () => { hoerer.delete(f); }; }

/** Der Rechner der Liste läuft (kern/anschluss.js). → er ist fertig */
export function listeRechnet() { liste += 1; let zu = false; return () => { if (!zu) { zu = true; liste -= 1; } }; }
export const listeDa = () => liste > 0;

let still = 0; const warten = new Set();
/** Der Rechner der Stadt liest im Voraus, ohne Seite (host/halten.js). → er ist fertig, oder jemand hat die Stadt geöffnet */
export function stadtLiestVor() { still += 1; let zu = false; return () => { if (zu) return; zu = true; still -= 1; if (!still) for (const f of [...warten]) f(); }; }
/** Bis diese Lesung fertig ist, höchstens `maxMs` ; ist keine unterwegs, sofort. */
export function stadtVorAbwarten(maxMs = 25000) { if (!still) return Promise.resolve(); return new Promise((ok) => { const f = () => { clearTimeout(t); warten.delete(f); ok(); }, t = setTimeout(f, maxMs); warten.add(f); }); }
