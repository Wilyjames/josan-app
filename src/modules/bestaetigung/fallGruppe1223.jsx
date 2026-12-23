// ============================================================
//  23.12.2026 — UNE ABSENCE, UNE LIGNE. Une maladie de quatre jours posait quatre Fälle, donc quatre fois la même phrase.
//  Rien n'est fusionné dans les données : chaque Fall garde son identifiant, sa trace et son bouton (dans le dépli).
// ============================================================
import { tt } from "../../i18n.js";
import { DAYS_S } from "../../lib/dates.js";
import { fallGruppen } from "./fallGruppen1223.js";

export function FaelleNachUrsache({ faelle, zeile, darf, busy, onAlle }) {
  return fallGruppen(faelle).map((g) => {
    if (g.faelle.length === 1) return zeile(g.faelle[0]);
    const n = g.faelle.length;
    const tage = [...g.faelle].map((f, i) => ({ d: Number(f.day), t: g.tage[i] })).sort((a, b) => a.d - b.d).map((x) => `${DAYS_S[x.d] ? `${tt(DAYS_S[x.d])} ` : ""}${x.t}`);
    return (
      <div key={g.faelle[0].id} className="ub-fall" data-anker="bestaetigung.fall-gruppe" data-n={n}>
        <div className="ub-fall-t"><b>{g.name}</b> · {tt("abwesend")} ({tt(g.grund)}) · {g.baustelle} · {n} {tt("Schichten")}</div>
        <div className="ub-fall-b">{tage.join(", ")} — {tt("Die Zusage gilt nicht mehr. Ohne Ersatz fehlt dem Team an diesen Tagen eine Person.")}</div>
        {darf ? <button type="button" className="btn-ghost sm no-print" data-anker="bestaetigung.fall-gruppe-erledigt" disabled={busy} onClick={() => onAlle(g.faelle)}>✓ {tt("Alle")} {n} {tt("als entschieden markieren")}</button> : null}
        <details><summary>{tt("Jeden Tag einzeln zeigen")}</summary>{g.faelle.map(zeile)}</details>
      </div>
    );
  });
}
