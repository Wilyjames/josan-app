/* eslint-disable react-refresh/only-export-components -- scène de banc, jamais servie en HMR */
// ============================================================
//  M3 (12.12) — scène du banc navigateur de la clé ln:versand_vorschau_voll_1212 : le vrai ProjekteBereich dans le cadre de
//  App (.shell > aside.side > main.main > .content, bande du Ressort, feuilles RÉELLES styles.js), mode démo, AUCUN réseau.
//  Copie de src/modules/projekte/__tests__/browser/projekt-detail-lnversand.jsx (mêmes clés de prod, même fixture ln_mail_*).
//  L'edge ln-mail est SIMULÉE (lnMailAufrufErsetzen) ; les PDF de la Freigabe sont des PDF inventés posés par saveFile
//  dans le magasin démo (file:<id>) — « Öffnen » passe par le vrai lecteur (useDateiAnsicht → getFile → DateiVorschau).
//  ?voll=0 : clé AUS · ?fall=ok|alt|fehler|laedt · ?spalte=930 : colonne de contenu de 930 px · ?theme=dark|system.
//  DONNÉES INVENTÉES (@example.com, « Projekt Muster »).
// ============================================================
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { css } from "../../../../../styles.js";
import { setDemo } from "../../../../../lib/storage.js";
import { saveFile } from "../../../../../lib/files.js";
import { queryClient } from "../../../../../data/queryClient.js";
import { PROJEKTE_QK } from "../../../repository.js";
import { lnProjektBueroSetzen } from "../../../../ln/projektBuero.js";
import { lnMailSetzen, lnMailLadenErsetzen, lnMailAufrufErsetzen } from "../../lnVersandDaten.js";
import FIX from "../../../__tests__/browser/lnVersandFixtur.json";
import { _readFromFuerBank } from "../../../../../data/backendFlag.js";
import ProjekteBereich from "../../../components/ProjekteBereich.jsx";
import ZentraleBand from "../../../../gemeinsam/ZentraleBand.jsx";
import { schriftAnwenden } from "../../../../../lib/ui-schrift.js";
const NAV = [["PROJEKTMANAGEMENT", [["projekte", "Projekte & Nachträge", null]]]];
const q = new URLSearchParams(location.search);

