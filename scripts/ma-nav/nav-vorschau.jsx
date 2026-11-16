// 08.11.2026 · LAUF 4 · B2 — monte la navigation MA (maTabbar/MaNav.jsx) seule, avec
// la feuille de la maison (src/styles.js, qui porte la palette MA intégrée par A1 :
// MA_APP_TOKENS_CSS + MA_APP_CSS dans QUALITAET_CSS), aux données de démo de la palette.
import { createRoot } from "react-dom/client";
import { css } from "../../src/styles.js";
import MaNav from "../../src/modules/maTabbar/MaNav.jsx";
import { Pastille } from "../../src/modules/maHeute/components/TabBadges.jsx";
import { SEED_PALETTE_NAV } from "../../src/modules/maTabbar/seedPalette.maTabbar.js";

const ZAHL = SEED_PALETTE_NAV.pastillen;

export async function monte({ tab = "heute", breit = false }) {
  const st = (t) => { const s = document.createElement("style"); s.textContent = t; document.head.append(s); };
  st(css);
  document.body.style.margin = "0";
  const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "/fonts/inter.css"; document.head.append(l);
  document.body.innerHTML = '<div class="app-bg"><div class="maapp" id="ma"></div></div>';
  createRoot(document.getElementById("ma")).render(
    <MaNav tab={tab} setTab={() => {}} breit={breit} name={SEED_PALETTE_NAV.name} rolle={SEED_PALETTE_NAV.rolle}
      pastille={(id, klasse) => <Pastille n={ZAHL[id] || 0} anker={"ma-tab-" + id + "-badge"} klasse={klasse} />} />);
  await new Promise((r) => setTimeout(r, 300));
}
