// =============================================================================
//  H-CSS-POSTFACH (12.11.2026) — BANC NAVIGATEUR du Baustellen-Postfach sur téléphone.
//  Rouge avant le correctif, vert après. Instrument : il ne se lance QUE par vitest
//  (scripts/m3-css/instrument.test.js, sous scripts/m3-css/lanceur-sur.sh), dans un
//  arbre qui porte la garde navigateur @6dfaaf9adb.
//
//  16 cases : 360, 390, 412, 480 px × clair, sombre × texte 100 %, 130 %.
//  Chaque case mesure quatre choses, celles que le propriétaire a vues :
//    1. aucun débordement horizontal de la page ;
//    2. toute cible tactile de l'écran et de son cadre fait au moins 44 × 44
//       (la zone de tap compte : padding et ::after, jamais la taille de police) ;
//    3. le corps du texte ne dépasse pas 16 px à 100 % (20 px à 130 %), et
//       « KW 46 » ne dépasse jamais 20 px ;
//    4. la ligne de contact (nom + 📞 💬 ✉) tient ENTIÈRE dans sa pilule.
//  M3_ARGS : [--out <résultat.json>] [--fotos <dossier>] [--cas <360/hell/100,…>]
// =============================================================================
import { pruefe, abriter, weltPruefen } from "../../../scripts/m3-css/abri.mjs";
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

if (!process.env.VITEST) { console.error("INTERDIT : instrument navigateur hors vitest (A …1mqz)"); process.exit(2); }
const ARGV = globalThis.__M3_ARGS || process.argv;
const arg = (k, d) => { const i = ARGV.indexOf("--" + k); return i > 0 ? ARGV[i + 1] : d; };
const OUT = arg("out", "");
const FOTOS = arg("fotos", "");
const BREITEN = (arg("breiten", "360,390,412,480")).split(",").map(Number);
const THEMES = (arg("themes", "hell,dunkel")).split(",");
const SKALEN = (arg("skalen", "100,130")).split(",").map(Number);

// le cadre mesuré avec l'écran : en-tête, bandeau Ressort, onglets internes, barre du bas
const RAHMEN = ['[data-anker="postfach"]', ".mainbar", ".zentrale", "nav.mobbar", ".nav-faden"];

