// ============================================================
//  Z1 · HOTFIX 5 (13.12.2026) — SCÈNE « Dein Stand » dans l'app Mitarbeiter (clé ma:zwilling_einfach_1213).
//  Le VRAI Heute (ma-design/MaHeute.jsx, seed de DEV vorschau/heuteSeed.js), précédé comme dans l'app de la bande
//  raccord7/MaZwilling (monde inventé, aucun réseau), sous la VRAIE feuille (`css` de src/styles.js).
//  ?vorher=1 : AVANT — zwilling:mein_zwilling_ma_1205 et zwilling:raccord_7_1213 allumées, la clé du hotfix éteinte
//  (la capture de la propriétaire). Sinon : APRÈS — les mêmes clés, plus ma:zwilling_einfach_1213.
//  ?m=vor|laeuft|frei · ?leer=1 : la liste de Heute vide (rien à faire) · ?dark=1.
// ============================================================
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { css } from "../../../styles.js";
import { setDemo } from "../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import MaHeute from "../../../modules/ma-design/MaHeute.jsx";
import { MaZwillingDarstellung } from "../../../modules/zwillingRegler/raccord7/MaZwilling.jsx";
import { maEinfachAn } from "../../../modules/maHeute/components/DeinStand.jsx";
import { heuteSeed } from "../../../modules/ma-design/vorschau/heuteSeed.js";

const q = new URLSearchParams(location.search);
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const st = document.createElement("style");
st.textContent = css;
document.head.appendChild(st);
const karte = { "tagesbericht:modul": "an", "zwilling:mein_zwilling_1205": "an", "zwilling:mein_zwilling_ma_1205": "an", "zwilling:raccord_7_1213": "an",
  ...(q.get("vorher") === "1" ? {} : { "ma:zwilling_einfach_1213": "an" }) };
schalterLeserSetzen(() => karte);
_readFromFuerBank(karte);

const seed = heuteSeed(q.get("m") || "vor");
if (q.get("leer") === "1") seed.props.vorgabe = { ...seed.props.vorgabe, aufgaben: { liste: [], erledigt: 2, gelesen: true }, aushaenge: [] };
const qc = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
qc.setQueryData(["sonstige_antraege", "uebersicht"], { checkins: seed.checkins || [] }); qc.setQueryData(["sonstige_antraege", "papierkorb"], []); qc.setQueryData(["fahrgemeinschaft", "bestaetigt"], []);
// La bande telle que l'app la monte au-dessus de Heute (App.jsx, MaZwilling) : clé du hotfix allumée → rien.
const band = maEinfachAn() ? null : <MaZwillingDarstellung naechste={{ datum: "2026-11-10", baustelle: "Musterbahnhof", uhrzeit: "06:00-14:00" }}
  s={{ schicht: [], aufgaben: [{ id: "a", titel: "Schicht bestätigen", zustand: "zu bestätigen", ton: "orange", am: "ma" }], betrifft: [{ id: "b", titel: "Urlaub", zustand: "wird geprüft", am: "buero", wer: "Dispo" }], naechste: { titel: "Schicht bestätigen" }, nichtLesbar: [], laedt: 0 }} />;
createRoot(document.getElementById("root")).render(
  <QueryClientProvider client={qc}>
    <div className="app-bg"><div className="maapp"><div className="macontent" data-ma-tab="heute"><div>{band}<MaHeute {...seed.props} /></div></div></div></div>
  </QueryClientProvider>);
setTimeout(() => { window.__bereit = true; }, 600);
