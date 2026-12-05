/* eslint-disable react-refresh/only-export-components -- scène de banc, jamais servie en HMR */
// ============================================================
//  M12 (04.12) V-C2-3 (M10-C2) · scène du banc navigateur : le document LN (DokumentAnsicht) d'un Leistungsnachweis
//  préparé, dans le cadre de App (.shell > aside.side > main.main > .content), feuilles RÉELLES (styles.js), mode démo
//  (aucun réseau). DONNÉES INVENTÉES (« Frida Muster », @example.com). ?theme=dark|light.
//  CARTE DES CLÉS DE PROD (règle M3) : ui:entete_modell_1123, ui:entete_alle_1123, ln:struktur_1203, ui:zentrale_kopf à « an » — aucun ModulKopf.
//  Tous les gestes que l'hôte LN câble sont câblés (aucun n'agit) : c'est la rangée la plus chargée, celle de c2-04 / c2-06.
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { schriftAnwenden } from "../../../../lib/ui-schrift.js";
import { normDokument } from "../../../../lib/dokument/objekt.js";
import "../../../../lib/dokument/pdf.js";
import { lnwGabarit } from "../../../../lib/lnwVordruck.js";
import { LNW_FWD } from "../../../../lib/kunden.js";
import DokumentAnsicht from "../../components/DokumentAnsicht.jsx";

setDemo(true);
_readFromFuerBank({ "ui:entete_modell_1123": "an", "ui:entete_alle_1123": "an", "ln:struktur_1203": "an", "ui:zentrale_kopf": "an" });
const q = new URLSearchParams(location.search);
document.documentElement.dataset.theme = q.get("theme") === "dark" ? "dark" : "light";
document.documentElement.dataset.fs = "norm"; schriftAnwenden(document.documentElement, {});

const d = normDokument({
  id: "dok-muster", wurzel: "dok-muster", version: 1, vorlage: "LNW-FWD", vorlageVersion: "1", zustand: "Entwurf",
  felder: {}, zeitraum: { von: "2026-11-23", bis: "2026-11-27" }, erstelltAm: "2026-11-23T08:00:00Z",
});
const nichts = async () => ({});
const leute = [{ an: "p-1", name: "Frida Muster", email: "frida@example.com", funktionen: ["Sakra"], grund: "sakra" }, { an: "p-2", name: "Max Beispiel", email: "max@example.com", funktionen: [], grund: "team" }];

function Buehne() {
  return (
    <div className="shell"><aside className="side no-print" aria-hidden="true" /><main className="main"><div className="content">
      <DokumentAnsicht dokument={d} kette={[d]} gabarit={lnwGabarit(LNW_FWD, { blaetter: [] }).gabarit} darfSchreiben akteur="Frida Muster"
        onUnterschreiben={nichts} onFreigeben={nichts} onKorrekturAnfordern={nichts} onAnsehen={nichts} onHerunterladen={nichts}
        onDrucken={nichts} onTeilen={nichts} onAppSenden={nichts} darfSenden empfaenger={leute} onArchivieren={nichts} darfArchivieren
        onZustand={nichts} onNeueVersion={nichts} onSchliessen={() => {}} toast={() => {}} />
    </div></main></div>
  );
}
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
createRoot(document.getElementById("root")).render(<Buehne />);
