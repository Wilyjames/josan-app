// ============================================================
//  JOSAN · LES QUESTIONS DU CATALOGUE DANS L'ÉCRAN (S1-FRAGEN, 23.12.2026). Clé josan:zwilling_eins_1223.
//  AUS : `welt` rend le monde reçu, le même objet ; `nach` ne fait rien ; aucune lecture.
//  AN  : la question comprise lit SEULEMENT ce qu'il lui faut (« wird gelesen … »), puis sa réponse prend la place de l'attente.
//        La question d'avant reste en mémoire le temps de l'écran, pour « und am Samstag? ».
// ============================================================
import { startTransition, useEffect, useMemo } from "react";
import { fragenAn } from "../../../lib/assistent/wissen/fragen/schalter.js";
import { fragenTuer, fragenTuerLaden } from "../../../lib/assistent/wissen/fragen/tuer.js";
import { fragenVorrat } from "./fragenLaden.js"; import { fragenUngelesen } from "./ungelesen1224.js";

/** Une source qui n'arrive jamais ne laisse pas l'écran en attente : au-delà, la réponse dit « nicht gelesen ». */
const RUNDEN = 3;

/** La question et le début de sa réponse en haut du fil (une réponse longue commençait hors de l'écran). L'écran de l'Assistent et le téléphone du Mitarbeiter ; seulement la dernière. */
function zeigen() {
  if (typeof document === "undefined" || typeof requestAnimationFrame !== "function") return;
  requestAnimationFrame(() => requestAnimationFrame(() => { const l = document.querySelectorAll(".ja-gross .ja-faden>.ja-wechsel,.maapp .ja .ja-faden>.ja-wechsel"), e = l[l.length - 1]; if (e && e.scrollIntoView) e.scrollIntoView({ block: "start", behavior: "instant" }); }));
}

export function fragenFaden({ vorrat = fragenVorrat(), an = fragenAn } = {}) {
  let vorher = null; const runden = new Map();
  return {
    an,
    welt: (w) => (an() ? { ...(w || {}), fragen: vorrat.welt, fragenVorher: vorher, ungelesen: fragenUngelesen(w) } : w),
    /** La réponse du jumeau arrive par étapes : la question en haut à l'envoi, puis une seule fois avec la première réponse ; après, l'écran ne bouge plus sous le doigt. */
    zeigen: () => { let n = 0; const z = () => { if (an() && n++ < 2) zeigen(); }; z(); return z; },
    wartet: (e) => an() && (!fragenTuer() || !!(e && e.laedt && e.laedt.length)),
    /** Après chaque réponse : retient la question, lit ce qui manque, puis `nochmal()` la repose à la même place. */
    nach(e, { id, kontext, nochmal, welt = null }) {
      if (!an() || !e) return null;
      if (!fragenTuer()) return fragenTuerLaden().then(() => startTransition(nochmal), () => null);   // posée avant l'arrivée du morceau : reposée dès qu'il est là
      vorher = e.frageStand || null;
      if (!e.laedt || !e.laedt.length) { runden.delete(id); zeigen(); return null; }
      const n = (runden.get(id) || 0) + 1; if (n > RUNDEN) return null; runden.set(id, n);
      const ctx = { drole: kontext && kontext.drole, kontoId: kontext && kontext.kontoId, person: (kontext && kontext.person) || null, kontext, weeks: (welt && ((welt.data && welt.data.weeks) || welt.maWochen)) || null };
      return vorrat.holen(e.laedt, ctx, e.frageGelesen).then(() => startTransition(nochmal));   // la réponse se calcule, puis se peint par morceaux : l'écran reste libre
    },
  };
}
export function useFragen() {
  useEffect(() => { if (fragenAn()) { fragenTuerLaden().catch(() => {}); import("./fragen.css").catch(() => {}); } }, []);
  return useMemo(() => fragenFaden(), []);
}
