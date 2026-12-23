// ============================================================
//  LN · A2-TERRAIN (23.12.2026) — LA CIBLE EST SOUS LES YEUX.
//  Un lien ouvrait le bon onglet et s'arrêtait à la barre des onglets : la Baustelle attendue restait plus bas, et la
//  liste, dessinée après coup, la repoussait encore. Ici : on attend que la carte existe, on l'amène en haut de l'écran,
//  et on la suit tant que l'écran bouge. Le premier geste de la personne arrête tout.
// ============================================================
const GESTEN = ["wheel", "touchstart", "pointerdown", "keydown"];

/** La Baustelle nommée (`bi`), sinon le début de la liste. `null` : pas encore dessinée. */
export function lnZielElement(wurzel, bi = null) {
  if (!wurzel || !wurzel.querySelector) return null;
  if (bi != null) return wurzel.querySelector(`.ln-struktur-box[data-bi="${Number(bi)}"], .ln-struktur-gruppe[data-bi="${Number(bi)}"]`);
  return wurzel.querySelector('[data-anker="ln.struktur.fehlend"], [data-anker="ln.struktur.pruefen"]');
}

/** Amène l'élément rendu par `finden` à l'écran ; rend la fonction d'arrêt. */
export function zielZeigen(finden, { fenster = globalThis.window, dauer = 4000, takt = 150 } = {}) {
  if (!fenster || !fenster.setTimeout) return () => {};
  let aus = false, uhr = 0, rest = Math.ceil(dauer / takt), oben = null;
  const stopp = () => { if (aus) return; aus = true; fenster.clearTimeout(uhr); GESTEN.forEach((g) => fenster.removeEventListener(g, stopp, true)); };
  const lauf = () => {
    if (aus) return;
    const el = finden();
    if (el && el.scrollIntoView) {
      for (let p = el.parentElement; p; p = p.parentElement) if (p.tagName === "DETAILS" && !p.open) p.open = true;
      const jetzt = Math.round(el.getBoundingClientRect().top);
      if (oben == null || Math.abs(jetzt - oben) > 4) { el.style.scrollMarginTop = "5rem"; el.scrollIntoView({ block: "start" }); oben = Math.round(el.getBoundingClientRect().top); }
    }
    if (--rest <= 0) { stopp(); return; }
    uhr = fenster.setTimeout(lauf, takt);
  };
  GESTEN.forEach((g) => fenster.addEventListener(g, stopp, { capture: true, passive: true }));
  uhr = fenster.setTimeout(lauf, 80);
  return stopp;
}
