// ============================================================
//  PROJEKTIERUNG · LE RÉSULTAT, SUR UN SEUL ÉCRAN
//
//  Ordre du propriétaire, 17.11.2026 : « On doit pouvoir mettre le PDF et puis
//  télécharger le résultat. On met un PDF, on télécharge le PDF, on voit les
//  équipes, on voit le matériel, on voit le dessin, on voit tout. » Et : le
//  contrôle sur le Wochenplan, la connexion du module avec toute l'app.
//
//  Dès qu'un Sicherungsplan est lu, cet écran s'ouvre. De haut en bas :
//    ① le plan et LE bouton : « Projektierung herunterladen (PDF) » ;
//    ② la feuille (les valeurs en une bande de voie, puis le dessin lui-même) ;
//    ③ Personal je Schicht · Material je Schicht, côte à côte ;
//    ④ le Wochenplan : les Schichten qui citent le plan, contrôlées contre
//       lui, et le geste qui en crée une ;
//    ⑤ ce à quoi le module est relié dans l'app, avec le chemin pour y aller.
//  L'écran ne calcule rien : planKontrolle.js (`sollvorgaben`), dossierPdf.js.
// ============================================================
import { kmDreistellig } from "../schema.js";
import { kmDreistelligAn } from "../schalter.js";
import { useMemo, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { TEIL, dossierPdfBericht, teileVon } from "../dossierPdf.js";
import { sollvorgaben } from "../planKontrolle.js";
import { kontrolleSatz } from "../hinweisTextKontrolle.js";
import { ROLLE_WORT } from "../hinweisTextWochenplan.js";
import { kmText } from "../schema.js";
import { WAHL_WORT } from "../hinweisTextDossier.js";
import PlanungAusSipla from "./PlanungAusSipla.jsx";
import { BlattVorschau } from "./BlattVorschau.jsx";
import { blattAngaben } from "./DossierAblauf.jsx";
import { blattBytes, dateiSpeichern, pdfZeigen, standWort, verbindungen } from "../ergebnis.js";
import { ausgabeStatus } from "../dossier.js";
import { istEntwurf } from "../ausgabeStatus.js";
import { lageplanAnlage } from "../blattLageplan.js";
import HinweiseKlaeren from "./HinweiseKlaeren.jsx";
import { Zeichen } from "./Zeichen.jsx";
import { GUELTIG, gueltigkeit } from "./DossierListe.jsx";
import { berlinTag } from "../../../lib/dates.js";

const zahl = (x) => String(x).replace(".", ",");
const anzahlText = (r) => (r.anzahl == null ? tt("offen") : `${r.mindestens ? `${tt("mindestens")} ` : ""}${r.anzahl}${r.offen ? " + ?" : ""}`);

export function ErgebnisSeite({ dossier, plan, modell, eintrag, kennzahlen, bedarf, firma, datei, onDatei, toast, onZiel, zielVon = null, onHinweisZiel = null, oeffneZiel, onPdf, onDossier, lf, zusatzTeile, fuss = null, beispiel = false, schichtenZahl = 0, planung = {}, bezug = null, onPlanOeffnen = null }) {
  const [laeuft, setLaeuft] = useState(null);
  const planFeld = useRef(null);
  const soll = useMemo(() => (dossier && plan ? sollvorgaben({ dossier, plan, haus: planung.haus }) : null), [dossier, plan, planung.haus]);
  // L'état de ce qui sort : « Entwurf » seulement tant qu'un Hinweis reste ouvert (ausgabeStatus.js).
  const status = useMemo(() => (dossier ? ausgabeStatus(dossier, { haus: planung.haus }) : null), [dossier, planung.haus]);
  if (!dossier || !plan) return null;
  const m = modell || dossier.modell;
  const blaetter = plan.blaetter || [];
  const gilt = gueltigkeit({ gueltigVon: m.kopf.inKraft, gueltigBis: m.kopf.ausserKraft }, berlinTag(new Date()));

  async function dossierLaden() {
    if (laeuft) return;
    setLaeuft("dossier");
    try {
      const pdfLib = await import("pdf-lib");
      const planBytes = datei && typeof datei.arrayBuffer === "function" ? await datei.arrayBuffer() : null;
      const teile = teileVon({ dossier, plan, lf, zusatzTeile });
      const r = await dossierPdfBericht(pdfLib, { dossier, plan, modell: m, planBytes, firma, lf, zusatzTeile, bedarf }, { teile: Object.fromEntries(teile.map((t) => [t.teil, true])), haus: planung.haus });
      dateiSpeichern(r.bytes, r.dateiname);
      if (onPdf) onPdf(r.bytes, r.dateiname);
      if (r.ueberlaeufe.length && toast) toast(tt("Ein Text passt nicht in sein Feld und wurde im Dossier gekürzt, bitte prüfen."));
      const mitLageplan = teile.some((t) => t.teil === TEIL.LAGEPLAENE && t.vorhanden);
      if (mitLageplan && !datei && toast) toast(tt("Die Datei des Sicherungsplans liegt nicht vor: Die Lagepläne stehen ohne Hintergrund im Dossier."));
    } catch { if (toast) toast(tt("Das Dossier konnte nicht erzeugt werden.")); } finally { setLaeuft(null); }
  }
  async function blattLaden(oeffnen) {
    if (laeuft || !blaetter.length) return;
    setLaeuft("blatt");
    try {
      const { bytes } = await blattBytes(await import("pdf-lib"), { dossier, plan, datei, angaben: blattAngaben(dossier, firma, planung.haus) });
      if (oeffnen) {
        pdfZeigen(bytes, `Projektierungsblatt-${dossier.nummer || "Sicherungsplan"}${istEntwurf(status) ? "-Entwurf" : ""}.pdf`);   // MOBIL-B : la porte de sortie commune (lib/dateiAusgabe.js) — plus de window.open après un await
      } else dateiSpeichern(bytes, `Projektierungsblatt-${dossier.nummer || "Sicherungsplan"}${istEntwurf(status) ? "-Entwurf" : ""}.pdf`);
    } catch { if (toast) toast(tt("Das Blatt konnte nicht erzeugt werden.")); } finally { setLaeuft(null); }
  }
  const gehe = (v) => { if (v.seg && onZiel) onZiel(v.seg); else if (v.ziel && oeffneZiel) oeffneZiel(v.ziel); };

  return (<>
    {/* ① le plan et le téléchargement */}
    <section className="sec pj-ergebnis" data-anker="projektierung-kennzahlen">
      <div className="sec-b">
      <div className="pj-zf-kopf" data-anker="projektierung-kopf">
        <div className="pj-zf-plan">
          <span className="pj-zf-ueber">{tt("Ergebnis")}{beispiel ? ` · ${tt("Beispiel")}` : ""}</span>
          <span className="pj-zf-nr">{dossier.nummer}</span>
          {eintrag && (eintrag.betriebsstelle || eintrag.strecke) ? <span className="pj-zf-ort">{[eintrag.betriebsstelle, eintrag.strecke].filter(Boolean).join(" · ")}</span> : null}
          {/* les plans qui vont ensemble (planBezug.js) : le plan cité en 1.7, et les plans qui citent celui-ci */}
          {bezug && bezug.zu.map((b) => (
            <span key={`zu-${b.nummer}`} className="pj-zf-ort" data-anker="projektierung-bezug-zu">{tt("gehört zu Sicherungsplan")}{" "}
              {b.id && onPlanOeffnen ? <button type="button" className="linkbtn" data-anker="projektierung-bezug-zu-oeffnen" onClick={() => onPlanOeffnen(b.id)}>{b.nummer}</button> : <span className="tnum">{b.nummer}</span>}
              {!b.id ? ` (${tt("noch nicht eingelesen")})` : ""}</span>))}
          {bezug && bezug.von.map((b) => (
            <span key={`von-${b.id}`} className="pj-zf-ort" data-anker="projektierung-bezug-von">{tt("zugehöriger Sicherungsplan")}{" "}
              {onPlanOeffnen ? <button type="button" className="linkbtn" data-anker="projektierung-bezug-von-oeffnen" onClick={() => onPlanOeffnen(b.id)}>{b.nummer}</button> : <span className="tnum">{b.nummer}</span>}</span>))}
        </div>
        <div className="pj-laden no-print">
          <button type="button" className="btn-prim pj-haupt pj-laden-knopf" data-anker="projektierung-herunterladen" disabled={Boolean(laeuft)} title={laeuft ? tt("Ein PDF wird gerade erzeugt.") : ""} onClick={dossierLaden}>
            <Zeichen art="herunter" />{laeuft === "dossier" ? tt("Das Dossier wird erzeugt …") : tt("Projektierung herunterladen (PDF)")}</button>
          <span className="pj-laden-unter">{tt("Ein PDF mit allem: Projektierungsblatt, Zeichnung, Stückliste, Personal, Material, Hinweise.")}</span>
          {blaetter.length > 0 && <button type="button" className="pj-knopf herunter" data-anker="projektierung-blatt-herunterladen" disabled={Boolean(laeuft)} title={laeuft ? tt("Ein PDF wird gerade erzeugt.") : ""} onClick={() => blattLaden(false)}>{tt("Nur das Projektierungsblatt")}</button>}
        </div>
      </div>
      <dl className="pj-zf-zahlen">
        <div><dt>{tt("Zustand")}</dt><dd data-anker="projektierung-stand" data-stand={status}>{tt(standWort(status))}<span className="pj-zf-neben">{tt("Version")} {dossier.version}</span></dd></div>
        {m.kopf.inKraft && m.kopf.ausserKraft && <div><dt>{tt("Gültig")}</dt><dd className="tnum">{m.kopf.inKraft.datum} {m.kopf.inKraft.uhrzeit} – {m.kopf.ausserKraft.datum} {m.kopf.ausserKraft.uhrzeit}{gilt !== GUELTIG.UNBEKANNT && <>{" "}<span className={gilt.chip} data-anker="projektierung-gueltigkeit" data-gilt={gilt.art}>{tt(gilt.wort)}</span></>}</dd></div>}
        {kennzahlen && <div><dt>{tt("Längste Annäherungsstrecke")}</dt><dd className="tnum">{kennzahlen.asMax == null ? "–" : `${kennzahlen.asMax} m`}</dd></div>}
        {kennzahlen && <div><dt>{tt("Warngeber")}</dt><dd className="tnum">{kennzahlen.warngeber || "–"}</dd></div>}
        {soll && <div className="breit"><dt>{tt("Ort, Gleis, Kilometer")}</dt><dd>{(kmDreistelligAn() ? kmDreistellig(soll.ort.adresse) : soll.ort.adresse) || "–"}</dd></div>}
      </dl>
      <HinweiseKlaeren dossier={dossier} akteur={planung.akteur} haus={planung.haus} onDossier={onDossier} onZiel={onZiel} zielVon={zielVon} onHinweisZiel={onHinweisZiel} toast={toast} nurLesen={beispiel} />
      {fuss}
      </div>
    </section>

    {/* ② la feuille : les valeurs, puis le dessin */}
    <section className="sec" data-anker="projektierung-blatt">
      <div className="sec-h"><span className="sec-t">{tt("ZEICHNUNG · PROJEKTIERUNGSBLATT")}{blaetter.length > 1 ? ` (${blaetter.length})` : ""}</span>
        {blaetter.length > 0 && <div className="sec-act no-print"><button type="button" className="pj-knopf" data-anker="projektierung-blatt-bearbeiten" onClick={() => onZiel && onZiel("blatt")}>{tt("Angaben am Blatt ändern")}</button></div>}</div>
      <div className="sec-b">
        {!blaetter.length && <div className="hint" data-anker="projektierung-ohne-blatt">{tt("Für diesen Plan ist keine Projektierung nötig.")}</div>}
        {blaetter.map((b, i) => (
          <div key={i} className="pj-blatt" data-anker="projektierung-blatt-zeile">
            <div className="pj-blatt-kopf">
              <span className="pj-blatt-nr">{tt("Blatt")} {i + 1}</span>
              <span className="pj-blatt-gleis">{tt("Gewarnt vor Fahrten in")} {b.schutzgleise.join(" / ")}</span>
              <span className="fns">{tt("Warngeber je Seite")}: {b.warngeber ? b.warngeber.jeRichtung : "—"} · {tt("Einschaltung")}: {b.einschaltArt ? tt(WAHL_WORT[b.einschaltArt]) : "—"}</span>
            </div>
            <div className="pj-band">
              <div className="pj-band-ende"><span className="pj-band-l">{tt("AS-Beginn links")}</span><b className="tnum">km {kmText(b.links.beginnKm)}</b></div>
              <div className="pj-band-as"><span className="pj-band-l">{tt("AS links [m]")}</span><b className="tnum">{b.links.annaeherungsstreckeM}</b></div>
              <div className="pj-band-arbeit"><span className="pj-band-l">{tt("Arbeitsstelle [m]")}</span><b className="tnum">{b.ausdehnungM}</b></div>
              <div className="pj-band-as"><span className="pj-band-l">{tt("AS rechts [m]")}</span><b className="tnum">{b.rechts.annaeherungsstreckeM}</b></div>
              <div className="pj-band-ende rechts"><span className="pj-band-l">{tt("AS-Beginn rechts")}</span><b className="tnum">km {kmText(b.rechts.beginnKm)}</b></div>
            </div>
          </div>))}
        <BlattVorschau dossier={dossier} plan={plan} firma={firma} datei={datei} haus={planung.haus} onOeffnen={() => blattLaden(true)} />
        {/* Un dossier rouvert n'a plus le PDF du plan (il n'est jamais gardé) : la feuille sort alors sans Lageplan.
            Le rechoisir ici le remet sur la feuille, sans relire le plan ni rien écrire. */}
        {!datei && typeof onDatei === "function" && blaetter.length > 0 && lageplanAnlage(m, (dossier.zeichnungen || {})[0]) && (
          <div className="pj-blatt-plan no-print" data-anker="projektierung-blatt-ohne-lageplan">
            <span className="pj-blatt-plan-satz"><b>{tt("Das Blatt steht hier ohne Lageplan.")}</b>{" "}{tt("Die PDF-Datei des Sicherungsplans wird nicht gespeichert. Wählen Sie sie erneut, dann erscheint der Lageplan mit den Symbolen auf dem Blatt und im PDF.")}</span>
            <button type="button" className="pj-knopf" data-anker="projektierung-blatt-plan-waehlen" onClick={() => { if (planFeld.current) planFeld.current.click(); }}>{tt("Sicherungsplan-PDF wählen")}</button>
            <input ref={planFeld} type="file" accept="application/pdf" hidden data-anker="projektierung-blatt-plan-datei"
              onChange={(e) => { const f = e.target.files && e.target.files[0]; e.target.value = ""; if (f) onDatei(f); }} />
          </div>)}
      </div>
    </section>

    {/* ③ les équipes et le matériel */}
    {soll && <div className="pj-paar">
      <section className="sec" data-anker="projektierung-ergebnis-personal">
        <div className="sec-h"><span className="sec-t">{tt("PERSONAL JE SCHICHT")}</span>
          <div className="sec-act no-print"><button type="button" className="pj-knopf" data-anker="projektierung-personal-oeffnen" onClick={() => onZiel && onZiel("personal")}>{tt("Im Einzelnen")}</button></div></div>
        <div className="sec-b">
          {!soll.personal.length && <div className="hint">{tt(kontrolleSatz({ code: "kein_personal_aus_plan" }))}</div>}
          <ul className="pj-pm-liste kompakt">{soll.personal.map((r) => (
            <li key={r.rolle} className="pj-pm-zeile" data-anker="projektierung-ergebnis-rolle">
              <span className="pj-pm-was"><span className="pj-pm-name">{tt(ROLLE_WORT[r.rolle] || r.rolle)}</span>
                {r.qualifikation ? <span className="pj-pm-unter">{tt("Qualifikation")}: <b>{r.qualifikation}</b></span> : null}</span>
              <span className="pj-pm-menge rechts tnum">{anzahlText(r)}</span>
            </li>))}</ul>
        </div>
      </section>
      <section className="sec" data-anker="projektierung-ergebnis-material">
        <div className="sec-h"><span className="sec-t">{tt("MATERIAL JE SCHICHT")}</span>
          <div className="sec-act no-print"><button type="button" className="pj-knopf" data-anker="projektierung-bedarf-oeffnen" onClick={() => onZiel && onZiel("personal")}>{tt("Ganze Liste")}</button></div></div>
        <div className="sec-b">
          {!soll.material.length && <div className="hint">{tt(kontrolleSatz({ code: "material_kein_soll" }))}</div>}
          <ul className="pj-pm-liste kompakt">{soll.material.map((p) => (
            <li key={p.schluessel} className={"pj-pm-zeile" + (p.menge == null ? " offen" : "")} data-anker="projektierung-ergebnis-position">
              <span className="pj-pm-was"><span className="pj-pm-name">{p.bezeichnung}</span></span>
              <span className="pj-pm-menge rechts tnum">{p.menge == null ? <span className="pj-pm-offen">{tt("Menge offen")}</span> : <>{zahl(p.menge)} <span className="pj-pm-einheit">{p.einheit}</span></>}</span>
            </li>))}</ul>
        </div>
      </section>
    </div>}

    {/* ④ le Wochenplan : la planification contrôlée contre le Sicherungsplan */}
    <PlanungAusSipla dossier={dossier} plan={plan} {...planung} oeffneZiel={oeffneZiel} beispiel={beispiel} vorgaben={false}
      mehr={<button type="button" className="pj-knopf" data-anker="projektierung-wochenplan-oeffnen" onClick={() => onZiel && onZiel("wochenplan")}>{tt("Besetzung und Übernahme im Einzelnen")}</button>} />

    {/* ⑤ ce à quoi le module est relié */}
    <section className="sec" data-anker="projektierung-verbindungen">
      <div className="sec-h"><span className="sec-t">{tt("VERBUNDEN MIT DER APP")}</span></div>
      <div className="sec-b">
        <div className="pj-verbunden">
          {verbindungen({ schichten: schichtenZahl, geprueft: dossier.zustand === "geprueft" || dossier.zustand === "exportiert" }).map((v) => (
            <div key={v.id} className="pj-verbindung" data-anker={`projektierung-verbindung-${v.id}`}>
              <div className="pj-verbindung-kopf"><span className="pj-verbindung-titel">{tt(v.titel)}</span>{v.stand ? <span className="pj-verbindung-stand">{tt(v.stand)}</span> : null}</div>
              <div className="pj-verbindung-satz">{tt(v.satz)}</div>
              {v.knopf && ((v.seg && onZiel) || (v.ziel && oeffneZiel)) ? <button type="button" className="pj-knopf no-print" data-anker={`projektierung-verbindung-${v.id}-knopf`} onClick={() => gehe(v)}>{tt(v.knopf)}</button> : null}
            </div>))}
        </div>
      </div>
    </section>
  </>);
}

export default ErgebnisSeite;
