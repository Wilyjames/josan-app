// ============================================================
//  TAGESBERICHT · SCÈNE DU BANC NAVIGATEUR M9 (m9-kontext-browser.test.js) — Design TB.2 n° 15 et n° 16.
//  Le VRAI « Mein Tagesbericht » sur la démo de la maison (données INVENTÉES, aucun réseau), sous la VRAIE feuille.
//  ?k=design,josan,vorschlag  les clés tagesbericht:<k> allumées (avec tagesbericht:modul) ; aucune : le module seul.
//  ?dark=1                   html[data-theme=dark].
//  ?team=<onglet>            « Tagesberichte · Team » ouvert sur cet onglet, au lieu de « Mein Tagesbericht ».
//  ?rolle=admin|gf           sans la démo : un client simulé où tagesbericht_gf_punkte_offen rend darf_schliessen
//                            false (l'Administration) ou true (la GF) ; toute autre RPC est refusée (42501) (n° 12).
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import MeinTagesbericht from "../../components/MeinTagesbericht.jsx";
import TagesberichteTeam from "../../components/TagesberichteTeam.jsx";
import { _bancDialogClientSetzen } from "../../dialogRepository.js";
import { _bancClientSetzen } from "../../repository.js";

const q = new URLSearchParams(location.search);
const karte = { "tagesbericht:modul": "an" };
for (const k of (q.get("k") || "").split(",").filter(Boolean)) karte["tagesbericht:" + k] = "an";
const rolle = q.get("rolle");
setDemo(!rolle);
if (rolle) {
  const client = { rpc: async (name) => (name === "tagesbericht_gf_punkte_offen"
    ? { data: { heute: "2026-11-26", darf_schliessen: rolle !== "admin", punkte: [] }, error: null }
    : { data: null, error: { code: "42501", message: "Keine Berechtigung" } }) };
  _bancDialogClientSetzen(client);
  _bancClientSetzen(client);
}
schalterLeserSetzen(() => karte);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";

const s = document.createElement("style");
s.textContent = css;
document.head.appendChild(s);

createRoot(document.getElementById("root")).render(
  <main className="content">
    {q.get("team") ? <TagesberichteTeam start={q.get("team")} /> : <MeinTagesbericht ansicht="tag" />}
  </main>,
);
