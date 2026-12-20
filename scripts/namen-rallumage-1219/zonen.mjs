// ============================================================
//  V2-MZ · LA LECTURE DES ZONES V2 D'UN ÉCRAN (banc des noms, ordre COORD 08:58Z). Exécutée DANS la page (page.evaluate).
//  Une zone qui n'est pas rendue (display:none ou visibility:hidden sur elle ou un ancêtre, offsetParent null hors position fixed,
//  boîte 0×0) n'est PAS lue : innerText d'un élément non rendu rend son textContent, <style> compris — faux positif du 19.12
//  (SECTION[data-anker="v2.terrain.leitung"], display:none à 1280, sous concept:v2_ecran_terrain_1217). Une zone rendue est lue
//  par innerText : ce qui y est visible, <style> visible compris, reste relevé. Preuve : zonen-beweis.mjs (deux cas).
//  Aucune dépendance : la fonction est sérialisée telle quelle vers le navigateur.
// ============================================================
export function zonenLesen() {
  const SEL = "[data-anker^='v2'], [class^='v2'], [class*=' v2']";
  const rendu = (z) => {
    const r = z.getBoundingClientRect(); if (!(r.width > 0 && r.height > 0)) return false;
    for (let e = z; e && e !== document.documentElement; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.display === "none" || cs.visibility === "hidden" || cs.visibility === "collapse") return false; }
    return z.offsetParent !== null || getComputedStyle(z).position === "fixed";
  };
  const oben = [...document.querySelectorAll(SEL)].filter((z) => !z.parentElement || !z.parentElement.closest(SEL));
  const zonen = oben.filter(rendu);
  return { v2: zonen.map((z) => z.innerText || "").join("\n"), seite: (document.querySelector("main") || document.body).innerText || "", zonen: zonen.length, verborgen: oben.length - zonen.length };
}
