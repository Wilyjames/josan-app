// ============================================================
//  Z1 · Q2 ligne 80 (13.12.2026, clé zwilling:q2_konzept_1213) — « Frühere Woche / Spätere Woche » sous le curseur du
//  Leitstand (trois rendus : classique, D1 premium, Leitstand premium), et, pour une semaine rejouée, « damals gesichert /
//  heute nachgespielt » maillon par maillon. Calcul : wocheNachspielen.js. AUS : rien.
// ============================================================
import { tt } from "../../../i18n.js"; import { oderLuecke, QUELLE } from "../../../lib/planUngelesen.js";
import { dayDate, isoDay } from "../../../lib/dates.js";
import { GLIEDER } from "../stundenKette.js";
import { q2An } from "./schalter.js";
import { verfuegbareWochen, wocheSchritte, freieWoche, damalsUndHeute, werUndWannText } from "./wocheNachspielen.js";
import { DROLE_LABEL } from "../../../lib/roles.js";

const nf = (x) => new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 }).format(x);
const h = (x) => (x === undefined ? "—" : x == null ? tt("nicht gemessen") : `${nf(x)} Std.`);
const isoVonWoche = (w) => { try { const m = w && w.monday ? dayDate(w.monday, 0) : null; return m ? isoDay(m) : ""; } catch { return ""; } };

const CSS = `
.zwn{display:flex;flex-direction:column;gap:10px;margin:8px 0 0;min-width:0}
.zwn-zeile{display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px;min-width:0}
.zwn-zeile button{display:inline-flex;align-items:center;gap:6px;min-height:34px;padding:0 12px;border:1px solid var(--linie);border-radius:999px;background:var(--flaeche);color:var(--tinte);font:inherit;font-size:var(--fs-sm);font-weight:600;cursor:pointer}
.zwn-zeile button:hover:not(:disabled){border-color:var(--akzent);background:var(--akzent-weich)}
.zwn-zeile button:disabled{opacity:.45;cursor:default}
.zwn-zeile button:focus-visible{outline:2px solid var(--akzent);outline-offset:2px}
.zwn-zeile b{font-size:var(--fs-sm);font-weight:700;color:var(--akzent-tx);background:var(--akzent-weich);border-radius:999px;padding:4px 10px}
.zwn-vergleich{margin:0;padding:12px 14px;border:1px solid var(--linie-weich);border-radius:12px;background:var(--grund);min-width:0}
.zwn-vergleich h4{margin:0 0 4px;font-size:var(--fs-md);font-weight:650;color:var(--tinte)}
.zwn-vergleich p{margin:0 0 8px;font-size:var(--fs-sm);line-height:1.45;color:var(--tx-muted)}
.zwn-tab{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr) minmax(0,1fr);gap:4px 12px;margin:0;font-size:var(--fs-sm);font-variant-numeric:tabular-nums}
.zwn-tab dt,.zwn-tab dd{margin:0;padding:4px 0;border-top:1px solid var(--linie-weich);min-width:0;overflow-wrap:anywhere}
.zwn-tab .zwn-k{border-top:0;font-size:var(--fs-xs);font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--tx-muted)}
.zwn-tab dd[data-anders]{color:var(--st-warn);font-weight:700}
@media(pointer:coarse){.zwn-zeile button{min-height:42px}}
`;

/** @param {{ zeitraum: string, waehlen: (k: string) => void, heute: string, daten: object, kette?: object }} p */
export default function WocheNachspielen({ zeitraum, waehlen, heute, daten, kette = null, zu = false }) { /* zu : HF-TEXTE 14.12 (hotfix:anzeige_1214) — le lundi, la semaine close est montrée : « Spätere Woche » mène à la semaine en cours */
  if (!q2An() || !daten || !Array.isArray(daten.weeks)) return null;
  const verfuegbar = verfuegbareWochen(daten.weeks.map(isoVonWoche), heute);
  const { frueher, spaeter } = wocheSchritte(zeitraum, heute, verfuegbar);
  const frei = freieWoche(zeitraum, heute);
  const vgl = frei ? damalsUndHeute(daten.historie, frei, kette) : null;
  return (
    <div className="zwn" data-anker="zwilling.leitstand.woche-nachspielen">
      <style>{CSS}</style>
      <div className="zwn-zeile" role="group" aria-label={tt("Eine vergangene Woche nachspielen")}>
        <button type="button" data-geste="frueher" disabled={!frueher} title={!frueher ? tt(oderLuecke("Im geladenen Wochenplan liegt keine frühere Woche.", QUELLE.plan)) : undefined} onClick={() => frueher && waehlen(frueher)}>‹ {tt("Frühere Woche")}</button>
        {frei ? <b data-woche={frei}>{tt("nachgespielt")}</b> : null}
        <button type="button" data-geste="spaeter" disabled={!spaeter || (!frei && !zu)} title={!frei && !zu ? tt("Erst eine frühere Woche nachspielen.") : !spaeter ? tt("Im geladenen Wochenplan liegt keine spätere Woche.") : undefined} onClick={() => spaeter && waehlen(spaeter)}>{tt("Spätere Woche")} ›</button>
      </div>
      {!frueher && !frei ? <p className="zwn-zeile" style={{ margin: 0, fontSize: "var(--fs-sm)", color: "var(--tx-muted)" }}>{tt(oderLuecke("Im geladenen Wochenplan liegt keine frühere Woche.", QUELLE.plan))}</p> : null}
      {vgl ? (
        <section className="zwn-vergleich" data-anker="zwilling.leitstand.damals-heute" aria-label={tt("Damals gesichert, heute nachgespielt")}>
          <h4>{tt("Damals gesichert, heute nachgespielt")}</h4>
          <p>{vgl.gesichert ? tt("Beim Wochenabschluss wurde die Kette einmal gesichert und nie überschrieben. Daneben: dieselbe Woche mit dem heutigen Stand.")
            : tt("Für diese Woche wurde beim Abschluss nichts gesichert — nur der heutige Stand ist sichtbar.")}</p>
          {vgl.gesichert ? <p data-anker="zwilling.leitstand.wer-wann">{vgl.wer ? werUndWannText(vgl.wer, (p) => tt(DROLE_LABEL[p] || p)) : tt("Wer und wann gesichert hat: vom Server nicht geliefert.")}</p> : null}
          <dl className="zwn-tab">
            <dt className="zwn-k">{tt("Glied")}</dt><dd className="zwn-k">{tt("Damals")}</dd><dd className="zwn-k">{tt("Heute")}</dd>
            {vgl.zeilen.map((z) => {
              const anders = z.damals != null && z.heute != null && Math.abs(z.damals - z.heute) >= 0.05;
              return [
                <dt key={`t${z.nr}`}>{z.nr} · {tt(GLIEDER[z.nr - 1].label)}</dt>,
                <dd key={`d${z.nr}`}>{h(vgl.gesichert ? z.damals : undefined)}</dd>,
                <dd key={`h${z.nr}`} {...(anders ? { "data-anders": "" } : {})}>{h(z.heute)}</dd>,
              ];
            })}
          </dl>
        </section>
      ) : null}
    </div>
  );
}
