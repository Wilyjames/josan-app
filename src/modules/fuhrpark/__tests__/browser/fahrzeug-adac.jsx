/* eslint-disable react-refresh/only-export-components -- scène de banc, jamais servie en HMR */
// ============================================================
//  M9 (05.12) · scène du banc « la date ADAC s'enregistre » : le VRAI Fuhrpark (vue fzliste, formulaire
//  véhicule), dans le cadre de App (.shell > aside.side > main.main > .content), feuille RÉELLE (styles.js),
//  mode démo (aucun réseau, magasin en mémoire exposé en window.__MEM). DONNÉES INVENTÉES (plaques « XX-A … »).
//  CARTE DES CLÉS DE PROD : ui:entete_modell_1123, ui:entete_alle_1123, ln:struktur_1203, ln:mail_ms_1203,
//  ui:zentrale_kopf à « an » — aucun ModulKopf. ?theme=dark|light.
// ============================================================
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../../data/queryClient.js";
import { css } from "../../../../styles.js";
import { setDemo, MEM } from "../../../../lib/storage.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { schriftAnwenden } from "../../../../lib/ui-schrift.js";
import { fuhrparkRepository } from "../../repository.js";
import FuhrparkBereich from "../../components/FuhrparkBereich.jsx";

setDemo(true);
_readFromFuerBank({ "ui:entete_modell_1123": "an", "ui:entete_alle_1123": "an", "ln:struktur_1203": "an", "ln:mail_ms_1203": "an", "ui:zentrale_kopf": "an" });
const q = new URLSearchParams(location.search);
document.documentElement.dataset.theme = q.get("theme") === "dark" ? "dark" : "light";
document.documentElement.dataset.fs = "norm"; schriftAnwenden(document.documentElement, {});
window.__MEM = MEM;

function Buehne() {
  return (
    <div className="shell"><aside className="side no-print" aria-hidden="true" /><main className="main"><div className="content">
      <QueryClientProvider client={queryClient}>
        <FuhrparkBereich view="fzliste" mitarbeiter={[]} data={{}} drole="fuhrpark" toast={(t) => { (window.__toasts ||= []).push(String(t)); }} />
      </QueryClientProvider>
    </div></main></div>
  );
}
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
(async () => {
  // deux véhicules : l'un sans ADAC (celui qu'on édite), l'autre avec — le témoin qui ne doit pas bouger
  await fuhrparkRepository.speichern({ id: "fz-a1", kennzeichen: "XX-A 1", name: "Kombi", typ: "auto", verbrauch: 7.5, tuevBis: "2027-05-31", status: "verfuegbar", notiz: "Muster" });
  await fuhrparkRepository.speichern({ id: "fz-a2", kennzeichen: "XX-A 2", name: "Bus", typ: "bus", status: "verfuegbar", adac: true, adacNummer: "T-0002", adacBis: "2027-01-31" });
  window.__fertig = true;
  createRoot(document.getElementById("root")).render(<Buehne />);
})();
