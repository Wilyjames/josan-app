// ============================================================
//  PROJEKTIERUNG · SORTIR ET RENTRER LES DONNÉES D'UN DOSSIER
//
//  Export : le dossier en JSON (avec ou sans noms), chaque tableau en CSV, ou
//  tout dans un ZIP (fabrique de la maison : dokumentation/zip.js).
//  Import : un fichier JSON est relu par austausch.js#dossierImport ; l'écran
//  montre ce qui va entrer AVANT de confirmer. Un import crée toujours un
//  dossier neuf (entwurf, nouvel id) : il ne touche pas le dossier ouvert,
//  c'est pourquoi il reste possible sur un dossier verrouillé.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { dateiSpeichern, standWort } from "../ergebnis.js";   // MOBIL-B : la porte de sortie commune
import { downloadText } from "../../../lib/files.js";
import { csvMitBom } from "../../../lib/export/brand.js";
import { zipBauen } from "../../dokumentation/zip.js";
import { uebernahmeFeldWort } from "./DossierAblauf.jsx";
import { dossierImport } from "../austausch.js";
import { austauschDateien } from "../austauschCsv.js";
import { austauschText } from "../hinweisTextAustausch.js"; import { berlinTag } from "../../../lib/dates.js";

const CSV_WORT = { "tabelle-3-1": "Tabelle 3.1", blaetter: "Blätter", stueckliste: "Stückliste", hinweise: "Hinweise und Quittungen", schichten: "Schichten" };
/** Ce que l'import laisse au dossier d'origine (austausch.js#NICHT_UEBERNOMMEN), en mots. */
const BLEIBT_WORT = { pruefer: "Planprüfer", gepruefterPlan: "geprüfter Plan", versionen: "frühere Versionen", uebernahme: "Übernahme aus dem vorigen Plan", vorgaenger: "Verweis auf den vorigen Plan",
  lesung: "Angaben zur Lesung der Datei", spur: "Verlauf", unterschriften: "Unterschriften", pruefPerson: "ausgewählte Prüfperson", lageplanDatei: "Datei des Lageplans" };
const tagDe = (tag) => (tag ? tag.split("-").reverse().join(".") : tag);
const idNeu = () => ((typeof crypto !== "undefined" && crypto.randomUUID) ? crypto.randomUUID() : `pj-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`);

