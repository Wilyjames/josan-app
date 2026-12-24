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
//
//  HF-UNTEN · 30.11.2026 — LES BARRES DU BAS RESTENT DANS LA PARTIE RÉELLEMENT VISIBLE DE L'ÉCRAN.
//  Plainte : sur un Samsung Galaxy A55 (Android 15, navigation à 3 boutons, Samsung Internet), la barre d'onglets MA
//  (.mx-tabbar, `position:fixed;bottom:0`) passe presque entière SOUS les boutons système : seul le haut des icônes dépasse.
//  `viewport-fit=cover` (index.html, voulu pour l'iPhone) autorise Chromium/Android (Chrome ≥ 135 « edge-to-edge »,
//  navigateurs Chromium sur Android 15) à étendre la page sous la barre de navigation ; la page doit alors se garer
//  elle-même avec env(safe-area-inset-bottom) — qui, en navigation à 3 boutons, peut valoir 0 ou arriver en retard.
//  Trois parades, toutes sous try/catch, aucune ne bloque le démarrage :
//   ① Android seulement : `viewport-fit=cover` est retiré de la balise viewport (androidOhneCover) — le navigateur réserve
//      alors lui-même la zone des barres système, comme avant l'edge-to-edge. iOS (et iPadOS) n'est pas touché.
//   ② --unten-frei sur <html> (et data-unten-frei), seulement quand il vaut > 0 : la part du bas de la page que l'on ne
//      voit pas. Mesurée (untenFreiMass) : recouvrement visualViewport `innerHeight − (vv.height + vv.offsetTop)`
//      (barre d'outils du bas de Samsung Internet, barre système connue du navigateur) ; repli SYSTÈME seulement sur signal :
//      Android installé (display-mode standalone) avec env(safe-area-inset-bottom) = 0 mais env(safe-area-max-inset-bottom)
//      > 0 (le navigateur dit lui-même que la barre peut couvrir) ; ou page Android portrait qui occupe TOUTE la hauteur
//      de l'écran (innerHeight ≥ screen.height) sans aucun inset : elle est forcément sous la barre de navigation, à qui
//      l'on donne sa hauteur standard (48 px, 3 boutons). Sans signal, rien n'est posé : aucun pixel ne bouge.
//   ③ Les règles (UNTEN_CSS) : .mx-tabbar et .mobbar prennent padding-bottom = max(env(safe-area-inset-bottom), --unten-frei),
//      la place réservée en bas de .maapp et --sicher-unten suivent ; les boutons flottants et toasts du bas montent
//      de la différence (propriété `translate`). Clavier ouvert (data-tastatur) : la barre d'onglets et .mobbar se
//      MASQUENT (elles ne montent jamais au-dessus du clavier) et --unten-frei garde sa valeur d'avant le clavier.
//  Banc Chromium (?demo=ma 360×780 et 412×915, ?demo=dispo .mobbar) : src/__tests__/hf-unten/
// ============================================================

import { JOSAN_UNTEN_CSS } from "./josanUntenCss.js";

/** En dessous, ce n'est pas un clavier (barre d'adresse qui se replie, arrondis). */
export const TASTATUR_SCHWELLE = 80;

