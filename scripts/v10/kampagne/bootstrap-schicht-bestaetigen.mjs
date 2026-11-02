// ============================================================
//  VT2609 · BOOTSTRAP — confirmer UNE Schicht d'UN Mitarbeiter, à la main.
//
//  POURQUOI CE FICHIER. La famille ks-anfrage (Kraftstoff, rz-ma-kraftstoff-
//  anfrage) exige une Schicht CONFIRMÉE (Bloc 17) avant de pouvoir déposer
//  une Anfrage — un geste de la famille ma-tag (rz-ma-schicht), écrite par
//  une autre voie. Mesuré le 11.09.2026, sur staging : les Schichten du
//  24.09 existent (posées par la voie 1) mais ne sont PAS encore confirmées
//  pour M03/M09/M11/M13/M01/M14, les six Mitarbeiter du jour 1 de la chaîne
//  Kraftstoff. Ce script fait UNE FOIS le geste minimal qui débloque la
//  mise au point (onglet Plan, carte de la Schicht, bouton « Bestätigen ») —
//  ce n'est PAS la recette officielle de la famille ma-tag, qui reste à
//  écrire par son propriétaire pour que le Drehbuch la rejoue les 14 jours.
//
//  Usage : node scripts/v10/kampagne/bootstrap-schicht-bestaetigen.mjs \
//    --profil <chemin ABSOLU du profil Chrome mNN> --url <base> \
//    --baustelle "VT2609-B01" [--uhr <ISO>]
// ============================================================
import { join, dirname, isAbsolute } from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
import { chromePfad } from "../gemeinsam.mjs";
import { mitSchleuse } from "../moteur/schleuse.mjs";

const args = process.argv.slice(2);
const lireArg = (n, d) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d; };
const PROFIL = lireArg("--profil", null);
const BASE = lireArg("--url", "https://josan-app-staging.josan-cockpit.workers.dev");
const BAUSTELLE = lireArg("--baustelle", "");
const UHR = (process.env.JOSAN_V10_UHR || lireArg("--uhr", "") || "").trim();

if (!PROFIL || !isAbsolute(PROFIL)) { console.error("bootstrap: --profil (chemin ABSOLU) est requis"); process.exit(2); }
if (!BAUSTELLE) { console.error("bootstrap: --baustelle est requis (sous-chaîne, ex. « VT2609-B01 »)"); process.exit(2); }

const uhrQuelle = (offsetMs) => `(() => {
  const RealDate = Date; let offset = ${Math.round(offsetMs)};
  try { const z = sessionStorage.getItem("__josanUhrZiel"); if (z) offset = new RealDate(z).getTime() - RealDate.now(); } catch (e) {}
  const __josanUhrFremd = () => {
    const lim = Error.stackTraceLimit; Error.stackTraceLimit = 8;
    const s = String(new Error().stack || ""); Error.stackTraceLimit = lim;
    const lignes = s.split(String.fromCharCode(10)).slice(1).filter((l) => l.indexOf("__josanUhr") < 0);
    return lignes.length > 0 && lignes[0].indexOf("/assets/supabase-") >= 0;
  };
  const __josanUhrNow = () => RealDate.now() + (__josanUhrFremd() ? 0 : offset);
  function __josanUhrDate(...a) { if (!new.target) return new RealDate(__josanUhrNow()).toString();
    return a.length === 0 ? new RealDate(__josanUhrNow()) : new RealDate(...a); }
  __josanUhrDate.prototype = RealDate.prototype;
  __josanUhrDate.now = __josanUhrNow; __josanUhrDate.parse = RealDate.parse; __josanUhrDate.UTC = RealDate.UTC;
  Object.defineProperty(__josanUhrDate, "name", { value: "Date" });
  window.Date = __josanUhrDate;
  // 09.10.2026 (LAUF 3) : un saut d horloge n est pas une inactivite ; voir
  // le meme bloc dans scripts/v10/schirm/schirm.mjs (SitzungsWache, 25 min).
  window.__josanUhr = { setzen: (iso) => { offset = new RealDate(iso).getTime() - RealDate.now(); try { sessionStorage.setItem("__josanUhrZiel", iso); } catch (e) {} try { window.dispatchEvent(new Event("pointerdown")); } catch (e) {} return offset; },
    offset: () => offset, echt: () => RealDate.now(), ziel: () => new RealDate(RealDate.now() + offset).toISOString() };
})();`;

const art = `CHROME-${String(PROFIL).replace(/[^A-Za-z0-9_-]+/g, "_").slice(-60)}`;
const resultat = await mitSchleuse(art, `bootstrap-${process.pid}`, async () => {
  const navigateur = await puppeteer.launch({
    executablePath: chromePfad(), headless: "new", userDataDir: PROFIL,
    args: ["--no-first-run", "--disable-extensions", "--hide-scrollbars", "--disable-gpu", "--disable-component-update"],
  });
  try {
    const page = await navigateur.newPage();
    if (UHR) await page.evaluateOnNewDocument(uhrQuelle(new Date(UHR).getTime() - Date.now()));
    page.setDefaultNavigationTimeout(90000);
    await page.setViewport({ width: 1280, height: 900 });
    await page.goto(BASE, { waitUntil: "networkidle2" });
    for (let i = 0; i < 40; i++) {
      const da = await page.evaluate(() => !!document.querySelector("nav.tabbar"));
      if (da) break;
      await new Promise((r) => setTimeout(r, 500));
    }
    // 1ᵉʳ bouton du tabbar = « Plan » (App.jsx l.13155).
    const surPlan = await page.evaluate(() => {
      const b = document.querySelectorAll("nav.tabbar > button")[0];
      if (!b) return false; b.click(); return true;
    });
    await new Promise((r) => setTimeout(r, 1200));
    const etatAvant = await page.evaluate((cible) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const carte = [...document.querySelectorAll(".mcard")].find((c) => n(c.innerText).includes(cible));
      return carte ? { trouve: true, texte: n(carte.innerText).slice(0, 160) } : { trouve: false };
    }, BAUSTELLE);
    if (!etatAvant.trouve) return { surPlan, etatAvant, clique: false, motif: "carte Schicht introuvable sur l'onglet Plan" };
    const clique = await page.evaluate((cible) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const carte = [...document.querySelectorAll(".mcard")].find((c) => n(c.innerText).includes(cible));
      if (!carte) return false;
      const bouton = carte.querySelector(".bst-ok");
      if (!bouton) return null; // déjà confirmée, ou bouton absent
      bouton.scrollIntoView({ block: "center" }); bouton.click(); return true;
    }, BAUSTELLE);
    await new Promise((r) => setTimeout(r, 1500));
    const etatApres = await page.evaluate((cible) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const carte = [...document.querySelectorAll(".mcard")].find((c) => n(c.innerText).includes(cible));
      return carte ? { trouve: true, texte: n(carte.innerText).slice(0, 160), aEncoreBouton: !!carte.querySelector(".bst-ok") } : { trouve: false };
    }, BAUSTELLE);
    await page.close();
    return { surPlan, etatAvant, clique, etatApres };
  } finally {
    await navigateur.close();
  }
});
if (!resultat.genommen) { console.error(`bootstrap: écluse ${art} NON obtenue`); process.exit(2); }
console.log(JSON.stringify(resultat.wert, null, 2));
process.exit(0);
