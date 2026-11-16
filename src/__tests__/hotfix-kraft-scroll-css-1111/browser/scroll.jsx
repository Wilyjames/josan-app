/* eslint-disable react-refresh/only-export-components -- scène de banc, jamais servie en HMR */
// ============================================================
//  HOTFIX-KRAFT-SCROLL-CSS (11.11.2026, « quand on scrolle pb de css ») · scène du banc :
//  le panneau « Neu von Mitarbeitern » (KraftstoffMaEingang) dans la coque du bureau, sous
//  une barre du haut COLLANTE (.mainbar, « KW 46 · 09.11-15.11.26 »), feuilles RÉELLES
//  (styles.js), mode démo (aucun réseau). Assez de lignes pour que la liste DÉFILE en
//  Tag, en KW et en Monat. DONNÉES ERFUNDEN : noms fictifs neutres (Muster N), plaques
//  inventées — aucune personne réelle.
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../styles.js";
import { setDemo } from "../../../lib/storage.js";
import KraftstoffMaEingang from "../../../modules/kraftstoff/components/KraftstoffMaEingang.jsx";

setDemo(true);   // KEIN Netz

const TAGE = ["2026-10-28", "2026-11-03", "2026-11-09", "2026-11-10", "2026-11-11"];
const EINTRAEGE = [];
TAGE.forEach((tag, t) => {
  for (let i = 0; i < 4; i++) {
    const n = t * 4 + i + 1, beleg = i % 2 === 0;
    EINTRAEGE.push({ id: (beleg ? "mb:" : "ma:") + n, titel: `Muster ${n} · DA-XY ${1000 + n}`, datum: `${tag}T0${5 + i}:10:00.000Z`,
      baustelle: "Baustelle " + ["Nord", "Süd", "West"][n % 3], meta: beleg ? ["48,10 €", "Tankbeleg eingereicht"] : ["60,00 €", "120 km", "Anfrage"],
      marke: beleg ? { text: "Beleg zu prüfen", ton: "blue" } : { text: "Anfrage offen", ton: "amber" } });
  }
});

function Buehne() {
  return (
    <div className="app-bg"><div className="shell">
      <main className="main">
        <header className="mainbar no-print" data-testid="kw-leiste"><div className="mainbar-t">KW 46 · 09.11-15.11.26</div></header>
        <div className="content">
          <div className="warn-gross" role="alert" style={{ marginBottom: 12 }}>1 Tankbeleg FEHLT — <b>→ Belege &amp; Konten</b></div>
          <KraftstoffMaEingang eintraege={EINTRAEGE} titel="Neu von Mitarbeitern: 10 Anfragen · 10 Belege"
            leer="Keine neue Kraftstoff-Anfrage und kein neuer Beleg von Mitarbeitern." />
          <div style={{ height: "120vh" }} />
        </div>
      </main>
    </div></div>);
}
const s = document.createElement("style");
s.textContent = css;
document.head.prepend(s);
createRoot(document.getElementById("root")).render(<Buehne />);
