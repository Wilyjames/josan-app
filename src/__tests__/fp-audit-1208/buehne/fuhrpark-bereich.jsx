/* eslint-disable react-refresh/only-export-components -- scène de banc, jamais servie en HMR */
// ============================================================
//  AUDIT gros-1 (08.12) — scène du VRAI FuhrparkBereich (?view=fzkosten|fzversicherung|fzprotokoll|fzereignis|fzadac),
//  cadre de App (.shell > main.main > .content), feuille RÉELLE (styles.js), mode démo, aucun réseau.
//  ?an=1 : clé fuhrpark:audit_fix_1208 ; ?dunkel=1 : thème sombre. DONNÉES INVENTÉES (plaques « XX-… »).
//  Pose window.__fertig quand le magasin est rempli et la scène montée.
// ============================================================
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { css } from "../../../styles.js";
import { setDemo, sSet, MEM } from "../../../lib/storage.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { frageHostSetzen } from "../../../lib/frage.js";
import { schriftAnwenden } from "../../../lib/ui-schrift.js";
import FuhrparkBereich from "../../../modules/fuhrpark/components/FuhrparkBereich.jsx";

setDemo(true);
const q = new URLSearchParams(location.search);
_readFromFuerBank({ "ui:entete_modell_1123": "an", "ui:entete_alle_1123": "an", "ui:zentrale_kopf": "an",
  ...(q.get("an") === "1" ? { "fuhrpark:audit_fix_1208": "an" } : {}) });
document.documentElement.dataset.theme = q.get("dunkel") === "1" ? "dark" : "light";
document.documentElement.dataset.fs = "norm"; schriftAnwenden(document.documentElement, {});
frageHostSetzen(async () => true);
window.__MEM = MEM; window.__toasts = [];
const tag = (n) => { const d = new Date(Date.UTC(2026, 11, 8, 12)); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

const FZ = [
  { id: "fz-a", kennzeichen: "XX-AB 101", name: "Kombi", typ: "auto", tuevBis: tag(-3), status: "verfuegbar", adac: true, adacNummer: "T-0001", adacBis: tag(200) },
  { id: "fz-b", kennzeichen: "XX-CD 202", name: "Transporter", typ: "bus", tuevBis: tag(300), status: "verfuegbar" },
];
const STAND = {
  fahrzeuge: FZ, zuordnungen: [], fuehrerscheine: {}, einstellungen: {}, fahrzeugAnfragen: [],
  ereignisse: [{ id: "ev-a", fahrzeugId: "fz-a", kennzeichen: "XX-AB 101", typ: "panne", datum: tag(-2), beschreibung: "Kupplung", kosten: 300, panneStatus: "offen" }],
  kfzKosten: [{ id: "kk-1", art: "kfz_steuer", fahrzeugId: "fz-b", bezeichnung: "Kfz-Steuer", betrag: 120, datum: tag(-10) }],
  versicherungen: [
    { id: "vs-1", fahrzeugId: "fz-a", kennzeichen: "XX-AB 101", versicherungsnummer: "V-100", beitrag: 500, status: "aktiv" },
    { id: "vs-2", fahrzeugId: "fz-b", kennzeichen: "XX-CD 202", versicherungsnummer: "V-200", beitrag: 400, status: "gekündigt" }],
  protokolle: [{ id: "pr-1", fahrzeugId: "fz-b", kennzeichen: "XX-CD 202", art: "uebernahme", maName: "Frida Muster", maId: "ma-1", ts: tag(-5) + "T08:00:00.000Z", km: 12000, tank: "voll" }],
};

function Buehne() {
  return (
    <div className="shell"><aside className="side no-print" aria-hidden="true" /><main className="main"><div className="content">
      <QueryClientProvider client={queryClient}>
        <FuhrparkBereich view={q.get("view") || "fzkosten"} mitarbeiter={[{ id: "ma-1", name: "Frida Muster" }, { id: "ma-2", name: "Max Beispiel" }]} data={{}}
          drole="fuhrpark" toast={(t, art) => { window.__toasts.push({ t: String(t), art: art || null }); }} />
      </QueryClientProvider>
    </div></main></div>
  );
}
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
(async () => {
  await sSet("state:fuhrpark", STAND);
  createRoot(document.getElementById("root")).render(<Buehne />);
  window.__fertig = true;
})();
