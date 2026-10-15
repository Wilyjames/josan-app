// Captures du film du Mitarbeiter, scène par scène (video/mitarbeiter/themen.mjs).
// Clause 492 : « les captures doivent etre moderne... premium ». Clause 496 :
// une vidéo par thème, toutes les fonctions. Clause 503 : « refait toi meme les
// captures ultra premium..le maxi de capture possible par video et par theme ».
//
//   node scripts/handbuch/video-szenen.mjs de,tr [thème ou scène, …]
//   JOSAN_URL (défaut http://localhost:5211), JOSAN_SZENEN_OUT (défaut output/video-mitarbeiter/szenen)
//   JOSAN_DUNKEL=1 : capture aussi la variante sombre des scènes marquées dunkel
//
// Démo isolée (?dev=dispo + sessionStorage josan_demo=1) : aucune écriture vers
// une base. Chaque scène dit son profil, son onglet et ses gestes ; une scène
// peut porter des PARTIES (teile) : chaque partie est un geste de plus que la
// voix nomme, et donne sa propre capture (ou le même écran avec un autre
// rectangle). Le rectangle à mettre en valeur est MESURÉ ici, en pixels CSS de
// l'écran (390 × 844), et écrit dans manifest-<lang>.json. Aucun anneau n'est
// dessiné dans l'image, aucun bandeau de test, aucun toast, aucun curseur.
// Une capture n'est gardée que si deux prises à 500 ms sont identiques (rendu
// complet) ; PNG à facteur 3 (1170 × 2532).
import puppeteer from "puppeteer-core";
import { existsSync, mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { maskieren, MASK_CSS } from "./maskieren.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const BASE = process.env.JOSAN_URL || "http://localhost:5211";
const OUT = resolve(process.env.JOSAN_SZENEN_OUT || resolve(ICI, "../../output/video-mitarbeiter/szenen"));
const CHROME = process.env.CHROME_PATH || ["C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"].find((c) => existsSync(c));
const LANGUES = (process.argv[2] || "de,tr").split(",").map((s) => s.trim()).filter(Boolean);
const NUR = process.argv[3] ? new Set(process.argv[3].split(",").map((s) => s.trim())) : null;
const DUNKEL = process.env.JOSAN_DUNKEL === "1";
const TEL = { width: 390, height: 844, deviceScaleFactor: 3 };
const BUREAU = { width: 1600, height: 1000, deviceScaleFactor: 1.5 };
const UA = {
  iphone: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1",
  android: "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Mobile Safari/537.36",
};
mkdirSync(OUT, { recursive: true });

const { THEMEN } = await import(pathToFileURL(resolve(ICI, "../../video/mitarbeiter/themen.mjs")).href);

const SHOT_CSS = `
.demo-bar{display:none!important}
.demoact .mainbar{top:0!important}
.wtoast,.toast,.toasts{display:none!important}
.bday-banner{display:none!important}
#josan-umgebung,[aria-label*="Testumgebung"]{display:none!important}
*{caret-color:transparent!important;scroll-behavior:auto!important;animation-duration:0s!important;transition-duration:0s!important}
::-webkit-scrollbar{display:none!important}
/* 08.10, 14 h 05 : défaut réel de l'app (styles.js 19108 ôte le fond de .mc-sakra, mais
   .mc-sakra.self garde color:#fff) : « Du bist Sakra dieser Schicht » s'écrit blanc sur
   blanc. Le film le montre dans la couleur de la ligne Sakra ordinaire ; l'app reste à corriger. */
.maapp .mc-sakra.self{color:#7a5f12!important}
${MASK_CSS}
`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let L = "de";
const manifest = {};
const fehlt = [];
let anzahl = 0;

// les libellés possibles d'un texte allemand dans la langue de la tête : ce que
// tt() rend, la clé en capitales (titres des sections), puis les clés qui
// COMMENCENT par le libellé (« 🗺 Route », « ⏰ Wecker laden (.ics) »), enfin
// celles qui le contiennent ; l'allemand reste en dernier recours
async function tr(page, de) {
  if (L === "de") return [de];
  return page.evaluate(async (s, l) => {
    const m = await import("/src/i18n.js");
    await m.uebersetzungenLaden(l);
    const d = (await import("/src/i18n.auto.js")).default[l] || {};
    const n = (x) => x.toLocaleLowerCase("de").replace(/^[^\p{L}\p{N}]+/u, "").replace(/\s+/g, " ").trim();
    const kurz = (x) => x.replace(/^[^\p{L}\p{N}]+/u, "").replace(/\s*\([^)]*\)/g, "").replace(/\s+[—–-]\s+.*$/, "").replace(/[\s✓✔]+$/u, "").trim();
    const out = [];
    const add = (x) => { if (x && x !== s && !out.includes(x)) out.push(x); };
    add(m.ttFor(l, s)); add(m.ttFor(l, s.toUpperCase()));
    const ns = n(s);
    const keys = Object.keys(d).filter((x) => x.length < s.length + 40);
    keys.filter((x) => n(x).startsWith(ns)).sort((a, b) => a.length - b.length).slice(0, 3).forEach((k) => add(kurz(d[k])));
    keys.filter((x) => n(x).includes(ns)).sort((a, b) => a.length - b.length).slice(0, 2).forEach((k) => add(kurz(d[k])));
    out.push(s);
    return out;
  }, de, L).catch(() => [de]);
}

