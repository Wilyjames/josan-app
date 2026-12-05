/* eslint-disable react-refresh/only-export-components -- scène de banc, jamais servie en HMR */
// ============================================================
//  M12 (05.12) · AUDIT GLOCKE (relance M3 07:55Z) · scène : le VRAI NotificationCenter, cadre de App, feuille RÉELLE, mode démo
//  (aucun réseau), carte des clés d'en-tête de prod + les 5 clés serveur à « an ». La liste = les cloches telles que les
//  cinq fonctions serveur les écrivent (titre, texte, priorité, ziel recopiés des migrations 20261204200100…200140, un
//  exemple par palier), DONNÉES INVENTÉES (plaques « XX-… », noms « Frida Muster », « Test … »). ?theme=dark|light.
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../styles.js";
import { setDemo } from "../../../lib/storage.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { schriftAnwenden } from "../../../lib/ui-schrift.js";
import NotificationCenter from "../../../modules/notifications/components/NotificationCenter.jsx";

setDemo(true);
/** La carte EXACTE de prod (bus travail/M4/controle/carte-prod-afd5b1e51c-0801.json, netz:qe_saisie_1202 → aus à 07:58Z), posée
 *  telle quelle par le banc dans sessionStorage « karte » : elle REMPLACE la liste ci-dessous (aucune clé inventée). */
const karteExakt = () => { try { const k = JSON.parse(sessionStorage.getItem("karte") || "null"); return k && typeof k === "object" ? k : null; } catch { return null; } };
const KARTE = { "ui:entete_modell_1123": "an", "ui:entete_alle_1123": "an", "ln:struktur_1203": "an", "ln:mail_ms_1203": "an", "ui:zentrale_kopf": "an",
  "fuhrpark:tuev_60_server_1204": "an", "fuhrpark:fuehrerschein_60_server_1204": "an", "fuhrpark:adac_frist_1204": "an",
  "material:miete_ende_server_1204": "an", "material:bestand_niedrig_server_1204": "an" };
_readFromFuerBank(karteExakt() || KARTE);
const q = new URLSearchParams(location.search);
document.documentElement.dataset.theme = q.get("theme") === "dark" ? "dark" : "light";
document.documentElement.dataset.fs = "norm"; schriftAnwenden(document.documentElement, {});
const jetzt = Date.now(); const vor = (min) => new Date(jetzt - min * 60000).toISOString();
const G = (id, typ, prioritaet, titel, text, ziel, min) => ({ id, quelle_id: id, typ, prioritaet, titel, text, ziel, an: "dispo:fuhrpark", created_at: vor(min), gelesen_am: null });
const LISTE = [
  G("fz-tuev:fz-1:2027-01-19:60:dispo:fuhrpark", "fz_tuev", "info", "TÜV-Termin planen", "XX-AB 101 · Kombi — TÜV läuft in weniger als 2 Monaten ab (19.01.2027).", { view: "fzwartung" }, 5),
  G("fz-fs:ma-2:2027-01-15:60:dispo:fuhrpark", "fz_fuehrerschein", "info", "Führerschein läuft ab", "Max Beispiel — Führerschein läuft in weniger als 2 Monaten ab (2027-01-15).", { view: "fzfuehrerschein" }, 7),
  G("fz-adac:fz-1:2026-12-25:30:dispo:fuhrpark", "fz_adac", "info", "ADAC-Schutz läuft ab", "XX-AB 101 · Kombi — ADAC-Schutz läuft in weniger als 1 Monat ab (25.12.2026).", { view: "fzadac" }, 9),
  G("fz-adac:fz-3:2026-11-25:abgelaufen:dispo:fuhrpark", "fz_adac", "wichtig", "ADAC-Schutz ist ABGELAUFEN", "XX-EF 303 · Pritsche — ADAC-Schutz ist ABGELAUFEN (25.11.2026). Pannenhilfe prüfen, Mitgliedschaft verlängern oder Eintrag berichtigen.", { view: "fzadac" }, 11),
  G("mat-miete:m-1:2026-12-08:3", "material_miete", "info", "Mietmaterial: Rückgabe bald fällig", "Test Bauzaun · Bf Beispiel — Rückgabe an den Vermieter in 3 Tagen fällig (08.12.2026).", { view: "material" }, 13),
  G("material-bestand:a-kegel", "material_bestand_niedrig", "wichtig", "Mindestbestand unterschritten", "Test Kegel: Bestand 3, Mindestbestand 8 — bitte nachbestellen.", { view: "material" }, 15),
  G("material-bestand:a-bake", "material_bestand_niedrig", "kritisch", "Material nicht verfügbar", "Test Bake: Bestand 0, Mindestbestand 3 — bitte nachbestellen.", { view: "material" }, 17),
];
window.__geoeffnet = [];
function Buehne() {
  return (
    <div className="shell"><aside className="side no-print" aria-hidden="true" /><main className="main"><div className="content">
      <NotificationCenter list={LISTE} laedt={false} onOeffnen={(n) => window.__geoeffnet.push(n && n.ziel)} onAktion={() => {}} onAlleGelesen={() => {}} onClose={() => {}} toast={() => {}} />
    </div></main></div>
  );
}
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
window.__fertig = true;
createRoot(document.getElementById("root")).render(<Buehne />);
