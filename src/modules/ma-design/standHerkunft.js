// h98 (23.12.2026) — « Mein digitaler Zwilling » ouvert depuis Plan, Stunden ou Team, puis fermé : retour à l'écran d'où l'on vient, au même endroit.
// Sa liste est celle de Heute : la feuille s'ouvre donc devant Heute (MaKopfTor.jsx). Fermée sans rien choisir, elle rend l'entrée d'historique de Heute ;
// un geste de la feuille, lui, mène où il dit ; le Retour, ensuite, ramène aussi à l'écran d'origine. Rien n'est lu au serveur, rien n'est écrit.
const HER = "zwillingHer", WEG = {}, KENNUNG = "maB3VueId", GESTEN = ["wheel", "touchstart", "pointerdown", "keydown"], MERK = {};   // KENNUNG : la marque des feuilles (maB3/rueckTaste.js)
let her = null, wieder = 0;
const marke = (win) => (win.history && win.history.state && win.history.state[KENNUNG]) || null;

/** La feuille qui se ferme rend ses entrées d'historique ; la petite feuille d'une ligne (kern/blattWeg.js) en a laissé une de plus par-dessus. On agit quand sa marque
 *  a disparu, pas au premier recul : sinon le second recul annule ce qu'on vient d'ouvrir. Au plus tard après `frist`. */
export function blattWeg(tun, win = window, frist = 400) {
  const id = marke(win); let t = null;
  const fertig = () => { win.removeEventListener("popstate", hoeren); clearTimeout(t); tun(); }, hoeren = () => { if (!id || marke(win) !== id) fertig(); };
  win.addEventListener("popstate", hoeren); t = setTimeout(fertig, frist);
}

/** Avant que Heute s'ouvre derrière la feuille. */
export function herkunftMerken(win = window) { her = { pfad: win.location.pathname, y: win.scrollY || 0, menue: marke(win), merk: { ...MERK } }; }
export const herkunftVergessen = () => { her = null; };
/** Un geste part de la feuille : l'entrée de Heute, restée derrière lui, est marquée ; le Retour la passera et ramènera à l'écran d'origine. */
export function herkunftGeste(win = window) {
  const h = her; her = null; if (!h) return; const heute = win.location.pathname;
  const mark = () => { if (win.location.pathname !== heute || heute === h.pfad) return; const id = String(Date.now()); WEG[id] = { ...h, heute }; try { win.history.replaceState({ ...(win.history.state || {}), [HER]: id }, ""); } catch { /* historique refusé : Heute reste sur le chemin */ } };
  if (!marke(win)) { mark(); return; }
  blattWeg(mark, win);
}
/** Au Retour (`tab` : l'écran quitté) : posé sur l'entrée marquée en venant d'ailleurs que Heute, on continue jusqu'à l'écran d'origine. */
export function herkunftDurch(tab, win = window) {
  const h = WEG[(win.history.state && win.history.state[HER]) || ""]; if (!h || tab === "heute" || win.location.pathname !== h.heute) return false;
  her = h; return herkunftZurueck(win);
}

/** La feuille s'est fermée sans geste. → true : on revient. */
export function herkunftZurueck(win = window) {
  const h = her; her = null; if (!h) return false;
  const heute = win.location.pathname; if (heute === h.pfad) return false;
  const da = () => {
    win.removeEventListener("popstate", da); if (win.location.pathname !== h.pfad) return;
    if (h.menue && marke(win) === h.menue) win.history.back();   // l'entrée du menu déjà fermé : sans elle, pas de Retour qui ne fait rien
    hoeheHalten(h.y, win);
  };
  const los = () => { if (win.location.pathname !== heute) return; wieder = Date.now(); Object.assign(MERK, h.merk); win.addEventListener("popstate", da); win.history.back(); };
  if (!marke(win)) { los(); return true; }
  // fermée autrement que par le Retour : la feuille rend d'abord sa propre entrée
  blattWeg(los, win); return true;
}

/** Une Schicht demandée (cloche, Heute, Zwilling) s'ouvre une fois ; revenir plus tard sur le Plan ne la rouvre pas. */
const GEZEIGT = new WeakSet();
export const zielGezeigt = (z) => !!z && GEZEIGT.has(z);
export const zielMerken = (z) => { if (z && typeof z === "object") GEZEIGT.add(z); };

/** L'écran se remplit après son retour : sa hauteur de page se repose jusqu'à ce qu'elle tienne, ou jusqu'au premier toucher. */
function hoeheHalten(y, win) {
  const t0 = Date.now(); let ruhig = 0, uhr = null;
  const halt = () => { win.clearInterval(uhr); for (const g of GESTEN) win.removeEventListener(g, halt, true); };
  for (const g of GESTEN) win.addEventListener(g, halt, { capture: true, passive: true });
  uhr = win.setInterval(() => { if (Date.now() - t0 > 5000 || ruhig > 8) { halt(); return; } if (Math.abs(win.scrollY - y) <= 1) ruhig += 1; else { ruhig = 0; win.scrollTo({ top: y, behavior: "instant" }); } }, 80);
}

/** Le choix d'un écran (semaine, onglet) : il le dépose à chaque changement, et ne le reprend que s'il revient de la feuille. */
export const standHalten = (name, wert) => { MERK[name] = wert; };
export const standWieder = (name, sonst) => (Date.now() - wieder < 3000 && name in MERK ? MERK[name] : sonst);
