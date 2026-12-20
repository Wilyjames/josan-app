// ============================================================
//  V2-RACCORD · VERDICTS DES CLÉS (19.12) — SCÈNE fix:planungspanel_1218 : le VRAI PlanungsPanel sous la VRAIE feuille
//  (`css` de src/styles.js), aucun réseau. La proposition de la semaine est remplacée par trois lignes INVENTÉES
//  (window.__bancVorschlag, posé par le greffon du banc) ; l'hôte refuse la 2e ligne (comme un mois clos).
//  ?an=1 : clé AN · ?dark=1 : sombre · ?profil=<drole> : le profil du bureau (medizinUrteil).
// ============================================================
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { css } from "../../../styles.js";
import { setDemo } from "../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { medizinProfilSetzen, medizinRpcSetzen } from "../../../modules/verwaltung/medizinUrteil.js";
import PlanungsPanel from "../../../modules/einsatzsteuerung/components/PlanungsPanel.jsx";

const q = new URLSearchParams(location.search);
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
const karte = q.get("an") === "1" ? { "fix:planungspanel_1218": "an" } : {};
schalterLeserSetzen(() => karte); _readFromFuerBank(karte);
medizinProfilSetzen(q.get("profil") || "einsatzleiter");
medizinRpcSetzen(async (f) => f.map((x) => ({ maId: x.maId, datum: x.datum, planbar: true, gruende: [] })));
const ZEILEN = [
  { bi: 0, pi: 0, d: 0, datum: "2026-11-16", baustelle: "Baustelle Nord", funktion: "100 SI", vorschlag: "Person A", uebergangen: [], alternativen: [], fakten: {} },
  { bi: 0, pi: 1, d: 1, datum: "2026-11-17", baustelle: "Baustelle Nord", funktion: "150 SA", vorschlag: "Person B", uebergangen: [], alternativen: [], fakten: {} },
  { bi: 0, pi: 2, d: 2, datum: "2026-11-18", baustelle: "Baustelle Nord", funktion: "100 SI", vorschlag: "Person C", uebergangen: [], alternativen: [], fakten: {} },
];
window.__bancVorschlag = () => ({ gemessen: true, zeilen: ZEILEN, zahl: { vorgeschlagen: 3, offen: 3, leer: 0 } });
const leer7 = () => Array.from({ length: 7 }, () => ({}));
const week = { tag: "KW47", monday: new Date(2026, 10, 16), blocks: [{ addr: "", rechnr: "", titles: ["Baustelle Nord", "", "", "", "", "", ""], days: leer7(),
  pers: [{ perDay: leer7() }, { perDay: leer7() }, { perDay: leer7() }] }] };
const ctxFuer = () => ({ stammdaten: { mitarbeiter: [] }, sd: { mitarbeiter: [] }, qualis: [], monatsMinuten: {}, wochenMinuten: {}, arbzg: {}, verfuegbar: () => "" });
let n = 0;
const onUebernehmen = async () => { n += 1; return n !== 2; };
const qc = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
createRoot(document.getElementById("root")).render(
  <QueryClientProvider client={qc}><div className="app-bg"><PlanungsPanel week={week} ctxFuer={ctxFuer} onUebernehmen={onUebernehmen} /></div></QueryClientProvider>);
setTimeout(() => { window.__bereit = true; }, 400);
