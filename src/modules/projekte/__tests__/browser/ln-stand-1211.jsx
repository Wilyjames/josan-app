// ============================================================
//  PROJEKTE · LN-STAND MASSGEBLICH (clé projekte:ln_stand_massgeblich_1211) — SCÈNE DU BANC NAVIGATEUR
//  (ln-stand-massgeblich-1211-browser.test.js). Le VRAI LvLosePanel (Nachtrag-Modell AN) sous la VRAIE feuille, dans la coque
//  .shell de la prod. Données INVENTÉES (un Los de 6 positions, deux LN envoyés dont un corrigé et renvoyé, une ligne D).
//  ?ln=1 (clé AN ; sinon AUS) · ?v=cockpit|nachtraege|los:los-of · ?dark=1. Aucun réseau.
// ============================================================
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { queryClient } from "../../../../data/queryClient.js";
import LvLosePanel from "../../components/LvLosePanel.jsx";
import { LN_STAND_QK } from "../../useLnStand.js";

const q = new URLSearchParams(location.search);
const karte = { "projekte:nachtrag_modell_1203": "an", ...(q.get("ln") === "1" ? { "projekte:ln_stand_massgeblich_1211": "an" } : {}) };
setDemo(true);
schalterLeserSetzen(() => karte);
_readFromFuerBank(karte);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
try { localStorage.clear(); } catch { /* */ }
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

const pos = (nr, kurztext, einheit, preis, mengeLV) => ({ nr, kurztext: `[${einheit}] ${kurztext}`, einheit, preis, mengeLV, mengeNT: 0 });
const LV = [pos("01.01.0010", "Sicherungsaufsicht (Sakra/SAS) — Einsatzstunden", "h", 52.4, 120), pos("01.01.0020", "Zulage je Person und Einsatztag", "ZSS", 18.5, 20),
  pos("01.02.0010", "Hilfsbediener / Sicherungsposten — Einsatzstunden", "h", 41.9, 24), pos("01.02.0020", "Zulage je Person und Einsatztag", "ZSS", 14.2, 10),
  pos("01.01.0040", "Sonntagszuschlag", "h", 9.8, 16), pos("03.02.0010", "Zulage Bahnerdungsberechtigter", "ZSS", 22, 8), pos("03.01.0020", "Sh2-Scheibe vorhalten", "d", 1.2, 400), pos("03.02.0020", "Erdungsvorrichtung", "d", 6.5, 60)];
const p = { id: "pj-of", titel: "Offenbach Gleis 3 (erfunden)", kunde: "DB InfraGO", pnr: "P-OF", anrs: [], ln_modus: "infrago_buero", nachtragModell: true,
  zeitraum: { von: "2026-11-01", bis: "2027-03-31" }, vertrag: { auftraggeber: "Auftraggeber AG (erfunden)", vergabeNr: "99TST00107", massnahme: "Maßnahme Offenbach (erfunden)" },
  lose: [{ id: "los-of", projektNr: "P-OF", titel: "Los Gleis 3", kurz: "Los 107", zeitraum: { von: "2026-11-01", bis: "2027-03-31" }, positionen: LV,
    abrufe: [{ ln: "F-2026-0007", rechnungNr: "RE-2026-118", datum: "2026-11-10", mengen: { "01.02.0010": 16, "01.02.0020": 2 }, rechnungBrutto: 900 }] }] };
const z = (name, tag, datumLang, b, svs) => ({ name, tag, datumLang, von: "06:00", bis: "16:30", taetigkeit: b, svs });
const dok = (id, nr, version, von, zeilen, extra = {}) => ({ id, wurzel: extra.wurzel || id, version, vorlage: "LNW-INFRAGO", lnProjekt: "pj-of", lnNummer: nr, zustand: "Entwurf",
  zeitraum: { von, bis: von }, sids: [], verlauf: [], tabellen: { blatt1: zeilen }, ...extra });
const DOKS = [
  dok("d7", "F-2026-0007", 1, "2026-11-09", [{ ...z("Ada Erfunden", "MO", "9.", "C", "10"), sh2: "6", eg: "2" }, z("Bo Erfunden", "MO", "9.", "F", "10"), z("Cy Erfunden", "MO", "9.", "F", "10")]),
  dok("d8", "F-2026-0008", 1, "2026-11-15", [z("Ada Erfunden", "SO", "15.", "C", "9,5"), z("Bo Erfunden", "SO", "15.", "F", "9,5")]),
  dok("d8b", "F-2026-0008", 2, "2026-11-15", [z("Ada Erfunden", "SO", "15.", "C", "8"), z("Bo Erfunden", "SO", "15.", "F", "8"), z("Dan Erfunden", "SO", "15.", "D", "6")], { wurzel: "d8", vorgaenger: "d8" }),
];
const VERSAND = { versand: [{ id: 1, status: "gesendet", gesendet_am: "2026-11-10T07:05:00Z" }, { id: 2, status: "gesendet", gesendet_am: "2026-11-16T07:05:00Z" }, { id: 3, status: "gesendet", gesendet_am: "2026-11-18T09:40:00Z" }],
  versandLn: [{ versand_id: 1, dok_id: "d7", version: 1 }, { versand_id: 2, dok_id: "d8", version: 1 }, { versand_id: 3, dok_id: "d8b", version: 2 }] };
queryClient.setQueryData(["projekte", "lv-rechnungen"], { reg: [], zuordnung: {}, nachtraege: [] });
queryClient.setQueryData(LN_STAND_QK, { dokumente: q.get("leer") === "1" ? [] : DOKS, ...VERSAND, versandGelesen: true, gefallen: null });
createRoot(document.getElementById("root")).render(
  <div className="app-bg"><div className="shell"><div aria-hidden="true" /><main className="content">
    <QueryClientProvider client={queryClient}>
      <LvLosePanel projekt={p} darf darfNachtrag darfEntscheiden darfLeitung drole="chefin" ansichtStart={q.get("v") || "cockpit"} toast={() => {}} />
    </QueryClientProvider>
  </main></div></div>);
