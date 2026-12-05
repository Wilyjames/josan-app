/* eslint-disable react-refresh/only-export-components -- scène de banc, jamais servie en HMR */
// ============================================================
//  M9 (05.12) lot E (emoji → icônes au trait) — reprise de la scène de l'audit (m9-audit-netz-1205/browser) : « Meine Ablauf-Schritte » d'un compte Einsatzleitung, et l'onglet Abläufe tel que ce
//  compte le voit (Cockpit pour tous, netz:cockpit_alle_1204). La démo de la maison n'ouvre pas « Mein Tagesbericht » à
//  l'Einsatzleitung (?dev=dispo : Projektierung et Mein Konto seulement) : les VRAIS composants sont montés ici, dans le
//  cadre de App (.shell > main.main > .content > .tb-modul[data-design]), feuille RÉELLE, carte des clés de PROD EXACTE
//  (./karte.js : 0801 + qe_saisie aus + zurueck_garde an ; ?an=1 : + netz:linien_icon_1205 = an), réponses simulées (app-daten.js, fixtures du module), aucun réseau. ?theme=dark|light.
//  DONNÉES INVENTÉES.
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../styles.js";
import { setDemo } from "../../../lib/storage.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { schriftAnwenden } from "../../../lib/ui-schrift.js";
import AblaufVerwaltung from "../../../modules/tagesbericht/components/AblaufVerwaltung.jsx";
import MeineAblaufSchritte from "../../../modules/tagesbericht/components/MeineAblaufSchritte.jsx";
import { JETZT } from "../../../modules/tagesbericht/__tests__/_netz-cockpit-daten.js";
import { LM, LF, SCHRITT_EL } from "../../../modules/tagesbericht/__tests__/browser/_zwilling-jumeau-daten.js";
import { karte } from "../karte.js";
import { einspielen } from "../../m9-audit-netz-1205/browser/app-daten.js";

setDemo(true);
const q = new URLSearchParams(location.search);
_readFromFuerBank(karte(q.get("an") === "1"));
einspielen();
document.documentElement.dataset.theme = q.get("theme") === "dark" ? "dark" : "light";
document.documentElement.dataset.fs = "norm"; schriftAnwenden(document.documentElement, {});
const ich = { kontoId: "k-1", name: "Büro", drole: "einsatzleiter" };
const repo = { lesen: async () => LM };
const stamm = { stammLesen: async () => ({ funktionen: LF }) };
const gesten = { liste: async () => ({ ketten: [] }) };
const meine = { meine: async () => ({ schritte: [SCHRITT_EL, { ...SCHRITT_EL, aufgabe: { id: "t-2", deadline: "2026-12-01" }, name: "Fahrzeugwechsel", nr: 1, anzahl: 2, schritt: { titel: "Fahrzeug übergeben und Schlüssel quittieren lassen" } }] }), weitergeben: async () => ({}) };

function Buehne() {
  return (
    <div className="shell"><aside className="side no-print" aria-hidden="true" /><main className="main"><div className="content">
      <div className="tb-modul" data-design="ja" data-anker="tagesbericht.team">
        <div data-anker="m9.audit.el">
          <MeineAblaufSchritte heute="2026-12-03" gesten={meine} ich={ich} />
          <AblaufVerwaltung repo={repo} stamm={stamm} gesten={gesten} ich={ich} jetzt={JETZT} />
        </div>
      </div>
    </div></main></div>
  );
}
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
createRoot(document.getElementById("root")).render(<Buehne />);
