// ============================================================
//  SCÈNE DU BANC NAVIGATEUR M9 — la boîte Bestaetigen (bus aq4q, planche « Bestätigungen »), sous la VRAIE feuille.
//  Les cinq boîtes du Tagesbericht, avec les props de leurs appelants (gefahr comme FrageHost : sauf false explicite).
//  ?fall=tagedit|verlauf|stufe|geplant|vorschlag   ?k=design  (tagesbericht:modul toujours allumée)   ?dark=1
//  Aucun réseau, aucune donnée réelle.
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../styles.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import Bestaetigen from "../../Bestaetigen.jsx";

const q = new URLSearchParams(location.search);
const karte = { "tagesbericht:modul": "an" };
for (const k of (q.get("k") || "").split(",").filter(Boolean)) karte["tagesbericht:" + k] = "an";
schalterLeserSetzen(() => karte);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);

const FAELLE = {
  tagedit: { titel: "Diesen Text endgültig schwärzen?", text: "Er wird gelöscht und kann nicht wiederhergestellt werden. Die Person sieht unter „Meine Daten“, dass die Geschäftsführung geschwärzt hat.", okLabel: "Schwärzen", gefahr: true },
  verlauf: { titel: "Verlauf dieses Tages schwärzen?", text: "Frühere Status- und Zeitangaben dieses Tages werden endgültig gelöscht. Der Vermerk „geschwärzt“ bleibt.", okLabel: "Schwärzen", gefahr: true },
  stufe: { titel: "Diesen Text schwärzen?", text: "Der Text wird endgültig gelöscht. Der Vermerk „geschwärzt“ bleibt.", okLabel: "Schwärzen", gefahr: true },
  geplant: { titel: "3 geplante Punkte als erledigt übernehmen?", okLabel: "Übernehmen", gefahr: false },
  // comme VorschlagPanel : gefahr false sous la clé design seule
  vorschlag: { titel: "Vorschlag abschalten?", text: "Dann wird für deinen Bericht nichts mehr aus dem Cockpit gelesen. Du kannst ihn jederzeit wieder einschalten.", okLabel: "Abschalten", gefahr: !karte["tagesbericht:design"] },
};
const f = FAELLE[q.get("fall")] || FAELLE.tagedit;
createRoot(document.getElementById("root")).render(
  <main className="content"><Bestaetigen {...f} abbrechenLabel="Abbrechen" onOk={() => {}} onAbbrechen={() => {}} /></main>,
);
