// ============================================================
//  18.12.2026 · AUDIT-16 (V2 §16.8 l. 1289 ; G6) — « la concurrence est prouvée pour le Wochenplan seulement » :
//  la MÊME méthode à deux onglets (R7 B, zwei-tabs.mjs) sur les autres écrans qui écrivent une ressource partagée.
//   · Fuhrpark › Fahrzeugliste : le même réglage (Auto l/100 km) — A enregistre, puis B qui avait l'écran d'avant ;
//                               deux Fahrzeuge ajoutés, un par onglet ; le même Fahrzeug renommé dans les deux ;
//   · Material › Lager & Bestand : deux Artikel ajoutés, un par onglet ; le même Artikel renommé dans les deux ;
//   · Unterkunft › Unterkünfte : deux Unterkünfte (Häuser) ajoutées, une par onglet ; la même maison renommée dans les deux ;
//     le MÊME lit (B1) donné à deux personnes, une par onglet (règle 15 : la porte n'interdit pas, elle AVERTIT).
//  Juge : zwei-tabs-schirme-pruefung.mjs. Vérité = un onglet ouvert APRÈS les gestes (indépendant de la source).
//
//  À SEC (--trocken) : vite DEV en mémoire + le double PostgREST/PGlite de la banque r33 (toutes les migrations),
//  le SERVEUR partagé par les onglets ; pas de temps réel. Aucun réseau.
//  STAGING : https://josan-app-staging.josan-cockpit.workers.dev, compte de recette. ÉCRIT sur le staging : le réglage
//  Verbrauch est relu avant et REMIS à la fin ; les entrées ajoutées portent « R7TEST » et sont supprimées à la fin par
//  l'écran (Löschen) ; ce qui n'a pas pu l'être est listé dans le rapport (« Rest »). Rien sur la production.
//
//  ENVIRONNEMENT (staging seulement, jamais imprimé) : VITE_SUPABASE_URL_STAGING, VITE_SUPABASE_KEY_STAGING,
//  RECETTE_ADMIN_EMAIL, RECETTE_ADMIN_PASSWORT. Variable manquante → code 3 et son NOM. Production refusée (code 2).
//
//  COMMANDES :
//    à sec   : node scripts/recette-r7-1218/zwei-tabs-schirme.mjs --trocken --sortie /tmp/recette-r7-1218/schirme-trocken
//    staging : node scripts/recette-r7-1218/zwei-tabs-schirme.mjs --sortie /tmp/recette-r7-1218/schirme-staging
//  Options : --faelle fuhrpark-verbrauch,fuhrpark-zwei-fahrzeuge,fuhrpark-gleiches-fahrzeug,material-zwei-artikel,material-gleicher-artikel,unterkunft-zwei-haeuser,unterkunft-gleiches-haus,unterkunft-gleiches-bett,material-gleicher-standort,fahrgemeinschaft-gleicher-platz,antrag-doppelt-entschieden,kraftstoff-gleiche-anfrage
//  Code 0 = tout vert ; 1 = un cas pas vert ; 2 = garde ; 3 = variable manquante.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { zielPruefen, hostErlaubt, maskieren, STAGING_BASE } from "./ziel.mjs";
import { FAELLE, SONDE, urteilFall, urteil, tabelle } from "./zwei-tabs-schirme-pruefung.mjs";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const TROCKEN = args.includes("--trocken");
const STEMPEL = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
const SORTIE = path.resolve(opt("--sortie", path.join("/tmp", "recette-r7-1218", "schirme-" + STEMPEL)));
const FAKE = "https://bank.supabase.co";
const SB = TROCKEN ? FAKE : String(process.env.VITE_SUPABASE_URL_STAGING || "").replace(/\/+$/, "");
const ENV = TROCKEN ? {} : { admin: process.env.RECETTE_ADMIN_EMAIL, pw: process.env.RECETTE_ADMIN_PASSWORT, key: process.env.VITE_SUPABASE_KEY_STAGING };
const GEHEIM = [ENV.pw, ENV.key];
const log = (...t) => console.log(maskieren(t.join(" "), GEHEIM));
const raus = (code, grund) => { console.error(maskieren(grund, GEHEIM)); process.exit(code); };
const warte = (ms) => new Promise((r) => setTimeout(r, ms));
const WAHL = String(opt("--faelle", FAELLE.map((f) => f.id).join(","))).split(",").filter((id) => FAELLE.some((f) => f.id === id));
const MARKE = "R7TEST";

{
  const rel = path.relative(ROOT, SORTIE);
  if (!rel.startsWith("..") && !path.isAbsolute(rel)) raus(2, `GARDE : la sortie ${SORTIE} est dans le dépôt — choisis un dossier hors dépôt.`);
  if (!TROCKEN) {
    const fehlt = [["VITE_SUPABASE_URL_STAGING", SB], ["VITE_SUPABASE_KEY_STAGING", ENV.key], ["RECETTE_ADMIN_EMAIL", ENV.admin], ["RECETTE_ADMIN_PASSWORT", ENV.pw]].filter(([, v]) => !v).map(([n]) => n);
    if (fehlt.length) raus(3, "variable d'environnement manquante : " + fehlt.join(", "));
    const z = zielPruefen({ base: STAGING_BASE, supabaseUrl: SB, trocken: false });
    if (!z.ok) raus(2, "GARDE : " + z.grund);
  }
  if (!WAHL.length) raus(2, "--faelle : " + FAELLE.map((f) => f.id).join(", "));
}

