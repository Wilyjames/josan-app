// 05.11.2026 · URGENT — la garde de démarrage d'AuthGate, en crochet : l'écran
// rendu par AuthGate reste l'élément de l'app tel quel (les bancs le lisent),
// la garde vit à côté. La règle et son pourquoi : lib/startWache.js.
import { useEffect, useRef } from "react";
import { START_WACHE_MS, startWacheEntscheid, bootSichtbar, sitzungAbgelaufen, hilfeZeigen } from "../lib/startWache.js"; import { schalterAnGemerkt } from "../data/backendFlag.js";

export function useStartWache({ session = null, aktiv = false, notausgang = null, onZurAnmeldung = null, onAbmelden = null, ms = START_WACHE_MS } = {}) {
  const entschieden = useRef(null);   // le jeton pour lequel la garde a déjà tranché
  const rufe = useRef({});
  useEffect(() => { rufe.current = { session, notausgang, onZurAnmeldung, onAbmelden }; });   // REV-COMPONENTS 6 = mod-components 13 : posé au commit, plus pendant le rendu (un rendu abandonné ne remplace plus les rappels de la garde)
  const jeton = (aktiv && session && session.access_token) || "";
  useEffect(() => {
    if (!jeton || entschieden.current === jeton || typeof document === "undefined") return undefined;
    let weg = null; let uhr = null; let wartetAufNetz = false;
    const amNetz = () => { wartetAufNetz = false; uhr = setTimeout(pruefen, ms); };   // FAUTE StartWache (A.l-horsligne) : le réseau revient → la même minuterie, une fois
    const pruefen = () => {
      const r = rufe.current; const offline = (typeof navigator !== "undefined" && navigator.onLine === false) || (!!(r.notausgang && r.notausgang.netzTot) && (() => { try { return schalterAnGemerkt("start_wache_netz_tot"); } catch { return false; } })()); const sichtbar = bootSichtbar(document);
      const urteil = startWacheEntscheid({
        bootSichtbar: sichtbar,
        durchNotausgang: !!(r.notausgang && r.notausgang.current),
        abgelaufen: sitzungAbgelaufen(r.session),
        schonEntschieden: entschieden.current === jeton,
        offline,   // P060-F1 : hors ligne, la règle (lib/startWache.js) doit le savoir — sinon « anmelden » efface la session locale sans réseau pour se reconnecter
      });
      if (urteil === "ok") {   // hors ligne, l'écran de démarrage encore là : la garde se tait, mais re-tranche au retour du réseau (sinon « wird geladen » reste sans garde si la session est morte)
        if (offline && sichtbar && typeof window !== "undefined" && window.addEventListener) { wartetAufNetz = true; window.addEventListener("online", amNetz, { once: true }); }
        return;
      }
      entschieden.current = jeton;
      if (urteil === "anmelden" && typeof r.onZurAnmeldung === "function") r.onZurAnmeldung();
      else weg = hilfeZeigen(document, { onAbmelden: () => { if (weg) weg(); if (typeof rufe.current.onAbmelden === "function") rufe.current.onAbmelden(); } });
    };
    uhr = setTimeout(pruefen, ms);
    return () => { clearTimeout(uhr); if (wartetAufNetz && typeof window !== "undefined" && window.removeEventListener) window.removeEventListener("online", amNetz); if (weg) weg(); };
  }, [jeton, ms]);
}
