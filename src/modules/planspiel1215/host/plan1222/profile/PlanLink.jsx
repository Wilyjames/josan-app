// PLANSPIEL · PLAN 1222 · profile/PlanLink.jsx — « Im Leitwerk zeigen » ouvre la ville sur le lieu de ce module. Le bouton est TOUT EN BAS de l'écran, sur une ligne :
// le haut des pages reste comme il est (ordre du Chef, 23.12., 23:05). L'écran est rendu après la bande : le bouton se tient donc derrière lui, et y reste quand l'écran change.
import { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { tt } from "../../../../../i18n.js";
import { zuSchirm } from "../../../../suche/ziel.js";
import { ZpAktion, Zp } from "../../../../zwillingRegler/premium/Teile.jsx";
import { planZielSetzen } from "./planZiel.js"; import { useBlockAktiv, useBlockTeil } from "../../../../gemeinsam/einBlock.js";

const Knopf = ({ view }) => <ZpAktion art="leise" data-geste="im-planspiel-zeigen" onClick={() => { planZielSetzen(`mod.${view}`); zuSchirm("mein_zwilling", ""); }}>{tt("Im Digitalen Zwilling zeigen")}</ZpAktion>;
/** seite:ein_block_1224 : le bouton est la dernière ligne du bloc unique. */
function ImBlock({ view }) { const el = useBlockTeil("planspiel.modul-link", { art: "zeigen" }); return el ? createPortal(<Zp><div data-anker="planspiel.modul-link"><Knopf view={view} /></div></Zp>, el) : null; }
export default function PlanLink({ view }) { return useBlockAktiv() ? <ImBlock view={view} /> : <Unten view={view} />; }
function Unten({ view }) {
  const ref = useRef(null), [platz, setPlatz] = useState(null);
  useLayoutEffect(() => {
    const seite = ref.current && ref.current.parentElement; if (!seite) return undefined;
    const p = seite.ownerDocument.createElement("div"), unten = () => { if (seite.lastElementChild !== p) seite.appendChild(p); };
    unten(); setPlatz(p); const w = new MutationObserver(unten); w.observe(seite, { childList: true });
    return () => { w.disconnect(); p.remove(); };
  }, []);
  return <><span ref={ref} hidden />{platz ? createPortal(<Zp><div className="no-print" data-anker="planspiel.modul-link" style={{ display: "flex", justifyContent: "center", margin: "1.5rem 0 .75rem" }}>
    <Knopf view={view} /></div></Zp>, platz) : null}</>;
}
