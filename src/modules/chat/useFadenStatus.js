// ============================================================
//  07.11.2026 · B.ma2 · t-1 — le crochet des statuts d'un fil (chat MA).
//  Sans QueryClient (les bancs des fils rendent sans fournisseur) : un état lié
//  à SON fil, une lecture au montage puis chaque minute. Le serveur juge.
// ============================================================
import { useCallback, useEffect, useRef, useState } from "react"; import { useTabellenRuf } from "../../lib/useTabellenRunde.js";
import { STATUS_TAKT_MS, statusKarte, statusRepository } from "./status.js";

/** Les statuts des auteurs d'un fil : Map maId → statut. */
export function useFadenStatus(konvId, { aus = false, stand = 0, repo = statusRepository } = {}) {
  const [st, setSt] = useState({ konvId: null, karte: null });
  const lauf = useRef(0);
  const holen = useCallback(() => {
    if (!konvId || aus) return Promise.resolve();
    const n = ++lauf.current;
    return repo.lesen(konvId)
      .then((z) => { if (n === lauf.current) setSt({ konvId, karte: statusKarte(z) }); })
      .catch(() => { /* fil illisible ou hors ligne : pas de puce, le serveur reste juge */ });
  }, [konvId, aus, repo]);
  useEffect(() => {
    if (!konvId || aus) return undefined;
    const t0 = setTimeout(holen, 0);
    const t = setInterval(holen, STATUS_TAKT_MS);
    return () => { clearTimeout(t0); clearInterval(t); };
  }, [konvId, aus, stand, holen]); useTabellenRuf(/^ma_chat_status$/, holen, !!konvId && !aus);
  const karte = st.konvId === konvId ? st.karte : null;
  return useCallback((maId) => (karte && maId ? karte.get(String(maId)) || null : null), [karte]);
}

