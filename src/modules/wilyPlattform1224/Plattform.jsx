// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » — LE CADRE (clé josan:wily_plattform_1224 ; chargé à la demande par index.js).
//  Un cadre AUTOUR de l'écran de Wily, rien dedans : `AssistentFrage` (`Feld`, donné par l'hôte) garde toute la conversation, le
//  micro, le « Ja » et le Rückgängig ; on lui retire seulement sa tête, sa barre d'onglets et son interrupteur KI (props de la
//  fenêtre S5 : ohneKopf, ohneReiter, ohneKi), et on tient son onglet de dehors (reiter, onReiter).
//   · racine `.wpl[data-wpl=<onglet>]` ; dans l'ordre : `Kopf` (barre et scène) · le champ et le contenu de Wily · `Inhalt`
//     (« Start », « Smart », « Aufträge ») — sur `smart` et `auftraege`, `Inhalt` passe AVANT le champ. Les trois enfants ont une clé
//     stable : `AssistentFrage` n'est jamais remonté quand l'onglet change (le fil, le champ et la voix restent).
//   · « Aufträge » est aussi un onglet d'AssistentFrage : il reçoit un nom qu'il ne connaît pas, et ne montre que le champ (pas deux listes).
//   · onglet de départ : `start` ; `gespraech` si l'hôte arrive avec une question (`startText`) ; au retour, l'onglet quitté — zustand.js.
//   · `vorfeld` (index.js) : ce que la personne a écrit pendant que ce cadre arrivait.
//   · « Stadt » n'est pas un état : c'est une porte (stadtTuer.js).
//   · la fenêtre « Wily » des autres écrans (Lade.jsx) apprend d'ici que la plateforme est là, et peut lui laisser un Brief : la question à poser, ou
//     l'onglet à ouvrir ; il passe alors avant le texte que l'hôte avait (`startText`).
//  Aucun calcul ici, aucun nombre : les pièces lisent le monde par `ctx.welt()` et `ctx.fileWelt()`.
// ============================================================
import { useCallback, useEffect, useLayoutEffect, useReducer, useState } from "react";
import { useMinutenTakt } from "../../hooks/useMinutenTakt.js";
import { ctxBauen } from "./ctx.js";
import { START } from "./reiter.js";
import { anfang, briefLesen, briefWeg, plattformMelden, schritt } from "./zustand.js";
import { stadtTuer } from "./stadtTuer.js";
import Kopf from "./Kopf.jsx";
import Inhalt from "./Inhalt.jsx";

/* L'onglet quitté, le temps de cette ouverture de l'app (jamais sur l'appareil) : une nouvelle ouverture commence sur « Start ». */
let zuletzt = START;
const VOR_DEM_FELD = new Set(["smart", "auftraege"]), FREMD = "eigen";

export default function Plattform({ Feld, vorfeld = null, ...props }) {
  /* écrit pendant l'attente (teile/Warten.jsx) : une question envoyée se pose comme un Brief ; une phrase commencée reste dans le champ, le curseur aussi */
  const [vor] = useState(() => (vorfeld ? { ...vorfeld } : null)), [brief] = useState(() => briefLesen() || (vor && vor.gesendet && vor.text.trim() ? { text: vor.text.trim() } : vor && vor.frage ? { text: vor.frage } : null)), [z, sag] = useReducer(schritt, props.startText, (text) => anfang(text, zuletzt, brief));
  useLayoutEffect(() => plattformMelden(), []);
  useEffect(() => { briefWeg(); }, []);
  useEffect(() => { zuletzt = z.reiter; }, [z.reiter]);
  useEffect(() => {
    if (!vor || !vor.fokus) return undefined;
    let uhr = 0, noch = 20;   // le champ peut se poser un souffle après le cadre ; une personne qui est déjà allée ailleurs n'est pas ramenée
    const greifen = () => {
      const f = document.getElementById("assistent-eingabe"), wo = document.activeElement;
      if (wo && wo !== document.body && wo !== f) return;
      if (f) { f.focus({ preventScroll: true }); const n = f.value.length; f.setSelectionRange(n, n); } else if (noch-- > 0) uhr = setTimeout(greifen, 50);
    };
    greifen(); return () => clearTimeout(uhr);
  }, [vor]);
  useMinutenTakt();   // « Start » reste ouvert des heures : l'heure de `ctx` avance avec l'horloge (le salut, la date, l'âge d'une lecture, « Einspruch bis … »)
  const onReiter = useCallback((id) => sag({ art: "reiter", id }), []);       // AssistentFrage change lui-même d'onglet : le cadre suit
  const onAntwort = useCallback((x) => sag({ art: "antwort", x }), []);
  const ctx = ctxBauen({ props, reiter: z.reiter, letzteAntwort: z.antwort,
    setReiter: (id) => { if (id === "stadt") stadtTuer(ctx); else onReiter(id); },
    stellen: (satz, { entwurfId = null } = {}) => sag({ art: "frage", satz, entwurfId }) });
  const feld = <Feld key="wily" {...props} startText={brief ? (vor && vor.frage && !vor.gesendet ? vor.text : "") : props.startText || (vor ? vor.text : "")} gross ohneKopf ohneReiter ohneKi reiter={z.reiter === "auftraege" ? FREMD : z.reiter} onReiter={onReiter} startFrage={z.frage} onAntwort={onAntwort} />;
  const inhalt = <Inhalt key="inhalt" {...ctx} />;
  return (
    <div className="wpl" data-wpl={z.reiter}>
      {[<Kopf key="kopf" {...ctx} />, ...(VOR_DEM_FELD.has(z.reiter) ? [inhalt, feld] : [feld, inhalt])]}
    </div>
  );
}
