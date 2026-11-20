// ============================================================
//  PROJEKTIERUNG · L'ABSCHNITT 1 « AUF- UND ABBAU LF-SIGNALE » (écran)
//
//  Ordre du propriétaire, 19.11.2026 : « pour les Lf c'est comme les FA : pas
//  de Projektierung, juste l'Abschnitt 1 du SiPla ». La maison pose, entretient
//  et retire les signaux Lf qu'une Betra fixe, et remplit pour cela l'Abschnitt 1
//  d'un Sicherungsplan « Auf- und Abbau Lf-Signale ».
//
//  Comme pour la Feste Absperrung (FaAbschnitt1.jsx), l'écran montre
//  l'Abschnitt 1 REMPLI, dans l'ordre du formulaire : les points (un par
//  emplacement de signal, lus dans la Betra), puis toutes les lignes. Rien
//  n'est à saisir quand la Betra dit tout ; une ligne qu'elle ne dit pas
//  s'ouvre à la saisie ; « Angaben ändern » ouvre le reste. Chaque ligne se
//  copie, l'ensemble sort en PDF (faAbschnitt1Pdf.js, la même feuille).
//
//  Deux montages :
//    · `LfAbschnitt1Frei` (export par défaut) : l'outil sans dossier. On y
//      dépose la Betra (PDF) ; rien n'est stocké, la saisie vit le temps de
//      l'écran.
//    · `LfAbschnitt1` : dans un dossier ; la Betra est celle du dossier
//      (optionen.betra), les saisies vont dans optionen.lfAbschnitt1.
//  Monté seulement quand la clé `projektierung:lf_abschnitt1` est allumée.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { berlinTag } from "../../../lib/dates.js";
import { pdfjsLaden } from "../../../lib/pdfjsLaden.js";
import { FA1_UNTERSCHRIFT_ZEILEN, faAbschnitt1UnterschriftSetzen } from "../faAbschnitt1.js";
import { LF1_PUNKTE_MAX, LF1_PUNKT_DAUER_MIN, LF1_PUNKT_LAENGE_M, LF1_WEG, lfAbschnitt1, lfAbschnitt1Setzen, lfAbschnitt1Text, lfLeseMeldung, lfPunkteSetzen } from "../lfAbschnitt1.js";
import { faAbschnitt1Pdf } from "../faAbschnitt1Pdf.js";
import { betraPdfLesen } from "../betraLesen.js";
import { betraNormal } from "../betra.js";
import { mitPdfWorker } from "../pdfWorker.js";
import { kontoEmailLesen } from "../kontoEmail.js";
import { telefonGemerkt, telefonMerken } from "../faTelefon.js";
import { abschnitt1OffenAn, faTelefonMerkenAn } from "../schalter.js";
import { dateiSpeichern } from "../ergebnis.js";
import { inZwischenablage } from "../zwischenablage.js";
import { Feld, Signatur, Wert } from "./FaAbschnitt1.jsx";

const HERKUNFT_WORT = Object.freeze({
  betra: "aus der Betra", vorgabe: "Vorgabe des Hauses", eingabe: "bitte eintragen", konto: "aus Ihrem Konto", eigen: "von Hand geändert",
  gemerkt: "zuletzt von Ihnen eingetragen",
  heute: "heutiges Datum, änderbar", unterschrift: "Datum der Unterschrift, änderbar",
});
const FREIWILLIG = "freiwillig · steht nicht in der Betra";
const herkunftWort = (f) => (f.frei && f.herkunft === "eingabe" ? FREIWILLIG : HERKUNFT_WORT[f.herkunft] || "");
const grundFestText = () => tt("Ein archiviertes Dossier wird nicht mehr geändert.");
const PUNKT_SPALTEN = Object.freeze([["km", "Arbeitsort [km]"], ["laengeM", "Länge [m]"], ["dauerMin", "Dauer [min]"], ["weg", "Weg zum nächsten Punkt"]]);

