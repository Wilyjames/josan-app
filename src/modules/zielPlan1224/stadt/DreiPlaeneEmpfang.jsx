// ============================================================
//  ZIEL → PLAN · DANS LA VILLE (ZWILLING-SMART-4, 25.12.2026, clé zwilling:drei_plaene_stadt_1225) — « Neue Baustelle: Plan A, B oder C ».
//  La ville demande, l'app ouvre LA page « Ein Ziel, drei Pläne » (ZielPlanHost) au-dessus de la ville : un seul calcul, un seul « Ja », un seul « Rückgängig ».
//  Rien n'est calculé ni écrit par la page de la ville. Le droit de voir la ville est relu au clic ; celui d'écrire le plan, par ZielPlanHost et par le serveur.
//  Sombre comme la ville, quel que soit le thème de l'app (décision de COORD, 25.12.) : les couleurs de la maison se relisent sur la feuille elle-même.
//  <dialog> : passe devant le cadre, garde le focus ; Escape ferme, sauf pendant une écriture ; un résultat avec son « Rückgängig » attend sous la feuille fermée.
// ============================================================
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { tt } from "../../../i18n.js";
import { ZielPlanHost } from "../ZielPlanHost.jsx";
import { dreiPlaeneAnschliessen } from "./empfang.js";
import "./dreiPlaeneStadt.css";

export function DreiPlaeneBlatt({ offen = true, onZu, mitDossier = false, inhalt = <ZielPlanHost mitDossier={mitDossier} /> }) {
  const ref = useRef(null);
  useEffect(() => { const d = ref.current; if (!d) return; if (offen && !d.open) { if (d.showModal) d.showModal(); else d.setAttribute("open", ""); } else if (!offen && d.open && d.close) d.close(); }, [offen]);
  useEffect(() => { const d = ref.current; return () => { if (d && d.open && d.close) d.close(); }; }, []);
  const da = (q) => !!ref.current && !!ref.current.querySelector(q), zu = () => { if (!da("[data-ja]:disabled,[data-zurueck]:disabled")) onZu(da("[data-zurueck]")); };   // pendant une écriture : rien ne ferme
  return createPortal(
    <dialog ref={ref} className="zps-dialog" data-theme="dark" aria-label={tt("Ein Ziel, drei Pläne")} data-drei-plaene-stadt="" onCancel={(e) => { e.preventDefault(); zu(); }}>
      <header className="zps-kopf"><p>{tt(mitDossier ? "Offene Posten: Plan A, B oder C" : "Neue Baustelle: Plan A, B oder C")}</p><button type="button" className="v2e-knopf" data-klein="" data-zps-zu="" onClick={zu}>{tt("Schließen")}</button></header>
      <div className="zps-inhalt">{inhalt}</div>
    </dialog>, document.body);
}
export default function DreiPlaeneEmpfang() {
  const [was, setWas] = useState({ mitDossier: false, ziel: null, nr: 0 });
  const [stand, setStandBild] = useState(""), jetzt = useRef(""), setStand = (x) => { jetzt.current = x; setStandBild(x); };   // "" : rien · "auf" · "gemerkt" : fermée, mais un plan vient d'être écrit et son « Rückgängig » reste au même endroit
  useEffect(() => dreiPlaeneAnschliessen((d, ziel = null) => { const wartet = jetzt.current === "gemerkt"; if (!wartet && (ziel || !jetzt.current)) setWas((w) => ({ mitDossier: d === true, ziel, nr: w.nr + 1 })); setStand("auf"); return wartet ? "wartet" : "auf"; }), []);   // un « Rückgängig » qui attend garde sa feuille
  return stand ? <DreiPlaeneBlatt mitDossier={was.mitDossier} inhalt={<ZielPlanHost key={was.nr} mitDossier={was.mitDossier} ziel={was.ziel} />} offen={stand === "auf"} onZu={(merken) => setStand(merken ? "gemerkt" : "")} /> : null;
}
