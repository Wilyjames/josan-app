// La scène des bancs du recadrage : un parent qui se re-rend (comme TeamGruppen / NeueGruppe à chaque frappe ou
// message reçu) et passe un `onAbbrechen` NEUF à chaque rendu, comme les trois appelants de la maison.
// `mitTt` : avec ou sans la prop `tt` (sans elle, le défaut `(s) => s` est une fonction neuve à chaque rendu).
export const buehne = (mitTt) => `
import { createRoot } from "react-dom/client";
import { useState, useEffect } from "react";
import BildZuschnitt from "src/modules/gemeinsam/BildZuschnitt.jsx";
window.__fertig = []; window.__urls = 0; window.__zu = 0;
const alt = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { window.__urls++; return alt(b); };
const tt = (s) => s;
function Eltern() {
  const [datei, setDatei] = useState(null); const [, setN] = useState(0);
  useEffect(() => { const c = document.createElement("canvas"); c.width = 800; c.height = 600; c.getContext("2d").fillRect(0, 0, 800, 600); c.toBlob((b) => setDatei(b)); window.__elternNeu = () => setN((n) => n + 1); }, []);
  return <div>{datei && <BildZuschnitt datei={datei} ${mitTt ? "tt={tt}" : ""} onFertig={(d) => { window.__fertig.push(String(d).slice(0, 22)); }} onAbbrechen={(m) => { window.__zu++; }} />}</div>;
}
createRoot(document.getElementById("wurzel")).render(<Eltern />);
`;
export const BILD_DA = '[data-anker="bild.zuschnitt.feld"] img';
