// ============================================================
//  Einführung Mitarbeiter — captures en TROIS langues (de, tr, en) et
//  sur DEUX appareils : téléphone et ordinateur.
//    node scripts/handbuch/einfuehrung-bilder.mjs                  tout
//    node scripts/handbuch/einfuehrung-bilder.mjs tr               une langue
//    node scripts/handbuch/einfuehrung-bilder.mjs de plan,antr     reprise
//    JOSAN_GERAETE=pc node scripts/handbuch/einfuehrung-bilder.mjs  un appareil
//
//  Demandes de le propriétaire (24.09.2026) : une Einleitung du profil Mitarbeiter
//  avec le maximum de photos, cinq rappels pour la semaine avant le
//  lancement du 05.10 ; en allemand, turc et anglais, en insistant sur le
//  CHOIX DE LA LANGUE. Puis, le soir : « les captures c'est à la fois sur
//  le tel et sur l'ordi, montrer que ça peut s'utiliser des deux
//  plateformes », et commencer par la page d'INSTALLATION, point par point.
//
//  Fichiers : <lang>__<vue>__tel.webp et <lang>__<vue>__pc.webp.
//
//  Mode démo (?dev=dispo + sessionStorage josan_demo=1, puis « m:<nom> » =
//  sa PROPRE vue, pas la vue empruntée en lecture seule) : tout vit en
//  mémoire, rien ne part vers la base. La page /download est publique.
//
//  Les clics visent un texte ALLEMAND traduit par le dictionnaire de l'app
//  (`ttFor`, seconde instance du module, en LECTURE seulement), pour qu'un
//  même geste marche dans les trois langues. Aucun défilement chiffré : on
//  vise une section par son titre, parce que la hauteur change avec
//  l'appareil et avec la langue.
// ============================================================
import puppeteer from "puppeteer-core";
import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { maskieren, MASK_CSS } from "./maskieren.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const CHROMES = [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
];
const CHROME = process.env.CHROME_PATH || CHROMES.find((c) => existsSync(c));
const BASE = process.env.JOSAN_URL || "http://localhost:5173";
const OUT = process.env.JOSAN_EINF_OUT || resolve(ICI, "../../docs/handbuch/einfuehrung/bilder");
// 02.10.2026 · Wortlaut 350 — les cinq noms de la démonstration sont devenus
// inventés (`scripts/demo/namen-ersetzen.mjs`). Ce script vise la DÉMO
// (`?dev=dispo`, plus bas) et non le sol de staging : l'ancien nom n'y existe
// plus, et la capture s'arrêtait sur « Profil introuvable ». C'est la MÊME
// personne, renommée ; la ligne 273 échoue bruyamment si elle change encore.
const PERSONNE = process.env.JOSAN_MA || "Dorian Hellmann";
const LANGUES = (process.argv[2] || "de,tr,en").split(",").map((s) => s.trim()).filter(Boolean);
const NUR = process.argv[3] ? new Set(process.argv[3].split(",").map((s) => s.trim())) : null;
const GERAETE = (process.env.JOSAN_GERAETE || "tel,pc").split(",").map((s) => s.trim());

const VIEWPORT = {
  tel: { width: 430, height: 900, deviceScaleFactor: 2.5 },
  pc: { width: 1440, height: 900, deviceScaleFactor: 1.5 },
};
const BUREAU = { width: 1600, height: 1000, deviceScaleFactor: 1.5 };
mkdirSync(OUT, { recursive: true });

const SHOT_CSS = `
body.shot .demo-bar{display:none!important}
body.shot .demoact .mainbar,body.shot.demoact .mainbar{top:0!important}
body.shot .wtoast,body.shot .toast,body.shot .toasts{display:none!important}
body.shot .bday-banner{display:none!important}
body.shot > div[aria-label*="Testumgebung"]{display:none!important}
body.shot .jg-ring{outline:4px solid #E4572E!important;outline-offset:3px!important;border-radius:8px!important;
  box-shadow:0 0 0 9px rgba(228,87,46,.25)!important;position:relative;z-index:5}
${MASK_CSS}
`;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const faits = [];
const rates = [];
let L = "de";
let G = "tel";

