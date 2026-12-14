// ============================================================
//  Z1 · Q2 6.A3 (13.12.2026) — SCÈNE « Ziele des Tages » (captures). Le VRAI « Mein Tagesbericht » sur la démo de la
//  maison (données INVENTÉES, aucun réseau), la file du profil principal inventée (teamleiter : 2 Aufgaben überfällig,
//  1 blockiert). ?q2=1 (zwilling:q2_konzept_1213) · ?k=design,… (tagesbericht:<k>) · ?leer=1 (file non lue) · ?dark=1
// ============================================================
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import MeinTagesbericht from "../../components/MeinTagesbericht.jsx";

const q = new URLSearchParams(location.search);
const karte = { "tagesbericht:modul": "an", ...(q.get("q2") === "1" ? { "zwilling:q2_konzept_1213": "an" } : {}) };
for (const k of (q.get("k") || "").split(",").filter(Boolean)) karte["tagesbericht:" + k] = "an";
setDemo(true);
schalterLeserSetzen(() => karte);
_readFromFuerBank(karte);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
try { localStorage.clear(); } catch { /* */ }
const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);

const WELT = { jetzt: new Date().toISOString(), lvAlarm: [], todosUeberfaellig: 2, todosBlockiert: 1, tauschOffen: [], ketteSchritteWartend: [],
  pflichtVorEinsatz: [], dokumentAuffaelligkeiten: [], anforderungUeberfaelligKraftstoff: [], einweisungFehlt: [], abwesenheitOffen: [], lohnAbrechnungUngesehen: 0 };
createRoot(document.getElementById("root")).render(
  <QueryClientProvider client={new QueryClient()}><div className="shell">
    <main className="content" style={{ gridColumn: "1 / -1" }}>
      <MeinTagesbericht ansicht="tag" drole="teamleiter" vorratWelt={q.get("leer") === "1" ? null : WELT} />
    </main>
  </div></QueryClientProvider>,
);
