// ============================================================
//  K3/fn-datencenter : « ZIEL ZUORDNEN », LE PARCOURS ENTIER.
//  Sélecteur (l'humain choisit) -> plan fabriqué avec ce choix -> panneau du
//  plan, un oui par étape. Utilisé par le regard « Zu klären » et par la
//  fiche d'une pièce. Rien ne part au chargement ni au choix.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import ZielWahl from "./ZielWahl.jsx";
import DatencenterPlan from "./DatencenterPlan.jsx";
import { zuordnungsPlan } from "../zielWahl.js";
import { planSchrittAusfuehren } from "../planSchritt.js";

export default function DatencenterZuordnen({ stueck, kandidaten = [], akteur = null, drole = "", neuBerechnen = null, toast, onSchliessen }) {
  const [plan, setPlan] = useState(null);
  const [erledigt, setErledigt] = useState([]);
  const [laeuft, setLaeuft] = useState(false);
  if (!stueck) return null;
  const wahl = ({ zielKey, rolle }) => {
    const r = zuordnungsPlan({ stueck, kandidaten, zielKey, rolle });
    if (r.refus) { toast && toast(tt(r.refus), "warn"); return; }
    setPlan(r.plan); setErledigt([]);
  };
  const schritt = async (s) => {
    setLaeuft(true);
    const r = await planSchrittAusfuehren({ plan, schritt: s, von: akteur, drole, neuBerechnen });
    if (r.ausgefuehrt) setErledigt((l) => [...l, s.id]);
    if (r.text && toast) toast(r.text, r.ton);
    setLaeuft(false);
  };
  return (
    <div data-anker="datencenter.zuordnen">
      <ZielWahl stueck={stueck} kandidaten={kandidaten} onPlan={wahl} onSchliessen={onSchliessen} />
      {plan && <DatencenterPlan plan={plan} erledigt={erledigt} laeuft={laeuft} onSchritt={schritt} onSchliessen={() => setPlan(null)} />}
    </div>
  );
}
