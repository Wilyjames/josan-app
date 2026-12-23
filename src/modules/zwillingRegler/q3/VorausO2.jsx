// ============================================================
//  Z1 · Q3 (13.12.2026) — O2 : la carte « Vorausblick · Machbarkeit und Kraftstoff » sous le Vorausblick de la Lage
//  (clé zwilling:q3_konzept_1213 ; AUS ou rien calculé : aucun nœud). Deux rangées de tuiles par KW à venir :
//  la Machbarkeit (wochePruefen) et la Wochenprognose Kraftstoff (wochenPrognose). Lecture seule.
// ============================================================
import { tt } from "../../../i18n.js"; import { nichtLesbar, gross } from "../../../lib/nichtLesbar1223.js";
import { NICHT_GEMESSEN, machbarkeitKachel, kraftstoffKachel } from "./vorausO2.js"; import { nennerAn, nennerHinweis } from "../../../lib/hotfixAbdeckungNenner1215.js";

export const Q3O_CSS = `
.q3o{display:flex;flex-direction:column;margin-top:12px;border:1px solid var(--linie-weich);border-radius:16px;background:var(--flaeche);overflow:hidden;min-width:0}
.q3o-kopf{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 12px;padding:14px 20px;border-bottom:1px solid var(--linie-weich)}
.q3o-kopf h3{margin:0;font-size:var(--fs-lg);font-weight:650;color:var(--tinte)}
.q3o-meta{font-size:var(--fs-sm);color:var(--tx-muted)}
.q3o-teil{display:flex;flex-direction:column;gap:10px;padding:14px 20px;border-top:1px solid var(--linie-weich);min-width:0}
.q3o-teil:first-of-type{border-top:0}
.q3o-teil>h4{margin:0;font-size:var(--fs-md);font-weight:650;color:var(--tx-body)}
.q3o-kw{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:0;padding:0;list-style:none}
@media(min-width:720px){.q3o-kw{grid-template-columns:repeat(4,minmax(0,1fr))}}
.q3o-kachel{display:flex;flex-direction:column;gap:2px;min-width:0;padding:10px 12px;border:1px solid var(--linie-weich);border-radius:12px;background:var(--flaeche)}
.q3o-kachel b{font-size:var(--fs-sm);font-weight:650;color:var(--tx-muted)}
.q3o-kachel strong{font-size:var(--fs-2xl);font-weight:700;line-height:1.15;font-variant-numeric:tabular-nums;color:var(--tinte);overflow-wrap:anywhere}
.q3o-kachel span{font-size:var(--fs-sm);line-height:1.35;color:var(--tx-muted);overflow-wrap:anywhere}
.q3o-kachel[data-ton=gefahr]{border-color:color-mix(in oklab,var(--st-gefahr) 35%,var(--linie-weich));background:var(--st-gefahr-fl)}
.q3o-kachel[data-ton=gefahr] strong,.q3o-kachel[data-ton=gefahr] b{color:var(--st-gefahr)}
.q3o-kachel[data-ton=warn]{border-color:color-mix(in oklab,var(--st-warn) 35%,var(--linie-weich));background:var(--st-warn-fl)}
.q3o-kachel[data-ton=warn] strong,.q3o-kachel[data-ton=warn] b{color:var(--st-warn)}
.q3o-hinweis{margin:0;font-size:var(--fs-sm);line-height:1.45;color:var(--tx-muted)}
@media(max-width:640px){.q3o-kopf,.q3o-teil{padding-inline:16px}}
`;

function Reihe({ wochen, kachel, anker }) {
  return (
    <ul className="q3o-kw">
      {wochen.map((w) => { const k = kachel(w); return (
        <li key={w.weekTag} className="q3o-kachel" data-ton={k.ton} data-anker={anker} data-woche={w.weekTag}>
          <b>{tt("KW")} {w.kw ?? "?"}</b><strong>{k.wert}</strong><span>{tt(k.fuss)}</span>
        </li>
      ); })}
    </ul>
  );
}

/** `o2` : { machbarkeit, kraftstoff } (vorausO2.js). */
export default function VorausO2({ o2 }) {
  if (!o2 || !o2.machbarkeit || !o2.kraftstoff) return null;
  const m = o2.machbarkeit, k = o2.kraftstoff;
  return (
    <section className="q3o" data-anker="zwilling.q3.voraus-o2" aria-labelledby="q3o-t">
      <style>{Q3O_CSS}</style>
      <div className="q3o-kopf"><h3 id="q3o-t">{tt("Machbarkeit und Kraftstoff")}</h3><span className="q3o-meta">{tt("Die kommenden Wochen im Plan")}</span></div>
      <div className="q3o-teil" data-teil="machbarkeit">
        <h4>{tt("Machbarkeit je KW")}</h4>
        {m.stand === NICHT_GEMESSEN || !m.wochen.length ? <p className="q3o-hinweis">{nichtLesbar(m) ? `${tt(gross(nichtLesbar(m).kurz))} — ${tt(nichtLesbar(m).satz)}` : tt("Nicht gemessen — Wochenplan oder Stammdaten nicht geladen.")}</p> : <Reihe wochen={m.wochen} kachel={machbarkeitKachel} anker="zwilling.q3.machbarkeit" />}
        <p className="q3o-hinweis">{nennerAn() ? tt(nennerHinweis()) : tt("Derselbe Zwilling wie „Diese Woche prüfen“: offene Posten und Lücken, ohne etwas zu schreiben.")}</p>
      </div>
      <div className="q3o-teil" data-teil="kraftstoff">
        <h4>{tt("Kraftstoff-Prognose je KW")}</h4>
        {k.stand === NICHT_GEMESSEN || !k.wochen.length ? <p className="q3o-hinweis">{tt("Nicht gemessen — Entfernungen, Fahrzeuge oder Regeln nicht geladen.")}</p> : <Reihe wochen={k.wochen} kachel={kraftstoffKachel} anker="zwilling.q3.kraftstoff" />}
        <p className="q3o-hinweis">{tt("Dieselbe Rechnung wie die Wochenprognose des Kraftstoff-Managers, nur aus dem Plan; Treffpunkt-Links hier nicht aufgelöst — dann geschätzt.")}</p>
      </div>
    </section>
  );
}
