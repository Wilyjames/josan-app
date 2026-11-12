// ============================================================
//  WORTLAUT 444 · LA MESURE DE LA DISPO ET DE L UNIFORMITE.
//
//    JOSAN_URL=http://localhost:5229 node scripts/handbuch/dispo-444-messen.mjs <phase>
//
//  Une seule session de Chrome. Pour chaque largeur (1280 x 900, 375 x 812)
//  et chaque theme (clair, sombre) : le Wochenplan avec un Kasten ouvert, le
//  Baustellen-Postfach, la Lage, le Zahlen-Cockpit, les Stammdaten. Dans
//  chaque ecran on mesure, dans le DOM et rien d autre :
//   · les tailles de police calculees hors de l echelle de la maison ;
//   · les graisses 900 (hors chiffres) et les graisses hors 400/500/600/800 ;
//   · les familles de police autres qu Inter ;
//   · les liseres de 1,5 ou 2 px sur un geste ;
//   · les cibles sous 44 px au telephone ;
//   · le defilement horizontal de la page.
//  Les zones tenues par d autres ce soir (menu de gauche, barre du bas,
//  Assistent, grille du Wochenplan, Planungsassistent) ne sont pas comptees.
//  Les captures passent par le masque des noms de la maison.
// ============================================================
import puppeteer from "puppeteer-core";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import process from "node:process";
import { demo, thema, ansicht, klick, da, NAMEN_MASKE } from "./revue-premium-30-09.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const PHASE = process.argv[2] || "apres";
const CHROME = process.env.CHROME_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const OUT = resolve(ICI, "../../docs/AUTOPILOT/DISPO-444", PHASE);
const NUR = (process.env.NUR || "").split(",").filter(Boolean);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
mkdirSync(OUT, { recursive: true });

async function kastenOeffnen(page) {
  await ansicht(page, "plan");
  await sleep(1200);
  const ok = await page.evaluate(() => {
    const k = document.querySelector(".wm-linien .wm-zl-name, .wm-zl-name, .wm-name");
    if (!k) return false;
    k.scrollIntoView({ block: "center" });
    k.click();
    return true;
  });
  if (ok && (await da(page, ".k2-head", 5000))) return true;
  await klick(page, { text: "Kaiserslautern Hbf" });
  await sleep(1200);
  return (await da(page, ".k2-head", 5000)) || "Kasten introuvable";
}

const SCHIRME = [
  { id: "kasten", oeffnen: kastenOeffnen, wurzel: ".k2-head" },
  { id: "postfach", oeffnen: async (p) => { await ansicht(p, "postfach"); return true; } },
  { id: "lage", oeffnen: async (p) => { await ansicht(p, "lage"); return true; } },
  { id: "zahlen-cockpit", oeffnen: async (p) => { await ansicht(p, "gfcockpit"); return true; } },
  { id: "stammdaten", oeffnen: async (p) => { await ansicht(p, "stamm"); return true; } },
  { id: "entscheidungen", oeffnen: async (p) => { await ansicht(p, "entscheidungen"); return true; } },
  { id: "berichte", oeffnen: async (p) => { await ansicht(p, "berichte"); return true; } },
  { id: "koordination", oeffnen: async (p) => { await ansicht(p, "koord"); return true; } },
  { id: "lohn", oeffnen: async (p) => { await ansicht(p, "lohnauto"); return true; } },
].filter((s) => !NUR.length || NUR.includes(s.id));

