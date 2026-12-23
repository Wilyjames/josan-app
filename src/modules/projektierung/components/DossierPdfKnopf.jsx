// ============================================================
//  PROJEKTIERUNG · LE BOUTON « DOSSIER ALS PDF »
//
//  Demande du propriétaire (16.11.2026) : tout le dossier et tous les
//  dessins dans un seul PDF. L'écran choisit les parties (cases à cocher),
//  `dossierPdf.js` assemble. Une partie que ce dossier n'a pas reste
//  grisée, avec la raison.
//
//  pdf-lib se charge à la demande, comme pour les autres feuilles. Le PDF
//  s'ouvre dans un onglet, comme le fait « Blatt als PDF », et part aussi
//  vers `onPdf(bytes, dateiname)` quand le parent veut le ranger.
//
//  Le PDF du Sicherungsplan n'est pas gardé : `datei` manque après un
//  rechargement. Les Lagepläne sortent alors sans fond, et l'écran le dit
//  AVANT le clic.
//
//  Props : { dossier, plan, modell, datei, firma, toast, onPdf } et, en
//  option, `lf` et `zusatzTeile` (passés tels quels à dossierPdf.js).
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { pdfZeigen } from "../ergebnis.js";   // MOBIL-B : la porte de sortie commune
import { TEIL, TEIL_GRUND, dossierPdfBericht, teileVon } from "../dossierPdf.js";

export default function DossierPdfKnopf({ dossier, plan, modell, datei, firma, haus, toast, onPdf, lf, zusatzTeile, bedarf }) {
  const [abgewaehlt, setAbgewaehlt] = useState({});
  const [laeuft, setLaeuft] = useState(false);
  if (!dossier || !plan) return null;
  const teile = teileVon({ dossier, plan, lf, zusatzTeile });
  const mitLageplan = teile.some((t) => t.teil === TEIL.LAGEPLAENE && t.vorhanden && !abgewaehlt[t.teil]);

  async function erzeugen() {
    setLaeuft(true);
    try {
      const pdfLib = await import("pdf-lib");
      const planBytes = datei && typeof datei.arrayBuffer === "function" ? await datei.arrayBuffer() : null;
      const r = await dossierPdfBericht(pdfLib, { dossier, plan, modell, planBytes, firma, lf, zusatzTeile, bedarf },
        { teile: Object.fromEntries(teile.map((t) => [t.teil, !abgewaehlt[t.teil]])), haus });
      pdfZeigen(r.bytes, r.dateiname || "Dossier.pdf");   // MOBIL-B : la porte de sortie commune (lib/dateiAusgabe.js) — plus de window.open après un await
      if (onPdf) onPdf(r.bytes, r.dateiname);
      // Une partie voulue qui n'a pas pu être fabriquée ne manque jamais en silence.
      const kaputt = r.fehlend.filter((f) => f.grund === TEIL_GRUND.FEHLER).map((f) => tt(f.titel));
      if (kaputt.length && toast) toast(`${tt("Im Dossier fehlen Teile, die nicht erzeugt werden konnten:")} ${kaputt.join(", ")}`);
      else if (r.ueberlaeufe.length && toast) toast(tt("Ein Text passt nicht in sein Feld und wurde im Dossier gekürzt, bitte prüfen."));
    } catch {
      if (toast) toast(tt("Das Dossier konnte nicht erzeugt werden."));
    } finally { setLaeuft(false); }
  }

  return (
    <section className="sec no-print" data-anker="projektierung-dossier-pdf">
      <div className="sec-h"><span className="sec-n">📕</span><span className="sec-t">{tt("DOSSIER ALS PDF")}</span>
        <div className="sec-act"><button className="btn-prim" data-anker="projektierung-dossier-pdf-knopf" disabled={laeuft} onClick={erzeugen}>
          {laeuft ? tt("Das Dossier wird erzeugt …") : tt("Dossier als PDF")}</button></div></div>
      <div className="sec-b">
        <div className="hint">{tt("Das ganze Dossier in einer Datei: Deckblatt, Tabelle 3.1, Blätter, Stückliste, Material- und Personalbedarf, Lagepläne, Hinweise mit Quittungen, Rechenregeln und Unterschriften. Die Teile lassen sich abwählen.")}</div>
        {teile.map((t) => (
          <div key={t.teil}><label><input type="checkbox" data-anker={`projektierung-dossier-pdf-teil-${t.teil}`} disabled={!t.vorhanden || laeuft}
            checked={t.vorhanden && !abgewaehlt[t.teil]} onChange={(e) => setAbgewaehlt((alt) => ({ ...alt, [t.teil]: !e.target.checked }))} />{" "}{tt(t.titel)}</label>
          {!t.vorhanden && t.grund && <span className="fns">{" · "}{tt(t.grund)}</span>}</div>))}
        {mitLageplan && !datei && <div className="hint" data-anker="projektierung-dossier-pdf-ohne-datei">
          <span className="kf-chip grau">{tt("zur Kenntnis")}</span>{" "}{tt("Die Datei des Sicherungsplans liegt nicht vor: Die Lagepläne werden ohne Hintergrund ausgegeben. Für den Hintergrund die Datei im Reiter Lageplan erneut wählen.")}</div>}
      </div>
    </section>
  );
}
