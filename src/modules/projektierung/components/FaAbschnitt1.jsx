// ============================================================
//  PROJEKTIERUNG · L'ABSCHNITT 1 « AUF- UND ABBAU FESTE ABSPERRUNG » (écran)
//
//  Ordre du propriétaire, 17.11.2026 : « pour les FA le système doit pouvoir
//  faire le Abschnitt 1 du SiPla ». Quand le plan fixe une Feste Absperrung,
//  la maison demande un second Sicherungsplan pour la monter et la démonter,
//  et en remplit l'Abschnitt 1. L'écran le prépare à partir du plan lu, dans
//  l'ordre du formulaire ; chaque ligne se modifie, se copie (pour la saisie
//  dans le SiPla-Workflow), et l'ensemble sort en PDF.
//
//  Le calcul : faAbschnitt1.js. Le PDF : faAbschnitt1Pdf.js. Les saisies vont
//  dans UN champ du dossier : optionen.faAbschnitt1. Monté seulement quand la
//  clé `projektierung:fa_abschnitt1` est allumée.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { berlinTag } from "../../../lib/dates.js";
import { FA1_TEXT_MAX, faAbschnitt1, faAbschnitt1Setzen, faAbschnitt1Text } from "../faAbschnitt1.js";
import { faAbschnitt1Pdf } from "../faAbschnitt1Pdf.js";
import { dateiSpeichern } from "../ergebnis.js";

const HERKUNFT_WORT = Object.freeze({
  sipla: "aus dem Sicherungsplan", vorgabe: "Vorgabe des Hauses", eingabe: "bitte eintragen", konto: "aus Ihrem Konto", eigen: "von Hand geändert",
});
const datumDeutsch = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || "")); return m ? `${m[3]}.${m[2]}.${m[1]}` : ""; };

async function inZwischenablage(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* ancien navigateur : la voie classique */ }
  try {
    const t = document.createElement("textarea");
    t.value = text; t.setAttribute("readonly", ""); t.style.position = "fixed"; t.style.opacity = "0";
    document.body.appendChild(t); t.select();
    const ok = document.execCommand("copy");
    t.remove();
    return ok;
  } catch { return false; }
}

const wachsen = (el) => { if (el && el.style) { el.style.height = "auto"; el.style.height = `${el.scrollHeight + 2}px`; } };

function Feld({ f, gesperrt, onWert }) {
  const anker = `projektierung-fa1-feld-${f.id}`;
  if (Array.isArray(f.wahl)) {
    return (
      <div className="pj-fa1-wahl" role="group" aria-label={tt(f.titel)} data-anker={anker} data-wert={f.wert}>
        {f.wahl.map((w) => (
          <button key={w} type="button" className="pj-knopf wahl" aria-pressed={f.wert === w} disabled={gesperrt} title={gesperrt ? tt("Ein archiviertes Dossier wird nicht mehr geändert.") : ""}
            data-anker={`${anker}-${w === f.wahl[0] ? "a" : "b"}`} onClick={() => { if (f.wert !== w) onWert(w); }}>{tt(w)}</button>))}
      </div>
    );
  }
  const start = f.wert || "";
  const fertig = (e) => { const neu = e.target.value.replace(/\s+/g, " ").trim(); if (neu !== start && onWert(neu) === false) e.target.value = start; };
  // Un champ qui grandit avec son texte : sur un téléphone, une adresse ou une durée se lit en entier.
  return (
    <textarea key={start} ref={wachsen} className="inp pj-fa1-text" rows={1} maxLength={FA1_TEXT_MAX} data-anker={anker} defaultValue={start} disabled={gesperrt} aria-label={tt(f.titel)}
      onInput={(e) => wachsen(e.currentTarget)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); e.currentTarget.blur(); } }} onBlur={fertig} />
  );
}

