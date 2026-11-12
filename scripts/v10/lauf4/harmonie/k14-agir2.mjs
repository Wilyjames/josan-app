// ============================================================
//  K14 · L'ÉPREUVE D'ÉCRAN (autorisée par le propriétaire, 12.10).
//
//  --etape creer-poser : crée la Baustelle d'essai en KW52, pose l'heure du
//                        lundi 21.12, et laisse l'app écrire.
//  --etape retirer     : retire tout par la porte de l'app.
//  --etape lire        : lit seulement ce que le lundi 21.12 porte.
//
//  LA GARDE ne laisse passer qu'UNE écriture : rpc/plan_woche_schreiben, celle
//  du plan (il n'y a pas de bouton « Speichern » : l'app enregistre d'elle-même
//  par cet appel). Tout le reste est abandonné, cascade des cloches comprise.
//
//  LE RETOUR est nommé, et les deux portes ne font pas la même chose :
//    kasten.zeile-loeschen      « Nur diese Zeile löschen »
//    kasten.baustelle-loeschen  « Baustelle überall löschen: alle Wochen »
//  Pour une Baustelle qui n'existe que pour l'essai, la seconde est le retour
//  complet. On relit son titre avant de la toucher.
// ============================================================
import { chromium } from "@playwright/test";

const W = "C:/Users/wilfr/josan-app/.claude/worktrees/clever-gates-270b7a";
const seite = await import("file:///" + W + "/scripts/v10/lauf4/ecran/seite.mjs");
const { uhrQuelle, versatzFuer } = await import("file:///" + W + "/scripts/v10/lauf4/ecran/uhr.mjs");
const BASE = "https://josan-app-staging.josan-cockpit.workers.dev";
const ETAT = "C:/Users/wilfr/JosanV10/lauf4-state-staging-reel/p-rolle-einsatzleiter.json";
const NOM = "M3-ESSAI-K14";

const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : d; };
const ETAPE = arg("--etape", "lire");
const AGIT = ETAPE === "creer-poser" || ETAPE === "retirer";
const PERMIS = [/\/rpc\/plan_woche_schreiben$/];