// le plus petit élément visible dont le texte contient l'un des libellés
async function finde(page, libelles, nurKnopf) {
  return page.evaluate((TT, knopf, lang) => {
    const norm = (s) => (s || "").replace(/\s+/g, " ").trim().toLocaleLowerCase(lang);
    const sel = knopf ? "button,a,summary,label,[role=button],[role=tab]" : "button,a,summary,label,h1,h2,h3,h4,b,strong,span,div,p,li,[role=button],[role=tab]";
    for (const T of TT) {
      const c = norm(T);
      if (!c) continue;
      const kand = [...document.querySelectorAll(sel)].filter((e) => {
        const r = e.getBoundingClientRect();
        if (!r.width || !r.height) return false;
        const t = norm(e.innerText || e.textContent);
        return t.includes(c) && t.length < c.length + 60;
      }).sort((a, b) => {
        const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
        return ra.width * ra.height - rb.width * rb.height;
      });
      if (kand.length) {
        const e = kand[0];
        const id = "vz-" + Math.random().toString(36).slice(2);
        e.setAttribute("data-vz", id);
        return id;
      }
    }
    return null;
  }, libelles, !!nurKnopf, L);
}

async function libelles(page, de) { return [...new Set([...(await tr(page, de)), de])]; }

async function geste(page, g) {
  if (typeof g === "string") {
    const id = await finde(page, await libelles(page, g), true) || await finde(page, await libelles(page, g), false);
    if (!id) return false;
    await page.evaluate((i) => { const e = document.querySelector(`[data-vz="${i}"]`); e.scrollIntoView({ block: "center" }); e.click(); }, id);
    await sleep(1100);
    return true;
  }
  if (g.sel) {
    const ok = await page.evaluate((s) => { const e = [...document.querySelectorAll(s)].find((x) => x.getBoundingClientRect().width); if (!e) return false; e.click(); return true; }, g.sel);
    await sleep(1100);
    return ok;
  }
  if (g.tippe) {
    // saisie dans un champ : valeur de démonstration, jamais envoyée
    const ok = await page.evaluate((s) => { const e = [...document.querySelectorAll(s)].find((x) => x.getBoundingClientRect().width); if (!e) return false; e.focus(); return true; }, g.tippe);
    if (!ok) return false;
    await page.keyboard.type(L === "tr" && g.textTr ? g.textTr : g.text, { delay: 8 });
    await page.evaluate(() => document.activeElement?.blur());
    await sleep(300);
    return true;
  }
  if (g.zu) {
    const id = await finde(page, await libelles(page, g.zu), false);
    if (!id) return false;
    await page.evaluate((i) => {
      const e = document.querySelector(`[data-vz="${i}"]`);
      const box = e.closest(".sec,section,.card") || e;
      box.scrollIntoView({ block: "start" });
      window.scrollBy(0, -96);
      document.querySelectorAll("*").forEach((x) => { if (x.scrollHeight > x.clientHeight + 40 && getComputedStyle(x).overflowY.match(/auto|scroll/) && x.contains(e)) { const rr = e.getBoundingClientRect(); x.scrollTop += rr.top - 120; } });
    }, id);
    await sleep(800);
    return true;
  }
  if (g.scroll) {
    const ok = await page.evaluate((s) => { const e = [...document.querySelectorAll(s)].find((x) => x.getBoundingClientRect().width); if (!e) return false; e.scrollIntoView({ block: "start" }); window.scrollBy(0, -72); return true; }, g.scroll);
    await sleep(700);
    return ok;
  }
  if (g.warte && !g.js) { await sleep(g.warte); return true; } // un js porte aussi un « warte » : il passe plus bas
  // { css } : une règle pour cette page seulement (08.10, 14 h 20 : la barre collante du
  // Plan, .cbar, recouvrait le bloc Notfall, dernier de la page)
  // { js } : un geste écrit dans la page, pour semer dans le monde de démo jetable
  // (sessionStorage josan_demo) ce que la démo n a pas ; rend vrai si le semis a pris
  if (g.js) { const ok = await page.evaluate(`(async()=>{${g.js}})()`).catch((e) => { console.log("  ! js : " + e.message); return false; }); console.log("  js → " + String(ok).slice(0, 80)); await sleep(g.warte || 1500); return !!ok; }
  // { zeichne: sel } : une signature tracée au doigt dans le pavé (SignaturPad.jsx écoute
  // les pointer events) ; 08.10, 15 h, demande de la coordination pour le thème 6
  if (g.zeichne) {
    const r = await page.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; }, g.zeichne);
    if (!r) return false;
    const [x0, y0, w, h] = r;
    const P = (u, v) => [x0 + w * u, y0 + h * v];
    const zug = async (pts) => { await page.mouse.move(...P(...pts[0])); await page.mouse.down(); for (const p of pts.slice(1)) await page.mouse.move(...P(...p), { steps: 6 }); await page.mouse.up(); };
    const welle = []; for (let i = 0; i <= 40; i++) { const u = 0.12 + 0.62 * i / 40; welle.push([u, 0.55 - 0.22 * Math.sin(i / 40 * Math.PI * 3.2) * (1 - i / 60)]); }
    await zug([[0.10, 0.70], [0.13, 0.30], [0.17, 0.62], [0.21, 0.32], [0.24, 0.66]]);
    await zug(welle);
    await zug([[0.70, 0.72], [0.88, 0.66]]);
    await page.mouse.move(0, 0);
    await sleep(400);
    return true;
  }
  if (g.css) { await page.addStyleTag({ content: g.css }).catch(() => {}); await sleep(300); return true; }
  return true;
}