function messen(rahmen) {
  const sel = (e) => { let s = e.tagName.toLowerCase(); const a = e.getAttribute("data-anker"); if (a) return s + `[data-anker="${a}"]`; const c = (typeof e.className === "string" ? e.className : "").trim().split(/\s+/).filter(Boolean).slice(0, 2); return s + (c.length ? "." + c.join(".") : ""); };
  const txt = (e) => (e.textContent || "").replace(/\s+/g, " ").trim().slice(0, 30);
  const peint = (e) => { if (!e.getClientRects().length) return false; const s = getComputedStyle(e); return s.visibility !== "hidden" && s.display !== "none" && +s.opacity !== 0; };
  const wurzeln = rahmen.map((q) => document.querySelector(q)).filter(Boolean);
  const dans = (e) => wurzeln.some((w) => w.contains(e));
  const fautes = [];
  const vw = window.innerWidth;

  // 0. GARDE DE VÉRITÉ. Sans elle, un écran qui ne se monte pas (module cassé, route
  //    changée) rend un banc VERT qui n'a rien mesuré. Trois choses doivent être là :
  //    l'écran, le marqueur que le correctif pose, et la feuille qu'il insère.
  const ecran = document.querySelector('[data-anker="postfach"]');
  if (!ecran || !peint(ecran)) fautes.push({ regle: "ecran-absent", s: '[data-anker="postfach"]', mesure: "l'écran n'est pas monté" });
  if (!document.documentElement.hasAttribute("data-schirm-postfach")) fautes.push({ regle: "marqueur-absent", s: "html", mesure: "data-schirm-postfach manquant" });
  if (!document.getElementById("postfach-telefon-stil")) fautes.push({ regle: "feuille-absente", s: "head>style", mesure: "postfach-telefon-stil manquant" });

  // 1. débordement horizontal de la page
  const se = document.scrollingElement || document.documentElement;
  const sw = Math.max(se.scrollWidth, document.body.scrollWidth);
  if (sw > vw + 1) fautes.push({ regle: "hscroll", s: "page", mesure: `scrollWidth ${sw} > ${vw}` });

  // 2. cibles : 44 × 44, zone de tap comprise (padding, ::after)
  const CIBLES = 'button, [role="button"], a[href], input:not([type="hidden"]), select, .jw, .linkbtn, .btn, .btn-ghost, .btn-prim, .btn-dark, .wm-navi-knopf, .zentrale-glied, .mobbar button';
  for (const e of document.querySelectorAll(CIBLES)) {
    if (!dans(e) || !peint(e)) continue;
    if (e.closest(".side")) continue;                       // le menu latéral n'est pas de ce lot
    if (e.type === "checkbox" || e.type === "radio") continue;
    const r = e.getBoundingClientRect();
    let w = r.width, h = r.height;
    const ap = getComputedStyle(e, "::after");
    if (ap && ap.content && ap.content !== "none" && ap.position === "absolute") {
      const pw = parseFloat(ap.width), ph = parseFloat(ap.height);
      if (pw > w) w = pw;
      if (ph > h) h = ph;
    }
    if (w < 43.5 || h < 43.5) fautes.push({ regle: "cible<44", s: sel(e), t: txt(e), mesure: `${Math.round(w)}x${Math.round(h)}` });
  }

  // 3. tailles de texte
  const plafondCorps = +document.documentElement.dataset.m3Plafond || 16;
  const TITRES = "h1,h2,h3,h4,.ln-h4,.ln-card-t,.kv,.wm-kw,.modal-h,.sec-h";
  const feuilles = [...document.querySelectorAll("p, li, td, span, div, b, em, label, button")].filter((e) => dans(e) && peint(e) && e.children.length === 0 && (e.textContent || "").trim().length > 2);
  for (const e of feuilles) {
    const f = parseFloat(getComputedStyle(e).fontSize);
    const titre = !!e.closest(TITRES);
    const plafond = titre ? 20 : plafondCorps;           // titres 18–20 px, corps 15–16 px (20 px au cran 130 %)
    if (f > plafond + 0.01) fautes.push({ regle: titre ? "titre>20" : "corps>plafond", s: sel(e), t: txt(e), mesure: `${f}px > ${plafond}px` });
  }
  const kw = document.querySelector(".wm-kw");
  if (kw && peint(kw)) { const f = parseFloat(getComputedStyle(kw).fontSize); if (f > 20.01) fautes.push({ regle: "kw>20", s: ".wm-kw", t: txt(kw), mesure: `${f}px` }); }

  // 3 bis. les champs font 44 px de haut, pas plus
  for (const e of document.querySelectorAll('[data-anker="postfach"] input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]), [data-anker="postfach"] .jw, [data-anker="postfach"] .inp, [data-anker="postfach"] select')) {
    if (!peint(e)) continue;
    const h = e.getBoundingClientRect().height;
    if (h > 46.5) fautes.push({ regle: "champ>44", s: sel(e), t: txt(e), mesure: `${Math.round(h)}px` });
  }

  // 3 ter. la barre du bas tient sur UNE ligne
  for (const b of document.querySelectorAll("nav.mobbar > button")) {
    if (!peint(b)) continue;
    const h = b.getBoundingClientRect().height;
    if (h > 56.5) fautes.push({ regle: "basbar-haute", s: sel(b), t: txt(b), mesure: `${Math.round(h)}px` });
    const l = b.querySelector("span");
    if (l) { const lr = l.getBoundingClientRect(); const lh = parseFloat(getComputedStyle(l).lineHeight) || 14; if (lr.height > lh * 1.6) fautes.push({ regle: "basbar-2-lignes", s: sel(b), t: txt(l), mesure: `libellé ${Math.round(lr.height)}px pour une ligne de ${Math.round(lh)}px` }); }
  }

  // 3 quater. ECART AU CONCEPT tranche par chef-css : jusqu'a 480 px, le bouton du
  //   Postfach dit « Postfach » — ENTIER, sur UNE ligne, sans elision. C'est la
  //   raison meme de l'elargissement : a 412 px, le telephone du proprietaire, le
  //   libelle long s'elidait.
  const bpf = document.querySelector('nav.mobbar > button[data-anker="mobbar-postfach"]');
  if (bpf && peint(bpf)) {
    const l = bpf.querySelector("span");
    const nach = l ? getComputedStyle(l, "::after").content : "";
    if (!/Postfach/.test(nach)) fautes.push({ regle: "libelle-postfach", s: 'button[data-anker="mobbar-postfach"]', t: txt(bpf), mesure: `::after vaut ${nach || "rien"}` });
    if (l && l.scrollWidth > l.clientWidth + 1) fautes.push({ regle: "libelle-elide", s: 'button[data-anker="mobbar-postfach"]', t: txt(l), mesure: `${l.scrollWidth} px de texte pour ${l.clientWidth} px de boite` });
  }

  // 4. la ligne de contact tient dans sa pilule
  for (const p of document.querySelectorAll(".team-pill")) {
    if (!peint(p)) continue;
    const pr = p.getBoundingClientRect();
    if (pr.right > vw + 0.5) fautes.push({ regle: "contact-deborde", s: ".team-pill", t: txt(p), mesure: `pilule droite ${Math.round(pr.right)} > ${vw}` });
    for (const k of p.querySelectorAll("*")) {
      if (!peint(k)) continue;
      const r = k.getBoundingClientRect();
      if (r.right > pr.right + 0.5 || r.left < pr.left - 0.5) fautes.push({ regle: "contact-deborde", s: ".team-pill > " + sel(k), t: txt(k), mesure: `${Math.round(r.left)}–${Math.round(r.right)} hors ${Math.round(pr.left)}–${Math.round(pr.right)}` });
    }
  }
  // 5. « Postfach herunterladen » : AA (4,5:1) ou un vrai etat desactive, avec sa raison.
  const rgb = (v) => { const m = String(v).match(/[\d.]+/g); return m ? m.slice(0, 3).map(Number).concat(m[3] === undefined ? 1 : +m[3]) : null; };
  const lum = ([r, g, b]) => { const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const fond = (e) => { for (let n = e; n; n = n.parentElement) { const c = rgb(getComputedStyle(n).backgroundColor); if (c && c[3] > 0.95) return c; } return [255, 255, 255, 1]; };
  const kontrast = (e) => { const f = rgb(getComputedStyle(e).color); if (!f) return null; const a = lum(f), b = lum(fond(e)); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); };
  for (const e of document.querySelectorAll('[data-anker="postfach"] button, [data-anker="postfach"] a[href]')) {
    if (!peint(e) || !/herunterladen|download/i.test(e.textContent || "")) continue;
    const aus = e.disabled || e.getAttribute("aria-disabled") === "true";
    if (aus) {                                   // un vrai etat desactive doit DIRE pourquoi
      const raison = (e.getAttribute("title") || "") + (e.getAttribute("aria-label") || "") + (e.closest("*") ? (e.parentElement && e.parentElement.textContent) || "" : "");
      if (raison.trim().length < 8) fautes.push({ regle: "desactive-sans-raison", s: sel(e), t: txt(e), mesure: "aucune raison lisible" });
      continue;
    }
    const k = kontrast(e);
    if (k !== null && k < 4.5) fautes.push({ regle: "contraste<AA", s: sel(e), t: txt(e), mesure: k.toFixed(2) + ":1" });
  }
  return fautes;
}

