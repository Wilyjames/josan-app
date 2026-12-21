// ============================================================
//  M11 · PROJEKT-FORMAT-1204 — SCÈNE DU BANC projekt-format-css-grenze.test.js (revue indépendante, M3 04.12).
//  La VRAIE feuille de l'app ; un bouton d'import HORS Projekte (`.sec label.btn-ghost.filebtn.full`, comme App.jsx
//  et les autres modules) et le même geste DANS Projekte (`.rf-qm-projekte .sec label.btn-ghost`). Aucun réseau.
// ============================================================
import { css } from "../../../../styles.js";
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
document.getElementById("root").innerHTML = `
<div class="shell"><div class="content" style="width:600px">
  <section class="sec" id="draussen"><div class="sec-b">
    <label class="btn-ghost filebtn full" id="aussen"><span>Foto / PDF auswählen</span><input type="file" style="position:absolute;width:1px;height:1px;opacity:0"></label>
  </div></section>
  <div class="rf-qm-projekte"><section class="sec" id="drinnen"><div class="sec-b">
    <label class="btn-ghost sm" id="innen">Mengenermittlung importieren (xlsx)<input type="file" style="position:absolute;width:1px;height:1px;opacity:0"></label>
  </div></section></div>
</div></div>`;
document.body.dataset.bereit = "1";
