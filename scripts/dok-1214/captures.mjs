// ============================================================
//  DOK · PROJEKT-DOKUMENTATION (14.12.2026) — les relevés (captures) de l'onglet « Dokumentation ».
//  Scène : src/modules/projekte/__tests__/browser/projektdoku-1214.html (vrai ProjekteBereich, données INVENTÉES, faux
//  serveur en mémoire, aucun réseau). Sortie : docs/releves/projektdoku-1214/ + mesures.txt (débordement, erreurs).
//  node scripts/dok-1214/captures.mjs [--nur motif]
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createServer } from "vite";
import { chromium } from "playwright";

const WURZEL = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const AUS = path.join(WURZEL, "docs/releves/projektdoku-1214");
const SEITE = "/src/modules/projekte/__tests__/browser/projektdoku-1214.html";
const nur = process.argv.includes("--nur") ? process.argv[process.argv.indexOf("--nur") + 1] : null;
fs.mkdirSync(AUS, { recursive: true });
const server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen();
const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch();
const mesures = [];

async function seite({ breite, hoehe = 900, dunkel = false, an = true, rolle = "chefin", pdf = false, init = null }) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: hoehe }, deviceScaleFactor: 1, locale: "de-DE", timezoneId: "Europe/Berlin" });
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error") fehler.push(m.text()); });
  if (init) await page.addInitScript(init);
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:" ? r.continue() : r.abort(); });
  await page.goto(`${basis}${SEITE}?an=${an ? 1 : 0}&dark=${dunkel ? 1 : 0}&rolle=${rolle}${pdf ? "&pdf=1" : ""}`);
  // la couche fixe « écran incurvé » de la coque (.app-bg::after, WORTLAUT 489) : hors des captures pleine page (comme NM 1213)
  await page.addStyleTag({ content: ".app-bg::after{display:none!important} .sec.pd .pd-fuss{position:static!important}" }); // pied collant : à sa place dans une capture recousue
  return { page, ctx, fehler };
}
async function projektOeffnen(page) {
  await page.getByText("Offenbach Gleiserneuerung (erfunden)").first().click();
  await page.waitForSelector('[data-anker="projekte.titel"]', { timeout: 60000 });
}
async function messen(page, name, fehler) {
  const m = await page.evaluate(() => ({ breite: document.documentElement.scrollWidth, fenster: window.innerWidth,
    ueber: [...document.querySelectorAll(".sec.pd *")].filter((e) => e.getBoundingClientRect().right > window.innerWidth + 1).length }));
  mesures.push(`${name}\tscrollWidth=${m.breite}\tfenster=${m.fenster}\tueberlauf_pd=${m.ueber}\tfehler=${fehler.length}${fehler.length ? " " + fehler.slice(0, 2).join(" | ").slice(0, 200) : ""}`);
}
async function aufnahme(page, name, fehler, { nurDoku = false } = {}) {
  await page.waitForTimeout(300);
  await messen(page, name, fehler);
  const ziel = path.join(AUS, name + ".png");
  if (nurDoku) { const el = page.locator('[data-testid="projekt-dokumentation"]'); await el.scrollIntoViewIfNeeded(); await el.screenshot({ path: ziel }); }
  else await page.screenshot({ path: ziel, fullPage: true });
}
// « -sicht » = ce que montre VRAIMENT le moniteur LG sans défiler : le voile « écran incurvé » du WORTLAUT 489 (bandes
// latérales sombres ≥ 1900/2400 px) ET le pied collant (PDF, Speichern) restent tels que dans l'app.
async function echteSicht(page, ziel) {
  await page.evaluate(() => { for (const s of document.querySelectorAll("style")) if (s.textContent.includes(".app-bg::after{display:none")) s.dataset.aus = s.textContent, s.textContent = ""; });
  await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(300);
  await page.screenshot({ path: ziel });
  await page.evaluate(() => { for (const s of document.querySelectorAll("style[data-aus]")) s.textContent = s.dataset.aus; });
}
const signieren = async (page) => {
  const c = page.locator(".pd-pad canvas"); await c.scrollIntoViewIfNeeded();
  const b = await c.boundingBox();
  await page.mouse.move(b.x + 20, b.y + b.height * 0.7); await page.mouse.down();
  for (let i = 0; i <= 30; i++) await page.mouse.move(b.x + 20 + i * 8, b.y + b.height * (0.7 - 0.35 * Math.sin(i / 3)));
  await page.mouse.up();
};

