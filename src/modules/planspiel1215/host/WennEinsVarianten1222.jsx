// ============================================================
//  PLANSPIEL · WENN-EINS P10 (compte 2, 22.12.2026) — LA CARTE DE DÉCISION (audit §8) : l'événement, jusqu'à quand, ce qui tombe « ohne Eingriff »,
//  puis les variantes : gain possible (jamais compté comme sûr avant les réponses), coût, conditions, ce qu'elles ouvrent ailleurs ; pourquoi une
//  variante manque ; les contraintes que la personne fixe avant de relancer. Calcul : wennEinsVarianten1222.js. Chargé clé plan_konzept AN seulement.
// ============================================================
import { stundenText } from "../../v2/kern/zeit.js";
import { spaetestens } from "./wennEinsVarianten1222.js";

const CSS = `
.we.we .wv{display:grid;gap:.5rem}
.we.we .wv-o{display:grid;gap:.375rem;width:100%;min-width:0;padding:.75rem;border:1px solid var(--linie);border-radius:.875rem;background:var(--flaeche);color:var(--tinte);text-align:left;font-size:.8125rem;line-height:1.4}
.we.we .wv-o:hover{border-color:var(--akzent)}.we.we .wv-o[aria-pressed="true"]{border-color:var(--akzent);background:var(--akzent-weich)}
.we.we .wv-k{display:flex;flex-wrap:wrap;justify-content:space-between;gap:.25rem .75rem}.we.we .wv-k b{font-size:.875rem}.we.we .wv-k i{font-style:normal;color:var(--tx-muted)}
.we.we .wv-k strong{font-size:.9375rem;font-variant-numeric:tabular-nums}.we.we .wv-k [data-gut]{color:var(--st-ok)}
.we.we .wv-z{display:grid;grid-template-columns:6.5rem minmax(0,1fr);gap:.125rem .5rem;margin:0}.we.we .wv-z dt{color:var(--tx-muted)}.we.we .wv-z dd{margin:0;overflow-wrap:anywhere}.we.we .wv-z dd[data-schlecht]{color:var(--st-gefahr)}
.we.we .wv-ref{display:grid;gap:.25rem;padding:.75rem;border:1px solid var(--linie);border-radius:.875rem;background:var(--flaeche-hoch);font-size:.8125rem;line-height:1.4}.we.we .wv-ref b{font-size:.875rem}
.we.we .wv-weg{font-size:.8125rem;line-height:1.4}.we.we .wv-weg summary{display:flex;align-items:center;min-height:2.75rem;cursor:pointer}
`;
const Zeile = ({ was, text, schlecht }) => (text ? <><dt>{was}</dt><dd {...(schlecht ? { "data-schlecht": "" } : {})}>{text}</dd></> : null);
const minus = (t) => t.replace(/\.$/, "");

