// K14 · que porte KW52 maintenant ? LECTURE SEULE, garde totale.
// Il faut savoir ce qui a été créé pour pouvoir le retirer.
import { chromium } from "@playwright/test";

const W = "C:/Users/wilfr/josan-app/.claude/worktrees/clever-gates-270b7a";
const seite = await import("file:///" + W + "/scripts/v10/lauf4/ecran/seite.mjs");
const { uhrQuelle, versatzFuer } = await import("file:///" + W + "/scripts/v10/lauf4/ecran/uhr.mjs");
const BASE = "https://josan-app-staging.josan-cockpit.workers.dev";
const ETAT = "C:/Users/wilfr/JosanV10/lauf4-state-staging-reel/p-rolle-einsatzleiter.json";

let nav = null;
try {
  nav = await chromium.launch({ channel: "chrome", headless: true });
  const ctx = await nav.newContext({ storageState: ETAT, viewport: { width: 1600, height: 1200 }, locale: "de-DE" });
  await ctx.addInitScript(uhrQuelle(versatzFuer("2026-12-21T08:00")));
  await ctx.addInitScript(seite.TOAST_QUELLE);
  await ctx.route("**/*", async (route) => {
    const r = route.request();
    const sans = r.url().replace(/\?.*/, "");
    if (r.method() === "GET" || r.method() === "HEAD" || !/supabase\.co/.test(r.url())) return route.continue();
    if (/\/auth\/v1\/|\/rpc\/[a-z_]*lesen$/.test(sans)) return route.continue();
    return route.abort("blockedbyclient");
  });
  const page = await ctx.newPage();
  await seite.ankommen(page, BASE, "/plan/kw52-2026", { timeoutMs: 90000 });
  await page.waitForTimeout(7000);

  const etat = await page.evaluate(() => {
    const cellules = [...document.querySelectorAll("[data-tag='0'].wm-fach")];
    const lignes = cellules.map((c, i) => {
      const r = c.parentElement;
      return {
        i,
        lundi: (c.innerText || "").replace(/\s+/g, " ").trim().slice(0, 56),
        ligne_entiere: (r ? r.innerText : "").replace(/\s+/g, " ").trim().slice(0, 90),
      };
    });
    const noms = [...document.querySelectorAll("input")]
      .filter((e) => e.getClientRects().length > 0 && /Baustellen-Name|Suchen/.test(e.getAttribute("placeholder") || ""))
      .map((e) => (e.getAttribute("placeholder") || "").slice(0, 20) + "=" + String(e.value || ""));
    const essai = (document.body.innerText || "").includes("M3-ESSAI-K14");
    const portes = [...document.querySelectorAll('[data-anker="kasten.baustelle-loeschen"], [data-anker="kasten.zeile-loeschen"]')]
      .map((b) => b.getAttribute("data-anker") + " :: " + (b.getAttribute("title") || "").slice(0, 44));
    return { nb_lignes: cellules.length, lignes: lignes.slice(0, 6), noms: noms.slice(0, 6), essai_visible: essai, portes: portes.slice(0, 6) };
  });
  console.log("nb_lignes_dans_KW52=" + etat.nb_lignes);
  for (const l of etat.lignes) console.log("  ligne " + l.i + " | lundi: " + l.lundi + " | " + l.ligne_entiere);
  console.log("champs_de_nom=" + JSON.stringify(etat.noms));
  console.log("texte M3-ESSAI-K14 present dans la page = " + etat.essai_visible);
  console.log("portes_de_retrait=" + JSON.stringify(etat.portes, null, 1));
} finally {
  if (nav) await nav.close();
  console.log("navigateur ferme");
}
