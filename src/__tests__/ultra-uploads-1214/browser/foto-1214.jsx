// ============================================================
//  ULTRA (14.12.2026) · SCÈNE DES CAPTURES de la photo du signalement d'écart (clé zwilling:uploads_verbunden_1214).
//  Le VRAI formulaire MA (MaAbweichungMelden, feuille palette) et le VRAI registre QM (NkRegister), stockage démo, aucun réseau.
//  ?an=1  clé zwilling:uploads_verbunden_1214 + zwilling:ein_zustand_1213 « an » · ?dark=1 thème sombre.
//  Deux MA signalent le même fait avec une photo chacun (AN) — sans photo (AUS). DONNÉES INVENTÉES (erfunden).
// ============================================================
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { css } from "../../../styles.js";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { nichtkonformitaetenRepository as REGISTER } from "../../../lib/audit/nichtkonformitaeten.js";
import MaAbweichungMelden from "../../../modules/audit/components/MaAbweichungMelden.jsx";
import NkRegister from "../../../modules/audit/components/NkRegister.jsx";

const q = new URLSearchParams(location.search);
const an = q.get("an") === "1";
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const KARTE = an ? { "zwilling:uploads_verbunden_1214": "an", "zwilling:ein_zustand_1213": "an" } : {};
schalterLeserSetzen(() => KARTE);
_readFromFuerBank(KARTE);
setDemo(true);
for (const k of Object.keys(MEM)) delete MEM[k];
try { localStorage.clear(); } catch { /* */ }
const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);

const ORT = "Baustelle Nord (erfunden)";
const melden = (von, ref) => { setVerlaufAkteur({ name: von, drole: "mitarbeiter" });
  return REGISTER.erfassen({ herkunft: "meldung", herkunftRef: ref, ziel: { art: "baustelle", id: ORT, bezeichnung: ORT },
    titel: "Absperrung fehlt (erfunden)", beschreibung: `Gesehen von ${von} am Morgen.`, von, drole: "mitarbeiter" }); };
await melden("MA eins (erfunden)", an ? "nkf-erfunden-1" : null);
await melden("MA zwei (erfunden)", an ? "nkf-erfunden-2" : null);
setVerlaufAkteur({ name: "QM (erfunden)", drole: "qm" });

createRoot(document.getElementById("root")).render(
  <QueryClientProvider client={new QueryClient()}>
    <div className="wrap" style={{ display: "grid", gap: "1rem", padding: "1rem" }}>
      <section data-anker="ultra.szene.ma"><MaAbweichungMelden me={{ name: "MA eins (erfunden)", id: "ma-erfunden-1" }} weeks={[]} palette /></section>
      <section data-anker="ultra.szene.qm"><NkRegister drole="qm" person={{ name: "QM (erfunden)" }} /></section>
    </div>
  </QueryClientProvider>);
