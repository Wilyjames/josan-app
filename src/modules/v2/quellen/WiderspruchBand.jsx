// ============================================================
//  QUELLEN · 19.12.2026 — A42 : le bandeau « Widerspruch · … · Abgleich nötig » de la Lage (clé fix:quellen_widerspruch_1219).
//  Reçoit la sortie de quellen/widerspruchLage.js ; null ou aucun constat → rien (AUS = octet). Chaque ligne nomme les DEUX
//  sources avec leur heure de lecture, puis la conclusion « ausgesetzt ». Jetons et unités de la V2 (rem, 1px), aucun menu déroulant.
// ============================================================
const CSS = `.v2e .v2w{display:flex;flex-direction:column;gap:.375rem;margin:.5rem 0 0;padding:.5rem .75rem;border:1px solid var(--st-warn,#B7791F);border-left-width:.25rem;border-radius:.5rem;background:var(--fl-warn,transparent)}
.v2e .v2w p{margin:0;overflow-wrap:anywhere;font-size:var(--fs-md);line-height:1.4}
.v2e .v2w [data-v2w-schluss]{color:var(--tx-muted,inherit)}`;

/** @param befunde { befunde: [{ text, schluss: { text } }], weitere } | null */
export function WiderspruchBand({ widerspruch = null }) {
  const b = widerspruch && Array.isArray(widerspruch.befunde) ? widerspruch.befunde : [];
  if (!b.length) return null;
  return (
    <div className="v2w" role="status" data-v2-widerspruch="" aria-label="Widersprüchliche Quellen">
      <style>{CSS}</style>
      {b.map((x, i) => (
        <div key={i} data-v2w-zeile="">
          <p data-v2w-text="">{x.text}</p>
          {x.schluss && x.schluss.text ? <p data-v2w-schluss="" data-folge={x.schluss.folge}>{x.schluss.text}</p> : null}
        </div>
      ))}
      {widerspruch.weitere > 0 ? <p data-v2w-weitere="">+ {widerspruch.weitere} weitere Widersprüche</p> : null}
    </div>
  );
}

/** Le bandeau ou rien (à placer en ligne complétée dans l'hôte). */
export const widerspruchBandDazu = (w) => (w && Array.isArray(w.befunde) && w.befunde.length ? <WiderspruchBand widerspruch={w} /> : null);
