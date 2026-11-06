// ============================================================
//  BefundRueckwege — les trois gestes INVERSES d'un Befund, en boutons.
//  La logique (états, question, appel des portes) vit dans ../befundRueckwege.js.
//
//  Sur un MOIS CLOS les boutons restent visibles mais grisés, avec leur
//  raison : la porte refuse déjà (monatsTor), l'écran ne doit pas l'offrir.
//  Tant que l'état du mois n'est pas lu (`monatLaedt`), ils sont grisés aussi :
//  « inconnu » n'est pas « ouvert ». La raison est un TEXTE visible, pas
//  seulement un `title` (invisible au téléphone).
// ============================================================
import { tt } from "../../../i18n.js";
import { darfSchreiben } from "../../../lib/roles.js";
import { rueckwegeFuer, rueckwegAusfuehren } from "../befundRueckwege.js";

export function BefundRueckwege({ befund, akteur, drole, schreibRechte = null, ruf, monatZu = false, monatLaedt = false }) {
  if (!darfSchreiben("kosten", drole, schreibRechte)) return null;
  const gesten = rueckwegeFuer(befund);
  if (!gesten.length) return null;
  const grund = monatZu ? tt("Monat abgeschlossen — zuerst den Monat wieder öffnen")
    : monatLaedt ? tt("Monatsstatus wird geladen …") : "";
  return (
    <>
      {gesten.map((g) => (
        <button key={g.art} type="button"
          className={(g.gefahr ? "btn-danger" : "btn-ghost") + " sm wis-knopf"}
          data-anker={g.anker} disabled={!!grund}
          title={grund ? grund : tt(g.titelKnopf)}
          onClick={() => rueckwegAusfuehren({ art: g.art, befund, akteur, ruf })}>
          {tt(g.label)}
        </button>
      ))}
      {!!grund && <span className="wis-hinweis" role="note">{grund}</span>}
    </>
  );
}

export default BefundRueckwege;