// le rectangle à mettre en valeur : un bouton tel quel ; une étiquette trop
// fine monte au bloc qui porte le geste ; une carte entière si elle tient à l'écran
async function messe(page, fokus) {
  await artefakte(page);
  if (!fokus) return null;
  let id = null;
  // { text, eng } : un libellé ; eng = la ligne elle-même, sans monter à la carte (08.10, 13 h 50)
  if (typeof fokus === "string" || fokus.text) id = await finde(page, await libelles(page, fokus.text || fokus), false);
  else if (fokus.sel) id = await page.evaluate((s, alle, n) => {
    const es = [...document.querySelectorAll(s)].filter((x) => { const r = x.getBoundingClientRect(); return r.width && r.height; });
    if (!es[n]) return null;
    const i = "vz-" + Math.random().toString(36).slice(2);
    es[n].setAttribute("data-vz", i);
    if (alle) es.forEach((e) => e.setAttribute("data-vz-alle", i));
    return i;
  }, fokus.sel, !!fokus.alle, fokus.n || 0);
  if (!id) return null;
  return page.evaluate((i, eng) => {
    const e = document.querySelector(`[data-vz="${i}"]`);
    const r0 = e.getBoundingClientRect();
    if (r0.bottom < 60 || r0.top > innerHeight - 60) e.scrollIntoView({ block: "center" });
    // 08.10, 15 h 30 : une zone dans le bas de l écran obligeait le film à replier le téléphone
    // (texte trop petit) ; on la remonte vers le tiers haut quand la page peut défiler
    else if (r0.top > innerHeight * 0.6 && r0.height < innerHeight * 0.45 && !e.closest(".modal,.modal-bg,.jw-blatt,.tabbar")) window.scrollBy(0, r0.top - innerHeight * 0.32);
    let z = e;
    const alle = [...document.querySelectorAll(`[data-vz-alle="${i}"]`)];
    let r;
    if (alle.length > 1) {
      const rs = alle.map((x) => x.getBoundingClientRect());
      r = { left: Math.min(...rs.map((q) => q.left)), top: Math.min(...rs.map((q) => q.top)), right: Math.max(...rs.map((q) => q.right)), bottom: Math.max(...rs.map((q) => q.bottom)) };
    } else {
      if (!eng && !e.matches("button,a,summary,[role=button],[role=tab],input,select,textarea")) {
        const c = e.closest(".sec,section,.card,.modal,[class*=karte],[class*=card]");
        if (c) { const rc = c.getBoundingClientRect(); if (rc.height < innerHeight * 0.62) z = c; }
      }
      // trop fin pour un halo (une étiquette) : le bloc parent qui porte le geste
      let rz = z.getBoundingClientRect();
      let p = z;
      // eng : on monte aussi, mais jamais au-delà d une tuile (160 px)
      while (rz.height < 44 && p.parentElement && p.parentElement !== document.body) {
        const rp = p.parentElement.getBoundingClientRect();
        if (rp.height > innerHeight * 0.62 || (eng && rp.height > 160)) break;
        p = p.parentElement; rz = rp;
      }
      z = p;
      r = z.getBoundingClientRect();
    }
    const pad = eng ? 8 : 6;
    const x = Math.max(4, r.left - pad), y = Math.max(4, r.top - pad);
    return [Math.round(x), Math.round(y), Math.round(Math.min(innerWidth - 4, r.right + pad) - x), Math.round(Math.min(innerHeight - 4, r.bottom + pad) - y)];
  }, id, typeof fokus === "object" && !!fokus.eng);
}

