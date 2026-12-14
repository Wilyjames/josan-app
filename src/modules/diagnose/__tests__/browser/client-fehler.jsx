// ============================================================
//  N1 (13.12.2026) — SCÈNE « Fehler · SQLSTATE » de la Diagnose (captures), avec la colonne « Meldung ».
//  DONNÉES INVENTÉES, aucun réseau : un client injecté rend les lignes du compteur et leurs messages (tels que
//  meldungSaeubern les rend : le message anglais de Postgres d'un 57014 ne passe pas la liste blanche → aucun).
//  ?dark=1 · ?leer=1 (aucune ligne)
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import ClientFehlerTafel from "../../components/ClientFehlerTafel.jsx";

const q = new URLSearchParams(location.search);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
const Z = q.get("leer") === "1" ? [] : [
  { tag: "2026-12-07", ziel: "rpc:app_state_eigen_schreiben_eintrag", sqlstate: "23514", n: 2 },
  { tag: "2026-12-07", ziel: "kv:state:antraege", sqlstate: "23514", n: 1 },
  { tag: "2026-12-07", ziel: "rpc:tagesbericht_auftraege_lesen", sqlstate: "22023", n: 14 },
  { tag: "2026-12-06", ziel: "rpc:kv_zeilen_lesen", sqlstate: "57014", n: 9 },
  { tag: "2026-12-06", ziel: "rpc:app_state_eigen_lesen", sqlstate: "netz", n: 31 },
];
const M = [
  { tag: "2026-12-07", ziel: "rpc:app_state_eigen_schreiben_eintrag", sqlstate: "23514", meldung: "Dieser Tankbeleg wurde bereits eingereicht" },
  { tag: "2026-12-07", ziel: "kv:state:antraege", sqlstate: "23514", meldung: "Ungültiger Antrag „…“: Bis-Datum liegt vor Von-Datum. Nichts wurde gespeichert." },
  { tag: "2026-12-07", ziel: "rpc:tagesbericht_auftraege_lesen", sqlstate: "22023", meldung: "Datum außerhalb des Fensters (# Tage)" },
];
const client = { rpc: async (name) => ({ data: name === "client_fehler_meldungen" ? M : Z, error: null }) };
createRoot(document.getElementById("root")).render(<ClientFehlerTafel client={client} />);
