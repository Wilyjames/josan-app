// L'hôte de la feuille « Anträge & Belege » convertie (C2Menu) : il traduit
// les clés de la maquette en entrées de prod (modules/chat/einreichen.js) et
// rend le geste à onWahl, comme EinreichenBlatt. Rien n'est écrit ici.
import { EINREICHEN } from "../chat/einreichen.js";
import { useState } from "react"; import { useRueckTaste } from "../maB3/rueckTaste.js";
import { C2Menu } from "./MaC2Einreichen.jsx";
import { C2ProblemWahl } from "./MaC2ProblemWahl.jsx";
import { c2Eintrag, c2ProblemZiel, ankerAnsteuern } from "./ma-c2-verdrahtung.js"; import { auditFix1208An } from "../ma/auditFix1208.js";   // ma-audit-fix-1208 G6 (clé)
import "./ma-c2-host.css"; import "./ma-c2-1217.css";   // HOTFIX 17.12 (hotfix:antraege_css_1217, AUS : l'attribut data-hotfix1217 n'est jamais posé)
import { schalterAn } from "../../data/backendFlag.js";
import { ARBEITSUNFALL_SCHALTER } from "../arbeitsunfall/logic.js";
import ArbeitsunfallMelden from "../arbeitsunfall/components/ArbeitsunfallMelden.jsx";   // T01 (12.11) : derrière read_from["ma:arbeitsunfall"]


export default function MaC2EinreichenBlatt({ nurLesen = false, onWahl, onClose, plan = null, start = "menu" }) {
  const [ansicht, setAnsicht] = useState(start === "unfall" && !schalterAn(ARBEITSUNFALL_SCHALTER) ? "problem" : start); const zu = useRueckTaste(true, onClose);   // PR-ma-f-03 : le Retour ferme la feuille
  const unfallAn = !nurLesen && schalterAn(ARBEITSUNFALL_SCHALTER);
  const onAktion = ({ a, v }) => {
    if (a === "w-sheetx" || a === "hintergrund") { if (onClose) zu(); return; }
    if (a === "w-sheet") { setAnsicht("menu"); return; }
    if (a === "w-problem" && v === "unfall" && unfallAn) { setAnsicht("unfall"); return; }
    if (a === "w-problem" && !nurLesen) { const an = auditFix1208An(); const z = c2ProblemZiel(v, EINREICHEN, { anker: an }); if (z && onWahl) { onWahl(z); if (an && z.formular && z.formular.anker) ankerAnsteuern(z.formular.anker); } return; }
    if (a === "w-form" && v === "problem" && !nurLesen) { setAnsicht("problem"); return; }
    if (a === "w-form" && !nurLesen) {
      // TK-03 (carte INTERACTIONS) : le Tankbeleg ne passe plus par le fil Kraftstoff, il ouvre
      // l'onglet Tank, où vit le formulaire Beleg (belegEinreichen, RPC tankbeleg_einreichen).
      const e = c2Eintrag(v, EINREICHEN);
      if (e && onWahl) onWahl(e);
    }
  };
  const blatt = <div className="ma-c2-hote ma-c2-fix" data-hotfix1217={schalterAn("hotfix:antraege_css_1217") ? "an" : undefined} data-anker="ma-einreichen.blatt">{ansicht === "unfall" && unfallAn ? <ArbeitsunfallMelden onZurueck={() => setAnsicht("problem")} onClose={onClose} plan={plan} /> : ansicht === "problem" ? <C2ProblemWahl onAktion={onAktion} nurLesen={nurLesen} mitUnfall={unfallAn} /> : <C2Menu onAktion={onAktion} nurLesen={nurLesen} />}</div>;
  return blatt;
}
