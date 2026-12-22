// ?echt=1 : le VRAI catalogue (plan1222/regler) sur des lectures inventées et un petit serveur en mémoire.
// EINSTELLEN EINFACH 1222 · SCÈNE NAVIGATEUR : la vraie porte et la vraie ville, un catalogue INVENTÉ (_probe.js). ?p=<profil>
import { createRoot } from "react-dom/client";
import { css } from "../../../../../../../styles.js";
import { setDemo } from "../../../../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../../../../data/backendFlag.js";
import { mitPlanspiel } from "../../../../PlanspielTor.jsx";
import { probePorten } from "../../_probe.js";
import { probeWelt } from "../../_welt.js";
import { katalogAnlegen } from "../../montage.js";

const q = new URLSearchParams(location.search);
setDemo(true);
const karte = { "concept:planspiel_1215": "an", "fix:planspiel_keine_fakezahlen_1219": "an", "fix:planspiel_einstellen_erhalten_1219": "an", "planspiel:design_premium_1218": "an", ...(q.get("aus") ? {} : { "planspiel:plan_konzept_1222": "an" }) };
schalterLeserSetzen(() => karte); _readFromFuerBank(karte);
const st = document.createElement("style"); st.textContent = css + ".p22-platz{display:none!important}"; document.head.appendChild(st);
const PROFIL = q.get("p") || "chefin", porten = probePorten({ verzug: Number(q.get("verzug") || 120) });
window.E22 = porten;
window.PL_APP = { profil: PROFIL, leitung: PROFIL === "chefin" || PROFIL === "master", reglerPorten: porten };
const welt = q.get("echt") ? probeWelt() : null;
if (welt) { delete window.PL_APP.reglerPorten; katalogAnlegen(window.PL_APP, welt.R); window.E22 = welt; }
const Gestern = () => <section><h2>Mein digitaler Zwilling</h2></section>;
const laden = async () => (welt ? { ...structuredClone(welt.stadt()), meinZwilling: { schritte: [] } } : { soll: { soll: [], darf_regeln: true }, regler: { fristen: [], matrix: [], darf_regeln: true }, selbst: { global: 2, bereiche: [], darf: true }, meinZwilling: { schritte: [] } });
const Tor = mitPlanspiel(Gestern, { akteur: () => ({ name: "Person A", drole: PROFIL }), laden });
createRoot(document.getElementById("root")).render(<div className="app-bg"><main className="content" style={{ padding: innerWidth < 600 ? 4 : 24 }}><Tor /></main></div>);
