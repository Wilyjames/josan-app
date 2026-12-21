// Z1 · HOTFIX 4 (13.12.2026) — le Befund des tuiles du Cockpit (clé zwilling:digzw_premium_1213) : les MÊMES lectures que
// UngedecktKachel et FristenWoche (le même cache de requêtes), pour replier ce qui n'a rien à dire.
import { useVertretungsplan } from "./hooks.js";
import { useFristenWoche } from "./fristenHooks.js";
import { wochenAnfang } from "./fristen.js";
import { planProjizieren, ungedecktJeFunktion } from "./vertretungQuelle.js";
import { tagesberichtVertretungAn, tagesberichtFristenAn, tagesberichtUngedecktKachelAn } from "./schalter.js";
import { planZeitraum } from "./components/Vertretungsplan.jsx";

const sicher = (f) => { try { return f() === true; } catch { return false; } };

/** Le Befund des tuiles du Cockpit : { ungedeckt: bool|null, fristen: bool|null } (null = pas lu : on la montre). */
export function useCockpitBefund(heute) {
  const vertrAn = sicher(tagesberichtVertretungAn) && sicher(tagesberichtUngedecktKachelAn);
  const { von, bis } = planZeitraum(heute);
  const vp = useVertretungsplan(von, bis, { an: vertrAn });
  const fristAn = sicher(tagesberichtFristenAn);
  const fw = useFristenWoche(wochenAnfang(heute), { an: fristAn });
  const u = vertrAn && vp.plan && !vp.fehler ? ungedecktJeFunktion(planProjizieren(vp.plan, { heute }), heute) : null;
  return {
    ungedeckt: u ? (u.heute > 0 || u.woche > 0) : null,
    fristen: fristAn && fw.daten && !fw.fehler ? (fw.daten.funktionen || []).some((f) => (f.termine || []).length) : null,
  };
}

