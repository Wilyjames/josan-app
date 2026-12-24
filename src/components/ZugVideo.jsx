// ============================================================
//  R3.5 · 28.10.2026 (perf (4)(c), coordination) — LA VIDÉO DU LOGIN NE
//  DISPUTE PLUS LE RÉSEAU AU DÉMARRAGE.
//  Staging 3.4 (Deploy, master et mitarbeiter) : `rail-bg.mp4` (1,77 Mo) se
//  chargeait pendant et APRÈS la connexion, en concurrence avec les lectures
//  du démarrage. Désormais :
//    · d'abord l'affiche seule (`rail-bg.jpg`) — aucun octet de vidéo ;
//    · la vidéo n'est posée qu'après `WARTE_MS` sur l'écran de connexion,
//      jamais en économie de données ni en mouvement réduit ;
//    · dès que la connexion part (`aus`), la vidéo est retirée : son
//      téléchargement s'arrête, le démarrage a le réseau pour lui.
// ============================================================
import { useEffect, useState } from "react";
import { zugRef } from "./zugVideoLoesen.js";
import { nachDemCode } from "../lib/codeUnterwegs.js";

export const WARTE_MS = 1500;

// R3.5.5 · EXT-27 · H1 : der Video-Abbruch beim Aushängen steht in zugVideoLoesen.js (Fast Refresh : hier nur die Komponente).

function sparsam() {
  try {
    if (typeof navigator !== "undefined" && navigator.connection && navigator.connection.saveData) return true;
    if (typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return true;
  } catch { /* navigateur ancien : la vidéo, comme avant */ }
  return false;
}

export default function ZugVideo({ aus = false, warteMs = WARTE_MS, className = "" }) {
  const [bereit, setBereit] = useState(false);
  useEffect(() => {
    if (aus || sparsam()) return undefined;
    let weg = false;
    const t = setTimeout(() => nachDemCode(() => { if (!weg) setBereit(true); }), warteMs);   // 24.12.2026 : l'app se charge pendant qu'on tape son mot de passe ; la vidéo (1,8 Mo) attend qu'elle soit là
    return () => { weg = true; clearTimeout(t); };
  }, [aus, warteMs]);
  if (aus || !bereit) return <img className={className} src="/rail-bg.jpg" alt="" aria-hidden="true" data-zug="poster" />;
  return (
    <video ref={zugRef} className={className} autoPlay muted loop playsInline preload="none" poster="/rail-bg.jpg" aria-hidden="true" data-zug="video">
      <source src="/rail-bg.mp4" type="video/mp4" />
    </video>
  );
}
