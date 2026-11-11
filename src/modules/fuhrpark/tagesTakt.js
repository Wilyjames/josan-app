// ============================================================
//  BA-05 F-03 (11.11.2026) — LE JOUR DE BERLIN, QUI BAT À MINUIT.
//  Pour les sentinelles du Fuhrpark (cloche TÜV, cloche « braucht ein
//  Fahrzeug ») : sans lui, un onglet ouvert la veille gardait le jour d'hier.
// ============================================================
import { useEffect, useState } from "react";
import { berlinTag } from "../../lib/dates.js";

const berlinUhr = (d) => {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Berlin", hour12: false,
    hour: "2-digit", minute: "2-digit", second: "2-digit" }).formatToParts(d).map((x) => [x.type, x.value]));
  return ((+p.hour % 24) * 3600 + +p.minute * 60 + +p.second) * 1000 + d.getMilliseconds();
};

/** Millisecondes jusqu'au prochain minuit de Berlin, +1 s de marge. PUR. */
export function msBisBerlinMitternacht(jetzt = new Date()) {
  const rest = 86400000 - berlinUhr(jetzt);
  return Math.max(1000, Math.min(25 * 3600000, rest) + 1000);
}

/** Le jour de Berlin (« JJJJ-MM-TT »), rafraîchi à minuit et au retour sur l'onglet. */
export function useBerlinTag() {
  const [tag, setTag] = useState(() => berlinTag(new Date()));
  useEffect(() => {
    let t = null;
    const pruefen = () => { const n = berlinTag(new Date()); setTag((alt) => (alt === n ? alt : n)); };
    const planen = () => { t = setTimeout(() => { pruefen(); planen(); }, msBisBerlinMitternacht(new Date())); };
    planen();
    const sicht = () => { if (typeof document === "undefined" || document.visibilityState === "visible") pruefen(); };
    if (typeof document !== "undefined") document.addEventListener("visibilitychange", sicht);
    return () => { if (t) clearTimeout(t); if (typeof document !== "undefined") document.removeEventListener("visibilitychange", sicht); };
  }, []);
  return tag;
}
