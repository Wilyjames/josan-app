// ============================================================
//  PLANSPIEL · WIRTSCHAFT P1 (compte 4, 22.12.2026 ; AU-6.7, AU-8.0) — L'ÉCRAN : la ligne « Mehrkosten » de chaque possibilité et le détail
//  de celle qui est choisie (postes, hypothèses, projet, position LV, budget). Clé planspiel:wirtschaft_1222, chargé par import() clé AN
//  et droit aux montants seulement (WennEinsOptionen1222.jsx). Rien n'est écrit : les hypothèses vivent dans `merk`.
// ============================================================
import { euro } from "../../../../../lib/format.js";
import { funktionText } from "../../../../v2/ansicht/szenarienEcht/modell.js";
import { stundenText } from "../../../../v2/kern/zeit.js";
import { wirtschaftGemerkt } from "../../wirtschaftLesen1222.js";
import { ANNAHMEN, OHNE_ARBEIT, empfehlen, kostenWort, optionKosten } from "./mehrkosten.js";
import { budgetMit, leistungVon } from "./leistung.js";
import { preiseGemerkt } from "./preise.js";

/** Tout ce que l'écran lit, une fois : les prix, puis les cartes de projet (budget). Le budget tombé n'empêche jamais les coûts. */
export async function geldLesen({ heute } = {}, { preise = preiseGemerkt, bild = wirtschaftGemerkt } = {}) {
  const [p, w] = await Promise.all([preise(), Promise.resolve().then(() => bild({ heute })).then((x) => (x && x.bild) || null, () => null)]);
  return { preise: p, karten: w && Array.isArray(w.karten) ? w.karten : null };
}
/** → { optionen (recommandation revue), grund, kosten: Map(id → coûts) } */
export function bewerten(b, optionen, geld, annahme) {
  const kosten = new Map(optionen.map((o) => [o.id, optionKosten(b, o.r, geld.preise, annahme)]));
  return { ...empfehlen(optionen, kosten), kosten };
}

const CSS = `
.we.we .wk-l{margin:0;padding:0;list-style:none;display:grid}
.we.we .wk-l li{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:.125rem .75rem;padding:.5rem 0;border-top:1px solid var(--linie);font-size:.8125rem;line-height:1.4}
.we.we .wk-l li:first-child{border-top:0}.we.we .wk-l span{min-width:0;overflow-wrap:anywhere}
.we.we .wk-l small{grid-column:1/-1;font-size:.75rem;color:var(--tx-muted)}
.we.we .wk-l strong{font-variant-numeric:tabular-nums;text-align:right;white-space:nowrap}
.we.we .wk-l [data-fehlt] strong{color:var(--st-gefahr);font-weight:600}
.we.we .wk-l .wk-s{border-top:.125rem solid var(--tinte);font-weight:700;font-size:.875rem}
.we.we .wk-a{display:grid;gap:.25rem;font-size:.8125rem}
.we.we .wk-a input{min-height:2.75rem;max-width:12rem;padding:.375rem .625rem;border:1px solid var(--linie);border-radius:.625rem;background:var(--flaeche);color:var(--tinte);font-size:1rem}
`;
export const KostenZeile = ({ k }) => { const w = kostenWort(k); return <span className="wo-w" data-wk-kosten={w.stand} {...(w.stand === "voll" ? {} : { "data-schlecht": "" })}><strong>{w.zahl}</strong>{w.text}</span>; };

