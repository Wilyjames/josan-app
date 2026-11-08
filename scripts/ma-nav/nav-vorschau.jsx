// 08.11.2026 · LAUF 4 · B2 — monte la navigation MA (maTabbar/MaNav.jsx) seule, avec
// la feuille de la maison (src/styles.js) et la palette de Wilfrid (jetons + composants,
// préparés par scripts/ma-nav/nav-porte.cjs), aux données de démo de la maquette.
import { createRoot } from "react-dom/client";
import { css } from "../../src/styles.js";
import MaNav from "../../src/modules/maTabbar/MaNav.jsx";
import { Pastille } from "../../src/modules/maHeute/components/TabBadges.jsx";
import { DEMO_TABBAR } from "../../src/modules/maTabbarB2/demoDaten.js";

const ZAHL = Object.fromEntries(DEMO_TABBAR.map((t) => [t.id === "team" ? "chat" : t.id, t.n]));

export async function monte({ palette, tokens, tab = "heute", breit = false }) {
  const st = (t) => { const s = document.createElement("style"); s.textContent = t; document.head.append(s); };
  st(css); st(tokens); st(palette);
  document.body.style.margin = "0";
  const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "/fonts/inter.css"; document.head.append(l);
  document.body.innerHTML = '<div class="app-bg"><div class="maapp" id="ma"></div></div>';
  createRoot(document.getElementById("ma")).render(
    <MaNav tab={tab} setTab={() => {}} breit={breit} name="MA-13" rolle="Sakra"
      pastille={(id, klasse) => <Pastille n={ZAHL[id] || 0} anker={"ma-tab-" + id + "-badge"} klasse={klasse} />} />);
  await new Promise((r) => setTimeout(r, 300));
}
