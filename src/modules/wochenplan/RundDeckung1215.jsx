// ============================================================
//  HOTFIX 15.12 — `hotfix:rund_um_die_uhr_1215` (lib/hotfixRundUmDieUhr1215.js ; fiche
//  docs/schalter/hotfix-rund-um-die-uhr-1215.md). Le bandeau d'une Baustelle « rund um die Uhr » :
//  au lieu d'une étiquette « ⚠ Mo Überlappung 07:00–18:00 » par jour et par constat (19 dans la capture),
//  UN résumé replié « n Hinweise zur 24-Std.-Abdeckung » ; déplié, le détail par jour, avec les mots d'aujourd'hui
//  (« Lücke », « Überlappung », « von–bis »). Le nombre du résumé est le nombre de constats listés dessous, et
//  le même dans le title et l'aria-label. Rien à dire → rien rendu.
//  Jetons de l'app (crème et or, clair et sombre), rem seulement (filets 1px), aucune liste déroulante.
// ============================================================
import { deckungZusammenfassung } from "../../lib/hotfixRundUmDieUhr1215.js";

export const RUND_DECKUNG_CSS = `
.wrd{flex:0 1 auto;min-width:0;font-size:var(--fs-xs);color:var(--tinte)}
.wrd[open]{flex:1 1 100%}
.wrd>summary{display:inline-flex;align-items:center;gap:.35rem;min-height:1.75rem;padding:0 .6rem;border:1px solid color-mix(in oklab,var(--st-warn) 45%,var(--linie-weich));border-radius:999rem;background:var(--st-warn-fl);color:var(--akzent-tx);font-weight:700;cursor:pointer;list-style:none;white-space:nowrap}
.wrd>summary::-webkit-details-marker{display:none}
.wrd>summary:focus-visible{outline:.15rem solid var(--akzent);outline-offset:.15rem}
.wrd-zeichen{color:var(--st-warn)}
.wrd-pfeil{display:inline-block;width:.35rem;height:.35rem;border-right:.1rem solid currentColor;border-bottom:.1rem solid currentColor;transform:translateY(-.08rem) rotate(45deg)}
.wrd[open] .wrd-pfeil{transform:translateY(.08rem) rotate(-135deg)}
.wrd-inhalt{margin:.4rem 0 .1rem;padding:.45rem .7rem;border:1px solid var(--linie-weich);border-radius:.6rem;background:var(--flaeche)}
.wrd-sub{margin:0 0 .3rem;color:var(--tx-muted);line-height:1.4}
.wrd-liste{display:grid;grid-template-columns:auto minmax(0,1fr);gap:.2rem .75rem;margin:0;padding:0;list-style:none;font-variant-numeric:tabular-nums}
.wrd-liste>li{display:contents}
.wrd-tag{font-weight:700;color:var(--tinte)}
.wrd-was{color:var(--tx-body);overflow-wrap:anywhere}
@media print{.wrd>summary{border:0;background:transparent}}
`;

const ART = { luecke: "Lücke", ueberlappung: "Überlappung" };
const plural = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;

/** `deckung` : [{ d, befund:[{art,von,bis}] }] (App.jsx, `L.deckung`) ; `tage` : les jours courts ; `tt` : la traduction de l'hôte. */
export default function RundDeckung({ deckung, tage, tt = (x) => x }) {
  const z = deckungZusammenfassung(deckung);
  if (!z.n) return null;
  const titel = `${tt("Rund um die Uhr: Abdeckung der 24 Stunden")} · ${z.text}`;
  const teile = [z.luecken ? plural(z.luecken, "Lücke", "Lücken") : "", z.ueberlappungen ? plural(z.ueberlappungen, "Überlappung", "Überlappungen") : ""].filter(Boolean).join(" und ");
  return (
    <details className="wrd" data-anker="wochenplan.deckung-24" data-zahl={z.n}>
      <summary title={titel} aria-label={titel}><span className="wrd-zeichen" aria-hidden="true">⚠</span>{tt(z.text)}<span className="wrd-pfeil" aria-hidden="true" /></summary>
      <style>{RUND_DECKUNG_CSS}</style>
      <div className="wrd-inhalt">
        <p className="wrd-sub">{`${teile} an ${plural(z.tage, "Tag", "Tagen")}. Parallele Teams (gleiche Schicht oder gleiche Uhrzeit) zählen nicht als Überlappung.`}</p>
        <ul className="wrd-liste" aria-label={tt("Abdeckung der 24 Stunden, je Tag")}>
          {deckung.filter((x) => x && x.befund && x.befund.length).map((x) => (
            <li key={x.d}><span className="wrd-tag">{tt((tage || [])[x.d] || "")}</span><span className="wrd-was">{x.befund.map((f) => `${tt(ART[f.art] || f.art)} ${f.von}–${f.bis}`).join(" · ")}</span></li>
          ))}
        </ul>
      </div>
    </details>
  );
}
