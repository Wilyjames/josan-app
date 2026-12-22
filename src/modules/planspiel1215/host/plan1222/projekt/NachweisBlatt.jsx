// ============================================================
//  PLANSPIEL · NachweisBlatt.jsx (C2-KONZEPT-RECHTE, AU-6.22, 22.12.2026) — le justificatif, affiché de la même façon sous « Wenn? » et chez
//  l'Einsatzleitung. Tout vient de blattText(b, enregistrement) ; aucun geste ici.
// ============================================================
import { blattText } from "./nachweisBlatt1222.js";
import { zustandText } from "../../wennEinsModell1222.js";

export const BLATT_CSS = `
.nw-blatt{display:grid;gap:.5rem;min-width:0;font-size:var(--fs-md,.8125rem);line-height:1.45;overflow-wrap:anywhere}
.nw-blatt dl{display:grid;gap:.5rem;margin:0}.nw-blatt dl>div{display:grid;gap:.125rem}
.nw-blatt dt{font-weight:700;color:var(--tinte)}.nw-blatt dd{margin:0}
.nw-blatt ul{display:grid;gap:.25rem;margin:0;padding:0 0 0 1rem;list-style:disc}
.nw-blatt ol{display:grid;gap:.5rem;margin:0;padding:0;list-style:none}
.nw-blatt ol>li{display:grid;gap:.125rem;padding:.5rem 0 0;border-top:1px solid var(--linie,currentColor)}
.nw-blatt ol b{color:var(--tinte)}
`;

export default function NachweisBlatt({ b, n }) {
  const t = blattText(b, n);
  return (
    <div className="nw-blatt" data-nachweis-blatt={n.kennung}>
      <style>{BLATT_CSS}</style>
      <dl>{t.teile.map(([k, l]) => <div key={k}><dt>{k}</dt><dd>{l.length === 1 ? l[0] : <ul>{l.map((x, i) => <li key={i}>{x}</li>)}</ul>}</dd></div>)}</dl>
      <ol aria-label="Zeilen des Nachweises">{t.zeilen.map((z, i) => (
        <li key={i} data-nachweis-zeile="">
          <b>{`${z.wo} · ${z.wann}`}</b>
          <span>{`${z.stunden} · ${zustandText(z.vorher)} → ${zustandText(z.nachher)}`}</span>
          {z.weg.length ? <span>{`Fällt aus: ${z.weg.join(", ")}`}</span> : null}
          {z.team.length ? <span>{`Vorgesehen: ${z.team.join(", ")}`}</span> : null}
          {z.fehlt.length ? <span>{`Es fehlt: ${z.fehlt.join(", ")}`}</span> : null}
        </li>))}</ol>
    </div>
  );
}
