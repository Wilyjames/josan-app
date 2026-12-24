// 24.12.2026 — « Start » arrive : que ses images et son écriture partent. D'autres écrans partagent le paquet de la plateforme (geteilt-wily) ; sans cet appel, licht.js les
//  téléchargeait pour rien sur le Wochenplan ou la ville. index.js appelle, licht.js écoute, l'ordre d'arrivée est libre ; une seule fois.
let gerufen = false, tun = null;
export const lichtRufen = () => { gerufen = true; if (tun) { const t = tun; tun = null; t(); } };
export const beiRuf = (t) => { if (gerufen) t(); else tun = t; };
