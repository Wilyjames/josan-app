// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » — LA CARTE QUI GRANDIT RESTE EN VUE (« Unterhaltung »).
//  « Ja », « Rückgängig », « Mehr zeigen » : la dernière entrée du fil s'allonge sous le doigt de la personne, et sa fin passait sous le champ. Après
//  SON clic dans cette entrée, la page descend juste assez pour que le bord du bas reste au-dessus du champ.
//   · jamais plus loin que ce qu'elle vient de toucher : la place du bouton reste sous l'entête de l'app ;
//   · jamais si elle lit plus haut : un clic au milieu d'une longue réponse, dont la fin n'est pas à l'écran, ne déplace rien ;
//   · sa main d'abord : molette, doigt, touche ou un autre clic, et c'est fini (la règle de assistent/unterwegs.js#mitwachsen) ;
//   · mouvement réduit : d'un coup, sans animation.
//  Une entrée NEUVE est déjà mise en vue par l'écran de Wily (assistent/insBild.js) : ici, seulement celle qui est déjà là.
//  `karteFolgt` est une ref : Kopf.jsx la pose sur un témoin muet, le temps de l'onglet. AssistentFrage.jsx ne change pas.
// ============================================================
const LUFT = 1.75, NAH = 6, KOPF = 5.5, DAUER = 30000;   // rem : l'air au-dessus du champ (il s'efface sur 1,375) · « à la fin de la carte » · l'entête de l'app ; ms : le temps d'un envoi
const HAND = ["wheel", "touchstart", "pointerdown", "keydown"], HOERT = { capture: true, passive: true };

/** Où la page doit aller, en px du document ; `null` : elle reste. `unten` et `feld` (le bas de la carte, le haut du champ) sont pris dans la
 *  fenêtre, `anker` (le haut du bouton pressé) dans le document, `oben` est le défilement. On ne remonte jamais. */
export function zielVon({ unten, feld, oben, anker, rem = 16 }) {
  const ziel = Math.round(Math.min(oben + unten + LUFT * rem - feld, anker - KOPF * rem));
  return ziel > oben + 1 ? ziel : null;
}

/** Écoute les clics de la personne dans `wurzel` (`.wpl`). Rend la fonction qui arrête tout. */
export function folgen(wurzel, fenster = window) {
  let ro = null, uhr = 0;
  const halt = () => { if (ro) ro.disconnect(); ro = null; fenster.clearTimeout(uhr); };
  const klick = (e) => {
    halt();
    const knopf = e.target && e.target.closest ? e.target.closest("button,a,summary") : null, alle = wurzel.querySelectorAll(".ja-faden>.ja-wechsel"), karte = alle[alle.length - 1], feld = wurzel.querySelector(".ja>.ja-eingabe");
    if (!knopf || !karte || !feld || !karte.contains(knopf) || typeof fenster.ResizeObserver !== "function") return;
    const rem = parseFloat(fenster.getComputedStyle(fenster.document.documentElement).fontSize) || 16, k = karte.getBoundingClientRect(), b = knopf.getBoundingClientRect();
    if (k.bottom > feld.getBoundingClientRect().top && k.bottom - b.bottom > NAH * rem) return;   // elle lit plus haut
    const anker = b.top + fenster.scrollY; let hoch = k.height;
    ro = new fenster.ResizeObserver(() => {
      const r = karte.getBoundingClientRect(), waechst = r.height > hoch + 1; hoch = r.height;
      const ziel = waechst ? zielVon({ unten: r.bottom, feld: feld.getBoundingClientRect().top, oben: fenster.scrollY, anker, rem }) : null;
      if (ziel !== null) fenster.scrollTo({ top: ziel, behavior: fenster.matchMedia("(prefers-reduced-motion:reduce)").matches ? "instant" : "smooth" });
    });
    ro.observe(karte); uhr = fenster.setTimeout(halt, DAUER);
  };
  for (const h of HAND) fenster.addEventListener(h, halt, HOERT);
  wurzel.addEventListener("click", klick, true);   // avant React : le bouton est encore là
  return () => { halt(); for (const h of HAND) fenster.removeEventListener(h, halt, HOERT); wurzel.removeEventListener("click", klick, true); };
}

/** La ref du témoin (React 19 : elle rend sa fin). */
export const karteFolgt = (el) => { const w = el && el.closest(".wpl"); return w ? folgen(w) : undefined; };
