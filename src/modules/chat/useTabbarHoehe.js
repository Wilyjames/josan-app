// ============================================================
//  08.11.2026 · B.ma2 · MJ-T2 (C.rel-dt rjyy/ycwf) — LA RANGÉE D'ENVOI AU-DESSUS
//  DE LA BARRE. La barre d'onglets du MA (`[data-anker=ma-tabbar]`, App.jsx) est
//  fixe en bas ; à l'ouverture du fil, elle recouvrait 🎤 📎 ➤ (1280×800) ou la
//  zone de texte (1024×768). Ce crochet mesure la hauteur VISIBLE de la barre et
//  la pose en `--ma-tabbar-h` sur l'élément donné : le CSS du chat
//  (baustellenChat.js, `.ma-chat-eingabe`) en fait sa marge de défilement, et
//  `fadenEndeZeigen` amène la saisie entière juste au-dessus de la barre.
//  Cause du défaut : `endRef.scrollIntoView` défilait la PAGE avec la liste.
//  Aucune insertion dans App.jsx : on lit la barre, on ne la touche pas.
// ============================================================
import { useEffect, useState } from "react";

export function tabbarHoehe(doc = typeof document !== "undefined" ? document : null, win = typeof window !== "undefined" ? window : null) {
  const tb = doc && doc.querySelector && doc.querySelector('[data-anker="ma-tabbar"]');
  if (!tb || !win || typeof tb.getBoundingClientRect !== "function") return 0;
  const pos = win.getComputedStyle ? win.getComputedStyle(tb).position : "";
  if (pos !== "fixed" && pos !== "sticky") return 0;
  const r = tb.getBoundingClientRect();
  const h = Math.round(Math.max(0, Math.min(win.innerHeight || 0, r.bottom) - Math.max(0, r.top)));
  return h > 0 && r.bottom >= (win.innerHeight || 0) - 2 ? h : 0;
}

/** 08.11.2026 · MJ-T3 (C.rel-dt scsy) : le bouton flottant Josan (`[data-anker=josan-knopf]`, fixe,
 *  z 35) se pose au-dessus de la barre, à droite, en portrait téléphone ; ➤ tombait dessous et un tap
 *  partait sur « Heute ». Le bas UTILE = min(haut de la barre, haut du bouton Josan s'il chevauche la
 *  saisie en x). Un bouton masqué (display:none) ne compte pas ; masqué par l'animation de fin de page,
 *  il compte quand même (on ne parie pas sur le défilement). Rend la marge sous le bas utile (px). */
export function untenBelegt(el, doc = typeof document !== "undefined" ? document : null, win = typeof window !== "undefined" ? window : null) {
  if (!win) return 0;
  const H = win.innerHeight || 0;
  let unten = H - tabbarHoehe(doc, win);
  const jk = doc && doc.querySelector && doc.querySelector('[data-anker="josan-knopf"]');
  if (jk && typeof jk.getBoundingClientRect === "function" && el && typeof el.getBoundingClientRect === "function") {
    const cs = win.getComputedStyle ? win.getComputedStyle(jk) : null;
    const j = jk.getBoundingClientRect(); const e = el.getBoundingClientRect();
    const sichtbar = !cs || (cs.display !== "none" && (cs.position === "fixed" || cs.position === "sticky"));
    if (sichtbar && j.width > 0 && j.height > 0 && j.left < e.right && j.right > e.left && j.top < unten && j.bottom > 0) unten = Math.min(unten, j.top);
  }
  return Math.max(0, Math.round(H - unten));
}

/** Rend une ref-rappel : l'élément qui la porte reçoit `--ma-tabbar-h` (px) : la place prise en bas par la barre et, s'il chevauche la saisie, le bouton Josan (MJ-T3), tenue à jour (fenêtre, barre). */
export function useTabbarHoehe() {
  const [el, setEl] = useState(null);
  useEffect(() => {
    if (!el || typeof window === "undefined") return undefined;
    let raf = 0;
    const setzen = () => { raf = 0; el.style.setProperty("--ma-tabbar-h", untenBelegt(el) + "px"); };   // MJ-T3 : barre ET bouton Josan
    const planen = () => { if (!raf) raf = (window.requestAnimationFrame || ((f) => setTimeout(f, 16)))(setzen); };
    setzen();
    window.addEventListener("resize", planen);
    const tb = document.querySelector('[data-anker="ma-tabbar"]');
    const ro = typeof ResizeObserver === "function" && tb ? new ResizeObserver(planen) : null;
    if (ro) ro.observe(tb);
    return () => { window.removeEventListener("resize", planen); if (ro) ro.disconnect(); if (raf && window.cancelAnimationFrame) window.cancelAnimationFrame(raf); };
  }, [el]);
  return setEl;
}

