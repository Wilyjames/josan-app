// ============================================================
//  V2 · QUELLEN · QuellStempel.jsx (fenêtre QUELLEN, R3 + E4) — le tampon « Stand hh:mm · Quelle » d'un élément.
//  Clé concept:v2_quellen_1218 AUS → ne rend RIEN (null) : un hôte qui le monte reste identique à l'octet.
//  AN → le tampon (un des 6 états, data-zustand), si l'hôte les donne : S−1 / S+1 et « Neu lesen ».
//  Le composant ne lit rien et n'écrit rien : « Neu lesen » appelle le geste de l'hôte (`onNeuLesen`) ; sans geste, pas de
//  bouton. Une source de paie n'a jamais de bouton ni d'heure. Monté par les hôtes V2 / Planspiel (pas par ce lot).
// ============================================================
import { tt } from "../../../i18n.js";
import { knopfGrund } from "../../../lib/fixKnopfGrund1220.js";   /* fix:knopf_grund_1220 (AUS : à l'octet) */   import { quellStempel, v2QuellenAn } from "./stempel.js";

/** Un tampon long (plusieurs sources) passe à la ligne au lieu d'être coupé (la puce v2e-chip est sur une ligne). */
const UMBRUCH = { whiteSpace: "normal", overflowWrap: "anywhere", height: "auto" };

/**
 * @param stempel  tampon déjà calculé (stempel.js) — ou `quelle` (entrée de quellStempel) + `jetzt`
 * @param wochen   résultat de nachbarText (S−1 / S+1), facultatif
 * @param onNeuLesen geste de relecture de l'hôte, facultatif ; `liest` : relecture en cours
 */
export function QuellStempel({ stempel = null, quelle = null, jetzt = null, wochen = null, onNeuLesen = null, liest = false, an = v2QuellenAn }) {
  if (!an()) return null;
  const s = stempel || quellStempel(quelle || {}, { jetzt });
  return (
    <span data-v2-stempel="" data-quelle={s.quelle} data-zustand={s.zustand}>
      <span className="v2e-chip" style={UMBRUCH} title={tt(s.schluss)}>{tt(s.text)}</span>
      {wochen && wochen.text ? <span className="v2e-leise" data-v2-stempel-wochen="">{" "}{tt(wochen.text)}</span> : null}
      {typeof onNeuLesen === "function" && s.neuLesen && !s.lohn
        ? <>{" "}<button type="button" className="v2e-knopf" data-v2-stempel-neu-lesen="" disabled={liest} title={knopfGrund(liest, "Wird gerade gelesen")} onClick={onNeuLesen}>{tt(liest ? "Wird gelesen …" : "Neu lesen")}</button></>
        : null}
    </span>
  );
}

export default QuellStempel;
