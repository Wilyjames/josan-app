// =============================================================================
//  M3.audit-admin · W11-chat-sticky, point 2 — L'IMAGE D'AVATAR TIENT-ELLE DANS SES 44 px ?
//  TeamChats.jsx:72 rend <img class="mx-cav-bild"> SANS attribut de taille, dans un .mx-cav à
//  taille fixe. Question mesurée : l'image déborde-t-elle de son conteneur quand elle arrive ?
//
//  AUCUNE LIGNE DE DEMO NE PORTE D'IMAGE (`bild` vient du profil serveur, nul dans la palette).
//  L'image est donc POSÉE PAR LA MESURE, dans le DOM, à côté d'un .mx-cav existant : ce sont les
//  RÈGLES CSS qui sont en cause, et elles s'appliquent à tout DOM conforme, React ou non. C'est
//  dit ici parce qu'une mesure qui fabrique son sujet doit le déclarer.
//  Image volontairement NON CARRÉE (600×200) : une image carrée tiendrait par chance.
//
//  ROUGE PROUVÉ PAR RETRAIT : la même mesure est refaite après avoir SUPPRIMÉ de la feuille les
//  règles `.mx-cav-bild`. Si la géométrie ne change pas, le banc ne discrimine rien et ne vaut rien.
// =============================================================================
import { pruefe, abriter, weltPruefen, maMid } from "./abri.mjs";
if (!process.env.VITEST) { console.error("INTERDIT hors vitest (A …1mqz)"); process.exit(2); }
import { createServer } from "vite"; import { chromium } from "playwright"; import fs from "node:fs";

const ARGS = globalThis.__M3_ARGS || [];
const arg = (n, d) => { const i = ARGS.indexOf(n); return i >= 0 ? ARGS[i + 1] : d; };
const SORTIE = arg("--out", "cav-bild-geo.json");
const LARGEURS = arg("--largeurs", "320,412,768,1280").split(",").map(Number);

const POSER = async () => {
  const cav = [...document.querySelectorAll(".mx-trow .mx-cav, .mx-row .mx-cav")].find((e) => e.getClientRects().length);
  if (!cav) return { err: "aucun .mx-cav visible" };
  const c = document.createElement("canvas"); c.width = 600; c.height = 200;
  const g = c.getContext("2d"); g.fillStyle = "#c04040"; g.fillRect(0, 0, 600, 200);
  g.fillStyle = "#4060c0"; g.fillRect(0, 0, 300, 100);
  const img = document.createElement("img");
  img.className = "mx-cav-bild"; img.alt = ""; img.src = c.toDataURL("image/png");
  cav.dataset.m3Cav = "1";
  // l'icône SVG laisse la place, comme le fait le rendu réel (ternaire bild ? img : icône)
  for (const n of [...cav.children]) n.style.display = "none";
  cav.appendChild(img);
  await img.decode().catch(() => {});
  return { ok: true, intrinseque: img.naturalWidth + "×" + img.naturalHeight };
};

const LIRE = () => {
  const cav = document.querySelector('[data-m3-cav="1"]');
  const img = cav && cav.querySelector("img.mx-cav-bild");
  const rang = cav && cav.closest(".mx-trow, .mx-row");
  if (!cav || !img) return { err: "sujet absent" };
  const R = (r) => ({ x: +r.left.toFixed(1), y: +r.top.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1) });
  const rc = cav.getBoundingClientRect(), ri = img.getBoundingClientRect();
  const sc = getComputedStyle(cav), si = getComputedStyle(img);
  const deb = { g: +(rc.left - ri.left).toFixed(1), d: +(ri.right - rc.right).toFixed(1), h: +(rc.top - ri.top).toFixed(1), b: +(ri.bottom - rc.bottom).toFixed(1) };
  const max = Math.max(deb.g, deb.d, deb.h, deb.b);
  return {
    cav: R(rc), img: R(ri), rang: rang ? R(rang.getBoundingClientRect()) : null,
    cavOverflow: sc.overflow, imgObjectFit: si.objectFit, imgLargeurCalc: si.width, imgHauteurCalc: si.height,
    debordement: deb, debordementMax: max, tientDedans: max <= 0.5,
  };
};

// retrait du correctif : on supprime toute règle qui parle de .mx-cav-bild
const RETIRER = () => {
  let n = 0; const ou = [];
  for (const f of document.styleSheets) {
    let regles; try { regles = f.cssRules; } catch { continue; }
    for (let i = regles.length - 1; i >= 0; i--) {
      const r = regles[i];
      if (r.selectorText && r.selectorText.includes("mx-cav-bild")) { ou.push((f.ownerNode && f.ownerNode.id) || f.href || "?"); f.deleteRule(i); n++; }
    }
  }
  return { retirees: n, ou: [...new Set(ou)] };
};

const srv = await createServer({ configFile: "vite.config.js", logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await srv.listen(); pruefe(srv);
const basis = "http://127.0.0.1:" + srv.httpServer.address().port;
const b = await chromium.launch(); const fremd = []; const out = [];

for (const theme of ["dunkel", "hell"]) for (const largeur of LARGEURS) {
  const ctx = await b.newContext({ hasTouch: largeur <= 1180, viewport: { width: largeur, height: largeur < 500 ? 780 : 900 }, colorScheme: theme === "dunkel" ? "dark" : "light", reducedMotion: "reduce" });
  if (theme === "dunkel") await ctx.addInitScript(() => { try { localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch { /* */ } });
  await abriter(ctx, fremd);
  const p = await ctx.newPage(); p.setDefaultTimeout(30000);
  const cas = { largeur, theme };
  try {
    await p.goto(basis + "/?dev=ma&mid=" + maMid() + "&welt=ma"); await weltPruefen(p);
    await p.waitForSelector('[data-anker^="ma-tab-"]', { timeout: 120000 }); await p.waitForTimeout(1200);
    await p.evaluate(() => document.querySelector('[data-anker="ma-tab-chat"]')?.click()); await p.waitForTimeout(1500);
    cas.pose = await p.evaluate(POSER);
    if (cas.pose && cas.pose.err) { out.push(cas); await ctx.close(); continue; }
    await p.waitForTimeout(250);
    cas.avecRegles = await p.evaluate(LIRE);
    cas.retrait = await p.evaluate(RETIRER);
    await p.waitForTimeout(250);
    cas.sansRegles = await p.evaluate(LIRE);
  } catch (e) { cas.erreur = String(e && e.message || e).slice(0, 200); }
  out.push(cas);
  await ctx.close();
}
await b.close(); await srv.close();
fs.writeFileSync(SORTIE, JSON.stringify(out, null, 1));
globalThis.__M3_ERGEBNIS = { fremd };
