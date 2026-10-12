// K14 · poser l'HEURE sur la Schicht du lundi 21.12 de la Baustelle d'essai.
// La cellule porte déjà une Schicht « ohne Uhrzeit » : on ouvre sa carte et on
// saisit l'horaire. Garde : rpc/plan_woche_schreiben seulement.
import { chromium } from "@playwright/test";

const W = "C:/Users/wilfr/josan-app/.claude/worktrees/clever-gates-270b7a";
const seite = await import("file:///" + W + "/scripts/v10/lauf4/ecran/seite.mjs");
const { uhrQuelle, versatzFuer } = await import("file:///" + W + "/scripts/v10/lauf4/ecran/uhr.mjs");
const BASE = "https://josan-app-staging.josan-cockpit.workers.dev";
const ETAT = "C:/Users/wilfr/JosanV10/lauf4-state-staging-reel/p-rolle-einsatzleiter.json";
const NOM = "M3-ESSAI-K14";
const AGIT = process.argv.includes("--poser");

const passees = [];
const bloquees = [];
let nav = null;
try {
  nav = await chromium.launch({ channel: "chrome", headless: true });
  const ctx = await nav.newContext({ storageState: ETAT, viewport: { width: 1600, height: 1100 }, locale: "de-DE" });
  await ctx.addInitScript(uhrQuelle(versatzFuer("2026-12-21T08:00")));
  await ctx.addInitScript(seite.TOAST_QUELLE);
  await ctx.route("**/*", async (route) => {
    const r = route.request();
    const sans = r.url().replace(/\?.*/, "");
    if (r.method() === "GET" || r.method() === "HEAD" || !/supabase\.co/.test(r.url())) return route.continue();
    if (/\/auth\/v1\/|\/rpc\/[a-z_]*lesen$/.test(sans)) return route.continue();
    if (AGIT && /\/rpc\/plan_woche_schreiben$/.test(sans)) { passees.push(sans.replace(/^https:\/\/[^/]+/, "")); return route.continue(); }
    bloquees.push(r.method() + " " + sans.replace(/^https:\/\/[^/]+/, ""));
    return route.abort("blockedbyclient");
  });
  const page = await ctx.newPage();
  await seite.ankommen(page, BASE, "/plan/kw52-2026", { timeoutMs: 90000 });
  await page.waitForTimeout(6000);

  const lire = () =>
    page.evaluate((n) => {
      const champ = [...document.querySelectorAll("input")].find((i) => String(i.value || "") === n);
      if (!champ) return { ligne: false };
      let r = champ.parentElement;
      for (let i = 0; i < 8 && r && !r.querySelector("[data-tag='0'].wm-fach"); i++) r = r.parentElement;
      const l = r ? r.querySelector("[data-tag='0'].wm-fach") : null;
      return { ligne: true, lundi: l ? (l.innerText || "").replace(/\s+/g, " ").trim().slice(0, 64) : "?", horaire: l ? /\d{1,2}:\d{2}/.test(l.innerText || "") : false };
    }, NOM);

  console.log("AVANT : " + JSON.stringify(await lire()));

  // La carte de la Schicht du lundi, marquée dans le DOM.
  const carte = await page.evaluate((n) => {
    for (const e of document.querySelectorAll("[data-m3-cible]")) e.removeAttribute("data-m3-cible");
    const champ = [...document.querySelectorAll("input")].find((i) => String(i.value || "") === n);
    if (!champ) return { ok: false, pourquoi: "ligne introuvable" };
    let r = champ.parentElement;
    for (let i = 0; i < 8 && r && !r.querySelector("[data-tag='0'].wm-fach"); i++) r = r.parentElement;
    const l = r ? r.querySelector("[data-tag='0'].wm-fach") : null;
    if (!l) return { ok: false, pourquoi: "cellule du lundi introuvable" };
    const b = l.querySelector('[data-anker="wochenplan.karte"]') || l.querySelector("button, [role=button]");
    if (!b) return { ok: false, pourquoi: "aucune carte ni bouton dans la cellule", offre: (l.innerText || "").slice(0, 50) };
    b.setAttribute("data-m3-cible", "1");
    return { ok: true, ancre: b.getAttribute("data-anker") || "", titre: (b.getAttribute("title") || "").slice(0, 50) };
  }, NOM);
  console.log("carte : " + JSON.stringify(carte));
  if (!carte.ok) throw new Error(carte.pourquoi);

  await page.locator("[data-m3-cible]").click({ timeout: 8000 });
  await page.waitForTimeout(3000);

  // Les champs d'heure offerts par le panneau ouvert.
  const champs = await page.evaluate(() =>
    [...document.querySelectorAll("input, select")]
      .filter((e) => e.getClientRects().length > 0 && !e.closest("#side-nav, nav, header"))
      .map((e, i) => ({
        i, cle: e.getAttribute("data-anker") || e.getAttribute("name") || e.id || e.tagName.toLowerCase(),
        type: e.getAttribute("type") || e.tagName.toLowerCase(),
        ph: (e.getAttribute("placeholder") || "").slice(0, 28),
        val: String(e.value || "").slice(0, 14),
      }))
      .filter((c) => /time/.test(c.type) || /uhr|zeit|von|bis|beginn|ende|\d{2}:\d{2}/i.test(c.cle + " " + c.ph + " " + c.val))
      .slice(0, 10));
  console.log("CHAMPS D'HEURE = " + JSON.stringify(champs, null, 1));

  if (AGIT && champs.length >= 2) {
    const loc = page.locator("input[type=time]");
    const n = await loc.count();
    console.log("champs type=time : " + n);
    if (n >= 2) {
      await loc.nth(0).fill("08:00");
      await loc.nth(0).blur().catch(() => {});
      await page.waitForTimeout(800);
      await loc.nth(1).fill("16:00");
      await loc.nth(1).blur().catch(() => {});
      await page.waitForTimeout(3500);
      console.log("heures posees : 08:00-16:00");
    }
  }
  console.log("APRES : " + JSON.stringify(await lire()));
} finally {
  if (nav) await nav.close();
  console.log("navigateur ferme");
  console.log("ECRITURE_PERMISE_PASSEE=" + passees.length);
  console.log("ABANDONNEES=" + bloquees.length + " : " + [...new Set(bloquees)].slice(0, 5).join(", "));
}
