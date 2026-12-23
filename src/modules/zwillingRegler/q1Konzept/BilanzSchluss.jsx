// ============================================================
//  Z1 · CONTRE-AUDIT Q1 (13.12.2026, HF2) — #33 « LE BILAN REFERME LA BOUCLE », à l'écran du Leitstand
//  Jetons --tbd-* avec repli sur ceux de l'app (--flaeche, --linie…, --fs-*) : la vue premium D1 n'a pas les --tbd-*.
//  (clé zwilling:q1_konzept_1213 ; l'appelant ne le monte que si r.bilanz existe, donc clé AN).
//  Par projet : hält / Nachtrag nötig, abgerufen / beauftragt, la projection, et la correction du plan des semaines
//  suivantes (plafond par semaine). Textes allemands ; jetons du thème seulement ; aucune grille à trous.
// ============================================================
import { leerSatz } from "../../../lib/planUngelesen.js"; import { tt } from "../../../i18n.js";
import { BILANZ_GRUND, beginntSatz, projektStandSatz } from "../leitstand/lageKlar1223.js";

export const BILANZ_CSS = `
.zq1b{display:flex;flex-direction:column;gap:var(--tbd-s3,12px);margin:0;padding:var(--tbd-s4,1rem);border:1px solid var(--tbd-line-weich,var(--linie-weich));border-radius:var(--tbd-r-l,18px);background:var(--tbd-card,var(--flaeche));min-width:0;container-type:inline-size;container-name:zq1b}
.zq1b-kopf{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:var(--tbd-s2,8px)}
.zq1b-kopf h3{margin:0;font-size:var(--tbd-t-lg,var(--fs-lg));font-weight:700;color:var(--tbd-ink,var(--tinte))}
.zq1b-kopf p{margin:0;font-size:var(--tbd-t-sm,var(--fs-sm));color:var(--tbd-muted,var(--tx-muted))}
.zq1b-liste{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--tbd-s2,8px);margin:0;padding:0;list-style:none}
@container zq1b (min-width:760px){.zq1b-liste{grid-template-columns:repeat(auto-fit,minmax(min(100%,22rem),1fr))}}
.zq1b-zeile{display:flex;flex-direction:column;gap:var(--tbd-s1,4px);padding:var(--tbd-s3,12px);border:1px solid var(--tbd-line-weich,var(--linie-weich));border-left-width:4px;border-radius:var(--tbd-r-s,12px);background:var(--tbd-bg,var(--grund));min-width:0}
.zq1b-zeile[data-urteil="nachtrag"]{border-left-color:var(--tbd-gefahr,var(--st-gefahr))}
.zq1b-zeile[data-urteil="haelt"]{border-left-color:var(--tbd-ok,var(--st-ok))}
.zq1b-zeile[data-urteil="nicht_gemessen"]{border-left-color:var(--tbd-line,var(--linie))}
.zq1b-zeile b{font-size:var(--tbd-t-md,var(--fs-md));font-weight:700;color:var(--tbd-ink,var(--tinte));overflow-wrap:anywhere}
.zq1b-marke{align-self:flex-start;padding:2px var(--tbd-s2,8px);border-radius:999px;font-size:var(--tbd-t-xs,var(--fs-xs));font-weight:700;background:var(--tbd-line-weich,var(--linie-weich));color:var(--tbd-body,var(--tx-body))}
.zq1b-zeile[data-urteil="nachtrag"] .zq1b-marke{background:color-mix(in oklab,var(--tbd-gefahr,var(--st-gefahr)) 14%,var(--tbd-card,var(--flaeche)));color:var(--tbd-gefahr,var(--st-gefahr))}
.zq1b-zeile[data-urteil="haelt"] .zq1b-marke{background:color-mix(in oklab,var(--tbd-ok,var(--st-ok)) 14%,var(--tbd-card,var(--flaeche)));color:var(--tbd-ok,var(--st-ok))}
.zq1b-zahlen{font-size:var(--tbd-t-sm,var(--fs-sm));color:var(--tbd-body,var(--tx-body));font-variant-numeric:tabular-nums}
.zq1b-text{margin:0;font-size:var(--tbd-t-sm,var(--fs-sm));line-height:1.45;color:var(--tbd-body,var(--tx-body))}
.zq1b-grund{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--tbd-s2,.5rem) var(--tbd-s3,.75rem);min-width:0}
.zq1b-grund>p{flex:1 1 20rem;min-width:0}
.zq1b-knopf{min-height:2.375rem;padding:0 var(--tbd-s4,1rem);border:1px solid var(--tbd-line,var(--linie));border-radius:999rem;background:var(--tbd-card,var(--flaeche));color:var(--tbd-ink,var(--tinte));font:inherit;font-size:var(--tbd-t-sm,var(--fs-sm));font-weight:600;cursor:pointer}
@media(pointer:coarse){.zq1b-knopf{min-height:2.75rem}}
.zq1b-leer{margin:0;font-size:var(--tbd-t-sm,var(--fs-sm));color:var(--tbd-muted,var(--tx-muted))}
`;

