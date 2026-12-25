// DER PLATZ UNTER DER BEGRÜSSUNG (Z3, 24.12.2026) : was die App über der Lage zeigen will, steht dort direkt unter dem Gruß und nie davor (ordre du Chef : le grand salut ne bouge pas).
// 25.12.2026 (K7) : der Platz zeichnet den Inhalt selbst (GrussPlatz.jsx) ; kein Portal mehr in ein fremdes Element (n°301 ④).
let plaetze = 0, inhalt = null; const hoerer = new Set(), melden = () => { for (const f of [...hoerer]) f(); };
/** Steht gerade ein Platz da ? Sonst zeigt der Aufrufer seine Karte an Ort und Stelle. */
export const grussOrt = () => plaetze > 0;
export const grussInhalt = () => inhalt;
export const grussOrtHoeren = (f) => { hoerer.add(f); return () => { hoerer.delete(f); }; };
/** Der Platz ist da ; gibt die Funktion zurück, die ihn wieder abmeldet. */
export function grussOrtDa() { plaetze++; melden(); return () => { plaetze--; melden(); }; }
/** Die Karte für den Platz (ein React-Element) oder null. */
export function grussInhaltSetzen(x) { const neu = x || null; if (inhalt === neu) return; inhalt = neu; melden(); }