// 08.10, 14 h 10 : la démo n'a pas le droit de lire la table « schulungen » ; la section
// « Meine Unterweisungen & Schulungen » affiche alors « permission denied for table
// schulungen », un artefact de la démo que le film ne montre pas (la section est retirée
// de l'image, l'app n'est pas touchée)
// Appelée AVANT la mesure du rectangle, sinon la page remonte sous un rectangle déjà mesuré.
async function artefakte(page) {
  await page.evaluate(() => {
    for (const e of document.querySelectorAll("p,div,span,small")) {
      if (e.children.length > 3 || !/permission denied/i.test(e.textContent || "")) continue;
      const box = e.closest(".sec,section,.card,[class*=card]");
      if (box && box.getBoundingClientRect().height < innerHeight) box.style.setProperty("display", "none", "important");
    }
  }).catch(() => {});
}

// deux prises à 500 ms identiques : le rendu est complet
async function stabil(page) {
  let a = await page.screenshot({ type: "png" });
  for (let i = 0; i < 4; i++) {
    await sleep(500);
    const b = await page.screenshot({ type: "png" });
    if (a.equals(b)) return b;
    a = b;
  }
  console.log("  ! l'écran bouge encore après 2 s");
  return a;
}

async function foto(page, name, extra) {
  await maskieren(page).catch(() => {});
  await page.mouse.move(0, 0).catch(() => {});
  // une vidéo de fond (page de connexion) ferait bouger l'écran : on la fige
  await page.evaluate(() => document.querySelectorAll("video").forEach((v) => { try { v.pause(); v.currentTime = 1.2; } catch {} })).catch(() => {});
  await artefakte(page);
  await sleep(350);
  const datei = `${L}__${name}${DUNKEL ? "~dunkel" : ""}.png`;
  writeFileSync(resolve(OUT, datei), await stabil(page));
  manifest[name] = { datei, ...extra };
  anzahl++;
  console.log("  · " + datei + (extra.fokus ? "  fokus " + extra.fokus.join(",") : ""));
}

async function schliessen(page) {
  if (!page || page.isClosed()) return;
  for (let i = 0; i < 3; i++) {
    await page.keyboard.press("Escape").catch(() => {});
    await sleep(250);
    const zu = await page.evaluate(() => {
      const b = document.querySelector(".modal-bg .m-x,.modal .m-x")
        || [...document.querySelectorAll("button[aria-label]")].find((x) => /schlie|kapat|close/i.test(x.getAttribute("aria-label")) && x.closest(".tut-blatt,.tut-blatt-kopf,[class*=tut]"));
      if (b) { b.click(); return true; }
      return false;
    });
    if (!zu) break;
    await sleep(300);
  }
}

