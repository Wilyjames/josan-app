// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » — LE CADRE (clé josan:wily_plattform_1224 ; chargé à la demande par index.js).
//  Un cadre AUTOUR de l'écran de Wily, rien dedans : `AssistentFrage` (`Feld`, donné par l'hôte) garde toute la conversation, le
//  micro, le « Ja » et le Rückgängig ; on lui retire seulement sa tête, sa barre d'onglets et son interrupteur KI (props de la
//  fenêtre S5 : ohneKopf, ohneReiter, ohneKi), et on tient son onglet de dehors (reiter, onReiter).
//   · racine `.wpl[data-wpl=<onglet>]` ; dans l'ordre : `Kopf` (barre et scène) · le champ et le contenu de Wily · `Inhalt`
//     (« Start », « Smart ») — sur l'onglet `smart`, `Inhalt` passe AVANT le champ. Les trois enfants ont une clé stable :
//     `AssistentFrage` n'est jamais remonté quand l'onglet change (le fil, le champ et la voix restent).
//   · onglet de départ : `start` ; `gespraech` si l'hôte arrive avec une question (`startText`) ; au retour, l'onglet quitté — zustand.js.
//   · « Stadt » n'est pas un état : c'est une porte (stadtTuer.js).
//  Aucun calcul ici, aucun nombre : les pièces lisent le monde par `ctx.welt()` et `ctx.fileWelt()`.
// ============================================================
import { useCallback, useEffect, useReducer } from "react";
import { ctxBauen } from "./ctx.js";
import { START } from "./reiter.js";
import { anfang, schritt } from "./zustand.js";
import { stadtTuer } from "./stadtTuer.js";
import Kopf from "./Kopf.jsx";
import Inhalt from "./Inhalt.jsx";

/* L'onglet quitté, le temps de cette ouverture de l'app (jamais sur l'appareil) : une nouvelle ouverture commence sur « Start ». */
let zuletzt = START;

export default function Plattform({ Feld, ...props }) {
  const [z, sag] = useReducer(schritt, props.startText, (text) => anfang(text, zuletzt));
  useEffect(() => { zuletzt = z.reiter; }, [z.reiter]);
  const onReiter = useCallback((id) => sag({ art: "reiter", id }), []);       // AssistentFrage change lui-même d'onglet : le cadre suit
  const onAntwort = useCallback((x) => sag({ art: "antwort", x }), []);
  const ctx = ctxBauen({ props, reiter: z.reiter, letzteAntwort: z.antwort,
    setReiter: (id) => { if (id === "stadt") stadtTuer(ctx); else onReiter(id); },
    stellen: (satz) => sag({ art: "frage", satz }) });
  const feld = <Feld key="wily" {...props} gross ohneKopf ohneReiter ohneKi reiter={z.reiter} onReiter={onReiter} startFrage={z.frage} onAntwort={onAntwort} />;
  const inhalt = <Inhalt key="inhalt" {...ctx} />;
  return (
    <div className="wpl" data-wpl={z.reiter}>
      {[<Kopf key="kopf" {...ctx} />, ...(z.reiter === "smart" ? [inhalt, feld] : [feld, inhalt])]}
    </div>
  );
}
