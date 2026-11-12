// ============================================================
//  ⚠ NE PAS LANCER SANS UN ORDRE EXPLICITE DE LE PROPRIÉTAIRE. Ce script ÉCRIT sur le
//  STAGING RÉEL. Ce qu'il écrirait, exactement :
//    · --etape poser : crée une Baustelle nommée « M3-ESSAI-K14 » (adresse
//      « Teststrasse 1, 60311 Frankfurt am Main ») dans la semaine KW52
//      (21.12-27.12.2026), ce qui pose une Schicht sur la cellule du LUNDI
//      21.12 de sa ligne, puis écrit « 08:00-16:00 » dans le champ
//      `kasten-uhrzeit` de ce jour. Aucun autre jour, aucune autre semaine.
//    · --etape retirer : clique `kasten.baustelle-loeschen` sur cette ligne,
//      après avoir relu son titre (« Baustelle überall löschen: alle Wochen ») —
//      il supprime la Baustelle dans toute l'application, ce qui est le retour
//      voulu pour une Baustelle qui n'existe que pour l'essai.
//    · LA GARDE RÉSEAU laisse passer UNE seule écriture, `rpc/plan_woche_
//      schreiben` (celle du plan ; il n'y a pas de bouton « Speichern »), plus
//      les lectures et `auth/v1`. Tout le reste est ABANDONNÉ avant de partir :
//      `app_state` en POST et en PATCH, `rpc/glocke_senden`,
//      `rpc/glocke_zurueckziehen`, `functions/v1/admin-accounts`.
//  Sans `--etape poser` ni `--etape retirer`, rien ne part : la garde abandonne
//  tout et le script ne fait que lire.
//
//  ÉTAT DU 12.10 : les quatre chemins essayés ne rendent pas le champ de
//  l'heure pour un Kasten NEUF (une ligne sans contenu ne survit pas au
//  rechargement, et le panneau qui porte l'heure ne se rend que pour un Kasten
//  déjà en données). Le rapport M3-PHASE-D.md le détaille. La voie qui
//  marcherait est un Kasten qui EXISTE déjà, donc le lundi 12.10 (KW42).
// ============================================================
//  K14 · L'HEURE NOMINALE SUR LE LUNDI 21.12 (demande de le propriétaire, 12.10).
//
//  La passe precedente avait cree la Schicht mais elle etait nee « ohne
//  Uhrzeit », et la ligne avait disparu avant la saisie : une ligne SANS
//  CONTENU ne survit pas au rechargement. Tout se fait donc dans UNE SEULE
//  session de navigateur, sans recharger entre la creation et l'heure.
//
//  LA GARDE ne laisse passer qu'une ecriture : rpc/plan_woche_schreiben, celle
//  du plan. Il n'y a pas de bouton « Speichern » : l'app enregistre d'elle-meme
//  par cet appel.
//
//  LE RETOUR est nomme et il a ete relu avant d'etre emprunte :
//    kasten.baustelle-loeschen  « Baustelle ueberall loeschen: alle Wochen »
//  Pour une Baustelle qui n'existe que pour l'essai, c'est le retour complet.
//
//   --etape poser    cree la Baustelle d'essai et pose 08:00-16:00 du lundi
//   --etape retirer  retire tout par la porte de l'app
//   --etape lire     ne lit que l'etat (aucune ecriture ne passe)
// ============================================================
import { chromium } from "@playwright/test";
import { resolve, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const W = resolve(fileURLToPath(import.meta.url), "../../../../..");
const E = pathToFileURL(join(W, "scripts/v10/lauf4/ecran")).href;
const seite = await import(E + "/seite.mjs");
const { uhrQuelle, versatzFuer } = await import(E + "/uhr.mjs");

const BASE = "https://josan-app-staging.josan-cockpit.workers.dev";
const ETAT = "C:/Users/wilfr/JosanV10/lauf4-state-staging-reel/p-rolle-einsatzleiter.json";
const NOM = "M3-ESSAI-K14";
const VON = "08:00";
const BIS = "16:00";

const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : d; };
const ETAPE = arg("--etape", "lire");
const AGIT = ETAPE === "poser" || ETAPE === "retirer";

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
    if (AGIT && /\/rpc\/plan_woche_schreiben$/.test(sans)) { passees.push(sans.replace(/^https:\/\/[^/]+/, "")); return route.continue(); }
    bloquees.push(r.method() + " " + sans.replace(/^https:\/\/[^/]+/, ""));
    return route.abort("blockedbyclient");
  });
  const page = await ctx.newPage();
  page.on("response", (r) => { if (r.status() >= 400) echecs.push(r.status() + " " + r.url().replace(/\?.*/, "").slice(-40)); });

  await seite.ankommen(page, BASE, "/plan/kw52-2026", { timeoutMs: 90000 });
  await page.waitForTimeout(6000);
  console.log("semaine = " + (await page.evaluate(() => ((document.body.innerText || "").match(/KW\s*\d+[^›\n]{0,24}/) || [])[0] || "?")));

  /** La cellule du lundi de la ligne d'essai. `wm-fach` est la cellule d'une
   *  LIGNE ; `wm-kopf` est l'en-tete de colonne et l'a deja fait manquer une
   *  fois. Rend aussi ce qu'elle montre. */
  const lundi = () =>
    page.evaluate((n) => {
      const champ = [...document.querySelectorAll("input")].find((i) => String(i.value || "") === n);
      if (!champ) return { ligne: false };
      let r = champ.parentElement;
      for (let i = 0; i < 8 && r && !r.querySelector("[data-tag='0'].wm-fach"); i++) r = r.parentElement;
      const c = r ? r.querySelector("[data-tag='0'].wm-fach") : null;
      return {
        ligne: true,
        texte: c ? (c.innerText || "").replace(/\s+/g, " ").trim().slice(0, 70) : "(pas de cellule)",
        horaire: c ? /\d{1,2}:\d{2}/.test(c.innerText || "") : false,
      };
    }, NOM);

  if (ETAPE === "poser") {
    // 1. La Baustelle d'essai. Le libelle « ＋ BAUSTELLE » est une majuscule de
    //    CSS que textContent ne porte pas, et chercher « baustelle » par le
    //    texte attrape le menu : on marque la cible dans le DOM, hors du menu.
    await page.evaluate(() => {
      for (const e of document.querySelectorAll("[data-m3-cible]")) e.removeAttribute("data-m3-cible");
      const c = [...document.querySelectorAll("button, [role=button]")]
        .filter((b) => !b.closest("#side-nav, nav, header") && b.getClientRects().length > 0)
        .filter((b) => /baustelle/i.test((b.innerText || "").replace(/\s+/g, " ").trim()));
      if (c[0]) c[0].setAttribute("data-m3-cible", "1");
    });
    if (!(await page.locator("[data-m3-cible]").count())) throw new Error("aucun bouton de creation hors du menu");
    await page.locator("[data-m3-cible]").click({ timeout: 8000 });
    await page.waitForTimeout(2000);
    const nom = page.locator('input[placeholder*="Baustellen-Name"]').first();
    await nom.fill(NOM);
    await nom.blur().catch(() => {});
    await page.waitForTimeout(1200);
    const adr = page.locator('[data-anker="kasten-adresse"], input[placeholder*="Baustellen-Adresse"]').first();
    await adr.fill("Teststrasse 1, 60311 Frankfurt am Main").catch(() => {});
    await adr.blur().catch(() => {});
    await page.waitForTimeout(2500);
    console.log("apres creation, le lundi montre : " + JSON.stringify(await lundi()));

    // 2. La carte de la Schicht du lundi, SANS recharger : c'est la que la
    //    passe precedente avait perdu la ligne.
    const carte = await page.evaluate((n) => {
      for (const e of document.querySelectorAll("[data-m3-cible]")) e.removeAttribute("data-m3-cible");
      const champ = [...document.querySelectorAll("input")].find((i) => String(i.value || "") === n);
      if (!champ) return { ok: false, pourquoi: "ligne d'essai introuvable" };
      let r = champ.parentElement;
      for (let i = 0; i < 8 && r && !r.querySelector("[data-tag='0'].wm-fach"); i++) r = r.parentElement;
      const c = r ? r.querySelector("[data-tag='0'].wm-fach") : null;
      if (!c) return { ok: false, pourquoi: "cellule du lundi introuvable" };
      const b = c.querySelector('[data-anker="wochenplan.karte"]') || c.querySelector("button, [role=button]");
      if (!b) return { ok: false, pourquoi: "ni carte ni bouton dans la cellule", offre: (c.innerText || "").slice(0, 50) };
      b.setAttribute("data-m3-cible", "1");
      return { ok: true, ancre: b.getAttribute("data-anker") || "", titre: (b.getAttribute("title") || "").slice(0, 60) };
    }, NOM);
    console.log("carte du lundi : " + JSON.stringify(carte));
    if (!carte.ok) throw new Error(carte.pourquoi);
    await page.locator("[data-m3-cible]").click({ timeout: 8000 });
    await page.waitForTimeout(3000);

    // 3. L'heure. On dit ce qui est offert avant de remplir : un panneau qui
    //    n'a pas de champ d'heure ne se devine pas.
    const champs = await page.evaluate(() =>
      [...document.querySelectorAll("input, select")]
        .filter((e) => e.getClientRects().length > 0 && !e.closest("#side-nav, nav, header"))
        .map((e) => ({
          cle: e.getAttribute("data-anker") || e.getAttribute("name") || e.id || e.tagName.toLowerCase(),
          type: e.getAttribute("type") || e.tagName.toLowerCase(),
          ph: (e.getAttribute("placeholder") || "").slice(0, 24),
          val: String(e.value || "").slice(0, 12),
        }))
        .filter((c) => c.type === "time" || /uhr|zeit|von|bis|beginn|ende/i.test(c.cle + " " + c.ph))
        .slice(0, 10));
    console.log("champs d'heure offerts = " + JSON.stringify(champs));

    // Le champ de l'heure vit dans le panneau du KASTEN, qui a sa propre
    // adresse (`/plan/<kw>/kasten-<bi>`, src/lib/navigation/adresse.js:84) — le
    // clic sur la carte du jour ne l'ouvre pas, et c'est ce qui a fait echouer
    // trois essais. On y va par `navigieren`, qui passe par popstate SANS
    // recharger : un rechargement perdrait la ligne, qui n'a pas de contenu.
    // Le `bi` n'est pas dans le DOM ; la Baustelle d'essai est la seule de
    // KW52, donc son index est parmi les premiers, et on les essaie.
    const ancreHeure = '[data-anker="kasten-uhrzeit"], input[placeholder*="07:00"], input.k2-in.t';
    if (!(await page.locator(ancreHeure).count())) {
      for (const bi of [0, 1, 2]) {
        await seite.navigieren(page, `/plan/kw52-2026/kasten-${bi}`).catch(() => {});
        await page.waitForTimeout(2500);
        const n0 = await page.locator(ancreHeure).count();
        console.log(`  kasten-${bi} : ${n0} champ(s) d'heure · pathname=${await page.evaluate(() => location.pathname)}`);
        if (n0) break;
      }
    }
    const temps = page.locator(ancreHeure);
    const n = await temps.count();
    console.log("champs d heure (texte, placeholder 07:00-15:00) : " + n);
    // Le champ porte la PLAGE ENTIERE, pas une borne : son placeholder dit
    // « 07:00-15:00 » (App.jsx:9972). Y mettre « 08:00 » seul laisserait la
    // Schicht a moitie remplie, et c'est l'heure nominale qu'on vient poser.
    const PLAGE = VON + "-" + BIS;
    if (n >= 1) {
      await temps.nth(0).fill(PLAGE);
      await temps.nth(0).blur().catch(() => {});
      await page.waitForTimeout(3500);
      console.log("plage posee dans le champ Uhrzeit : " + PLAGE);
      console.log("relu dans le champ : " + JSON.stringify(await temps.nth(0).inputValue().catch(() => "?")));
    } else {
      console.log("AUCUN champ d'heure dans ce panneau : je ne devine pas lequel.");
    }
    await page.waitForTimeout(2000);
    console.log("ETAT du lundi, sans recharger : " + JSON.stringify(await lundi()));
    // ET APRES RECHARGEMENT : une ligne sans contenu ne survit pas, et c est ce
    // qui a fait echouer les deux passes precedentes. La question est de savoir
    // si l heure suffit a la faire tenir.
    await page.reload({ waitUntil: "domcontentloaded", timeout: 60000 });
    await page.waitForTimeout(7000);
    console.log("ETAT du lundi APRES RECHARGEMENT : " + JSON.stringify(await lundi()));
  } else if (ETAPE === "retirer") {
    const porte = await page.evaluate((n) => {
      for (const e of document.querySelectorAll("[data-m3-cible]")) e.removeAttribute("data-m3-cible");
      const champ = [...document.querySelectorAll("input")].find((i) => String(i.value || "") === n);
      if (!champ) return { ok: false, pourquoi: "la Baustelle d'essai n'est plus a l'ecran : rien a retirer" };
      let p = champ.parentElement;
      for (let i = 0; i < 8 && p && !p.querySelector('[data-anker="kasten.baustelle-loeschen"]'); i++) p = p.parentElement;
      const b = p ? p.querySelector('[data-anker="kasten.baustelle-loeschen"]') : null;
      if (!b) return { ok: false, pourquoi: "porte kasten.baustelle-loeschen introuvable" };
      const titre = b.getAttribute("title") || "";
      // La porte se RELIT avant d'etre touchee : sur la derniere Schicht d'un
      // Kasten, ce bouton supprime la Baustelle partout. Ici c'est voulu, mais
      // seulement si le titre le dit bien.
      if (!/überall|ueberall|alle Wochen/i.test(titre)) return { ok: false, pourquoi: "le titre ne dit pas « ueberall » : " + titre };
      b.setAttribute("data-m3-cible", "1");
      return { ok: true, titre: titre.slice(0, 70) };
    }, NOM);
    console.log("porte de retour : " + JSON.stringify(porte));
    if (porte.ok) {
      await page.locator("[data-m3-cible]").click({ timeout: 8000 });
      await page.waitForTimeout(2500);
      console.log("l'ecran dit : " + (await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 180))));
      const conf = page.locator('[data-anker*="bestaetig"], button:has-text("Löschen"), button:has-text("Ja")').first();
      if (await conf.count()) {
        console.log("confirmation offerte : " + (await conf.innerText().catch(() => "?")));
        await conf.click({ timeout: 6000 }).catch((e) => console.log("confirmation non cliquee : " + e.message));
        await page.waitForTimeout(3000);
      }
      console.log("APRES retrait, le lundi montre : " + JSON.stringify(await lundi()));
    }
  } else {
    console.log("LECTURE : " + JSON.stringify(await lundi()));
  }
} finally {
  if (nav) await nav.close();
  console.log("navigateur ferme");
  console.log("ECRITURE_PERMISE_PASSEE=" + passees.length + (passees.length ? " (" + [...new Set(passees)].join(", ") + ")" : ""));
  console.log("ABANDONNEES=" + bloquees.length + " : " + [...new Set(bloquees)].slice(0, 5).join(", "));
  if (echecs.length) console.log("EN_ECHEC=" + [...new Set(echecs)].slice(0, 4).join(", "));
}
