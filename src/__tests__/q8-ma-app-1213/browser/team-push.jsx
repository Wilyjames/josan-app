// ============================================================
//  J2 · 13.12.2026 (Z1, point e) — SCÈNE : la puce « Benachrichtigungen aus » de Team, aucun réseau.
//  Le VRAI TeamChats (pushAus) dans la coque du MA (.maapp), sous la VRAIE feuille (styles.js + team-b1.css).
//  ?breit=1 (bureau : liste + panneau) · ?dark=1. Mesure : window.__abgeschnitten (scrollWidth > clientWidth).
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../styles.js";
import TeamChats from "../../../modules/maTeamB1/TeamChats.jsx";

const q = new URLSearchParams(location.search);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const st = document.createElement("style");
st.textContent = css;
document.head.appendChild(st);
const breit = q.get("breit") === "1";
createRoot(document.getElementById("root")).render(
  <div className="app-bg"><div className="maapp"><div className="macontent" data-ma-tab="team"><div className="mx-team">
    <TeamChats zeilen={[]} pushAus breit={breit} />
  </div></div></div></div>);
setTimeout(() => {
  const b = document.querySelector(".mx-team-push b");
  const r = b && b.getBoundingClientRect();
  window.__abgeschnitten = b ? { text: b.textContent, scroll: b.scrollWidth, client: b.clientWidth, cut: b.scrollWidth > b.clientWidth + 0.5, hoehe: Math.round(r.height), seite: document.documentElement.scrollWidth > innerWidth } : null;
  window.__bereit = true;
}, 400);
