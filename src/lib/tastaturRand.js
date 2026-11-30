// ============================================================
//  HF-1130-FIX · 30.11.2026 — LE CLAVIER VIRTUEL NE CACHE PLUS LE BOUTON D'ENVOI (iPhone ET Android, toute l'app).
//
//  iOS Safari (toutes versions) et Chrome Android (≥ 108, comportement « resizes-visual ») ne rétrécissent PAS la page
//  quand le clavier s'ouvre : seule la fenêtre VISIBLE (window.visualViewport) rétrécit. Une feuille du bas ou une modale
//  en `position:fixed` reste donc calée sur le bas de la page — SOUS le clavier —, avec son pied (« Senden », « Weiter »,
//  « Speichern ») : on ne peut l'atteindre qu'en fermant le clavier, et toucher le voile au-dessus FERME la feuille.
//  `dvh`/`svh` n'y changent rien : ces unités suivent les barres du navigateur, pas le clavier.
//
//  Ce module mesure la part du bas de page couverte et la pose sur <html> PENDANT que le clavier est ouvert :
//    data-tastatur, --tastatur (px couverts en bas), --sicht (hauteur visible), --sicht-oben (décalage du haut visible).
//  Sans clavier, rien n'est posé : aucune feuille ne bouge d'un pixel. Les règles (TASTATUR_CSS) portent sur les
//  conteneurs COMMUNS, pas écran par écran : .mx-sheet (feuilles palette de l'app MA : Tank, Material, Team, Urlaub…),
//  .modal-bg > .modal (modales de l'app, feuilles du bas au téléphone), .mc-sheet (MA Heute), .teamapp .modal/.dialog.
//  Banc Chromium (clavier simulé par la fenêtre visible réduite, 320 et 360 px) : src/__tests__/hf-1130-fix/
// ============================================================

/** En dessous, ce n'est pas un clavier (barre d'adresse qui se replie, arrondis). */
export const TASTATUR_SCHWELLE = 80;

export const TASTATUR_CSS = `
@media (max-width:1023px){
html[data-tastatur] .maapp .mx-sheet{bottom:var(--tastatur)!important;max-height:calc(var(--sicht) - 8px)!important}
}
@media (min-width:1024px){
html[data-tastatur] .maapp .mx-sheet{top:calc(var(--sicht-oben) + var(--sicht) / 2)!important;max-height:calc(var(--sicht) - 16px)!important}
}
html[data-tastatur] .modal-bg,html[data-tastatur] .mc-sheet-grund,html[data-tastatur] .teamapp .modal{top:var(--sicht-oben)!important;bottom:var(--tastatur)!important;height:auto!important}
html[data-tastatur] .modal-bg .modal,html[data-tastatur] .teamapp .dialog{max-height:calc(var(--sicht) - 32px)!important}
html[data-tastatur] .mc-sheet{max-height:calc(var(--sicht) - 8px)!important}
`;

const EDITIERBAR = /^(input|textarea|select)$/i;
const KEIN_TEXT = /^(button|checkbox|radio|range|file|submit|reset|image|color)$/i;
/** Un champ qui ouvre le clavier. */
export function oeffnetTastatur(el) {
  if (!el || el.nodeType !== 1) return false;
  if (el.isContentEditable) return true;
  if (!EDITIERBAR.test(el.tagName || "")) return false;
  return !(el.tagName.toLowerCase() === "input" && KEIN_TEXT.test(el.type || ""));
}

/**
 *  La mesure (pure). `vv` : { height, offsetTop, scale }, `seite` : la hauteur de la page (layout viewport).
 *  Rend null sans clavier, sinon { unten, sicht, oben } en px entiers.
 */
export function tastaturMass(vv, seite, feldAktiv) {
  if (!vv || !feldAktiv || !(seite > 0)) return null;
  const h = Number(vv.height), oben = Math.max(0, Number(vv.offsetTop) || 0);
  if (!(h > 0) || (Number(vv.scale) || 1) > 1.05) return null;   // zoom à deux doigts : pas un clavier
  if (seite - h < TASTATUR_SCHWELLE) return null;
  return { unten: Math.max(0, Math.round(seite - oben - h)), sicht: Math.floor(h), oben: Math.round(oben) };
}

const CONTAINER = ".mx-sheet, .modal-bg, .mc-sheet-grund, .teamapp .modal";
const INSTALLIERT = new WeakMap();   // fenêtre → retrait (aucune propriété posée sur window)

/** Pose les écouteurs sur `win` (une fois). Rend la fonction qui les retire. */
export function tastaturInstallieren(win = typeof window !== "undefined" ? window : null) {
  try {
    const doc = win && win.document;
    const vv = win && win.visualViewport;
    if (!doc || !vv || typeof vv.addEventListener !== "function") return () => {};
    if (INSTALLIERT.has(win)) return INSTALLIERT.get(win);
    const html = doc.documentElement;
    if (!doc.getElementById("tastatur-rand")) {
      const st = doc.createElement("style"); st.id = "tastatur-rand"; st.textContent = TASTATUR_CSS;
      (doc.head || html).appendChild(st);
    }
    let zuletzt = "", rahmen = 0;
    const setzen = () => {
      rahmen = 0;
      const aktiv = doc.activeElement;
      const m = tastaturMass(vv, html.clientHeight, oeffnetTastatur(aktiv));
      const neu = m ? `${m.unten}|${m.sicht}|${m.oben}` : "";
      if (neu === zuletzt) return;
      zuletzt = neu;
      if (!m) {
        html.removeAttribute("data-tastatur");
        for (const k of ["--tastatur", "--sicht", "--sicht-oben"]) html.style.removeProperty(k);
        return;
      }
      html.style.setProperty("--tastatur", m.unten + "px");
      html.style.setProperty("--sicht", m.sicht + "px");
      html.style.setProperty("--sicht-oben", m.oben + "px");
      html.setAttribute("data-tastatur", "");
      // Le champ touché reste en vue dans SA feuille (qui vient de raccourcir par le bas).
      if (aktiv && aktiv.closest && aktiv.closest(CONTAINER) && typeof aktiv.scrollIntoView === "function") {
        const r = aktiv.getBoundingClientRect();
        if (r.bottom > m.oben + m.sicht || r.top < m.oben) { try { aktiv.scrollIntoView({ block: "nearest", inline: "nearest" }); } catch { /* ancien moteur */ } }
      }
    };
    const planen = () => { if (!rahmen) rahmen = (win.requestAnimationFrame || ((f) => win.setTimeout(f, 16)))(setzen); };
    vv.addEventListener("resize", planen);
    vv.addEventListener("scroll", planen);
    doc.addEventListener("focusin", planen);
    doc.addEventListener("focusout", planen);
    const weg = () => {
      vv.removeEventListener("resize", planen); vv.removeEventListener("scroll", planen);
      doc.removeEventListener("focusin", planen); doc.removeEventListener("focusout", planen);
      zuletzt = "x"; html.removeAttribute("data-tastatur");
      for (const k of ["--tastatur", "--sicht", "--sicht-oben"]) html.style.removeProperty(k);
      INSTALLIERT.delete(win);
    };
    INSTALLIERT.set(win, weg);
    return weg;
  } catch { return () => {}; }
}