/** L'incident et la référence, avant toute variante. */
export function Lage({ x, was }) {
  const R = x.referenz, bis = spaetestens(R);
  return <div className="wv-ref" data-wv-ref=""><style>{CSS}</style>
    <b>Ohne Eingriff</b>
    <span>{was}{R.schichten ? `: ${R.schichten} ${R.schichten === 1 ? "Schicht fällt" : "Schichten fallen"} weg, ${stundenText(R.minuten)}` : ": keine Schicht fällt weg."}</span>
    {bis && R.schichten ? <span>{`Die erste betroffene Schicht beginnt ${bis}. Entscheide vorher.`}</span> : null}
    {R.schichten ? <span data-wv-sicher="">Jetzt schon gesichert: 0 Std. Gezählt wird erst, wenn die Zusagen da sind.</span> : null}
  </div>;
}
export function Variante({ o, an, waehlen, kosten = null }) {
  const u = o.u, offen = u.oeffnet.map((y) => `${y.text} (${minus(stundenText(y.minuten))}.)`);
  return <button type="button" className="wv-o" data-wo-option={o.id} aria-pressed={an} onClick={waehlen}>
    <span className="wv-k"><b>{`${o.buchstabe} · ${o.name}`}{o.empfohlen ? <i> · empfohlen</i> : o.abgeraten ? <i> · abgeraten</i> : null}</b>{o.id === "absagen" ? <strong>0 Std. gerettet</strong> : <strong {...(u.gewinn ? { "data-gut": "" } : {})}>{u.gewinn ? `bis zu ${stundenText(u.gewinn)}` : "0 Std."}</strong>}</span>
    <span>{o.satz}</span>
    <dl className="wv-z">
      <Zeile was="Bedingung" text={u.bedingung.join(" · ")} />
      <Zeile was="Fehlt noch" text={u.fehlt.join(", ")} schlecht />
      <Zeile was="Öffnet dort" text={offen.join("; ")} schlecht />
      <Zeile was="Bleibt offen" text={o.id !== "absagen" && u.rest && !offen.length ? stundenText(u.rest) : ""} schlecht />
      <Zeile was="Kosten" text={kosten ? (o.id === "absagen" && !kosten.posten.length ? "" : kosten.satz) : o.id === "absagen" ? "" : "noch nicht gerechnet"} schlecht={!!(kosten && kosten.ueberGrenzeCt)} />
    </dl>
    {o.abgeraten ? <span data-wv-abgeraten="">{o.abgeraten}</span> : null}
  </button>;
}
/** Pourquoi cette recommandation, en une phrase ; ou : aucune solution vérifiée. */
export function Rat({ x, L }) {
  if (x.keine) return <p role="status" data-wv-keine=""><b>Keine geprüfte Lösung.</b>{" Mit diesen Grenzen rettet kein gerechneter Weg eine Stunde. Ändere eine Grenze oder plane die Absage."}</p>;
  const o = L.find((y) => y.empfohlen); if (!o || L.length < 2) return null;
  const n = L.filter((y) => y !== o && y.id !== "absagen"), warum = n.every((y) => o.k.verlust < y.k.verlust) ? "Damit bleiben die wenigsten Stunden ungedeckt." : o.id !== "verstaerkung" && n.some((y) => y.k.fiktiv) && !n.some((y) => !y.k.fiktiv && y.k.verlust === o.k.verlust) ? "Es geht ohne Hilfe von außen." : "Gleich viele Stunden, aber weniger Personen müssen etwas ändern.";
  return <p className="we-grund" data-wv-rat="">{`Empfohlen ist ${o.buchstabe}. ${warum}`}</p>;
}
/** Les contraintes : ce qui est fixé, ce qu'on peut fixer ; chaque clic relance le calcul. */
export function Grenzen({ x, g, setzen, o, name }) {
  const ids = o && o.id === "ersatz" ? [...new Set([...o.r.roh.je.values()].flatMap((y) => y.ersatz))].slice(0, 3) : [];
  return <div className="we-gruppe" role="group" aria-label="Grenzen" data-wv-grenzen=""><p>Grenzen festlegen und neu rechnen:</p>
    <div className="we-reihe">
      <button type="button" className="we-k" aria-pressed={!!g.keinTausch} onClick={() => setzen({ ...g, keinTausch: !g.keinTausch })}>Niemand wechselt die Schicht</button>
      <button type="button" className="we-k" aria-pressed={!!g.keinExtern} onClick={() => setzen({ ...g, keinExtern: !g.keinExtern })}>Niemand von außen</button>
      {g.ohne.map((r) => <button key={r} type="button" className="we-k" aria-pressed="true" data-wv-ohne="" onClick={() => setzen({ ...g, ohne: g.ohne.filter((y) => y !== r) })}>{`Ohne ${name(r)}`}</button>)}
      {ids.map((r) => <button key={r} type="button" className="we-k" aria-pressed="false" data-wv-ohne="" onClick={() => setzen({ ...g, mit: null, ohne: [...g.ohne, r] })}>{`Ohne ${name(r)}`}</button>)}
    </div>
    {x.auch.length ? <><p>Auch frei:</p><div className="we-reihe">{x.auch.map((y) => <button key={y.rid} type="button" className="we-k" aria-pressed={g.mit === y.rid} data-wv-mit="" onClick={() => setzen({ ...g, mit: y.rid })}>{y.name}</button>)}</div></> : null}
    {g.mit ? <button type="button" className="we-leise" onClick={() => setzen({ ...g, mit: null })}>{`${name(g.mit)} nicht mehr festhalten`}</button> : null}</div>;
}
export function WarumNicht({ x }) {
  return x.weg.length ? <details className="wv-weg" data-wv-weg=""><summary>Warum nicht anders?</summary><dl className="wv-z">{x.weg.map((y) => <Zeile key={y.name} was={y.name} text={y.grund} />)}</dl></details> : null;
}
