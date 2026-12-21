// ============================================================
//  M3 · 08.12.2026 — SCÈNE NAVIGATEUR du jumeau étendu MA (zwilling:ma_erweitert_1208), pour la porte visuelle.
//  ?v=menu   : le menu de l'avatar (mx-sheet de l'app MA) avec la ligne « Mein Stand » ;
//  ?v=ma     : la feuille « Mein Stand » (app MA, .maapp) ;
//  ?v=buero  : la fiche « Zwilling » du bureau, dans une cellule de la liste du personnel.
//  ?dark=1 : thème sombre. La VRAIE feuille de la maison (`css` de src/styles.js) ; aucune lecture (chaîne de fixtures,
//  données fictives), aucun réseau.
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { Sheet, Ic } from "../../../ma-design/MaHeute.jsx";
import { MeinStandZeile } from "../../Einstieg.jsx";
import { ZwillingMaDarstellung } from "../../ZwillingMaAnsicht.jsx";
import { ketteBauen } from "../../kette.js";
import { QUELLEN_SZENE } from "./szene-daten.js";

const q = new URLSearchParams(location.search);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
schalterLeserSetzen(() => ({ "zwilling:ma_erweitert_1208": "an", ...(q.get("sichtbar") === "1" ? { "ma:mein_zwilling_sichtbar_1214": "an" } : {}) }));   // ?sichtbar=1 : ma:mein_zwilling_sichtbar_1214 (AUTO-LN pour DOK, 14.12)
const MA = { id: "ma-1", name: "MA Eins", email: "ma1@example.test" };
const v = q.get("v") || "ma";
const nichts = () => {};
let inhalt;
if (v === "menu") inhalt = <div className="app-bg"><div className="maapp"><div className="macontent" data-ma-tab="heute">
  <Sheet titel="MA Eins" onZu={nichts}><MeinStandZeile Ic={Ic} onOeffnen={nichts} /></Sheet></div></div></div>;
else if (v === "ma") inhalt = <div className="app-bg"><div className="maapp"><div className="macontent" data-ma-tab="heute">
  <Sheet titel="Mein Stand" onZu={nichts}><ZwillingMaDarstellung sicht="ma" titel={null} satz="Alles, was gerade über dich läuft: wer dran ist, seit wann, und der nächste Schritt."
    kette={ketteBauen({ ma: MA, heute: "2026-12-08", sicht: "ma", quellen: QUELLEN_SZENE("ma") })} onGeste={nichts} /></Sheet></div></div></div>;
else inhalt = <div className="app-bg" style={{ padding: 16 }}><table style={{ width: "100%", borderCollapse: "collapse" }}><tbody><tr><td>
  <ZwillingMaDarstellung sicht="buero" titel="Zwilling · MA Eins" satz="Die ganze Kette Modul → Mitarbeiter: wer handeln muss, seit wann, was blockiert — und wo die Kette bricht."
    kette={ketteBauen({ ma: MA, heute: "2026-12-08", sicht: "buero", quellen: QUELLEN_SZENE("buero") })} onGeste={nichts} /></td></tr></tbody></table></div>;
createRoot(document.getElementById("root")).render(inhalt);
window.__bereit = true;
