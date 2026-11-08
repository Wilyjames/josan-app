// Monte un composant de src/modules/ma-design/ seul, sur une page vide, avec le style commun.
import { createRoot } from "react-dom/client";
import "../../src/modules/ma-design/ma-stil.js";
export async function monte(chemin) {
  const m = await import(/* @vite-ignore */ chemin);
  document.body.innerHTML = '<div id="vorschau"></div>';
  document.body.style.margin = "0";
  createRoot(document.getElementById("vorschau")).render(<m.default />);
}
