// ============================================================
//  06.11.2026 · K3/fn-retours — DER KNOPF DER SAMMEL-RÜCKNAHME.
//
//  Die Tür `lohnSammelRepository.sammelZuruecknehmen` (FEHLER 70) hatte keinen
//  Schirm. Hier ist er : ein Klick, ZWEI Schritte vor jedem Schreiben —
//  erst die Frage (wer wird zurückgenommen), dann « Ja, zurücknehmen » mit dem
//  Pflichtgrund. Erst danach läuft die Tür, je Mann über den bestehenden
//  Einzel-Rückweg (Verlauf, Glocke, Monat-zu-Sperre inklusive).
//
//  · Der Knopf EXISTIERT NUR, wenn `read_from["lohn:sammelruecknahme"] = "an"`
//    (Standard AUS ; derselbe Schalter-Leser wie überall : `schalterAn`).
//  · Sichtbar nur mit dem bestehenden Recht `lohn` (`darf`), nie bei
//    geschlossenem Monat. Der Server entscheidet trotzdem selbst : ein Refus
//    der Tür oder eines Mannes (Recht, Monat zu) wird GENANNT.
//  · `schalter:` wird NICHT übergeben (Klausel ⑩ der Bank fehler70) : die
//    Entscheidung bleibt bei `read_from`.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { frage } from "../../../lib/frage.js"; import { FolgenLohnTor } from "../../zwillingFolgen/FolgenTor.jsx";
import { akteurPerson, verlaufAkteur } from "../../../lib/verlauf.js";
import { monthLabel } from "../../../lib/dates.js";
import { schalterAn } from "../../../data/backendFlag.js";
import { istFreigegeben } from "../repository.js";
import { lohnSammelRepository, SAMMEL_RUECKNAHME_SCHALTER } from "../sammelfreigabe.js";

export default function SammelRuecknahmeKnopf({ monat, zeilen = [], freigaben = {}, darf = false,
  drole = null, schreibRechte = null, maIdVon, toast = null, monatZu = false }) {
  const [laeuft, setLaeuft] = useState(false);
  let an;
  try { an = schalterAn(SAMMEL_RUECKNAHME_SCHALTER) === true; } catch { an = false; }
  if (!an || !darf || monatZu) return null;
  const kandidaten = (zeilen || [])
    .map((A) => ({ name: A.name, mitarbeiterId: maIdVon(A.name, A) }))
    .filter((k) => k.mitarbeiterId && istFreigegeben(freigaben, monat, k.mitarbeiterId));
  if (!kandidaten.length) return null;
  const meld = (t, art) => { if (toast) toast(t, art); };
  const los = async () => {
    setLaeuft(true);
    try {
      // Schritt 1 : die Frage.
      const ersteJa = await frage({
        titel: `${kandidaten.length} ${kandidaten.length === 1 ? tt("Freigabe zurücknehmen?") : tt("Freigaben zurücknehmen?")}`,
        text: monthLabel(monat),
        details: (
          <div data-anker="lohn.sammelruecknahme-liste">
            <ul>{kandidaten.map((k) => <li key={k.mitarbeiterId}>{k.name}</li>)}</ul>
            <div>{tt("Die Freigabe fällt für alle Genannten zurück; der Lohn wird nicht ausgezahlt. Im nächsten Schritt ist ein Grund Pflicht.")}</div>
            <FolgenLohnTor geste="ruecknahme" daten={{ monat, namen: kandidaten.map((k) => k.name), frei: kandidaten.length, alle: (zeilen || []).length }} />
          </div>
        ),
        gefahr: true,
        okLabel: tt("Weiter"),
      });
      if (!ersteJa) return;
      // Schritt 2 : « Ja, zurücknehmen » + Pflichtgrund.
      const zweite = await frage({
        titel: tt("Wirklich zurücknehmen?"),
        text: `${monthLabel(monat)} · ${kandidaten.length}`,
        gefahr: true,
        eingabe: { label: tt("Grund"), pflicht: true, mehrzeilig: true },
        okLabel: tt("Ja, zurücknehmen"),
      });
      const grund = zweite && zweite.ok ? String(zweite.text || "").trim() : "";
      if (!grund) return;
      const r = await lohnSammelRepository.sammelZuruecknehmen({ monat, kandidaten, grund,
        akteur: akteurPerson(verlaufAkteur()) || tt("Lohnbuchhaltung"), drole, schreibRechte });
      if (r.aus) { meld(tt("Die Sammel-Rücknahme ist nicht freigeschaltet"), "err"); return; }
      const rest = r.uebersprungen.length
        ? ` · ${r.uebersprungen.length} ${tt("nicht zurückgenommen")}: ${r.uebersprungen.map((z) => `${z.name || z.mitarbeiterId} — ${tt(z.grund)}`).join(" · ")}`
        : "";
      meld(`${r.zurueckgenommen.length} ${tt("Freigaben zurückgenommen")}${rest}`, r.uebersprungen.length ? "err" : undefined);
    } catch (e) {
      meld(tt((e && e.message) || "Rücknahme fehlgeschlagen"), "err");
    } finally { setLaeuft(false); }
  };
  return (
    <div className="no-print" style={{ margin: "6px 0" }}>
      <button type="button" className="btn-danger sm" data-anker="lohn.sammelruecknahme" disabled={laeuft} onClick={los}>
        ↩ {tt("Freigaben zurücknehmen")} ({kandidaten.length})</button></div>
  );
}
