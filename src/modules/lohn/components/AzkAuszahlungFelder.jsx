// ============================================================
//  31.10.2026 · B-13 (K1E-17) — DIE DREI AZK-AUSZAHLUNGS-EINSTELLUNGEN IM
//  LOHN-PANEL (Konditionen › Absenzen & Lohn, nach dem Urlaubsentgelt).
//
//  Inhaber, 31.10.2026 (K1-ENTSCHEIDE-2026-10-31.md, K1E-17) :
//      « l azk ab/aufbau c est par rapport au grundlohn..c est payer mais
//        laisse tout ces parametre au lohnmanager »
//      « Laisse le parametre au lohnmanager c est lui qui decide »
//  Die drei Schalter als Karten wie die Urlaubsentgelt-Wahl direkt darüber
//  (`kf-item`, die eingeschaltete gold liseriert), jede mit einem Satz, was sie
//  BEZAHLT ; das Datum wie „UP-Regel (Schulung) gilt ab“ (B-05) : `st-form`,
//  `GeduldigesFeld` (schreibt beim Verlassen). Alle Schalter Standard AUS, ab
//  01.11.2026 (azkAuszahlungRegel.js). Kästchen gold (`accent-color` = Gold
//  der Absenz-Grille), nur lokal in diesen Feldern (K1-CSS-AUDIT-2 arbeitet
//  parallel an der allgemeinen Kästchen-Optik). Kein neues Recht : der Block steht im
//  selben Tab wie die Absenz-Grille und schreibt die Stammdaten wie sie.
//  Eigene Datei, damit `LohnBereich.jsx` (in docs/ mit Zeilennummern zitiert)
//  keine Zeile einfügt.
// ============================================================
import GeduldigesFeld from "../../../components/GeduldigesFeld.jsx";
import { tt } from "../../../i18n.js";
import { C } from "../../../styles/tokens.js";
import { azkAuszahlungEinstellungen, azkAuszahlungSetzen } from "../azkAuszahlungRegel.js";

const ISO = /^\d{4}-\d{2}-\d{2}$/;
const KASTEN = { width: 19, height: 19, accentColor: C.prim, cursor: "pointer", flex: "0 0 auto", marginTop: 1 };
const SCHALTER = [
  { feld: "abbauBezahlt", testid: "lohn-azk-abbau-bezahlt", titel: "AZK-Abbau wird bezahlt",
    text: "Arbeitet jemand im Monat weniger als sein Soll, werden die fehlenden Stunden zum Grundlohn bezahlt (Lohnart 1007) — aber nur aus Guthaben, das noch nicht als Lohn bezahlt ist: Startsaldo, von Hand gesetzter Vormonat und Korrekturen des Lohn-Managers (netto, Plus und Minus gegeneinander). Mehrstunden aus Einsätzen sind mit dem Einsatzlohn schon bezahlt und werden nie ein zweites Mal bezahlt. Das Konto sinkt wie bisher." },
  { feld: "abbauOhneGuthaben", testid: "lohn-azk-abbau-ohne-guthaben", titel: "AZK-Abbau auch ohne Guthaben bezahlen",
    text: "Nur zusammen mit dem Schalter darüber: bezahlt den ganzen Abbau, auch wenn kein bezahlbares Guthaben da ist — also Geld für Stunden, die nicht gearbeitet wurden und nicht im Konto liegen. Das Konto geht ins Minus." },
  { feld: "aufbauAusgezahlt", testid: "lohn-azk-aufbau-ausgezahlt", titel: "AZK-Aufbau wird ausgezahlt",
    text: "Mehrstunden gehen nicht ins Konto, weil sie mit dem Einsatzlohn schon ausgezahlt sind. Es gibt kein zusätzliches Geld. Aus: Mehrstunden gehen ins Konto (Standard)." },
];

export default function AzkAuszahlungFelder({ sd, setStammdaten, journal = null }) {
  const e = azkAuszahlungEinstellungen(sd);
  return (
    <div data-testid="lohn-azk-auszahlung-block" style={{ marginTop: 12 }}>
      <b>{tt("AZK-Abbau und -Aufbau — was wird bezahlt?")}</b>
      <div className="kf-liste ganz" style={{ marginTop: 8 }}>
        {SCHALTER.map((x) => {
          const an = !!e[x.feld]; const aus = x.feld === "abbauOhneGuthaben" && !e.abbauBezahlt;
          return (
            <label key={x.feld} className={"kf-item" + (an ? " blau" : "")} style={{ flexDirection: "row", alignItems: "flex-start", gap: 10, cursor: aus ? "default" : "pointer", opacity: aus ? 0.6 : 1 }}>
              <input type="checkbox" data-testid={x.testid} checked={an} disabled={aus} style={KASTEN}
                onChange={(ev) => azkAuszahlungSetzen(sd, setStammdaten, journal, x.feld, ev.target.checked)} />
              <span className="kf-item-t"><b>{tt(x.titel)}</b><br /><span className="fns">{tt(x.text)}</span></span>
            </label>);
        })}
      </div>
      <div className="st-form" style={{ marginTop: 10 }}>
        <label>{tt("AZK-Auszahlung gilt ab")}
          <GeduldigesFeld className="inp" type="date" data-testid="lohn-azk-auszahlung-ab"
            value={e.ab}
            pruefen={(v) => (ISO.test(String(v || "").trim()) ? "" : "Bitte ein Datum eingeben")}
            onCommit={(v) => azkAuszahlungSetzen(sd, setStammdaten, journal, "ab", String(v || "").trim())} />
        </label>
      </div>
      <div className="hint" style={{ marginTop: 4 }}>{tt("Bewertet wird mit dem Grundlohn des Mitarbeiters (ohne Funktionszusatz, ohne Zuschläge). Die Schalter gelten für Monate, die am oder nach diesem Tag beginnen; frühere Monate rechnen unverändert. Standard: alle Schalter aus — es entsteht kein neues Geld, bis der Lohn-Manager es einschaltet.")}</div>
    </div>
  );
}
