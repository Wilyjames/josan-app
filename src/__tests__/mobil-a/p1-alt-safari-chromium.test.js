// ============================================================
//  MOBIL-A (30.11.2026) · P1?-a — les feuilles sur iOS 15, prouvées dans Chromium.
//  L'ordre de la propriétaire : « toute l'app doit pouvoir être utilisable sur un iPhone et Android ».
//  Pas de WebKit ici : on fait dire à Chromium, par CSS.supports, ce qu'un Safari 15.4 – 15.8 dirait (ni color-mix,
//  ni overflow:clip, ni @container ; :has oui), puis un 15.0 – 15.3 (sans :has). Quatre passages de l'app vraie du
//  Mitarbeiter (démo, 320 × 568, au doigt) :
//   A. Chromium tel quel : le repli ne se pose PAS (0 jumelle, 0 feuille éteinte) — le rendu récent est intact ;
//   B. ce qu'un iOS 15 voit SANS repli (chaque déclaration à color-mix() ou overflow:clip tombe — on les retire des
//      feuilles, CSS.supports laissé intact pour que rien ne se pose) : des couleurs tombent (fonds, teintes, bords) ;
//   C. Chromium « iOS 15 » AVEC le repli (src/lib/altSafariStil.js) : les jumelles sont posées, aucune page ne défile
//      en travers, pas plus de textes invisibles (contraste < 1,35 sur leur fond) qu'en A, et au plus la moitié des
//      écarts de couleur de B ;
//   D. Chromium « iOS 15.0 – 15.3 » avec le repli : jumelles posées, rien ne défile en travers.
//  ROUGE sur la base (pas de repli : C = B), VERT sur la pointe.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { starten, seite, maOeffnen, maTab, TELEFONE } from "./_app.js";

const TABS = ["ma-tab-heute", "ma-tab-chat", "ma-tab-tank", "ma-tab-stunden"];

