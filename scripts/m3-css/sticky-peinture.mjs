// =============================================================================
//  M3.audit-admin · W11-chat-sticky — LE `sticky-transparent` DE chat⧉neue-nachricht EST-IL RÉEL ?
//  Ordre du chef : « fais défiler le contenu sous la bande collante et lis PAR LA PEINTURE
//  (elementsFromPoint) si le texte passe à travers, en clair et en sombre. Si un voile opaque d'un
//  parent le couvre déjà, c'est un faux positif : nomme-le, ne le corrige pas. »
//
//  DEUX ANGLES, parce qu'aucun des deux ne suffit seul :
//   (1) LA PILE — document.elementsFromPoint aux points où la feuille peint SON PROPRE texte.
//       Limite assumée : elementsFromPoint lit le POINTAGE, pas la peinture ; il saute un élément
//       en pointer-events:none. D'où l'angle 2.
//   (2) LES PIXELS — on photographie les zones de texte, on fait défiler le contenu DERRIÈRE, on
//       rephotographie. Pixels identiques = rien ne passe à travers. C'est la peinture vraie.
//
//  TÉMOIN DE VÉRITÉ (sans lui la mesure ne prouve rien) : une zone de voile NU, hors de la feuille,
//  doit CHANGER au même défilement. Si elle ne change pas, le fond n'a pas bougé et la case est NULLE,
//  pas « propre ». Un banc qui ne peut pas échouer ne mesure rien.
//
//  AUCUN TEXTE MESURÉ N'EST ÉCRIT : la sortie ne porte que de la géométrie et des comptes. Les noms
//  des destinataires sont peints dans cette feuille ; une mesure n'a pas besoin de les recopier.
// =============================================================================
import { pruefe, abriter, weltPruefen, maMid } from "./abri.mjs";
if (!process.env.VITEST) { console.error("INTERDIT hors vitest (A …1mqz)"); process.exit(2); }
import { createServer } from "vite"; import { chromium } from "playwright"; import fs from "node:fs";

const ARGS = globalThis.__M3_ARGS || [];
const arg = (n, d) => { const i = ARGS.indexOf(n); return i >= 0 ? ARGS[i + 1] : d; };
const SORTIE = arg("--out", "sticky-peinture.json");
const LARGEURS = arg("--largeurs", "320,360,390,412,768,820,1180,1280,1440,1920").split(",").map(Number);

