// ============================================================
//  25.12.2026 (K7) — QUAND L'APP DU MITARBEITER A-T-ELLE BESOIN DES PORTES DU « JA » SANS RÉSEAU ? (petit, sans dépendance)
//   · un « Ja » attend déjà sur ce téléphone (jaWarten1224.js le range sous JA_WARTET + compte) : tout de suite ;
//   · l'assistant se charge : jaWarten1224.js le dit ici (jaDa), avant que la personne puisse dire oui.
//  Sinon rien ne se charge. Un stockage illisible compte comme « oui » : plutôt charger pour rien que garder un « Ja » sans le renvoyer.
// ============================================================
export const JA_WARTET = "josan:wily:ja:warten:";
let da = false, offen = 0; const hoerer = new Set();
const einmal = () => { for (const f of [...hoerer]) { hoerer.delete(f); f(); } };
/** L'app du Mitarbeiter est ouverte (sa porte est montée) : ses portes arrivent, on peut les attendre. */
export const jaTorSteht = () => offen > 0;
/** jaWarten1224.js est chargé : l'assistant est là. */
export const jaDa = () => { da = true; einmal(); };
const wartet = (lager) => { try { const l = lager || localStorage; for (let i = 0; i < l.length; i++) if (String(l.key(i)).startsWith(JA_WARTET)) return true; return false; } catch { return true; } };
/** `lade` une fois, dès que les portes servent ; rend « ne plus attendre ». Un chargement tombé (réseau coupé) reprend au retour du réseau. */
export function jaGebraucht(lade, lager = null) {
  let ruht = false; const nochmal = () => { if (!ruht) los(); };
  const los = () => { Promise.resolve().then(() => (ruht ? null : lade())).catch(() => { if (!ruht) window.addEventListener("online", nochmal, { once: true }); }); };
  offen += 1; if (da || wartet(lager)) los(); else hoerer.add(los);
  return () => { if (!ruht) offen -= 1; ruht = true; hoerer.delete(los); if (typeof window !== "undefined") window.removeEventListener("online", nochmal); };
}
/** Pour les bancs. */
export function _jaTorVergessen() { da = false; offen = 0; hoerer.clear(); }
