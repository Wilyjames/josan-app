// ============================================================
//  12.12 · projekte:soll_lv_gruppen_1212 — SCÈNE DU BANC NAVIGATEUR (soll-lv-gruppen-1212-browser.test.js).
//  Le VRAI écran Projekte (ProjekteBereich) sous la VRAIE feuille, un projet INVENTÉ à la forme d'Offenbach
//  (fixtures/soll-lv-1212.js : Los au LV « Sicherungsleistungen 2027 », Soll saisi 150 / 100 seulement), aucun réseau.
//  ?an=1  la clé projekte:soll_lv_gruppen_1212 = « an » (sinon absente = AUS) ;  ?dark=1  html[data-theme=dark].
// ============================================================
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { queryClient } from "../../../../data/queryClient.js";
import { PROJEKTE_QK } from "../../repository.js";
import ProjekteBereich from "../../components/ProjekteBereich.jsx";
import { projektLv } from "../fixtures/soll-lv-1212.js";

const q = new URLSearchParams(location.search);
const karte = q.get("an") === "1" ? { "projekte:soll_lv_gruppen_1212": "an" } : {};
setDemo(true);
schalterLeserSetzen(() => karte);
_readFromFuerBank(karte);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
try { localStorage.clear(); } catch { /* */ }
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

const TITEL = "BS OFF Musterplatz (erfunden)";
// l'Ist corrigé à la main (n°109) pour des volumes de chantier, le plan pour le reste
const projekt = projektLv({ istKorrektur: { "150": 6420, "100": 7350, "325": 1120 } });
const PERS = (nom, fn) => ({ name: nom, perDay: [0, 1, 2].map(() => ({ gemeldet: nom, funktion: fn })).concat([{}, {}, {}, {}]) });
const weeks = [45, 46, 47, 48].map((kw) => ({
  tag: `2026-KW${kw}`, monday: `2026-11-${String(2 + (kw - 45) * 7).padStart(2, "0")}`, titles: [TITEL],
  blocks: [{ titles: [TITEL], addr: "", rechnr: "", days: [0, 1, 2].map(() => ({ uhrzeit: "07:00-15:30", kunde: projekt.kunde, anr: "", pnr: projekt.pnr })).concat([{}, {}, {}, {}]),
    pers: [PERS("Person A (erfunden)", "300 SAS"), PERS("Person B (erfunden)", "350 HBÜP"), PERS("Person C (erfunden)", "250 BAE"), ...(kw === 47 ? [PERS("Person D (erfunden)", "200 HELFER")] : [])] }],
}));
queryClient.setQueryData(PROJEKTE_QK, { projekte: [projekt], nachtraege: [], kataloge: { [projekt.kunde]: { "200": 38.5, "175": 41 } } });
createRoot(document.getElementById("root")).render(
  <div className="app-bg"><div className="shell"><div aria-hidden="true" /><main className="content">
    <QueryClientProvider client={queryClient}><ProjekteBereich data={{ weeks }} drole="master" akteur="Test (erfunden)" toast={() => {}} /></QueryClientProvider>
  </main></div></div>);