// --------------------------------------------------------------- dans la page
const DEDANS = () => {
  const hote = document.querySelector('[data-anker="ma-team-b1.neu-blatt"]');
  if (!hote) return { err: "hote-absent" };
  const scrim = hote.querySelector(".mx-scrim");
  const sheet = hote.querySelector(".mx-sheet");
  const kopf = hote.querySelector(".mx-sh-h");
  const corps = hote.querySelector(".mx-sh-b");
  if (!scrim || !sheet) return { err: "voile-ou-feuille-absent" };

  // alpha d'une couleur CSS, lue par le navigateur lui-même (gère color(srgb …) comme rgba()).
  // Une couleur ILLISIBLE reste transparente : le défaut est alors tenu pour RÉEL, jamais l'inverse.
  const cv = document.createElement("canvas"); cv.width = cv.height = 1;
  const g = cv.getContext("2d", { willReadFrequently: true });
  const alpha = (c) => { g.clearRect(0, 0, 1, 1); g.fillStyle = "rgba(0,0,0,0)"; try { g.fillStyle = c; } catch { /* illisible */ } g.fillRect(0, 0, 1, 1); return g.getImageData(0, 0, 1, 1).data[3] / 255; };
  const opaque = (el) => { const s = getComputedStyle(el); if (s.backgroundImage !== "none") return true; return alpha(s.backgroundColor) >= 0.99; };
  const R = (r) => ({ x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) });

  // rectangles des TEXTES d'un sous-arbre (Range, donc le vrai rectangle peint du glyphe)
  const texteRects = (racine, max) => {
    const out = []; const w = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT);
    let n; while ((n = w.nextNode()) && out.length < max) {
      if (!(n.nodeValue || "").trim()) continue;
      const rg = document.createRange(); rg.selectNodeContents(n);
      const rc = [...rg.getClientRects()].find((r) => r.width >= 6 && r.height >= 6);
      if (rc) out.push(rc);
    }
    return out;
  };
  // un élément peint-il DU TEXTE À LUI au point (x,y) ?
  const texteIci = (el, x, y) => {
    for (const n of el.childNodes) {
      if (n.nodeType !== 3 || !(n.nodeValue || "").trim()) continue;
      const rg = document.createRange(); rg.selectNodeContents(n);
      for (const r of rg.getClientRects()) if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return true;
    }
    return false;
  };

  const rectsT = texteRects(sheet, 10);
  const pts = rectsT.map((r) => ({ x: Math.round(r.left + Math.min(r.width / 2, 8)), y: Math.round(r.top + r.height / 2) }));

  // (1) la pile aux points de texte de la feuille
  const pile = pts.map((p) => {
    const st = document.elementsFromPoint(p.x, p.y);
    let iOpaque = -1;
    for (let i = 0; i < st.length; i++) if (opaque(st[i])) { iOpaque = i; break; }
    const plafond = iOpaque < 0 ? st.length - 1 : iOpaque;   // au-delà du premier opaque, plus rien ne se voit
    let derriereVisible = 0, derriereAvecTexte = 0;
    for (let i = 0; i <= plafond; i++) { if (hote.contains(st[i])) continue; derriereVisible++; if (texteIci(st[i], p.x, p.y)) derriereAvecTexte++; }
    return { ...p, n: st.length, iOpaque, premierOpaque: iOpaque < 0 ? null : (st[iOpaque].className || st[iOpaque].tagName).toString().trim().split(/\s+/).slice(0, 2).join("."), dansHote: hote.contains(st[0]), derriereVisible, derriereAvecTexte };
  });

  // le défileur DERRIÈRE la feuille (le plus gros débordement hors de l'hôte)
  const cands = [document.scrollingElement, ...document.querySelectorAll("*")]
    .filter((e) => e && e.nodeType === 1 && !hote.contains(e) && e.scrollHeight - e.clientHeight > 80);
  cands.sort((a, b) => (b.scrollHeight - b.clientHeight) - (a.scrollHeight - a.clientHeight));
  const def = cands[0] || null;
  if (def) { def.setAttribute("data-m3-defileur", "1"); }

  // la bande collante au sens courant : l'en-tête de la feuille. Le corps défile-t-il DESSOUS ?
  const kopfR = kopf ? kopf.getBoundingClientRect() : null;
  const corpsR = corps ? corps.getBoundingClientRect() : null;

  return {
    vw: innerWidth, vh: innerHeight,
    hote: { rect: R(hote.getBoundingClientRect()), pos: getComputedStyle(hote).position, bgAlpha: +alpha(getComputedStyle(hote).backgroundColor).toFixed(3) },
    voile: { rect: R(scrim.getBoundingClientRect()), pos: getComputedStyle(scrim).position, bgAlpha: +alpha(getComputedStyle(scrim).backgroundColor).toFixed(3) },
    feuille: { rect: R(sheet.getBoundingClientRect()), bgAlpha: +alpha(getComputedStyle(sheet).backgroundColor).toFixed(3) },
    enTete: kopfR ? { rect: R(kopfR), pos: getComputedStyle(kopf).position, bgAlpha: +alpha(getComputedStyle(kopf).backgroundColor).toFixed(3) } : null,
    corps: corpsR ? { rect: R(corpsR), defilable: corps.scrollHeight - corps.clientHeight, recouvreEnTete: kopfR ? +(Math.min(kopfR.bottom, corpsR.bottom) - Math.max(kopfR.top, corpsR.top)).toFixed(1) : null } : null,
    nTextes: rectsT.length, rectsTexte: rectsT.map(R), pile,
    defileur: def ? { tag: def.tagName.toLowerCase(), de: def.scrollHeight - def.clientHeight, top: Math.round(def.scrollTop) } : null,
  };
};

const DEFILE = (dy) => {
  const d = document.querySelector('[data-m3-defileur="1"]') || document.scrollingElement;
  if (!d) return { bouge: 0 };
  const a = d.scrollTop; d.scrollTop = a + dy; return { bouge: Math.round(d.scrollTop - a) };
};
const DEFILE_CORPS = (dy) => {
  const c = document.querySelector('[data-anker="ma-team-b1.neu-blatt"] .mx-sh-b');
  if (!c) return { bouge: 0 };
  const a = c.scrollTop; c.scrollTop = a + dy; return { bouge: Math.round(c.scrollTop - a) };
};