// ---------- le serveur (à sec : le double PGlite r33) ----------
async function serverTrocken() {
  Object.assign(process.env, { VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank",
    VITE_SUPABASE_URL_PRODUKTION: "http://127.0.0.1:9", VITE_SUPABASE_KEY_PRODUKTION: "bidon", VITE_SUPABASE_URL: "http://127.0.0.1:9", VITE_SUPABASE_ANON_KEY: "bidon" });
  const { createServer } = await import("vite");
  const vite = await createServer({ root: ROOT, configFile: path.join(ROOT, "vite.config.js"), logLevel: "error",
    server: { host: "127.0.0.1", port: 0, hmr: false, allowedHosts: ["bank.staging.localhost"] } });
  await vite.listen();
  const port = vite.httpServer.address().port;
  const z = zielPruefen({ base: `http://127.0.0.1:${port}`, trocken: true });
  if (!z.ok) { await vite.close(); raus(2, "GARDE : " + z.grund); }
  const { weltBauen, KONTEN, PASSWORT } = await import("../r33/boot-bank/welt.mjs");
  const { PgRest } = await import("../r33/boot-bank/pgrest.mjs");
  const { db } = await weltBauen({ log: (s) => log("[welt] " + s) });
  const konto = KONTEN.find((k) => k.drole === "master");
  return { base: `http://bank.staging.localhost:${port}`, email: konto.email, pw: PASSWORT, rest: new PgRest(db, new Map(KONTEN.map((k) => [k.email, k]))), db, ende: () => vite.close() };
}
const serverStaging = async () => ({ base: STAGING_BASE, email: ENV.admin, pw: ENV.pw, rest: null, ende: async () => {} });

// ---------- le navigateur ----------
async function kontext(browser, S) {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 1000 }, serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin" });
  await ctx.addInitScript(SONDE);
  ctx.on("dialog", (d) => d.accept().catch(() => {}));
  const fremd = [];
  if (TROCKEN) {
    await ctx.routeWebSocket(/.*/, (ws) => ws.onMessage((roh) => {
      let m; try { m = JSON.parse(String(roh)); } catch { return; }
      const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
      const a = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
      if (event === "phx_join") a({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) });
      else if (event === "heartbeat" || event === "access_token" || event === "phx_leave") a({});
    }));
  }
  await ctx.route("**/*", async (route) => {
    const q = route.request(); const url = q.url();
    if (url.startsWith(S.base)) return route.continue();
    if (TROCKEN && url.startsWith(FAKE)) {
      let an; try { an = await S.rest.behandeln({ method: q.method(), url, headers: q.headers(), body: q.postData() }); } catch (e) { an = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
      return route.fulfill({ status: an.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(an.headers || {}) }, body: an.body }).catch(() => {});
    }
    if (!TROCKEN && hostErlaubt(url, { base: S.base })) return route.continue();
    fremd.push(url.slice(0, 80)); return route.abort().catch(() => {});
  });
  return { ctx, fremd };
}

async function anmelden(page, S) {
  await page.goto(S.base + "/", { waitUntil: "domcontentloaded" });
  await page.waitForSelector("input[type=email]", { timeout: 90000 });
  const welt = page.locator('[data-welt="disposition"]');
  if (await welt.count()) await welt.first().click(); else await page.getByText("Disposition", { exact: true }).first().click().catch(() => {});
  await page.fill("input[type=email]", S.email);
  await page.fill("input[type=password]", S.pw);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await warte(2500);
  const admin = page.getByRole("button", { name: /^Administrator/ }); if (await admin.count()) await admin.first().click();
}

