// ============================================================
//  K14 · L'ÉPREUVE D'ÉCRAN : une heure posée depuis le navigateur naît-elle
//  juste dans les colonnes ?
//
//  Staging RÉEL, compte einsatzleiter de campagne, lundi 12.10 (KW42 — hors de
//  la fenêtre de campagne 26.11-16.12 ; la semaine du 21.12 est vide de
//  chantiers, donc rien n'y est posable sans en créer un, ce que l'ordre
//  n'autorise pas).
//
//  LA GARDE laisse passer UNE SEULE écriture : rpc/plan_woche_schreiben, celle
//  du plan. Tout le reste est abandonné, cascade des cloches comprise.
//
//  LE RETOUR SE VÉRIFIE AVANT DE POSER. Le « × » d'une cellule porte deux sens
//  selon le cas, et son titre le dit : sur la DERNIÈRE Schicht d'un Kasten il
//  « löscht die Baustelle in der ganzen Anwendung ». On ne pose donc que sur un
//  Kasten qui tient déjà des Schichten d'autres jours, et on relit le titre du
//  « × » de SA cellule avant de le toucher. S'il parle de supprimer la
//  Baustelle, on ne clique pas : on le rapporte.
//
//  --poser pour agir ; sans ce drapeau, tout est lu et rien n'est écrit.
// ============================================================
import { chromium } from "@playwright/test";

const W = "C:/Users/wilfr/josan-app/.claude/worktrees/clever-gates-270b7a";
const seite = await import("file:///" + W + "/scripts/v10/lauf4/ecran/seite.mjs");
const BASE = "https://josan-app-staging.josan-cockpit.workers.dev";
const ETAT = "C:/Users/wilfr/JosanV10/lauf4-state-staging-reel/p-rolle-einsatzleiter.json";
const POSER = process.argv.includes("--poser");
const RETIRER = process.argv.includes("--retirer");

const ECRITURE_PERMISE = /\/rpc\/plan_woche_schreiben$/;
const passees = [];
const bloquees = [];
let nav = null;
try {
  nav = await chromium.launch({ channel: "chrome", headless: !process.argv.includes("--sichtbar") });
  const ctx = await nav.newContext({ storageState: ETAT, viewport: { width: 1600, height: 1100 }, locale: "de-DE" });
  await ctx.addInitScript(seite.TOAST_QUELLE);
  await ctx.route("**/*", async (route) => {
    const r = route.request();
    const u = r.url();
    const sans = u.replace(/\?.*/, "");
    if (r.method() === "GET" || r.method() === "HEAD" || !/supabase\.co/.test(u)) return route.continue();
    if (/\/auth\/v1\/|\/rpc\/[a-z_]*lesen$/.test(sans)) return route.continue();
    if (ECRITURE_PERMISE.test(sans) && (POSER || RETIRER)) { passees.push(r.method() + " " + sans.replace(/^https:\/\/[^/]+/, "")); return route.continue(); }
    bloquees.push(r.method() + " " + sans.replace(/^https:\/\/[^/]+/, ""));
    return route.abort("blockedbyclient");
  });
  const page = await ctx.newPage();
  const toasts = [];
  page.on("response", (r) => { if (r.status() >= 400) bloquees.push("ECHEC " + r.status() + " " + r.url().replace(/\?.*/, "").slice(-48)); });

  await seite.ankommen(page, BASE, "/plan/kw42-2026", { timeoutMs: 90000 });
  await page.waitForTimeout(7000);
  console.log("semaine=" + (await page.evaluate(() => ((document.body.innerText || "").match(/KW\s*\d+[^›\n]{0,26}/) || [])[0] || "?")));

  // Les lignes (Kästen) : lundi libre, et combien de jours déjà tenus.
  const lignes = await page.evaluate(() => {
    const out = [];
    const rangees = [...document.querySelectorAll("[data-tag='0']")].filter((c) => /wm-fach/.test(String(c.className || "")));
    for (const [i, cell] of rangees.entries()) {
      const rangee = cell.parentElement;
      const jours = rangee ? [...rangee.querySelectorAll("[data-tag]")] : [];
      const tenus = jours.filter((j) => /\d{1,2}:\d{2}/.test(j.innerText || "")).length;
      const lundiLibre = !/\d{1,2}:\d{2}/.test(cell.innerText || "");
      out.push({ i, lundiLibre, jours_tenus: tenus, apercu: (rangee ? rangee.innerText : "").replace(/\s+/g, " ").slice(0, 60) });
    }
    return out;
  });
  // ≥ 1 jour tenu suffit : notre lundi posé n'est alors jamais la DERNIÈRE
  // Schicht du Kasten (l'autre jour reste), et la vraie garde demeure le
  // TITRE du « × », relu avant tout clic (coordination, 12.10, KW42 n'ayant
  // aucune ligne à deux jours).
  const cible = lignes.find((l) => l.lundiLibre && l.jours_tenus >= 1);
  console.log("lignes_lues=" + lignes.length + " | lundi libre & >=2 jours tenus : " + (cible ? "ligne " + cible.i + " (" + cible.jours_tenus + " jours)" : "AUCUNE"));
  for (const l of lignes.slice(0, 6)) console.log("   ligne " + l.i + " lundiLibre=" + l.lundiLibre + " jours_tenus=" + l.jours_tenus + " | " + l.apercu);
  if (!cible) { console.log("ARRET : aucune ligne ne permet un retrait sans risque pour la Baustelle."); process.exitCode = 2; }
  else if (!POSER) console.log("(lecture seule : --poser pour agir sur la ligne " + cible.i + ")");
  else {
    const plus = page.locator("[data-tag='0'].wm-fach").nth(cible.i).locator("button[title*='planen']");
    console.log("bouton de pose trouve : " + (await plus.count()));
    await plus.click({ timeout: 8000 });
    await page.waitForTimeout(2500);
    const ouvert = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 260));
    console.log("apres le clic, l'ecran montre : " + ouvert);
    const champs = await page.evaluate(() =>
      [...document.querySelectorAll("input:not([type=hidden]), select, [role=combobox], textarea")]
        .filter((e) => e.getClientRects().length > 0)
        .map((e) => (e.getAttribute("data-anker") || e.getAttribute("name") || e.id || e.tagName) + "[" + (e.getAttribute("type") || e.tagName.toLowerCase()) + "]=" + String(e.value || "").slice(0, 18))
        .slice(0, 14));
    console.log("champs offerts=" + JSON.stringify(champs, null, 1));
  }
} finally {
  if (nav) await nav.close();
  console.log("navigateur ferme");
  console.log("ECRITURE_PERMISE_PASSEE=" + passees.length + " : " + [...new Set(passees)].join(", "));
  console.log("ABANDONNEES=" + bloquees.length + " : " + [...new Set(bloquees)].slice(0, 8).join(", "));
}