async function cliche(page, nom, opts = {}) {
  await maskieren(page);
  await page.evaluate(() => document.body.classList.add("shot"));
  await sleep(220);
  const buf = await page.screenshot({ type: "webp", quality: 84, ...opts });
  await page.evaluate(() => {
    document.body.classList.remove("shot");
    document.querySelectorAll(".jg-ring").forEach((e) => e.classList.remove("jg-ring"));
  });
  const f = `${L}__${nom}__${G}.webp`;
  writeFileSync(resolve(OUT, f), buf);
  faits.push(f);
  console.log("  · " + f);
}

/** Cliché cadré sur un élément (bandeau, barre d'onglets), marge comprise. */
async function clicheElement(page, nom, sel, marge = 12) {
  const r = await page.evaluate((S) => {
    const e = document.querySelector(S);
    if (!e) return null;
    const b = e.getBoundingClientRect();
    return { x: b.left, y: b.top, w: b.width, h: b.height, vw: innerWidth, vh: innerHeight };
  }, sel);
  if (!r) return false;
  const y = Math.max(0, r.y - marge), h = Math.min(r.vh - y, r.h + 2 * marge + 60);
  await cliche(page, nom, { clip: { x: 0, y, width: r.vw, height: h } });
}

async function tr(page, de) {
  if (L === "de") return de;
  return page.evaluate(async (s, l) => {
    const m = await import("/src/i18n.js");
    await m.uebersetzungenLaden(l);
    return m.ttFor(l, s);
  }, de, L);
}

async function klick(page, de, sel = "button,a,summary,label") {
  const t = await tr(page, de);
  const ok = await page.evaluate((T, S) => {
    const norm = (s) => (s || "").replace(/\s+/g, " ").trim().toLocaleLowerCase();
    const c = norm(T);
    const el = [...document.querySelectorAll(S)].find((e) => {
      if (e.disabled) return false;
      const r = e.getBoundingClientRect();
      return r.width && r.height && norm(e.innerText || e.textContent).includes(c);
    });
    if (!el) return false;
    el.scrollIntoView({ block: "center", behavior: "instant" });
    el.click();
    return true;
  }, t, sel);
  await sleep(ok ? 1000 : 0);
  return ok;
}

async function css(page, sel, action = "click", block = "center") {
  const ok = await page.evaluate((S, A, B) => {
    const el = [...document.querySelectorAll(S)].find((e) => { const r = e.getBoundingClientRect(); return r.width && r.height; });
    if (!el) return false;
    el.scrollIntoView({ block: B, behavior: "instant" });
    if (B === "start") window.scrollBy(0, -90);
    if (A === "click") el.click(); else if (A === "ring") el.classList.add("jg-ring");
    return true;
  }, sel, action, block);
  await sleep(ok ? 900 : 0);
  return ok;
}

/** Amène en haut de l'écran la section dont le titre contient ce libellé. */
async function zu(page, de) {
  // Le titre peut être au dictionnaire en minuscules OU en capitales : on
  // cherche les deux traductions, et l'allemand en dernier recours.
  const T = [...new Set([await tr(page, de), await tr(page, de.toUpperCase()), de])];
  const ok = await page.evaluate((TT) => {
    const norm = (s) => (s || "").replace(/\s+/g, " ").trim().toLocaleLowerCase();
    for (const T of TT) {
    const c = norm(T);
    const kand = [...document.querySelectorAll("h1,h2,h3,h4,.sec-t,.sec-h,b,strong,div,span")]
      .filter((e) => e.children.length <= 2 && norm(e.textContent).includes(c) && norm(e.textContent).length < c.length + 30);
    const el = kand.find((e) => { const r = e.getBoundingClientRect(); return r.width && r.height; });
    if (!el) continue;
    const box = el.closest(".sec,section,.card") || el;
    box.scrollIntoView({ block: "start", behavior: "instant" });
    window.scrollBy(0, -80);
    return true;
    }
    return false;
  }, T);
  await sleep(ok ? 800 : 0);
  return ok;
}

async function schliessen(page) {
  await page.keyboard.press("Escape").catch(() => {});
  await sleep(300);
  const mots = await Promise.all(["Abbrechen", "Schließen", "Zurück"].map((m) => tr(page, m)));
  await page.evaluate((M) => {
    const norm = (s) => (s || "").replace(/\s+/g, " ").trim().toLocaleLowerCase();
    const b = [...document.querySelectorAll(".modal button,.dlg button,.frage button,button.close,.mdl button")]
      .find((x) => M.some((m) => norm(x.innerText).includes(norm(m))));
    if (b) b.click();
  }, mots).catch(() => {});
  await sleep(500);
}