export function AustauschAbschnitt({ dossier, plan, haus, schichten, toast, onImport, akteur, vorhandeneIds }) {
  const [anonym, setAnonym] = useState(false);
  const [gelesen, setGelesen] = useState(null);   // { name, ergebnis } : le fichier choisi, relu, pas encore entré
  const [laeuft, setLaeuft] = useState(false);
  const sagen = (text) => { if (toast) toast(text); };

  const dateien = () => (dossier ? austauschDateien(dossier, plan, { haus, schichten, anonym, zeit: new Date().toISOString() }).dateien : []);
  const laden = (d) => downloadText(d.name, d.typ.startsWith("text/csv") ? csvMitBom(d.name, d.text) : d.text, d.typ);
  const eine = (art) => { const d = dateien().find((x) => x.art === art); if (d) laden(d); else sagen(tt("Diese Datei konnte nicht erzeugt werden.")); };

  async function allesAlsZip() {
    setLaeuft(true);
    try {
      const liste = dateien();
      const enc = new TextEncoder();
      const inhalt = Object.fromEntries(liste.map((d) => [d.name, enc.encode(d.typ.startsWith("text/csv") ? csvMitBom(d.name, d.text) : d.text)]));
      const { daten } = await zipBauen(inhalt);
      // MOBIL-B : les mêmes octets, livrés par la porte de sortie commune.
      dateiSpeichern(daten, (liste[0] ? liste[0].name.replace(/(_anonym)?\.json$/, "") : "projektierung") + ".zip", { type: "application/zip" });
    } catch { sagen(tt("Das ZIP-Archiv konnte nicht erzeugt werden.")); } finally { setLaeuft(false); }
  }

  async function dateiGewaehlt(ev) {
    const datei = ev.target.files && ev.target.files[0];
    ev.target.value = "";
    if (!datei) return;
    const text = await datei.text().catch(() => "");
    setGelesen({ name: datei.name, ergebnis: dossierImport(text, { neueId: idNeu(), akteur, zeit: new Date().toISOString(), vorhandeneIds: vorhandeneIds || [], haus }) });
  }

  function uebernehmen() {
    if (!gelesen || gelesen.ergebnis.fehler || !onImport) return;
    onImport(gelesen.ergebnis.dossier);
    setGelesen(null);
  }

  const e = gelesen && gelesen.ergebnis;
  const v = e && e.vorschau;
  return (
    <section className="sec no-print">
      <div className="sec-h"><span className="sec-t">{tt("Daten austauschen")}</span></div>
      <div className="sec-b">
        {dossier ? (
          <>
            <p className="hint">{tt("Export: das Dossier als Datei zum Weitergeben oder Sichern, die berechneten Tabellen als CSV für Excel.")}</p>
            <label className="hint">
              <input type="checkbox" checked={anonym} onChange={(ev) => setAnonym(ev.target.checked)} />{" "}
              {tt("Ohne Namen exportieren (Planer, Prüfer und Quittungen als Rollen)")}
            </label>
            <div className="sec-act">
              <button type="button" className="btn-prim" onClick={() => eine("dossier")}>{tt("Dossier (JSON)")}</button>
              {plan ? Object.keys(CSV_WORT).map((art) => (
                <button key={art} type="button" className="btn-ghost" onClick={() => eine(art)}>{tt(CSV_WORT[art])} (CSV)</button>
              )) : null}
              <button type="button" className="btn-ghost" disabled={laeuft} onClick={allesAlsZip}>{tt("Alles als ZIP")}</button>
            </div>
          </>
        ) : null}

        {onImport ? (
          <>
            <p className="hint">{tt("Import: eine exportierte Dossier-Datei einlesen. Es entsteht immer ein neues Dossier im Entwurf, kein vorhandenes wird überschrieben.")}</p>
            <input type="file" accept=".json,application/json" onChange={dateiGewaehlt} aria-label={tt("Dossier-Datei auswählen")} />
          </>
        ) : null}

        {e && e.fehler ? (
          <p className="hint"><span className="kf-chip orange">{tt("Abgelehnt")}</span> {gelesen.name}: {tt(austauschText(e))}</p>
        ) : null}
        {v ? (
          <>
            <div className="table-scroll">
              <table className="tbl">
                <tbody>
                  <tr><th>{tt("Datei")}</th><td>{gelesen.name}</td></tr>
                  <tr><th>{tt("Sicherungsplan")}</th><td>{v.nummer}</td></tr>
                  <tr><th>{tt("Herkunft")}</th><td>{[tt(standWort(v.herkunft.zustand)), `${tt("Version")} ${v.herkunft.version}`, v.herkunft.erzeugt ? tagDe(berlinTag(c3oxUtc(v.herkunft.erzeugt))) || null : null /* M3 c3ox (29.11) : le JOUR DE BERLIN de l'export, TT.MM.JJJJ (hier : le jour UTC, la veille entre 00:00 et 01:00/02:00) */, v.herkunft.anonym ? tt("ohne Namen") : null].filter(Boolean).join(" · ")}</td></tr>
                  <tr><th>{tt("Gleise")}</th><td className="tnum">{v.gleise}</td></tr>
                  <tr><th>{tt("Eingetragene Werte")}</th><td className="tnum">{v.korrekturen}</td></tr>
                  <tr><th>{tt("Einstellungen")}</th><td>{v.optionen.length ? v.optionen.map((o) => tt(uebernahmeFeldWort(o))).join(", ") : "—"}</td></tr>
                  <tr><th>{tt("Quittungen übernommen")}</th><td className="tnum">{v.quittungen}</td></tr>
                  <tr><th>{tt("Quittungen nicht übernommen")}</th><td className="tnum">{v.quittungenVerworfen.length}</td></tr>
                  <tr><th>{tt("Bleibt am Ursprung")}</th><td>{v.nichtUebernommen.length ? v.nichtUebernommen.map((k) => tt(BLEIBT_WORT[k] || k)).join(", ") : "—"}</td></tr>
                  <tr><th>{tt("Neues Dossier")}</th><td>{tt("Entwurf, Version 1")}</td></tr>
                </tbody>
              </table>
            </div>
            {e.hinweise.map((h, i) => <p key={`${h.code}-${i}`} className="hint"><span className="kf-chip grau">{tt("Hinweis")}</span> {tt(austauschText(h))}</p>)}
            <div className="sec-act">
              <button type="button" className="btn-prim" onClick={uebernehmen}>{tt("Als neues Dossier übernehmen")}</button>
              <button type="button" className="btn-ghost" onClick={() => setGelesen(null)}>{tt("Verwerfen")}</button>
            </div>
          </>
        ) : null}
      </div>
    </section>
  );
}

export default AustauschAbschnitt;

// M3 c3ox (29.11) : un instant SANS fuseau se lit en UTC (on ajoute « Z »), comme `instantTag` (kraftstoff/belegStellvertretend.js) ; un jour seul, une Date et un illisible passent tels quels.
function c3oxUtc(x) { if (x instanceof Date) return x; const s = String(x == null ? "" : x).trim(); return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/.test(s) ? s + "Z" : s; }