// --------------------------------------------------------------------- lancement
const srv = await createServer({ configFile: "vite.config.js", logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await srv.listen(); pruefe(srv);
const basis = "http://127.0.0.1:" + srv.httpServer.address().port;
const b = await chromium.launch(); const fremd = []; const out = [];

const clip = (r, vw, vh) => {
  const x = Math.max(0, Math.min(r.x, vw - 1)), y = Math.max(0, Math.min(r.y, vh - 1));
  const w = Math.max(1, Math.min(r.w, vw - x)), h = Math.max(1, Math.min(r.h, vh - y));
  return { x, y, width: w, height: h };
};

for (const theme of ["dunkel", "hell"]) for (const largeur of LARGEURS) {
  const vh = largeur < 500 ? 780 : 900;
  const ctx = await b.newContext({ hasTouch: largeur <= 1180, viewport: { width: largeur, height: vh }, colorScheme: theme === "dunkel" ? "dark" : "light", reducedMotion: "reduce" });
  if (theme === "dunkel") await ctx.addInitScript(() => { try { localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch { /* */ } });
  await abriter(ctx, fremd);
  const p = await ctx.newPage(); p.setDefaultTimeout(30000);
  const cas = { largeur, theme, tactile: largeur <= 1180 };
  try {
    await p.goto(basis + "/?dev=ma&mid=" + maMid() + "&welt=ma"); await weltPruefen(p);
    await p.waitForSelector('[data-anker^="ma-tab-"]', { timeout: 120000 }); await p.waitForTimeout(1200);
    await p.evaluate(() => document.querySelector('[data-anker="ma-tab-chat"]')?.click()); await p.waitForTimeout(1200);
    const ouvert = await p.evaluate(() => { const e = [...document.querySelectorAll('button,[role="button"]')].find((n) => n.getClientRects().length && /Neue(r)? (Nachricht|Chat)/.test((n.textContent || "") + (n.getAttribute("aria-label") || ""))); if (!e) return false; e.click(); return true; });
    cas.ouvreur = ouvert;
    await p.waitForTimeout(900);
    const m = await p.evaluate(DEDANS);
    Object.assign(cas, m);
    if (m.err) { out.push(cas); await ctx.close(); continue; }

    // --- (2) les pixels. Zones de TEXTE de la feuille + un carré bien à l'intérieur + le TÉMOIN.
    const zones = [];
    for (const r of m.rectsTexte.slice(0, 6)) zones.push({ nom: "texte", c: clip({ x: r.x - 1, y: r.y - 1, w: r.w + 2, h: r.h + 2 }, m.vw, m.vh) });
    const f = m.feuille.rect;
    if (f.w > 80 && f.h > 80) zones.push({ nom: "feuille-interieur", c: clip({ x: f.x + 30, y: f.y + 30, w: f.w - 60, h: Math.min(f.h - 60, 200) }, m.vw, m.vh) });
    // témoin : voile NU au-dessus de la feuille (hors feuille). Doit CHANGER.
    const hTemoin = f.y - 10;
    if (hTemoin >= 20) zones.push({ nom: "TÉMOIN-voile-nu", c: clip({ x: 4, y: 4, w: m.vw - 8, h: Math.min(hTemoin, 160) }, m.vw, m.vh), temoin: true });

    const avant = []; for (const z of zones) avant.push(await p.screenshot({ clip: z.c }));
    const d1 = await p.evaluate(DEFILE, 240);
    await p.waitForTimeout(350);
    const apres = []; for (const z of zones) apres.push(await p.screenshot({ clip: z.c }));
    cas.defilementDerriere = d1.bouge;
    cas.zones = zones.map((z, i) => ({ nom: z.nom, temoin: !!z.temoin, rect: z.c, identique: avant[i].equals(apres[i]) }));

    // --- la bande : le corps de la feuille défile-t-il SOUS l'en-tête ?
    if (m.enTete && m.corps && m.corps.defilable > 20) {
      const cz = clip({ x: m.enTete.rect.x + 2, y: m.enTete.rect.y + 2, w: m.enTete.rect.w - 4, h: m.enTete.rect.h - 4 }, m.vw, m.vh);
      const a2 = await p.screenshot({ clip: cz });
      const d2 = await p.evaluate(DEFILE_CORPS, 300);
      await p.waitForTimeout(300);
      const b2 = await p.screenshot({ clip: cz });
      cas.enTeteSousDefilement = { defilementCorps: d2.bouge, identique: a2.equals(b2) };
    } else cas.enTeteSousDefilement = { defilementCorps: 0, identique: null, note: "corps non défilable à cette largeur" };
  } catch (e) { cas.erreur = String(e && e.message || e).slice(0, 200); }
  out.push(cas);
  await ctx.close();
}
await b.close(); await srv.close();
fs.writeFileSync(SORTIE, JSON.stringify(out, null, 1));
globalThis.__M3_ERGEBNIS = { fremd };
