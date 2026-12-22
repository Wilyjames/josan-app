// PLANSPIEL · PLAN 1222 · profile/PlanLink.jsx — sous la bande Zwilling d'un écran : « Im Planspiel zeigen » ouvre la ville sur le lieu de ce module.
import { tt } from "../../../../../i18n.js";
import { zuSchirm } from "../../../../suche/ziel.js";
import { ZpAktion, Zp } from "../../../../zwillingRegler/premium/Teile.jsx";
import { planZielSetzen } from "./planZiel.js";

export default function PlanLink({ view }) {
  return <Zp><div className="no-print" data-anker="planspiel.modul-link" style={{ display: "flex", justifyContent: "flex-end", margin: "0 0 .75rem" }}>
    <ZpAktion art="leise" data-geste="im-planspiel-zeigen" onClick={() => { planZielSetzen(`mod.${view}`); zuSchirm("mein_zwilling", ""); }}>{tt("Im Planspiel zeigen")}</ZpAktion></div></Zp>;
}
