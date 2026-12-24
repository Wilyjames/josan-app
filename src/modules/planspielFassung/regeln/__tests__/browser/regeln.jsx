// REGELN (L1) · SCÈNE NAVIGATEUR : la vraie page du Planspiel dans son cadre, la vraie oreille de l'app, un serveur INVENTÉ en mémoire (_welt.js).
import { createRoot } from "react-dom/client";
import { css } from "../../../../../styles.js";
import { probeWelt } from "../../../../planspiel1215/host/einstellen/einfach1222/_welt.js";
import EinstellenEmpfang from "../../EinstellenEmpfang.jsx";
import { vorbereiten } from "../../vorbereiten.js";

const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
const welt = probeWelt(), profil = new URLSearchParams(location.search).get("p") || "chefin"; window.WELT = welt; window.POST = [];
window.addEventListener("message", (e) => { if (e.origin === location.origin) window.POST.push(e.data); });
window.schick = (m) => document.getElementById("r").contentWindow.postMessage({ von: "josan-app", ...m }, location.origin);
const laden = (wahl) => vorbereiten(wahl, { R: welt.R, profil });
createRoot(document.getElementById("root")).render(<><EinstellenEmpfang laden={laden} /><iframe id="r" title="Digitaler Zwilling" src="/planspiel-fassung/direkt.html" /></>);