async function onglet(page, id) {
  if (!id) return;
  await page.evaluate((i) => {
    const t = document.querySelector(`[data-anker="ma-tab-${i}"]`);
    if (t?.classList.contains("on")) document.querySelector(`[data-anker="ma-tab-${i === "heute" ? "plan" : "heute"}"]`)?.click();
  }, id);
  await sleep(250);
  await page.evaluate((i) => document.querySelector(`[data-anker="ma-tab-${i}"]`)?.click(), id);
  await sleep(1500);
  await page.evaluate(() => window.scrollTo(0, 0));
  await sleep(200);
}

async function langueMA(page, code) {
  await page.evaluate(() => document.querySelector(".ma-lang .jw-knopf")?.click());
  await sleep(500);
  await page.evaluate((l) => {
    const z = [...document.querySelectorAll(".ma-lang .jw-zeile, .jw-blatt .jw-zeile")].find((b) => b.textContent.includes(l.toUpperCase()));
    z?.click();
  }, code);
  await sleep(2200);
  await page.keyboard.press("Escape").catch(() => {});
  if (code === "tr") {
    const ok = await page.evaluate(() => /Bugün/.test(document.querySelector(".tabbar")?.textContent || ""));
    if (!ok) console.log("  ! la tête n'est pas en turc (« Bugün » absent)");
  }
}

// le thème sombre : le bouton « Auf dunkel umschalten » du Profil, Anzeige
async function thema(page, dunkel) {
  await onglet(page, "profil");
  const ist = await page.evaluate(() => document.documentElement.dataset.theme === "dark");
  if (ist !== dunkel) {
    await page.evaluate(() => {
      const b = [...document.querySelectorAll("button")].find((x) => /umschalten/.test(x.textContent));
      b?.click();
    });
    await sleep(900);
  }
}

// le premier démarrage pas fait (Fabian) : « Später einrichten » ne répond qu'à
// un vrai clic de souris, pas à element.click()
async function ueberspringen(page) {
  const p = await page.evaluate(() => {
    const b = [...document.querySelectorAll("button,a,span,div,p")].filter((x) => /Später einrichten|Daha sonra/i.test(x.textContent) && x.textContent.length < 80)
      .sort((a, c) => a.textContent.length - c.textContent.length)[0];
    if (!b) return null;
    b.scrollIntoView({ block: "center" });
    const r = b.getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 2];
  });
  if (p) { await page.mouse.click(p[0], p[1]); await sleep(1500); }
}

