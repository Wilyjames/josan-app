// ============================================================
//  10.11.2026 · HOTFIX le propriétaire (« que cette zone ressemble vraiment à WhatsApp en tout point… dans Team Dispo et Team
//  Mitarbeiter… pareil même en dark mode ») — le 🙂 à GAUCHE dans la pilule de saisie des fils Team du Mitarbeiter
//  (.mx-comp : Alle Mitarbeiter, fil d'équipe / de chantier, Disposition, groupe). Un clic ouvre une grille d'émojis au-dessus
//  de la saisie ; un émoji choisi s'ajoute au texte. Échap ou un toucher dehors la ferme. Rien n'est envoyé d'ici.
// ============================================================
import { useEffect, useRef, useState } from "react";
import { tt } from "../../../i18n.js";

const EMOJIS = ["👍", "🙏", "😊", "😂", "❤️", "👏", "🎉", "🎂", "🥳", "💪", "👌", "✅", "🔥", "😅", "😉", "🤝", "☀️", "🌧️", "🚧", "🚚", "⏰", "📍", "📞", "👷"];
const SMILE = "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 18.3a8.3 8.3 0 1 1 0-16.6 8.3 8.3 0 0 1 0 16.6ZM8.6 11a1.4 1.4 0 1 0 0-2.8 1.4 1.4 0 0 0 0 2.8Zm6.8 0a1.4 1.4 0 1 0 0-2.8 1.4 1.4 0 0 0 0 2.8ZM12 17.3c2.3 0 4.3-1.5 5-3.6H7c.7 2.1 2.7 3.6 5 3.6Z";

export default function WaEmoji({ onWahl, gesperrt = false }) {
  const [auf, setAuf] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!auf) return undefined;
    const taste = (e) => { if (e.key === "Escape") setAuf(false); };
    const dehors = (e) => { const el = ref.current; if (el && e.target && !el.contains(e.target)) setAuf(false); };
    window.addEventListener("keydown", taste); document.addEventListener("pointerdown", dehors, true);
    return () => { window.removeEventListener("keydown", taste); document.removeEventListener("pointerdown", dehors, true); };
  }, [auf]);
  return (
    <span className="mx-wa-emo-w" ref={ref}>
      <button type="button" className="mx-ib0 mx-wa-emo" aria-label={tt("Emoji")} title={gesperrt ? tt("Nur lesen") : tt("Emoji")} aria-expanded={auf}
        disabled={gesperrt} onClick={() => setAuf((x) => !x)} data-anker="team.ma.emoji">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d={SMILE} /></svg></button>
      {auf && <span className="mx-wa-emopop" role="menu" aria-label={tt("Emoji")}>
        {EMOJIS.map((x) => <button key={x} type="button" role="menuitem" onClick={() => { setAuf(false); if (typeof onWahl === "function") onWahl(x); }}>{x}</button>)}
      </span>}
    </span>);
}