export default function FaAbschnitt1({ plan, modell, optionen, setzen, firma, heute, akteurName, nurLesen, toast, onZiel }) {
  const eingaben = useMemo(() => ((optionen || {}).faAbschnitt1 && typeof optionen.faAbschnitt1 === "object" ? optionen.faAbschnitt1 : {}), [optionen]);
  const [gleis, setGleis] = useState(null);
  const [kopiert, setKopiert] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  const a1 = useMemo(() => faAbschnitt1(modell || null, plan || null, eingaben, { gleis, akteurName }), [modell, plan, eingaben, gleis, akteurName]);
  const fest = Boolean(nurLesen) || typeof setzen !== "function";

  if (!a1.noetig) {
    return (
      <section className="sec" data-anker="projektierung-fa1" data-noetig="nein">
        <div className="sec-h"><span className="sec-t">{tt("ABSCHNITT 1 · AUF- UND ABBAU FESTE ABSPERRUNG")}</span></div>
        <div className="sec-b"><p className="pj-fa1-satz">{tt("Dieser Sicherungsplan legt keine Feste Absperrung fest. Ein Abschnitt 1 für den Auf- und Abbau ist nicht nötig.")}</p></div>
      </section>
    );
  }

  const wertSetzen = (f, text) => {
    if (fest) return false;
    const r = faAbschnitt1Setzen(eingaben, a1.gleis, f.id, text, f.vorschlag);
    if (r.fehler) { if (toast) toast(tt("Diese Angabe ist zu lang und wurde nicht übernommen.")); return false; }
    return setzen("faAbschnitt1", r.eingaben || undefined);
  };
  const zurueck = () => {
    if (fest) return;
    const rest = { ...eingaben };
    delete rest[a1.gleis];
    setzen("faAbschnitt1", Object.keys(rest).length ? rest : undefined);
  };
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
      const r = await faAbschnitt1Pdf(pdfLib, a1, { firma: firma || "", erstellt: datumDeutsch(heute || berlinTag(new Date())) });
      dateiSpeichern(r.bytes, `Abschnitt1_FA_${a1.nummer || "Sicherungsplan"}.pdf`);
    } catch { if (toast) toast(tt("Das PDF konnte nicht erstellt werden.")); }
    setLaeuft(false);
  };

  const gruppen = [];
  for (const f of a1.felder) {
    const letzte = gruppen[gruppen.length - 1];
    if (letzte && letzte.titel === f.gruppe) letzte.felder.push(f); else gruppen.push({ titel: f.gruppe, felder: [f] });
  }
  const offen = a1.felder.filter((f) => a1.offen.includes(f.id));
  const aktuell = a1.gleise.find((g) => g.gleis === a1.gleis);

  return (
    <section className="sec" data-anker="projektierung-fa1" data-noetig="ja" data-gleis={a1.gleis} data-offen={offen.length} data-geaendert={a1.geaendert}>
      <div className="sec-h"><span className="sec-t">{tt("ABSCHNITT 1 · AUF- UND ABBAU FESTE ABSPERRUNG")}</span></div>
      <div className="sec-b pj-fa1">
        <div className="pj-fa1-kopf">
          <p className="pj-fa1-satz">
            {tt("Für den Auf- und Abbau der Festen Absperrung stellt das Haus einen eigenen Sicherungsplan. Hier steht sein Abschnitt 1, vorbereitet aus dem Sicherungsplan")}{" "}<b>{a1.nummer || "—"}</b>{". "}
            {tt("Jede Angabe lässt sich ändern und einzeln kopieren, zum Eintragen in den SiPla-Workflow.")}
          </p>
          {a1.gleise.length > 1 && (
            <div className="pj-fa1-gleise" role="group" aria-label={tt("Feste Absperrung am Gleis")}>
              <span className="pj-fa1-leise">{tt("Feste Absperrung am Gleis")}</span>
              {a1.gleise.map((g) => (
                <button key={g.gleis} type="button" className="pj-knopf wahl" aria-pressed={g.gleis === a1.gleis} data-anker={`projektierung-fa1-gleis-${g.gleis}`} onClick={() => setGleis(g.gleis)}>{g.kurz}</button>))}
            </div>)}
          <div className="pj-fa1-gesten no-print">
            <button type="button" className="btn-prim pj-haupt" data-anker="projektierung-fa1-pdf" disabled={laeuft} title={laeuft ? tt("Das PDF wird gerade erstellt.") : ""} onClick={pdf}>{tt("Abschnitt 1 als PDF")}</button>
            <button type="button" className="pj-knopf wahl" data-anker="projektierung-fa1-alles-kopieren" onClick={() => kopieren("alles", faAbschnitt1Text(a1))}>{kopiert === "alles" ? tt("Kopiert") : tt("Alles kopieren")}</button>
            {a1.geaendert > 0 && <button type="button" className="pj-knopf wahl" data-anker="projektierung-fa1-zurueck" disabled={fest} title={fest ? tt("Ein archiviertes Dossier wird nicht mehr geändert.") : ""} onClick={zurueck}>{tt("Vorschlag wiederherstellen")}</button>}
          </div>
          <p className="pj-fa1-stand" data-anker="projektierung-fa1-stand">
            {offen.length === 0
              ? tt("Alle Pflichtangaben sind ausgefüllt.")
              : <><b>{offen.length === 1 ? tt("1 Angabe fehlt noch") : `${offen.length} ${tt("Angaben fehlen noch")}`}</b>{": "}{offen.map((f) => tt(f.titel)).join(", ")}{"."}</>}
            {aktuell ? <>{" "}{tt("Abgesperrt wird zum")}{" "}{aktuell.kurz}{"."}</> : null}
          </p>
        </div>

        {gruppen.map((g) => (
          <div key={g.titel} className="pj-fa1-gruppe" data-anker="projektierung-fa1-gruppe">
            <h3 className="pj-fa1-titel">{tt(g.titel)}</h3>
            {g.felder.map((f) => (
              <div key={f.id} className="pj-fa1-zeile" data-anker={`projektierung-fa1-zeile-${f.id}`} data-herkunft={f.herkunft} data-leer={f.wert ? "nein" : "ja"}>
                <div className="pj-fa1-label">
                  <span>{tt(f.titel)}</span>
                  <span className="pj-fa1-leise">{tt(HERKUNFT_WORT[f.herkunft] || "")}</span>
                </div>
                <Feld f={f} gesperrt={fest} onWert={(text) => wertSetzen(f, text)} />
                <button type="button" className="pj-knopf wahl klein pj-fa1-kopie" data-anker={`projektierung-fa1-kopieren-${f.id}`} disabled={!f.wert}
                  title={f.wert ? "" : tt("Diese Angabe ist noch leer.")} aria-label={`${tt(f.titel)}: ${tt("Kopieren")}`} onClick={() => kopieren(f.id, f.wert)}>{kopiert === f.id ? tt("Kopiert") : tt("Kopieren")}</button>
              </div>))}
          </div>))}

        {typeof onZiel === "function" && (
          <div className="pj-fa1-fuss no-print">
            <span className="pj-fa1-leise">{tt("Länge, System und Material der Festen Absperrung stehen in der Funktion Feste Absperrung.")}</span>
            <button type="button" className="pj-knopf" data-anker="projektierung-fa1-zur-fa" onClick={() => onZiel("fa")}>{tt("Feste Absperrung öffnen")}</button>
          </div>)}
      </div>
    </section>
  );
}