async function onglet(page, i) {
  await page.evaluate((j) => document.querySelectorAll(".tabbar button")[j]?.click(), i);
  await sleep(1400);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await sleep(200);
}

async function langueMA(page, code) {
  await page.evaluate((l) => {
    const s = document.querySelector("select.ma-lang");
    if (!s || s.value === l) return;
    const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(s), "value")?.set;
    setter ? setter.call(s, l) : (s.value = l);
    s.dispatchEvent(new Event("change", { bubbles: true }));
  }, code);
  await sleep(2500);
}

async function etappe(nom, fn) {
  if (NUR && !NUR.has(nom)) return;
  try {
    const ok = await fn();
    if (ok === false) { rates.push(`${L}:${G}:${nom}`); console.log("  x " + nom + " (introuvable)"); }
  } catch (e) {
    rates.push(`${L}:${G}:${nom}`);
    console.log("  x " + nom + " " + (e?.message || "").slice(0, 100));
  }
}

// ================================================================ 1. installation
async function installation(browser) {
  const p = await browser.newPage();
  // Changer isMobile recharge la page : on le pose AVANT d'ouvrir la page
  // d'installation, qui reconnaît ainsi un téléphone Android.
  await p.setViewport(G === "tel" ? { ...VIEWPORT.tel, isMobile: true, hasTouch: true } : VIEWPORT.pc);
  if (G === "tel") await p.setUserAgent("Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Mobile Safari/537.36");
  await p.goto(BASE + "/download/index.html", { waitUntil: "domcontentloaded", timeout: 60000 }).catch(() => {});
  await p.evaluate((l) => localStorage.setItem("josan_login_lang", l), L).catch(() => {});
  await p.goto(BASE + "/download/index.html", { waitUntil: "networkidle2", timeout: 60000 }).catch(() => {});
  await sleep(2500);
  await p.addStyleTag({ content: SHOT_CSS + "html{scroll-behavior:auto!important}*{animation:none!important;transition:none!important}" }).catch(() => {});

  await etappe("dl_start", async () => {
    await p.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await css(p, "#sprache-knopf", "ring", "nearest");
    await p.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await cliche(p, "dl_start");
  });
  await etappe("dl_sprache", async () => {
    await p.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    if (!(await css(p, "#sprache-knopf", "click", "nearest"))) return false;
    await p.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await sleep(500);
    await cliche(p, "dl_sprache");
    await p.keyboard.press("Escape").catch(() => {});
    await css(p, "#sprache-knopf", "click", "nearest");
    await sleep(300);
  });
  await etappe("dl_geraete", async () => {
    if (!(await css(p, "#versionen", "none", "start"))) return false;
    await cliche(p, "dl_geraete");
  });
  for (const g of ["ios", "android", "windows", "mac"]) {
    await etappe("dl_" + g, async () => {
      if (!(await css(p, "#t-" + g, "click", "center"))) return false;
      await css(p, "#anleitung", "none", "start");
      await cliche(p, "dl_" + g);
    });
  }
  await etappe("dl_danach", async () => {
    if (!(await css(p, "#danach", "none", "start"))) return false;
    await cliche(p, "dl_danach");
  });
  await etappe("dl_teilen", async () => {
    if (!(await css(p, "#teilen", "none", "start"))) return false;
    await cliche(p, "dl_teilen");
  });
  await p.close();
}

