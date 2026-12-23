// C2-PS-INNEN-W3 · 22.12.2026 — dans la fiche d'un objet arrêté ou en attente d'un bâtiment : les gestes de la main unique (C2-UEBERNEHMEN,
// host/plan1222/hand). Sa clé AUS : rien de monté ni chargé. Le vrai écran reste au-dessus (order).
import { Suspense } from "react"; import { faul } from "../../../components/FaulerBildschirm.jsx";
import { handAn } from "./plan1222/hand/fenster.js";
import { handObjekt } from "../lesen/innen/modell1222/hilfeGesten.js";

const HandGesten = faul(() => import("./plan1222/hand/HandGesten.jsx"), { still: true });

export default function HandZusatz1222({ F }) {
  const o = handAn() ? handObjekt(F) : null;
  return o ? <div className="gb-hand" style={{ order: 1 }}><Suspense fallback={null}><HandGesten key={`${o.typ}:${o.id}`} objekt={o} /></Suspense></div> : null;
}
