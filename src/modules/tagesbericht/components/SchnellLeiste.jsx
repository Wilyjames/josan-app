// ============================================================
//  TAGESBERICHT · F1 — la barre basse collante (fiche TB.2 FICHE 3, règle 6 ; clé tagesbericht:schnell).
//
//  <SchnellLeiste stand standText um x n konflikt onFertig onNeuLaden naechster onNaechster />
//   · « ✓ Gespeichert · {hh:mm} · {x} von {n} Themen » : LE role="status" de l'éditeur, déplacé ici (pas doublé) ;
//     les autres états gardent leur texte (« Nicht gespeichert », « Wird gespeichert … », « Offline — … ») ;
//   · « Tag fertig » = l'enregistrement tout de suite (le même speichern que « Speichern ») ;
//   · au succès, si un autre jour du Soll des 14 derniers jours est offen : « Nächster offener Tag: {Wochentag TT.MM.} »
//     — un bouton, aucune navigation imposée ;
//   · 40001 : le bandeau « Ein anderes Gerät war schneller — bitte neu laden. » et « Neu laden » vivent ici ; pendant le
//     conflit, « Tag fertig » n'est pas rendu (il ne servirait à rien, désactivé) ;
//   · `nie` : le jour n'a jamais été enregistré (ni lu du serveur, ni envoyé ici) → « Noch nichts gespeichert », sans ✓.
//  La barre est collante (position: sticky; bottom: 0 — styles §19) ; au téléphone elle redevient statique tant
//  qu'un champ a le focus (le clavier). Aucune couleur ici : les classes tb-* du contrat (§4).
// ============================================================
import { tt } from "../../../i18n.js";
import { kurzDatum } from "../schnell.js";
import { tagesberichtDesignAn } from "../schalter.js";

/** Design TB.2 n° 9 (vocabulaire) : « Aufgabe » partout, pas « Thema » — sous la clé design seulement ; AUS : le texte d'hier. */
/** Train7 : la pastille d'état dit « rien d'enregistré » (warn doux) ou « enregistré » (ok) — data-nie / data-ok posés
 *  UNIQUEMENT sous la clé design ; clé éteinte : aucun attribut neuf, le DOM d'hier. */
const designAn = () => { try { return tagesberichtDesignAn() === true; } catch { return false; } };
const standMuster = () => { try { return tagesberichtDesignAn() === true ? "{x} von {n} Aufgaben" : "{x} von {n} Themen"; } catch { return "{x} von {n} Themen"; } };

export default function SchnellLeiste({ stand, standText, um = null, x = 0, n = 0, konflikt = false, onFertig, onNeuLaden, naechster = null, onNaechster,
  nie = false, auto = false }) {
  // FIX9 (nit TB.2) : un jour jamais enregistré ne dit pas « ✓ Gespeichert »
  // M8 heute (`auto`, posé par TagEditor sous la clé design, sa saisie, vue Tag) : l'enregistrement AUTOMATIQUE se dit
  //  (« ✓ Automatisch gespeichert ») ; absent : le texte d'hier
  const teile = [stand === "gespeichert" ? (nie ? tt("Noch nichts gespeichert") : "✓ " + (auto ? tt("Automatisch gespeichert") : standText)) : standText];
  if (stand === "gespeichert" && um) teile.push(um);
  if (n > 0) teile.push(tt(standMuster()).replace("{x}", String(x)).replace("{n}", String(n)));
  return (
    <div className="tb-schnell-leiste" data-anker="tagesbericht.schnell.leiste">
      {konflikt ? (
        <div className="tb-fehler" role="alert">
          {tt("Ein anderes Gerät war schneller — bitte neu laden.")}{" "}
          <button type="button" className="tb-knopf" onClick={onNeuLaden}>{tt("Neu laden")}</button>
        </div>
      ) : null}
      <span className="tb-schnell-stand tb-gespeichert" role="status" aria-live="polite" data-stand={stand}
        {...(designAn() && stand === "gespeichert" ? (nie ? { "data-nie": "" } : { "data-ok": "" }) : {})}>{teile.join(" · ")}</span>
      {konflikt ? null : (
        // FIX9 (M3-4 n°7) : pendant le 40001, « Neu laden » est le seul geste — aucun « Tag fertig » désactivé n'alourdit la barre
        <div className="tb-schnell-aktion">
          {naechster && typeof onNaechster === "function" ? (
            <button type="button" className="tb-knopf" data-anker="tagesbericht.schnell.naechster" onClick={() => onNaechster(naechster)}>
              {tt("Nächster offener Tag:")} {kurzDatum(naechster)}
            </button>
          ) : null}
          <button type="button" className="tb-knopf tb-knopf-prim" onClick={onFertig} disabled={stand === "speichert"}
            title={stand === "speichert" ? tt("Wird gespeichert …") : undefined}>
            {tt("Tag fertig")}
          </button>
        </div>
      )}
    </div>
  );
}
