// ============================================================
//  Z1 · N3 « reste Q2 », point 4 (13.12.2026) — LA CARTE « PROGNOSE GEGEN IST » (clé n3:q2_reste_1213 ; la clé se lit chez
//  l'appelant — Vorausblick.jsx ; AUS : la carte n'est jamais montée).
//  Les 6 dernières semaines closes, deux genres : la Deckung (Lücke vorhergesagt / eingetreten) et les Abwesenheiten
//  (sicher abwesend vorhergesagt / tatsächlich). Sans graphique : un tableau aux chiffres tabulaires, le statut par FORME et
//  couleur (ZpStatus), une phrase allemande par semaine. Jetons de la maison (clair et sombre), de 390 à 2560 px.
//  « keine Prognose gespeichert » / « Ist nicht gemessen » : dits tels quels, jamais un 0.
// ============================================================
import { tt } from "../../../i18n.js"; import { bedarfFuss } from "../../../lib/hotfixChiffresZwilling1215.js";   // REPRISE 15.12 hotfix:chiffres_zwilling_1215 (Z-12 ; AUS : « Bedarf N »)
import { Zp, ZpKarte, ZpKopf, ZpAbschnitt, ZpStatus, ZpLeer, ZpFehler, ZpFuss } from "../premium/Teile.jsx";
import { KEINE_PROGNOSE, IST_UNGEMESSEN, VERGLICHEN, summeSatz, PI_ARTEN } from "./prognoseIst.js";

const CSS = `
.n3pi-tab{display:flex;flex-direction:column;margin:0;padding:0;list-style:none;min-width:0;border:1px solid var(--linie-weich);border-radius:14px;overflow:hidden}
.n3pi-z{display:grid;grid-template-columns:minmax(4.5rem,.8fr) minmax(0,1.2fr) minmax(0,1.2fr) minmax(0,.9fr) minmax(0,1.1fr);align-items:center;gap:4px 14px;padding:12px 16px;border-top:1px solid var(--linie-weich);min-width:0;background:var(--flaeche)}
.n3pi-z:first-child{border-top:0}
.n3pi-z[data-kopf]{padding-block:9px;background:var(--grund);font-size:var(--fs-xs);font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--tx-muted)}
.n3pi-kw{display:flex;flex-direction:column;gap:1px;min-width:0}
.n3pi-kw b{font-size:var(--fs-md);font-weight:750;color:var(--tinte)}
.n3pi-kw small{font-size:var(--fs-xs);color:var(--tx-muted)}
.n3pi-w{display:flex;flex-direction:column;gap:1px;min-width:0}
.n3pi-w b{font-size:var(--fs-lg);font-weight:750;font-variant-numeric:tabular-nums;color:var(--tinte);overflow-wrap:anywhere}
.n3pi-w b[data-ton=gefahr]{color:var(--st-gefahr)}
.n3pi-w b[data-ton=ok]{color:var(--st-ok)}
.n3pi-w b[data-ton=ungemessen]{font-size:var(--fs-sm);font-weight:650;color:var(--tx-muted)}
.n3pi-w small{font-size:var(--fs-xs);color:var(--tx-muted);overflow-wrap:anywhere}
.n3pi-d{font-size:var(--fs-md);font-weight:700;font-variant-numeric:tabular-nums;color:var(--tx-body)}
.n3pi-d[data-ton=gefahr]{color:var(--st-gefahr)}
.n3pi-t{display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;min-width:0;font-size:var(--fs-sm)}
.n3pi-t small{color:var(--tx-muted);font-variant-numeric:tabular-nums}
.n3pi-satz{grid-column:1/-1;margin:2px 0 0;font-size:var(--fs-sm);line-height:1.45;color:var(--tx-body);overflow-wrap:anywhere}
.n3pi-z[data-stand=keine_prognose]{background:transparent}
.n3pi-z[data-stand=keine_prognose] .n3pi-leer{grid-column:2/-1;display:flex;align-items:center;gap:8px;font-size:var(--fs-sm);color:var(--tx-muted)}
.n3pi-raster{display:grid;grid-template-columns:minmax(0,1fr);gap:16px;min-width:0}
@container zp (min-width:1180px){.n3pi-raster{grid-template-columns:repeat(2,minmax(0,1fr))}}
@container zp (max-width:640px){
  .n3pi-z{grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:start;padding:12px}
  .n3pi-z[data-kopf]{display:none}
  .n3pi-kw{grid-column:1/-1;flex-direction:row;align-items:baseline;gap:8px}
  .n3pi-w::before,.n3pi-d::before{content:attr(data-label);display:block;font-size:var(--fs-xs);font-weight:650;color:var(--tx-muted)}
  .n3pi-z[data-stand=keine_prognose] .n3pi-leer{grid-column:1/-1}
}
`;

