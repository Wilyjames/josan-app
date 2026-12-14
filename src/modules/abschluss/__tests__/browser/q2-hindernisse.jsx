// ============================================================
//  Z1 · Q2 6.L4 (13.12.2026) — SCÈNE « Was den Abschluss aufhält » (captures). DONNÉES INVENTÉES, aucun réseau, aucun montant.
//  ?q2=1 (zwilling:q2_konzept_1213) · ?dark=1 · ?m=AAAA-MM (mois, défaut : le mois précédent) · ?leer=1 (rien d'ouvert)
// ============================================================
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { queryClient } from "../../../../data/queryClient.js";
import { abschlussPruefung } from "../../logic.js";
import MonatsAbschluss from "../../components/MonatsAbschluss.jsx";

const q = new URLSearchParams(location.search);
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const karte = q.get("q2") === "1" ? { "zwilling:q2_konzept_1213": "an" } : {};
schalterLeserSetzen(() => karte); _readFromFuerBank(karte);
const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);

const heute = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
const vor = (() => { const [j, m] = heute.slice(0, 7).split("-").map(Number); return m === 1 ? `${j - 1}-12` : `${j}-${String(m - 1).padStart(2, "0")}`; })();
const monat = q.get("m") || vor;
const pruefung = q.get("leer") === "1" ? abschlussPruefung({ monat })
  : abschlussPruefung({ monat, offeneBelege: 2, offeneIstZeiten: 3, offeneVorschlaege: 1, offeneKlaerungen: 1, lohnBlocker: 1 });
queryClient.setQueryData(["abschluss", monat], { monat, status: "offen", verlauf: [] });
createRoot(document.getElementById("root")).render(
  <QueryClientProvider client={queryClient}><div className="shell"><aside className="side no-print" aria-label="Menü (Attrappe)" /><main className="main"><div className="content">
    <MonatsAbschluss monat={monat} monatLabel={monat} pruefung={pruefung} lohnRes={null} drole="lohn" toast={() => {}} goto={() => {}} schreibRechte={null} nurZustand />
  </div></main></div></QueryClientProvider>,
);
