/* eslint-disable react-refresh/only-export-components -- scène de banc */
// C2-EINSTELLEN 8 — scène : le bloc « Einstellungen: was fehlt » sous la vraie feuille de l'app. Portes de mémoire, DONNÉES INVENTÉES.
import { createRoot } from "react-dom/client";
import { useState } from "react";
import { css } from "../../../../styles.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { standardRpcErsetzen } from "../../repository.js";
import WasFehlt from "../../WasFehlt.jsx";

const q = new URLSearchParams(location.search); document.documentElement.dataset.theme = q.get("theme") || "light";
schalterLeserSetzen(() => ({ "standardwerte:rechnen_1223": "an", "einstellungen:was_fehlt_1223": "an" }));
let werte = [], regeln = { kandidatAbKm: 5000, kandidatAbMinuten: 3000, kandidatVerknuepfung: "und" };
standardRpcErsetzen(async (n, a) => { if (n === "standardwert_setzen") { werte = werte.filter((z) => z.schluessel !== a.p_schluessel); if (a.p_wert != null) werte.push({ schluessel: a.p_schluessel, wert: a.p_wert }); } return { werte: [...werte], darf_regeln: true }; });
const tueren = { regeln: async () => regeln, bettSetzen: async (p) => { regeln = { ...regeln, ...p }; }, material: async () => ({ inventar: [{ id: "a", name: "Eimer" }, { id: "b", name: "Box", preis: 45, mindest: 2 }] }),
  fuhrpark: async () => ({ fahrzeuge: [{ id: "f" }] }), projekte: async () => [{ id: "p", preise: {}, budget: {} }], haeuser: async () => [], verwaltung: async () => ({ maDokumente: [{ id: "d", mitarbeiterId: "m", typId: "t", ablaufAm: "2020-01-01" }] }), kataloge: async () => ({}), mail: async () => { throw new Error("weg"); }, ziele: async () => [] };
window.ziele = []; window.toasts = [];
function Buehne() {
  const [sd, setSd] = useState({ mitarbeiter: [{ id: "m", name: "Test Eins" }] });
  return <div className="app" style={{ padding: 12 }}><style>{css}</style><section className="sec"><div className="sec-b"><WasFehlt sd={sd} setStammdaten={setSd} weeks={[]} darf onZiel={(z) => window.ziele.push(z.view)} toast={(t) => window.toasts.push(t)} tueren={tueren} /></div></section></div>;
}
createRoot(document.getElementById("root")).render(<Buehne />);
