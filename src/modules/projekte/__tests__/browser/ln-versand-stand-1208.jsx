/* eslint-disable react-refresh/only-export-components -- scène de banc, jamais servie en HMR */
// ============================================================
//  M3-LN (08.12) — copie de la scène projekt-detail-lnversand, clé ln:offenbach_signal_1208 AN : « Stand je KW » dans Verlauf.
//  (texte d'origine :) M12 (04.12) HOTFIX PROJEKT-FORMAT · scène du banc navigateur : le détail d'un projet (en-tête chiffré, « Machbarkeit
//  prüfen », « LN-Modus »), dans le cadre de App (.shell, bande du Ressort), feuilles RÉELLES (styles.js), mode démo (aucun réseau).
//  DONNÉES INVENTÉES (« Projekt Muster », aucun client réel). ?theme=dark · ?budget=0 (Kein Budget gesetzt).
//  CARTE DES CLÉS DE PROD (règle M3, 04.12 13:17Z) : ui:entete_modell_1123, ui:entete_alle_1123, ln:struktur_1203, ui:zentrale_kopf à « an »
//  — Projekte passe par la bande du Ressort (ZentraleBand, montée comme App) : aucun header.mod-kopf ni anneau.
//  LN-Versand : clés forcées AN ici ; les tables ln_mail_* viennent de lnVersandFixtur.json (lnMailLadenErsetzen), aucun réseau.
// ============================================================
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { queryClient } from "../../../../data/queryClient.js";
import { PROJEKTE_QK } from "../../repository.js";
import { lnProjektBueroSetzen } from "../../../ln/projektBuero.js";
import { lnMailSetzen, lnMailLadenErsetzen, lnMailAufrufErsetzen } from "../../lnVersand/lnVersandDaten.js";
import FIX from "./lnVersandFixtur.json";
import { versandStandDokumenteErsetzen } from "../../lnVersand/lnVersandStand.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import ProjekteBereich from "../../components/ProjekteBereich.jsx";
import ZentraleBand from "../../../gemeinsam/ZentraleBand.jsx";
import { schriftAnwenden } from "../../../../lib/ui-schrift.js";   // comme applyUi de App : jetons --fs-* au réglage standard (100 %, marche Telefon en 390)
const NAV = [["PROJEKTMANAGEMENT", [["projekte", "Projekte & Nachträge", null]]]];   // l'entrée de App (NAVG) pour la vue

setDemo(true);
lnProjektBueroSetzen(true); lnMailSetzen(true);
lnMailLadenErsetzen(new URLSearchParams(location.search).get("fehler") === "1"
  ? async () => { throw Object.assign(new Error("JWT expired"), { code: "PGRST301" }); }   // ?fehler=1 : le chargement échoue (boîte d'erreur, revue M3 #23)
  : async () => ({ absender: FIX.ln_mail_absender, einstellungen: FIX.ln_mail_einstellungen, versand: FIX.ln_mail_versand,
  versandLn: FIX.ln_mail_versand_ln, eingang: FIX.ln_mail_eingang, verlauf: FIX.ln_mail_einstellungen_verlauf, verpasst: FIX.ln_mail_termin_lauf }));
// l'edge ln-mail simulée (aucun réseau) : « vorschau » rend un aperçu inventé ; tout envoi est refusé (boîte d'erreur)
lnMailAufrufErsetzen(async (aktion) => aktion === "vorschau"
  ? { ok: true, vorschau: { betreff: "Leistungsnachweis Projekt Muster [LN K-2026-0001]", text: "Guten Tag,\nanbei der Leistungsnachweis (erfunden)." }, abgewiesen: [] }
  : { ok: false, meldung: "Keine Berechtigung." });
_readFromFuerBank({ "ln:mail_ms_1203": "an", "ln:projekt_buero_1203": "an", "auth:einladung_ms_1203": "an",
  "ui:entete_modell_1123": "an", "ui:entete_alle_1123": "an", "ln:struktur_1203": "an", "ui:zentrale_kopf": "an", "ln:offenbach_signal_1208": "an" });
// les LN inventés du projet (ids de la fixture : dok-1, dok-2 envoyés ; dok-3 en échec) + un freigegeben qui attend + un sans Freigabe
const fg = { art: "freigabe", am: "2026-11-30T06:00:00Z", von: "x", version: 1 };
const LN = (id, tag, nr, mehr = {}) => ({ id, vorlage: "LNW-INFRAGO", version: 1, lnProjekt: "p-muster", lnNummer: nr, zeitraum: { von: tag }, entscheidungen: [fg], ...mehr });
versandStandDokumenteErsetzen(async () => [LN("dok-1", "2026-11-23", "K-2026-0001"), LN("dok-2", "2026-11-24", "K-2026-0002"), LN("dok-3", "2026-11-25", "K-2026-0003"),
  LN("dok-4", "2026-11-30", "K-2026-0004"), LN("dok-5", "2026-12-01", null, { entscheidungen: [] })]);
const q = new URLSearchParams(location.search);
if (q.get("theme") === "system") delete document.documentElement.dataset.theme;   // ?theme=system : le thème suit prefers-color-scheme (revue train16 R3)
else document.documentElement.dataset.theme = q.get("theme") === "dark" ? "dark" : "light";
document.documentElement.dataset.fs = "norm"; schriftAnwenden(document.documentElement, {});
const ohneBudget = q.get("budget") === "0";
const P = { id: "p-muster", titel: "Projekt Muster", kunde: "Musterkunde", pnr: "P-0001", anrs: ["A-1001", "A-1002"], ln_modus: "infrago_buero", ort: "Kaiserlei",
  budget: ohneBudget ? {} : { gesamt: 25000 }, baustellen: [], zeitraum: { von: "2026-12-01", bis: "2027-03-31" } };
queryClient.setQueryDefaults(PROJEKTE_QK, { staleTime: Infinity });
const ROLLE = q.get("rolle") || "master";   // ?rolle=lnb : ce que voit le LN-Management (04.12)
// ?nachtraege=1 : deux Nachträge inventés avec montants (voir ce qu'un profil en lit)
const NT = q.get("nachtraege") === "1" ? [{ id: "nt-1", nr: "N-001", projektId: P.id, betreff: "Mehrstunden (erfunden)", status: "eingereicht", betrag: 1234.5 },
  { id: "nt-2", nr: "N-002", projektId: P.id, betreff: "Zusatzschicht (erfunden)", status: "genehmigt", betrag: 678 }] : [];
queryClient.setQueryData(PROJEKTE_QK, { projekte: [P], nachtraege: NT, kataloge: {} });

function Buehne() {
  return (
    <div className="shell"><aside className="side no-print" aria-hidden="true" /><main className="main"><div className="content">{/* le cadre de App : .shell > aside.side > main.main > .content */}
      <QueryClientProvider client={queryClient}><ZentraleBand view="projekte" nav={NAV} go={() => {}} /><ProjekteBereich data={{ weeks: [] }} drole={ROLLE} akteur="" toast={() => {}} /></QueryClientProvider>
    </div></main></div>
  );
}
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
createRoot(document.getElementById("root")).render(<Buehne />);