export const TASTATUR_CSS = `
@media (max-width:1023px){
html[data-tastatur] .maapp .mx-sheet{bottom:var(--tastatur)!important;max-height:calc(var(--sicht) - 8px)!important}
html[data-tastatur] .maapp.maapp .macontent>:is(.mx-team-fil,.mx-team-dispo){position:fixed;z-index:90;top:var(--sicht-oben);left:0;right:0;height:var(--sicht);min-height:0;max-height:none;margin:0;border-radius:0}
}
@media (min-width:1024px){
html[data-tastatur] .maapp .mx-sheet{top:calc(var(--sicht-oben) + var(--sicht) / 2)!important;max-height:calc(var(--sicht) - 16px)!important}
}
html[data-tastatur] .modal-bg,html[data-tastatur] .mc-sheet-grund,html[data-tastatur] .teamapp .modal{top:var(--sicht-oben)!important;bottom:var(--tastatur)!important;height:auto!important}
html[data-tastatur] .modal-bg .modal,html[data-tastatur] .teamapp .dialog{max-height:calc(var(--sicht) - 32px)!important}
html[data-tastatur] .mc-sheet{max-height:calc(var(--sicht) - 8px)!important}
@media (max-width:1023px){
html[data-tastatur] .maapp .mx-sheet:has(>.mx-info){overflow-y:auto!important;scroll-padding-bottom:84px}
html[data-tastatur] .maapp .mx-sheet:has(>.mx-info)>.mx-sh-b{flex:none!important;overflow:visible!important}
html[data-tastatur] .maapp .mx-sheet:has(>.mx-info)>.mx-sh-f{position:sticky;bottom:0;z-index:1;background:var(--flaeche);padding-bottom:10px}
html[data-tastatur] .maapp .mx-sheet>.mx-sh-b.mxb3-nk{scroll-padding-bottom:76px}
html[data-tastatur] .maapp .mxb3-nk .kfs,html[data-tastatur] .maapp .mxb3-nk .kfs-body{overflow:visible}
html[data-tastatur] .maapp .mxb3-nk .kfs-nav{position:sticky;bottom:0;z-index:2;background:var(--flaeche);padding-block:8px;margin-top:4px;box-shadow:0 12px 0 var(--flaeche)}
html[data-tastatur] .maapp .mx-sheet>.mx-sh-b:has(>.mx-btn.pri.full:last-child){scroll-padding-bottom:72px}
html[data-tastatur] .maapp .mx-sheet>.mx-sh-b>.mx-btn.pri.full:last-child{position:sticky;bottom:0;z-index:1;box-shadow:0 0 0 10px var(--flaeche),0 24px 0 10px var(--flaeche)}
}
html[data-tastatur] .modal-bg .modal,html[data-tastatur] .modal-bg .modal-b{scroll-padding-bottom:84px}
html[data-tastatur] .modal-bg .modal:has(.m-actions),html[data-tastatur] .modal-bg .modal-b:has(.m-actions){scroll-padding-bottom:140px}
`;

/** MA-TELEFON 24.12.2026 — LE GESTE FINAL RESTE EN BAS DE SA FEUILLE. « Abweichung melden » (App du Mitarbeiter) : « Melden » était sous le bord, sans et
 *  avec clavier, à la fin d'un long formulaire. Il colle au bas de la feuille ; le champ où l'on écrit ne passe pas dessous (scroll-padding). Au-dessus,
 *  la feuille « Krankmeldung » : titre, destinataires et avis prenaient 418 px sur 440, il restait 14 px pour écrire ; clavier ouvert, elle défile en entier.
 *  « Tag nachmelden », « Reklamieren » : clavier ouvert, le bouton final colle aussi en bas. « Neue Anfrage », « Anfrage korrigieren » : « Zurück » et « Weiter »
 *  aussi (avant, on ne voyait que « Abbrechen »). « Verlust melden » : le champ touché ne reste plus sous le bouton collé. */
export const BLATT_ENDE_CSS = `
.maapp .mx-sh-b:has(.mam-akt){scroll-padding-bottom:72px}
.maapp .mx-sh-b .mam-akt{position:sticky;bottom:-10px;z-index:1;background:var(--flaeche);padding-block:10px}
`;

