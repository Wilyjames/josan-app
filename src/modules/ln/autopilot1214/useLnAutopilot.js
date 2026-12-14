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
import { mehrleistungLauf } from "./mehrleistung.js";
import { nachtragTerrainAn, mehrleistungenDesProjekts, nachtragAusMehrleistung } from "../../projekte/nachtragTerrain.js";
import { rechteDienst } from "../../../lib/dienste.js";

export const LAUF_TAKT_MS = 10 * 60 * 1000;

/** Lot 2 : la Mehrleistung gemeldet → Nachtrag erfasst (sans montant), par la porte du bouton ; sous projekte:nachtrag_terrain_1208
 *  ET le droit « nachtrag » de la session (sinon rien : un autre profil, qui l'a, la prendra). */
async function mehrleistungenPassage(akteur) {
  const [{ nachtragTerrainRepository }, { projekteRepository }] = await Promise.all([
    import("../../projekte/nachtragTerrainRepository.js"), import("../../projekte/repository.js")]);
  return mehrleistungLauf({ mehrleistungen: await nachtragTerrainRepository.mehrleistungen(), projekte: await projekteRepository.liste(),
    desProjekts: mehrleistungenDesProjekts, register: lnAutopilotRegister,
    erfassen: async (m, p) => {
      const n = await projekteRepository.nachtragErfassen(nachtragAusMehrleistung(m, p.id), akteur);
      await nachtragTerrainRepository.mehrleistungUebernehmen(m.id, { nachtragId: n.id, nachtragNr: n.nr }, akteur);
      return n;
    } });
}

export function useLnAutopilot(mgmt, lnState, { akteur = null, drole = null } = {}) {
  const an = lnAutopilotAn();
  const [heute, setHeute] = useState(null);
  const ref = useRef({ mgmt, lnState, akteur, drole });
  useEffect(() => { ref.current = { mgmt, lnState, akteur, drole }; }, [mgmt, lnState, akteur, drole]);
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
      const { akteur: wer, drole: rolle } = ref.current;
      let darfNt = false;
      try { darfNt = nachtragTerrainAn() && rechteDienst.darf("nachtrag", rolle) === true; } catch { darfNt = false; }
      if (darfNt) {
        try { const m2 = await mehrleistungenPassage(wer); if (m2.ausgefuehrt || m2.entfallen) setHeute(await lnAutopilotRegister.heute()); } catch { /* le passage suivant reprend */ }
      }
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
