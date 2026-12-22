// ============================================================
//  Planspiel · WIRTSCHAFT JE PROJEKT (M.7, clé planspiel:wirtschaft_1222) — le bloc « Wirtschaft » en bas de la fiche (onglet « was »)
//  des lieux Finanzen et Projekte et de chaque Baustelle. L'écran est celui de l'hôte (PL_APP.wirtschaft.montieren, host/wirtschaft1222.js) :
//  ici, seulement son emplacement. Clé AUS : PL_APP n'a pas de champ « wirtschaft » → la fonction d'hier, à l'octet.
// ============================================================
(() => {
  const PL = window.PL;
  if (!PL || !PL.app) return;
  const W = () => { const a = window.PL_APP; return a && typeof a === "object" && "wirtschaft" in a ? a.wirtschaft : null; };
  const blatt0 = PL.app.blatt;
  function montieren() {
    const w = W(), wurzel = window.PL_WURZEL || document; if (!w) return;
    wurzel.querySelectorAll("[data-pl-wirtschaft]").forEach((el) => w.montieren(el, el.getAttribute("data-pl-wirtschaft")));
  }
  PL.app.blatt = (id, reiter) => {
    const b = blatt0(id, reiter), w = W();
    if (!w || !b || typeof id !== "string" || (reiter && reiter !== "was") || !w.ort(id)) return b;
    setTimeout(montieren, 0);
    return { ...b, inhalt: `${b.inhalt || ""}<div data-pl-wirtschaft="${PL.esc(id)}"></div>`, keine: false };
  };
})();