/** Ce que la case a REELLEMENT eu sous la main. Sans ce compte, une regle qui ne
 *  rencontre jamais sa cible passe « verte » sans avoir rien mesure. */
function zaehlen() {
  const n = (q) => document.querySelectorAll(q).length;
  return {
    teamPill: n('[data-anker="postfach"] .team-pill'),
    kontaktAkt: n('[data-anker="postfach"] .team-pill .kontakt-akt > *'),
    kfLtAkt: n('[data-anker="postfach"] .kf-lt-akt'),
    zentraleGlied: n(".zentrale .zentrale-glied"),
    mobbarKnopf: n("nav.mobbar > button"),
    mobbarPostfach: n('nav.mobbar > button[data-anker="mobbar-postfach"]'),
    felder: n('[data-anker="postfach"] input:not([type=hidden]), [data-anker="postfach"] select'),
    download: [...document.querySelectorAll('[data-anker="postfach"] button, [data-anker="postfach"] a[href]')].filter((e) => /herunterladen|download/i.test(e.textContent || "")).length,
  };
}

const server = await createServer({ configFile: "vite.config.js", logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen(); pruefe(server);
const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch();
const fremd = [];
const resultat = { cases: [], fautes: 0 };
if (FOTOS) fs.mkdirSync(FOTOS, { recursive: true });

for (const theme of THEMES) {
  for (const skala of SKALEN) {
    const ctx = await browser.newContext({ hasTouch: true, viewport: { width: BREITEN[0], height: 780 }, colorScheme: theme === "dunkel" ? "dark" : "light", reducedMotion: "reduce" });
    await ctx.addInitScript(([t, s]) => { try { localStorage.setItem("josan:anzeige", JSON.stringify({ theme: t, fsProzent: s })); } catch { /* stockage refusé */ } }, [theme, skala]);
    await abriter(ctx, fremd);
    const page = await ctx.newPage();
    page.setDefaultTimeout(30000);
    await page.goto(basis + "/?dev=dispo&welt=komm");
    await weltPruefen(page);
    await page.getByText("Verwaltung", { exact: true }).first().click({ timeout: 120000 });
    await page.waitForSelector(".side [data-view]", { state: "attached", timeout: 120000 });
    await page.waitForTimeout(1200);
    await page.evaluate(() => document.querySelector('.side [data-view="postfach"]').click());
    await page.waitForTimeout(1500);
    for (const breite of BREITEN) {
      await page.setViewportSize({ width: breite, height: 780 });
      await page.waitForTimeout(500);
      await page.evaluate((p) => { document.documentElement.dataset.m3Plafond = String(p); }, skala <= 100 ? 16 : 20);
      const fautes = await page.evaluate(messen, RAHMEN);
      const noeuds = await page.evaluate(() => document.querySelectorAll('[data-anker="postfach"] *').length);
      const vu = await page.evaluate(zaehlen);
      resultat.cases.push({ breite, theme, skala, noeuds, vu, fautes });
      resultat.fautes += fautes.length;
      if (FOTOS) await page.screenshot({ path: path.join(FOTOS, `${breite}-${theme}-${skala}.png`) });
    }
    await ctx.close();
  }
}
await browser.close(); await server.close();
const parRegle = {};
for (const c of resultat.cases) for (const f of c.fautes) parRegle[f.regle] = (parRegle[f.regle] || 0) + 1;
resultat.parRegle = parRegle;
resultat.casesAvecFaute = resultat.cases.filter((c) => c.fautes.length).length;
resultat.vuMin = {};
for (const k of Object.keys(resultat.cases[0].vu)) resultat.vuMin[k] = Math.min(...resultat.cases.map((c) => c.vu[k]));
resultat.jamaisVu = Object.keys(resultat.vuMin).filter((k) => resultat.vuMin[k] === 0);
if (OUT) fs.writeFileSync(OUT, JSON.stringify(resultat, null, 1) + "\n");
console.log(`banc postfach : ${resultat.cases.length} cases, ${resultat.casesAvecFaute} avec faute, ${resultat.fautes} fautes ${JSON.stringify(parRegle)}`);
console.log(`vu par case (minimum) : ${JSON.stringify(resultat.vuMin)}${resultat.jamaisVu.length ? " — JAMAIS VU : " + resultat.jamaisVu.join(", ") : ""}`);
globalThis.__M3_ERGEBNIS = { fremd: fremd.slice() };
if (resultat.fautes) throw new Error(`BANC ROUGE : ${resultat.fautes} fautes sur ${resultat.casesAvecFaute}/${resultat.cases.length} cases — ${JSON.stringify(parRegle)}`);
console.log("BANC VERT");
