// Bühne du banc navigateur (revue stammdaten 11.11.2026) : le VRAI
// BaustellenAdressenPanel monté par react-dom/client, avec une petite
// réplique de mutiereStammdaten (optimiste, rejouée sur la « vérité du
// serveur », relecture du serveur en cas de refus — comme App.jsx:2441).
import { createElement as h, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import BaustellenAdressenPanel from "../../../modules/stammdaten/BaustellenAdressenPanel.jsx";

const B = { server: null, schreibungen: 0, refus: false, toasts: [], setze: null };
let setzeSd = () => {};
B.setze = (neu) => flushSync(() => setzeSd(neu));   // un autre appareil écrit (temps réel)
const mutiere = async (m) => {
  setzeSd((d) => m(d));
  await new Promise((r) => setTimeout(r, 10));
  if (B.refus) { setzeSd(B.server); throw new Error("Stammdaten nicht gespeichert — der Server hat die Änderung abgelehnt."); }
  B.server = m(B.server); B.schreibungen++; setzeSd(B.server); return B.server;
};
const toast = (t, art) => B.toasts.push([t, art || "ok"]);
export default function Wurzel({ start }) {
  const [sd, setSd] = useState(start);
  useEffect(() => { setzeSd = setSd; }, []);
  return h(BaustellenAdressenPanel, { weeks: [], stammdaten: sd, mutiereStammdaten: mutiere, drole: "unterkunft", toast });
}
function montiere(start) { B.server = start; createRoot(document.getElementById("app")).render(h(Wurzel, { start })); }
window.__b = B;
window.__montiere = montiere;