/** Un PDF d'une page, inventé, avec ses décalages xref exacts. */
function pdfDataUrl(titel) {
  const inhalt = `BT /F1 20 Tf 60 760 Td (${titel}) Tj ET BT /F1 11 Tf 60 735 Td (Leistungsnachweis - erfunden, Banc) Tj ET`;
  const objs = ["<< /Type /Catalog /Pages 2 0 R >>", "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>",
    `<< /Length ${inhalt.length} >>\nstream\n${inhalt}\nendstream`, "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"];
  let s = "%PDF-1.4\n"; const off = [];
  objs.forEach((o, i) => { off.push(s.length); s += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const x = s.length;
  s += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${off.map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("")}`;
  s += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${x}\n%%EOF\n`;
  return `data:application/pdf;base64,${btoa(s)}`;
}

setDemo(true);
lnProjektBueroSetzen(true); lnMailSetzen(true);
lnMailLadenErsetzen(async () => ({ absender: FIX.ln_mail_absender, einstellungen: FIX.ln_mail_einstellungen, versand: FIX.ln_mail_versand,
  versandLn: FIX.ln_mail_versand_ln, eingang: FIX.ln_mail_eingang, verlauf: FIX.ln_mail_einstellungen_verlauf, verpasst: FIX.ln_mail_termin_lauf }));
const PERIODE = { von: "2026-11-30", bis: "2026-12-06", schluessel: "2026-W49", kw: 49, zeitraum: "30.11.2026 – 06.12.2026" };
const LNS = [{ id: "dok-4", nummer: "K-2026-0004", freigegeben: true, versand: null }, { id: "dok-6", nummer: "K-2026-0006", freigegeben: true, versand: null },
  { id: "dok-7", nummer: "K-2026-0007", freigegeben: true, versand: null }, { id: "dok-5", nummer: null, freigegeben: false, versand: null },
  { id: "dok-3", nummer: "K-2026-0003", freigegeben: true, versand: "gesendet" }];
const VORSCHAU = { absender: "lnb.muster@example.com", betreff: "Leistungsnachweise Projekt Muster · 30.11.2026 – 06.12.2026 [LN K-2026-0004] [LN K-2026-0006] [LN K-2026-0007]",
  text: "Guten Tag,\n\nanbei die Leistungsnachweise der KW 49 (30.11.2026 – 06.12.2026) für die Baustelle Kaiserlei, A-Nummer A-1001, A-1002.\n\nBitte unterschrieben zurücksenden.\n\nMit freundlichen Grüßen\nJosan GmbH",
  empfaenger: { an: ["bauueberwachung.muster@example.com", "projektleitung.muster@example.com"], cc: ["kopie.muster@example.com"], bcc: ["archiv.ln@example.com"], quelle: "projekt" }, anzahl: 3 };
const ANH = [["dok-4", "K-2026-0004", "2026-11-30"], ["dok-6", "K-2026-0006", "2026-12-02"], ["dok-7", "K-2026-0007", "2026-12-03"]]
  .map(([id, nr, tag]) => ({ ln_id: id, version: 1, nummer: nr, datei_id: `dokp-${id}`, tag, name: `${nr}.pdf` }));
const FAELLE = {
  ok: { ok: true, voll: true, periode: PERIODE, lns: LNS, vorschau: { ...VORSCHAU, absender_grund: "ich", anhaenge: ANH },
    nicht_gesendet: [{ id: "dok-5", nummer: null, tag: "2026-12-01", grund: "nicht_freigegeben" },
      { id: "dok-3", nummer: "K-2026-0003", tag: "2026-11-25", grund: "schon_gesendet", versand: "gesendet" },
      { id: "dok-9", nummer: "K-2026-0009", tag: null, grund: "abgewiesen", detail: "anr_mehrdeutig" }], grund: null, meldung: null, eingerichtet: true, abgewiesen: [] },
  alt: { ok: true, periode: PERIODE, lns: LNS, vorschau: VORSCHAU, grund: null, meldung: null, eingerichtet: true, abgewiesen: [] },
  fehler: { ok: true, voll: true, periode: PERIODE, lns: LNS, vorschau: null, grund: "ohne_signatur", meldung: "Nicht gesendet: freigegebene LN ohne Unterschrift des LN-Managements. Bitte zuerst unterschreiben.",
    nicht_gesendet: [{ id: "dok-4", nummer: "K-2026-0004", tag: "2026-11-30", grund: "ohne_signatur" }, { id: "dok-6", nummer: "K-2026-0006", tag: "2026-12-02", grund: "ohne_signatur" },
      { id: "dok-7", nummer: "K-2026-0007", tag: "2026-12-03", grund: "ohne_signatur" }, { id: "dok-5", nummer: null, tag: "2026-12-01", grund: "nicht_freigegeben" },
      { id: "dok-3", nummer: "K-2026-0003", tag: "2026-11-25", grund: "schon_gesendet", versand: "gesendet" }], eingerichtet: true, abgewiesen: [] },
};
const FALL = q.get("fall") || "ok";
lnMailAufrufErsetzen(async (aktion) => {
  if (aktion !== "vorschau") return { ok: false, meldung: "Keine Berechtigung." };
  if (FALL === "laedt") return new Promise(() => {});
  return FAELLE[FALL] || FAELLE.ok;
});
_readFromFuerBank({ "ln:mail_ms_1203": "an", "ln:projekt_buero_1203": "an", "auth:einladung_ms_1203": "an",
  "ui:entete_modell_1123": "an", "ui:entete_alle_1123": "an", "ln:struktur_1203": "an", "ui:zentrale_kopf": "an",
  ...(q.get("voll") === "0" ? {} : { "ln:versand_vorschau_voll_1212": "an" }) });
if (q.get("theme") === "system") delete document.documentElement.dataset.theme;
else document.documentElement.dataset.theme = q.get("theme") === "dark" ? "dark" : "light";
document.documentElement.dataset.fs = "norm"; schriftAnwenden(document.documentElement, {});
const P = { id: "p-muster", titel: "Projekt Muster", kunde: "Musterkunde", pnr: "P-0001", anrs: ["A-1001", "A-1002"], ln_modus: "infrago_buero", ort: "Kaiserlei",
  budget: { gesamt: 25000 }, baustellen: [], zeitraum: { von: "2026-12-01", bis: "2027-03-31" } };
queryClient.setQueryDefaults(PROJEKTE_QK, { staleTime: Infinity });
queryClient.setQueryData(PROJEKTE_QK, { projekte: [P], nachtraege: [], kataloge: {} });
window.__dateienBereit = Promise.all(ANH.map((a) => saveFile(a.datei_id, { name: "ln.pdf", type: "application/pdf", data: pdfDataUrl(`LN ${a.nummer}`) })));

const spalte = Number(q.get("spalte")) || 0;
function Buehne() {
  return (
    <div className="shell"><aside className="side no-print" aria-hidden="true" /><main className="main"><div className="content" style={spalte ? { maxWidth: spalte, boxSizing: "border-box" } : undefined}>
      <QueryClientProvider client={queryClient}><ZentraleBand view="projekte" nav={NAV} go={() => {}} /><ProjekteBereich data={{ weeks: [] }} drole={q.get("rolle") || "master"} akteur="" toast={(t) => { window.__toast = t; }} /></QueryClientProvider>
    </div></main></div>
  );
}
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
createRoot(document.getElementById("root")).render(<Buehne />);
