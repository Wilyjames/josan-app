// ============================================================
//  SIM5-2026-10-21 · S1 · SEMIS KW45 — LES CINQ, PUIS /lohnmonat.
//
//  PREMIERE PASSE (geste-…13-54-18) : le semis FIN-A-M01 est REFUSE par
//  l'app, qui DIT son motif, et AUCUNE ecriture du plan ne part. 17
//  relectures par rechargement sur 480 s : le poste reste vide. Ce n'est
//  donc pas la latence du temps ④.
//
//  CETTE PASSE fait deux choses, sous le meme compte, en une session :
//   1. elle etend la mesure aux QUATRE autres Einsätze que la fixture
//      prescrit (FIN-A-M02, FIN-B-M03, FIN-B-M04, FIN-C-M05) et releve le
//      motif de refus ENTIER pour chacun. On ne reboucle plus sur la
//      persistance : la premiere passe a montre qu'aucune ecriture ne part.
//   2. elle va voir /lohnmonat → Mitarbeiter-Verlauf → novembre 2026 pour
//      les cinq, et dit si `lohn-monat-sonderfall` est la — c'est la
//      verification que le lot demande, et elle se fait APRES le semis,
//      qu'il ait abouti ou non.
//
//  §7 : aucune capture de liste a personnel reel. Les listes sont rendues
//  par leur COMPTE, plus les cinq du jeu, jamais nommees autrement.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, waehlen, wiederholtPruefen, toastsHolen } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

const COMPTE = "p-rolle-master";
const LES_CINQ = ["Alice Muster", "Benoit Muster", "Cem Muster", "Daria Muster", "Elena Beispiel"];
// paket/03-FIXTURE-5-MA.json#financial_shifts, au mot.
const PRESCRIT = [
  { id: "FIN-A-M01", nom: "Alice Muster",   baustelle: "Musterstadt A - déroulement nominal",   jour: 0, funktion: "150 SA" },
  { id: "FIN-A-M02", nom: "Benoit Muster",  baustelle: "Musterstadt A - déroulement nominal",   jour: 0, funktion: "100 SI" },
  { id: "FIN-B-M03", nom: "Cem Muster",     baustelle: "Musterstadt B - imprévus",              jour: 1, funktion: "150 SA" },
  { id: "FIN-B-M04", nom: "Daria Muster",   baustelle: "Musterstadt B - imprévus",              jour: 1, funktion: "100 SI" },
  { id: "FIN-C-M05", nom: "Elena Beispiel", baustelle: "Musterstadt C - évolution de commande", jour: 2, funktion: "150 SA" },
];

const lireBuild = (p) => p.evaluate(() => Array.from(document.querySelectorAll("script[src]"))
  .map((x) => x.getAttribute("src") || "").filter((x) => /index-.*\.js/.test(x)).map((x) => x.split("/").pop())).catch(() => null);

function journal(context, lignes, hote) {
  const f = (resp) => { try {
    const m = resp.request().method(); if (!["POST", "PATCH", "PUT", "DELETE"].includes(m)) return;
    const u = new URL(resp.url()); if (hote && u.host !== hote) return;
    const k = u.searchParams.get("key");
    lignes.push({ t: new Date().toISOString(), methode: m, chemin: u.pathname,
      clef: k ? k.replace(/^eq\./, "") : null, statut: resp.status() });
  } catch { /* illisible */ } };
  context.on("response", f); return () => context.off("response", f);
}

/** Le bandeau de refus, EN ENTIER (la premiere passe l'avait tronque). */
const refusEntier = (page) => page.evaluate(() => {
  const vu = new Set();
  for (const sel of [".jg-err", "[role=alert]"]) for (const el of document.querySelectorAll(sel)) {
    const t = (el.innerText || "").replace(/\s+/g, " ").trim(); if (t) vu.add(t);
  }
  return [...vu];
}).catch(() => []);

