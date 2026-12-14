// ============================================================
//  DOK · PROJEKT-DOKUMENTATION (14.12.2026) — SCÈNE DU BANC NAVIGATEUR (captures docs/releves/projektdoku-1214/).
//  Le VRAI ProjekteBereich (le projet s'ouvre au clic) avec le VRAI onglet « Dokumentation », sous la VRAIE feuille,
//  dans la coque .shell de la prod. Données INVENTÉES (fixtures/projektdoku-1214.js). Serveur : un faux EN MÉMOIRE qui
//  tient les règles de 20261214100000 (une vivante, figé après signature, ersetzt). Aucun réseau.
//  ?an=1|0  ?dark=1  ?rolle=chefin|teamleiter|lohn|projektmanager   ?pdf=1 : le PDF du moteur (lib/dokument/pdf.js), rendu
//  page par page par pdf.js (signature dessinée par le script, jamais par l'app).
// ============================================================
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { css } from "../../../../styles.js";
import { setDemo, sSet } from "../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { queryClient } from "../../../../data/queryClient.js";
import { heuteIso } from "../../../../lib/dates.js";
import ProjekteBereich from "../../components/ProjekteBereich.jsx";
import ZentraleBand from "../../../gemeinsam/ZentraleBand.jsx";
import { _bancDokuClientSetzen } from "../../projektDokuRepository.js";
import { PROJEKT, PROJEKT_EINZELN, wochen, nachtraege, hinweise, ln, speicherServer } from "../fixtures/projektdoku-1214.js";
import { baustellenDesProjekts, dokuInhalt, dokuGabarit, dokuDokument, kwVorwoche, mitErgaenzung } from "../../projektDoku1214.js";

const q = new URLSearchParams(location.search);
const an = q.get("an") !== "0";
// L'en-tête de la PROD (ordre de la propriétaire 14.12) : `ui:entete_modell_1123` = an → pas de ModulKopf, les onglets du
// module sont UNE ligne dans la bande du shell (ZentraleBand, rendue ci-dessous comme dans App.jsx). ?kopfalt=1 : l'ancien.
const prodKopf = q.get("kopfalt") !== "1" ? { "ui:entete_modell_1123": "an" } : {};
const karte = an ? { ...prodKopf, "projekte:dokumentation_1214": "an" } : { ...prodKopf };
const rolle = ["chefin", "teamleiter", "lohn", "projektmanager", "master"].includes(q.get("rolle")) ? q.get("rolle") : "chefin";
setDemo(true);
schalterLeserSetzen(() => karte);
_readFromFuerBank(karte);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
try { localStorage.clear(); } catch { /* */ }
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
const server = speicherServer();
_bancDokuClientSetzen(server);
window.__dokServer = server;

const heute = heuteIso();
const { tag, weeks } = wochen(heute);

async function pdfZeigen() {
  const bst = baustellenDesProjekts(PROJEKT, weeks)[0];
  const I = mitErgaenzung(dokuInhalt({ projekt: PROJEKT, baustelle: bst, kw: kwVorwoche(heute).kw, weeks, nachtraege: nachtraege(heute), hinweise: hinweise(tag), ln: ln(tag), jetzt: new Date().toISOString() }),
    { anmerkungen: "Abnahme der Weiche 12 durch den Auftraggeber am Freitag (erfunden)", anweisungen: "Ab nächster Woche Beginn 21:30 (erfunden)" });
  const zonen = [{ zone: "k1", funktion: "Baustellenkoordination" }, { zone: "k2", funktion: "Bauüberwachung" }];
  const bild = typeof window.__signaturMalen === "function" ? window.__signaturMalen() : null;   // posée par le script (un trait dessiné sur un canvas), jamais par l'app
  const D = dokuDokument(I, { unterschriften: bild ? [{ zone: "k1", name: "Kai Erfunden", funktion: "Teamleiter", zeit: new Date().toISOString(), bild }] : [] });
  const { dokumentPdfBytes } = await import("../../../../lib/dokument/pdf.js");
  const bytes = await dokumentPdfBytes(dokuGabarit(I, zonen), D);
  const { pdfjsLaden } = await import("../../../../lib/pdfjsLaden.js");
  const pdfjs = await pdfjsLaden();
  const doc = await pdfjs.getDocument({ data: bytes }).promise;
  const wurzel = document.getElementById("root"); wurzel.style.cssText = "display:flex;flex-direction:column;gap:1rem;padding:1rem;background:#5B6372";
  for (let i = 1; i <= doc.numPages; i++) {
    const seite = await doc.getPage(i); const vp = seite.getViewport({ scale: 1.6 });
    const c = document.createElement("canvas"); c.width = vp.width; c.height = vp.height; c.dataset.seite = String(i);
    wurzel.appendChild(c); await seite.render({ canvasContext: c.getContext("2d"), viewport: vp }).promise;
  }
  document.body.dataset.pdfSeiten = String(doc.numPages);
}

(async () => {
  if (q.get("pdf") === "1") { await pdfZeigen(); return; }
  await sSet("state:projekte", [PROJEKT_EINZELN, PROJEKT]);   // DOK (14.12) : le 2e projet d'abord — l'onglet du module trie
  await sSet("state:nachtraege", nachtraege(heute));
  await sSet("state:hinweise", hinweise(tag));
  await sSet("state:ln", ln(tag));
  createRoot(document.getElementById("root")).render(
    <div className="app-bg"><div className="shell"><div aria-hidden="true" /><main className="content" style={{ width: "100%", boxSizing: "border-box" }}>
      <QueryClientProvider client={queryClient}>
        <ZentraleBand view="projekte" nav={[["Projekte", [["projekte", "Projekte", "📁"]]]]} go={() => {}} />
        <ProjekteBereich data={{ weeks }} drole={rolle} akteur="Bank (erfunden)" toast={(t, art) => { const el = document.createElement("div"); el.dataset.toast = art || "ok"; el.textContent = t; el.style.display = "none"; document.body.appendChild(el); }} />
      </QueryClientProvider>
    </main></div></div>);
})();
