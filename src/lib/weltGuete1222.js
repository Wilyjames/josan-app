// C2-PLAN-QUELLEN 1222 (fix:lesung_vollstaendig_1222) — feuille : une valeur de l'état global posée pendant que sa lecture était tombée.
// Jugé au moment où elle est posée : un repli `{}` reste un repli, même si une relecture d'un autre réussit ensuite. Rien n'est lu ni écrit.
const SPEICHER = { "tor:conf": "state:conf", "tor:conf2": "state:conf2", durchfuehrung: "state:durchfuehrung" };
const SCHLECHT = new Set(); let frage = null;
/** lib/leseFehler.js dépose ici « la lecture de cette clé est-elle tombée ? » (aucun cercle d'imports). */
export function weltFehlerFrageSetzen(f) { frage = typeof f === "function" ? f : null; }
export function weltGueteMerken(quelle) { const k = SPEICHER[quelle]; if (!k) return; let f; try { f = !!(frage && frage(k)); } catch { f = false; } if (f) SCHLECHT.add(quelle); else SCHLECHT.delete(quelle); }
export function weltSchlecht(quelle) { return SCHLECHT.has(quelle); }
/** Les clés du magasin à relire. */
export const weltSchlechteKeys = () => [...SCHLECHT].map((q) => SPEICHER[q]);
