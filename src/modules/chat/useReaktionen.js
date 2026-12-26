// ============================================================
//  07.11.2026 · TEAM-CHAT ÉTAPE 4 — le crochet des réactions d'un fil.
//  Sans QueryClient : les bancs des fils rendent sans fournisseur. Un état
//  (lié à SON fil), une lecture au montage puis toutes les 30 s, et après
//  chaque geste (état optimiste, puis la vérité du serveur).
// ============================================================
import { useCallback, useEffect, useRef, useState } from "react"; import { useTabellenRuf } from "../../lib/useTabellenRunde.js";
import { reaktionenJeNachricht, meineReaktion, naechsteReaktion, reaktionAnwenden, REAKTION_LANG_MS, REAKTION_TAKT_MS } from "./reaktionen.js"; import { reaktionWarten, reaktionenMitWarten, mitWartender } from "./reaktionWarten.js"; import { useWartende } from "../../lib/wartelisteHook.js";   // MA-TELEFON 23.12

const LEER = Object.freeze([]);

/** Les réactions d'un fil. `stand` (nombre de messages) relit quand le fil bouge.
 *  Sans QueryClient (les bancs des fils rendent sans fournisseur) : un état, une
 *  lecture au montage et toutes les 30 s, et après chaque geste. */
// 08.11.2026 · B.ma2 · MJ-V4 (C.rel-dt) : team_reaktionen_lesen rend `meine` pour auth.uid(), donc pour le
// COMPTE CONNECTÉ, pas pour le profil vu. Sous `nurLesen` (vue empruntée), l'écran l'ignore (aucune puce
// « .an » / aria-pressed) et aucun geste ne part. Les comptes et les noms restent ceux du fil.
export function ohneEigenes(karte) {
  if (!(karte instanceof Map)) return karte;
  const m = new Map();
  for (const [id, liste] of karte) m.set(id, Array.isArray(liste) ? liste.map((r) => (r ? { ...r, meine: false } : r)) : liste);
  return m;
}

export function useReaktionen(konvId, { aus = false, stand = 0, ichName = "", onFehler = null, nurLesen = false, repo = reaktionenMitWarten } = {}) {
  const [stand_, setStand] = useState({ konvId: null, karte: null });   // la carte vaut pour SON fil seulement
  const roh = stand_.konvId === konvId ? stand_.karte : null;
  const karte = nurLesen ? ohneEigenes(roh) : roh;
  const [offen, setOffen] = useState(null);
  const timer = useRef(null);
  const lauf = useRef(0);
  const holen = useCallback(() => {
    // BA09-R1 (11.11) : un fil sans message n'a pas de réaction — et sa clé n'existe pas encore (1:1 neuf) :
    // la lecture tombait en 42501 (403 en console, toutes les 30 s). `stand` change au premier message : on lit alors.
    if (!konvId || aus || !stand) return Promise.resolve();
    const n = ++lauf.current;
    return repo.lesen(konvId)
      .then((z) => { if (n === lauf.current) setStand({ konvId, karte: reaktionenJeNachricht(z) }); })
      .catch(() => { /* fil illisible ou hors ligne : on garde ce qu'on a, le serveur reste juge */ });
  }, [konvId, aus, stand, repo]);
  useEffect(() => {
    if (!konvId || aus) return undefined;
    const t0 = setTimeout(holen, 0);
    const t = setInterval(holen, REAKTION_TAKT_MS);
    return () => { clearTimeout(t0); clearInterval(t); };
  }, [konvId, aus, stand, holen]); useTabellenRuf(/^team_reaktionen$/, holen, !!konvId && !aus);
  const wartend = useWartende(reaktionWarten, holen);   // une réaction est partie : la vérité du serveur
  const von = useCallback((id) => mitWartender((karte && karte.get(id)) || LEER, nurLesen ? null : wartend.find((e) => e.konvId === konvId && e.nachricht === id), ichName), [karte, wartend, konvId, nurLesen, ichName]);
  const waehlen = useCallback(async (id, emoji) => {
    setOffen(null);
    if (nurLesen) return;   // MJ-V4 : la vue empruntée ne réagit pas
    const alt = von(id);
    const neu = naechsteReaktion(meineReaktion(alt), emoji);
    setStand((st) => { const n = new Map(st.konvId === konvId && st.karte instanceof Map ? st.karte : []); n.set(id, reaktionAnwenden(alt, neu, ichName)); return { konvId, karte: n }; });
    try { await repo.setzen(konvId, id, neu); }
    catch (e) { if (onFehler) onFehler(String((e && e.message) || e)); }
    finally { holen(); }
  }, [konvId, von, ichName, onFehler, holen, repo, nurLesen]);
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
  const gesten = useCallback((id, gesperrt) => (aus || nurLesen || gesperrt || !id ? {} : {
    onContextMenu: (e) => { e.preventDefault(); setOffen(id); },
    onPointerDown: (e) => { if (e.pointerType === "mouse") return; halt(); timer.current = setTimeout(() => { timer.current = null; setOffen(id); }, REAKTION_LANG_MS); },
    onPointerUp: halt, onPointerLeave: halt, onPointerCancel: halt, onPointerMove: (e) => { if (Math.abs(e.movementX) + Math.abs(e.movementY) > 6) halt(); },
    onDoubleClick: () => waehlen(id, "👍"),
  }), [aus, nurLesen, waehlen]);
  return { von, offen, setOffen, waehlen, gesten, aus };
}

