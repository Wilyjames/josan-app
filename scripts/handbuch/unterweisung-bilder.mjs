// ============================================================
//  Unterweisung Mitarbeiter — prise des captures, format telephone.
//    node scripts/handbuch/unterweisung-bilder.mjs
//  Necessite Chrome + puppeteer-core, et le serveur de dev lance
//  (JOSAN_URL, par defaut http://localhost:5173).
//
//  Pourquoi une campagne a part. Les douze captures allemandes du
//  Mitarbeiter ont ete prises dans une fenetre de 1600 px : elles montrent
//  l'application telle qu'un poste de bureau la dessine. Or le Mitarbeiter
//  ouvre l'application sur son TELEPHONE, six onglets en bas de l'ecran.
//  Une Unterweisung qui montre un autre ecran que celui qu'il a en main
//  perd sa force : on lui demande de reconnaitre un bouton qu'il ne verra
//  jamais sous cette forme.
//
//  Deux choses de plus que la campagne des notices :
//   · le format 430 x 900 en densite 2,5 (un telephone courant) ;
//   · les ETATS INTERMEDIAIRES, ceux qui n'existent qu'apres un geste :
//     la boite du refus, le formulaire des heures, l'ecran du carburant.
//     Sans eux une consigne reste une phrase ; avec eux elle se reconnait.
//
//  La demo locale (?dev=dispo + sessionStorage josan_demo=1) met
//  storage.DEMO a true : tout vit en memoire, rien ne part vers la base.
// ============================================================
import puppeteer from "puppeteer-core";
import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { maskieren, MASK_CSS } from "./maskieren.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const CHROMES = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "/usr/bin/google-chrome", "/usr/bin/chromium",
];
const CHROME = process.env.CHROME_PATH || CHROMES.find((c) => existsSync(c));
const BASE = process.env.JOSAN_URL || "http://localhost:5173";
const OUT = process.argv[2] || resolve(ICI, "../../docs/handbuch/bilder");
// 02.10.2026 · Wortlaut 350 — les cinq noms de la démonstration sont devenus
// inventés (`scripts/demo/namen-ersetzen.mjs`). Ce script vise la DÉMO
// (`?dev=dispo`, plus bas) et non le sol de staging : l'ancien nom n'y existe
// plus. C'est la MÊME personne, renommée ; la ligne 189 sort en rouge si elle
// change encore.
const PERSONNE = process.env.JOSAN_MA || "Dorian Hellmann";

const TEL = { width: 430, height: 900, deviceScaleFactor: 2.5 };
const BUREAU = { width: 1600, height: 1000, deviceScaleFactor: 1.5 };

mkdirSync(OUT, { recursive: true });

// La barre de demo, la salutation et les bulles ne doivent pas apparaitre.
const SHOT_CSS = `
body.shot .demo-bar{display:none!important}
body.shot .demoact .mainbar,body.shot.demoact .mainbar{top:0!important}
body.shot .wtoast{display:none!important}
/* Le bandeau de changement de role et les autres bulles : vrais dans
   l'instant, faux dans un document qui vivra un an. */
body.shot .toast,body.shot .toasts{display:none!important}
/* La gratulation d'anniversaire est vraie, datee et nominative : elle n'a
   rien a faire dans une consigne qui sera lue toute l'annee. */
body.shot .bday-banner{display:none!important}
${MASK_CSS}
`;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const faits = [];
const rates = [];

function ecrire(nom, buf) {
  const f = "uw__" + nom + ".webp";
  for (let essai = 0; essai < 5; essai++) {
    try { writeFileSync(resolve(OUT, f), buf); return f; }
    catch (e) {
      if (essai === 4) { console.log("  !  " + f + " " + e.code); return f; }
      const fin = Date.now() + 400 * (essai + 1);
      while (Date.now() < fin) { /* attente courte, sans dependance */ }
    }
  }
  return f;
}

/** Un cliche du telephone : l'ecran visible, pas la page deroulee. */
async function cliche(page, nom) {
  await maskieren(page);
  await page.evaluate(() => document.body.classList.add("shot"));
  await sleep(180);
  const buf = await page.screenshot({ type: "webp", quality: 84 });
  await page.evaluate(() => document.body.classList.remove("shot"));
  const f = ecrire(nom, buf);
  faits.push(nom);
  console.log("  · " + nom.padEnd(22) + f);
  return f;
}