const lauf = async (name, fn) => { if (nur && !name.includes(nur)) return; process.stdout.write(name + "\n"); await fn(); };

// ① AN / AUS × 4 largeurs × clair / sombre × 3 profils (AUS : la GF, l'écran d'hier)
for (const breite of [390, 768, 1440, 2560]) for (const dunkel of [false, true]) {
  const th = dunkel ? "dunkel" : "hell";
  await lauf(`aus-chefin-${breite}-${th}`, async () => {
    const { page, ctx, fehler } = await seite({ breite, dunkel, an: false });
    await projektOeffnen(page); await aufnahme(page, `aus-chefin-${breite}-${th}`, fehler); await ctx.close();
  });
  for (const rolle of ["chefin", "teamleiter", "lohn"]) await lauf(`an-${rolle}-${breite}-${th}`, async () => {
    const { page, ctx, fehler } = await seite({ breite, dunkel, rolle });
    await projektOeffnen(page);
    await page.waitForSelector('[data-testid="projekt-dokumentation"]', { timeout: 60000 });
    if (rolle !== "lohn") { await page.click('[data-testid="pd-erzeugen"]'); await page.waitForSelector('[data-testid="pd-blatt"]'); }
    await aufnahme(page, `an-${rolle}-${breite}-${th}`, fehler, { nurDoku: true }); await ctx.close();
  });
}
// ② le cycle complet (Teamleiter, 1440 et 390, clair) : erzeugen → Ergänzung → Speichern → pad → signé (2 zones) → Neu erstellen
// ②b l'onglet « Dokumentation » du MODULE (ordre Z1, Q1) : choix du projet (Offenbach en tête), puis le même écran
for (const breite of [390, 768, 1440, 2560]) for (const dunkel of [false, true]) await lauf(`modul-chefin-${breite}-${dunkel ? "dunkel" : "hell"}`, async () => {
  const { page, ctx, fehler } = await seite({ breite, dunkel, rolle: "chefin" });
  // l'onglet du module dans la BANDE du shell (en-tête de la prod, ui:entete_modell_1123 an)
  await page.click('[data-anker^="zentrale."][data-anker$=".dokumentation"]', { timeout: 60_000 });
  await page.waitForSelector('[data-testid="pd-modul"] [data-testid="pd-kopf"]', { timeout: 60_000 });
  const wahl = await page.evaluate(() => { const w = document.querySelector('[data-testid="pd-projekt"]'); return w ? (w.textContent || "").trim().slice(0, 80) : "—"; });
  const liste = await page.evaluate(() => [...document.querySelectorAll("[data-pj-haupt]")].filter((e) => e.offsetParent !== null).length);
  await aufnahme(page, `modul-chefin-${breite}-${dunkel ? "dunkel" : "hell"}`, fehler);
  mesures.push(`modul-chefin-${breite}-${dunkel ? "dunkel" : "hell"}\tprojekt=${wahl}\tliste_sichtbar=${liste}`);
  await ctx.close();
});
await lauf("modul-aus", async () => {
  const { page, ctx } = await seite({ breite: 1440, an: false, rolle: "chefin" });
  await page.waitForSelector('[data-anker^="zentrale."]', { timeout: 60_000 });
  const n = await page.locator('[data-anker^="zentrale."][data-anker$=".dokumentation"]').count();
  mesures.push(`modul-aus\tonglet_dokumentation=${n}`);
  await ctx.close();
});
// ②c L'ÉCRAN DE TRAVAIL du bureau (ordre de la propriétaire 14.12 ; WORTLAUT 489 : LG 34" 21:9, 2560 × 1080) et 1920 × 1080 :
//     onglet du module, document généré puis signé ; pleine page + « -sicht » (ce que montrent les 1080 px sans défiler)
for (const [breite, hoehe] of [[2560, 1080], [1920, 1080]]) for (const dunkel of [false, true]) await lauf(`arbeit-${breite}x${hoehe}-${dunkel ? "dunkel" : "hell"}`, async () => {
  const name = `arbeit-${breite}x${hoehe}-${dunkel ? "dunkel" : "hell"}`;
  const { page, ctx, fehler } = await seite({ breite, hoehe, dunkel, rolle: "teamleiter" });
  await page.click('[data-anker^="zentrale."][data-anker$=".dokumentation"]', { timeout: 60_000 });
  await page.waitForSelector('[data-testid="pd-modul"] [data-testid="pd-erzeugen"]', { timeout: 60_000 });
  await page.click('[data-testid="pd-erzeugen"]'); await page.waitForSelector('[data-testid="pd-blatt"]');
  await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(300);
  await messen(page, `${name}-vorschau`, fehler);
  await echteSicht(page, path.join(AUS, `${name}-vorschau-sicht.png`));
  await page.screenshot({ path: path.join(AUS, `${name}-vorschau.png`), fullPage: true });
  const spalten = await page.evaluate(() => { const r = document.querySelector(".pd-rubriken"); return r ? getComputedStyle(r).gridTemplateColumns.split(" ").length : 0; });
  mesures.push(`${name}\tspalten_rubriken=${spalten}`);
  await page.click('[data-testid="pd-speichern"]'); await page.waitForSelector('[data-testid="pd-signieren-k1"]');
  await page.click('[data-testid="pd-signieren-k1"]'); await page.waitForSelector('[data-testid="pd-pad"]');
  await page.fill('[data-testid="pd-pad-name"]', "Kai Erfunden"); await page.fill('[data-testid="pd-pad-funktion"]', "Teamleiter");
  await signieren(page); await page.click('[data-testid="pd-pad-speichern"]'); await page.waitForSelector('[data-testid="pd-eingefroren"]');
  await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(300);
  await messen(page, `${name}-unterschrieben`, fehler);
  await echteSicht(page, path.join(AUS, `${name}-unterschrieben-sicht.png`));
  await page.screenshot({ path: path.join(AUS, `${name}-unterschrieben.png`), fullPage: true });
  await ctx.close();
});
for (const breite of [1440, 390]) await lauf(`ablauf-${breite}`, async () => {
  const { page, ctx, fehler } = await seite({ breite, rolle: "teamleiter" });
  await projektOeffnen(page);
  await page.click('[data-testid="pd-erzeugen"]'); await page.waitForSelector('[data-testid="pd-blatt"]');
  await page.fill('[data-testid="pd-erg-anmerkungen"]', "Abnahme der Weiche 12 durch den Auftraggeber am Freitag (erfunden)");
  await page.click('[data-testid="pd-zone-plus"]');
  await page.fill('[data-testid="pd-zone-1"]', "Bauüberwachung");
  // le nom du coordinateur PRÉVU, saisi avant « Speichern » (ordre de la propriétaire 14.12)
  await page.fill('[data-testid="pd-zone-name-0"]', "Kai Erfunden"); await page.fill('[data-testid="pd-zone-name-1"]', "Lea Erfunden");
  await aufnahme(page, `ablauf-${breite}-1-vorschau`, fehler, { nurDoku: true });
  await page.click('[data-testid="pd-speichern"]'); await page.waitForSelector('[data-testid="pd-signieren-k1"]');
  await aufnahme(page, `ablauf-${breite}-2-gespeichert`, fehler, { nurDoku: true });
  await page.click('[data-testid="pd-signieren-k1"]'); await page.waitForSelector('[data-testid="pd-pad"]');
  mesures.push(`ablauf-${breite}-pad\tname_vorbelegt=${await page.inputValue('[data-testid="pd-pad-name"]')}`);   // pré-rempli, modifiable
  await page.fill('[data-testid="pd-pad-funktion"]', "Teamleiter");
  await signieren(page);
  await aufnahme(page, `ablauf-${breite}-3-pad`, fehler, { nurDoku: true });
  await page.click('[data-testid="pd-pad-speichern"]'); await page.waitForSelector('[data-testid="pd-eingefroren"]');
  await aufnahme(page, `ablauf-${breite}-4-teilweise-signiert`, fehler, { nurDoku: true });
  await page.click('[data-testid="pd-signieren-k2"]'); await page.waitForSelector('[data-testid="pd-pad"]');
  await page.fill('[data-testid="pd-pad-funktion"]', "Bauüberwachung");
  await signieren(page); await page.click('[data-testid="pd-pad-speichern"]');
  await page.waitForFunction(() => !document.querySelector('[data-testid="pd-pad"]'));
  await aufnahme(page, `ablauf-${breite}-5-unterschrieben`, fehler, { nurDoku: true });
  // ⑤b « PDF » dans l'app : le VRAI téléchargement (événement download du navigateur), relu et rendu en image
  {
    const [dl] = await Promise.all([page.waitForEvent("download", { timeout: 60_000 }), page.click('[data-testid="pd-pdf"]')]);
    const datei = path.join(process.env.TMPDIR || "/tmp", `dok-1214-${breite}.pdf`); await dl.saveAs(datei);
    const roh = fs.readFileSync(datei);
    const seiten = Number((execFileSync("pdfinfo", [datei]).toString().match(/Pages:\s+(\d+)/) || [])[1] || 0);
    const text = execFileSync("pdftotext", ["-layout", datei, "-"]).toString();
    const namen = ["Kai Erfunden", "Lea Erfunden", "Teamleiter", "Bauüberwachung"].filter((n) => text.includes(n));
    const bilder = (execFileSync("pdfimages", ["-list", datei]).toString().trim().split("\n").length) - 2;
    mesures.push(`pdf-download-${breite}\tdatei=${dl.suggestedFilename()}\tkopf=${roh.subarray(0, 5).toString()}\toctets=${roh.length}\tseiten=${seiten}\tunterzeichner_im_text=${namen.length}/4\tbilder=${bilder}\tzu_ergaenzen=${text.includes("zu ergänzen") ? "OUI" : "non"}`);
    for (let n = 1; n <= seiten; n++) execFileSync("pdftoppm", ["-png", "-r", "110", "-f", String(n), "-l", String(n), "-singlefile", datei, path.join(AUS, `ablauf-${breite}-7-pdf-heruntergeladen-seite-${n}`)]);
  }
  await page.click('[data-testid="pd-neu-erstellen"]'); await page.fill('[data-testid="pd-neu-grund"]', "Plan nachträglich korrigiert (erfunden)");
  await page.click('[data-testid="pd-speichern"]'); await page.waitForSelector('[data-testid="pd-historie"]');
  await page.evaluate(() => { const d = document.querySelector('[data-testid="pd-historie"]'); if (d) d.open = true; });
  await aufnahme(page, `ablauf-${breite}-6-neu-erstellt`, fehler, { nurDoku: true });
  const zust = await page.evaluate(() => window.__dokServer.zeilen.map((z) => `${z.fassung}:${z.zustand}:${z.unterschriften.length}`).join(","));
  mesures.push(`ablauf-${breite}\tserveur=${zust}`);
  await ctx.close();
});
// ③ sombre, signé (1440)
await lauf("ablauf-1440-dunkel", async () => {
  const { page, ctx, fehler } = await seite({ breite: 1440, dunkel: true, rolle: "teamleiter" });
  await projektOeffnen(page);
  await page.click('[data-testid="pd-erzeugen"]'); await page.click('[data-testid="pd-speichern"]');
  await page.click('[data-testid="pd-signieren-k1"]'); await page.fill('[data-testid="pd-pad-name"]', "Kai Erfunden");
  await signieren(page); await page.click('[data-testid="pd-pad-speichern"]'); await page.waitForSelector('[data-testid="pd-eingefroren"]');
  await aufnahme(page, "ablauf-1440-dunkel-unterschrieben", fehler, { nurDoku: true }); await ctx.close();
});
// ④ le PDF (moteur de la maison), sans puis avec une signature dessinée
for (const mit of [false, true]) await lauf(`pdf-${mit ? "signiert" : "leer"}`, async () => {
  const init = () => { window.__signaturMalen = () => { const c = document.createElement("canvas"); c.width = 360; c.height = 90; const g = c.getContext("2d"); g.lineWidth = 3; g.beginPath(); g.moveTo(10, 60);
    for (let i = 0; i < 34; i++) g.lineTo(10 + i * 10, 60 - 28 * Math.sin(i / 3)); g.stroke(); return c.toDataURL("image/png"); }; };
  const { page, ctx, fehler } = await seite({ breite: 1100, pdf: true, init: mit ? init : null });
  await page.waitForFunction(() => document.body.dataset.pdfSeiten, null, { timeout: 90000 });
  const n = Number(await page.evaluate(() => document.body.dataset.pdfSeiten));
  for (let i = 1; i <= n; i++) await page.locator(`canvas[data-seite="${i}"]`).screenshot({ path: path.join(AUS, `pdf-${mit ? "signiert" : "leer"}-seite-${i}.png`) });
  mesures.push(`pdf-${mit ? "signiert" : "leer"}\tseiten=${n}\tfehler=${fehler.length}`);
  await ctx.close();
});

fs.writeFileSync(path.join(AUS, "mesures.txt"), mesures.join("\n") + "\n");
await browser.close(); await server.close();
console.log("fertig :", mesures.length, "mesures");