/** Un onglet neuf sur un écran : le menu `menue` (data-anker menue-eintrag-…), puis la tuile / le volet `anker`. */
async function schirm(ctx, S, menue, ...anker) {
  const page = await ctx.newPage();
  page.__fehler = [];
  page.on("console", (c) => { if (c.type() === "error") page.__fehler.push(c.text().slice(0, 200)); });
  page.on("pageerror", (e) => page.__fehler.push(String(e.message || e).slice(0, 200)));
  await page.goto(S.base + "/", { waitUntil: "domcontentloaded" });
  if (menue.startsWith("nav:")) {   // l'entrée du menu par son libellé (ancre de vue inconnue de ce script)
    const wort = menue.slice(4);
    await page.waitForFunction((w) => [...document.querySelectorAll("nav button, nav a")].some((x) => x.textContent.trim().startsWith(w) || x.textContent.trim().endsWith(w)), wort, { timeout: 90000 })
      .catch(async (e) => { throw new Error(`Menü „${wort}“ fehlt; da: ${(await page.evaluate(() => [...document.querySelectorAll("nav button, nav a, [data-anker^=menue-eintrag]")].map((x) => (x.getAttribute("data-anker") || "") + "=" + x.textContent.trim().slice(0, 24)).join(" | ")).catch(() => "?")).slice(0, 900)}`); });
    await page.evaluate((w) => [...document.querySelectorAll("nav button, nav a")].find((x) => x.textContent.trim().startsWith(w) || x.textContent.trim().endsWith(w)).click(), wort);
  } else {
    await page.waitForSelector(`[data-anker="${menue}"]`, { timeout: 90000, state: "attached" });   // une entrée d'un groupe replié est là sans être visible
    if (await page.locator(`[data-anker="${menue}"]`).first().isVisible()) await page.locator(`[data-anker="${menue}"]`).first().click();
    else await page.evaluate((m) => document.querySelector(`[data-anker="${m}"]`).click(), menue);
  }
  await warte(1500);
  for (const a of anker) { await page.locator(`[data-anker="${a}"]`).first().click({ timeout: 30000 }); await warte(1500); }
  return page;
}
const meldungen = (page) => page.evaluate(() => (window.__r7tabs ? window.__r7tabs.meldungen.map((m) => m.t) : [])).catch(() => []);
const text = (page) => page.evaluate(() => document.body.innerText).catch(() => "");
async function bild(page, name) { await page.screenshot({ path: path.join(SORTIE, name + ".png") }).catch(() => {}); }

