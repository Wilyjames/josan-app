// PLANSPIEL 1222 · K10 — le déroulé de « Das Unternehmen verbessern » : les semaines relues une par tour de la page, puis le choix.
import { wochenZumLesen, lueckenDerWoche, verbesserungRechnen, HORIZONTE } from "./verbessern.js";

export const MAX_NEU = 5;
export function verbessernGang({ spaeter, neu, lesen = undefined, strategie = undefined }) {
  const A = { eingabe: { horizont: HORIZONTE[0], funktion: null, einstellen: 1, schulen: 2 }, ergebnis: null, laeuft: false, hinweis: "", lauf: 0 };
  let quelle = null, L = null;
  const leer = () => { A.lauf += 1; Object.assign(A, { ergebnis: null, laeuft: false, hinweis: "" }); };
  function sicht(s) { if (quelle !== s) { quelle = s; L = null; leer(); } return A; }
  function rechnen() {
    leer(); const lauf = A.lauf, s = quelle, dran = (f) => spaeter(() => { if (lauf !== A.lauf) return; try { f(); } catch (e) { console.error(e); leer(); A.hinweis = "Das ließ sich nicht rechnen. Nichts wird angenommen."; neu(); } });
    A.laeuft = true; neu();
    const schluss = () => dran(() => { const r = verbesserungRechnen(s, L, A.eingabe, { profil: s.L && s.L.profil, ...(strategie ? { strategie } : {}) }); A.laeuft = false; if (r.gelesen) A.ergebnis = r; else A.hinweis = r.grund; neu(); });
    if (L) { schluss(); return; }
    const W = wochenZumLesen(s.stand, s.heute), out = [], schritt = (i) => dran(() => { if (i >= W.length) { L = out; schluss(); return; } out.push(lueckenDerWoche(s.stand, W[i], { heute: s.heute, ...(lesen ? { lesen } : {}) })); schritt(i + 1); });
    schritt(0);
  }
  function tat([was, wert = ""]) {
    const E = A.eingabe, mal = (k, d) => { E[k] = Math.min(MAX_NEU, Math.max(0, E[k] + d)); };
    if (was === "horizont") E.horizont = HORIZONTE.includes(+wert) ? +wert : E.horizont; else if (was === "funktion") E.funktion = wert || null; else if (was === "mehr" && wert in E) mal(wert, 1); else if (was === "weniger" && wert in E) mal(wert, -1); else if (was !== "rechnen") return;
    if (was === "rechnen" || A.ergebnis || A.laeuft) rechnen(); else neu();
  }
  return { sicht, tat, A };
}