/** HF-UNTEN : hauteur standard de la barre de navigation Android à 3 boutons (48 dp), seulement pour le repli géométrique. */
export const NAVLEISTE_3_TASTEN = 48;
const UNTEN_MAX = "max(env(safe-area-inset-bottom,0px),var(--unten-frei,0px))";
/** HF-UNTEN : la différence à ajouter à ce qui compte déjà env(safe-area-inset-bottom). */
const UNTEN_PLUS = `calc(env(safe-area-inset-bottom,0px) - ${UNTEN_MAX})`;
export const UNTEN_CSS = `
html[data-unten-frei]{--sicher-unten:${UNTEN_MAX}}
@media (max-width:1023px){
html[data-unten-frei] .maapp .mx-tabbar{padding-bottom:max(1px,${UNTEN_MAX})}
html[data-unten-frei] .maapp:has(> .mx-tabbar){padding-bottom:calc(var(--mx-tabbar-h) + ${UNTEN_MAX})}
html[data-unten-frei]:has(.maapp > .mx-tabbar){scroll-padding-bottom:calc(60px + ${UNTEN_MAX} + var(--sp-2))}
}
html[data-unten-frei] :is(.jd-knopf,.chat-fab,.mx-team-fab,.mx-toast,.toasts,.cbar,.rk-leiste){translate:0 ${UNTEN_PLUS}}
html[data-unten-frei] .app-bg:has(.maapp) > .wtoast{translate:0 ${UNTEN_PLUS}}
html[data-tastatur] .maapp .mx-tabbar,html[data-tastatur] .mobbar{visibility:hidden}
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

/**
 *  HF-UNTEN · la mesure (pure). Rend la part du bas de la page qui n'est pas visible, en px entiers (0 = rien).
 *  z : { innerHeight, vv:{height,offsetTop,scale}, envUnten, envMax, android, standalone, vollbild, screenH, screenW, innerWidth }
 */
export function untenFreiMass(z) {
  if (!z) return 0;
  const ih = Number(z.innerHeight) || 0;
  let ueber = 0;
  const vv = z.vv;
  if (vv && ih > 0 && (Number(vv.scale) || 1) <= 1.05) {
    const h = Number(vv.height), oben = Math.max(0, Number(vv.offsetTop) || 0);
    if (h > 0) ueber = Math.round(ih - (h + oben));
    if (!(ueber >= 2) || ueber >= TASTATUR_SCHWELLE) ueber = 0;   // arrondis ; au-delà : un clavier, jamais une barre
  }
  let system = 0;
  const env = Number(z.envUnten) || 0, max = Number(z.envMax) || 0;
  if (z.android && env < 1) {
    if (z.standalone && max >= 1) system = Math.round(max);
    else if (max < 1 && !z.vollbild && ih > 0 && Number(z.screenH) > 0 && Number(z.innerWidth) > 0
      && Number(z.innerWidth) < ih && Math.abs(Number(z.screenW) - Number(z.innerWidth)) <= 2 && ih >= Number(z.screenH) - 1) system = NAVLEISTE_3_TASTEN;
  }
  return Math.max(ueber, system);
}

const ANDROID = /Android/i, IOS = /iPhone|iPad|iPod/i;
/** HF-UNTEN ① : Android seulement, la balise viewport perd `viewport-fit=cover`. Rend true si elle a été changée. */
export function androidOhneCover(win = typeof window !== "undefined" ? window : null) {
  try {
    const ua = String((win && win.navigator && win.navigator.userAgent) || "");
    if (!ANDROID.test(ua) || IOS.test(ua)) return false;
    const m = win.document.querySelector('meta[name="viewport"]');
    const alt = m && m.getAttribute("content");
    if (!alt || !/viewport-fit\s*=\s*cover/i.test(alt)) return false;
    m.setAttribute("content", alt.replace(/\s*,?\s*viewport-fit\s*=\s*cover\s*/i, "").replace(/^\s*,\s*/, ""));
    return true;
  } catch { return false; }
}

const CONTAINER = ".mx-sheet, .modal-bg, .mc-sheet-grund, .teamapp .modal";
const INSTALLIERT = new WeakMap();   // fenêtre → retrait (aucune propriété posée sur window)

/** Pose les écouteurs sur `win` (une fois). Rend la fonction qui les retire. */
export function tastaturInstallieren(win = typeof window !== "undefined" ? window : null) {
  try {
    const doc = win && win.document;
    const vv = win && win.visualViewport;
    if (doc && !INSTALLIERT.has(win)) androidOhneCover(win);   // HF-UNTEN ① (sous son propre try/catch)
    if (!doc || !vv || typeof vv.addEventListener !== "function") return () => {};
    if (INSTALLIERT.has(win)) return INSTALLIERT.get(win);
    const html = doc.documentElement;
    if (!doc.getElementById("tastatur-rand")) {
      const st = doc.createElement("style"); st.id = "tastatur-rand"; st.textContent = TASTATUR_CSS + BLATT_ENDE_CSS + JOSAN_UNTEN_CSS + UNTEN_CSS;
      (doc.head || html).appendChild(st);
    }
    let zuletzt = "", rahmen = 0;
    // HF-UNTEN ② : la sonde lit env(safe-area-inset-bottom) et env(safe-area-max-inset-bottom) (Chromium ≥ 135) ; invisible, 0 × 0.
    let sonde = null, frei = 0, tastaturBis = 0;
    const sondeLesen = () => {
      try {
        if (!sonde || !sonde.isConnected) {
          sonde = doc.createElement("div"); sonde.id = "unten-sonde"; sonde.setAttribute("aria-hidden", "true");
          sonde.style.cssText = "position:fixed;left:0;bottom:0;width:0;height:0;overflow:hidden;visibility:hidden;pointer-events:none;"
            + "padding:env(safe-area-max-inset-bottom,0px) 0 env(safe-area-inset-bottom,0px) 0";
          (doc.body || html).appendChild(sonde);
        }
        const cs = win.getComputedStyle(sonde);
        return { envUnten: parseFloat(cs.paddingBottom) || 0, envMax: parseFloat(cs.paddingTop) || 0 };
      } catch { return { envUnten: 0, envMax: 0 }; }
    };
    const anzeige = (q) => { try { return !!(win.matchMedia && win.matchMedia(q).matches); } catch { return false; } };
    const untenSetzen = (tastaturOffen) => {
      try {
        const jetzt = Date.now();
        if (tastaturOffen) { tastaturBis = jetzt + 600; return; }   // clavier : la barre ne suit pas, --unten-frei garde sa valeur
        if (jetzt < tastaturBis) { planenSpaeter(650); return; }     // clavier qui se referme : on attend la fin du glissement
        const nav = win.navigator || {}, scr = win.screen || {};
        const ua = String(nav.userAgent || "");
        const android = /Android/i.test(ua) && !/iPhone|iPad|iPod/i.test(ua);
        const e = sondeLesen();
        const n = untenFreiMass({ innerHeight: win.innerHeight, vv, envUnten: e.envUnten, envMax: e.envMax, android,
          standalone: anzeige("(display-mode: standalone)"), vollbild: anzeige("(display-mode: fullscreen)"),
          screenH: Number(scr.height) || 0, screenW: Number(scr.width) || 0, innerWidth: win.innerWidth });
        if (n === frei) return;
        frei = n;
        if (n > 0) { html.style.setProperty("--unten-frei", n + "px"); html.setAttribute("data-unten-frei", ""); }
        else { html.removeAttribute("data-unten-frei"); html.style.removeProperty("--unten-frei"); }
      } catch { /* jamais bloquant */ }
    };
    let spaeter = 0;
    const planenSpaeter = (ms) => { if (!spaeter) spaeter = win.setTimeout(() => { spaeter = 0; planen(); }, ms); };
    const setzen = () => {
      rahmen = 0;
      const aktiv = doc.activeElement;
      const m = tastaturMass(vv, html.clientHeight, oeffnetTastatur(aktiv));
      untenSetzen(!!m);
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
      // MA-TELEFON 24.12 : un fil de Team tient dans la partie visible, en-tête compris (règle ci-dessus) ; ses derniers messages restent au-dessus du champ.
      const fil = aktiv && aktiv.closest && aktiv.closest(".mx-team-fil,.mx-team-dispo"), msgs = fil && fil.querySelector(".mx-msgs");
      if (msgs) msgs.scrollTop = msgs.scrollHeight;
      // Le champ touché reste en vue dans SA feuille (qui vient de raccourcir par le bas).
      if (aktiv && aktiv.closest && aktiv.closest(CONTAINER) && typeof aktiv.scrollIntoView === "function") {
        const r = aktiv.getBoundingClientRect();
        const da = typeof doc.elementFromPoint === "function" ? doc.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) : null;
        const verdeckt = !!da && da !== aktiv && !aktiv.contains(da) && !da.contains(aktiv);   // sous le pied de sa feuille
        if (verdeckt || r.bottom > m.oben + m.sicht || r.top < m.oben) { try { aktiv.scrollIntoView({ block: "nearest", inline: "nearest" }); } catch { /* ancien moteur */ } }
      }
    };
    const planen = () => { if (!rahmen) rahmen = (win.requestAnimationFrame || ((f) => win.setTimeout(f, 16)))(setzen); };
    vv.addEventListener("resize", planen);
    vv.addEventListener("scroll", planen);
    doc.addEventListener("focusin", planen);
    doc.addEventListener("focusout", planen);
    // HF-UNTEN : la page elle-même (rotation, barres du navigateur), l'installation, et l'inset qui arrive en retard.
    const fensterEreignisse = ["resize", "orientationchange", "pageshow", "load"];
    for (const t of fensterEreignisse) { try { win.addEventListener(t, planen); } catch { /* ancien moteur */ } }
    let modus = null;
    try { modus = win.matchMedia && win.matchMedia("(display-mode: standalone)"); if (modus && modus.addEventListener) modus.addEventListener("change", planen); } catch { modus = null; }
    const nachzug = [0, 400, 1500, 4000].map((ms) => { try { return win.setTimeout(planen, ms); } catch { return 0; } });
    const weg = () => {
      vv.removeEventListener("resize", planen); vv.removeEventListener("scroll", planen);
      doc.removeEventListener("focusin", planen); doc.removeEventListener("focusout", planen);
      for (const t of fensterEreignisse) { try { win.removeEventListener(t, planen); } catch { /* */ } }
      try { if (modus && modus.removeEventListener) modus.removeEventListener("change", planen); } catch { /* */ }
      for (const t of nachzug.concat(spaeter)) { try { win.clearTimeout(t); } catch { /* */ } }
      html.removeAttribute("data-unten-frei"); html.style.removeProperty("--unten-frei"); frei = 0;
      try { if (sonde) sonde.remove(); } catch { /* */ }
      zuletzt = "x"; html.removeAttribute("data-tastatur");
      for (const k of ["--tastatur", "--sicht", "--sicht-oben"]) html.style.removeProperty(k);
      INSTALLIERT.delete(win);
    };
    INSTALLIERT.set(win, weg);
    return weg;
  } catch { return () => {}; }
}
