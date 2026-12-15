// ============================================================
//  HOTFIX 15.12 — clé `hotfix:machbarkeit_paar_1215` (lib/zwilling/paar1215.js). « Diese Woche prüfen » : ce que le
//  couplage commun a attribué à la ligne (sûr / à confirmer, distinct de ce qui est déjà posé), et le CONFLIT — les
//  autres créneaux qui visent les mêmes personnes. N'est rendu que si la ligne le porte (sous la clé) : AUS, jamais.
// ============================================================
import { tt } from "../../i18n.js";
import { anzeigeTag } from "../../lib/dates.js";

export default function WocheKonflikt1215({ z }) {
  if (!z || (!z.zugeteilt && !(z.konflikt && z.konflikt.length))) return null;
  const schon = Math.max(0, (Number(z.benoetigt) || 0) - (Number(z.offen) || 0));
  return (
    <>
      {z.zugeteilt ? <> · {tt("zugeteilt")} {z.zugeteilt.sicher}{z.zugeteilt.zuBestaetigen ? <> + {z.zugeteilt.zuBestaetigen} {tt("zu bestätigen")}</> : null}</> : null}
      {schon ? <> · {tt("schon eingeplant")} {schon}</> : null}
      {z.konflikt && z.konflikt.length ? (
        <div className="fns" data-anker="zwilling.woche.konflikt">
          <b>{tt("Dieselben Personen werden auch gebraucht für")}:</b>{" "}
          {z.konflikt.map((k, i) => <span key={i}>{i ? "; " : ""}{k.baustelle || "—"} · {anzeigeTag(k.iso)}{k.uhrzeit ? ` · ${k.uhrzeit}` : ""} · {k.label}</span>)}
        </div>
      ) : null}
    </>
  );
}
