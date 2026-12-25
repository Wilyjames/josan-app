// ============================================================
//  CSS-BUERO · 23.12.2026 (ordre du Chef) — LE ROND « J » NE COUVRE JAMAIS UN BOUTON.
//  Au bureau (dès 768) il est fixe en bas à droite, et la page défile dessous : « Ablehnen », « Senden », une ligne à
//  toucher finissaient sous lui. Dès que la page est posée, on regarde ce qu'il y a à SA place : rien à toucher ni à lire → il y
//  reste, à sa taille ; sinon il se fait petit (32) et se range dans la marge de droite, au plus près de sa place.
//  Sans React et sans état : le bouton se règle tout seul, l'app ne se redessine pas. Au téléphone : rien ne change.
// ============================================================
export const KLEIN = 32, AB = 768, RAND = 3, MINI = .75;
const ZIEL = "button,a[href],input,textarea,summary,select,[role=button],[role=tab],[role=switch],.klickbar", DARUEBER = "[role=dialog],[role=alertdialog],.modal";

/** 25.12. (Chef : « Beleg zu prüfen » était sous le rond) : steht an diesem Punkt ein Wort von `u` selbst ? */
function textHier(u, px, py) {
  for (const n of u.childNodes) { if (n.nodeType !== 3 || !n.nodeValue.trim()) continue; const r = u.ownerDocument.createRange(); r.selectNodeContents(n); if (typeof r.getClientRects !== "function") return false; for (const k of r.getClientRects()) if (px >= k.left - 4 && px <= k.right + 4 && py >= k.top - 2 && py <= k.bottom + 2) return true; }
  return false;
}
/** Où poser le rond ? `ziel(x, y)` rend la chose à toucher qui est à ce point, ou null. Pur, sans DOM. */
export function platzFinden({ x, y, d, k = KLEIN, vw, ziel }) {
  const frei = (cx, cy, r) => { for (const q of [0, .5, .8, 1]) for (let a = 0; a < (q ? 16 : 1); a++) { const w = a * Math.PI / 8; if (ziel(Math.min(cx + Math.cos(w) * (r + 1) * q, vw - 1), cy + Math.sin(w) * (r + 1) * q)) return false; } return true; };
  if (frei(x + d / 2, y + d / 2, d / 2)) return { klein: false, dx: 0, dy: 0, mass: 1 };
  const unten = y + d - k / 2, legen = (r, rand, h) => { const cx = vw - rand - r, cy = unten - h; return cy > 140 && frei(cx, cy, r) ? { klein: true, dx: Math.round(cx - k / 2 - (x + d - k)), dy: h ? -h : 0, mass: r / (k / 2) } : null; };
  for (let h = 0; h <= 480; h += 8) { const p = legen(k / 2, RAND, h) || legen(k * MINI / 2, 1, h); if (p) return p; }   // d'abord à sa hauteur, même un peu plus petit (24) ; sinon plus haut
  let g = 0; while (g < k * MINI && ![-.8, 0, .8].some((q) => ziel(vw - 1 - g, unten + q * k * MINI / 2))) g++;   // keine freie Stelle : er schaut halb aus dem Rand, so weit die Marge reicht (mindestens die Hälfte)
  return { klein: true, dx: Math.round(vw - Math.max(g - 1, k * MINI / 2) + k * MINI / 2 - k / 2 - (x + d - k)), dy: 0, mass: MINI };
}

/** Ref-Rückruf für den Knopf : meldet sich beim Einhängen an und beim Aushängen (null) wieder ab. */
export function josanPlatzWache() {
  let ab = null;
  return (el) => {
    if (ab) { ab(); ab = null; }
    const win = el && el.ownerDocument && el.ownerDocument.defaultView;
    if (!win || typeof win.matchMedia !== "function" || typeof el.ownerDocument.elementsFromPoint !== "function" || el.closest(".maapp")) return;
    const dok = el.ownerDocument, breit = win.matchMedia(`(min-width:${AB}px)`); let t = null;
    const heim = () => { if (el.classList.contains("jd-knopf-klein")) el.classList.remove("jd-knopf-klein"); if (el.style.transform) el.style.transform = ""; };
    const richten = () => {
      t = null; if (!el.isConnected) return; if (!breit.matches) return heim();
      const vor = el.classList.contains("jd-knopf-klein"); el.classList.remove("jd-knopf-klein");
      const x = el.offsetLeft, y = el.offsetTop, d = el.offsetWidth; el.classList.add("jd-knopf-klein"); const k = el.offsetWidth; if (!vor) el.classList.remove("jd-knopf-klein"); if (!d) return;
      let zu = false; const ziel = (px, py) => { const u = dok.elementsFromPoint(px, py).find((e) => !el.contains(e)); if (u && u.closest(DARUEBER)) zu = true; return (u && (u.closest(ZIEL) || (textHier(u, px, py) ? u : null))) || null; };
      const p = platzFinden({ x, y, d, k, vw: dok.documentElement.clientWidth, ziel }); if (zu) return;   // une fenêtre est ouverte au-dessus : il ne bouge pas
      el.classList.toggle("jd-knopf-klein", p.klein); const neu = p.klein ? `translate(${p.dx}px,${p.dy}px)${p.mass < 1 ? ` scale(${p.mass})` : ""}` : ""; if (el.style.transform !== neu) el.style.transform = neu;
    };
    const bald = () => { win.clearTimeout(t); t = win.setTimeout(richten, 140); };
    const warte = () => { if (t == null) bald(); };   // une page qui change sans cesse ne repousse pas le réglage sans fin
    win.addEventListener("scroll", bald, { passive: true, capture: true }); win.addEventListener("resize", bald);
    const blick = typeof win.MutationObserver === "function" ? new win.MutationObserver((l) => { if (l.some((m) => !el.contains(m.target))) warte(); }) : null; if (blick) blick.observe(dok.body, { childList: true, subtree: true });
    const mass = typeof win.ResizeObserver === "function" ? new win.ResizeObserver(warte) : null; if (mass) mass.observe(dok.body);
    warte();
    ab = () => { win.clearTimeout(t); win.removeEventListener("scroll", bald, { capture: true }); win.removeEventListener("resize", bald); if (blick) blick.disconnect(); if (mass) mass.disconnect(); };
  };
}