/** Les points : un tableau à lire, ou à saisir quand on change les Angaben. */
function Punkte({ a1, offen, gesperrt, onPunkte }) {
  const zeilen = a1.punkte;
  const setzen = (i, k, v) => onPunkte(zeilen.map((p, j) => (j === i ? { ...p, [k]: v } : p)));
  return (
    <div className="pj-fa1-gruppe" data-anker="projektierung-lf1-punkte" data-herkunft={a1.punkteHerkunft} data-anzahl={zeilen.length}>
      <h3 className="pj-fa1-titel">{tt("1.3 Art der Arbeitsstelle: punktuelle Arbeitsstelle")}</h3>
      <div className="pj-lf1-punkte">
        <div className="pj-fa1-label">
          <span>{tt("Die einzelnen Punkte")}</span>
          <span className="pj-fa1-leise">{a1.punkteHerkunft === "betra" ? `${tt("aus der Betra")} · ${tt("ein Punkt je Standort eines Lf-Signals")}` : a1.punkteHerkunft === "eigen" ? tt("von Hand geändert") : tt("bitte eintragen")}</span>
        </div>
        <div className="table-scroll">
          <table className="tbl" data-anker="projektierung-lf1-punkte-tabelle">
            <thead><tr>{PUNKT_SPALTEN.map(([k, t]) => <th key={k} className={k === "weg" ? "" : "r"}>{tt(t)}</th>)}{!offen && <th>{tt("Signale")}</th>}{offen && <th aria-label={tt("Entfernen")} />}</tr></thead>
            <tbody>
              {zeilen.length === 0 && <tr><td colSpan={5} className="fns">{tt("Noch kein Punkt. Die Betra nennt keine Standorte von Lf-Signalen, oder es ist keine Betra gelesen.")}</td></tr>}
              {zeilen.map((p, i) => (
                <tr key={i} data-anker={`projektierung-lf1-punkt-${i}`}>
                  {PUNKT_SPALTEN.map(([k, t]) => (
                    <td key={k} className={k === "weg" ? "" : "r tnum"}>
                      {offen
                        ? <input className="inp" defaultValue={p[k] || ""} key={`${i}-${k}-${p[k]}`} maxLength={120} disabled={gesperrt} aria-label={`${tt(t)} ${i + 1}`} data-anker={`projektierung-lf1-punkt-${i}-${k}`}
                          inputMode={k === "weg" ? "text" : "decimal"} onBlur={(e) => { const neu = e.target.value.trim(); if (neu !== (p[k] || "")) setzen(i, k, neu); }} />
                        : (p[k] || "—")}
                    </td>))}
                  {!offen && <td className="fns">{p.signale || ""}</td>}
                  {offen && <td><button type="button" className="pj-knopf wahl klein" disabled={gesperrt} title={gesperrt ? grundFestText() : ""} data-anker={`projektierung-lf1-punkt-${i}-entfernen`} onClick={() => onPunkte(zeilen.filter((_, j) => j !== i))}>{tt("Entfernen")}</button></td>}
                </tr>))}
            </tbody>
          </table>
        </div>
        {offen && <div className="pj-fa1-gesten">
          <button type="button" className="pj-knopf wahl" data-anker="projektierung-lf1-punkt-neu" disabled={gesperrt || zeilen.length >= LF1_PUNKTE_MAX}
            title={gesperrt ? grundFestText() : zeilen.length >= LF1_PUNKTE_MAX ? tt("Mehr Punkte passen nicht in einen Abschnitt 1.") : ""}
            onClick={() => onPunkte([...zeilen, { km: "", laengeM: abschnitt1OffenAn() ? "" : LF1_PUNKT_LAENGE_M, dauerMin: LF1_PUNKT_DAUER_MIN, weg: LF1_WEG }])}>{tt("Punkt hinzufügen")}</button>
          {a1.punkteHerkunft === "eigen" && a1.signale > 0 && <button type="button" className="pj-knopf wahl" data-anker="projektierung-lf1-punkte-betra" disabled={gesperrt} title={gesperrt ? grundFestText() : ""} onClick={() => onPunkte(null)}>{tt("Punkte aus der Betra wiederherstellen")}</button>}
        </div>}
      </div>
    </div>
  );
}

/**
 * L'Abschnitt 1 Lf, rempli et affiché. Ne lit ni n'écrit rien lui-même : `eingaben` et `onEingaben` le tiennent.
 * @param {{betra:object|null, eingaben:object, onEingaben:function, nurLesen?:boolean, heute?:string, akteurName?:string, akteurEmail?:string, firma?:string, toast?:function, kopf?:any}} p
 */