// Ce que dit un Safari 15.4 – 15.8 (le dernier système des iPhone 6s, 7, SE 1) : posé avant tout script de la page.
// :has() y est compris (Safari ≥ 15.4) ; color-mix, light-dark, overflow:clip, @container ne le sont pas.
const IOS15 = () => {
  const echt = CSS.supports.bind(CSS);
  CSS.supports = (a, b) => {
    const t = String(b === undefined ? a : a + ":" + b);
    if (/color-mix|light-dark|container-type|overflow-x:clip|overflow:clip/i.test(t)) return false;
    return b === undefined ? echt(a) : echt(a, b);
  };
};
// Safari 15.0 – 15.3 : sans :has() non plus.
const IOS150 = () => {
  const echt = CSS.supports.bind(CSS);
  CSS.supports = (a, b) => {
    const t = String(b === undefined ? a : a + ":" + b);
    if (/color-mix|light-dark|:has\(|container-type|overflow-x:clip|overflow:clip/i.test(t)) return false;
    return b === undefined ? echt(a) : echt(a, b);
  };
};
// Ce qu'un Safari 15 fait d'une feuille sans repli : la déclaration illisible tombe.
const OHNE_REPLI = () => {
  const weg = (s) => s.replace(/[\w-]+\s*:[^;{}]*color-mix\([^;{}]*;?/gi, "").replace(/(^|[;{\s])overflow(-[xy])?\s*:\s*clip\s*;?/gi, "$1");
  // à chaque écriture (la feuille de l'app se réécrit quand sa longueur change : appStilEinsetzen) ; idempotent
  const tun = () => { for (const st of document.querySelectorAll("style")) { const n = weg(st.textContent); if (n !== st.textContent) st.textContent = n; } };
  new MutationObserver(tun).observe(document, { childList: true, subtree: true, characterData: true });   // document : <html> n existe pas encore
  document.addEventListener("DOMContentLoaded", tun);
};

const MESSEN = () => {
  const W = document.documentElement.clientWidth;
  const farbe = (s) => {
    const c = /color\(srgb ([^)]+)\)/.exec(s);   // la valeur calculée d'un color-mix
    if (c) { const z = c[1].split(/[\s/]+/).filter(Boolean).map(Number); return [z[0] * 255, z[1] * 255, z[2] * 255, z[3] === undefined ? 1 : z[3]]; }
    const m = /rgba?\(([^)]+)\)/.exec(s); if (!m) return null; const z = m[1].split(/[\s,/]+/).filter(Boolean).map(Number); return [z[0], z[1], z[2], z[3] === undefined ? 1 : z[3]];
  };
  const lum = ([r, g, b]) => { const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const ueber = (o, u) => { const a = o[3] + u[3] * (1 - o[3]); if (!a) return [0, 0, 0, 0]; return [0, 1, 2].map((i) => (o[i] * o[3] + u[i] * u[3] * (1 - o[3])) / a).concat(a); };
  const grund = (e) => {
    const schichten = [];
    for (let x = e; x; x = x.parentElement) {
      const cs = getComputedStyle(x);
      if (cs.backgroundImage !== "none") return null;   // un dégradé ou une image : on ne juge pas
      const c = farbe(cs.backgroundColor); if (c && c[3] > 0) { schichten.push(c); if (c[3] >= 0.99) break; }
    }
    let g = [255, 255, 255, 1];
    for (const c of schichten.reverse()) g = ueber(c, g);
    return g;
  };
  const unsichtbar = [];
  for (const e of document.querySelectorAll("body *")) {
    if (!e.checkVisibility || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1)) continue;
    const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || r.bottom < 0 || r.top > innerHeight * 3) continue;
    const cs = getComputedStyle(e); const c = farbe(cs.color); const g = grund(e); if (!c || !g) continue;
    const t = ueber(c, g); const L1 = lum(t), L2 = lum(g); const k = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
    if (k < 1.35) unsichtbar.push(`${e.tagName.toLowerCase()}.${String(e.className).split(" ")[0]} « ${e.textContent.trim().slice(0, 24)} » ${k.toFixed(2)}`);
  }
  // les couleurs posées, élément par élément (clé : le chemin dans le DOM) — pour comparer les passages entre eux
  const farben = {};
  // l'index parmi les frères SANS les <style>/<link>/<script> : les jumelles du repli ne décalent pas les clés
  const zaehlt = (x) => !/^(STYLE|LINK|SCRIPT)$/.test(x.tagName);
  const pfad = (e) => { const t = []; for (let x = e; x && x !== document.body; x = x.parentElement) t.push([...x.parentElement.children].filter(zaehlt).indexOf(x)); return t.join("."); };
  for (const e of document.querySelectorAll("body *")) {
    const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || r.top > innerHeight * 3) continue;
    if (!e.checkVisibility || !e.checkVisibility()) continue;
    const cs = getComputedStyle(e);
    farben[pfad(e)] = [cs.color, cs.backgroundColor, cs.borderTopColor, cs.borderTopWidth, e.tagName.toLowerCase() + "." + String(e.className).split(" ").slice(0, 2).join(".")];
  }
  return { unsichtbar, farben, quer: document.documentElement.scrollWidth - W,
    zwillinge: document.querySelectorAll("style[data-alt-safari]").length, aus: document.querySelectorAll('style[media="not all"], link[media="not all"]').length };
};

/** Combien d'éléments ont une couleur (texte, fond, bord visible) loin de celle du passage A (écart RGB > 48). */
function abweichend(X, A, liste = null) {
  const f = (s) => {
    let m = /color\(srgb ([^)]+)\)/.exec(s || ""), z;   // la valeur calculée d'un color-mix
    if (m) { z = m[1].split(/[\s/]+/).filter(Boolean).map(Number); z = [z[0] * 255, z[1] * 255, z[2] * 255, z[3]]; }
    else { m = /rgba?\(([^)]+)\)/.exec(s || ""); if (!m) return [0, 0, 0, 0]; z = m[1].split(/[\s,/]+/).filter(Boolean).map(Number); }
    const a = z[3] === undefined ? 1 : z[3]; return [z[0] * a, z[1] * a, z[2] * a, a * 255];
  };
  const weit = (a, b) => Math.hypot(...f(a).map((v, i) => v - f(b)[i])) > 48;
  let n = 0;
  for (const [k, a] of Object.entries(A.farben)) {
    const x = X.farben[k]; if (!x) continue;
    if (weit(x[0], a[0]) || weit(x[1], a[1]) || (parseFloat(a[3]) > 0 && weit(x[2], a[2]))) { n++; if (liste && liste.length < 8) liste.push(`${a[4] || k} ${JSON.stringify(a.slice(0, 3))} → ${JSON.stringify(x.slice(0, 3))}`); }
  }
  return n;
}

