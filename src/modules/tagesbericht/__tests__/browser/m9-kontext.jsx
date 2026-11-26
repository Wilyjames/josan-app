// ============================================================
//  TAGESBERICHT · SCÈNE DU BANC NAVIGATEUR M9 (m9-kontext-browser.test.js) — Design TB.2 n° 15 et n° 16.
//  Le VRAI « Mein Tagesbericht » sur la démo de la maison (données INVENTÉES, aucun réseau), sous la VRAIE feuille.
//  ?k=design,josan,vorschlag  les clés tagesbericht:<k> allumées (avec tagesbericht:modul) ; aucune : le module seul.
//  ?dark=1                   html[data-theme=dark].
//  ?team=<onglet>            « Tagesberichte · Team » ouvert sur cet onglet, au lieu de « Mein Tagesbericht ».
//  ?stamm=echt               (sans la démo) le Stamm lu est celui de la fixture m9-stamm-echt.js : les fonctions RÉELLES et les
//                            titres de la table signal → fonction → tâche (bus actq, option C) ; la démo reste telle quelle.
//  ?rolle=admin|gf           sans la démo : un client simulé où tagesbericht_gf_punkte_offen rend darf_schliessen
//                            false (l'Administration) ou true (la GF) ; toute autre RPC est refusée (42501) (n° 12).
//  ?namen=1                  (avec rolle) tagesbericht_team rend deux personnes inventées (adresses seules) et
//                            tagesbericht_konten_namen le nom de la première (point 6). window.__rpc : les RPC appelées.
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import MeinTagesbericht from "../../components/MeinTagesbericht.jsx";
import TagesberichteTeam from "../../components/TagesberichteTeam.jsx";
import { _bancDialogClientSetzen } from "../../dialogRepository.js";
import { _bancClientSetzen } from "../../repository.js";
import { _bancKontenNamenClientSetzen } from "../../kontenNamen.js";
import { stammEcht } from "./m9-stamm-echt.js";

const q = new URLSearchParams(location.search);
const karte = { "tagesbericht:modul": "an" };
for (const k of (q.get("k") || "").split(",").filter(Boolean)) karte["tagesbericht:" + k] = "an";
const rolle = q.get("rolle");
setDemo(!rolle);
if (rolle) {
  const P1 = "00000000-0000-4000-8000-00000000a901", P2 = "00000000-0000-4000-8000-00000000a902";
  const mitNamen = q.get("namen") === "1";
  window.__rpc = [];
  const client = { rpc: async (name) => {
    window.__rpc.push(name);
    if (name === "tagesbericht_gf_punkte_offen") return { data: { heute: "2026-11-26", darf_schliessen: rolle !== "admin", punkte: [] }, error: null };
    if (mitNamen && name === "tagesbericht_team") return { data: { personen: [{ profil_id: P1, email: "buero.eins@m9.test" }, { profil_id: P2, email: "konto.zwei@m9.test" }], tage: [] }, error: null };
    if (mitNamen && name === "tagesbericht_konten_namen") return { data: [{ profil_id: P1, name: "Büro Eins (Profil)" }], error: null };
    return { data: null, error: { code: "42501", message: "Keine Berechtigung" } };
  } };
  _bancDialogClientSetzen(client);
  _bancClientSetzen(client);
  _bancKontenNamenClientSetzen(client);
}
schalterLeserSetzen(() => karte);
if (!rolle && q.get("stamm") === "echt") {
  // hors démo (le magasin de démo est gelé) : un client de banc qui ne rend QUE le Stamm de la fixture ; toute autre
  // RPC est refusée (42501), aucun réseau. window.__rpc : les RPC appelées.
  setDemo(false);
  window.__rpc = [];
  const client = { rpc: async (name) => {
    window.__rpc.push(name);
    if (name === "tagesbericht_stamm_lesen") return { data: { einstellungen: { standardzeit: { von: "07:00", bis: "16:00" } }, ...stammEcht(), zuordnungen: [], personen: [] }, error: null };
    return { data: null, error: { code: "42501", message: "Keine Berechtigung" } };
  } };
  _bancDialogClientSetzen(client);
  _bancClientSetzen(client);
  _bancKontenNamenClientSetzen(client);
}
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";

const s = document.createElement("style");
s.textContent = css;
document.head.appendChild(s);

createRoot(document.getElementById("root")).render(
  <main className="content">
    {q.get("team") ? <TagesberichteTeam start={q.get("team")} /> : <MeinTagesbericht ansicht="tag" />}
  </main>,
);
