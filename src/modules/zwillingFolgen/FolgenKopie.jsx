// ============================================================
//  24.12.2026 · T2 — « JOUR COPIÉ » : la même ligne, dans le bandeau « Wirkung dieser Änderung » (qui porte « Rückgängig »).
//  Elle ne parle que si la copie laisse des heures ouvertes, là où elle est posée ou ailleurs. Tout est besetzt, pas lu : rien, le bandeau d'hier.
// ============================================================
import { useEffect, useRef, useState } from "react";
import { imLeerlauf } from "../../lib/imLeerlauf.js";
import { FolgenZeile, rechteJetzt } from "./FolgenVorGeste.jsx";

export default function FolgenKopie({ stand, zellen, rechnen = null, darf = null }) {
  const [erg, setErg] = useState({ stand: null, s: null }), [auf, setAuf] = useState(false), lauf = useRef(0);
  useEffect(() => {
    if (!(darf ? darf() : rechteJetzt().lesen)) return undefined;
    const nr = ++lauf.current; let lebt = true;
    const halt = imLeerlauf(async () => {
      let s = null;
      try { s = await (rechnen || (await import("./rechnen.js")).kopieRechnen)({ woche: String(stand.tag), alt: stand.altWoche, neu: stand.neuWoche, zellen }); } catch (e) { console.warn("[folgen] Kopie nicht gerechnet", e); }
      if (lebt && nr === lauf.current) setErg({ stand, s });
    }, 1500);
    return () => { lebt = false; if (typeof halt === "function") halt(); };
  }, [stand, zellen, rechnen, darf]);
  const s = erg.stand === stand ? erg.s : null;
  return s && s.art === "folgen" ? <FolgenZeile sicht={s} geste="tag_kopiert" auf={auf} onAuf={() => setAuf(!auf)} /> : null;
}
