// Monte un composant seul, sur une page vide, avec LA feuille réelle de l'app (styles.js,
// donc QUALITAET_CSS avec la palette MA) sous la racine .maapp. Plus de ma-shell.css :
// le prototype MA est retiré, la palette (src/styles/ma-app*.js) est la seule source.
// 08.11.2026 (B1, ajout) : `stil` facultatif — un module de style de plus (ex. le CSS converti d'un écran).
import { createRoot } from "react-dom/client";
import { css } from "../../src/styles.js";
export async function monte(chemin, a = null, b = {}) {
  // monte(chemin, props) (A1) ou monte(chemin, "/src/…css", props) (B1, --stil)
  const stil = typeof a === "string" ? a : null, props = typeof a === "string" ? b || {} : a || {};
  if (stil) await import(/* @vite-ignore */ stil);
  const m = await import(/* @vite-ignore */ chemin);
  const st = document.createElement("style"); st.textContent = css + "html,body{margin:0;font-family:var(--jf)}"; /* comme index.html */ document.head.appendChild(st);
  document.body.innerHTML = '<div id="vorschau" class="maapp"></div>';
  document.body.style.margin = "0";
  createRoot(document.getElementById("vorschau")).render(<m.default {...props} />);
}
