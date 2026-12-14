// ============================================================
//  Z1 / AUTO-LN (14.12.2026) — LE LN-AUTOPILOT DANS L'ÉCRAN DU LN-MANAGEMENT.
//  Sous les deux clés seulement (./schalter.js) ; AUS : le hook ne lit rien, ne lance rien, rend null.
//  Un passage à l'ouverture puis toutes les 10 minutes, un seul à la fois. Les écritures passent par la porte du
//  bouton (mgmt.lnAnfordern) : mêmes droits, mêmes cloches, même Verlauf qu'un clic.
// ============================================================
import { useCallback, useEffect, useRef, useState } from "react";
import { lnAutopilotAn } from "./schalter.js";
import { lnAutopilotLauf } from "./lauf.js";
import { lnAutopilotRegister } from "./register.js";
import { lnAnfrageNochOffen } from "../anfrageErinnern.js";

export const LAUF_TAKT_MS = 10 * 60 * 1000;

export function useLnAutopilot(mgmt, lnState) {
  const an = lnAutopilotAn();
  const [heute, setHeute] = useState(null);
  const ref = useRef({ mgmt, lnState });
  useEffect(() => { ref.current = { mgmt, lnState }; }, [mgmt, lnState]);
  const laeuft = useRef(false);
  const lauf = useCallback(async () => {
    if (!an || laeuft.current) return;
    const m = ref.current.mgmt;
    if (!m || !Array.isArray(m.boxen)) return;
    laeuft.current = true;
    try {
      const r = await lnAutopilotLauf({ boxen: m.boxen, anfragen: m.anfragen || [], register: lnAutopilotRegister,
        nochOffen: (a) => lnAnfrageNochOffen(a, ref.current.lnState), anfordern: (box) => m.lnAnfordern(box) });
      if (r.heute) setHeute(r.heute);
    } finally { laeuft.current = false; }
  }, [an]);
  useEffect(() => {
    if (!an) return undefined;
    lauf();
    const t = setInterval(lauf, LAUF_TAKT_MS);
    return () => clearInterval(t);
  }, [an, lauf]);
  const einspruch = useCallback(async (id, grund) => {
    const r = await lnAutopilotRegister.einspruch(id, grund);
    try { setHeute(await lnAutopilotRegister.heute()); } catch { /* la carte garde l'état d'avant */ }
    return r;
  }, []);
  return an ? { heute, einspruch, lauf } : null;
}
