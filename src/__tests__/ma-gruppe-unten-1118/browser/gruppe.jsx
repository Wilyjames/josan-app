// ============================================================
//  18.11.2026 · 1129i (c) · scène du banc navigateur : le groupe vu par le MA (TeamGruppe.jsx RÉEL, maGruppeAnsicht
//  RÉELLE, feuilles RÉELLES styles.js + MA_APP_CSS) dans un cadre .maapp de la hauteur de l'écran. Groupe de projet
//  ERFUNDEN de 30 messages (MA-n, aucun nom). `window.__mehr()` ajoute un message (comme un message reçu). Aucun réseau.
// ============================================================
import { createRoot } from "react-dom/client"; import { useEffect, useState } from "react";
import { css } from "../../../styles.js";
import { MA_APP_CSS } from "../../../styles/ma-app.js";
import TeamGruppe from "../../../modules/maTeamB2/TeamGruppe.jsx";
import { maGruppeAnsicht } from "../../../modules/maTeamB2/maGruppeAnsicht.js";

const s = document.createElement("style");
s.textContent = css + "\n" + MA_APP_CSS + "\nhtml,body,#root{margin:0;height:100%}.maapp{height:100%;display:flex;flex-direction:column}.maapp>.mx-chat{flex:1;min-height:0;display:flex;flex-direction:column}";
document.head.prepend(s);

const nachricht = (i) => ({ id: "v" + i, am: new Date(Date.UTC(2026, 10, 18, 6, i)).toISOString(), mein: i % 3 === 0, wer: i % 3 === 0 ? "MA-13" : "MA-" + (4 + (i % 5)),
  text: "VT Gruppe Nachricht " + i, zurueckgezogen: false, bestaetigung: false, bestaetigt: false, bestaetigt_zahl: 0, bestaetigt_von: null });
const gruppe = (n) => ({ id: "g-vt", name: "VT Projektgruppe", typ: "projekt", bild: null, verwalter: false,
  mitglieder: [{ id: "ma-13", name: "MA-13", verwalter: false, ich: true }, { id: "ma-4", name: "MA-4", verwalter: true, ich: false }],
  nachrichten: Array.from({ length: n }, (_, i) => nachricht(i + 1)) });

export function Szene() {
  const [n, setN] = useState(30);
  useEffect(() => { window.__mehr = () => setN((x) => x + 1); }, []);
  return <div className="maapp"><TeamGruppe ansicht={maGruppeAnsicht(gruppe(n), { jetzt: "2026-11-18T08:00:00Z" })} /></div>;
}
createRoot(document.getElementById("root")).render(<Szene />);
