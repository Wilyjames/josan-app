// ============================================================
//  24.12.2026 · T2 — DIE FOLGEN VOR JEDER GESTE · « MATERIAL AUSGEBEN » : la même ligne calme, sous le formulaire de sortie.
//  Elle dit si, après cette sortie, une Schicht du jour n'a plus assez de cet article (material.js : le stock et le juge de la maison).
//  Le bouton de la sortie n'attend jamais cette ligne ; rien n'est écrit. Pas lu, article ou quantité vides : silence.
// ============================================================
import { useEffect, useRef, useState } from "react";
import { imLeerlauf } from "../../lib/imLeerlauf.js";
import { FolgenZeile } from "./FolgenVorGeste.jsx";

export default function FolgenMaterial({ daten, rechnen = null }) {
  const d = daten || {}, k = d.artikelId && Number(String(d.menge).replace(",", ".")) > 0 && d.baustelle && d.datum ? [d.artikelId, d.menge, d.baustelle, d.datum].join("|") : "";
  const [erg, setErg] = useState({ k: "", s: null }), [auf, setAuf] = useState(false), lauf = useRef(0);
  useEffect(() => {
    if (!k) return undefined;
    const nr = ++lauf.current; let lebt = true;
    const halt = imLeerlauf(async () => {
      try {
        const f = rechnen || (await import("./rechnen.js")).materialRechnen, s = await f({ artikelId: d.artikelId, menge: d.menge, baustelle: d.baustelle, datum: d.datum });
        if (lebt && nr === lauf.current) setErg({ k, s: s || null });
      } catch (e) { console.warn("[folgen] Material nicht gerechnet", e); if (lebt && nr === lauf.current) setErg({ k, s: null }); }
    }, 1500);
    return () => { lebt = false; if (typeof halt === "function") halt(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [k, rechnen]);
  const s = k && erg.k === k ? erg.s : null;
  if (!s) return null;
  return <div style={{ gridColumn: "1 / -1" }}><FolgenZeile sicht={s} geste="material_ausgabe" auf={auf} onAuf={() => setAuf(!auf)} /></div>;   // le formulaire de sortie est une grille : la ligne prend toute la largeur
}
