// A5-MITTEILUNGEN 23.12.2026 — ferme les cloches réglées (erledigtSieben1223.js). Au bureau seulement ; clé éteinte : aucune lecture.
import { useEffect, useRef } from "react";
import { berlinTag } from "../../../lib/dates.js";
import { erledigtSiebenAn, erledigtLauf } from "../erledigtSieben1223.js";

/** Un tour 4 s après un changement du plan, des messages ou des Anträge, jamais deux dans la même minute. */
export default function ErledigtWaechter({ weeks, msgs, antraege, warte = 4000, abstand = 60_000 }) {
  const an = erledigtSiebenAn(); const zuletzt = useRef(-Infinity);
  useEffect(() => {
    if (!an) return undefined;
    const z = setTimeout(() => {
      zuletzt.current = Date.now();
      erledigtLauf({ weeks, msgs, antraege, heute: berlinTag(new Date()) }).catch((e) => console.warn("[notifications] erledigte Glocken", e && e.message));
    }, Math.max(warte, zuletzt.current + abstand - Date.now()));
    return () => clearTimeout(z);
  }, [an, weeks, msgs, antraege, warte, abstand]);
  return null;
}
