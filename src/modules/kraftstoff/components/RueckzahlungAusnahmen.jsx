// ============================================================
//  KS-04 (C5, train 41) — L'EXCEPTION DU TANKMANAGER, côté écran (Leitstand › Rückzahlungen).
//  Source : t10-tank-rueckzahlung @20e016a407 (LeitstandRueckzahlungen.jsx), déplacée dans ce fichier pour que
//  LeitstandRueckzahlungen.jsx garde ses lignes (cité par ligne au LAUF 4) : il ne fait qu'y monter deux pièces.
//  INTERRUPTEUR `read_from["kraftstoff:rueckzahlung_ausnahme"] = "ein"`, STANDARD AUS : les deux pièces ne rendent RIEN.
//  ① AusnahmeKnopf — à côté de « Rückzahlung anfordern » (cas reconnu) et des boutons d'une créance ouverte :
//     seul celui qui peut réclamer peut exonérer (domaine `kraftstoff`), motif Pflicht.
//  ② AusnahmeRegister (export par défaut) — la liste des exceptions, AUCUN bouton, pour `berichte_lesen`
//     (master, chefin, teamleiter, qm) et `kraftstoff` (celui qui décide). Pas de domaine neuf : voir rueckzahlungAusnahme.js.
// ============================================================
import { useMemo } from "react";
import { tt } from "../../../i18n.js";
import { euro } from "../../../lib/format.js";
import { dateLabel } from "../../../lib/dates.js";
import { frage } from "../../../lib/frage.js";
import { ausnahmen, ausnahmeAn, darfAusnahmeGewaehren, darfAusnahmeSehen } from "../rueckzahlungAusnahme.js";

export function AusnahmeKnopf({ lt, drole, busy, nimm, gib, toast, schluessel, anfrageId, maName, betrag, forderungGrund = null }) {
  if (!ausnahmeAn() || !darfAusnahmeGewaehren(drole, (lt && lt.schreibRechte) || null)) return null;
  const geben = async () => {
    if (busy) return;
    nimm(schluessel);
    try {
      const q = await frage({
        titel: tt("Rückzahlung erlassen?"),
        text: `${maName} · ${euro(betrag)}`,
        details: tt("Der Betrag wird nicht zurückgefordert. Der Grund ist Pflicht und wird mit Name, Betrag und Datum festgehalten — Geschäftsführung, Teamleiter und Qualitätsmanagement sehen jede Ausnahme. Eine genehmigte Ausnahme lässt sich nicht zurücknehmen."),
        eingabe: { label: tt("Grund (Pflicht)"), pflicht: true, mehrzeilig: true },
        okLabel: tt("Ausnahme dokumentieren"),
      });
      if (!q || !q.ok) return;            // le `finally` rend le verrou
      await lt.rueckzahlungAusnahmeGewaehren({ anfrageId, grund: (q.text || "").trim(), forderungGrund: forderungGrund || null });
      toast && toast("✓ " + tt("Ausnahme genehmigt — die Rückzahlung entfällt"));
    } catch (e) { toast && toast(tt(e.message), "err"); }
    finally { gib(schluessel); }
  };
  return <button className="btn-ghost sm" disabled={!!busy} onClick={geben}>🛡 {tt("Ausnahme gewähren")}</button>;
}

export default function AusnahmeRegister({ lt, drole }) {
  const liste = useMemo(() => ausnahmen(lt && lt.rueckzahlungen), [lt && lt.rueckzahlungen]);
  if (!ausnahmeAn() || !darfAusnahmeSehen(drole, (lt && lt.schreibRechte) || null)) return null;
  // La section ne disparaît pas quand elle est vide : sa promesse la plus lourde est NÉGATIVE (aucun bouton ici).
  return (
    <section className="sec" data-testid="kf-rueckzahlung-ausnahmen">
      <div className="sec-h"><span className="sec-n">🛡</span>
        <span className="sec-t">{tt("AUSNAHMEN — RÜCKZAHLUNG ERLASSEN")} ({liste.length})</span></div>
      <div className="sec-b">
        <div className="hint">{tt("Vom Kraftstoff-Manager genehmigt: der Mitarbeiter war trotz Storno oder Ausfall im Einsatz und wusste nichts davon. Jede Ausnahme ist mit Grund, Person und Datum festgehalten und für Geschäftsführung, Teamleiter und Qualitätsmanagement sichtbar.")}</div>
        {!liste.length && <div className="okrow" style={{ marginTop: 8 }}>✓ <span>{tt("Keine Ausnahme — jede entfallene Schicht wurde zurückgefordert.")}</span></div>}
        <div className="kf-liste" style={{ marginTop: 8 }}>
          {liste.map((r) => (
            <div key={r.id} className="kf-item">
              <div className="kf-item-h">
                <b className="kf-item-t">🛡 {r.maName || r.maId}</b>
                <span className="grow" />
                <span className="kf-chip gruen">{euro(r.betrag)}</span>
                <span className="kf-chip grau">{r.grund || "—"}</span>
                <span className="kf-chip grau">📅 {r.ausnahmeAm ? dateLabel(new Date(r.ausnahmeAm)) : "—"}</span>
              </div>
              <div className="kf-item-z">
                <span>{tt("Grund")}: {r.ausnahmeGrund || "—"}</span>
                <span>{tt("genehmigt von")} {r.ausnahmeWer || "—"}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
