// ============================================================
//  24.12.2026 — L'APP D'ABORD, LE DÉCOR ENSUITE. Pendant que la personne tape son mot de passe, l'app se charge déjà
//  (AuthGate, appVorladen). La vidéo du fond (1,8 Mo) prenait la moitié du réseau à ce moment-là : en 4G lente, environ dix secondes.
//  `unterwegs(promesse)` : un chargement de l'app est en route. `nachDemCode(fn)` : tout de suite s'il n'y en a pas, sinon quand il est
//  fini, réussi ou non. N'importe rien (morceau de démarrage).
// ============================================================
const offen = new Set();
export function unterwegs(p) { offen.add(p); const fertig = () => { offen.delete(p); }; Promise.resolve(p).then(fertig, fertig); return p; }
export function nachDemCode(fn) { if (!offen.size) { fn(); return; } Promise.allSettled([...offen]).then(() => nachDemCode(fn)); }
