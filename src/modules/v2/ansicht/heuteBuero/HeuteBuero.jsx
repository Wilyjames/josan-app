// ============================================================
//  V2 · HEUTE BÜRO · HeuteBuero.jsx (K-HEUTE-BUERO, décision D9, 19.12.2026) — Josan parle le premier sur l'accueil du bureau.
//  Modèle : josan.ma_heute (modules/assistent/maHeute.js) côté Mitarbeiter ; son chemin passe par AssistentFrage (épinglé),
//  donc ici un point d'entrée voisin : l'accueil Lage (smart/components/Lage.jsx, ligne existante complétée + import en bas).
//  « 3 Schichten heute offen · 2 Anträge warten » — comptes réels (zaehlen.js) ; « nicht gelesen » si une source manque.
//  Profils : chefin, master, einsatzleiter (Disposition). Tout autre profil, et le Mitarbeiter (qui n'a pas cet accueil) : rien.
//  Clé concept:v2_heute_buero_1219 AUS, ou concept:v2_echte_daten_1217 AUS : `heuteBueroDazu` rend l'élément TEL QUEL
//  (même objet) — aucun hook, aucun calcul, l'accueil est identique à l'octet. Rien n'est écrit ni envoyé.
// ============================================================
import { useMemo } from "react"; import { useLadephase } from "../../../../lib/ladephase.js";   // 23.12. : au démarrage « wird geladen », pas « nicht gelesen »
import { tt } from "../../../../i18n.js";
import { heuteBueroAn } from "./schalter.js";
import { useAppStand, heuteIso } from "../../anschluss/QuellenBand.jsx";
import { useLeser } from "../../anschluss/leserHook.js";
import { v2LageFuerLeser } from "../../anschluss/lageTor.js"; import { useLaufRuhig } from "../../anschluss/laufRuhig1223.js";   // perf:app_tempo_1223 : le calcul au Worker (AUS : l'état tel quel)
import { antraegeDerSeite, fuerProfil, offeneSchichtenHeute, offeneSchichtenPlan, wartendeAntraege, heuteBueroTeile } from "./zaehlen.js";
import { useNachZahlen } from "../../../../hooks/useNachZahlen.js"; import { lageDesktopStilDazu } from "../lage/desktop1221.jsx";   // C2-LAGE-DESKTOP (css:v2_lage_desktop_1221, AUS : null)

/** La vue (pure pour les bancs). */
export function HeuteBueroAnsicht({ schichten = null, antraege = null, laedt = false }) {
  const teile = heuteBueroTeile({ schichten, antraege, laedt });
  return (
    <p className="sx-satz" role="status" data-anker="lage.heute.buero">
      <b>Wily</b>: {teile.map((t, i) => <span key={t.key} data-heute-buero={t.key} data-gelesen={t.zahl == null ? "nein" : "ja"}>{i ? " · " : ""}{t.zahl == null ? tt(t.text) : <><b>{t.zahl}</b> {tt(t.text)}</>}</span>)}
    </p>
  );
}

/** Les comptes réels du jour, par les lecteurs existants. */
export function HeuteBuero({ zeilen = null } = {}) {
  const stand = useAppStand();
  const leser = useLeser();
  const heute = heuteIso(), dran = useNachZahlen(); const ruhig = useLaufRuhig(dran ? stand : null, heute);   // perf:app_tempo_1223 : la phrase se compte après les chiffres, au Worker (AUS : tout de suite, ici)
  const laedt = useLadephase() || !dran || (!!stand && !ruhig);   // jusque-là « wird geladen », jamais « nicht gelesen »
  const schichten = useMemo(() => { if (!ruhig || !dran) return null; try { const n = offeneSchichtenHeute(v2LageFuerLeser(ruhig, { heute, leser }), heute), uhr = new Date(); return n == null ? null : offeneSchichtenPlan(ruhig.weeks, heute, uhr.getHours() * 60 + uhr.getMinutes()) ?? n; } catch { return null; } }, [ruhig, leser, heute, dran]);
  const derSeite = antraegeDerSeite(zeilen);
  const antraege = useMemo(() => { try { const n = wartendeAntraege(stand, leser); return n == null || derSeite === undefined ? n : derSeite; } catch { return null; } }, [stand, leser, derSeite]);
  return <HeuteBueroAnsicht schichten={schichten} antraege={antraege} laedt={laedt} />;
}

/** La porte de l'hôte : AUS ou profil hors liste → l'élément reçu, tel quel (même objet). */
export function heuteBueroDazu(drole, el, zeilen = null) {
  if (!heuteBueroAn() || !fuerProfil(drole)) return el;
  const desktop = lageDesktopStilDazu();   // C2-LAGE-DESKTOP : css:v2_lage_desktop_1221 (AUS : null → l'arbre d'hier, tel quel)
  return desktop ? <>{desktop}<HeuteBuero zeilen={zeilen} />{el}</> : <><HeuteBuero zeilen={zeilen} />{el}</>;
}
