#!/usr/bin/env node
// R9 · Projektierung : les parcours A (Lf), B (Feste Absperrung) et C (Projektierung) dans l'app réelle, à 390 et à 1280.
//   R9_EMAIL=… R9_PW=… node travail/r9-docs/parcours.cjs [sortie=./r9-projektierung]
//   BASIS (défaut : le staging) ; R9_LOKAL=1 : serveur de dev local (?dev=dispo, sans connexion, carte des clés en mémoire).
// Documents : les PDF inventés de ce dossier (node travail/r9-docs/erzeugen.mjs). Aucun mot de passe n'est écrit ni affiché.
// Rend du JSON sur la sortie standard : par largeur et par parcours, les relevés, les erreurs console, scrollWidth, les PDF.
const fs = require("fs"); const path = require("path");
const { chromium } = require("playwright");
const HIER = __dirname;
const AUS = path.resolve(process.argv[2] || "./r9-projektierung");
const BASIS = (process.env.BASIS || "https://josan-app-staging.josan-cockpit.workers.dev").replace(/\/$/, "");
const LOKAL = process.env.R9_LOKAL === "1";
const DOK = { betra: path.join(HIER, "betra-lf-erfunden.pdf"), sipla: path.join(HIER, "sipla-gewoehnlich-erfunden.pdf"), fa: path.join(HIER, "sipla-feste-absperrung-erfunden.pdf") };
const KARTE = Object.fromEntries(["abgleich_melden", "abschnitt1_unterschrift", "besetzung_vorschlag", "fa_abschnitt1", "fa_nur_abschnitt1", "fa_telefon_merken", "heute_zu_tun", "hinweis_bearbeiten", "kasten_sipla", "lageplan_behalten", "lageplan_haus_1117", "lesung_erweitert", "lf_abschnitt1", "material_hausregeln", "modul", "neue_fassung", "schichten_serie", "unterschriften"].map((k) => ["projektierung:" + k, "an"]));

