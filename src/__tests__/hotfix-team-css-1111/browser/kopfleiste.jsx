// ============================================================
//  HOTFIX-TEAM-CSS (11.11.2026) · scène du banc navigateur : la coque du Dispo autour de Team
//  (.shell › .main › header.mainbar + .content › [section.zentrale] + #komm-maquette.teamapp), feuilles RÉELLES
//  (styles.js + kommRahmen.css). `?bande=1` : le profil voit la bande du Ressort (≥ 2 écrans de Kommunikation) ;
//  sans paramètre : il ne voit que Team (Statistiker, Kraftstoff, Fuhrpark, Material, LN, Projektmanager) — pas de bande.
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../styles.js";
import "../../../modules/dispoteam/komm/kommRahmen.css";

const bande = new URLSearchParams(location.search).get("bande") === "1";
const s = document.createElement("style");
s.textContent = css;
document.head.prepend(s);
createRoot(document.getElementById("root")).render(
  <div className="app-bg"><div className="shell"><main className="main">
    <header className="mainbar no-print"><div className="mainbar-t">Team</div>
      <div className="mainbar-tools no-print">
        <button type="button" className="mbt" data-anker="schale-suche-oeffnen" aria-label="Suche">S</button>
        <span className="nbell-wrap"><button type="button" className="nbell has" aria-label="Benachrichtigungen (4)">G</button></span>
        <button type="button" className="mbt" aria-label="Abmelden">A</button>
      </div></header>
    <div className="content">
      {bande && <section className="zentrale no-print"><nav className="zentrale-glieder"><button type="button" className="zentrale-glied an">Team</button></nav></section>}
      <div id="komm-maquette" className="teamapp" style={{ height: 500 }}><div id="app" className="app" data-view="list"><div id="left" /><div id="right" /></div></div>
    </div>
  </main></div></div>);
