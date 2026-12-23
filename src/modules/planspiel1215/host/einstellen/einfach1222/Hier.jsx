// ============================================================
//  EINSTELLEN EINFACH 1222 — <Hier orte={["abl.ersatz"]} /> : les réglages SUR PLACE, à poser dans n'importe quelle vue React du Planspiel.
//  Léger : sans la clé planspiel:plan_konzept_1222, rien n'est chargé ni dessiné. Une erreur du bloc n'éteint pas la vue autour.
// ============================================================
import { Component, Suspense } from "react"; import { faul } from "../../../../../components/FaulerBildschirm.jsx";
import { planKonzeptAn } from "../../plan1222/tor.js";

const OrtHier = faul(() => import("./OrtHier.jsx"), { still: true });
class Grenze extends Component {
  constructor(p) { super(p); this.state = { fehler: false }; }
  static getDerivedStateFromError() { return { fehler: true }; }
  componentDidCatch(e) { console.error(e); }
  render() { return this.state.fehler ? null : this.props.children; }
}
export function Hier({ orte, an, ...mehr }) {
  if (!planKonzeptAn(an) || !orte || !orte.length) return null;
  return <Grenze><Suspense fallback={null}><OrtHier orte={orte} {...mehr} /></Suspense></Grenze>;
}
