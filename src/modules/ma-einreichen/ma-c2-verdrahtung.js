// Branchement des écrans C2 convertis (MaC2Einreichen.jsx) : la maquette
// délègue ses gestes par data-a / data-v ; on lit le même attribut ici.
// Aucune écriture, aucune lecture d'identité : le geste remonte à l'hôte.
export function lies(e) {
  const root = e.currentTarget;
  if (e.target === root) return { a: "hintergrund", v: null };
  const b = e.target.closest && e.target.closest("[data-a]");
  if (!b || !root.contains(b)) return null;
  return { a: b.getAttribute("data-a"), v: b.getAttribute("data-v") };
}

// clé de la maquette (team.html FORMS) → id de l'entrée de prod
export const C2_ZU_PROD = Object.freeze({
  ln: "ln", tank: "tankbeleg", krank: "krank", urlaub: "urlaub", tausch: "schicht_tausch",
  problem: "problem", material: "material", vorschuss: "vorschuss", gespraech: "gespraech", sonst: "sonstiges",
});
