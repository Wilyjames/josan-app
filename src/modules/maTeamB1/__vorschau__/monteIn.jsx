// B1 · monte une vue de prévisualisation dans un nœud de l'app déjà ouverte (harnais werkzeug/coque-team.cjs).
import { createRoot } from "react-dom/client";
export async function monteIn(el, chemin) {
  const m = await import(/* @vite-ignore */ chemin);
  createRoot(el).render(<m.default />);
}
