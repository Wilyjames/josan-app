// PLANSPIEL · PLAN 1222 · profile/ansicht.js — les petites aides communes des vues du plan B.
import { useEffect } from "react";
import { NICHT_GELESEN, zahlText } from "./daten.js";
import { modellFuer, istLeitung, funktionenLesen } from "./quellen1222.js";
import { useSpiel, spielSetzen } from "./spiel.js";

export const anzahlText = (x, eins, viele) => (x == null ? NICHT_GELESEN : `${zahlText(x)} ${x === 1 ? eins : viele}`);
export const zeilenText = (x) => anzahlText(x, "Zeile", "Zeilen");
/** « 2026-12-22T05:40:00Z » → « 22.12.2026, 06:40 » (heure de Berlin). */
const UHR = new Intl.DateTimeFormat("de-DE", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" });
export const uhrText = (iso) => { const d = new Date(iso); return Number.isNaN(d.getTime()) ? NICHT_GELESEN : UHR.format(d); };
const FARBE = { gruen: "ok", teils: "neutral", orange: "spaet", rot: "blockiert", nicht_gelesen: "ungelesen" };
export const farbeVon = (z) => FARBE[z] || "ungelesen";
export function useModell(k) { const s = useSpiel(); return { s, m: modellFuer(k, s.spiel, s.funktionen) }; }
/** Règle « Organisation » et l'amène à l'écran ; dans une fiche de bâtiment, ouvre d'abord « Mein Platz », où elle se trouve. */
export function planBZeigen(neu) {
  spielSetzen(neu);
  if (typeof document === "undefined") return;
  const hin = () => { const el = document.querySelector("[data-plan1222-profile]");
    const halter = el && el.closest(".pl-blatt-i"), behavior = matchMedia("(prefers-reduced-motion: no-preference)").matches ? "smooth" : "auto";
    if (halter) halter.scrollTo({ top: halter.scrollTop + el.getBoundingClientRect().top - halter.getBoundingClientRect().top, behavior });   // seul le panneau bouge, jamais la page de l'app
    else if (el) el.scrollIntoView({ block: "start", behavior });
    return !!el; };
  if (hin() || !window.PL_SEITE) return;
  window.PL_SEITE.frage("platz", true); setTimeout(hin, 60);
}
/** Le plan de Vertretung : lu une fois par jour affiché, à la première vue qui en a besoin, Leitung seulement. */
export function useFunktionen(k, s, heute) {
  const leitung = istLeitung(k.profil), geladen = !!s.funktionen && s.funktionen.heute === heute;
  useEffect(() => {
    if (!leitung || geladen) return undefined;
    let da = true;
    funktionenLesen({ profil: k.profil, heute }).then((r) => { if (da) spielSetzen({ funktionen: Object.freeze({ ...r, heute }) }); });
    return () => { da = false; };
  }, [leitung, geladen, heute, k.profil]);
  return { laedt: leitung && !geladen };
}
