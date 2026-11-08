// ============================================================
//  07.11.2026 · B.ma2 · t-2 — le crochet des Umfragen d'un fil (chat MA).
//  Sans QueryClient : un état lié à SON fil, une lecture au montage, toutes
//  les 30 s, quand le fil bouge, et après chaque geste (optimiste, puis la
//  vérité du serveur). Le serveur juge ; un refus revient par onFehler.
// ============================================================
import { useCallback, useEffect, useRef, useState } from "react";
import { UMFRAGE_TAKT_MS, umfragenKarte, naechsteWahl, wahlAnwenden, umfragenRepository } from "./umfragen.js";

export function useUmfragen(konvId, { aus = false, stand = 0, ichName = "", onFehler = null, repo = umfragenRepository } = {}) {
  const [st, setSt] = useState({ konvId: null, karte: null });
  const lauf = useRef(0);
  const karte = st.konvId === konvId ? st.karte : null;
  const holen = useCallback(() => {
    if (!konvId || aus) return Promise.resolve();
    const n = ++lauf.current;
    return repo.lesen(konvId)
      .then((z) => { if (n === lauf.current) setSt({ konvId, karte: umfragenKarte(z) }); })
      .catch(() => { /* fil illisible ou hors ligne : la carte reste, le serveur juge */ });
  }, [konvId, aus, repo]);
  useEffect(() => {
    if (!konvId || aus) return undefined;
    const t0 = setTimeout(holen, 0);
    const t = setInterval(holen, UMFRAGE_TAKT_MS);
    return () => { clearTimeout(t0); clearInterval(t); };
  }, [konvId, aus, stand, holen]);
  const von = useCallback((id) => (karte && id ? karte.get(id) || null : null), [karte]);
  const waehlen = useCallback(async (id, index) => {
    const u = von(id);
    if (!u || u.geschlossen) return;
    const neu = naechsteWahl(u, index);
    setSt((s) => { const m = new Map(s.konvId === konvId && s.karte instanceof Map ? s.karte : []); m.set(id, wahlAnwenden(u, neu, ichName)); return { konvId, karte: m }; });
    try { await repo.abstimmen(id, neu); } catch (e) { if (onFehler) onFehler(e); } finally { holen(); }
  }, [konvId, von, ichName, onFehler, holen, repo]);
  const schliessen = useCallback(async (id) => {
    try { await repo.schliessen(id); } catch (e) { if (onFehler) onFehler(e); } finally { holen(); }
  }, [onFehler, holen, repo]);
  const anlegen = useCallback((id, u) => repo.anlegen(konvId, id, u).finally(() => { holen(); }), [konvId, holen, repo]);
  return { von, waehlen, schliessen, anlegen, holen, aus };
}