async function ouvrirKasten(page, baustelle, jour) {
  const t = await page.evaluate(({ b, j }) => {
    const lignes = [...document.querySelectorAll(".wm-linie")];
    for (let i = 0; i < lignes.length; i++) {
      if ((lignes[i].querySelector(".wm-zl-name")?.innerText || "").replace(/\s+/g, " ").trim() !== b) continue;
      const z = [...lignes[i].querySelectorAll(".wm-zelle")];
      const k = z.findIndex((x) => !x.classList.contains("wm-leer"));
      if (k !== j) continue;
      return { ligne: i };
    }
    return null;
  }, { b: baustelle, j: jour });
  if (!t) return { ok: false, grund: `ligne « ${baustelle} » au jour ${jour} introuvable` };
  await page.locator(".wm-linie").nth(t.ligne).locator('[data-anker="wochenplan.karte"]').first().click({ timeout: 10000 });
  const o = await wiederholtPruefen(async () => ({ ok: (await page.locator("#k2-detail .k2-name").count()) > 0 }), { timeoutMs: 15000, taktMs: 300 });
  return { ok: o.ok, ...t };
}

const lireKasten = (page) => page.evaluate(() => {
  const d = document.querySelector("#k2-detail"); if (!d) return null;
  return {
    funktions: [...d.querySelectorAll('[data-anker="k2-funktion"]')].map((s) => ({ zeile: s.getAttribute("data-zeile"), valeur: s.value || "" })),
    gemeldets: [...d.querySelectorAll('[data-anker="k2-gemeldet"] [data-anker="k2-gemeldet-feld"]')].map((s) => ({
      zeile: s.closest('[data-anker="k2-gemeldet"]')?.getAttribute("data-zeile"),
      kasten: s.closest('[data-anker="k2-gemeldet"]')?.getAttribute("data-kasten"), valeur: (s.value || "").trim() })),
  };
}).catch(() => null);