function messen(wurzelSel) {
  let root = document.querySelector("main") || document.body;
  if (wurzelSel) {
    const w = document.querySelector(wurzelSel);
    if (w) { let r = w; while (r.parentElement && !/k2-full|k2-detail|k2-modal-panel|k2-below|\bsec\b/.test(r.className || "")) r = r.parentElement; root = r.parentElement ? r : w; }
  }
  const HORS = ".side, .mobbar, .ja, .jd-band, .pa2, .pa2-koerper, .wm-linien, .wm-head, .wm-band, .nav-faden, .demo-bar, .wtoast";
  const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && getComputedStyle(e).visibility !== "hidden"; };
  const name = (e) => e.tagName.toLowerCase() + (typeof e.className === "string" && e.className.trim() ? "." + e.className.trim().split(/\s+/).slice(0, 3).join(".") : "");
  const cs = getComputedStyle(document.documentElement);
  const skala = new Set();
  for (const t of ["--t-display", "--t-titel", "--t-kopf", "--t-text", "--t-klein", "--t-mikro", "--fs-3xs", "--fs-xxs", "--fs-xs", "--fs-sm", "--fs-md", "--fs-lg", "--fs-xl", "--fs-2xl", "--fs-3xl", "--fs-4xl", "--fs-5xl"]) {
    const d = document.createElement("span"); d.style.fontSize = `var(${t})`; document.body.appendChild(d);
    skala.add(getComputedStyle(d).fontSize); d.remove();
  }
  const alle = [...root.querySelectorAll("*")].filter((e) => vis(e) && !e.closest(HORS));
  const mitText = alle.filter((e) => [...e.childNodes].some((c) => c.nodeType === 3 && c.nodeValue.trim()));
  const zaehle = (liste) => { const m = {}; for (const k of liste) m[k] = (m[k] || 0) + 1; return Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 8); };
  const ausser = mitText.filter((e) => !skala.has(getComputedStyle(e).fontSize));
  const ziffer = (e) => /^[\s\d.,:%€+\-−–/×]+$/.test(e.textContent || "");
  const fw900 = mitText.filter((e) => getComputedStyle(e).fontWeight === "900" && !ziffer(e));
  const fwAnders = mitText.filter((e) => !["400", "500", "600", "800", "900"].includes(getComputedStyle(e).fontWeight));
  const fw700 = mitText.filter((e) => getComputedStyle(e).fontWeight === "700");
  const familie = mitText.filter((e) => !/Inter/i.test(getComputedStyle(e).fontFamily) && !e.closest("code, pre, .mono, kbd"));
  const gesten = alle.filter((e) => e.matches("button, a[href], select, input:not([type=hidden]), textarea, [role=button], summary, .linkbtn, .chip, .wchip"));
  const dick = gesten.filter((e) => { const s = getComputedStyle(e); return ["borderTopWidth", "borderRightWidth"].some((k) => parseFloat(s[k]) > 1.01 && s.borderTopStyle !== "none"); });
  const ziele = gesten.filter((e) => e.matches("button, a[href], select, input:not([type=hidden]), textarea, [role=button], summary"));
  const kiste = (e) => { const l = e.closest("label"); return (l && l.contains(e) ? l : e).getBoundingClientRect(); };
  const klein = ziele.filter((e) => kiste(e).height < 43.5);
  const ueber = [root, ...alle].filter((e) => e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 0 && !["auto", "scroll"].includes(getComputedStyle(e).overflowX) && !e.matches("input, textarea"));
  return {
    wurzel: name(root), elemente: alle.length, texte: mitText.length,
    groessenAusserSkala: ausser.length, groessenBsp: zaehle(ausser.map((e) => `${getComputedStyle(e).fontSize} ${name(e)}`)),
    fw900: fw900.length, fw900Bsp: zaehle(fw900.map(name)),
    fw700: fw700.length, fw700Bsp: zaehle(fw700.map(name)),
    fwAnders: fwAnders.length,
    familien: familie.length, familienBsp: zaehle(familie.map((e) => getComputedStyle(e).fontFamily.slice(0, 30))),
    liserDick: dick.length, liserBsp: zaehle(dick.map(name)),
    ziele: ziele.length, zieleUnter44: klein.length, zieleBsp: zaehle(klein.map((e) => `${name(e)} ${Math.round(kiste(e).height)}`)),
    ueberlauf: ueber.length, ueberlaufBsp: zaehle(ueber.map(name)),
    hscroll: document.documentElement.scrollWidth > innerWidth,
  };
}

const browser = await puppeteer.launch({ executablePath: CHROME, headless: "new", args: ["--no-sandbox", "--disable-gpu", "--disable-extensions"] });
const ergebnis = {};
try {
  for (const [bw, bh] of [[1280, 900], [375, 812]]) {
    const page = await browser.newPage();
    await page.setViewport({ width: bw, height: bh, isMobile: bw < 621, hasTouch: bw < 621 });
    await demo(page);
    for (const th of ["light", "dark"]) {
      await thema(page, th);
      for (const s of SCHIRME) {
        const k = `${s.id}-${bw}-${th}`;
        let auf;
        try { auf = await s.oeffnen(page); } catch (e) { auf = String(e.message || e); }
        await sleep(900);
        if (auf !== true) { ergebnis[k] = { fehlt: auf }; console.log(k, "FEHLT", auf); continue; }
        await thema(page, th);
        const m = await page.evaluate(messen, s.wurzel || null);
        ergebnis[k] = m;
        console.log(k, JSON.stringify({ aus: m.groessenAusserSkala, fw900: m.fw900, fw700: m.fw700, fam: m.familien, dick: m.liserDick, u44: m.zieleUnter44, ueber: m.ueberlauf, h: m.hscroll }));
        try {
          await page.evaluate(NAMEN_MASKE);
          // Les noms INVENTES de la demo (clause 350) se masquent aussi : un
          // document ne montre aucun nom de personne, meme invente (427).
          await page.evaluate(() => {
            const re = /\b(Dorian|Hellmann|Timon|Neuber|Fabian|Nack|Milan|Alder|Bertil|Bornemann|Annie|Leo|Medard|Thierry|le propriétaire)\b/g;
            const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
            let n; while ((n = w.nextNode())) if (re.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(re, "▒▒▒");
            document.querySelectorAll("input, textarea").forEach((e) => { if (re.test(e.value)) e.value = e.value.replace(re, "▒▒▒"); });
          });
          if (s.wurzel) await page.evaluate((w) => document.querySelector(w)?.scrollIntoView({ block: "start" }), s.wurzel);
          else await page.evaluate(() => scrollTo(0, 0));
          await sleep(300);
          await page.screenshot({ path: resolve(OUT, `${k}.png`) });
        } catch (e) { console.log(k, "capture", e.message); }
      }
    }
    await page.close();
  }
} finally {
  await browser.close();
}
writeFileSync(resolve(OUT, "messung.json"), JSON.stringify(ergebnis, null, 1));
console.log("ecrit", resolve(OUT, "messung.json"));
