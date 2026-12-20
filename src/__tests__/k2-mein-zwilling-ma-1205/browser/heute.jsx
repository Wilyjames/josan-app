// ============================================================
//  K2 (05.12.2026) — SCÈNE DU BANC NAVIGATEUR « Mein digitaler Zwilling » dans l'app Mitarbeiter.
//  Le VRAI Heute (ma-design/MaHeute.jsx, seed de DEV vorschau/heuteSeed.js) — ou, avec ?lage=1, le repli LageMitarbeiter —
//  dans l'emboîtement de l'app (.app-bg > .maapp > .macontent), sous la VRAIE feuille de la maison (`css` de src/styles.js).
//  La carte des clés est celle de la PROD à la pose du train24 (1377 clés, e4dcc23de24f ; même composition que ../karte.js),
//  plus, avec ?k=an, la clé zwilling:mein_zwilling_ma_1205 = an. ?m=vor|laeuft|frei : moment du seed. ?dark=1.
//  Aucune donnée réelle, aucun réseau ; window.__md5Karte : l'empreinte de la carte posée (vérifiée par le banc).
// ============================================================
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { css } from "../../../styles.js";
import { setDemo } from "../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import MaHeute from "../../../modules/ma-design/MaHeute.jsx";
import LageMitarbeiter from "../../../modules/smart/components/LageMitarbeiter.jsx";
import { heuteSeed } from "../../../modules/ma-design/vorschau/heuteSeed.js";
import PROD_0801 from "../../m9-netz-emoji-1205/carte-prod-afd5b1e51c-0801.json";

const q = new URLSearchParams(location.search);
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const st = document.createElement("style");
st.textContent = css;
document.head.appendChild(st);
const PROD_1377 = { ...PROD_0801, "netz:qe_saisie_1202": "aus", "netz:zurueck_garde_1205": "an", "fuhrpark:glocke_lot2_1205": "an", "ui:ressort_zwilling_1205": "an",
  "zwilling:admin_voll_1205": "an", "fuhrpark:glocke_lot3_1205": "an", "zwilling:mein_zwilling_1205": "an", "netz:audit_bild_1205": "an" };
const karte = q.get("k") === "an" ? { ...PROD_1377, "zwilling:mein_zwilling_ma_1205": "an" } : PROD_1377;
window.__karte = karte;
schalterLeserSetzen(() => karte);

const seed = heuteSeed(q.get("m") || "vor");
const qc = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
qc.setQueryData(["sonstige_antraege", "uebersicht"], { checkins: seed.checkins || [] }); qc.setQueryData(["sonstige_antraege", "papierkorb"], []); qc.setQueryData(["fahrgemeinschaft", "bestaetigt"], []);
const inhalt = q.get("lage") === "1"
  ? <div data-anker="ma-heute"><LageMitarbeiter name="MA-13" jetzt={seed.props.jetzt} heuteQuellen={{ data: { weeks: [], stammdaten: { mitarbeiter: [] } }, me: { id: "ma13" }, nurLesen: false, toast: () => {} }} /></div>
  : <MaHeute {...seed.props} />;
createRoot(document.getElementById("root")).render(
  <QueryClientProvider client={qc}>
    <div className="app-bg"><div className="maapp"><div className="macontent" data-ma-tab="heute"><div>{inhalt}</div></div></div></div>
  </QueryClientProvider>);
