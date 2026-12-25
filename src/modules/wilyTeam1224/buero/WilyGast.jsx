// « FRAG WILY » IM TEAM DES BÜROS · LA PORTE DE WILY (App.jsx, à côté de son tiroir ; clé team:wily_buero_1225, 25.12.2026).
//  Le même `AssistentFrage`, avec les mêmes portes, le même monde et les mêmes droits que la fenêtre du rond « W », dessiné dans la place que Team lui prête (platz.js).
//  Petit : il voyage avec la coque. Le chat (WilyBuero.jsx) et son habit ne se téléchargent qu'à l'ouverture.
import { Suspense, useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { faul } from "../../../components/FaulerBildschirm.jsx";
import { useWurzelMarke } from "../../gemeinsam/wurzelMarke.js";
import { wilyBueroAn } from "../schalter.js";
import { gastMelden, platz, platzAbo } from "./platz.js";

const WilyBuero = faul(() => import("./WilyBuero.jsx"));

/** Tant que le chat est ouvert, le rond « W » se tait (zeile.css) : un seul Wily à l'écran, et rien sur le champ. */
function Auf() { return <span hidden ref={useWurzelMarke("data-wily-team-auf", null, ".jt-tor")} />; }

function Gast({ wily }) {
  const p = useSyncExternalStore(platzAbo, platz, platz);
  useEffect(() => gastMelden(), []);
  return p.knoten ? <><Auf />{createPortal(<Suspense fallback={null}><WilyBuero wily={wily()} onZurueck={p.zurueck} /></Suspense>, p.knoten)}</> : null;
}
/** Clé éteinte : rien. */
export const WilyGast = ({ wily }) => (wilyBueroAn() ? <Gast wily={wily} /> : null);
