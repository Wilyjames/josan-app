// HOTFIX hotfix:leitstand_schnell_1214 — scène de chrono : le Leitstand monté (Lage de la GF), welt à l'échelle de la prod
// (inventée). ?an=1 : clé AN. window.__chrono() : { erst, neu } en ms — premier rendu avec les données, puis un re-rendu de
// l'hôte qui redonne la MÊME liste de cas dans un nouveau tableau (ce que fait la Lage). DONNÉES INVENTÉES.
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { css } from "../../../../../../styles.js";
import { setDemo } from "../../../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../../../data/backendFlag.js";
import { setDurchfuehrung } from "../../../../../../lib/woche.js";
import Leitstand from "../../../Leitstand.jsx";
import { welt, KARTE } from "../welt.js";

const q = new URLSearchParams(location.search);
setDemo(true);
const karte = { ...KARTE, ...(q.get("an") === "1" ? { "hotfix:leitstand_schnell_1214": "an" } : {}) };
schalterLeserSetzen(() => karte); _readFromFuerBank(karte);
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
const W = welt({ heute: "2026-12-14" }); setDurchfuehrung(W.D);
let bereit; const gelesen = new Promise((r) => { bereit = r; });
const lesen = async () => { bereit(); return W.daten; };
const root = createRoot(document.getElementById("root"));
const zeig = (n) => <main className="content" data-n={n}><Leitstand faelle={W.faelle.slice()} heute="2026-12-14" drole="chefin" darf lesen={lesen} /></main>;
window.__chrono = async () => {
  flushSync(() => root.render(zeig(0)));
  await gelesen;
  const t0 = performance.now();
  await new Promise((r) => { const o = new MutationObserver(() => { if (document.querySelector("[data-anker='zwilling.leitstand'] h2, .zpl h2, [data-anker='zwilling.leitstand']") && !document.querySelector("[aria-busy='true']")) { o.disconnect(); r(); } }); o.observe(document.body, { subtree: true, childList: true }); setTimeout(() => { o.disconnect(); r(); }, 20000); });
  const erst = performance.now() - t0;
  const neu = [];
  for (let i = 1; i <= 5; i++) { const t = performance.now(); flushSync(() => root.render(zeig(i))); neu.push(performance.now() - t); }
  neu.sort((a, b) => a - b);
  return { erst: Math.round(erst), neu: Math.round(neu[2]), html: document.getElementById("root").innerHTML.length };
};
