// ============================================================
//  07.11.2026 · TEAM-CHAT ÉTAPE 4 — le crochet des réactions d'un fil.
//  Sans QueryClient : les bancs des fils rendent sans fournisseur. Un état
//  (lié à SON fil), une lecture au montage puis toutes les 30 s, et après
//  chaque geste (état optimiste, puis la vérité du serveur).
// ============================================================
import { useCallback, useEffect, useRef, useState } from "react";
import { reaktionenJeNachricht, meineReaktion, naechsteReaktion, reaktionAnwenden, reaktionenRepository, REAKTION_LANG_MS, REAKTION_TAKT_MS } from "./reaktionen.js";

const LEER = Object.freeze([]);

/** Les réactions d'un fil. `stand` (nombre de messages) relit quand le fil bouge.
 *  Sans QueryClient (les bancs des fils rendent sans fournisseur) : un état, une
 *  lecture au montage et toutes les 30 s, et après chaque geste. */
export function useReaktionen(konvId, { aus = false, stand = 0, ichName = "", onFehler = null } = {}) {
  const [stand_, setStand] = useState({ konvId: null, karte: null });   // la carte vaut pour SON fil seulement
  const karte = stand_.konvId === konvId ? stand_.karte : null;
  const [offen, setOffen] = useState(null);
  const timer = useRef(null);
  const lauf = useRef(0);
  const holen = useCallback(() => {
    if (!konvId || aus) return Promise.resolve();
    const n = ++lauf.current;
    return reaktionenRepository.lesen(konvId)
      .then((z) => { if (n === lauf.current) setStand({ konvId, karte: reaktionenJeNachricht(z) }); })
      .catch(() => { /* fil illisible ou hors ligne : on garde ce qu'on a, le serveur reste juge */ });
  }, [konvId, aus]);
  useEffect(() => {
    if (!konvId || aus) return undefined;
    const t0 = setTimeout(holen, 0);
    const t = setInterval(holen, REAKTION_TAKT_MS);
    return () => { clearTimeout(t0); clearInterval(t); };
  }, [konvId, aus, stand, holen]);
  const von = useCallback((id) => (karte && karte.get(id)) || LEER, [karte]);
  const waehlen = useCallback(async (id, emoji) => {
    setOffen(null);
    const alt = von(id);
    const neu = naechsteReaktion(meineReaktion(alt), emoji);
    setStand((st) => { const n = new Map(st.konvId === konvId && st.karte instanceof Map ? st.karte : []); n.set(id, reaktionAnwenden(alt, neu, ichName)); return { konvId, karte: n }; });
    try { await reaktionenRepository.setzen(konvId, id, neu); }
    catch (e) { if (onFehler) onFehler(String((e && e.message) || e)); }
    finally { holen(); }
  }, [konvId, von, ichName, onFehler, holen]);
  // La barre est une coque fixe : un toucher ailleurs, ou Échap, la ferme.
  useEffect(() => {
    if (!offen) return undefined;
    const weg = (e) => { if (!(e.target && e.target.closest && e.target.closest(".rk-leiste"))) setOffen(null); };
    const esc = (e) => { if (e.key === "Escape") setOffen(null); };
    document.addEventListener("pointerdown", weg, true);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", weg, true); document.removeEventListener("keydown", esc); };
  }, [offen]);
  const halt = () => { if (timer.current) { clearTimeout(timer.current); timer.current = null; } };
  useEffect(() => halt, []);
  /** Les gestes à poser sur la bulle ; rien quand le fil ne se touche pas. */
  const gesten = useCallback((id, gesperrt) => (aus || gesperrt || !id ? {} : {
    onContextMenu: (e) => { e.preventDefault(); setOffen(id); },
    onPointerDown: (e) => { if (e.pointerType === "mouse") return; halt(); timer.current = setTimeout(() => { timer.current = null; setOffen(id); }, REAKTION_LANG_MS); },
    onPointerUp: halt, onPointerLeave: halt, onPointerCancel: halt, onPointerMove: (e) => { if (Math.abs(e.movementX) + Math.abs(e.movementY) > 6) halt(); },
    onDoubleClick: () => waehlen(id, "👍"),
  }), [aus, waehlen]);
  return { von, offen, setOffen, waehlen, gesten, aus };
}

