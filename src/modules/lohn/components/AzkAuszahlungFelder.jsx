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
//  `GeduldigesFeld` (schreibt beim Verlassen). Standard (B-13 Folge-3, Inhaber
//  31.10. ~09:05Z) : Abbau bezahlt und Aufbau ausgezahlt EIN, ohne Guthaben
//  AUS, ab 01.11.2026, nur Baustellen-Personal (azkAuszahlungRegel.js). Kästchen gold (`accent-color` = Gold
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
import { useQuery } from "@tanstack/react-query";
import { azkVormonateOhneGrund, azkVormonateOhneGrundText } from "../azkVormonatGrund.js";
import { AZK_AUSZAHLUNG_KETTE_QK, azkAuszahlungKetteLesen } from "../useAzkAuszahlung.js";

const ISO = /^\d{4}-\d{2}-\d{2}$/;
const KASTEN = { width: 19, height: 19, accentColor: C.prim, cursor: "pointer", flex: "0 0 auto", marginTop: 1 };
const SCHALTER = [
  { feld: "abbauBezahlt", testid: "lohn-azk-abbau-bezahlt", titel: "AZK-Abbau wird bezahlt",
    text: "Arbeitet jemand im Monat weniger als sein Soll, werden die fehlenden Stunden zum Grundlohn bezahlt (Lohnart 1007) — aber nur aus Guthaben, das noch nicht als Lohn bezahlt ist: Startsaldo, von Hand gesetzter Vormonat und Korrekturen des Lohn-Managers (netto, Plus und Minus gegeneinander). Mehrstunden aus Einsätzen sind mit dem Einsatzlohn schon bezahlt und werden nie ein zweites Mal bezahlt. Das Konto sinkt wie bisher (Standard: ein)." },
  { feld: "abbauOhneGuthaben", testid: "lohn-azk-abbau-ohne-guthaben", titel: "AZK-Abbau auch ohne Guthaben bezahlen",
    text: "Nur zusammen mit dem Schalter darüber: bezahlt den ganzen Abbau, auch wenn kein bezahlbares Guthaben da ist — also Geld für Stunden, die nicht gearbeitet wurden und nicht im Konto liegen. Das Konto geht ins Minus." },
  { feld: "aufbauAusgezahlt", testid: "lohn-azk-aufbau-ausgezahlt", titel: "AZK-Aufbau wird ausgezahlt",
    text: "Mehrstunden gehen nicht ins Konto, weil sie mit dem Einsatzlohn schon ausgezahlt sind. Es gibt kein zusätzliches Geld (Standard: ein). Aus: Mehrstunden gehen ins Konto." },
];

// B-13 Folge-2 (r363.6, R6-Notiz) : alte Hand-Vormonate OHNE GRUND, sobald
// „Abbau bezahlen“ EIN ist — sie sind jetzt Geldquelle. Nur ein Hinweis :
// nichts wird geändert. `merk` = state:nachweis, gelesen mit DERSELBEN
// Abfrage wie die AZK-Kette von Lohn-Monat (useAzkAuszahlung.js, ein Cache) ;
// die Abfrage läuft nur, wenn der Schalter EIN ist (Standard AUS : nichts).
function OhneGrundHinweis({ sd, merk }) {
  const ohneGrund = merk ? azkVormonateOhneGrund(merk, sd) : [];
  if (!ohneGrund.length) return null;
  return (
    <div className="hint orange" data-testid="lohn-azk-vormonat-ohne-grund" style={{ marginTop: 10 }}>
      <b>{azkVormonateOhneGrundText(ohneGrund.length)}</b>
      <div className="fns" style={{ marginTop: 4 }}>{tt("Von Hand gesetzt, als „Abbau bezahlen“ aus war — jetzt Quelle des bezahlbaren Guthabens. Im Nachweis prüfen und mit Grund neu setzen oder zurück auf automatisch.")}</div>
      <div className="fns" style={{ marginTop: 4 }}>{ohneGrund.map((x) => `${x.name} · ${x.monat}${x.bereich === "buero" ? " (Büro)" : ""}`).join(" · ")}</div>
    </div>);
}
function OhneGrundAusKette({ sd }) {
  const q = useQuery({ queryKey: AZK_AUSZAHLUNG_KETTE_QK, queryFn: azkAuszahlungKetteLesen });
  return <OhneGrundHinweis sd={sd} merk={q.data ? q.data.merk : null} />;
}

export default function AzkAuszahlungFelder({ sd, setStammdaten, journal = null, merk = undefined, toast = null }) {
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
                onChange={(ev) => azkAuszahlungSetzen(sd, setStammdaten, journal, x.feld, ev.target.checked, toast)} />
              <span className="kf-item-t"><b>{tt(x.titel)}</b><br /><span className="fns">{tt(x.text)}</span></span>
            </label>);
        })}
      </div>
      {e.abbauBezahlt && (merk !== undefined ? <OhneGrundHinweis sd={sd} merk={merk} /> : <OhneGrundAusKette sd={sd} />)}
      <div className="st-form" style={{ marginTop: 10 }}>
        <label>{tt("AZK-Auszahlung gilt ab")}
          <GeduldigesFeld className="inp" type="date" data-testid="lohn-azk-auszahlung-ab"
            value={e.ab}
            pruefen={(v) => (ISO.test(String(v || "").trim()) ? "" : "Bitte ein Datum eingeben")}
            onCommit={(v) => azkAuszahlungSetzen(sd, setStammdaten, journal, "ab", String(v || "").trim(), toast)} />
        </label>
      </div>
      <div className="hint" style={{ marginTop: 4 }}>{tt("Bewertet wird mit dem Grundlohn des Mitarbeiters (ohne Funktionszusatz, ohne Zuschläge). Die Schalter gelten für Monate, die am oder nach diesem Tag beginnen; frühere Monate rechnen unverändert. Nur für das Baustellen-Personal: Büro-Personal und der Büro-Teil haben keine AZK-Bewertung und kein AZK-Geld. Standard: Abbau bezahlt und Aufbau ausgezahlt ein, „ohne Guthaben“ aus — bezahlt wird nur aus dem bezahlbaren Guthaben.")}</div>
    </div>
  );
}
