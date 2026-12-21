// ============================================================
//  ZWILLING · LA SCÈNE COMMUNE DU BANC DE BOUT EN BOUT (M10, 04.12). N'importe QUE des modules de la base prod 35e5c3b641 :
//  la scène AUS (zwilling-jumeau-aus.jsx) se joue à l'identique sur la base et sur la branche combinée.
//  ?wer=leitung (défaut) : le VRAI onglet « Abläufe » (AblaufVerwaltung + Cockpit), Leitung ;
//  ?wer=el : « Meine Ablauf-Schritte » d'un compte Einsatzleitung + le même onglet « Abläufe » vu par ce compte.
//  ?dark=1 : html[data-theme=dark]. Client Supabase simulé : window.__rufe = [[nom, args], …]. DONNÉES INVENTÉES.
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { STANDARD } from "../../../../lib/zwilling/reglerSimulation.js";
import { _bancNetzClientSetzen } from "../../netzVorschlaege.js";
import { _bancClientSetzen } from "../../repository.js";
import AblaufVerwaltung from "../../components/AblaufVerwaltung.jsx";
import MeineAblaufSchritte from "../../components/MeineAblaufSchritte.jsx";
import { WAS_SPEICHER } from "../../components/NetzCockpit.jsx";
import { JETZT } from "../_netz-cockpit-daten.js";
import { LM, LF, daten, SCHRITT_EL } from "./_zwilling-jumeau-daten.js";

export function szene(karte) {
  const q = new URLSearchParams(location.search);
  if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
  try { localStorage.clear(); localStorage.setItem(WAS_SPEICHER, "zu"); } catch { /* */ }
  schalterLeserSetzen(() => karte);
  window.__rufe = [];
  const D = daten(STANDARD);
  const client = { rpc: async (n, a) => { window.__rufe.push([n, a === undefined ? null : JSON.parse(JSON.stringify(a))]); return { data: n in D ? D[n] : null, error: null }; } };
  _bancNetzClientSetzen(client); _bancClientSetzen(client);
  const s = document.createElement("style");
  s.textContent = css;
  document.head.appendChild(s);
  const wer = q.get("wer") === "el" ? "el" : "leitung";
  const ich = wer === "el" ? { kontoId: "k-1", name: "Büro", drole: "einsatzleiter" } : { name: "Leitung", drole: "chefin" };
  const repo = { lesen: async () => LM };
  const stamm = { stammLesen: async () => ({ funktionen: LF }) };
  const gesten = { liste: async () => ({ ketten: [] }) };
  const meine = { meine: async () => ({ schritte: [SCHRITT_EL] }), weitergeben: async () => ({}) };
  createRoot(document.getElementById("root")).render(
    <main className="content">
      <div className="tb-modul" data-anker="tagesbericht.team">
        {wer === "el" ? <MeineAblaufSchritte heute="2026-12-03" gesten={meine} ich={ich} /> : null}
        <AblaufVerwaltung repo={repo} stamm={stamm} gesten={gesten} ich={ich} jetzt={JETZT} />
      </div>
    </main>
  );
  return client;
}