const passees = [];
const bloquees = [];
const echecs = [];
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
    if (AGIT && PERMIS.some((re) => re.test(sans))) { passees.push(r.method() + " " + sans.replace(/^https:\/\/[^/]+/, "")); return route.continue(); }
    bloquees.push(r.method() + " " + sans.replace(/^https:\/\/[^/]+/, ""));
    return route.abort("blockedbyclient");
  });
  const page = await ctx.newPage();
  page.on("response", (r) => { if (r.status() >= 400) echecs.push(r.status() + " " + r.url().replace(/\?.*/, "").slice(-44)); });

  await seite.ankommen(page, BASE, "/plan/kw52-2026", { timeoutMs: 90000 });
  await page.waitForTimeout(6000);
  console.log("semaine=" + (await page.evaluate(() => ((document.body.innerText || "").match(/KW\s*\d+[^›\n]{0,26}/) || [])[0] || "?")));

  /** Ce que porte la ligne de l'essai, et le lundi en particulier. */
  const lire = () =>
    page.evaluate((nom) => {
      const champ = [...document.querySelectorAll("input")].find((i) => String(i.value || "") === nom);
      if (!champ) return { ligne: false };
      let r = champ.closest("[data-tag]") || champ.parentElement;
      for (let i = 0; i < 8 && r && !r.querySelector("[data-tag='0'].wm-fach"); i++) r = r.parentElement;
      const lundi = r ? r.querySelector("[data-tag='0'].wm-fach") : null;
      return {
        ligne: true,
        lundi_texte: lundi ? (lundi.innerText || "").replace(/\s+/g, " ").trim().slice(0, 70) : "(pas de cellule lundi)",
        lundi_a_horaire: lundi ? /\d{1,2}:\d{2}/.test(lundi.innerText || "") : false,
      };
    }, NOM);

  if (ETAPE === "creer-poser") {
    // 1. La Baustelle d'essai.
    await page.evaluate(() => {
      for (const e of document.querySelectorAll("[data-m3-cible]")) e.removeAttribute("data-m3-cible");
      const c = [...document.querySelectorAll("button, [role=button]")]
        .filter((b) => !b.closest("#side-nav, nav, header") && b.getClientRects().length > 0)
        .filter((b) => /baustelle/i.test((b.innerText || "").replace(/\s+/g, " ").trim()));
      if (c[0]) c[0].setAttribute("data-m3-cible", "1");
    });
    await page.locator("[data-m3-cible]").click({ timeout: 8000 });
    await page.waitForTimeout(2000);
    const nom = page.locator('input[placeholder*="Baustellen-Name"]').first();
    await nom.fill(NOM);
    await nom.blur().catch(() => {});
    await page.waitForTimeout(1500);
    const adr = page.locator('[data-anker="kasten-adresse"], input[placeholder*="Baustellen-Adresse"]').first();
    await adr.fill("Teststrasse 1, 60311 Frankfurt am Main").catch(() => {});
    await adr.blur().catch(() => {});
    await page.waitForTimeout(2500);
    console.log("nom ecrit dans le champ = " + JSON.stringify(await nom.inputValue()));
    console.log("etat avant la pose : " + JSON.stringify(await lire()));

    // 2. L'heure du lundi 21.12, par le « ＋ » de SA ligne.
    const pose = await page.evaluate((n) => {
      for (const e of document.querySelectorAll("[data-m3-cible]")) e.removeAttribute("data-m3-cible");
      const champ = [...document.querySelectorAll("input")].find((i) => String(i.value || "") === n);
      if (!champ) return { ok: false, pourquoi: "ligne de l'essai introuvable" };
      let r = champ.closest("[data-tag]") || champ.parentElement;
      for (let i = 0; i < 8 && r && !r.querySelector("[data-tag='0'].wm-fach"); i++) r = r.parentElement;
      const lundi = r ? r.querySelector("[data-tag='0'].wm-fach") : null;
      if (!lundi) return { ok: false, pourquoi: "cellule du lundi introuvable" };
      const b = [...lundi.querySelectorAll("button, [role=button]")].find((x) => /planen/i.test(x.getAttribute("title") || "") || /^＋|^\+$/.test((x.innerText || "").trim()));
      if (!b) return { ok: false, pourquoi: "bouton de pose introuvable", offre: (lundi.innerText || "").slice(0, 40) };
      b.setAttribute("data-m3-cible", "1");
      return { ok: true, titre: b.getAttribute("title") || "", texte: (b.innerText || "").trim() };
    }, NOM);
    console.log("bouton de pose : " + JSON.stringify(pose));
    if (pose.ok) {
      await page.locator("[data-m3-cible]").click({ timeout: 8000 });
      await page.waitForTimeout(3500);
      console.log("etat APRES la pose : " + JSON.stringify(await lire()));
    }
  } else if (ETAPE === "retirer") {
    const porte = await page.evaluate((n) => {
      for (const e of document.querySelectorAll("[data-m3-cible]")) e.removeAttribute("data-m3-cible");
      const champ = [...document.querySelectorAll("input")].find((i) => String(i.value || "") === n);
      if (!champ) return { ok: false, pourquoi: "la Baustelle d'essai n'est plus a l'ecran" };
      let p = champ.parentElement;
      for (let i = 0; i < 8 && p && !p.querySelector('[data-anker=\"kasten.baustelle-loeschen\"]'); i++) p = p.parentElement;
      const b = p ? p.querySelector('[data-anker="kasten.baustelle-loeschen"]') : null;
      if (!b) return { ok: false, pourquoi: "porte kasten.baustelle-loeschen introuvable" };
      const titre = b.getAttribute("title") || "";
      // On relit le titre AVANT de marquer : la porte doit bien etre celle-la.
      if (!/überall|ueberall|alle Wochen/i.test(titre)) return { ok: false, pourquoi: "le titre ne dit pas « überall » : " + titre };
      b.setAttribute("data-m3-cible", "1");
      return { ok: true, titre };
    }, NOM);
    console.log("porte de retour : " + JSON.stringify(porte));
    if (porte.ok) {
      await page.locator("[data-m3-cible]").click({ timeout: 8000 });
      await page.waitForTimeout(2000);
      // L'app demande confirmation : on la donne par sa propre porte.
      const q = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 200));
      console.log("apres le clic, l'ecran dit : " + q);
      const conf = await seite.bestaetigen ? null : null;
      const boutons = await page.evaluate(() =>
        [...document.querySelectorAll("button, [role=button]")]
          .filter((b) => b.getClientRects().length > 0 && !b.closest("#side-nav, nav, header"))
          .map((b) => (b.getAttribute("data-anker") || "") + "::" + (b.innerText || "").replace(/\s+/g, " ").trim().slice(0, 24))
          .filter((s) => /loesch|lösch|ja|bestaetig|bestätig|ok|entfern/i.test(s)).slice(0, 8));
      console.log("boutons de confirmation offerts = " + JSON.stringify(boutons));
    }
  }
  console.log("ETAT FINAL DU LUNDI : " + JSON.stringify(await lire()));
} finally {
  if (nav) await nav.close();
  console.log("navigateur ferme");
  console.log("ECRITURE_PERMISE_PASSEE=" + passees.length + " : " + [...new Set(passees)].join(", "));
  console.log("ABANDONNEES=" + bloquees.length + " : " + [...new Set(bloquees)].slice(0, 6).join(", "));
  if (echecs.length) console.log("EN_ECHEC=" + [...new Set(echecs)].slice(0, 5).join(", "));
}