// ---------- les gestes par écran ----------
const FUHRPARK = ["menue-eintrag-fzliste", "zentrale.fuhrpark.fzliste"];
const MATERIAL = ["menue-eintrag-material", "material.bereich-lager"];
const UNTERKUNFT = ["menue-eintrag-unterkunft", "unterkunft.bereich-bestand", "unterkunft.seg-haeuser"];
// 2 Plätze par défaut : une maison à 0 place est refusée par « Ändern » (« Plätze: positive Zahl »).
async function hausAnlegen(p, name, plaetze = 2) {
  const form = p.locator('[data-anker="unterkunft.haeuser.neu"]');
  await form.getByLabel("Name", { exact: true }).fill(name);
  if (plaetze) await form.getByLabel("Plätze", { exact: true }).fill(String(plaetze));
  await p.locator('[data-anker="unterkunft.haeuser.neu.anlegen"]').click();
}
const hausKarte = (p, name) => p.locator('[data-anker="unterkunft.haeuser.karte"]').filter({ hasText: name }).first();
async function hausUmbenennen(p, alt, neu) {
  const k = hausKarte(p, alt);
  await k.locator('[data-anker="unterkunft.haeuser.karte.aendern"]').click();
  await k.getByLabel("Name", { exact: true }).fill(neu);
  await k.locator('[data-anker="unterkunft.haeuser.aendern.speichern"]').click();
}
/** « + einquartieren » dans la maison `haus` : `wer` (nom libre), lit `bett` (B1…), dès aujourd'hui. */
async function einquartieren(p, haus, wer, bett) {
  const k = hausKarte(p, haus);
  await k.locator('[data-anker="unterkunft.haeuser.karte.einquartieren"]').click();
  await k.getByLabel(/Name \(frei/).fill(wer);
  await k.locator('[data-testid^="uk-bett-"]').first().click();
  await p.getByRole("option", { name: new RegExp(`\\b${bett}\\b`) }).first().click();
  await k.locator('[data-anker="unterkunft.haeuser.belegen.speichern"]').click();
}
// l'input est DANS le <label> : `following::` sautait les descendants et visait « Bus » (relevé de TERRAIN, 18.12).
const autoVerbrauch = (p) => p.locator('[data-anker="fuhrpark-verbrauch-einstellungen"] label', { hasText: "Auto l/100 km" }).locator("input").first();
async function verbrauchSetzen(p, wert) {
  const f = autoVerbrauch(p);
  await f.fill(String(wert));
  await p.getByRole("button", { name: "Verbrauch speichern" }).click();
}
const verbrauchLesen = (p) => autoVerbrauch(p).inputValue().catch(() => null);
async function fahrzeugAnlegen(p, kennz) {
  await p.getByRole("button", { name: /Fahrzeug hinzufügen/ }).first().click();
  await p.getByPlaceholder("GG-JS 123").fill(kennz);
  await p.getByRole("button", { name: "Fahrzeug speichern" }).click();
}
async function artikelAnlegen(p, name) {
  await p.getByRole("button", { name: "+ Artikel" }).first().click();
  const form = p.locator('[data-anker="material-artikel-anlegen"]').locator("xpath=ancestor::*[.//input][1]");
  await form.locator("input").first().fill(name);
  await p.locator('[data-anker="material-artikel-anlegen"]').click();
}

/** Dans la ligne qui porte `name`, le bouton `knopf` (la ligne = le plus petit bloc qui contient le nom ET le bouton). */
const inZeile = (p, name, knopf) => p.locator("tr, li, article, div").filter({ hasText: name }).filter({ has: p.getByRole("button", { name: knopf }) }).last().getByRole("button", { name: knopf }).first();
async function fahrzeugUmbenennen(p, alt, neu) {
  await inZeile(p, alt, "Bearbeiten").click();
  await p.getByPlaceholder("GG-JS 123").fill(neu);
  await p.getByRole("button", { name: "Fahrzeug speichern" }).click();
}
async function artikelUmbenennen(p, alt, neu) {
  await inZeile(p, alt, "Bearbeiten").click();
  const form = p.locator('[data-anker="material-artikel-anlegen"]').locator("xpath=ancestor::*[.//input][1]");
  await form.locator("input").first().fill(neu);
  await p.locator('[data-anker="material-artikel-anlegen"]').click();
}
/** Lagerort : le champ « Standort im Lager » du même Artikel (formulaire « Bearbeiten »). */
const standortFeld = (p) => p.locator('[data-anker="material-artikel-anlegen"]').locator("xpath=ancestor::*[.//input][1]").getByLabel("Standort im Lager", { exact: true });
async function standortSetzen(p, artikel, ort) {
  await inZeile(p, artikel, "Bearbeiten").click();
  await standortFeld(p).fill(ort);
  await p.locator('[data-anker="material-artikel-anlegen"]').click();
}
async function standortLesen(p, artikel) {
  await inZeile(p, artikel, "Bearbeiten").click();
  return standortFeld(p).inputValue().catch(() => null);
}

// ---------- Fahrgemeinschaft : une Fahrt à UNE place, posée À SEC dans le magasin (l'écran exige un Führerschein au dossier) ----------
const FG = ["nav:Fahrgemeinschaften", "fg.bereich-fahrten"];
const heuteBerlin = () => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(new Date());
async function fgFahrtSaeen(S, baustelle) {
  if (!S.db) throw new Error("Fahrt-Vorlage nur à sec (Staging : Fahrt mit 1 Platz von Hand anlegen)");
  const r = await S.db.query("select value, version from public.app_state where key = 'state:fahrgemeinschaft'");
  const alt = r.rows.length ? JSON.parse(r.rows[0].value) : {};
  const f = { id: "r7fg-" + Date.now(), datum: heuteBerlin(), baustelle, abfahrtOrt: "", abfahrtZeit: "06:00", zielOrt: baustelle,
    fahrzeugId: "privat", fahrerId: null, fahrerName: `${MARKE} Fahrer`, plaetze: 1, mehrfahrzeugGrund: null, mitfahrer: [], ts: new Date().toISOString() };
  const wert = { ...alt, fahrten: [...(Array.isArray(alt.fahrten) ? alt.fahrten : []), f] };
  await S.db.query(`insert into public.app_state (key, value, version) values ('state:fahrgemeinschaft', $1, $2)
    on conflict (key) do update set value = excluded.value, version = excluded.version`, [JSON.stringify(wert), (r.rows.length ? Number(r.rows[0].version) : 0) + 1000]);
  return f;
}
const fgKarte = (p, id) => p.locator(`.uk-karte[data-anker="fg-fahrt-anlegen"][data-id="${id}"]`);
/** « + Mitfahrer » sur la Fahrt `id`, choisir la n-ième personne de la liste, « Einsteigen ». Rend le nom choisi. */
async function fgEinsteigen(p, id, n) {
  const k = fgKarte(p, id);
  await k.getByRole("button", { name: "+ Mitfahrer" }).click();
  await k.locator("label", { hasText: "Mitarbeiter" }).locator("button, [role=button], [role=combobox]").first().click();
  const opt = p.getByRole("option").filter({ hasNotText: "— Mitarbeiter —" }).nth(n);
  const name = (await opt.innerText()).trim();
  await opt.click();
  await k.locator('[data-anker="fg-einsteigen"][data-wert="einsteigen"]').click();
  return name;
}

// ---------- Anträge : la demande d'absence ouverte de la démo (Urlaub). RÈGLE : on ne garde QUE la décision
//  (genehmigt / abgelehnt) — jamais le motif, jamais le texte de la carte, aucune capture d'écran ; aucun fichier paie lu. ----------
const ANTR = ["menue-eintrag-antr"];   // « Anträge » vit dans le groupe Kommunikation (replié : entrée présente, pas visible)
const antragKarte = (p, wer) => p.locator("div").filter({ hasText: wer }).filter({ hasText: "Urlaub" }).filter({ has: p.locator(".antrag-btns") }).last();
/** La première demande Urlaub décidable (bouton « Genehmigen » actif) : rend le nom affiché (personne fictive de la démo). */
async function antragWaehlen(p) {
  const k = p.locator("div").filter({ hasText: "Urlaub" }).filter({ has: p.locator(".antrag-btns button.ok:not([disabled])") }).last();
  const titel = await k.locator("b, strong, .uk-name").first().innerText().catch(() => "");
  return String(titel).split("·")[0].trim();
}
async function antragEntscheiden(p, wer, status) {
  const k = p.locator("div").filter({ hasText: wer }).filter({ hasText: "Urlaub" }).filter({ has: p.locator(".antrag-btns") }).last();
  await k.getByRole("button", { name: status === "genehmigt" ? "Genehmigen" : "Ablehnen", exact: true }).first().click({ timeout: 15000 });
  await warte(800);
  const dlg = p.locator('[role="dialog"], .modal-bg').last();
  if (await dlg.isVisible().catch(() => false)) {
    if (status === "abgelehnt") await dlg.locator("textarea, input").first().fill(`${MARKE} Besetzung`).catch(() => {});
    await dlg.getByRole("button", { name: status === "genehmigt" ? /genehmigen/i : /^Ablehnen$/ }).last().click().catch(() => {});
  }
}
const antragStatus = async (p, wer) => { const t = await antragKarte(p, wer).innerText().catch(() => "");
  return /\bgenehmigt\b/i.test(t) ? "genehmigt" : /\babgelehnt\b/i.test(t) ? "abgelehnt" : /Genehmigen/.test(t) ? "offen" : null; };

// ---------- Kraftstoff : une Tankanfrage ouverte (même carte, même jour), posée À SEC ----------
const FUEL = ["menue-eintrag-fuel", "kraftstoff.reiter-anfragen"];
async function tankanfrageSaeen(S, wer) {
  if (!S.db) throw new Error("Anfrage-Vorlage nur à sec (Staging : eine Tankanfrage von einem Testkonto stellen)");
  const r = await S.db.query("select value, version from public.app_state where key = 'state:fuelreq'");
  const alt = r.rows.length ? JSON.parse(r.rows[0].value) : {};
  const jetzt = new Date().toISOString();
  const a = { id: "kf-r7-" + Date.now(), clientRequestId: "r7-" + Date.now(), status: "eingereicht", createdAt: jetzt, maId: null, maName: wer, name: wer,
    baustelle: `${MARKE} Baustelle`, datum: heuteBerlin(), fahrzeugTyp: "auto", fahrzeugId: "privat", privatFahrzeug: "R7TEST-PKW", hinRueck: true,
    startAdresse: "Teststraße 1, 10115 Berlin", zielAdresse: "Probeweg 2, 10117 Berlin", km: 12, betragVorschlag: 9.5, baustellen: [] };
  const wert = { ...alt, anfragen: [...(Array.isArray(alt.anfragen) ? alt.anfragen : []), a] };
  await S.db.query(`insert into public.app_state (key, value, version) values ('state:fuelreq', $1, $2)
    on conflict (key) do update set value = excluded.value, version = excluded.version`, [JSON.stringify(wert), (r.rows.length ? Number(r.rows[0].version) : 0) + 1000]);
  return a;
}
const tankKarte = (p, wer) => p.locator('[data-anker="kraftstoff.anfrage"]').filter({ hasText: wer }).first();
async function tankEntscheiden(p, wer, status) {
  const k = tankKarte(p, wer);
  if (status === "genehmigt") {
    await k.locator('[data-anker="kraftstoff.anfrage.annehmen"]').click();
    await k.locator("textarea").first().fill(`${MARKE} Fahrt bestätigt`);
    await k.getByRole("button", { name: /Annehmen & senden/ }).click();
    await bestaetigen(p);
  } else {
    await k.locator('[data-anker="kraftstoff.anfrage.ablehnen"]').click();
    await k.locator("textarea").first().fill(`${MARKE} Privatfahrt`);
    await k.locator("button.bst-nein.solid").click();
    await bestaetigen(p);
  }
}
/** La question de confirmation (FrageHost) : son bouton d'action, jamais « Abbrechen ». */
async function bestaetigen(p) {
  await warte(800);
  const dlg = p.locator('[role="dialog"], .modal-bg').last();
  if (await dlg.isVisible().catch(() => false)) await dlg.locator("button").filter({ hasNotText: /Abbrechen|^×$/ }).last().click();
}
const tankStatus = async (p, wer) => { const t = await tankKarte(p, wer).innerText().catch(() => "");
  return /\babgelehnt\b/i.test(t) ? "abgelehnt" : /\bangenommen\b/i.test(t) ? "genehmigt" : /Annehmen/.test(t) ? "offen" : null; };   // la puce de statut

async function fall(id, ctx, S, rest) {
  const s = STEMPEL.slice(11, 19).replace(/-/g, "");
  if (id === "fuhrpark-verbrauch") {
    const a = await schirm(ctx, S, ...FUHRPARK), b = await schirm(ctx, S, ...FUHRPARK);
    const vorher = await verbrauchLesen(a); rest.verbrauch = rest.verbrauch ?? vorher;
    const A = "7.3", B = "9.4";
    await verbrauchSetzen(a, A); await warte(2500);
    await verbrauchSetzen(b, B); await warte(4000);
    const c = await schirm(ctx, S, ...FUHRPARK);
    const e = { id, art: "gleich", vorher, tabs: [{ name: "Tab A", text: A, meldungen: await meldungen(a), konsole: a.__fehler.slice(0, 5) }, { name: "Tab B", text: B, meldungen: await meldungen(b), konsole: b.__fehler.slice(0, 5) }], danach: { wert: await verbrauchLesen(c) } };
    await bild(a, id + "-a"); await bild(b, id + "-b"); await bild(c, id + "-danach");
    for (const p of [a, b, c]) await p.close();
    return e;
  }
  if (id === "fuhrpark-zwei-fahrzeuge" || id === "material-zwei-artikel" || id === "unterkunft-zwei-haeuser") {
    const art = id.split("-")[0];
    const F = { fuhrpark: FUHRPARK, material: MATERIAL, unterkunft: UNTERKUNFT }[art];
    const anlegen = { fuhrpark: fahrzeugAnlegen, material: artikelAnlegen, unterkunft: hausAnlegen }[art];
    const A = art === "fuhrpark" ? `${MARKE}-A${s}` : `${MARKE} ${art === "material" ? "Artikel" : "Haus"} A ${s}`, B = art === "fuhrpark" ? `${MARKE}-B${s}` : `${MARKE} ${art === "material" ? "Artikel" : "Haus"} B ${s}`;
    const a = await schirm(ctx, S, ...F), b = await schirm(ctx, S, ...F);
    await anlegen(a, A); await warte(2500);
    await anlegen(b, B); await warte(4000);       // B avait la liste d'avant
    const c = await schirm(ctx, S, ...F);
    const t = await text(c);
    rest.eintraege.push(...[A, B].filter((x) => t.includes(x)).map((x) => ({ schirm: F, x })));
    const e = { id, art: "getrennt", tabs: [{ name: "Tab A", text: A, meldungen: await meldungen(a) }, { name: "Tab B", text: B, meldungen: await meldungen(b) }], danach: { sichtbar: [A, B].filter((x) => t.includes(x)) } };
    await bild(a, id + "-a"); await bild(b, id + "-b"); await bild(c, id + "-danach");
    for (const p of [a, b, c]) await p.close();
    return e;
  }
  if (id === "unterkunft-gleiches-bett") {
    const H = `${MARKE} Haus Bett ${s}`, A = `${MARKE} Gast A ${s}`, B = `${MARKE} Gast B ${s}`;
    const o = await schirm(ctx, S, ...UNTERKUNFT); await hausAnlegen(o, H, 2); await warte(2500); await o.close();
    const a = await schirm(ctx, S, ...UNTERKUNFT), b = await schirm(ctx, S, ...UNTERKUNFT);
    if (!(await text(a)).includes(H) || !(await text(b)).includes(H)) throw new Error(`Testhaus ${H} nicht sichtbar`);
    await einquartieren(a, H, A, "B1"); await warte(2500);
    await einquartieren(b, H, B, "B1"); await warte(4000);   // B avait la maison d'avant (B1 libre)
    const c = await schirm(ctx, S, ...UNTERKUNFT);
    const karte = await hausKarte(c, H).innerText().catch(() => "");
    rest.eintraege.push({ schirm: UNTERKUNFT, x: H, haus: true });
    const e = { id, art: "bett", tabs: [{ name: "Tab A", text: A, meldungen: await meldungen(a) }, { name: "Tab B", text: B, meldungen: await meldungen(b) }],
      danach: { sichtbar: [A, B].filter((x) => karte.includes(x)), doppeltSichtbar: /doppelt/.test(karte) } };
    await bild(a, id + "-a"); await bild(b, id + "-b"); await bild(c, id + "-danach");
    for (const p of [a, b, c]) await p.close();
    return e;
  }
  if (id === "fuhrpark-gleiches-fahrzeug" || id === "material-gleicher-artikel" || id === "unterkunft-gleiches-haus") {
    const art = id.split("-")[0];
    const fz = art === "fuhrpark";
    const F = { fuhrpark: FUHRPARK, material: MATERIAL, unterkunft: UNTERKUNFT }[art];
    const [anlegen, umbenennen] = { fuhrpark: [fahrzeugAnlegen, fahrzeugUmbenennen], material: [artikelAnlegen, artikelUmbenennen], unterkunft: [hausAnlegen, hausUmbenennen] }[art];
    const wort = { material: "Artikel", unterkunft: "Haus" }[art];
    const N = fz ? `${MARKE}-N${s}` : `${MARKE} ${wort} N ${s}`, A = fz ? `${MARKE}-X${s}` : `${MARKE} ${wort} X ${s}`, B = fz ? `${MARKE}-Y${s}` : `${MARKE} ${wort} Y ${s}`;
    const o = await schirm(ctx, S, ...F); await anlegen(o, N); await warte(2500); await o.close();
    const a = await schirm(ctx, S, ...F), b = await schirm(ctx, S, ...F);
    if (!(await text(a)).includes(N) || !(await text(b)).includes(N)) throw new Error(`Testeintrag ${N} nicht sichtbar`);
    await umbenennen(a, N, A); await warte(2500);
    await umbenennen(b, N, B); await warte(4000);   // B avait l'écran d'avant (nom N)
    const c = await schirm(ctx, S, ...F);
    const t = await text(c);
    rest.eintraege.push(...[N, A, B].filter((x) => t.includes(x)).map((x) => ({ schirm: F, x })));
    const offen = async (p) => (fz ? p.getByRole("button", { name: "Fahrzeug speichern" }) : p.locator(art === "material" ? '[data-anker="material-artikel-anlegen"]' : '[data-anker="unterkunft.haeuser.aendern.speichern"]')).first().isVisible().catch(() => false);
    const tab = async (name, p, x) => ({ name, text: x, meldungen: await meldungen(p), formularOffen: await offen(p), konsole: p.__fehler.slice(0, 5) });
    const e = { id, art: "gleich", tabs: [await tab("Tab A", a, A), await tab("Tab B", b, B)],
      danach: { sichtbar: [A, B].filter((x) => t.includes(x)) }, altNochDa: t.includes(N) };
    await bild(a, id + "-a"); await bild(b, id + "-b"); await bild(c, id + "-danach");
    for (const p of [a, b, c]) await p.close();
    return e;
  }
  if (id === "material-gleicher-standort") {
    const N = `${MARKE} Artikel O ${s}`, A = `${MARKE} Regal A ${s}`, B = `${MARKE} Regal B ${s}`;
    const o = await schirm(ctx, S, ...MATERIAL); await artikelAnlegen(o, N); await warte(2500); await o.close();
    const a = await schirm(ctx, S, ...MATERIAL), b = await schirm(ctx, S, ...MATERIAL);
    if (!(await text(a)).includes(N) || !(await text(b)).includes(N)) throw new Error(`Testeintrag ${N} nicht sichtbar`);
    await standortSetzen(a, N, A); await warte(2500);
    await standortSetzen(b, N, B); await warte(4000);   // B avait l'écran d'avant (Standort vide)
    const c = await schirm(ctx, S, ...MATERIAL);
    if ((await text(c)).includes(N)) rest.eintraege.push({ schirm: MATERIAL, x: N });
    const wert = await standortLesen(c, N);
    const offen = (p) => p.locator('[data-anker="material-artikel-anlegen"]').first().isVisible().catch(() => false);
    const tab = async (name, p, x) => ({ name, text: x, meldungen: await meldungen(p), formularOffen: await offen(p), konsole: p.__fehler.slice(0, 5) });
    const e = { id, art: "gleich", tabs: [await tab("Tab A", a, A), await tab("Tab B", b, B)], danach: { wert } };
    await bild(a, id + "-a"); await bild(b, id + "-b"); await bild(c, id + "-danach");
    for (const p of [a, b, c]) await p.close();
    return e;
  }
  if (id === "fahrgemeinschaft-gleicher-platz") {
    const f = await fgFahrtSaeen(S, `${MARKE} Baustelle ${s}`);
    const a = await schirm(ctx, S, ...FG), b = await schirm(ctx, S, ...FG);
    if (!(await fgKarte(a, f.id).count()) || !(await fgKarte(b, f.id).count())) { await bild(a, id + "-vorlage"); throw new Error(`Fahrt ${f.id} nicht sichtbar`); }
    const A = await fgEinsteigen(a, f.id, 0); await warte(2500);
    const B = await fgEinsteigen(b, f.id, 1); await warte(4000);   // B avait l'écran d'avant : « noch niemand », 1 Platz frei
    const c = await schirm(ctx, S, ...FG);
    const fakten = await fgKarte(c, f.id).innerText().catch(() => "");
    rest.eintraege.push({ schirm: FG, x: f.id });
    const e = { id, art: "platz", tabs: [{ name: "Tab A", text: A, meldungen: await meldungen(a) }, { name: "Tab B", text: B, meldungen: await meldungen(b) }],
      danach: { sichtbar: [A, B].filter((x) => x && fakten.includes(x)), plaetze: 1 } };
    await bild(a, id + "-a"); await bild(b, id + "-b"); await bild(c, id + "-danach");
    for (const p of [a, b, c]) await p.close();
    return e;
  }
  if (id === "antrag-doppelt-entschieden") {
    if (!TROCKEN) throw new Error("nur à sec (Staging : eine echte Abwesenheit würde entschieden)");
    const a = await schirm(ctx, S, ...ANTR), b = await schirm(ctx, S, ...ANTR);
    const wer = await antragWaehlen(a);
    if (!wer || !(await antragKarte(b, wer).count())) throw new Error("kein offener Urlaubsantrag sichtbar");
    await antragEntscheiden(a, wer, "genehmigt"); await warte(2500);
    await antragEntscheiden(b, wer, "abgelehnt"); await warte(4000);   // B avait l'écran d'avant : la demande ouverte
    const c = await schirm(ctx, S, ...ANTR);
    const wert = await antragStatus(c, wer);
    const e = { id, art: "gleich", tabs: [{ name: "Tab A", text: "genehmigt", meldungen: await meldungen(a), konsole: a.__fehler.slice(0, 5) }, { name: "Tab B", text: "abgelehnt", meldungen: await meldungen(b), konsole: b.__fehler.slice(0, 5) }], danach: { wert } };
    for (const p of [a, b, c]) await p.close();   // pas de capture : la carte porte le motif de l'absence
    return e;
  }
  if (id === "kraftstoff-gleiche-anfrage") {
    const wer = `${MARKE} Fahrer ${s}`;
    await tankanfrageSaeen(S, wer);
    const a = await schirm(ctx, S, ...FUEL), b = await schirm(ctx, S, ...FUEL);
    if (!(await tankKarte(a, wer).count()) || !(await tankKarte(b, wer).count())) { await bild(a, id + "-vorlage"); throw new Error("Tankanfrage nicht sichtbar"); }
    await tankEntscheiden(a, wer, "genehmigt"); await warte(2500);
    await tankEntscheiden(b, wer, "abgelehnt"); await warte(4000);   // B avait l'écran d'avant : la demande « eingereicht »
    const c = await schirm(ctx, S, ...FUEL);
    const wert = await tankStatus(c, wer);
    rest.eintraege.push({ schirm: FUEL, x: wer });
    const offen = (p) => tankKarte(p, wer).locator("textarea").first().isVisible().catch(() => false);
    const e = { id, art: "gleich", tabs: [{ name: "Tab A", text: "genehmigt", meldungen: await meldungen(a), formularOffen: await offen(a), konsole: a.__fehler.slice(0, 5) },
      { name: "Tab B", text: "abgelehnt", meldungen: await meldungen(b), formularOffen: await offen(b), konsole: b.__fehler.slice(0, 5) }], danach: { wert } };
    await bild(a, id + "-a"); await bild(b, id + "-b"); await bild(c, id + "-danach");
    for (const p of [a, b, c]) await p.close();
    return e;
  }
  throw new Error("unbekannter Fall " + id);
}

/** Staging : remettre le réglage, supprimer les entrées R7TEST par l'écran. Rend ce qui reste. */
async function aufraeumen(ctx, S, rest) {
  const uebrig = [];
  if (rest.verbrauch != null) {
    const p = await schirm(ctx, S, ...FUHRPARK);
    await verbrauchSetzen(p, rest.verbrauch).catch(() => uebrig.push(`Verbrauch nicht zurückgesetzt (war „${rest.verbrauch}“)`)); await warte(2500); await p.close();
  }
  for (const { schirm: F, x } of rest.eintraege) {
    const p = await schirm(ctx, S, ...F);
    try {
      if (F === UNTERKUNFT) await hausKarte(p, x).locator('[data-anker="unterkunft.haeuser.karte.loeschen"]').click({ timeout: 8000 });
      else await inZeile(p, x, /^(Löschen|Entfernen|🗑)$/).click({ timeout: 8000 });
      const bestaetigen = p.getByRole("button", { name: /^(Löschen|Ja|Endgültig löschen|Entfernen)$/ });
      if (await bestaetigen.count()) await bestaetigen.last().click().catch(() => {});
      await warte(2500);
      if ((await text(p)).includes(x)) uebrig.push(x);
    } catch { uebrig.push(x); }
    await p.close();
  }
  return uebrig;
}

async function main() {
  fs.mkdirSync(SORTIE, { recursive: true });
  const { chromium } = await import("playwright");
  const S = TROCKEN ? await serverTrocken() : await serverStaging();
  const browser = await chromium.launch({ args: TROCKEN ? ["--no-sandbox", "--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1"] : ["--no-sandbox"] });
  const urteile = []; const roh = []; let fremd = []; let rest = { verbrauch: null, eintraege: [] }; let uebrig = [];
  try {
    const k = await kontext(browser, S); fremd = k.fremd;
    const p = await k.ctx.newPage(); await anmelden(p, S); await p.close();
    for (const id of WAHL) {
      log(`— ${id}`);
      let e;
      try { e = await fall(id, k.ctx, S, rest); } catch (err) { e = { id, fehler: String(err.message || err).split("\n")[0].slice(0, 200) }; }
      roh.push(e); const u = urteilFall(e); urteile.push(u); log(`  ${u.stufe} · ${u.befund}`);
    }
    if (!TROCKEN) uebrig = await aufraeumen(k.ctx, S, rest);
  } finally { await browser.close(); await S.ende(); }
  const g = urteil(urteile, WAHL);
  const aus = { stempel: STEMPEL, modus: TROCKEN ? "trocken" : "staging", faelle: WAHL, roh, urteile, gruen: g.gruen, rest: uebrig, fremdeHosts: fremd.slice(0, 20) };
  fs.writeFileSync(path.join(SORTIE, "ergebnis.json"), maskieren(JSON.stringify(aus, null, 2), GEHEIM));
  const md = `# AUDIT-16 · Zwei Tabs auf weiteren Schirmen · ${aus.modus} · ${STEMPEL}\n\n${tabelle(urteile)}\n${uebrig.length ? `\nRest (von Hand löschen): ${uebrig.join(", ")}\n` : ""}`;
  fs.writeFileSync(path.join(SORTIE, "rapport.md"), maskieren(md, GEHEIM));
  log(tabelle(urteile)); log(`Ausgabe: ${SORTIE}`);
  process.exitCode = g.gruen ? 0 : 1;
}

main().catch((e) => { console.error(maskieren(String((e && e.stack) || e), GEHEIM)); process.exitCode = 1; });
