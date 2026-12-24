// ============================================================
//  30.10.2026 · AUDIT 15-H1 (W2-e) — DIE EINE RÜCKFRAGE DER SAMMEL-FREIGABE :
//  wer freigegeben wird (mit Betrag) und wer mit welchem Grund draußen bleibt.
//  Rein (keine Komponente), damit die Bank sie lesen kann.
// ============================================================
import { tt } from "../../../i18n.js";
import { euroTausend as euro } from "../../../lib/format.js";   // 04.11.2026 · AUD-D16-G5-004 : l'euro des écrans Lohn porte son point de milliers
import { monthLabel } from "../../../lib/dates.js";

const eur = (x) => euro(Math.round((+x || 0) * 100) / 100);

export function sammelRueckfrage(plan, monat) {
  const frei = plan.frei || [];
  const draussen = plan.draussen || [];
  const summe = frei.reduce((s, z) => s + (+z.auszahlung || 0), 0);
  return {
    titel: `${frei.length} ${frei.length === 1 ? tt("Lohn freigeben?") : tt("Löhne freigeben?")}`,
    text: `${monthLabel(monat)} · ${eur(summe)}`,
    details: (
      <div data-anker="lohn.sammelfreigabe-liste">
        <div><b>{tt("Wird freigegeben")} ({frei.length})</b></div>
        <ul>{frei.map((z) => <li key={z.mitarbeiterId}>{z.name}{z.auszahlung == null ? "" : " · " + eur(z.auszahlung)}{z.hinweis ? <span className="wchip amber"> {z.hinweis}</span> : null}</li>)}</ul>
        {draussen.length > 0 && <>
          <div><b>{tt("Bleibt draußen")} ({draussen.length})</b></div>
          <ul>{draussen.map((z, i) => <li key={(z.mitarbeiterId || "") + i}>{z.name} — {z.grund}</li>)}</ul>
        </>}
        {(plan.schon || []).length > 0 &&
          <div className="muted">{tt("Schon freigegeben")}: {plan.schon.length}</div>}
        <div>{tt("Die Freigabe gilt genau für diese Beträge. Ändern sich danach Stunden oder Sätze, gilt sie nicht mehr, und du gibst neu frei. Nur Büro-Stunden sind gesperrt, bis du die Freigabe zurücknimmst. Mit der Freigabe geht das Geld in die Lohnbuchhaltung.")}</div>
      </div>
    ),
    gefahr: true,
    okLabel: `${frei.length} ${tt("freigeben")}`,
  };
}