export function LfAbschnitt1Formular({ betra, eingaben, onEingaben, nurLesen, heute, akteurName, akteurEmail, firma, toast, kopf }) {
  const [kopiert, setKopiert] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  const [aendern, setAendern] = useState(false);
  const [kontoEmail, setKontoEmail] = useState("");
  useEffect(() => {
    let lebt = true;
    kontoEmailLesen().then((mail) => { if (lebt) setKontoEmail(mail); });
    return () => { lebt = false; };
  }, []);
  const email = akteurEmail || kontoEmail;
  const merken = faTelefonMerkenAn();
  const [gemerktStand, setGemerktStand] = useState(0);
  const telefon = useMemo(() => (merken && gemerktStand >= 0 ? telefonGemerkt(email) : ""), [merken, email, gemerktStand]);
  const a1 = useMemo(() => lfAbschnitt1(betra || null, eingaben || {}, { akteurName, akteurEmail: email, akteurTelefon: telefon, firma, heute: heute || berlinTag(new Date()), ohneVorgaben: abschnitt1OffenAn() }), [betra, eingaben, akteurName, email, telefon, firma, heute]);
  const fest = Boolean(nurLesen) || typeof onEingaben !== "function";
  const grundFest = tt("Ein archiviertes Dossier wird nicht mehr geändert.");

  const wertSetzen = (f, text) => {
    if (fest) return false;
    const r = lfAbschnitt1Setzen(eingaben, f.id, text, f.vorschlag);
    if (r.fehler) { if (toast) toast(tt(r.fehler === "datum_ungueltig" ? "Das Datum ist nicht lesbar, bitte so eintragen: 19.11.2026." : "Diese Angabe ist zu lang und wurde nicht übernommen.")); return false; }
    const ok = onEingaben(r.eingaben);
    if (ok !== false && merken && f.id === "telefon" && telefonMerken(email, text)) setGemerktStand((n) => n + 1);
    return ok;
  };
  const punkteSetzen = (liste) => {
    if (fest) return false;
    const r = lfPunkteSetzen(eingaben, liste);
    if (r.fehler) { if (toast) toast(r.fehler === "km_ungueltig" ? tt("Ein Kilometer ist nicht lesbar, zum Beispiel 35,300.") : tt("Diese Punkte wurden nicht übernommen.")); return false; }
    return onEingaben(r.eingaben);
  };
  const unterschreiben = (bild) => {
    if (fest) return false;
    const r = faAbschnitt1UnterschriftSetzen(eingaben, { bild, datum: bild ? heute || berlinTag(new Date()) : null });
    if (r.fehler) { if (toast) toast(tt("Die Unterschrift konnte nicht übernommen werden. Bitte noch einmal unterschreiben.")); return false; }
    return onEingaben(r.eingaben);
  };
  const zurueck = () => { if (!fest) onEingaben(eingaben && eingaben._unterschrift ? { _unterschrift: eingaben._unterschrift } : null); };
  const kopieren = async (schluessel, text) => {
    const ok = await inZwischenablage(text);
    if (!ok) { if (toast) toast(tt("Kopieren ist in diesem Browser nicht möglich.")); return; }
    setKopiert(schluessel);
    setTimeout(() => setKopiert((k) => (k === schluessel ? null : k)), 1600);
  };
  const pdf = async () => {
    if (laeuft) return;
    setLaeuft(true);
    try {
      const pdfLib = await import("pdf-lib");
      const r = await faAbschnitt1Pdf(pdfLib, a1);
      dateiSpeichern(r.bytes, `Abschnitt1_Lf_${(a1.nummer || "Betra").replace(/\s+/g, "_")}.pdf`);
    } catch { if (toast) toast(tt("Das PDF konnte nicht erstellt werden.")); }
    setLaeuft(false);
  };

  const gruppen = [];
  for (const f of a1.felder) {
    const letzte = gruppen[gruppen.length - 1];
    if (letzte && letzte.titel === f.gruppe) letzte.felder.push(f); else gruppen.push({ titel: f.gruppe, felder: [f] });
  }
  const offen = a1.felder.filter((f) => a1.offen.includes(f.id));
  // Le nom, le téléphone, l'e-mail et la date de la personne qui signe : toujours à taper dans l'app.
  // Clé projektierung:abschnitt1_offen : tout est ouvert, « Angaben ändern » n'a plus d'objet.
  const allesOffen = abschnitt1OffenAn();
  const zuSchreiben = (f) => !fest && (allesOffen || aendern || FA1_UNTERSCHRIFT_ZEILEN.includes(f.id) || !f.wert || f.herkunft === "eingabe" || (f.frei && f.herkunft === "eigen"));
  // Les points lus dans la Betra se lisent ; ceux qu'on saisit soi-même (Formbogen, rien lu) restent ouverts à la saisie (parcours réel du 19.11.2026).
  const punkteOffen = !fest && (allesOffen || aendern || a1.punkteHerkunft !== "betra");

  return (
    <section className="sec" data-anker="projektierung-lf1" data-offen={a1.offen.length} data-geaendert={a1.geaendert} data-punkte={a1.punkte.length}>
      <div className="sec-h"><span className="sec-t">{tt("ABSCHNITT 1 · AUF- UND ABBAU LF-SIGNALE")}</span></div>
      <div className="sec-b pj-fa1">
        <div className="pj-fa1-kopf">
          <p className="pj-fa1-satz">
            {tt("Für Auf- und Abbau und Wartung der Lf-Signale stellt das Haus einen eigenen Sicherungsplan. Eine Projektierung ist nicht nötig: das System hat seinen Abschnitt 1 aus der Betra ausgefüllt")}
            {a1.nummer ? <>{" "}<b>{a1.nummer}</b></> : null}{". "}
            {tt("Prüfen, ganz unten unterschreiben, als PDF ausgeben. Jede Angabe lässt sich einzeln kopieren, zum Eintragen in den SiPla-Workflow.")}
            {allesOffen && <>{" "}<span data-anker="projektierung-lf1-offen-satz">{tt("Jede Angabe ist ein Vorschlag: sie lässt sich direkt in ihrem Feld ändern, je nach Lage vor Ort.")}</span></>}
          </p>
          {kopf}
          <div className="pj-fa1-gesten no-print">
            <button type="button" className="btn-prim pj-haupt" data-anker="projektierung-lf1-pdf" disabled={laeuft} title={laeuft ? tt("Das PDF wird gerade erstellt.") : ""} onClick={pdf}>{tt("Abschnitt 1 als PDF")}</button>
            <button type="button" className="pj-knopf wahl" data-anker="projektierung-lf1-alles-kopieren" onClick={() => kopieren("alles", lfAbschnitt1Text(a1))}>{kopiert === "alles" ? tt("Kopiert") : tt("Alles kopieren")}</button>
            {!allesOffen && <button type="button" className="pj-knopf wahl" data-anker="projektierung-lf1-aendern" aria-pressed={aendern && !fest} disabled={fest} title={fest ? grundFest : ""}
              onClick={() => setAendern((x) => !x)}>{aendern && !fest ? tt("Ändern beenden") : tt("Angaben ändern")}</button>}
            {a1.geaendert > 0 && <button type="button" className="pj-knopf wahl" data-anker="projektierung-lf1-zurueck" disabled={fest} title={fest ? grundFest : ""} onClick={zurueck}>{tt("Vorschlag wiederherstellen")}</button>}
          </div>
          <p className="pj-fa1-stand" data-anker="projektierung-lf1-stand">
            {a1.offen.length === 0
              ? tt("Alle Pflichtangaben sind ausgefüllt.")
              : <><b>{a1.offen.length === 1 ? tt("1 Angabe fehlt noch") : `${a1.offen.length} ${tt("Angaben fehlen noch")}`}</b>{": "}{[...offen.map((f) => tt(f.titel)), ...(a1.offen.includes("punkte") ? [tt("die einzelnen Punkte")] : [])].join(", ")}{"."}</>}
          </p>
        </div>

        {gruppen.map((g) => (
          <div key={g.titel} className="pj-fa1-gruppe" data-anker="projektierung-lf1-gruppe">
            <h3 className="pj-fa1-titel">{tt(g.titel)}</h3>
            {g.felder.map((f) => (
              <div key={f.id} className="pj-fa1-zeile" data-anker={`projektierung-lf1-zeile-${f.id}`} data-herkunft={f.herkunft} data-leer={f.wert ? "nein" : "ja"} data-pflicht={f.frei ? "nein" : "ja"}>
                <div className="pj-fa1-label">
                  <span>{tt(f.titel)}</span>
                  <span className="pj-fa1-leise">{tt(herkunftWort(f))}</span>
                </div>
                {zuSchreiben(f) ? <Feld f={f} gesperrt={fest} onWert={(text) => wertSetzen(f, text)} /> : <Wert f={f} />}
                <button type="button" className="pj-knopf wahl klein pj-fa1-kopie" data-anker={`projektierung-lf1-kopieren-${f.id}`} disabled={!f.wert}
                  title={f.wert ? "" : tt("Diese Angabe ist noch leer.")} aria-label={`${tt(f.titel)}: ${tt("Kopieren")}`} onClick={() => kopieren(f.id, f.wert)}>{kopiert === f.id ? tt("Kopiert") : tt("Kopieren")}</button>
              </div>))}
            {g === gruppen[gruppen.length - 1] && <Signatur unterschrift={a1.unterschrift} gesperrt={fest} onSetzen={unterschreiben} />}
          </div>)).flatMap((el, i) => (gruppen[i].titel.startsWith("1.3") ? [el, <Punkte key="punkte" a1={a1} offen={punkteOffen} gesperrt={fest} onPunkte={punkteSetzen} />] : [el]))}
      </div>
    </section>
  );
}

