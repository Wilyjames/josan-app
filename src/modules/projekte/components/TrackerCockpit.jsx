// ============================================================
//  T51 · W2b (12.11.2026) — le Cockpit du Nachtrag-Tracker (SPEC §3.5, §4.4 « Indicateur de tuile »).
//  Totaux du projet (pondérés par les montants, pas une moyenne des %), une tuile par Los, la vue mensuelle.
//  Tout vient de tracker.js (`projektTracker`, ba-14) via trackerDaten.trackerStand ; rien n'est recalculé ici.
//  Monté seulement sous read_from["projekte:nachtrag_tracker"] = "an".
// ============================================================
import { tt } from "../../../i18n.js";
import { euro, clean } from "../../../lib/format.js";
import { losFarbe } from "../trackerEinstellungen.js";
import { pct1, statusKlasse } from "../trackerDaten.js";
import { fixedDe } from "../tracker.js";
import TrackerKurve from "./TrackerKurve.jsx"; import TrackerLoseVergleich from "./TrackerLoseVergleich.jsx";   // F6 (ba-14)
import "./trackerStil.js";   // tracker.css + trackerLoseVergleich.css, posées dans <head> (MAX_ASSETS, train 37)

function Kachel({ label, wert, unter, testid, status }) {
  return (
    <div className="trk-kachel" data-testid={testid}>
      <div className="trk-k-label">{tt(label)}</div>
      <div className="trk-k-wert">{wert}{status ? <> <span className={`trk-st trk-st-${statusKlasse(status)}`}>{tt(status)}</span></> : null}</div>
      {unter ? <div className="trk-k-unter">{unter}</div> : null}
    </div>
  );
}

export default function TrackerCockpit({ projekt = {}, stand, onLos = null, bloecke = [], onErfassen = null }) {
  if (!stand) return <div className="hint" data-testid="tracker-cockpit-leer">{tt("Noch keine Tracker-Daten (kein LV importiert).")}</div>;
  const c = stand.cockpit;
  const ag = clean(projekt.vertrag && projekt.vertrag.auftraggeber) || tt("Auftraggeber");
  const lose = projekt.lose || [];
  return (
    <div data-testid="tracker-cockpit">
      <div className="trk-kacheln">
        <Kachel testid="trk-budget" label="Budget netto gesamt" wert={euro(c.budget)} />
        <Kachel testid="trk-bezahlt" label={ag === "Auftraggeber" ? tt("Bezahlt vom Auftraggeber") : `${tt("Bezahlt von")} ${ag}`} wert={euro(c.bezahltNetto)} unter={`${c.lnBezahlt} ${tt("bezahlte LN")}`} />
        <Kachel testid="trk-rest" label="Rest-Budget" wert={euro(c.restNetto)} unter={`${tt("nach offenen RE")}: ${fixedDe(c.restNachOffenenRE)} €`} />
        <Kachel testid="trk-rest-anteil" label="% Rest-Budget" wert={pct1(c.restAnteil)} status={c.status || "–"} />
        <Kachel testid="trk-re-offen" label="Rechnungen offen" wert={euro(c.reOffenNetto)} unter={`${c.reOffenAnzahl} ${tt("Rechnung(en) gestellt, nicht bezahlt")}`} />
        <Kachel testid="trk-pos-alarm" label="Positionen im Alarm" wert={String(c.posAlarm)} unter={`${tt("in")} ${c.loseMitAlarm} ${tt("Los(en)")} · ${tt("NT-Vorschlag")} ${fixedDe(c.ntVorschlagEur)} €`} />
      </div>
      {c.status && c.status !== "OK" && <div className="fns" role="note" data-testid="trk-gesamt-info">ℹ {tt("Information")}: {tt("Gesamtsumme")} {pct1(c.restAnteil)} {tt("Rest")} · {tt(c.status)} — {tt("keine Glocke, nur zur Information")}</div>}{/* E7 (propriétaire) : l'alarme du total du projet est une information, sans cloche */}
      <div className="trk-kacheln" data-testid="trk-lose">
        {stand.lose.map((t, i) => {
          const l = lose.find((x) => x && x.id === t.losId) || {}; const farbe = losFarbe(l, i);
          return (
            <div key={t.losId} className="trk-kachel trk-kachel-los" style={{ borderLeftColor: farbe }} data-testid={`trk-los-kachel-${l.projektNr || i}`}>
              <div className="trk-k-label">{l.kurz || l.projektNr} · {t.titel}</div>
              <div className="trk-k-wert"><span className={`trk-st trk-st-${t.kpi.posAlarm > 0 ? "alarm" : statusKlasse(t.kachel)}`} data-testid="trk-kachel-text">{tt(t.kachel)}</span></div>
              <div className="trk-balken" role="img" aria-label={`${tt("Rest")} ${pct1(t.kpi.restAnteil)}`}><span style={{ width: `${(t.kpi.balken / 86) * 100}%`, background: farbe }} /></div>
              <div className="trk-k-unter" data-testid="trk-kachel-c8">{t.kpi.text} · {pct1(t.kpi.restAnteil)}</div>
              {onLos && <button type="button" className="btn-ghost sm" style={{ minHeight: 44 }} onClick={() => onLos(t.losId)}>{tt("Los öffnen")}</button>}
            </div>
          );
        })}
      </div>
      <TrackerKurve monate={stand.monate} lose={stand.lose} projektLose={lose} />
      <TrackerLoseVergleich projekt={projekt} stand={stand} bloecke={bloecke} onErfassen={onErfassen} />
    </div>
  );
}
