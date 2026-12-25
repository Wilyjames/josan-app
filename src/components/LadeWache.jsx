// K4-MA-SPINNER · NOTFALL-HOTFIX Nr. 15 (30.10.2026) — un écran d'attente ne reste jamais sans porte.
// 25.12.2026 (Ordre du Chef) : pendant le démarrage, seulement le logo et « wird geladen ». Un réseau lent ne montre rien ;
// un réseau vraiment coupé montre un seul bouton calme, « Erneut versuchen ». La règle : lib/netzWeg1225.js.
// L'image d'attente (`children`) ne change pas et ne bouge pas : le bouton est posé en bas de l'écran.
import { useEffect, useState } from "react";
import { tt } from "../i18n.js";
import { ladeWacheText } from "../lib/ladeWache.js";
import { netzWache } from "../lib/netzWeg1225.js";
import { hartNeuLaden } from "../lib/hartNeuLaden.js";

const LEISE = { position: "absolute", width: 1, height: 1, margin: -1, padding: 0, border: 0, overflow: "hidden", clipPath: "inset(50%)", whiteSpace: "nowrap" };
const UNTEN = { position: "fixed", insetInline: 0, bottom: "max(40px, calc(env(safe-area-inset-bottom) + 24px))", zIndex: 8950, display: "flex", justifyContent: "center", padding: "0 24px", fontFamily: "var(--jf)", pointerEvents: "none" };
const KNOPF = { minHeight: 44, padding: "0 22px", borderRadius: 12, border: "1px solid rgba(212,188,133,.45)", background: "transparent", color: "#EFE6CE", fontFamily: "inherit", fontSize: "var(--fs-lg)", fontWeight: 600, cursor: "pointer", pointerEvents: "auto" };

/** `sofort` : la panne est déjà établie (l'écran d'avant a eu un refus). `onNochmal` / `wort` : le geste, sinon recharger. `kompakt` : dans un écran de l'app, sous le squelette. */
export default function LadeWache({ children = null, grund = null, sofort = false, onNochmal = null, wort = "Erneut versuchen", kompakt = false }) {
  const [weg, setWeg] = useState(false);
  useEffect(() => (sofort ? undefined : netzWache(setWeg)), [sofort]);
  return (<>
    {children}
    {sofort || weg ? <div data-anker="lade.wache" data-grund={grund || "netz"} style={kompakt ? { padding: "8px 16px 16px" } : UNTEN}>
      <span role="status" style={LEISE}>{tt(ladeWacheText(grund || "server"))}</span>
      <button type="button" className={kompakt ? "btn-ghost" : undefined} style={kompakt ? undefined : KNOPF} onClick={() => (typeof onNochmal === "function" ? onNochmal : hartNeuLaden)()}>{tt(wort)}</button>
    </div> : null}
  </>);
}
