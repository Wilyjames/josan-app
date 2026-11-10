// 05.11.2026 · URGENT — la garde de démarrage d'AuthGate, en crochet : l'écran
// rendu par AuthGate reste l'élément de l'app tel quel (les bancs le lisent),
// la garde vit à côté. La règle et son pourquoi : lib/startWache.js.
import { useEffect, useRef } from "react";
import { START_WACHE_MS, startWacheEntscheid, bootSichtbar, sitzungAbgelaufen, hilfeZeigen } from "../lib/startWache.js";

export function useStartWache({ session = null, aktiv = false, notausgang = null, onZurAnmeldung = null, onAbmelden = null, ms = START_WACHE_MS } = {}) {
  const entschieden = useRef(null);   // le jeton pour lequel la garde a déjà tranché
  const rufe = useRef({});
  useEffect(() => { rufe.current = { session, notausgang, onZurAnmeldung, onAbmelden }; });   // mod-components 13 : la ref se pose après le rendu (règle react-hooks/refs) — la garde ne la lit que dans sa minuterie, donc toujours à jour
  const jeton = (aktiv && session && session.access_token) || "";
  useEffect(() => {
    if (!jeton || entschieden.current === jeton || typeof document === "undefined") return undefined;
    let weg = null;
    const uhr = setTimeout(() => {
      const r = rufe.current;
      const urteil = startWacheEntscheid({
        bootSichtbar: bootSichtbar(document),
        durchNotausgang: !!(r.notausgang && r.notausgang.current),
        abgelaufen: sitzungAbgelaufen(r.session),
        schonEntschieden: entschieden.current === jeton,
      });
      if (urteil === "ok") return;
      entschieden.current = jeton;
      if (urteil === "anmelden" && typeof r.onZurAnmeldung === "function") r.onZurAnmeldung();
      else weg = hilfeZeigen(document, { onAbmelden: () => { if (weg) weg(); if (typeof rufe.current.onAbmelden === "function") rufe.current.onAbmelden(); } });
    }, ms);
    return () => { clearTimeout(uhr); if (weg) weg(); };
  }, [jeton, ms]);
}
