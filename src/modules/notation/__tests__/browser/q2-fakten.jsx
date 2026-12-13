// ============================================================
//  Z1 · Q2 6.V4 (13.12.2026) — SCÈNE « Notation : aus erfassten Fakten » (captures). DONNÉES INVENTÉES, aucun réseau.
//  ?q2=1 (zwilling:q2_konzept_1213) · ?dark=1
// ============================================================
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { queryClient } from "../../../../data/queryClient.js";
import { setVerlaufAkteur } from "../../../../lib/verlauf.js";
import StellungnahmeBereich from "../../components/StellungnahmeBereich.jsx";

const q = new URLSearchParams(location.search);
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const karte = { ...(q.get("q2") === "1" ? { "zwilling:q2_konzept_1213": "an" } : {}), ...(q.get("mv") === "1" ? { "zwilling:modul_verhalten_1213": "an" } : {}) };   // ?mv=1 : ligne 202, sous la clé des comportements
schalterLeserSetzen(() => karte); _readFromFuerBank(karte);
setVerlaufAkteur({ name: "Büro", rolle: "einsatzleiter", drole: "einsatzleiter" });
const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);

const plus = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
const MA = [{ id: "m1", name: "Person A (erfunden)" }, { id: "m2", name: "Person B (erfunden)" }, { id: "m3", name: "Person C (erfunden)" }];
queryClient.setQueryData(["q2", "notation-fakten"], {
  verwaltung: { dokumentTypen: [{ id: "t1", name: "Staplerschein", kategorie: "qualifikation" }, { id: "t2", name: "Sicherungsposten-Nachweis", kategorie: "qualifikation" }],
    maDokumente: [{ id: "d1", mitarbeiterId: "m1", typId: "t1", ablaufAm: plus(-12) }, { id: "d2", mitarbeiterId: "m2", typId: "t2", ablaufAm: plus(-40) }] },
  anfragen: [{ id: "a1", maId: "m3", transaktion: { betrag: 80, gesendetAm: plus(-13) + "T08:00:00Z" }, beleg: null }],
});
createRoot(document.getElementById("root")).render(
  <QueryClientProvider client={queryClient}><div className="shell"><aside className="side no-print" aria-label="Menü (Attrappe)" /><main className="main"><div className="content">
    <StellungnahmeBereich akteur="einsatzleiter" mitarbeiter={MA} toast={() => {}} />
  </div></main></div></QueryClientProvider>,
);
