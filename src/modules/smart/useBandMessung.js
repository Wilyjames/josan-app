// S5-LAGE · 23.12.2026 — la mesure du §12, branchée sur la coque (règles : bandMessung.js). Clé éteinte : rien.
import { useAnsichtQuellen } from "../../lib/leseAbgelehnt.js";
import { useEffect, useRef, useState } from "react";
import { bandMessungNeu, messungSaetze, ERSTES_MS, PAKET_MS } from "./bandMessung.js";

let M = null;
async function rpc(name, args) {
  const { supabase } = await import("../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw error;
  return data;
}
export const bandMessung = () => (M ||= bandMessungNeu({ rpc, speicher: () => { try { return globalThis.localStorage; } catch { return null; } } }));

/** Appelle `melden(saetze)` quand le bloc est vraiment à l'écran, pas quand il est seulement posé en bas de page. */
export function useGesehen(saetze, melden) {
  const ref = useRef(null), jetzt = useRef(null), ids = saetze ? saetze.map((x) => x.id).join("|") : "";
  useEffect(() => { jetzt.current = { saetze, melden }; });
  useEffect(() => {
    const el = ref.current; if (!el || !ids || !jetzt.current.melden || typeof IntersectionObserver !== "function") return undefined;
    const io = new IntersectionObserver((l) => { if (l.some((x) => x.isIntersecting)) { io.disconnect(); const { saetze: a, melden: m } = jetzt.current; if (m && a) m(a); } }, { threshold: 0.5 });
    io.observe(el); return () => io.disconnect();
  }, [ids]);
  return ref;
}

/** La bande de l'écran ouvert, la liste vivante, le tiroir ouvert ; rend les portes des gestes. */
export function useBandMessung({ an, drole, view, band, liste, tiroir = false }) {
  useAnsichtQuellen(view);   // MA-1 24.12 : la coque du bureau passe ici avec sa vue ; un refus de lecture de cette vue se dit, avec ou sans mesure (`an`)
  const gelesen = !!(band && band.gelesen), ids = gelesen ? (band.saetze || []).map((x) => x.id).join("|") : "", jetzt = useRef(null);
  useEffect(() => { jetzt.current = { band }; });
  useEffect(() => { if (an && gelesen) bandMessung().schirm(drole, view, jetzt.current.band); }, [an, gelesen, drole, view]);
  useEffect(() => { if (an && tiroir && ids) bandMessung().gesehen(drole, view, jetzt.current.band.saetze); }, [an, tiroir, ids, drole, view]);
  useEffect(() => { if (an) bandMessung().abgleichen(drole, liste); }, [an, drole, liste]);
  useEffect(() => {
    if (!an) return undefined;
    const senden = () => { bandMessung().senden(); }, erst = setTimeout(senden, ERSTES_MS), t = setInterval(senden, PAKET_MS);
    return () => { clearTimeout(erst); clearInterval(t); };
  }, [an]);
  return {
    onGesehen: an ? (saetze) => bandMessung().gesehen(drole, view, saetze) : null,
    geste: an ? (satz, g) => bandMessung().geste(drole, view, satz, g) : () => {},
  };
}

/** Le résumé des 28 derniers jours, lu quand on ouvre le bloc. undefined = pas encore demandé ou en route, null = pas lu. */
export function useMessung(an) {
  const [m, setM] = useState(undefined);
  useEffect(() => {
    if (!an) return undefined;
    let da = true; rpc("josan_band_messung", { p_tage: 28 }).then((x) => { if (da) setM(messungSaetze(x)); }, () => { if (da) setM(null); });
    return () => { da = false; };
  }, [an]);
  return m;
}
