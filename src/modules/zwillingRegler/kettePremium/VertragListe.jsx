// ============================================================
//  Z1 · HF1 · ligne 26 (13.12.2026) — le détail du maillon 1 : le Soll du contrat par projet et par fonction, en face du plan.
//  Rendu seulement quand la mesure porte `vertrag` (clé fix:stundenkette_wahrheit_1213 et projets lus) ; sinon : rien.
// ============================================================
import { tt } from "../../../i18n.js"; import { hfTexteAn } from "../../../lib/hotfixTexte1214.js"; import { lw, stundenKlar, fnKlar } from "../leitstandPremium/lageHf1214.js"; import { ZeilenKnopf, projektZiel } from "../premium/kachelHf1214.jsx";

const NF = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });
const h = (x) => (hfTexteAn() ? stundenKlar(x) : x == null ? "—" : `${NF.format(x)} Std.`);

const CSS = `
.kvl{display:flex;flex-direction:column;gap:var(--tbd-s2,8px);min-width:0}
.kvl h4{margin:0}
.kvl-projekt{display:flex;flex-direction:column;gap:4px;min-width:0;margin:0;padding:0;list-style:none}
.kvl-kopf,.kvl-posten li{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 12px;align-items:baseline;min-width:0}
.kvl-kopf>span,.kvl-posten li>span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.kvl-kopf>span{font-weight:650;color:var(--tbd-ink,inherit)}
.kvl-kopf>b,.kvl-posten b{font-variant-numeric:tabular-nums;white-space:nowrap;font-weight:600}
.kvl-posten{display:flex;flex-direction:column;gap:2px;margin:0;padding:0 0 0 12px;list-style:none;font-size:var(--tbd-t-sm,.875rem);color:var(--tbd-body,inherit)}
.kvl-hinweis{margin:0;font-size:var(--tbd-t-sm,.875rem);color:var(--tbd-muted,inherit)}
@media(max-width:640px){.kvl-kopf,.kvl-posten li{grid-template-columns:minmax(0,1fr)}.kvl-kopf>span,.kvl-posten li>span{white-space:normal}}
`;

/** @param g le maillon (sortie de ketteWahrRechnen) ; @param mehr les heures planifiées au-delà du Soll (kette.mehr). */
export default function VertragListe({ g, mehr = 0, onGehZu = undefined }) {
  if (!g || g.nr !== 1 || !Array.isArray(g.vertrag) || !g.vertrag.length) return null;
  return (
    <div className="kvl" data-anker="zwilling.stundenkette.vertrag">
      <style>{CSS}</style>
      <h4>{tt(lw("Soll je Projekt und Funktion"))}</h4>
      {g.vertrag.slice(0, 8).map((p) => (
        <ul key={p.projekt} className="kvl-projekt" data-projekt={p.projekt}>
          <li className="kvl-kopf"><span title={p.projekt}>{p.projekt}</span><b>{tt(hfTexteAn() ? "laut Auftrag" : "Soll")} {h(p.soll)} · {tt("geplant")} {h(p.plan)}</b>{onGehZu !== undefined && hfTexteAn() ? <ZeilenKnopf ziel={projektZiel(p, onGehZu)} /> : null}</li>
          <li>
            <ul className="kvl-posten">
              {p.posten.map((x) => (
                <li key={x.key} data-posten={x.key}><span title={fnKlar(x.label)}>{fnKlar(x.label)}</span><b>{tt(hfTexteAn() ? "laut Auftrag" : "Soll")} {h(x.soll)} · {tt("geplant")} {h(x.plan)}</b></li>
              ))}
              {p.ohneSoll > 0 ? <li data-posten="ohne"><span>{tt(lw("Funktionen ohne Soll"))}</span><b>{tt(lw("geplant"))} {h(p.ohneSoll)}</b></li> : null}
            </ul>
          </li>
        </ul>
      ))}
      <p className="kvl-hinweis">{tt(lw("Anteilig nach Arbeitstagen des Projektzeitraums im gemessenen Zeitraum — geschätzt. Projekte ohne Soll zählen mit dem Wochenplan."))}</p>
      {mehr > 0 ? <p className="kvl-hinweis" data-mehr="">{tt(lw("Über dem Soll geplant"))}: <b>{h(mehr)}</b> — {tt(lw("kein Verlust, aber mehr als beauftragt."))}</p> : null}
    </div>
  );
}

/** Ligne 161 : le maillon 5 — les heures encore à prouver, rattachées aux faits LN-Prüfscore et Postfach-Radar de la file. */
export function LnFaktenListe({ g }) {
  const f = g && g.nr === 5 ? g.lnFakten : null;
  if (!f || !(f.gesamt > 0)) return null;
  return (
    <div className="kvl" data-anker="zwilling.stundenkette.lnfakten">
      <style>{CSS}</style>
      <h4>{tt(lw("Noch nicht nachgewiesen — aus der LN-Prüfung"))}</h4>{f.zeitraum ? <small className="kvl-hinweis" data-fix1216="zeitraum">{f.zeitraum}</small> : null}
      <ul className="kvl-posten" style={{ paddingLeft: 0 }}>
        {f.arten.filter((a) => a.stunden > 0).map((a) => (
          <li key={a.key} data-lnfakt={a.key}><span title={tt(a.label)}>{tt(a.label)}</span><b>{h(a.stunden)}{a.faelle ? ` · ${a.faelle} ${tt(a.faelle === 1 ? "Fall" : "Fälle")}` : ""}</b></li>
        ))}
        <li data-lnfakt="ohne"><span>{tt(lw("Ohne Meldung der Assistenten"))}</span><b>{h(f.ohneFakt)}</b></li>
      </ul>
      <p className="kvl-hinweis">{tt(lw("Zuständig: LN-Management. Die Meldungen erklären die offenen Stunden — sie ändern weder Ist noch Verlust."))}</p>
    </div>
  );
}
