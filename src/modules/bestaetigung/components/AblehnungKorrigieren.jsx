// ============================================================
//  AblehnungKorrigieren — HOTFIX 10.11.2026 (le propriétaire).
//
//  « qu'il soit possible de rattraper une Schicht qui a été abgelehnt, avec
//  Grund, donc wieder la bestätigen, et ensuite les heures doivent être
//  comptées. »
//
//  UN SEUL GESTE, posé là où l'Einsatzleitung travaille : la ligne de la
//  Durchführung (où l'on clique « Durchgeführt ») et la liste des refus du
//  board « Bestätigungen ». Il dit le refus tel qu'il est (motif, qui), puis
//  demande la source et le motif de la correction — la porte
//  (`ablehnungKorrigieren`, befehle.js) les exige de toute façon. Le refus
//  n'est pas effacé : il reste dans l'entrée et au Verlauf.
//
//  Le bouton ne disparaît jamais (S38) : sans le domaine « Bestätigungen
//  (stellvertretend) », il refuse et il dit pourquoi.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { frage } from "../../../lib/frage.js";
import { akteurPerson, verlaufAkteur } from "../../../lib/verlauf.js";
import { DROLE_LABEL, schreibRollen } from "../../../lib/roles.js";
import { rechteDienst } from "../../../lib/dienste.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { BESTAETIGUNG_QUELLEN, QUELLE_WORT } from "../versionierung.js";
import { ablehnungKorrigieren, projektionAus } from "../befehle.js";

// La source d'une correction faite par l'Einsatzleitung n'est jamais « App » :
// c'est elle qui écrit, d'après un appel, un message ou le constat du chantier.
const QUELLEN = BESTAETIGUNG_QUELLEN.filter((q) => q !== "app" && q !== "tausch");
const TAGE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const REFUS = "Nachträglich bestätigt nur die Einsatzleitung — diesem Profil fehlt das Schreibrecht für Bestätigungen.";

export default function AblehnungKorrigieren({ week, einsatz, status, drole, schreibRechte = null,
  toast, onKorrigiert = null }) {
  const [offen, setOffen] = useState(false);
  const [grund, setGrund] = useState("");
  const [quelle, setQuelle] = useState("telefon");
  const [busy, setBusy] = useState(false);
  if (!week || !einsatz || !status || status.st !== "abgelehnt") return null;

  const darf = rechteDienst.darf("bestaetigung", drole || "", schreibRechte);
  const inhaber = schreibRollen("bestaetigung", schreibRechte).map((r) => tt(DROLE_LABEL[r] || r)).join(", ");
  const sperrGrund = `${tt(REFUS)}${inhaber ? ` · ${tt("Bestätigungen (stellvertretend)")}: ${inhaber}` : ""}`;
  // n°159 — une personne signe, pas un rôle ; le rôle n'est que le dernier recours.
  const wer = akteurPerson(verlaufAkteur()) || DROLE_LABEL[drole] || "Einsatzleitung";
  const label = `${TAGE[einsatz.tag] || "?"} ${einsatz.uhrzeit || ""} · ${einsatz.baustelle || "—"}`;
  const fehltGrund = !grund.trim();

  const korrigieren = async () => {
    if (busy || fehltGrund) return;
    const ja = await frage({
      titel: tt("Ablehnung korrigieren?"), gefahr: false,
      text: `${einsatz.name} · ${label}`,
      details: `${tt("Abgelehnt")}${status.grund ? `: „${status.grund}“` : ""}\n`
        + `${tt("Grund")}: „${grund.trim()}“ · ${tt(QUELLE_WORT[quelle] || quelle)}\n`
        + tt("Die Schicht gilt danach als bestätigt (in Vertretung) und zählt für Stunden und Lohn. Die Ablehnung bleibt im Verlauf sichtbar."),
      okLabel: tt("Ja, Schicht bestätigen"),
    });
    if (!ja) return;
    setBusy(true);
    try {
      const { auswirkungen } = await ablehnungKorrigieren({ week, einsatz, drole, schreibRechte,
        grund: grund.trim(), quelle, erfasstVon: wer });
      setOffen(false); setGrund("");
      if (onKorrigiert) await onKorrigiert(einsatz.name, auswirkungen, projektionAus(auswirkungen));
      if (toast) toast(`${einsatz.name} · ${label} — ${tt("Ablehnung korrigiert, Schicht bestätigt")}`);
    } catch (e) { if (toast) toast(tt(e.message), "err"); } finally { setBusy(false); }
  };

  return (<div className="kf-lt-form no-print" data-anker="bestaetigung.ablehnung-korrigieren" data-id={einsatz.id}>
    <div className="kf-lt-akt">
      <span className="bst-pill rot">✕ {tt("abgelehnt")}</span>
      {status.grund && <span className="bst-grund">„{status.grund}“</span>}
      {status.stellvertretend && <span className="fns">🖊 {status.erfasst_von || tt("Einsatzplanung")} · {tt("in Vertretung")}</span>}
      <button type="button" className={"btn-ghost sm" + (offen ? " on" : "")} disabled={!darf || busy}
        title={darf ? tt("Hat trotzdem gearbeitet? Ablehnung mit Grund korrigieren — die Ablehnung bleibt im Verlauf.") : sperrGrund}
        onClick={() => { setOffen(!offen); setGrund(""); }}>
        ↺ {tt("Ablehnung korrigieren")}</button>
    </div>
    {offen && <>
      <div className="kf-lt-akt">
        <label className="lbl">{tt("Quelle")}
          <JosanWahl className="inp" value={quelle} disabled={busy} onChange={(ev) => setQuelle(ev.target.value)}>
            {QUELLEN.map((q) => <option key={q} value={q}>{tt(QUELLE_WORT[q])}</option>)}
          </JosanWahl>
        </label>
        <label className="lbl grow">{tt("Grund")}
          <textarea className="inp ta" rows={2} value={grund} maxLength={140} aria-label={tt("Grund")}
            placeholder={tt("Grund — Pflicht, z. B. „hat trotzdem gearbeitet, Bauleiter bestätigt“")}
            onChange={(ev) => setGrund(ev.target.value)} />
        </label>
      </div>
      <div className="kf-lt-akt">
        <button type="button" className="bst-ok" disabled={busy || fehltGrund}
          title={fehltGrund ? tt("Grund angeben") : ""} onClick={korrigieren}>
          ✓ {tt("Doch bestätigen")}</button>
        <button type="button" className="linkbtn" disabled={busy} title={busy ? tt("Wird gespeichert …") : ""}
          onClick={() => { setOffen(false); setGrund(""); }}>{tt("Abbrechen")}</button>
      </div>
    </>}
  </div>);
}
