/* eslint-disable react-refresh/only-export-components -- scène de banc, jamais servie en HMR */
// ============================================================
//  M12 (05.12) · LOT 3 (F4/F5, clé fuhrpark:glocke_lot3_1205) · scène dérivée de fuhrpark-audit.jsx, avec en plus des
//  événements, une assurance, des coûts, un permis et une Zuordnung (DONNÉES INVENTÉES) pour que chaque onglet ait des lignes.
//  Scène d'origine : le VRAI FuhrparkBereich (?view=fzliste|fzwartung|fzadac|…),
//  cadre de App (.shell > aside.side > main.main > .content), feuille RÉELLE (styles.js), mode démo (aucun réseau).
//  DONNÉES INVENTÉES (plaques « XX-… », @example.com). Clés : les 5 clés d'en-tête de la carte de prod (aucun ModulKopf)
//  + les 5 clés serveur de l'audit (fuhrpark:tuev_60_server_1204, fuhrpark:fuehrerschein_60_server_1204, fuhrpark:adac_frist_1204,
//  material:miete_ende_server_1204, material:bestand_niedrig_server_1204) à « an », comme en prod afd5b1e51c. ?theme=dark|light.
// ============================================================
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { css } from "../../../styles.js";
import { setDemo, MEM } from "../../../lib/storage.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { schriftAnwenden } from "../../../lib/ui-schrift.js";
import { fuhrparkRepository } from "../../../modules/fuhrpark/repository.js";
import FuhrparkBereich from "../../../modules/fuhrpark/components/FuhrparkBereich.jsx";

setDemo(true);
/** La carte EXACTE de prod (bus travail/M4/controle/carte-prod-afd5b1e51c-0801.json, netz:qe_saisie_1202 → aus à 07:58Z), posée
 *  telle quelle par le banc dans sessionStorage « karte » : elle REMPLACE la liste ci-dessous (aucune clé inventée). */
const karteExakt = () => { try { const k = JSON.parse(sessionStorage.getItem("karte") || "null"); return k && typeof k === "object" ? k : null; } catch { return null; } };
const KARTE = { "ui:entete_modell_1123": "an", "ui:entete_alle_1123": "an", "ln:struktur_1203": "an", "ln:mail_ms_1203": "an", "ui:zentrale_kopf": "an",
  "fuhrpark:tuev_60_server_1204": "an", "fuhrpark:fuehrerschein_60_server_1204": "an", "fuhrpark:adac_frist_1204": "an",
  "material:miete_ende_server_1204": "an", "material:bestand_niedrig_server_1204": "an" };
_readFromFuerBank(karteExakt() || KARTE);
const q = new URLSearchParams(location.search);
document.documentElement.dataset.theme = q.get("theme") === "dark" ? "dark" : "light"; window.__q = q;
document.documentElement.dataset.fs = "norm"; schriftAnwenden(document.documentElement, {});
window.__MEM = MEM;
const tag = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };

function Buehne() {
  return (
    <div className="shell"><aside className="side no-print" aria-hidden="true" /><main className="main"><div className="content">
      <QueryClientProvider client={queryClient}>
        <FuhrparkBereich view={q.get("view") || "fzliste"} mitarbeiter={[{ id: "ma-1", name: "Frida Muster" }, { id: "ma-2", name: "Max Beispiel" }]} data={{}}
          drole={q.get("rolle") || "fuhrpark"} toast={(t) => { (window.__toasts ||= []).push(String(t)); }} />
      </QueryClientProvider>
    </div></main></div>
  );
}
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
(async () => {
  await fuhrparkRepository.speichern({ id: "fz-1", kennzeichen: "XX-AB 101", name: "Kombi", typ: "auto", verbrauch: 7.5, tuevBis: tag(45), status: "verfuegbar", adac: true, adacNummer: "T-0001", adacBis: tag(20) });
  await fuhrparkRepository.speichern({ id: "fz-2", kennzeichen: "XX-CD 202", name: "Transporter lang", typ: "bus", tuevBis: tag(-3), status: "verfuegbar" });
  await fuhrparkRepository.speichern({ id: "fz-3", kennzeichen: "XX-EF 303", name: "Pritsche", typ: "bus", tuevBis: tag(400), status: "werkstatt", adac: true, adacNummer: "T-0003", adacBis: tag(-10) });
  await fuhrparkRepository.speichern({ id: "fz-4", kennzeichen: "XX-IJ 404", name: "Kleinbus", typ: "bus", tuevBis: tag(50), status: "verfuegbar" });
  await fuhrparkRepository.speichern({ id: "fz-5", kennzeichen: "XX-GH 505", name: "Alt", typ: "auto", tuevBis: tag(10), status: "stillgelegt" });
  const versuch = async (f) => { try { await f(); } catch (e) { (window.__seedFehler ||= []).push(String(e && e.message || e)); } };
  await versuch(() => fuhrparkRepository.ereignisSpeichern({ id: "ev-1", fahrzeugId: "fz-1", kennzeichen: "XX-AB 101", typ: "panne", datum: tag(-2), beschreibung: "Test Panne", kosten: 120, meldungVon: "Max Beispiel", panneStatus: "offen" }));
  await versuch(() => fuhrparkRepository.ereignisSpeichern({ id: "ev-2", fahrzeugId: "fz-4", kennzeichen: "XX-IJ 404", typ: "wartung", datum: tag(5), beschreibung: "Test Inspektion", kosten: 0 }));
  await versuch(() => fuhrparkRepository.versicherungSpeichern({ id: "vs-1", fahrzeugId: "fz-1", versicherer: "Test Versicherung", versicherungsnummer: "V-1", vertragsnummer: "V-1", beitrag: 500, art: "haftpflicht" }));
  await versuch(() => fuhrparkRepository.kfzKostenSpeichern({ id: "kk-1", art: "kfz_steuer", fahrzeugId: "fz-1", bezeichnung: "Kfz-Steuer (Test)", betrag: 100, datum: tag(-10) }));
  await versuch(() => fuhrparkRepository.fuehrerscheinSetzen("ma-1", { nummer: "T-1", klasse: "B", gueltigBis: tag(20), privatAuto: true }));
  await versuch(() => fuhrparkRepository.zuordnungPeriodeSpeichern({ fahrzeugId: "fz-1", mitarbeiterId: "ma-1", mitarbeiterName: "Frida Muster", von: tag(-30), bis: null, akteur: "Test", grund: "Test" }));
  window.__fertig = true;
  createRoot(document.getElementById("root")).render(<Buehne />);
})();
