// ============================================================
//  31.10.2026 · B-13 (K1E-17) — DIE DREI AZK-AUSZAHLUNGS-EINSTELLUNGEN IM
//  LOHN-PANEL (Konditionen › Absenzen & Lohn, nach dem Urlaubsentgelt).
//
//  Inhaber, 31.10.2026 (K1-ENTSCHEIDE-2026-10-31.md, K1E-17) :
//      « l azk ab/aufbau c est par rapport au grundlohn..c est payer mais
//        laisse tout ces parametre au lohnmanager »
//      « Laisse le parametre au lohnmanager c est lui qui decide »
//  Gleiche Form wie das Feld „UP-Regel (Schulung) gilt ab“ (B-05) : `st-form`,
//  Schalter als `chk`, das Datum als `GeduldigesFeld` (schreibt beim
//  Verlassen), Hinweis darunter. Standards : Abbau EIN, Aufbau AUS, ab
//  01.11.2026 (azkAuszahlungRegel.js). Kein neues Recht : der Block steht im
//  selben Tab wie die Absenz-Grille und schreibt die Stammdaten wie sie.
//  Eigene Datei, damit `LohnBereich.jsx` (in docs/ mit Zeilennummern zitiert)
//  keine Zeile einfügt.
// ============================================================
import GeduldigesFeld from "../../../components/GeduldigesFeld.jsx";
import { tt } from "../../../i18n.js";
import { azkAuszahlungEinstellungen, azkAuszahlungSetzen } from "../azkAuszahlungRegel.js";

const ISO = /^\d{4}-\d{2}-\d{2}$/;


export default function AzkAuszahlungFelder({ sd, setStammdaten, journal = null }) {
  const e = azkAuszahlungEinstellungen(sd);
  return (
    <>
      <div className="st-form" data-testid="lohn-azk-auszahlung-block" style={{ marginTop: 12 }}>
        <label className="chk"><input type="checkbox" data-testid="lohn-azk-abbau-bezahlt" checked={e.abbauBezahlt}
          onChange={(ev) => azkAuszahlungSetzen(sd, setStammdaten, journal, "abbauBezahlt", ev.target.checked)} />
          {tt("AZK-Abbau wird bezahlt")}</label>
        <label className="chk"><input type="checkbox" data-testid="lohn-azk-aufbau-ausgezahlt" checked={e.aufbauAusgezahlt}
          onChange={(ev) => azkAuszahlungSetzen(sd, setStammdaten, journal, "aufbauAusgezahlt", ev.target.checked)} />
          {tt("AZK-Aufbau wird ausgezahlt")}</label>
        <label>{tt("AZK-Auszahlung gilt ab")}
          <GeduldigesFeld className="inp" type="date" data-testid="lohn-azk-auszahlung-ab"
            value={e.ab}
            pruefen={(v) => (ISO.test(String(v || "").trim()) ? "" : "Bitte ein Datum eingeben")}
            onCommit={(v) => azkAuszahlungSetzen(sd, setStammdaten, journal, "ab", String(v || "").trim())} />
        </label>
      </div>
      <div className="hint" style={{ marginTop: 4 }}>{tt("AZK-Abbau und -Aufbau werden mit dem Grundlohn des Mitarbeiters bewertet (ohne Funktionszusatz, ohne Zuschläge). Abbau bezahlt: die Stunden, die das Konto im Monat abgibt, kommen als eigene Lohnart in den Lohn-Monat und den DATEV-Export. Aufbau ausgezahlt: die Mehrstunden werden ausgezahlt statt ins Konto gebucht. Gilt für Monate, die am oder nach diesem Tag beginnen; frühere Monate rechnen unverändert. Standard: Abbau bezahlt, Aufbau ins Konto, ab 01.11.2026.")}</div>
    </>
  );
}