// ================================================================ 2. l'app
async function app(browser) {
  const page = await browser.newPage();
  page.on("dialog", (d) => d.dismiss().catch(() => {}));
  page.on("filechooser", (fc) => fc.cancel().catch(() => {}));
  await page.setViewport(BUREAU);
  await page.goto(BASE + "/", { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.evaluate(() => sessionStorage.setItem("josan_demo", "1"));
  await page.goto(BASE + "/?dev=dispo", { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForSelector(".drp-btn", { timeout: 60000 });
  await sleep(2500);
  await page.evaluate(() => document.querySelector(".drp-btn")?.click());
  await sleep(400);
  const pris = await page.evaluate((n) => {
    const b = [...document.querySelectorAll(".drp-item")].find((x) => x.textContent.trim().endsWith(n));
    if (!b) return false; b.click(); return true;
  }, PERSONNE);
  if (!pris) throw new Error("Profil introuvable : " + PERSONNE);
  await sleep(2000);
  await page.setViewport(VIEWPORT[G]);
  await sleep(1000);
  await page.addStyleTag({ content: SHOT_CSS }).catch(() => {});
  await page.waitForSelector(".tabbar", { timeout: 20000 });
  await langueMA(page, L);

  await etappe("kopf_mass", async () => {
    const m = await page.evaluate(() => {
      const w = (q) => { const e = document.querySelector(q); if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.width)]; };
      return { name: w(".ma-name"), r: w(".mahead-r"), head: w(".mahead"), bell: w(".mahead .nbell") };
    });
    console.log("  mesure en-tête " + JSON.stringify(m));
  });

  // ----- la langue -----
  await etappe("sprache", async () => {
    await onglet(page, 5);
    const ok = await page.evaluate(() => {
      const s = [...document.querySelectorAll(".macontent select.inp")].find((x) =>
        [...x.options].some((o) => o.value === "tr") && [...x.options].some((o) => o.value === "ro"));
      if (!s) return false;
      const sec = s.closest(".sec,section,.card") || s;
      sec.scrollIntoView({ block: "start", behavior: "instant" });
      window.scrollBy(0, -80);
      sec.classList.add("jg-ring");
      return true;
    });
    if (!ok) return false;
    await sleep(600);
    await cliche(page, "sprache");
  });
  await etappe("kopf_sprache", async () => {
    // Le sélecteur de l'en-tête n'existe qu'au-dessus de 430 px.
    await onglet(page, 0);
    if (!(await css(page, "select.ma-lang", "ring", "nearest"))) return false;
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await clicheElement(page, "kopf_sprache", ".mahead");
  });
  await etappe("schrift", async () => {
    // Depuis d9ae3149 (24.09 au soir) les réglages d'affichage vivent dans le Profil.
    await onglet(page, 5);
    if (!(await css(page, ".ma-fs", "none", "center"))) return false;
    const ok = await page.evaluate(() => {
      const f = document.querySelector(".ma-fs");
      const sec = f.closest(".sec,section,.card") || f;
      sec.scrollIntoView({ block: "start", behavior: "instant" });
      window.scrollBy(0, -80);
      sec.classList.add("jg-ring");
      return true;
    });
    if (!ok) return false;
    await sleep(500);
    await cliche(page, "schrift");
  });

  // ----- les six onglets -----
  const ONGLETS = ["plan", "stunden", "chat", "material", "antr", "profil"];
  for (let i = 0; i < ONGLETS.length; i++) {
    await etappe(ONGLETS[i], async () => { await onglet(page, i); await cliche(page, ONGLETS[i]); });
  }
  await etappe("tabbar", async () => {
    await onglet(page, 0);
    if (!(await css(page, ".tabbar", "ring", "nearest"))) return false;
    await cliche(page, "tabbar");
  });

  // ----- Plan -----
  await etappe("schicht_karte", async () => {
    await onglet(page, 0);
    if (!(await css(page, ".mcard", "none", "start"))) return false;
    await cliche(page, "schicht_karte");
  });
  await etappe("bestaetigung", async () => {
    await onglet(page, 0);
    const ok = await page.evaluate(() => {
      const c = document.querySelector(".mcard");
      if (!c) return false;
      const b = c.querySelector(".bst,.schicht-bst,[class*=bestaet]") || c.querySelector("button");
      c.scrollIntoView({ block: "start", behavior: "instant" }); window.scrollBy(0, -80);
      (b || c).classList.add("jg-ring");
      return true;
    });
    if (!ok) return false;
    await sleep(600);
    await cliche(page, "bestaetigung");
  });
  await etappe("route", async () => {
    await onglet(page, 0);
    const ok = await page.evaluate(() => {
      const a = [...document.querySelectorAll("a.linkbtn")].find((x) => !x.href.startsWith("tel:"));
      if (!a) return false;
      a.scrollIntoView({ block: "center", behavior: "instant" });
      a.classList.add("jg-ring");
      const t = [...document.querySelectorAll("a.linkbtn")].find((x) => x.href.startsWith("tel:"));
      if (t) t.classList.add("jg-ring");
      return true;
    });
    if (!ok) return false;
    await sleep(500);
    await cliche(page, "route");
  });
  await etappe("psa", async () => {
    await onglet(page, 0);
    if (!(await klick(page, "🦺 PSA & Kleidung"))) return false;
    await cliche(page, "psa");
  });
  await etappe("sicherheit", async () => {
    await onglet(page, 0);
    if (!(await klick(page, "🛡 Sicherheit"))) return false;
    await cliche(page, "sicherheit");
  });
  await etappe("zeiten_erfassen", async () => {
    await onglet(page, 0);
    if (!(await klick(page, "Zeiten erfassen"))) return false;
    await cliche(page, "zeiten_erfassen");
    await klick(page, "schließen");
  });
  await etappe("problem_melden", async () => {
    await onglet(page, 0);
    if (!(await klick(page, "⚠ Problem auf dieser Baustelle melden"))) return false;
    await cliche(page, "problem_melden");
    await schliessen(page);
  });
  await etappe("kann_nicht", async () => {
    await onglet(page, 0);
    const t = await tr(page, "✋ Kann nicht — Einsatzleitung informieren");
    const ok = await page.evaluate((T) => {
      const b = [...document.querySelectorAll("button")].find((x) => x.innerText.trim().startsWith(T.slice(0, 8)));
      if (!b) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" });
      b.classList.add("jg-ring");
      return true;
    }, t);
    if (!ok) return false;
    await sleep(500);
    await cliche(page, "kann_nicht");
  });
  await etappe("notfall", async () => {
    await onglet(page, 0);
    if (!(await css(page, ".notfall", "ring", "center"))) return false;
    await cliche(page, "notfall");
  });
  // Le refus en dernier : sa boîte reste ouverte et polluerait les suivants.
  await etappe("schicht_ablehnen", async () => {
    await onglet(page, 0);
    if (!(await klick(page, "Ablehnen"))) return false;
    await cliche(page, "schicht_ablehnen");
    await schliessen(page);
  });

  // ----- cloche et recherche -----
  await etappe("glocke", async () => {
    await onglet(page, 0);
    if (!(await css(page, ".mahead .nbell", "click", "nearest"))) return false;
    await cliche(page, "glocke");
    await css(page, ".mahead .nbell", "click", "nearest");
  });
  await etappe("suche", async () => {
    await onglet(page, 0);
    const ok = await page.evaluate(() => {
      const b = [...document.querySelectorAll(".mahead .iconbtn")].find((x) => x.textContent.includes("🔎"));
      if (!b) return false; b.click(); return true;
    });
    if (!ok) return false;
    await sleep(900);
    await page.keyboard.type("Kaiserslautern", { delay: 40 }).catch(() => {});
    await sleep(900);
    await cliche(page, "suche");
    await schliessen(page);
  });

  // ----- Stunden -----
  await etappe("stunden_monat", async () => {
    await onglet(page, 1);
    if (!(await klick(page, "Monat"))) return false;
    await cliche(page, "stunden_monat");
  });
  await etappe("stunden_urlaub", async () => {
    await onglet(page, 1);
    if (!(await zu(page, "Urlaub & Stundenkonto"))) return false;
    await cliche(page, "stunden_urlaub");
  });

  // ----- Chat, Material -----
  await etappe("chat_dispo", async () => {
    await onglet(page, 2);
    if (!(await klick(page, "Disposition"))) return false;
    await cliche(page, "chat_dispo");
  });
  await etappe("material_scan", async () => {
    await onglet(page, 3);
    if (!(await klick(page, "QR-Code scannen")) && !(await klick(page, "Scan"))) return false;
    await cliche(page, "material_scan");
    await schliessen(page);
  });

  // ----- Anträge -----
  const DEMANDES = [
    ["kraftstoff", ".antr-btns .kf-entry"],
    ["urlaub", "[data-testid=antrag-urlaub]"],
    ["krank", "[data-testid=antrag-krank]"],
    ["gespraech", "[data-testid=antrag-gespraech]"],
    ["sonstige", "[data-testid=antrag-sonstige]"],
    ["tausch", ".antr-tausch"],
    ["vorschuss", ".antr-vorschuss"],
    ["checkin", ".antr-checkin"],
  ];
  for (const [nom, cible] of DEMANDES) {
    await etappe("antrag_" + nom, async () => {
      await onglet(page, 0);
      await onglet(page, 4);
      await sleep(500);
      if (!(await css(page, cible))) return false;
      await sleep(800);
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
      await cliche(page, "antrag_" + nom);
      await schliessen(page);
    });
  }

  // ----- Profil, par sections -----
  const SECTIONS = [
    ["profil_daten", "Meine Daten"],
    ["profil_nachweise", "MEINE NACHWEISE (SEHTEST, TAUGLICHKEIT …)"],
    ["profil_verfuegbarkeit", "MEINE VERFÜGBARKEIT — NÄCHSTE 3 WOCHEN"],
    ["profil_push", "BENACHRICHTIGUNGEN"],
    ["profil_passwort", "Passwort ändern"],
  ];
  for (const [nom, titel] of SECTIONS) {
    await etappe(nom, async () => {
      await onglet(page, 5);
      if (!(await zu(page, titel))) return false;
      await cliche(page, nom);
    });
  }

  // ----- première connexion : « Willkommen », le choix de la langue -----
  await etappe("willkommen", async () => {
    await page.setViewport(BUREAU); await sleep(600);
    await page.evaluate(() => document.querySelector(".drp-btn")?.click());
    await sleep(400);
    const ok = await page.evaluate(() => {
      const b = [...document.querySelectorAll(".drp-item")].find((x) => x.textContent.includes("🆕"));
      if (!b) return false; b.click(); return true;
    });
    await page.setViewport(VIEWPORT[G]); await sleep(1500);
    if (!ok) return false;
    await page.waitForSelector(".fl-card", { timeout: 10000 });
    await page.evaluate((l) => {
      const langs = [...document.querySelectorAll(".fl-lang")];
      const i = ["de", "fr", "en", "tr", "pl", "ro"].indexOf(l);
      langs[i]?.click();
    }, L);
    await sleep(1500);
    await page.evaluate(() => document.querySelector(".fl-langs")?.classList.add("jg-ring"));
    await cliche(page, "willkommen_sprache");
    await page.evaluate(() => document.querySelector(".fl-cta")?.click());
    await sleep(900);
    await cliche(page, "willkommen_2");
  });
  await page.close();

  // ----- l'écran de connexion dans la langue -----
  await etappe("login", async () => {
    const p2 = await browser.newPage();
    await p2.setViewport(VIEWPORT[G]);
    await p2.goto(BASE + "/", { waitUntil: "domcontentloaded", timeout: 60000 }).catch(() => {});
    await p2.evaluate((l) => { sessionStorage.removeItem("josan_demo"); localStorage.setItem("josan_login_lang", l); }, L).catch(() => {});
    await p2.goto(BASE + "/", { waitUntil: "domcontentloaded", timeout: 60000 }).catch(() => {});
    await sleep(3500);
    await p2.addStyleTag({ content: SHOT_CSS }).catch(() => {});
    await p2.evaluate(() => { const s = document.querySelector("select.lg-lang,select.lang-sel"); if (s) s.classList.add("jg-ring"); });
    await cliche(p2, "login");
    await p2.close();
  });
}

async function main() {
  if (!CHROME) { console.error("Chrome introuvable."); process.exit(1); }
  const browser = await puppeteer.launch({
    executablePath: CHROME, headless: "new",
    args: ["--hide-scrollbars", "--font-render-hinting=none"],
  });
  console.log("-> " + BASE + " (mode démo, aucune écriture vers la base) · " + OUT);
  for (const l of LANGUES) for (const g of GERAETE) {
    L = l; G = g;
    console.log(`\n=== ${L.toUpperCase()} · ${G} · ${PERSONNE}`);
    try { await installation(browser); } catch (e) { rates.push(`${L}:${G}:installation`); console.log("  X installation : " + e.message); }
    try { await app(browser); } catch (e) { rates.push(`${L}:${G}:app`); console.log("  X app : " + e.message); }
  }
  await browser.close();
  console.log("\n" + faits.length + " captures dans " + OUT);
  if (rates.length) console.log("  manquantes : " + rates.join(", "));
}
main().catch((e) => { console.error(e); process.exit(1); });