const kurz = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || "")); return m ? `${m[3]}.${m[2]}.` : ""; };
const vz = (n) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : "±0");

function wertAbdeckung(w) {
  return w.defizit > 0 ? { wert: `−${w.defizit}`, ton: "gefahr", fuss: bedarfFuss(`${tt("Lücke")} · ${tt("Bedarf")} ${w.bedarf}`, w.bedarf) }
    : { wert: tt("gedeckt"), ton: "ok", fuss: bedarfFuss(`${tt("Bedarf")} ${w.bedarf}`, w.bedarf) };
}
function wertAbwesenheit(w) {
  const s = (w && w.sicher) || { personen: 0, tage: 0 };
  const offen = w && w.moeglich && w.moeglich.personen ? ` · +${w.moeglich.personen} ${tt("beantragt")}` : "";
  return { wert: `${s.personen} ${tt(s.personen === 1 ? "Person" : "Personen")}`, fuss: `${s.tage} ${tt(s.tage === 1 ? "Tag" : "Tage")}${offen}` };
}

function Zeile({ woche, art }) {
  const e = woche.arten[art];
  const wert = art === "abdeckung" ? wertAbdeckung : wertAbwesenheit;
  const kw = <div className="n3pi-kw"><b>{tt("KW")} {woche.kw}</b><small>{tt("ab")} {kurz(woche.montag)}</small></div>;
  if (e.stand === KEINE_PROGNOSE) {
    return (
      <li className="n3pi-z" data-stand={e.stand} data-kw={woche.kw}>
        {kw}<span className="n3pi-leer"><ZpStatus stand="ungemessen">{tt("keine Prognose gespeichert")}</ZpStatus></span>
      </li>
    );
  }
  const p = wert(e.prognose);
  const i = e.stand === VERGLICHEN ? wert(e.ist) : null;
  const delta = e.stand === VERGLICHEN ? (art === "abdeckung" ? e.abweichung.defizit : e.abweichung.personen) : null;
  return (
    <li className="n3pi-z" data-stand={e.stand} data-kw={woche.kw}>
      {kw}
      <div className="n3pi-w" data-label={tt("Prognose")}><b data-ton={p.ton}>{p.wert}</b><small>{p.fuss} · {tt("vom")} {kurz(e.genommenAm)}</small></div>
      <div className="n3pi-w" data-label={tt("Ist")}>{i ? <><b data-ton={i.ton}>{i.wert}</b><small>{i.fuss}</small></> : <b data-ton="ungemessen">{tt("nicht gemessen")}</b>}</div>
      <div className="n3pi-d" data-label={tt("Abweichung")} {...(delta ? { "data-ton": "gefahr" } : {})}>{delta == null ? "—" : `${vz(delta)} ${tt(art === "abdeckung" ? (Math.abs(delta) === 1 ? "Schicht" : "Schichten") : (Math.abs(delta) === 1 ? "Person" : "Personen"))}`}</div>
      <div className="n3pi-t">
        {e.stand === IST_UNGEMESSEN ? <ZpStatus stand="ungemessen">{tt("offen")}</ZpStatus>
          : <><ZpStatus stand={e.treffer ? "ok" : "gefahr"}>{tt(e.treffer ? "Treffer" : "daneben")}</ZpStatus><small title={tt("Genauigkeit der vorhergesagten Lücke")}>{tt("Genauigkeit")} {e.quote} %</small></>}
      </div>
      <p className="n3pi-satz">{tt(e.satz)}</p>
    </li>
  );
}

