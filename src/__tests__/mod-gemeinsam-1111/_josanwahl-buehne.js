// La scène commune des bancs JosanWahl : une « fenêtre » qui se ferme à Échap comme celles de la maison
// (écouteur sur window : Bestaetigen.jsx, DokumentLeser.jsx, maDesign2/Blatt.jsx …), une liste de 40 Baustellen
// dont la 31e est choisie, une liste de filtre en lecture seule verrouillée, et un champ après.
export const BUEHNE = `
import { createRoot } from "react-dom/client";
import { useState, useEffect } from "react";
import JosanWahl from "src/modules/gemeinsam/JosanWahl.jsx";
window.__fensterZu = 0; window.__wahl = []; window.__messungen = 0;
function Fenster() {
  const [v, setV] = useState("o30");
  useEffect(() => { const k = (e) => { if (e.key === "Escape") window.__fensterZu++; }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, []);
  return <div style={{ padding: 40 }}>
    <JosanWahl value={v} onChange={(e) => { window.__wahl.push(e.target.value); setV(e.target.value); }} data-anker="lang">
      {Array.from({ length: 40 }, (_, i) => <option key={i} value={"o" + i}>{"Baustelle " + i}</option>)}
    </JosanWahl>
    <JosanWahl lesen disabled value="x" onChange={(e) => window.__wahl.push("GESPERRT:" + e.target.value)} data-anker="gesperrt">
      <option value="x">X</option><option value="y">Y</option>
    </JosanWahl>
    <JosanWahl lesen value="x" onChange={(e) => window.__wahl.push("LESEN:" + e.target.value)} data-anker="lesen">
      <option value="x">X</option><option value="y">Y</option>
    </JosanWahl>
    <input id="danach" />
  </div>;
}
createRoot(document.getElementById("wurzel")).render(<Fenster />);
`;
/** Où est la ligne (sélecteur) par rapport à la partie visible de la feuille. */
export const zeileSichtbar = (page, sel) => page.evaluate((sel) => {
  const b = document.querySelector(".jw-blatt"), o = b && b.querySelector(sel);
  if (!o) return null;
  const rb = b.getBoundingClientRect(), ro = o.getBoundingClientRect();
  return { text: o.textContent.replace("✓", ""), ganz: ro.top >= rb.top - 0.5 && ro.bottom <= rb.bottom + 0.5 };
}, sel);