/** Clic sur le premier element visible dont le texte contient `txt`. */
async function klick(page, txt, sel = "button,a,summary,.kf-entry,label") {
  const ok = await page.evaluate((T, S) => {
    const norm = (s) => (s || "").replace(/\s+/g, " ").trim().toLowerCase();
    const cible = norm(T);
    const els = [...document.querySelectorAll(S)];
    const el = els.find((e) => {
      if (e.disabled) return false;
      const r = e.getBoundingClientRect();
      if (!r.width || !r.height) return false;
      return norm(e.innerText || e.textContent).includes(cible);
    });
    if (!el) return false;
    el.scrollIntoView({ block: "center" });
    el.click();
    return true;
  }, txt, sel);
  await sleep(ok ? 900 : 0);
  return ok;
}

/** Ferme ce qui est ouvert : boite de dialogue, panneau, formulaire. */
async function schliessen(page) {
  await page.keyboard.press("Escape").catch(() => {});
  await sleep(300);
  await page.evaluate(() => {
    const norm = (s) => (s || "").replace(/\s+/g, " ").trim().toLowerCase();
    const mots = ["abbrechen", "schlie", "zur"];
    const b = [...document.querySelectorAll(".modal button,.dlg button,.frage button,button.close,.mdl button")]
      .find((x) => mots.some((m) => norm(x.innerText).includes(m)));
    if (b) b.click();
  }).catch(() => {});
  await sleep(500);
}

async function setLangue(page, code) {
  await page.evaluate((l) => {
    for (const s of document.querySelectorAll("select.lang-sel")) {
      if (s.value === l) continue;
      const proto = Object.getPrototypeOf(s);
      const setter = Object.getOwnPropertyDescriptor(proto, "value")?.set;
      if (setter) setter.call(s, l); else s.value = l;
      s.dispatchEvent(new Event("change", { bubbles: true }));
    }
  }, code);
  await sleep(700);
}

/** Va sur un onglet du bas (indice 0..5) et attend le rendu. */
async function onglet(page, i) {
  await page.evaluate((j) => document.querySelectorAll(".tabbar button")[j]?.click(), i);
  await sleep(1500);
}

// Reprise partielle : `node ... bilder login,antr` ne rejoue que ces etapes.
// Le serveur de dev peut mourir en cours de campagne (un watcher Vite sur un
// fichier verrouille suffit) ; sans reprise il fallait tout refaire.
const NUR = process.argv[3] ? new Set(process.argv[3].split(",").map((s) => s.trim())) : null;

/** Une etape qui a le droit d'echouer : la campagne continue. */
async function etappe(nom, fn) {
  if (NUR && !NUR.has(nom)) return;
  try {
    const ok = await fn();
    if (ok === false) { rates.push(nom); console.log("  x " + nom + " (element introuvable)"); }
  } catch (e) {
    rates.push(nom);
    console.log("  x " + nom + " " + (e && e.message ? e.message.slice(0, 90) : ""));
  }
}

