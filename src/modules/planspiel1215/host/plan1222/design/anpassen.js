// ============================================================
//  PLANSPIEL · PLAN 1222 · DESIGN — la ville et la nouvelle mise en page, mises d'accord (clé AN seulement ; chargé par teil.js).
//  Aucun fichier de la ville n'est modifié : ses deux portes publiques (PL.karte.einsatz, PL.karte.decken) reçoivent les bonnes mesures.
//   · einsatz : la barre des questions est EN HAUT au téléphone ; la ville croyait la place prise jusqu'en bas (dessin minuscule) ;
//   · decken  : « Seit deinem letzten Blick » compte aussi parmi les panneaux : aucune étiquette ne se lit à travers ; le bouton de l'assistant aussi ;
//   · bords   : un nom coupé par le bord de l'écran ne reste pas à moitié ;
//   · doigt   : de loin, 14 px de marge autour des lieux ;
//   · fermer  : la fiche refermée rend toute la place à la ville, sauf si la main a choisi sa vue ;
//   · hauteur : ce qui reste sous le haut RÉEL de la ville (bandeau « Quelle fehlt », menu du bas compris), jamais un nombre deviné.
//  Aucune donnée, aucun texte, aucune minuterie permanente.
// ============================================================

import { zeileSetzen } from "./zeile.js";

/** La place prise en bas (e.u) quand la barre des questions est dans la moitié haute : seuls la fiche et le lecteur comptent. PUR. */
export function platzUnten({ e, buehne, fragen, unten = [] }) {
  if (!buehne || !fragen || fragen.top - buehne.top > buehne.height / 2) return e;
  const u = unten.filter(Boolean).reduce((m, r) => Math.max(m, buehne.bottom - r.top), 0);
  return { ...e, u: u + 8 };
}

/** La hauteur de la ville en rem : la fenêtre moins ce qui est au-dessus et au-dessous ; entre 26 et 76 rem. PUR. */
export function hoeheRem({ fenster, oben, unten = 0, luft = 16, rem = 16 }) {
  if (![fenster, oben, unten].every(Number.isFinite) || fenster <= 0) return null;
  return Math.round(Math.min(76, Math.max(26, (fenster - Math.max(0, oben) - unten - luft) / rem)) * 100) / 100;
}

/** Les quatre bords de la ville, comme des panneaux juste dehors : un nom que le bord couperait s'efface en entier, il revient quand on glisse. PUR. */
export function raender({ breite, hoehe, oben = 0, weit = 4000 }) {
  if (!(breite > 0) || !(hoehe > 0)) return [];
  return [{ l: -weit, r: 0, o: -weit, u: hoehe + weit }, { l: breite, r: breite + weit, o: -weit, u: hoehe + weit }, { l: -weit, r: breite + weit, o: -weit, u: Math.max(0, oben) }, { l: -weit, r: breite + weit, o: hoehe, u: hoehe + weit }];
}

/** Le lieu le plus proche du doigt, à `weit` près de son cadre ; à égalité le plus petit ; rien à portée : null. PUR. */
export function naechstes({ x, y, ziele, weit = 14 }) {
  let best = null, d0 = Infinity, f0 = Infinity;
  for (const z of ziele || []) {
    const d = Math.hypot(Math.max(z.l - x, 0, x - z.r), Math.max(z.o - y, 0, y - z.u)), f = (z.r - z.l) * (z.u - z.o);
    if (d <= weit && (d < d0 || (d === d0 && f < f0))) { best = z; d0 = d; f0 = f; }
  }
  return best ? best.id : null;
}

const kasten = (el) => { if (!el || el.hidden) return null; const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 ? r : null; };

