// ============================================================
//  TAGESBERICHT · F1 — la barre basse collante (fiche TB.2 FICHE 3, règle 6 ; clé tagesbericht:schnell).
//
//  <SchnellLeiste stand standText um x n konflikt onFertig onNeuLaden naechster onNaechster />
//   · « ✓ Gespeichert · {hh:mm} · {x} von {n} Themen » : LE role="status" de l'éditeur, déplacé ici (pas doublé) ;
//     les autres états gardent leur texte (« Nicht gespeichert », « Wird gespeichert … », « Offline — … ») ;
//   · « Tag fertig » = l'enregistrement tout de suite (le même speichern que « Speichern ») ;
//   · au succès, si un autre jour du Soll des 14 derniers jours est offen : « Nächster offener Tag: {Wochentag TT.MM.} »
//     — un bouton, aucune navigation imposée ;
//   · 40001 : le bandeau « Ein anderes Gerät war schneller — bitte neu laden. » et « Neu laden » vivent ici.
//  La barre est collante (position: sticky; bottom: 0 — styles §19) ; au téléphone elle redevient statique tant
//  qu'un champ a le focus (le clavier). Aucune couleur ici : les classes tb-* du contrat (§4).
// ============================================================
import { tt } from "../../../i18n.js";
import { kurzDatum } from "../schnell.js";

export default function SchnellLeiste({ stand, standText, um = null, x = 0, n = 0, konflikt = false, onFertig, onNeuLaden, naechster = null, onNaechster }) {
  const teile = [stand === "gespeichert" ? "✓ " + standText : standText];
  if (stand === "gespeichert" && um) teile.push(um);
  if (n > 0) teile.push(tt("{x} von {n} Themen").replace("{x}", String(x)).replace("{n}", String(n)));
  return (
    <div className="tb-schnell-leiste" data-anker="tagesbericht.schnell.leiste">
      {konflikt ? (
        <div className="tb-fehler" role="alert">
          {tt("Ein anderes Gerät war schneller — bitte neu laden.")}{" "}
          <button type="button" className="tb-knopf" onClick={onNeuLaden}>{tt("Neu laden")}</button>
        </div>
      ) : null}
      <span className="tb-schnell-stand tb-gespeichert" role="status" aria-live="polite" data-stand={stand}>{teile.join(" · ")}</span>
      <div className="tb-schnell-aktion">
        {naechster && typeof onNaechster === "function" ? (
          <button type="button" className="tb-knopf" data-anker="tagesbericht.schnell.naechster" onClick={() => onNaechster(naechster)}>
            {tt("Nächster offener Tag:")} {kurzDatum(naechster)}
          </button>
        ) : null}
        <button type="button" className="tb-knopf tb-knopf-prim" onClick={onFertig} disabled={konflikt || stand === "speichert"}
          title={konflikt ? tt("Ein anderes Gerät war schneller — bitte neu laden.") : stand === "speichert" ? tt("Wird gespeichert …") : undefined}>
          {tt("Tag fertig")}
        </button>
      </div>
    </div>
  );
}
