// ============================================================
//  M1.c-projekte (11.11.2026) — P038-3 (parcours 038, MAJEUR).
//  « 👁 Inhalt anzeigen », le réseau tombe PENDANT la lecture : le bouton restait « … », PDF et Senden
//  grisés plus de 90 s, sans un mot (rev-dokumentation 14 ne refuse que si le navigateur se sait déjà
//  hors ligne AVANT le clic). Ici : la lecture court contre le réseau —
//   · le navigateur annonce « offline » pendant la lecture → refus tout de suite ;
//   · rien n'est revenu après `maxMs` → refus (borne large : une lecture lente mais vivante de
//     plusieurs semaines prend des secondes, elle ne doit pas être coupée — PR-verw-l-02 mesure 7,5 s).
//  La lecture abandonnée n'écrit rien : `zusammenstellen` ne fait que lire, et l'écran ignore déjà
//  la réponse d'un lauf périmé (`letzteAnfrage`).
// ============================================================
export const NETZ_WACHE_MAX_MS = 30000;
export const NETZ_WEG_TEXT = "Keine Verbindung — die Dokumentation wurde nicht gelesen. Bitte Verbindung prüfen und „Inhalt anzeigen“ erneut drücken.";
export const NETZ_LANGSAM_TEXT = "Die Daten kommen nicht an (keine Antwort nach 30 Sekunden) — die Dokumentation wurde nicht gelesen. Bitte Verbindung prüfen und „Inhalt anzeigen“ erneut drücken.";

/** Rend le résultat de `arbeit()`, ou rejette dès que le réseau tombe / que `maxMs` est passé.
 *  `ziel` : ce qui émet « offline » (window) ; `uhr` : setTimeout/clearTimeout (bancs). */
export function mitNetzWache(arbeit, { maxMs = NETZ_WACHE_MAX_MS, ziel = (typeof window !== "undefined" ? window : null), uhr = { set: (f, ms) => setTimeout(f, ms), clear: (t) => clearTimeout(t) } } = {}) {
  return new Promise((ja, nein) => {
    let fertig = false;
    const ende = (f, w) => { if (fertig) return; fertig = true; uhr.clear(t); if (ziel && ziel.removeEventListener) ziel.removeEventListener("offline", weg); f(w); };
    const weg = () => ende(nein, new Error(NETZ_WEG_TEXT));
    const t = uhr.set(() => ende(nein, new Error(NETZ_LANGSAM_TEXT)), maxMs);
    if (ziel && ziel.addEventListener) ziel.addEventListener("offline", weg);
    Promise.resolve().then(arbeit).then((r) => ende(ja, r), (e) => ende(nein, e));
  });
}