async function essayerNom(page, { kasten, zeile }, nom) {
  const cont = page.locator(`#k2-detail [data-anker="k2-gemeldet"][data-kasten="${kasten}"][data-zeile="${zeile}"]`).first();
  const feld = cont.locator('[data-anker="k2-gemeldet-feld"]');
  await feld.waitFor({ state: "visible", timeout: 10000 });
  await feld.click(); await feld.press("Control+A").catch(() => {}); await feld.press("Delete").catch(() => {});
  await feld.type(nom, { delay: 45 });
  const liste = cont.locator('[data-anker="k2-gemeldet-zeile"]');
  const tr = await wiederholtPruefen(async () => {
    const n = await liste.count();
    for (let i = 0; i < n; i++) if (((await liste.nth(i).innerText().catch(() => "")).trim()).startsWith(nom)) return { ok: true, i };
    return { ok: false };
  }, { timeoutMs: 8000, taktMs: 200 });
  const propose = await liste.allTextContents().catch(() => []);
  if (!tr.ok) return { propose_dans_la_liste: false, liste: propose };
  await liste.nth(tr.i).click({ timeout: 10000 });
  await feld.blur().catch(() => {});
  await page.waitForTimeout(2500);
  return { propose_dans_la_liste: true, liste: propose, valeur_relue: await feld.inputValue().catch(() => null) };
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const r = { quand_debut: new Date().toISOString(), compte: COMPTE, prescrit: PRESCRIT.map((p) => p.id) };
  const dir = dossierPreuve("semis-kw45-cinq-et-lohn");
  const c = await ouvrirCompte(browser, COMPTE, { pfad: "/" });
  const ecr = []; const off = journal(c.context, ecr, supabaseHosts().staging);
  try {
    const page = c.page;
    r.build_debut = await lireBuild(page);

    // ---------- 1. les cinq Einsätze prescrits ----------
    await navigieren(page, "/plan/kw45-2026"); await page.waitForTimeout(2500);
    await waehlen(page, ".wp", ["KW", "45"], { timeoutMs: 10000 }).catch(() => {});
    await page.waitForTimeout(1500);
    r.wp = await page.locator(".wp").first().innerText().catch(() => null);
    r.essais = [];
    for (const p of PRESCRIT) {
      const e = { id: p.id, nom: p.nom, baustelle: p.baustelle, funktion: p.funktion };
      const marque = ecr.length;
      const o = await ouvrirKasten(page, p.baustelle, p.jour).catch((x) => ({ ok: false, grund: x.message }));
      e.kasten_ouvert = !!o.ok; if (!o.ok) { e.grund = o.grund; r.essais.push(e); continue; }
      await page.waitForTimeout(1200);
      const k = await lireKasten(page);
      const poste = (k?.funktions || []).find((f) => f.valeur === p.funktion);
      if (!poste) { e.grund = `aucun poste « ${p.funktion} » dans ce Kasten`; e.postes_vus = k?.funktions; r.essais.push(e); continue; }
      const gem = (k.gemeldets || []).find((g) => g.zeile === poste.zeile);
      e.poste = { zeile: poste.zeile, kasten: gem?.kasten, deja: gem?.valeur };
      if (gem?.valeur) { e.rien_joue = `poste deja porteur de « ${gem.valeur} »`; r.essais.push(e); continue; }
      e.saisie = await essayerNom(page, { kasten: gem.kasten, zeile: poste.zeile }, p.nom).catch((x) => ({ erreur: x.message }));
      e.refus = await refusEntier(page);
      e.toasts = await toastsHolen(page).catch(() => []);
      e.ecritures_du_geste = ecr.slice(marque).filter((x) => /plan_woche_schreiben|plan:woche|weeks/.test(`${x.chemin}${x.clef || ""}`));
      e.ecritures_du_geste_toutes_clefs = [...new Set(ecr.slice(marque).map((x) => x.clef || x.chemin))];
      r.essais.push(e);
      await page.keyboard.press("Escape").catch(() => {});
      await page.waitForTimeout(800);
    }

    // ---------- 2. /lohnmonat → Mitarbeiter-Verlauf → novembre 2026 ----------
    r.lohn = { chemin: "/lohnmonat" };
    const navL = await navigieren(page, "/lohnmonat").catch((e) => ({ ok: false, grund: e.message }));
    r.lohn.nav = navL; await page.waitForTimeout(3500);
    r.lohn.pathname = await page.evaluate(() => location.pathname).catch(() => null);
    // l'onglet « Mitarbeiter-Verlauf »
    r.lohn.onglet = await page.locator("button", { hasText: "Mitarbeiter-Verlauf" }).first().click({ timeout: 10000 })
      .then(() => ({ ok: true })).catch((e) => ({ ok: false, grund: e.message }));
    await page.waitForTimeout(2500);
    // les selects de l'ecran : mois et salarie — on les prend par leurs options
    r.lohn.selects = await page.evaluate(() => [...document.querySelectorAll("select")].map((s, i) => ({
      i, valeur: s.value, classe: s.className, n_options: s.options.length,
      options: [...s.options].map((o) => o.text).slice(0, 40) })))
      .catch(() => null);
    r.lohn.par_salarie = [];
    for (const nom of LES_CINQ) {
      const u = { nom };
      u.mois = await waehlen(page, "select", ["November", "2026"], { timeoutMs: 6000 }).catch((e) => ({ ok: false, grund: e.message }));
      await page.waitForTimeout(1200);
      u.choix_ma = await waehlen(page, "select.w-name, select.inp.w-name", [nom], { timeoutMs: 8000 }).catch((e) => ({ ok: false, grund: e.message }));
      await page.waitForTimeout(2500);
      u.bouton_sonderfall = await page.locator('[data-anker="lohn-monat-sonderfall"]').count().catch(() => -1);
      u.phrase_vide = await page.locator("text=In diesem Monat keine Einsätze für").count().catch(() => -1);
      u.texte_detail = await page.evaluate(() => {
        const secs = [...document.querySelectorAll("section, .sec")];
        const s = secs.find((x) => /IM DETAIL/i.test(x.innerText || ""));
        return s ? (s.innerText || "").replace(/\s+/g, " ").trim().slice(0, 700) : null;
      }).catch(() => null);
      r.lohn.par_salarie.push(u);
    }
    r.build_fin = await lireBuild(page);
    r.ecritures_totales = ecr.length;
    r.ecritures_plan = ecr.filter((x) => /plan_woche_schreiben/.test(x.chemin)).length;
  } catch (e) { r.erreur_fatale = e.message; }
  finally { off(); await fermerCompte(c); await browser.close().catch(() => {}); }
  r.quand_fin = new Date().toISOString();
  const pfad = join(dir, `cinq-et-lohn-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