async function anmelden(p) {
  if (LOKAL) {
    await p.goto(`${BASIS}/?dev=dispo`, { waitUntil: "domcontentloaded" });
    await p.getByText("Administrator", { exact: true }).first().waitFor({ timeout: 60000 });
    await p.evaluate(async (karte) => { const m = await import("/src/data/backendFlag.js"); m._readFromFuerBank(karte); }, process.env.R9_KM === "1" ? { ...KARTE, "projektierung:km_dreistellig": "an" } : KARTE);
    await p.getByText("Administrator", { exact: true }).first().click();
  } else {
    if (!process.env.R9_EMAIL || !process.env.R9_PW) throw new Error("R9_EMAIL und R9_PW fehlen");
    await p.goto(BASIS + "/", { waitUntil: "domcontentloaded" });
    // L'écran de connexion a deux onglets (« Mitarbeiter », « Disposition ») : un compte de la Disposition choisit le sien d'abord (relevé par M6 au staging, 19.11.2026).
    await p.getByText("Disposition", { exact: true }).first().click({ timeout: 60000 }).catch(() => {}); await p.waitForTimeout(500);
    await p.locator('input[type="email"]').first().fill(process.env.R9_EMAIL, { timeout: 60000 });
    await p.locator('input[type="password"]').first().fill(process.env.R9_PW);
    await p.locator('button[type="submit"]').first().click();
    // Un compte à plusieurs profils choisit le sien ; sinon l'app s'ouvre directement.
    const profil = p.getByText("Administrator", { exact: true }).first();
    await Promise.race([profil.waitFor({ timeout: 45000 }).then(() => profil.click()).catch(() => {}), p.locator('[data-anker="menue-eintrag-projektierung"], button[aria-label="Menü"]').first().waitFor({ timeout: 45000 }).catch(() => {})]);
  }
  await p.waitForTimeout(5000);
}
async function zumModul(p, breite) {
  if (breite < 900) { await p.locator('button[aria-label="Menü"]').first().click(); await p.waitForTimeout(800); }
  await p.locator('[data-anker="menue-eintrag-projektierung"]').first().click(); await p.waitForTimeout(2500);
}
const feldLesen = (p, wurzel) => p.evaluate((w) => Object.fromEntries([...document.querySelectorAll(`[data-anker^="${w}-zeile-"]`)].map((z) => { const ta = z.querySelector("textarea"); const l = z.querySelector('[data-lesen="ja"]'); const k = z.querySelector('.pj-fa1-kreuz[data-an="ja"]'); return [z.getAttribute("data-anker").replace(`${w}-zeile-`, ""), ta ? ta.value : k ? k.innerText.trim() : l ? l.innerText.trim() : ""]; })), wurzel);
/** Nom, téléphone, date tapés ; signature tracée à la souris ; rend ce que les champs portent ensuite. */
async function unterschreiben(p) {
  const tippen = async (id, text) => { const t = p.locator(`[data-anker="projektierung-fa1-feld-${id}"]`).first(); await t.scrollIntoViewIfNeeded(); await t.click(); await t.fill(text); await t.press("Tab"); await p.waitForTimeout(400); };
  await tippen("name", "Planerin Banc"); await tippen("telefon", "0000 1111111"); await tippen("datum", "20.11.2026");
  const eingabe = await p.evaluate(() => Object.fromEntries(["name", "telefon", "datum"].map((id) => { const t = document.querySelector(`[data-anker="projektierung-fa1-feld-${id}"]`); return [id, t ? t.value : null]; })));
  await p.locator('[data-anker="projektierung-fa1-unterschrift-oeffnen"]').click(); await p.waitForTimeout(500);
  const pad = p.locator('[data-anker="projektierung-fa1-unterschrift-pad"] canvas').first(); await pad.scrollIntoViewIfNeeded(); await p.waitForTimeout(300);
  const box = await pad.boundingBox(); await p.mouse.move(box.x + 20, box.y + box.height / 2); await p.mouse.down();
  for (let i = 0; i <= 25; i += 1) await p.mouse.move(box.x + 20 + i * Math.min(8, (box.width - 40) / 25), box.y + box.height / 2 + 25 * Math.sin(i / 2), { steps: 2 });
  await p.mouse.up(); await p.locator('[data-anker="projektierung-fa1-unterschrift-uebernehmen"]').click(); await p.waitForTimeout(1500);
  return { eingabe, unterschrieben: await p.locator('[data-anker="projektierung-fa1-unterschrift"]').getAttribute("data-unterschrieben") };
}
async function herunterladen(p, knopf, ziel) {
  const [dl] = await Promise.all([p.waitForEvent("download", { timeout: 120000 }), p.locator(knopf).first().click()]);
  const datei = path.join(ziel, dl.suggestedFilename()); await dl.saveAs(datei);
  return { datei, bytes: fs.statSync(datei).size };
}
const dossierOffen = (p) => p.waitForFunction(() => { const w = document.querySelector('[data-anker="projektierung"]'); return w && w.getAttribute("data-zustand") === "dossier"; }, null, { timeout: 180000 });

