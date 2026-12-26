// ============================================================
//  07.11.2026 · B.ma2 · t-4 — le crochet des Termine d'un fil (chat MA).
//  Même forme que useUmfragen : un état lié à SON fil, une lecture au montage,
//  toutes les 30 s, quand le fil bouge, et après chaque geste (optimiste puis
//  la vérité du serveur). Le serveur juge ; un refus revient par onFehler.
// ============================================================
import { useCallback, useEffect, useRef, useState } from "react"; import { useTabellenRuf } from "../../lib/useTabellenRunde.js";
import { TERMIN_TAKT_MS, termineKarte, zusageAnwenden, termineRepository } from "./termine.js";

// 08.11.2026 · MJ-V3 (C.rel-dt is3x) : sous `nurLesen` (vue empruntée), « meine » et « eigene » viennent
// du COMPTE CONNECTÉ, pas du profil vu : l'écran les ignore (pas de « Zugesagt ✓ », pas de « Termin
// absagen »), et aucun geste ne part. Le nombre de Zusagen et les noms restent ceux du fil.
export function ohneEigenes(karte) {
  if (!(karte instanceof Map)) return karte;
  const m = new Map();
  for (const [id, t] of karte) m.set(id, t ? { ...t, meine: false, eigene: false } : t);
  return m;
}

export function useTermine(konvId, { aus = false, stand = 0, ichName = "", onFehler = null, repo = termineRepository, nurLesen = false } = {}) {
  const [st, setSt] = useState({ konvId: null, karte: null });
  const lauf = useRef(0);
  const roh = st.konvId === konvId ? st.karte : null;
  const karte = nurLesen ? ohneEigenes(roh) : roh;
  const holen = useCallback(() => {
    if (!konvId || aus) return Promise.resolve();
    const n = ++lauf.current;
    return repo.lesen(konvId)
      .then((z) => { if (n === lauf.current) setSt({ konvId, karte: termineKarte(z) }); })
      .catch(() => { /* fil illisible ou hors ligne : la carte reste, le serveur juge */ });
  }, [konvId, aus, repo]);
  useEffect(() => {
    if (!konvId || aus) return undefined;
    const t0 = setTimeout(holen, 0);
    const t = setInterval(holen, TERMIN_TAKT_MS);
    return () => { clearTimeout(t0); clearInterval(t); };
  }, [konvId, aus, stand, holen]); useTabellenRuf(/^ma_chat_termin/, holen, !!konvId && !aus);
  const von = useCallback((id) => (karte && id ? karte.get(id) || null : null), [karte]);
  const zusagen = useCallback(async (id) => {
    const t = von(id);
    if (nurLesen || !t || t.abgesagt) return;
    const ja = !t.meine;
    setSt((s) => { const m = new Map(s.konvId === konvId && s.karte instanceof Map ? s.karte : []); m.set(id, zusageAnwenden(t, ja, ichName)); return { konvId, karte: m }; });
    try { await repo.zusagen(id, ja); } catch (e) { if (onFehler) onFehler(e); } finally { holen(); }
  }, [konvId, von, ichName, onFehler, holen, repo, nurLesen]);
  const absagen = useCallback(async (id) => {
    if (nurLesen) return;
    try { await repo.absagen(id); } catch (e) { if (onFehler) onFehler(e); } finally { holen(); }
  }, [onFehler, holen, repo, nurLesen]);
  const anlegen = useCallback((id, t) => repo.anlegen(konvId, id, t).finally(() => { holen(); }), [konvId, holen, repo]);
  return { von, zusagen, absagen, anlegen, holen, aus };
}