// { uhr } : l horloge de la page avancée ou reculée (08.10, 16 h 55) ; le bloc « Team melden »
// du Sakra ne naît que le jour même, et la démo n a aucun Sakra avec une équipe AUJOURD HUI :
// on se place au mardi de la même semaine, où Fabian est Sakra à Kaiserslautern avec Dorian.
async function profil(browser, name, uhr) {
  const page = await browser.newPage();
  if (uhr) await page.evaluateOnNewDocument((ziel) => {
    const D = Date, off = new D(ziel).getTime() - D.now();
    class F extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() + off); } static now() { return D.now() + off; } }
    window.Date = F;
  }, uhr);
  page.on("dialog", (d) => d.dismiss().catch(() => {}));
  page.on("filechooser", (fc) => fc.cancel().catch(() => {}));
  await page.setUserAgent(UA.iphone);
  await page.setViewport(BUREAU);
  await page.goto(BASE + "/", { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.evaluate(() => sessionStorage.setItem("josan_demo", "1"));
  await page.goto(BASE + "/?dev=dispo", { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForSelector(".drp-btn", { timeout: 120000 });
  await sleep(2500);
  await page.evaluate(() => document.querySelector(".drp-btn")?.click());
  await sleep(400);
  const ok = await page.evaluate((n) => {
    const b = [...document.querySelectorAll(".drp-item")].find((x) => x.textContent.trim().endsWith(n));
    if (!b) return false; b.click(); return true;
  }, name);
  if (!ok) throw new Error("Profil introuvable : " + name);
  await sleep(2200);
  await page.setViewport(TEL);
  await sleep(900);
  await page.addStyleTag({ content: SHOT_CSS }).catch(() => {});
  return page;
}

// une page publique (connexion, /download) avec l'agent utilisateur d'un téléphone
async function seite(browser, url, ua) {
  const p = await browser.newPage();
  await p.setUserAgent(UA[ua] || UA.iphone);
  await p.setViewport(TEL);
  await p.goto(BASE + "/", { waitUntil: "domcontentloaded" }).catch(() => {});
  await p.evaluate((x) => { sessionStorage.removeItem("josan_demo"); localStorage.setItem("josan_login_lang", x); }, L).catch(() => {});
  await p.goto(BASE + url, { waitUntil: "domcontentloaded" }).catch(() => {});
  await sleep(3500);
  await p.addStyleTag({ content: SHOT_CSS }).catch(() => {});
  return p;
}

// 08.10, 13 h 50 : messe() fait défiler la page quand la cible est hors écran ; une
// partie qui reprenait l image précédente recevait alors un rectangle mesuré sur un
// autre défilement (karte~treffpunkt cadrait du vide). La signature du défilement
// dit si l écran a bougé : alors la partie prend sa propre photo.
async function scrollSig(page) {
  return page.evaluate(() => {
    let s = String(Math.round(scrollY));
    document.querySelectorAll("*").forEach((x) => { if (x.scrollTop) s += "," + Math.round(x.scrollTop); });
    return s;
  }).catch(() => "?");
}

// la scène et ses parties : chaque partie photographie (gestes nouveaux) ou
// remesure seulement (même écran, autre rectangle)
async function szene(page, a, browser) {
  const sz = a.sz;
  const teile = [{ id: null, fokus: sz.fokus, do: sz.aufnahme.do || [], url: null }, ...(sz.teile || [])];
  let ok = true, letzter = null, p = page;
  for (const t of teile) {
    const name = t.id ? `${a.name}~${t.id}` : a.name;
    if (t.url && sz.aufnahme.url) {
      await p.close().catch(() => {});
      p = await seite(browser, t.url, t.ua || sz.aufnahme.ua);
    }
    for (const g of t.do || []) if (!(await geste(p, g))) { ok = false; console.log(`  ! geste introuvable : ${JSON.stringify(g)} (${name})`); }
    const vorScroll = await scrollSig(p);
    const f = await messe(p, t.fokus);
    const gerollt = (await scrollSig(p)) !== vorScroll;
    if (t.fokus && !f) { ok = false; console.log(`  ! fokus introuvable : ${JSON.stringify(t.fokus)} (${name})`); }
    const neu = !letzter || t.url || (t.do && t.do.length) || gerollt;
    if (neu) {
      await foto(p, name, { fokus: f, vw: 390, vh: 844, ok });
      letzter = name;
    } else {
      manifest[name] = { datei: manifest[letzter].datei, fokus: f, vw: 390, vh: 844, ok, gleich: letzter };
      console.log("  = " + name + (f ? "  fokus " + f.join(",") : ""));
    }
  }
  if (!ok) fehlt.push(`${L}:${a.name}`);
  sichern();
  return p;
}

// Le manifeste s'écrit après CHAQUE scène (08.10, 13 h 40) : le 08.10 à 12 h 47 une
// course allemande est morte sur un délai de « .drp-btn » avant d'écrire son
// manifeste ; les PNG neufs restaient sur le disque, le manifeste pointait encore
// sur les anciennes captures et les parties (« ~ ») n'y figuraient pas, d'où douze
// rendus morts sur « images introuvables ».
function sichern() {
  if (DUNKEL) return;
  const f = resolve(OUT, `manifest-${L}.json`);
  const alt = existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : {};
  writeFileSync(f, JSON.stringify({ ...alt, ...Object.fromEntries(Object.entries(manifest).filter(([, v]) => v.datei.startsWith(L + "__"))) }, null, 1));
}

async function main() {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: "new", args: ["--hide-scrollbars", "--font-render-hinting=none"] });
  try {
    for (const l of LANGUES) {
      L = l;
      // les scènes à capturer, groupées par profil (un profil = une page)
      const alle = [];
      for (const th of THEMEN) for (const sz of th.szenen) {
        if (!sz.aufnahme || (!sz.aufnahme.p && !sz.aufnahme.url)) continue;
        const name = `${th.id}__${sz.id}`;
        if (NUR && !NUR.has(th.id) && !NUR.has(name)) continue;
        alle.push({ name, th, sz });
      }
      const nachProfil = new Map();
      for (const a of alle) {
        const k = a.sz.aufnahme.url ? "url" : a.sz.aufnahme.p + (a.sz.aufnahme.erster ? "|erster" : "") + (a.sz.aufnahme.dunkel ? "|dunkel" : "") + (a.sz.aufnahme.uhr ? "|uhr=" + a.sz.aufnahme.uhr : "");
        if (!nachProfil.has(k)) nachProfil.set(k, []);
        nachProfil.get(k).push(a);
      }
      console.log(`\n=== ${L.toUpperCase()} : ${alle.length} scènes`);
      for (const [k, liste] of nachProfil) {
        if (k === "url") {
          for (const a of liste) {
            let p = await seite(browser, a.sz.aufnahme.url, a.sz.aufnahme.ua);
            try { p = await szene(p, a, browser); } catch (e) { fehlt.push(`${L}:${a.name}:${(e.message || "").slice(0, 60)}`); console.log("  x " + a.name + " " + (e.message || "").slice(0, 100)); }
            await p.close().catch(() => {});
          }
          continue;
        }
        const name = k.split("|")[0];
        const uhr = (k.split("|").find((x) => x.startsWith("uhr=")) || "").slice(4) || null;
        const dunkel = k.includes("|dunkel");
        let page;
        try { page = await profil(browser, name, uhr); } catch (e) {
          console.log("  x profil (" + (e.message || "").slice(0, 60) + "), second essai");
          await sleep(5000);
          try { page = await profil(browser, name, uhr); } catch (e2) { console.log("  x " + e2.message); liste.forEach((a) => fehlt.push(`${L}:${a.name}:profil`)); continue; }
        }
        const vorbereiten = async () => {
          await ueberspringen(page);
          await sleep(1200);
          await page.waitForSelector(".tabbar", { timeout: 20000 }).catch(() => {});
          await langueMA(page, L);
          // un profil dont « Später einrichten » ne prend pas (Fabian : son id n'est pas
          // dans la liste que patch() réécrit) : l'accueil reste au-dessus d'une app
          // qui fonctionne ; pour les scènes ordinaires on l'écarte de l'image
          const bleibt = await page.evaluate(() => !!document.querySelector(".modal-bg.fl-bg"));
          if (bleibt) { console.log("  ! l'accueil du premier démarrage reste : écarté de l'image"); await page.addStyleTag({ content: ".modal-bg.fl-bg{display:none!important}" }).catch(() => {}); }
          if (dunkel || DUNKEL) await thema(page, true);
        };
        if (!k.includes("|erster")) {
          await vorbereiten();
        } else {
          // l'accueil : la langue se choisit sur sa propre liste
          await page.evaluate((l) => {
            const i = ["de", "fr", "en", "tr", "pl", "ro"].indexOf(l);
            document.querySelectorAll(".fl-lang")[i]?.click();
          }, L);
          await sleep(1500);
        }
        for (const a of liste) {
          if (a.sz.aufnahme.neu) {
            await page.close().catch(() => {});
            page = null;
            try { page = await profil(browser, name, uhr); } catch (e) {
              console.log("  x profil à nouveau (" + (e.message || "").slice(0, 60) + "), second essai");
              await sleep(4000);
              try { page = await profil(browser, name, uhr); } catch (e2) { fehlt.push(`${L}:${a.name}:profil`); console.log("  x " + a.name + " profil"); continue; }
            }
            await vorbereiten();
          }
          if (!page) { fehlt.push(`${L}:${a.name}:profil`); continue; }
          try {
            await onglet(page, a.sz.aufnahme.tab);
            await szene(page, a, browser);
          } catch (e) {
            fehlt.push(`${L}:${a.name}:${(e.message || "").slice(0, 60)}`);
            console.log("  x " + a.name + " " + (e.message || "").slice(0, 100));
          }
          await schliessen(page).catch(() => {});
        }
        if (page) await page.close().catch(() => {});
      }
      sichern(); // la variante sombre (DUNKEL) sert à la planche, pas au film : sichern() n'y touche pas
    }
  } finally {
    await browser.close();
  }
  console.log(`\n${anzahl} captures dans ${OUT}`);
  if (fehlt.length) console.log("  à revoir : " + fehlt.join(", "));
}
main().catch((e) => { console.error(e); process.exit(1); });