const PARCOURS = {
  async A(p, breite, ziel) {
    const r = {};
    await zumModul(p, breite);
    await p.locator('[data-anker="projektierung.bereich-werkzeuge"]').click(); await p.waitForTimeout(1200);
    await p.locator('[data-anker="projektierung-reiter-lffrei"]').click(); await p.waitForTimeout(1200);
    await p.locator('[data-anker="projektierung-lf1-betra-datei"]').setInputFiles(DOK.betra);
    await p.waitForSelector('[data-anker="projektierung-lf1-lesung"]', { timeout: 60000 });
    r.lesung = await p.locator('[data-anker="projektierung-lf1-lesung"]').innerText();
    r.stand = await p.locator('[data-anker="projektierung-lf1-stand"]').innerText();
    r.punkte = await p.locator('[data-anker="projektierung-lf1"]').getAttribute("data-punkte");
    r.felder = await feldLesen(p, "projektierung-lf1");
    Object.assign(r, await unterschreiben(p));
    r.pdf = await herunterladen(p, '[data-anker="projektierung-lf1-pdf"]', ziel);
    // Le mauvais document : un Sicherungsplan à la place de la Betra.
    await p.locator('[data-anker="projektierung-lf1-betra-datei"]').setInputFiles(DOK.sipla); await p.waitForTimeout(6000);
    r.falschesDokument = await p.locator('[data-anker="projektierung-lf1-lesung"]').innerText();
    r.punkteDanach = await p.locator('[data-anker="projektierung-lf1"]').getAttribute("data-punkte");
    return r;
  },
  async B(p, breite, ziel) {
    const r = {};
    await zumModul(p, breite);
    await p.locator('[data-anker="projektierung-datei"]').setInputFiles(DOK.fa); await dossierOffen(p); await p.waitForTimeout(3500);
    r.nurAbschnitt1 = (await p.locator('[data-anker="projektierung-fa1"]').count()) > 0;
    r.stand = await p.locator('[data-anker="projektierung-fa1-stand"]').innerText();
    r.zeileDatum = (await p.locator('[data-anker="projektierung-fa1-zeile-datum"]').count()) > 0;
    r.felder = await feldLesen(p, "projektierung-fa1");
    Object.assign(r, await unterschreiben(p));
    r.pdf = await herunterladen(p, '[data-anker="projektierung-fa1-pdf"]', ziel);
    return r;
  },
  async C(p, breite, ziel) {
    const r = {};
    await zumModul(p, breite);
    await p.locator('[data-anker="projektierung-datei"]').setInputFiles(DOK.sipla); await dossierOffen(p); await p.waitForTimeout(3500);
    const text = await p.locator('[data-anker="projektierung"]').innerText();
    r.annaeherung = (/LÄNGSTE ANNÄHERUNGSSTRECKE\s*\n\s*([^\n]+)/.exec(text) || [])[1] || null;
    r.warngeber = (/WARNGEBER\s*\n\s*([^\n]+)/.exec(text) || [])[1] || null;
    r.ortGleisKm = (/ORT, GLEIS, KILOMETER\s*\n\s*([^\n]+)/.exec(text) || [])[1] || null;
    await p.locator('[data-anker="projektierung.bereich-werkzeuge"]').click(); await p.waitForTimeout(1200);
    await p.locator('[data-anker="projektierung-reiter-pdf"]').click(); await p.waitForTimeout(1500);
    r.pdf = await herunterladen(p, '[data-anker="projektierung-dossier-pdf-knopf"]', ziel);
    return r;
  },
};

(async () => {
  fs.mkdirSync(AUS, { recursive: true });
  const b = await chromium.launch();
  const bericht = { basis: BASIS, lokal: LOKAL, zeit: new Date().toISOString(), laeufe: [] };
  for (const breite of [390, 1280]) for (const name of ["A", "B", "C"]) {
    const ziel = path.join(AUS, `${name}-${breite}`); fs.mkdirSync(ziel, { recursive: true });
    const ctx = await b.newContext({ viewport: { width: breite, height: breite < 900 ? 844 : 900 }, timezoneId: "Europe/Berlin", acceptDownloads: true });
    const p = await ctx.newPage();
    const konsole = []; p.on("pageerror", (e) => konsole.push(String(e.message).slice(0, 300))); p.on("console", (m) => { if (m.type() === "error") konsole.push("console: " + m.text().slice(0, 300)); });
    const lauf = { parcours: name, breite };
    try { await anmelden(p); Object.assign(lauf, await PARCOURS[name](p, breite, ziel)); lauf.scrollWidth = await p.evaluate(() => document.documentElement.scrollWidth); lauf.ok = lauf.scrollWidth <= breite; }
    catch (e) { lauf.ok = false; lauf.fehler = String((e && e.message) || e).slice(0, 400); }
    await p.screenshot({ path: path.join(ziel, "ende.png"), fullPage: true }).catch(() => {});
    lauf.konsole = konsole; bericht.laeufe.push(lauf);
    await ctx.close();
  }
  await b.close();
  bericht.ok = bericht.laeufe.every((l) => l.ok && !l.konsole.length);
  fs.writeFileSync(path.join(AUS, "bericht.json"), JSON.stringify(bericht, null, 1));
  console.log(JSON.stringify(bericht, null, 1));
  process.exit(bericht.ok ? 0 : 1);
})();