/** Dans un dossier : la Betra du dossier, les saisies dans optionen.lfAbschnitt1. */
export function LfAbschnitt1({ optionen, setzen, nurLesen, heute, akteurName, firma, toast }) {
  const opt = optionen || {};
  const betra = useMemo(() => (opt.betra ? betraNormal(opt.betra) : null), [opt.betra]);
  const eingaben = opt.lfAbschnitt1 && typeof opt.lfAbschnitt1 === "object" ? opt.lfAbschnitt1 : {};
  const ohneBetra = !betra || !(betra.langsamfahrstellen || []).some((l) => (l.signale || []).length);
  return (
    <LfAbschnitt1Formular betra={betra} eingaben={eingaben} nurLesen={nurLesen} heute={heute} akteurName={akteurName} firma={firma} toast={toast}
      onEingaben={typeof setzen === "function" ? (neu) => setzen("lfAbschnitt1", neu || undefined) : undefined}
      kopf={ohneBetra ? <p className="pj-fa1-stand" data-anker="projektierung-lf1-ohne-betra">{tt("In diesem Dossier ist keine Betra mit Standorten von Lf-Signalen erfasst. Unter Betra und La die Betra lesen lassen, oder die Punkte von Hand eintragen.")}</p> : null} />
  );
}

/** L'outil sans dossier : la Betra se dépose ici ; rien n'est gardé. */
export default function LfAbschnitt1Frei({ toast, firma, akteurName }) {
  const [betra, setBetra] = useState(null);
  const [datei, setDatei] = useState("");
  const [eingaben, setEingaben] = useState({});
  const [liest, setLiest] = useState(false);
  const [satz, setSatz] = useState("");
  const lesen = async (file) => {
    if (!file || liest) return;
    setLiest(true);
    try {
      const pdfjs = await pdfjsLaden();
      const bytes = await file.arrayBuffer();
      const r = await mitPdfWorker(pdfjs, (worker) => betraPdfLesen(pdfjs, bytes, { worker, lfErweitert: true }));
      const meldung = lfLeseMeldung(r);
      // Un Sicherungsplan déposé par erreur ne remplace pas la Betra déjà lue.
      if (meldung.uebernehmen) { setBetra(betraNormal(r.betra)); setDatei(file.name || ""); setEingaben({}); }
      setSatz(meldung.satz);
      if (toast) toast(tt(meldung.satz));
    } catch { if (toast) toast(tt("Das Dokument konnte nicht gelesen werden.")); } finally { setLiest(false); }
  };
  const kopf = (
    <div className="pj-fa1-gesten no-print" data-anker="projektierung-lf1-betra">
      <label className="pj-fa1-label">{liest ? tt("Die Betra wird gelesen …") : betra ? tt("Andere Betra lesen") : tt("Betra als PDF lesen")}
        <input className="inp" type="file" accept="application/pdf" data-anker="projektierung-lf1-betra-datei" disabled={liest}
          onChange={(e) => { const f = e.target.files && e.target.files[0]; e.target.value = ""; lesen(f); }} />
      </label>
      <span className="pj-fa1-leise">{betra ? `${tt("Gelesen")}: ${datei || "—"}` : tt("Die Betra mit den Standorten der Lf-Signale (Abschnitt 3.1.1) oder der Formbogen der Langsamfahrstellen. Nichts wird gespeichert.")}</span>
      {satz && <span className="pj-fa1-leise" data-anker="projektierung-lf1-lesung" role="status">{tt(satz)}</span>}
    </div>
  );
  return <LfAbschnitt1Formular betra={betra} eingaben={eingaben} onEingaben={(neu) => { setEingaben(neu || {}); return true; }} akteurName={akteurName} firma={firma} toast={toast} kopf={kopf} />;
}

/** Le plan lu EST le plan « Auf- und Abbau Lf-Signale » (lfAbschnitt1.js : istLfAufAbbau) : rien à projeter. */
export function LfOhneProjektierung({ nummer }) {
  return (
    <section className="sec" data-anker="projektierung-lf-ohne">
      <div className="sec-h"><span className="sec-t">{tt("AUF- UND ABBAU LF-SIGNALE")}</span></div>
      <div className="sec-b">
        <p className="pj-fa1-satz" data-anker="projektierung-lf-ohne-satz">{tt("Der Sicherungsplan")} <b className="tnum">{nummer || "—"}</b> {tt("regelt Auf- und Abbau und Wartung von Lf-Signalen. Für ihn ist keine Projektierung nötig.")}</p>
      </div>
    </section>
  );
}
