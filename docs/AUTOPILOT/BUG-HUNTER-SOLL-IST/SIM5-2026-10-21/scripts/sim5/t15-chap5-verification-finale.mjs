// ============================================================
//  T15 · CHAPITRE 5 · VÉRIFICATION FINALE DE S023 — la première passe
//  (t15-chap5-s023-s026.mjs) remplissait Zeitraum + Soll(h) de chaque projet
//  en rafale (comme le Kundenkatalog de S024, où la contre-épreuve a montré
//  une perte d'écriture sous écriture concurrente sur /rest/v1/app_state).
//  Ce script RÉÉCRIT Zeitraum + Soll(h) de SIM-A/B/C une écriture à la fois,
//  ATTENDUE, puis vérifie après rechargement — en ciblant CHAQUE projet par
//  son budget propre (720/640/480 €), pas seulement son titre : plusieurs
//  « SIM-A »/« SIM-B »/« SIM-C » préexistants (d'autres lots) partagent le
//  même titre et le même Kunde dans ce staging partagé.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen, journalEcrituresPoser } from "./aides.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

const PROJEKTE = [
  { ref: "SIM-A", budget: "720,00", soll: { "100": "10", "150": "8" } },
  { ref: "SIM-B", budget: "640,00", soll: { "200": "10", "225": "8" } },
  { ref: "SIM-C", budget: "480,00", soll: { "250": "6" } },
];
const ZEITRAUM = { von: "2026-11-02", bis: "2026-11-27" };

async function attendreEtage1(page) {
  return wiederholtPruefen(async () => {
    const n = await page.locator('[data-anker="projekte"]').count().catch(() => 0);
    return { ok: n > 0 };
  }, { timeoutMs: 30000, taktMs: 800 });
}

function champ(container, labelExact) {
  return container.locator("label", { hasText: labelExact }).first().locator("input, textarea");
}

async function ouvrirProjet(page, p) {
  await attendreEtage1(page);
  const carte = page.locator('[data-anker="projekte.projekt"]', { hasText: new RegExp(`^.*${p.ref}.*${p.budget.replace(",", "\\,")}.*$`, "s") }).first();
  const trouve = await carte.count().then((n) => n > 0);
  if (!trouve) throw new Error(`carte ${p.ref} (${p.budget} €) introuvable`);
  await carte.click();
  await wiederholtPruefen(async () => {
    const t = await page.locator('[data-anker="projekte.titel"]').innerText().catch(() => "");
    return { ok: t.trim() === p.ref };
  }, { timeoutMs: 15000, taktMs: 500 });
}

async function reecrireSequentiel(page, p, ecritures) {
  const sollSection = page.locator('section.sec:has([data-anker="projekte.soll"])');
  const von = champ(sollSection, "Zeitraum von");
  let avant = ecritures.length;
  await von.fill(ZEITRAUM.von); await von.blur();
  await wiederholtPruefen(async () => ({ ok: ecritures.length > avant }), { timeoutMs: 10000, taktMs: 150 });
  await page.waitForTimeout(300);

  const bis = champ(sollSection, "bis");
  avant = ecritures.length;
  await bis.fill(ZEITRAUM.bis); await bis.blur();
  await wiederholtPruefen(async () => ({ ok: ecritures.length > avant }), { timeoutMs: 10000, taktMs: 150 });
  await page.waitForTimeout(300);

  for (const [code, heures] of Object.entries(p.soll)) {
    const th = sollSection.locator("table thead th", { hasText: code }).first();
    const idx = await th.evaluate((el) => Array.from(el.parentElement.children).indexOf(el));
    const ligneSoll = sollSection.locator("table tbody tr", { hasText: "Soll (h)" }).first();
    const cell = ligneSoll.locator("td input").nth(idx - 1);
    avant = ecritures.length;
    await cell.fill(heures); await cell.blur();
    await wiederholtPruefen(async () => ({ ok: ecritures.length > avant }), { timeoutMs: 10000, taktMs: 150 });
    await page.waitForTimeout(300);
  }
  await sollSection.screenshot({ path: join(dossierPreuve("S023-" + p.ref), "soll-sequentiel.png") }).catch(() => {});
}

async function relire(page, p) {
  const sollSection = page.locator('section.sec:has([data-anker="projekte.soll"])');
  const o = {};
  o.von = await champ(sollSection, "Zeitraum von").inputValue().catch(() => null);
  o.bis = await champ(sollSection, "bis").inputValue().catch(() => null);
  o.soll = {};
  for (const code of Object.keys(p.soll)) {
    const th = sollSection.locator("table thead th", { hasText: code }).first();
    const idx = await th.evaluate((el) => Array.from(el.parentElement.children).indexOf(el));
    const ligneSoll = sollSection.locator("table tbody tr", { hasText: "Soll (h)" }).first();
    o.soll[code] = await ligneSoll.locator("td input").nth(idx - 1).inputValue().catch(() => null);
  }
  await sollSection.screenshot({ path: join(dossierPreuve("S023-" + p.ref), "soll-apres-reload.png") }).catch(() => {});
  return o;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const resultat = { quand: new Date().toISOString() };
  try {
    const hotes = supabaseHosts();
    const c = await ouvrirCompte(browser, "p-rolle-projektmanager", { pfad: "/projekte" });
    const ecritures = [];
    const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
    try {
      for (const p of PROJEKTE) {
        await ouvrirProjet(c.page, p);
        await reecrireSequentiel(c.page, p, ecritures);
        await c.page.locator('[data-anker="projekte.zurueck"]').click();
      }
      await c.page.reload({ waitUntil: "domcontentloaded" });
      resultat.apres_reload = {};
      for (const p of PROJEKTE) {
        await ouvrirProjet(c.page, p);
        resultat.apres_reload[p.ref] = await relire(c.page, p);
        await c.page.locator('[data-anker="projekte.zurueck"]').click();
      }
      resultat.conforme = PROJEKTE.every((p) => {
        const r = resultat.apres_reload[p.ref];
        return r.von === ZEITRAUM.von && r.bis === ZEITRAUM.bis
          && Object.entries(p.soll).every(([code, h]) => r.soll[code] === h);
      });
    } finally {
      off();
      resultat.ecritures_patch_app_state = ecritures.filter((e) => e.methode === "PATCH" && e.chemin === "/rest/v1/app_state").length;
      await fermerCompte(c);
    }
  } finally {
    await browser.close().catch(() => {});
  }
  const dirJ = dossierPreuve("S023-verification-finale");
  writeFileSync(join(dirJ, `RESULTAT-${new Date().toISOString().replace(/[:.]/g, "-")}.json`), JSON.stringify(resultat, null, 2) + "\n");
  console.log(JSON.stringify(resultat, null, 2));
}
main();
