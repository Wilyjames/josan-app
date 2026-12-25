// 05.11.2026 · URGENT — la garde de démarrage d'AuthGate, en crochet : l'écran
// rendu par AuthGate reste l'élément de l'app tel quel (les bancs le lisent),
// la garde vit à côté. La règle et son pourquoi : lib/startWache.js.
import { useEffect, useRef } from "react";
import { hartNeuLaden } from "../lib/hartNeuLaden.js"; import { netzAntwortet } from "../lib/netzWeg1225.js"; import { START_WACHE_MS, startWacheEntscheid, bootSichtbar, sitzungAbgelaufen } from "../lib/startWache.js"; import { schalterAnGemerkt } from "../data/backendFlag.js";

export function useStartWache({ session = null, aktiv = false, notausgang = null, onZurAnmeldung = null, ms = START_WACHE_MS } = {}) {
  const entschieden = useRef(null);   // le jeton pour lequel la garde a déjà tranché
  const rufe = useRef({});
  useEffect(() => { rufe.current = { session, notausgang, onZurAnmeldung }; });   // REV-COMPONENTS 6 = mod-components 13 : posé au commit, plus pendant le rendu (un rendu abandonné ne remplace plus les rappels de la garde)
  const jeton = (aktiv && session && session.access_token) || "";
  useEffect(() => {
    if (!jeton || entschieden.current === jeton || typeof document === "undefined") return undefined;
    let uhr = null; let wartetAufNetz = false; let aus = false; let stumm = false;
    const amNetz = () => { wartetAufNetz = false; uhr = setTimeout(pruefen, ms); };   // FAUTE StartWache (A.l-horsligne) : le réseau revient → la même minuterie, une fois
    const pruefen = () => {
      const r = rufe.current; const offline = (typeof navigator !== "undefined" && navigator.onLine === false) || (!!(r.notausgang && r.notausgang.netzTot) && (() => { try { return schalterAnGemerkt("start_wache_netz_tot"); } catch { return false; } })()); const sichtbar = bootSichtbar(document);
      const urteil = startWacheEntscheid({ langsam: (() => { try { return schalterAnGemerkt("netz:letzter_stand_1225"); } catch { return false; } })(),   // 25.12 : un réseau lent ne déconnecte personne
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
      const zurTuer = () => { entschieden.current = jeton; if (urteil === "anmelden" && typeof r.onZurAnmeldung === "function") r.onZurAnmeldung(); };   // « hilfe » : rien ici, l'image porte son bouton (LadeWache)
      if (urteil !== "anmelden" || !(typeof window !== "undefined" && window.__JOSAN_WELT__)) { zurTuer(); return; }   // 25.12.2026, plus bas : un serveur muet n'est pas une session morte, on redemande plus tard
      netzAntwortet().then((da) => { if (aus) return; if (da === false) { stumm = true; uhr = setTimeout(pruefen, ms); } else if (!bootSichtbar(document)) return; else if (stumm) hartNeuLaden(); else zurTuer(); });   // il était muet et répond de nouveau : on repart, la session n'y est pour rien
    };
    uhr = setTimeout(pruefen, ms);
    return () => { aus = true; clearTimeout(uhr); if (wartetAufNetz && typeof window !== "undefined" && window.removeEventListener) window.removeEventListener("online", amNetz); };
  }, [jeton, ms]);
}
