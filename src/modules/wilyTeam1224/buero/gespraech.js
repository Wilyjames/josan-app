// « Frag Wily » in Team, Büro · LE FIL RESTE, comme dans un chat : fermer le chat, ouvrir un autre écran, revenir — tout est encore là (prise `fadenHalter` d'AssistentFrage).
// En mémoire seulement, pour ce compte ; un autre compte commence à vide. Ce que Wily garde sur l'appareil (Verlauf, Aufträge) reste sa mémoire à lui, la même partout.
let wem = null, faden = []; const hoerer = new Set();
const halter = Object.freeze({
  faden: () => faden,
  setze: (tu) => { const neu = typeof tu === "function" ? tu(faden) : tu; if (neu === faden) return; faden = neu; hoerer.forEach((f) => f(faden)); },
  hoere: (f) => { hoerer.add(f); return () => { hoerer.delete(f); }; },
});
export function halterFuer(konto) { const k = String(konto || ""); if (k !== wem) { wem = k; faden = []; } return halter; }