const URTEIL = Object.freeze({ nachtrag: "Nachtrag nötig", haelt: "Hält", nicht_gemessen: "Noch nicht gemessen" });
const h = (x) => (x == null ? "—" : `${Number(x).toLocaleString("de-DE")} Std.`);

/** @param bilanz q1Konzept.bilanzSchluss(...) */
export function BilanzSchluss({ bilanz = [], onGehZu = null }) {
  const liste = Array.isArray(bilanz) ? bilanz : [];
  const wartet = Object.keys(BILANZ_GRUND).map((k) => ({ k, g: BILANZ_GRUND[k], l: liste.filter((b) => b.urteil === "nicht_gemessen" && b.grund === k) })).filter((x) => x.l.length);
  const rest = liste.filter((b) => !(b.urteil === "nicht_gemessen" && BILANZ_GRUND[b.grund]));
  return (
    <section className="zq1b" aria-label={tt("Bilanz der Projekte")} data-anker="zwilling.leitstand.bilanz">
      <style>{BILANZ_CSS}</style>
      <div className="zq1b-kopf">
        <h3>{tt("Bilanz schließt den Kreis")}</h3>
        <p>{tt("Abgerufene Stunden gegen den Auftrag — und was das für die nächsten Wochen heißt.")}</p>
      </div>
      {rest.length ? (
        <ul className="zq1b-liste">
          {rest.map((b) => (
            <li key={b.projekt} className="zq1b-zeile" data-urteil={b.urteil} data-projekt={b.projekt}>
              <span className="zq1b-marke">{tt(URTEIL[b.urteil] || b.urteil)}</span>
              <b>{b.name}</b>
              <span className="zq1b-zahlen">{tt("Abgerufen")} {h(b.verbraucht_h)} · {tt("Auftrag")} {h(b.soll_h)}{b.prognose_h != null ? ` · ${tt("Prognose")} ${h(b.prognose_h)}` : ""}</span>
              <p className="zq1b-text">{tt(b.text)}</p>
            </li>
          ))}
        </ul>
      ) : null}
      {wartet.map(({ k, g, l }) => (   /* LAGE KLAR 23.12 : une cause = une phrase et un accès, puis ce qu'on sait de chaque Baustelle */
        <div key={k} data-grund={k} style={{ display: "contents" }}>
          <div className="zq1b-grund"><p className="zq1b-text">{tt(g.satz(l.length))}</p>
            {onGehZu && g.view ? <button type="button" className="zq1b-knopf" data-geste="bilanz-grund" onClick={() => onGehZu({ view: g.view, anker: null })}>{tt(g.knopf)}</button> : null}</div>
          <ul className="zq1b-liste">
            {l.map((b) => (
              <li key={b.projekt} className="zq1b-zeile" data-urteil={b.urteil} data-projekt={b.projekt}>
                <span className="zq1b-marke">{tt(g.marke)}</span>
                <b>{b.name}</b>
                <span className="zq1b-zahlen">{tt("Auftrag")} {h(b.soll_h)}{k === "erster_ln" ? <> · {tt("abgerechnet")} {h(b.verbraucht_h)}</> : null}</span>
                <p className="zq1b-text">{[k === "beginnt" ? tt(beginntSatz(b.beginn)) : "", tt(projektStandSatz(b.stand))].filter(Boolean).join(" ")}</p>
              </li>
            ))}
          </ul>
        </div>
      ))}
      {liste.length ? null : <p className="zq1b-leer">{tt(leerSatz("Kein Projekt mit Auftrag und Zeitraum — die Bilanz hat noch nichts zu prüfen."))}</p>}
    </section>
  );
}

export default BilanzSchluss;