/** Bas de l'en-tête collant du MA (`.mahead`, sticky en haut), 0 s'il ne colle pas. */
export function kopfUnten(doc = typeof document !== "undefined" ? document : null, win = typeof window !== "undefined" ? window : null) {
  const k = doc && doc.querySelector && doc.querySelector(".mahead");
  if (!k || !win || typeof k.getBoundingClientRect !== "function") return 0;
  const pos = win.getComputedStyle ? win.getComputedStyle(k).position : "";
  if (pos !== "fixed" && pos !== "sticky") return 0;
  const r = k.getBoundingClientRect();
  return r.top <= 1 && r.bottom > 0 ? Math.round(r.bottom) : 0;
}

/** Fin du fil visible SANS défiler la page pour elle : la liste des bulles (son propre défilement)
 *  descend à la fin ; puis la page défile au plus juste pour que la saisie tienne entière entre
 *  l'en-tête collant et la barre fixe — vers le bas si elle est dessous, vers le haut si elle est
 *  passée au-dessus (la page garde la position de la liste des fils). Si elle y tient, rien ne bouge. */
export function fadenEndeZeigen(ende, eingabe, win = typeof window !== "undefined" ? window : null) {
  const liste = ende && ende.parentElement;
  if (liste && liste.scrollHeight > liste.clientHeight) liste.scrollTop = liste.scrollHeight;
  else if (ende && ende.scrollIntoView && !eingabe) ende.scrollIntoView({ block: "end" });
  if (!eingabe || !win || typeof eingabe.getBoundingClientRect !== "function") return;
  const r = eingabe.getBoundingClientRect();
  const oben = kopfUnten(win.document, win); const unten = (win.innerHeight || 0) - untenBelegt(eingabe, win.document, win);   // MJ-T3
  let dy = 0;
  if (r.bottom > unten + 1) dy = r.bottom - unten;
  else if (r.top < oben - 1) dy = r.bottom - unten;
  if (r.top - dy < oben) dy = r.top - oben;   // trop haute pour la fenêtre : son haut sous l'en-tête
  if (Math.abs(dy) > 1) win.scrollBy({ top: Math.round(dy), behavior: "instant" });
  josanPlatzSetzen(eingabe, win.document, win);
}

/** MJ-T3, repli : quand la saisie ne tient pas au-dessus du bouton Josan (paysage bas, 568×320), elle
 *  lui laisse sa largeur à droite (`--ma-josan-platz`, padding-right de .ma-chat-eingabe). */
export function josanPlatzSetzen(el, doc = typeof document !== "undefined" ? document : null, win = typeof window !== "undefined" ? window : null) {
  if (!el || !el.style || typeof el.getBoundingClientRect !== "function") return 0;
  el.style.setProperty("--ma-josan-platz", "0px");
  const jk = doc && doc.querySelector && doc.querySelector('[data-anker="josan-knopf"]');
  if (!jk || typeof jk.getBoundingClientRect !== "function") return 0;
  const cs = win && win.getComputedStyle ? win.getComputedStyle(jk) : null;
  if (cs && (cs.display === "none" || (cs.position !== "fixed" && cs.position !== "sticky"))) return 0;
  const j = jk.getBoundingClientRect(); const e = el.getBoundingClientRect();
  if (!(j.width > 0 && j.left < e.right && j.right > e.left && j.top < e.bottom && j.bottom > e.top)) return 0;
  const platz = Math.ceil(e.right - j.left + 8);
  el.style.setProperty("--ma-josan-platz", platz + "px");
  return platz;
}