async function main() {
  if (!CHROME) { console.error("Chrome introuvable, renseignez CHROME_PATH."); process.exit(1); }
  const browser = await puppeteer.launch({
    executablePath: CHROME, headless: "new",
    args: ["--hide-scrollbars", "--font-render-hinting=none"],
    defaultViewport: BUREAU,
  });
  const page = await browser.newPage();
  page.on("dialog", (d) => d.dismiss().catch(() => {}));
  // Un bouton de depot ouvre le selecteur de fichier du systeme : sans ce
  // filet la campagne se fige sur une fenetre que personne ne fermera.
  page.on("filechooser", (fc) => fc.cancel().catch(() => {}));

  console.log("-> " + BASE + " (mode demo, aucune ecriture vers la base)");
  await page.goto(BASE + "/", { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.evaluate(() => sessionStorage.setItem("josan_demo", "1"));
  await page.goto(BASE + "/?dev=dispo", { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForSelector(".drp-btn", { timeout: 30000 });
  await sleep(2500);

  // ---------- passer sous les yeux du Mitarbeiter ----------
  await setLangue(page, "de");
  await page.evaluate(() => document.querySelector(".drp-btn")?.click());
  await sleep(400);
  const pris = await page.evaluate((n) => {
    const b = [...document.querySelectorAll(".drp-item")].find((x) => x.textContent.trim().endsWith(n));
    if (!b) return false; b.click(); return true;
  }, PERSONNE);
  if (!pris) { console.error("Profil introuvable : " + PERSONNE); process.exit(1); }
  await sleep(2000);
  await setLangue(page, "de");

  // ---------- format telephone ----------
  await page.setViewport(TEL);
  await sleep(1200);
  await page.addStyleTag({ content: SHOT_CSS }).catch(() => {});
  await page.waitForSelector(".tabbar", { timeout: 20000 });
  console.log("\n=== Mitarbeiter " + PERSONNE + " · 430 x 900 · densite 2,5");

  // ---------- 1. les six onglets ----------
  const ONGLETS = ["plan", "stunden", "chat", "material", "antr", "profil"];
  for (let i = 0; i < ONGLETS.length; i++) {
    await etappe(ONGLETS[i], async () => { await onglet(page, i); await cliche(page, ONGLETS[i]); });
  }

  // ---------- 2. le plan, plus bas dans la semaine ----------
  await etappe("plan_woche", async () => {
    await onglet(page, 0);
    await page.evaluate(() => window.scrollTo(0, Math.min(900, document.body.scrollHeight)));
    await sleep(800);
    await cliche(page, "plan_woche");
    await page.evaluate(() => window.scrollTo(0, 0));
    await sleep(400);
  });

  // ---------- 3. repondre a une Schicht ----------
  await etappe("schicht_karte", async () => {
    await onglet(page, 0);
    const ok = await page.evaluate(() => {
      const c = document.querySelector(".mcard");
      if (!c) return false;
      c.scrollIntoView({ block: "center" });
      return true;
    });
    if (!ok) return false;
    await sleep(700);
    await cliche(page, "schicht_karte");
  });

  await etappe("schicht_ablehnen", async () => {
    const ok = await klick(page, "ablehnen");
    if (!ok) return false;
    await sleep(900);
    await cliche(page, "schicht_ablehnen");
    await schliessen(page);
  });

  await etappe("zeiten_erfassen", async () => {
    await onglet(page, 0);
    const ok = await klick(page, "zeiten erfassen");
    if (!ok) return false;
    await cliche(page, "zeiten_erfassen");
    await klick(page, "schlie");
  });

  await etappe("problem_melden", async () => {
    await onglet(page, 0);
    const ok = await klick(page, "problem auf dieser baustelle melden");
    if (!ok) return false;
    await cliche(page, "problem_melden");
    await schliessen(page);
  });

  // ---------- 4. les demandes ----------
  const DEMANDES = [
    ["kraftstoff", "kraftstoff"],
    ["ln", "leistungsnachweise"],
    ["urlaub", "urlaub"],
    ["krank", "krankmeldung"],
    ["vorschuss", "vorschuss"],
    ["tausch", "schicht-tausch"],
  ];
  for (const [nom, texte] of DEMANDES) {
    await etappe("antrag_" + nom, async () => {
      // Le panneau ouvert (Kraftstoff, LN, Vorschuss) est un ETAT interne de
      // l'onglet : re-cliquer sur l'onglet ne le referme pas, l'entree
      // suivante restait donc introuvable. Un passage par un autre onglet
      // demonte le composant et rend la liste des huit entrees.
      await onglet(page, 0);
      await onglet(page, 4);
      await sleep(600);
      const ok = await klick(page, texte);
      if (!ok) return false;
      await sleep(900);
      await cliche(page, "antrag_" + nom);
      await schliessen(page);
      await onglet(page, 4);
    });
  }

  // ---------- 5. materiel et profil ----------
  await etappe("material_scan", async () => {
    await onglet(page, 3);
    const ok = await klick(page, "scan");
    if (!ok) return false;
    await cliche(page, "material_scan");
    await schliessen(page);
  });

  await etappe("profil_unten", async () => {
    await onglet(page, 5);
    await page.evaluate(() => window.scrollTo(0, Math.min(1200, document.body.scrollHeight)));
    await sleep(800);
    await cliche(page, "profil_unten");
    await page.evaluate(() => window.scrollTo(0, 0));
  });

  // ---------- 6. l'ecran de connexion, format telephone ----------
  await etappe("login", async () => {
    const p2 = await browser.newPage();
    await p2.setViewport(TEL);
    await p2.goto(BASE + "/", { waitUntil: "domcontentloaded", timeout: 60000 }).catch(() => {});
    await p2.evaluate(() => localStorage.setItem("josan_login_lang", "de")).catch(() => {});
    await p2.goto(BASE + "/", { waitUntil: "domcontentloaded", timeout: 60000 }).catch(() => {});
    await sleep(2500);
    await p2.addStyleTag({ content: SHOT_CSS }).catch(() => {});
    await maskieren(p2);
    writeFileSync(resolve(OUT, "uw__login.webp"), await p2.screenshot({ type: "webp", quality: 84 }));
    faits.push("login");
    console.log("  · login                 uw__login.webp");
    await p2.close();
  });

  await browser.close();
  console.log("\n" + faits.length + " captures dans " + OUT);
  if (rates.length) console.log("  manquantes : " + rates.join(", "));
}
main().catch((e) => { console.error(e); process.exit(1); });
