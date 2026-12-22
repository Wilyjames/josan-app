// ============================================================
//  PLANSPIEL · WENN-EINS P11 (compte 2, 22.12.2026) — LES PRIX, DITS PAR LA PERSONNE : champs vides au départ, marqués « deine Annahme », rien n'est
//  enregistré ni envoyé. Calcul : wennEinsKosten1222.js. Chargé clé planspiel:plan_konzept_1222 AN seulement (Sitzung.Varianten).
// ============================================================
import { mengenVon, postenText, unlesbar } from "./wennEinsKosten1222.js";

const CSS = `
.we.we .wp{font-size:.8125rem;line-height:1.4}.we.we .wp>summary{display:flex;align-items:center;min-height:2.75rem;cursor:pointer;font-weight:700}
.we.we .wp-f{display:grid;grid-template-columns:repeat(auto-fit,minmax(8.5rem,1fr));gap:.5rem;margin-bottom:.5rem}.we.we .wp-f label{display:grid;gap:.25rem;align-content:start;color:var(--tx-muted)}
.we.we .wp-f em{font-style:normal;color:var(--st-gefahr)}.we.we .wp ul{display:grid;gap:.25rem;margin:0 0 .5rem;padding-left:1.125rem}
.we.we .wp-z{display:grid;gap:.375rem;padding:.625rem;margin-bottom:.5rem;border:1px solid var(--linie);border-radius:.75rem}
`;
const Feld = ({ was, wert, setzen, zahl = true, ...rest }) => <label>{was}<input className="we-suche" type="text" inputMode={zahl ? "decimal" : "text"} autoComplete="off" value={wert} onChange={(e) => setzen(e.target.value)} {...rest} />{zahl && unlesbar(wert) ? <em>Kein Betrag. Beispiel: 55,50</em> : null}</label>;

export function Kosten({ b, L, preise: P, setzen, x, wahl }) {
  const M = L.map((o) => mengenVon(b, o.r)), betten = M.some((m) => m.naechte), aussen = M.some((m) => m.stunden), o = L.find((y) => y.id === wahl) || L[0], K = o && x.K.get(o.id);
  const f = (k) => (v) => setzen({ ...P, [k]: v }), zeile = (id, y) => setzen({ ...P, weitere: P.weitere.map((w) => (w.id === id ? { ...w, ...y } : w)) });
  if (!o) return null;
  return <details className="wp" data-wp="" open={!!(P.bett || P.std || P.grenze || P.weitere.length)}><style>{CSS}</style><summary>Was kostet es?</summary>
    <p className="we-grund">Preise sind deine Annahme. Sie bleiben nur in dieser Simulation. Lohn wird hier nicht gerechnet.</p>
    <div className="wp-f">
      {betten ? <Feld was="Bett je Nacht, in €" wert={P.bett} setzen={f("bett")} data-wp-feld="bett" /> : null}
      {aussen ? <Feld was="Hilfe von außen je Std., in €" wert={P.std} setzen={f("std")} data-wp-feld="std" /> : null}
      <Feld was="Meine Grenze, in €" wert={P.grenze} setzen={f("grenze")} data-wp-feld="grenze" />
    </div>
    {P.weitere.map((w) => <div key={w.id} className="wp-z" data-wp-zeile="">
      <div className="wp-f"><Feld zahl={false} was="Wofür?" wert={w.text} setzen={(v) => zeile(w.id, { text: v })} /><Feld was="Anzahl" wert={w.anzahl} setzen={(v) => zeile(w.id, { anzahl: v })} placeholder="1" /><Feld was="Betrag, in €" wert={w.betrag} setzen={(v) => zeile(w.id, { betrag: v })} /></div>
      <div className="we-reihe" role="group" aria-label="Gilt für"><button type="button" className="we-k" aria-pressed={!w.fuer} onClick={() => zeile(w.id, { fuer: null })}>Für alle</button>{L.map((y) => <button key={y.id} type="button" className="we-k" aria-pressed={w.fuer === y.id} onClick={() => zeile(w.id, { fuer: y.id })}>{`Nur ${y.buchstabe}`}</button>)}<button type="button" className="we-leise" onClick={() => setzen({ ...P, weitere: P.weitere.filter((y) => y !== w) })}>Entfernen</button></div></div>)}
    <button type="button" className="we-k" data-wp-dazu="" onClick={() => setzen({ ...P, weitere: [...P.weitere, { id: P.weitere.reduce((n, w) => Math.max(n, w.id), 0) + 1, text: "", anzahl: "", betrag: "", fuer: o.id }] })}>Weitere Kosten dazu</button>
    <div role="status" data-wp-satz=""><p><b>{`${o.buchstabe} · ${o.name}: `}</b>{K.satz}</p>
      {K.posten.length ? <ul>{K.posten.map((p, i) => <li key={i}>{postenText(p)}</li>)}</ul> : null}
      {x.gegen.length ? <p>{x.gegen.map((g) => g.text).join(" ")}</p> : null}</div>
    {K.posten.length && !x.neu ? <button type="button" className="we-k" data-wp-plan="" onClick={() => setzen({ ...P, plan: { id: o.id, K } })}>Ein Preis hat sich geändert</button> : null}
    {x.neu ? <div className="wp-z" data-wp-neu=""><b>{`${x.neu.name}: Preis geändert`}</b><p className="we-grund">Trage oben den neuen Preis ein. Verglichen wird mit dem Preis von vorhin.</p>
      {x.neu.saetze.map((t) => <p key={t}>{t}</p>)}
      <div className="we-reihe" role="group" aria-label="Zurück zu">{L.filter((y) => y.id !== P.plan.id).map((y) => <button key={y.id} type="button" className="we-k" aria-pressed={P.zurueck === y.id} onClick={() => setzen({ ...P, zurueck: P.zurueck === y.id ? null : y.id })}>{`Zurück zu ${y.buchstabe}`}</button>)}</div>
      {P.zurueck ? <div className="wp-f"><Feld was="Ausstieg kostet, in €" wert={P.ausstieg} setzen={f("ausstieg")} data-wp-feld="ausstieg" /></div> : null}
      <button type="button" className="we-leise" onClick={() => setzen({ ...P, plan: null, zurueck: null, ausstieg: "" })}>Vergleich beenden</button></div> : null}
  </details>;
}