let app;
beforeAll(async () => { app = await starten(); }, 600000);
afterAll(async () => { if (app) await app.zu(); });

// La machine des bancs est chargée : un onglet qui « crashe » (mémoire) est rouvert, deux fois au plus.
async function durchgang(init, versuch = 0) {
  const p = await seite(app, TELEFONE.se320);
  try {
    for (const f of init) await p.addInitScript(f);
    await maOeffnen(app, p);
    // relecture : la pastille de bienvenue (.wtoast, fixe, s'efface seule) décale les clés de chemin du DOM tant qu'elle
    // est là — un passage la mesurait, l'autre non (écarts « div.maapp » faux : banc rouge par intermittence)
    await p.waitForFunction(() => !document.querySelector(".wtoast"), null, { timeout: 20000 }).catch(() => {});
    const R = {};
    for (const t of TABS) { await maTab(p, t); R[t] = await p.evaluate(MESSEN); }
    return R;
  } catch (e) {
    if (versuch < 2 && /crash/i.test(String(e && e.message))) return durchgang(init, versuch + 1);
    throw e;
  } finally { await p.context().close().catch(() => {}); }
}

describe("MOBIL-A · P1?-a · iOS 15 simulé dans Chromium (app du Mitarbeiter, 320 px)", () => {
  let A, B, C;
  it("A · Chromium récent : le repli ne se pose pas", async () => {
    A = await durchgang([]);
    for (const t of TABS) { expect(A[t].zwillinge, t).toBe(0); expect(A[t].aus, t).toBe(0); }
  }, 900000);
  it("B · ce qu'un iOS 15 voit sans repli : des couleurs tombent (le témoin voit la faute)", async () => {
    B = await durchgang([OHNE_REPLI]);   // CSS.supports intact : le repli ne se pose pas, on ne voit que la chute
    const n = TABS.reduce((s, t) => s + abweichend(B[t], A[t]), 0);
    expect(n, "éléments dont une couleur tombe sans repli").toBeGreaterThan(5);
  }, 900000);
  it("C · « iOS 15 » avec le repli : jumelles posées, rien ne défile en travers, pas plus de texte invisible qu'en A", async () => {
    C = await durchgang([IOS15]);
    for (const t of TABS) {
      expect(C[t].zwillinge, `${t} : jumelles`).toBeGreaterThan(0);
      expect(C[t].aus, `${t} : originales éteintes`).toBe(C[t].zwillinge);
      expect(C[t].quer, `${t} : défilement en travers`).toBeLessThanOrEqual(0);
      expect(C[t].unsichtbar.length, `${t} : ${JSON.stringify(C[t].unsichtbar.slice(0, 6))}`).toBeLessThanOrEqual(A[t].unsichtbar.length);
      // fidélité : avec le repli, au plus la moitié des écarts que laisse la chute (B), écran par écran
      const bsp = [];
      expect(abweichend(C[t], A[t], bsp), `${t} : écarts de couleur avec repli (sans : ${abweichend(B[t], A[t])}) ${bsp.join(" | ")}`).toBeLessThanOrEqual(Math.floor(abweichend(B[t], A[t]) / 2));
    }
    // MOBIL_A_BERICHT=<fichier> : les chiffres du passage, pour le rapport
    if (process.env.MOBIL_A_BERICHT) {
      const zahlen = Object.fromEntries(TABS.map((t) => [t, { ecartsSansRepli: abweichend(B[t], A[t]), ecartsAvecRepli: abweichend(C[t], A[t]),
        invisiblesA: A[t].unsichtbar.length, invisiblesC: C[t].unsichtbar.length, jumelles: C[t].zwillinge }]));
      fs.writeFileSync(process.env.MOBIL_A_BERICHT, JSON.stringify(zahlen, null, 1));
    }
  }, 900000);
  it("D · « iOS 15.0 – 15.3 » (sans :has non plus) : jumelles posées, rien ne défile en travers", async () => {
    const D = await durchgang([IOS150]);
    for (const t of TABS) {
      expect(D[t].zwillinge, `${t} : jumelles`).toBeGreaterThan(0);
      expect(D[t].quer, `${t} : défilement en travers`).toBeLessThanOrEqual(0);
    }
    expect(app.fremd).toEqual([]);
  }, 900000);
});
