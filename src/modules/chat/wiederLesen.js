// ============================================================
//  11.11.2026 · rev-chat (revue en profondeur, collisions) — UN FIL OUVERT SE RELIT.
//
//  « Alle Mitarbeiter » et la fenêtre d'un groupe ne lisaient le serveur qu'à
//  l'ouverture et après MON envoi : le message d'un collègue, ou le mien écrit
//  sur un second appareil, n'arrivait jamais tant que je ne touchais à rien.
//  Ces fils n'ont pas de canal temps réel (RPC seules) : on relit, comme les
//  réactions, Umfragen et Termine du même module (30 s), et tout de suite au
//  retour sur l'onglet. Jamais dans un onglet caché.
//
//  Pur, sans React pour le cœur : `doc`, `win` et `uhr` s'injectent au banc.
// ============================================================
import { useEffect, useRef } from "react"; import { useTabellenRuf } from "../../lib/useTabellenRunde.js";

export const FADEN_TAKT_MS = 30000;
const ZURUECK_SPERRE_MS = 1000;   // `focus` et `visibilitychange` arrivent ensemble : une seule relecture

/** Lance la relecture ; rend la fonction d'arrêt. `lesen(grund)` : "takt" | "zurueck". */
export function wiederLesenStarten(lesen, { ms = FADEN_TAKT_MS,
  doc = typeof document !== "undefined" ? document : null,
  win = typeof window !== "undefined" ? window : null,
  uhr = { setInterval: (f, t) => setInterval(f, t), clearInterval: (h) => clearInterval(h) },
  jetzt = () => Date.now() } = {}) {
  const sichtbar = () => !doc || doc.visibilityState !== "hidden";
  let zuletzt = -Infinity;
  const takt = () => { if (sichtbar()) lesen("takt"); };
  const zurueck = () => {
    if (!sichtbar()) return;
    const t = jetzt(); if (t - zuletzt < ZURUECK_SPERRE_MS) return;
    zuletzt = t; lesen("zurueck");
  };
  if (doc && doc.addEventListener) doc.addEventListener("visibilitychange", zurueck);
  if (win && win.addEventListener) win.addEventListener("focus", zurueck);
  const h = uhr.setInterval(takt, ms);
  return () => {
    if (doc && doc.removeEventListener) doc.removeEventListener("visibilitychange", zurueck);
    if (win && win.removeEventListener) win.removeEventListener("focus", zurueck);
    uhr.clearInterval(h);
  };
}

/** Deux lectures en vol : seule la réponse de la DERNIÈRE lancée s'applique —
 *  une réponse lente et plus ancienne ne remet pas l'écran en arrière. */
export function nurNeueste() {
  let gestartet = 0, angewandt = 0;
  return {
    start: () => ++gestartet,
    gilt: (n) => { if (n < angewandt) return false; angewandt = n; return true; },
  };
}

/** Le montage : `lesen` peut changer à chaque rendu, l'horloge ne redémarre pas. */
export function useWiederLesen(lesen, aktiv = true) {
  const ref = useRef(lesen);
  useEffect(() => { ref.current = lesen; });
  useEffect(() => (aktiv ? wiederLesenStarten((g) => ref.current && ref.current(g)) : undefined), [aktiv]);
  useTabellenRuf(/^team_(alle|gruppen)_|^team_gruppen$|^alle_kanal_profil$/, () => { if (ref.current) ref.current("klingel"); }, aktiv);   // 26.12.2026 (echtzeit:tabellen_1226) : le message d'un collègue arrive tout de suite
}