function Leistung({ x, karte, mehr, allein }) {
  const B = budgetMit(karte, mehr);
  return (
    <ul className="wk-l" data-wk-projekt="">
      <li><span><b>{x.ort}</b></span><span>{x.projekt || ""}</span>{x.grund ? <small>{`${x.grund}.`}</small> : null}</li>
      {x.zeilen.map((z) => (
        <li key={z.code} {...(z.preis == null ? { "data-fehlt": "" } : {})}>
          <span>{`${funktionText(z.code)}: ${stundenText(Math.round(z.stunden * 60))}`}</span><strong>{z.betrag == null ? "Preis fehlt" : euro(z.betrag)}</strong>
          <small>{[z.position ? `LV-Position ${z.position.nr}${z.position.titel ? `, ${z.position.titel}` : ""}: noch ${String(z.position.rest).replace(".", ",")} von ${String(z.position.soll).replace(".", ",")} ${z.position.einheit} frei${z.reicht === false ? ", das reicht nicht" : ""}` : "LV-Position: nicht zugeordnet", z.preis != null ? `${euro(z.preis)} je Stunde` : "", z.verloren && z.betragVerloren != null ? `nicht geleistet: ${euro(z.betragVerloren)}` : ""].filter(Boolean).join(". ")}</small>
        </li>))}
      <li><span>{B.stand ? "Budget" : B.nachher == null ? "Budget frei, ohne diese Mehrkosten" : "Budget frei, mit diesen Mehrkosten"}</span><strong>{B.stand ? "offen" : euro(B.nachher ?? B.frei)}</strong>
        <small>{B.stand ? `${B.stand}.` : `${euro(B.soll)} Budget, ${euro(B.ist)} bisher ausgegeben.${B.nachher == null ? (allein ? " Die Mehrkosten sind nicht vollständig bekannt." : " Die Mehrkosten verteilen sich auf mehrere Projekte.") : ""}`}</small></li>
    </ul>
  );
}

/** Le détail de la possibilité choisie. */
export function KostenBlatt({ b, r, k, geld, annahme, setAnnahme }) {
  const P = geld.preise, w = kostenWort(k), L = leistungVon(b, r, P), felder = Object.keys(ANNAHMEN).filter((x) => k.eingaben.includes(x) || annahme[x]);
  const karteVon = (x) => (geld.karten && x.projektId ? geld.karten.find((c) => c.projektId === x.projektId) || null : null);
  const allein = new Set(L.map((x) => x.projektId || x.ort)).size === 1;   // un seul projet touché : lui seul porte les Mehrkosten
  return (
    <div className="we-gruppe" data-wk-blatt="">
      <style>{CSS}</style>
      <h4>Was es mehr kostet</h4>
      {k.posten.length ? <ul className="wk-l" data-wk-posten="">
        {k.posten.map((p) => <li key={p.id} {...(p.fehlt ? { "data-fehlt": "" } : {})}><span>{p.was}</span><strong>{p.fehlt ? "unbekannt" : euro(p.betrag)}</strong><small>{p.fehlt ? `Es fehlt: ${p.fehlt}.` : [p.formel, p.quelle].filter(Boolean).join(". ")}</small></li>)}
        <li className="wk-s"><span>{k.vollstaendig ? "Zusammen" : "Unvollständig"}</span><strong>{w.zahl}</strong></li>
      </ul> : <p>Keine Fahrt, keine Unterkunft, keine Hilfe von außen.</p>}
      <p className="we-grund">{`${OHNE_ARBEIT} Was durch den Ausfall gespart wird, ist nicht abgezogen.`}</p>
      {felder.map((x) => <label key={x} className="wk-a">{ANNAHMEN[x]}<input inputMode="decimal" data-wk-annahme={x} value={annahme[x] || ""} placeholder="deine Annahme" onChange={(e) => setAnnahme({ ...annahme, [x]: e.target.value })} /></label>)}
      {felder.length ? <p className="we-grund">Deine Annahme gilt nur hier in der Probe. Sie wird nicht gespeichert.</p> : null}
      {P.fehlt.length ? <p className="we-grund">{`Nicht gelesen: ${P.fehlt.join(", ")}.`}</p> : null}
      {L.length ? <><h4>Was die Schichten bringen</h4>{L.map((x) => <Leistung key={x.ort} x={x} karte={karteVon(x)} mehr={allein ? k.summe : null} allein={allein} />)}<p className="we-grund">Abrechnen kann man nur, was geleistet und nachgewiesen ist.</p></> : null}
    </div>
  );
}
