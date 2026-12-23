/* eslint-disable react-refresh/only-export-components -- scène de banc, jamais servie en HMR */
// ============================================================
//  M12 (04.12) HOTFIX PROJEKT-FORMAT · scène du banc navigateur : le détail d'un projet (en-tête chiffré, « Machbarkeit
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
import { phaseCStand } from "../../../../lib/phasec.js";
import { heuteSetzen } from "../../lnVersand/lnMailErsatz.js";
import FIX from "./lnVersandFixtur.json";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import ProjekteBereich from "../../components/ProjekteBereich.jsx";
import ZentraleBand from "../../../gemeinsam/ZentraleBand.jsx";
import { schriftAnwenden } from "../../../../lib/ui-schrift.js";   // comme applyUi de App : jetons --fs-* au réglage standard (100 %, marche Telefon en 390)
const NAV = [["PROJEKTMANAGEMENT", [["projekte", "Projekte & Nachträge", null]]]];   // l'entrée de App (NAVG) pour la vue

setDemo(true);
// ?ersatz=1 (C2-EINSTELLEN W10) : la zuständige Adresse est en congé, la Vertretung absente, une adresse du LN-Management est prête
const ERSATZ = new URLSearchParams(location.search).get("ersatz") === "1";
const HEUTE = ["leitung.a", "leitung.b", "leitung.c", "ln.management"].map((x) => ({ adresse: x + "@example.com", weg_heute: x === "leitung.a", ln_management: x === "ln.management" }));
lnProjektBueroSetzen(true); lnMailSetzen(true);
lnMailLadenErsetzen(new URLSearchParams(location.search).get("fehler") === "1"
  ? async () => { throw Object.assign(new Error("JWT expired"), { code: "PGRST301" }); }   // ?fehler=1 : le chargement échoue (boîte d'erreur, revue M3 #23)
  : async () => ({ absender: ERSATZ ? heuteSetzen([...FIX.ln_mail_absender, { id: 4, adresse: "ln.management@example.com", testmail_status: "ok", abwesend: false, aktiv: true }], HEUTE) : FIX.ln_mail_absender, einstellungen: FIX.ln_mail_einstellungen, versand: FIX.ln_mail_versand,
  versandLn: FIX.ln_mail_versand_ln, eingang: FIX.ln_mail_eingang, verlauf: FIX.ln_mail_einstellungen_verlauf, verpasst: FIX.ln_mail_termin_lauf }));
// l'edge ln-mail simulée (aucun réseau) : « vorschau » rend un aperçu inventé ; tout envoi est refusé (boîte d'erreur)
// P5 23.12 : « lage » inventée, de la forme rendue par l'edge ; ?lage=netz : la fonction de bord ne répond pas ; ?lage=recht : 403
const LAGE = { ok: true, gesendet_gesamt: 0, lauf: { am: "2026-12-21T07:13:00Z", ergebnis: { ok: true, gesendet: 0, nicht: { bestaetigung: 1 }, eingang: { ok: true } } }, projekte: [{
  key: "p-muster", name: "Projekt Muster", aktiv: true, bestaetigt: false, ja: null, einmal: 2, stand: "banc", absender: { zustaendig: "z1@example.com", vertretung: "z2@example.com" }, bereit: new URLSearchParams(location.search).get("lage") === "bereit", sofort: false, naechster: { tag: "2026-12-28", uhrzeit: "08:00" },
  empfaenger: { an: ["bauueberwachung@example.com"], cc: ["buero@example.com"], bcc: [] },
  wartend: [{ id: "a", version: 1, nummer: "K-2026-0001", tag: "2026-12-14", periode: "2026-W51" }, { id: "b", version: 1, nummer: "K-2026-0002", tag: "2026-12-15", periode: "2026-W51" }],
  maengel: [{ code: "keine_empfaenger", text: "Keine Empfänger eingetragen.", wo: { ort: "versand", reiter: "empfaenger" }, sperrt: true }, { code: "nicht_freigegeben", text: "3 LN sind noch nicht freigegeben.", wo: { ort: "ln" }, sperrt: false },
    ...(new URLSearchParams(location.search).get("lage") === "nummer" ? [{ code: "ohne_nummer", text: "1 freigegebener LN hat keine Nummer. Bis dahin wartet sein ganzer Zeitraum.", wo: { ort: "ln" }, sperrt: true, lns: [{ id: "dok-x", nummer: null, tag: "2026-12-16" }] },
      { code: "ohne_buchstabe", text: "Dem Projekt fehlt der LN-Buchstabe, darum haben seine LN keine Nummer. Bis dahin geht nichts raus.", wo: { ort: "projekt" }, sperrt: true }] : []),
    { code: "bestaetigung", text: new URLSearchParams(location.search).get("weg") ? "Neu bestätigen, weil Empfänger (An) geändert wurde." : "Noch niemand hat den automatischen Versand bestätigt.", wo: { ort: "ja" }, sperrt: true }].slice(new URLSearchParams(location.search).get("lage") === "bereit" ? 1 : 0),
  perioden: [{ schluessel: "2026-W51", von: "2026-12-14", zeitraum: "14.12.2026 – 20.12.2026", kw: 51, marke: "gelaufen", gesendet: 0, ln: 5, wartend: 2 }] }] };
window.__rufe = []; window.__phaseC = phaseCStand;
lnMailAufrufErsetzen(async (aktion, werte) => (window.__rufe.push({ aktion, ...werte }), aktion === "lage")
  ? ({ netz: { ok: false, grund: "netz" }, recht: { ok: false, grund: "recht" } })[new URLSearchParams(location.search).get("lage")] || LAGE
  : aktion === "bestaetigen" ? { ok: true, anzahl: 2 }
  : aktion === "vorschau"
  ? { ok: true, vorschau: { betreff: "Leistungsnachweis Projekt Muster [LN K-2026-0001]", text: "Guten Tag,\nanbei der Leistungsnachweis (erfunden)." }, abgewiesen: [] }
  : { ok: false, meldung: "Keine Berechtigung." });
_readFromFuerBank({ "ln:mail_ms_1203": "an", "ln:projekt_buero_1203": "an", "auth:einladung_ms_1203": "an",
  "ui:entete_modell_1123": "an", "ui:entete_alle_1123": "an", "ln:struktur_1203": "an", "ui:zentrale_kopf": "an", ...(ERSATZ ? { "ln:mail_ersatz_lnb_1223": "an", "ln:mail_regeln_1204": "an" } : {}) });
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
