// ============================================================
//  PLANSPIEL · WIRTSCHAFT P3 (compte 4, 22.12.2026 ; AU-9.3 en euros) — LE TABLEAU sous le bâtiment de l'argent (Geldweg.jsx) : constat, cause
//  et effet prouvé dans trois colonnes séparées, par chantier et motif, avec le nombre de cas. Clé planspiel:wirtschaft_1222 ; n'est monté
//  qu'avec le droit aux montants. Rien n'est écrit.
// ============================================================
import { useState } from "react";
import { euro as euroApp } from "../../../../../lib/format.js";

const CSS = `
.ww{display:grid;gap:.5rem;margin-top:1.25rem;container-type:inline-size}
.ww h3,.ww p{margin:0}.ww h3{font-size:var(--fs-lg)}.ww p{font-size:var(--fs-md);line-height:1.45;color:var(--tx-body,#B9CEDC)}
.ww table{width:100%;border-collapse:collapse;font-size:var(--fs-md);line-height:1.4}
.ww th,.ww td{padding:.625rem .75rem .625rem 0;border-top:1px solid var(--ps-rand,#1D3549);text-align:left;vertical-align:top;font-weight:400;overflow-wrap:anywhere}
.ww thead th{border-top:0;color:var(--tx-body,#B9CEDC)}
.ww b{display:block;font-size:var(--fs-md);font-variant-numeric:tabular-nums}.ww small{display:block;font-size:var(--fs-sm);color:var(--tx-body,#B9CEDC)}
.ww button{justify-self:start;min-height:2.75rem;padding:0 1rem;border:1px solid var(--akzent,#5BC0EB);border-radius:62.5rem;background:transparent;color:inherit;font:inherit;font-size:var(--fs-md);cursor:pointer}
@container (max-width:36rem){.ww table,.ww tbody{display:block}.ww thead{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.ww tr{display:grid;grid-template-columns:7.5rem minmax(0,1fr);gap:.375rem .75rem;padding:.75rem 0;border-top:1px solid var(--ps-rand,#1D3549)}.ww th,.ww td{border:0;padding:0}
.ww tbody th{grid-column:1/-1}.ww td{display:contents}.ww td::before{content:attr(data-wort);color:var(--tx-body,#B9CEDC)}}
`;
const ZEILEN = 8;
const euro = (n) => euroApp(n).replace(/ /g, "\u00a0");   // le nombre et son € ne se séparent pas (390)
const f = (n) => `${n.toLocaleString("de-DE")} ${n === 1 ? "Fall" : "Fälle"}`;
const mitZeichen = (n) => (n > 0 ? `+${euro(n)}` : euro(n));

const Fest = ({ x }) => (!x.faelle ? <><b>Kein Befund</b><small>nur eine Entscheidung</small></> : <><b>{x.betrag == null ? "Betrag unbekannt" : euro(x.betrag)}</b><small>{f(x.faelle)}{x.betrag != null && x.ohne ? `, ${x.ohne} ohne Betrag` : ""}</small></>);
const Grund = ({ x }) => (!x.belegt && !x.vermutet ? <><b>Nicht erfasst</b></> : <><b>{!x.belegt ? "Nicht belegt" : x.vermutet ? "Teilweise belegt" : "Belegt"}</b><small>{[x.belegt && `${f(x.belegt)} mit ${x.belege.toLocaleString("de-DE")} ${x.belege === 1 ? "Beleg" : "Belegen"}`, x.vermutet && `${f(x.vermutet)} nur vermutet`].filter(Boolean).join(", ")}</small></>);
const Wert = ({ w, v }) => (
  <><b>{w.gemessen != null ? `${mitZeichen(w.gemessen)} je Monat` : "Noch nicht nachgewiesen"}</b>
    <small>{[w.faelle ? `${w.mit} von ${f(w.faelle)} gemessen` : "keine Entscheidung", w.geplant != null && `geplant ${euro(w.geplant)} je Monat`, w.abstand != null && `Abstand zum Plan ${mitZeichen(w.abstand)}`].filter(Boolean).join(", ")}</small>
    {v.betrag != null ? <small>{`Ergebnis der Baustelle danach: ${mitZeichen(v.betrag)}, ${f(v.mit)} mit belegter Ursache`}</small> : null}
    {v.ohneBeleg ? <small>{`${f(v.ohneBeleg)} abgeschlossen, aber die Ursache ist nicht belegt: keine Wirkung gerechnet`}</small> : null}</>
);

export function Wirkung({ tabelle: T }) {
  const [alle, setAlle] = useState(false), Z = alle ? T.zeilen : T.zeilen.slice(0, ZEILEN);
  return (
    <div className="ww" data-wirt-wirkung-tabelle="">
      <style>{CSS}</style>
      <h3>Was war geplant, was kam heraus?</h3>
      <p>Ein Befund ist noch keine Ursache. Eine Ursache ist noch keine Wirkung in Euro.</p>
      {Z.length ? <table><thead><tr><th scope="col">Baustelle und Motiv</th><th scope="col">Festgestellt</th><th scope="col">Ursache</th><th scope="col">Nachgewiesene Wirkung</th></tr></thead>
        <tbody>{Z.map((z) => <tr key={`${z.baustelle}§${z.motiv}`}><th scope="row"><b>{z.baustelle}</b>{z.motiv}</th><td data-wort="Festgestellt"><div><Fest x={z.festgestellt} /></div></td><td data-wort="Ursache"><div><Grund x={z.ursache} /></div></td><td data-wort="Wirkung"><div><Wert w={z.wirkung} v={z.veraenderung} /></div></td></tr>)}</tbody></table>
        : <p>{T.nichtGelesen.length ? "Hier ist nichts zu zeigen." : "Noch kein Befund und keine Entscheidung erfasst."}</p>}
      {T.zeilen.length > Z.length ? <button type="button" onClick={() => setAlle(true)}>{`Alle ${T.zeilen.length} zeigen`}</button> : null}
      {T.nichtGelesen.length ? <p>{`Nicht gelesen: ${T.nichtGelesen.join(", ")}.`}</p> : null}
      {T.lohn ? <p>{`${T.lohn} ${T.lohn === 1 ? "Eintrag betrifft" : "Einträge betreffen"} den Lohn und ${T.lohn === 1 ? "steht" : "stehen"} hier nicht.`}</p> : null}
    </div>
  );
}