let FERTIG = false;
export function stadtAnpassen(win = typeof window !== "undefined" ? window : null, versuche = 120) {
  if (!win || FERTIG) return;
  const dok = win.document, PL = win.PL, K = PL && PL.karte;
  const pl = dok && dok.querySelector(".ps1215 .pl.pl-in-app");
  if (!pl || !K || typeof K.einsatz !== "function") { if (versuche > 0) win.setTimeout(() => stadtAnpassen(win, versuche - 1), 250); return; }   // la ville démarre encore ; au plus 30 s
  FERTIG = true;
  zeileSetzen(win);
  const q = (s) => pl.querySelector(s);
  const einsatz0 = K.einsatz;
  K.einsatz = (e) => einsatz0.call(K, platzUnten({ e, buehne: kasten(q(".pl-buehne")), fragen: kasten(q(".pl-fragen")), unten: win.matchMedia("(max-width:47.5rem)").matches ? [kasten(q(".pl-seite")), kasten(q(".pl-spiel")), kasten(q(".pl-zeichen[open]"))] : [] }));
  if (typeof K.decken === "function") {
    const decken0 = K.decken;
    K.decken = (liste) => { const b = kasten(q("#pl-buehne")), s = kasten(q(".pl-seit-platz>*")), z = kasten(q(".pl-zeitband")), j = kasten(dok.querySelector(".jd-knopf")), k = kasten(q(".psz-ort")); if (!b) return decken0.call(K, liste);
      return decken0.call(K, [...(liste || []), ...raender({ breite: b.width, hoehe: b.height, oben: k ? k.bottom - b.top : 0 }), ...[s, z, j].filter(Boolean).map((x) => ({ l: x.left - b.left - 4, r: x.right - b.left + 4, o: x.top - b.top - 4, u: x.bottom - b.top + 4 }))]); };
  }
  // la fiche déplace la caméra ; refermée, la ville entière revient — sauf si la main a bougé ou zoomé la ville elle-même
  const seite = q(".pl-seite"), karteEl = q("#pl-buehne");
  if (seite && karteEl && typeof win.MutationObserver === "function" && typeof K.anfang === "function") {
    let zu = seite.hidden, eigeneSicht = false, start = null;
    karteEl.addEventListener("wheel", () => { eigeneSicht = true; }, { passive: true });
    karteEl.addEventListener("pointerdown", (e) => { start = [e.clientX, e.clientY]; });
    karteEl.addEventListener("pointermove", (e) => { if (start && e.buttons && Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 6) eigeneSicht = true; });
    const werk = q(".pl-wk-g"); if (werk) werk.addEventListener("click", () => { win.setTimeout(() => { eigeneSicht = !(K.istGanz && K.istGanz()); }, 0); });   // + et − : sa vue ; « Ganze Stadt » : non
    new win.MutationObserver(() => {
      const jetzt = seite.hidden, geschlossen = jetzt && !zu; zu = jetzt;
      if (geschlossen && !eigeneSicht) win.setTimeout(() => { if (!seite.hidden) return; win.PL_SEITE.einsatz(); win.setTimeout(() => { if (seite.hidden && !eigeneSicht) K.anfang(260); }, 40); }, 40);
    }).observe(seite, { attributes: true, attributeFilter: ["hidden"] });
  }
  // au doigt, de loin : une maison de 9 px prise à côté d'un nom ou d'une Baustelle ouvre ce lieu ; de près, la maison reste choisie. La souris : inchangée
  if (typeof K.an === "function") {
    const doigt = (e) => {
      const svg = q(".pl-svg"); if (!e || e.pointerType !== "touch" || !svg || !/^[0a]$/.test(svg.dataset.lod || "")) return;
      const ziele = [...svg.querySelectorAll("g.o[data-o]")].filter((g) => g.style.display !== "none" && !g.classList.contains("pl-unter")).map((g) => { const r = kasten(g); return r && { id: g.dataset.o, l: r.left, r: r.right, o: r.top, u: r.bottom }; }).filter(Boolean);
      const id = naechstes({ x: e.clientX, y: e.clientY, ziele }); if (id && !(win.PL_SEITE.innen && win.PL_SEITE.innen(id))) win.PL_SEITE.oeffne(id, null, { vonKarte: true });   // le chemin du clic de la ville
    };
    K.an("haus", (z, e) => doigt(e)); K.an("leer", doigt);
  }
  // la question choisie reste entière dans la barre, même avec de grandes lettres
  const fragen = q(".pl-fragen");
  if (fragen && typeof win.MutationObserver === "function") new win.MutationObserver(() => {
    const b = fragen.querySelector('.an,[aria-pressed="true"]'); if (!b || fragen.scrollWidth <= fragen.clientWidth + 1) return;
    const B = b.getBoundingClientRect(), F = fragen.getBoundingClientRect(); if (B.right > F.right) fragen.scrollLeft += B.right - F.right + 8; else if (B.left < F.left) fragen.scrollLeft -= F.left - B.left + 8;
  }).observe(fragen, { subtree: true, childList: true, attributes: true, attributeFilter: ["class", "aria-pressed"] });
  // « Zeichen » ouvert au téléphone prend le bas : la ville se recadre au-dessus, et reprend sa place à la fermeture
  const zeichen = q(".pl-zeichen"); if (zeichen) zeichen.addEventListener("toggle", () => { win.PL_SEITE.einsatz(); if (typeof K.anfang === "function" && (!seite || seite.hidden)) K.anfang(260); });
  let vorher = "";
  const messen = () => {
    if (!pl.isConnected || pl.classList.contains("pl-voll")) return;
    let roll = 0; for (let x = pl.parentElement; x; x = x.parentElement) roll += x.scrollTop || 0;   // la position dans la page, pas dans la vue
    const nav = kasten(dok.querySelector("nav.mobbar")), fenster = win.innerHeight;
    const h = hoeheRem({ fenster, oben: pl.getBoundingClientRect().top + roll, unten: nav && nav.top > fenster / 2 ? fenster - nav.top : 0, luft: nav ? 0 : 16, rem: parseFloat(win.getComputedStyle(dok.documentElement).fontSize) || 16 });
    if (h && `${h}` !== vorher) { vorher = `${h}`; pl.style.setProperty("--psd-stadt-h", `${h}rem`); if (win.PL_SEITE && win.PL_SEITE.einsatz) win.PL_SEITE.einsatz(); }
    if (PL.designMessen) PL.designMessen();
  };
  messen(); win.addEventListener("resize", messen);
  if (typeof win.ResizeObserver === "function") { const ro = new win.ResizeObserver(() => messen()); for (const el of [pl.parentElement, pl.closest(".ps1215-tor"), dok.querySelector(".ps-liste-tor"), q(".pl-seit-platz")].filter(Boolean)) ro.observe(el); }
}
