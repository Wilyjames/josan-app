// ============================================================
//  SIM5-2026-10-21 · DIAGNOSTIC S010 / S013 (mission du 22.10) — rejoue la
//  creation d'un Dokumenttyp (S010) sous p-rolle-verwaltung en lisant le
//  toast sur [data-testid="toast"] + son attribut data-typ (jamais le
//  selecteur piege .toast / [class*=toast]), et le journal reseau COMPLET
//  (methode + URL avec sa query string) pour voir si l'ecriture touche
//  app_state?key=eq.state:verwaltung ou seulement state:eventlog(_stand) —
//  signature d'un refus de la garde torwache (CONSIGNES-SIM5.md §0 bis,
//  07h, note sur SOLL-TO-DECIDE-S010-DROIT-01). Puis UNE instance de S013
//  (Dokument hinzufuegen pour Alice Muster) avec la meme lecture.
//
//  Mesure anterieure (evidence/_diag-s010/diag.json, 21.10) : la creation ne
//  persiste pas, AUCUN toast, et les seules PATCH observees visaient
//  state:notifv2 et state:eventlog(_stand) — jamais state:verwaltung. Ce
//  script REJOUE la mesure sur le build servi ACTUEL, ne la suppose pas.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen, waehlen } from "./aides.mjs";
import { navigieren, refusGelesen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

/** Journal RESEAU COMPLET (methode + URL AVEC query string) des requetes
 *  app_state du staging — pas seulement le pathname (aides.mjs#journalEcrituresPoser
 *  le tronque). Necessaire ici pour distinguer state:verwaltung de
 *  state:eventlog par la query `key=eq.state:...`. */
function journalAppStatePoser(context, lignes) {
  const ecouteur = async (response) => {
    try {
      const req = response.request();
      const m = req.method();
      if (!["POST", "PATCH", "PUT", "DELETE"].includes(m)) return;
      const u = response.url();
      if (!/\/rest\/v1\/app_state/.test(u)) return;
      lignes.push({ horodatage: new Date().toISOString(), methode: m, url: u, statut: response.status() });
    } catch { /* reponse illisible : rien d'ecrit plutot qu'une ligne fausse */ }
  };
  context.on("response", ecouteur);
  return () => context.off("response", ecouteur);
}

/** Lit le toast par la SEULE voie non-piegee : [data-testid="toast"] + data-typ. */
async function lireToast(page, { attendreMs = 2500 } = {}) {
  await page.waitForTimeout(attendreMs);
  const t = page.locator('[data-testid="toast"]').first();
  const present = await t.count().then((n) => n > 0).catch(() => false);
  if (!present) return { present: false };
  return {
    present: true,
    texte: await t.innerText().catch(() => null),
    data_typ: await t.getAttribute("data-typ").catch(() => null),
  };
}

function cleDe(url) {
  const m = /key=eq\.([^&]+)/.exec(url);
  return m ? decodeURIComponent(m[1]) : null;
}

async function s010(page, ecritures, dirPreuve, r) {
  const o = {};
  await navigieren(page, "/dokumente");
  await wiederholtPruefen(async () => ({ ok: (await page.locator('table.tbl.vw-tbl tbody tr[data-verwaltung-key]').count()) > 0 }), { timeoutMs: 45000, taktMs: 1000 });
  const avant = ecritures.length;
  const btnTyp = page.getByRole("button", { name: "＋ Typ" });
  o.bouton_plus_typ_visible = await btnTyp.count().then((n) => n > 0).catch(() => false);
  if (!o.bouton_plus_typ_visible) { r.S010 = o; return; }
  await btnTyp.click();
  await page.waitForTimeout(400);
  const nom = "SIM5 — diag S010 (22.10)";
  await page.locator('.fp-form label', { hasText: "Name" }).locator("input").fill(nom);
  await page.locator('.kf-item.blau .kf-lt-akt button.btn-prim').first().click();
  o.toast = await lireToast(page);
  const ligne = page.locator('tr[data-verwaltung-key]', { hasText: nom }).first();
  o.ligne_creee_visible = await ligne.count().then((n) => n > 0);
  o.form_encore_ouvert = await page.locator('.fp-form').count().then((n) => n > 0).catch(() => null);
  o.ecritures_app_state_pendant_le_geste = ecritures.slice(avant).map((e) => ({ ...e, cle: cleDe(e.url) }));
  o.a_ecrit_state_verwaltung = o.ecritures_app_state_pendant_le_geste.some((e) => /^state:verwaltung/.test(e.cle || ""));
  o.a_ecrit_state_eventlog_seulement = o.ecritures_app_state_pendant_le_geste.length > 0 && !o.a_ecrit_state_verwaltung
    && o.ecritures_app_state_pendant_le_geste.every((e) => /^state:(eventlog|notifv2)/.test(e.cle || ""));
  await page.screenshot({ path: join(dirPreuve, "s010-apres-save.png") }).catch(() => {});
  o.refus_page = await refusGelesen(page).catch(() => null);
  r.S010 = o;
}

async function s013Alice(page, ecritures, dirPreuve, r) {
  const o = {};
  await navigieren(page, "/dokumente");
  await wiederholtPruefen(async () => ({ ok: (await page.locator('table.tbl.vw-tbl tbody tr[data-verwaltung-key]').count()) > 0 }), { timeoutMs: 45000, taktMs: 1000 });
  const sel = await waehlen(page, "verwaltung.ma-wahl", "Alice Muster", { timeoutMs: 10000 }).catch((e) => ({ ok: false, grund: e.message }));
  o.selection = sel;
  await page.waitForTimeout(800);
  const kasten = page.locator('[data-anker="verwaltung.unterlagenkasten"]');
  const btnNeu = kasten.locator('[data-anker="verwaltung.dokument-neu"]');
  o.bouton_neu_visible = await btnNeu.count().then((n) => n > 0).catch(() => false);
  if (!o.bouton_neu_visible) { r.S013 = o; return; }
  await btnNeu.click();
  await page.waitForTimeout(400);
  const form = page.locator('[data-anker="verwaltung.dokument-form"]');
  await form.locator(".jw-knopf").first().click();
  await page.waitForTimeout(300);
  const optType = page.locator('[role="option"]', { hasText: "Prüfungsschein 150 SA Sakra" }).first();
  o.option_type_trouvee = await optType.count().then((n) => n > 0);
  if (o.option_type_trouvee) await optType.click();
  await form.locator('input[type="date"]').nth(0).fill("2026-09-21");
  await form.locator('input[type="date"]').nth(1).fill("2027-11-02");
  await form.locator("textarea").fill("SIM5 diag S013 (22.10)");
  const avant = ecritures.length;
  await form.locator('[data-anker="verwaltung.dokument-speichern"]').click();
  o.toast = await lireToast(page);
  const ligne = kasten.locator('[data-anker="verwaltung.dokument"]', { hasText: "Prüfungsschein 150 SA Sakra" }).first();
  o.ligne_visible = await ligne.count().then((n) => n > 0);
  o.ecritures_app_state_pendant_le_geste = ecritures.slice(avant).map((e) => ({ ...e, cle: cleDe(e.url) }));
  o.a_ecrit_state_verwaltung = o.ecritures_app_state_pendant_le_geste.some((e) => /^state:verwaltung/.test(e.cle || ""));
  await page.screenshot({ path: join(dirPreuve, "s013-alice-apres-save.png") }).catch(() => {});
  r.S013 = o;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const resultat = { quand: new Date().toISOString(), note: "diag S010/S013 — toast [data-testid=toast]+data-typ, reseau app_state complet (methode+url)" };
  const c = await ouvrirCompte(browser, "p-rolle-verwaltung", { pfad: "/dokumente" });
  const ecritures = [];
  const off = journalAppStatePoser(c.context, ecritures);
  const dirPreuve = dossierPreuve("diag-S010-S013-2210");
  try {
    resultat.build_servi = await lireBuild(c.page);
    await s010(c.page, ecritures, dirPreuve, resultat);
    await s013Alice(c.page, ecritures, dirPreuve, resultat);
    resultat.toutes_ecritures_app_state_de_la_session = ecritures.map((e) => ({ ...e, cle: cleDe(e.url) }));
  } catch (e) { resultat.erreur_fatale = e.message; }
  finally { off(); await fermerCompte(c); await browser.close().catch(() => {}); }
  const dirJ = dossierPreuve("chap3-journal");
  mkdirSync(dirJ, { recursive: true });
  const pfad = join(dirJ, `diag-S010-S013-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(resultat, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(resultat, null, 2));
}
main().catch((e) => { console.error("diag S010/S013 : ECHEC FATAL", e); process.exit(2); });
