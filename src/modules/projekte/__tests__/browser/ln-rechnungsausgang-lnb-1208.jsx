/* eslint-disable react-refresh/only-export-components -- scène de banc, jamais servie en HMR */
// M3-LN (08.12) — scène : le bloc existant « Rechnungsausgang — monatlicher Import » tel que LN-Management › Rechnungen le
// monte pour lnb (clé ln:offenbach_signal_1208 AN), dans le cadre de App (.shell > main > .content), feuilles RÉELLES.
// DONNÉES INVENTÉES. ?theme=dark.
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { schriftAnwenden } from "../../../../lib/ui-schrift.js";
import RechnungsausgangImport from "../../../lohn/components/RechnungsausgangImport.jsx";

setDemo(true);
_readFromFuerBank({ "ln:offenbach_signal_1208": "an" });
const q = new URLSearchParams(location.search);
document.documentElement.dataset.theme = q.get("theme") === "dark" ? "dark" : "light";
document.documentElement.dataset.fs = "norm"; schriftAnwenden(document.documentElement, {});
const REG = { stand: "2026-12-01T08:00:00.000Z", rows: [{ nr: "RE-1", anr: "A-1", eingNetto: 100 }, { nr: "RE-2", anr: "A-2", eingNetto: 50 }] };
function Buehne() {
  return (
    <div className="shell"><aside className="side no-print" aria-hidden="true" /><main className="main"><div className="content">
      <div className="seg2 wrap ln-reiter"><button className="on">Rechnungen</button></div>
      <RechnungsausgangImport drole="lnb" rechnreg={REG} setRechnreg={() => {}} data={{ weeks: [] }} toast={() => {}} />
    </div></main></div>
  );
}
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
createRoot(document.getElementById("root")).render(<Buehne />);
