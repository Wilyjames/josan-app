// Monte un composant de src/modules/ma-design/ seul, sur une page vide, avec le style commun.
import { createRoot } from "react-dom/client";
import "../../src/modules/ma-design/ma-stil.js";
// 08.11.2026 (B1, ajout) : `stil` facultatif — un module de style de plus (ex. le CSS de team.html#ma).
export async function monte(chemin, stil = null) {
  if (stil) await import(/* @vite-ignore */ stil);
  const m = await import(/* @vite-ignore */ chemin);
  document.body.innerHTML = '<div id="vorschau"></div>';
  document.body.style.margin = "0";
  createRoot(document.getElementById("vorschau")).render(<m.default />);
}
