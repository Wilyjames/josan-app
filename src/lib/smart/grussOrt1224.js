// DER PLATZ UNTER DER BEGRÜSSUNG (Z3, 24.12.2026) : was die App über der Lage zeigen will, steht dort direkt unter dem Gruß und nie davor (ordre du Chef : le grand salut ne bouge pas).
let ort = null; const hoerer = new Set();
export const grussOrt = () => ort;
export const grussOrtHoeren = (f) => { hoerer.add(f); return () => { hoerer.delete(f); }; };
/** `ref` de l'élément qui reçoit la carte. */
export function grussOrtSetzen(el) { if (ort === el) return; ort = el || null; for (const f of hoerer) f(); }
