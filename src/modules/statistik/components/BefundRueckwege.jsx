// ============================================================
//  BefundRueckwege — les trois gestes INVERSES d'un Befund, en boutons.
//  La logique (états, question, appel des portes) vit dans ../befundRueckwege.js.
//
//  Sur un MOIS CLOS les boutons restent visibles mais grisés, avec leur
//  raison : la porte refuse déjà (monatsTor), l'écran ne doit pas l'offrir.
// ============================================================
import { tt } from "../../../i18n.js";
import { darfSchreiben } from "../../../lib/roles.js";
import { rueckwegeFuer, rueckwegAusfuehren } from "../befundRueckwege.js";

export function BefundRueckwege({ befund, akteur, drole, schreibRechte = null, ruf, monatZu = false }) {
  if (!darfSchreiben("kosten", drole, schreibRechte)) return null;
  const gesten = rueckwegeFuer(befund);
  if (!gesten.length) return null;
  return (
    <>
      {gesten.map((g) => (
        <button key={g.art} type="button"
          className={(g.gefahr ? "btn-danger" : "btn-ghost") + " sm wis-knopf"}
          data-anker={g.anker} disabled={!!monatZu}
          title={monatZu ? tt("Monat abgeschlossen — zuerst den Monat wieder öffnen") : tt(g.titelKnopf)}
          onClick={() => rueckwegAusfuehren({ art: g.art, befund, akteur, ruf })}>
          {tt(g.label)}
        </button>
      ))}
    </>
  );
}

export default BefundRueckwege;
