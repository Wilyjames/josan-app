// ============================================================
//  30.10.2026 · K3-W1F-2 — Audit 2026-10-30, Befund 04-15.
//
//  UN TIPP N'EST PAS UNE ÉCRITURE. Chaque tap sur un jour de disponibilité
//  réécrivait `state:verf` entier (jusqu'à deux écritures par jour pour
//  revenir en arrière). L'écran change tout de suite ; l'écriture attend que
//  les doigts se reposent (`ms`), et seule la DERNIÈRE valeur part.
//
//  Rien ne se perd : la fermeture de la page (`pagehide`, onglet caché)
//  envoie ce qui attend, et `sSet` dépose dans la file avant le réseau.
// ============================================================
export function entprellt(ms = 1200) {
  let uhr = null;
  let offen = null;
  const spuelen = () => {
    if (uhr) { clearTimeout(uhr); uhr = null; }
    const fn = offen; offen = null;
    if (fn) { try { return fn(); } catch (e) { console.warn("[entprellt]", e); } }
    return undefined;
  };
  const plane = (fn) => {
    offen = fn;
    if (uhr) clearTimeout(uhr);
    uhr = setTimeout(spuelen, ms);
  };
  return { plane, spuelen, hatOffene: () => offen !== null };
}

/** L'écriture de `state:verf`, une seule pour toute l'app. */
export const verfSchreiber = entprellt(1200);

if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
  window.addEventListener("pagehide", () => verfSchreiber.spuelen());
  if (typeof document !== "undefined") document.addEventListener("visibilitychange", () => { if (document.hidden) verfSchreiber.spuelen(); });
}