const TITEL = { abdeckung: "Deckung je KW", abwesenheit: "Abwesenheiten je KW" };

/** @param {{ v: null|undefined|object }} props — undefined : wird berechnet ; { fehler } ; sinon prognoseGegenIst(+gespeichert). */
export default function PrognoseIstKarte({ v }) {
  const s = v && !v.fehler && v.summe ? v.summe : null;
  const irgendeine = !!(v && !v.fehler && Array.isArray(v.wochen) && v.wochen.some((w) => PI_ARTEN.some((a) => w.arten[a].stand !== KEINE_PROGNOSE)));
  const a = s && s.abdeckung;
  const held = a && a.verglichen ? { wert: `${a.quote} %`, label: `${tt("Treffer-Quote Deckung")} · ${a.treffer}/${a.verglichen} ${tt(a.verglichen === 1 ? "Woche" : "Wochen")}`, ton: a.quote >= 75 ? "ok" : a.quote >= 50 ? "warn" : "gefahr" } : null;
  return (
    <Zp anker="zwilling.prognose_ist">
      <style>{CSS}</style>
      <ZpKarte labelledby="n3pi-t">
        <ZpKopf marke={tt("Zwilling · Diagnose")} titel={tt("Prognose gegen Ist")} id="n3pi-t" zahl={held}
          satz={tt("Was der Zwilling 1 bis 4 Wochen vorher vorhergesagt hat — und was in der Woche tatsächlich geplant und abwesend war.")} />
        {v === undefined ? <ZpLeer neutral titel={tt("Wird berechnet …")} /> : null}
        {v && v.fehler ? <ZpFehler titel="Prognose gegen Ist konnte nicht gelesen werden." text={tt("Der Vorausblick oben bleibt davon unberührt.")} /> : null}
        {v && !v.fehler && !irgendeine ? (
          <ZpLeer neutral titel={tt("Noch keine gespeicherte Prognose für eine abgeschlossene Woche.")}
            text={tt("Der Zwilling merkt sich ab jetzt jeden Tag seine Prognose. Der erste Vergleich erscheint, sobald eine vorhergesagte Woche vorbei ist.")} />
        ) : null}
        {irgendeine ? (
          <div className="n3pi-raster">
            {PI_ARTEN.map((art) => (
              <ZpAbschnitt key={art} titel={tt(TITEL[art])} anker={`zwilling.prognose_ist.${art}`}>
                <p className="zp-satz">{tt(summeSatz(s[art], art))}</p>
                <ul className="n3pi-tab" aria-label={tt(TITEL[art])}>
                  <li className="n3pi-z" data-kopf="" aria-hidden="true"><span>{tt("Woche")}</span><span>{tt("Prognose")}</span><span>{tt("Ist")}</span><span>{tt("Abweichung")}</span><span>{tt("Treffer")}</span></li>
                  {v.wochen.map((w) => <Zeile key={`${art}-${w.montag}`} woche={w} art={art} />)}
                </ul>
              </ZpAbschnitt>
            ))}
          </div>
        ) : null}
        {v && !v.fehler ? <ZpFuss>{tt("Prognose = die zuletzt gespeicherte Vorhersage, 1 bis 4 Wochen vor dem Montag. Ist = derselbe Rechenweg auf dem heutigen Plan. Krankheit wird nicht vorhergesagt.")}</ZpFuss> : null}
      </ZpKarte>
    </Zp>
  );
}
