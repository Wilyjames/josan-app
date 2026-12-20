// ============================================================
//  18.12.2026 · RECETTE STAGING du panel Mitarbeiter — clé read_from["stammdaten:ma_anlage_1218"].
//  Ordre COORD 20:28Z : à lancer JUSTE APRÈS le déploiement de la pose l sur staging, clé allumée sur
//  staging, et SEULEMENT après le feu vert de la coordination.
//
//  MONDE STAGING SEULEMENT. La base doit être https://josan-app-staging.josan-cockpit.workers.dev et le
//  Supabase le ref staging ; la production est refusée (code 2) ; le navigateur coupe tout autre hôte.
//
//  LE PARCOURS (Playwright headless, locale de-DE) :
//   connexion admin → Stammdaten → « + Mitarbeiter » (brouillon) → « Test Recette » → Anlegen →
//   e-mail recette-1218-<horodatage>@josan-test.invalid (staging : JOSAN_EINLADUNG_OHNE_MAIL=1, aucun
//   courriel ne part) → Geburtstag tapé chiffre par chiffre → nom retouché en « Test Recette 1218 »
//   SANS quitter le champ → clic « Einladen » tout de suite → rechargement.
//  LES VÉRIFICATIONS :
//   · le nom est écrit, et AVANT l'appel invite (écritures app_state observées dans le navigateur) ;
//   · aucune fiche vide « Neuer Mitarbeiter » n'est écrite ;
//   · le Geburtstag est écrit UNE fois (1992-10-10), jamais 0001 / 0019 / 0199 ;
//   · après rechargement : le nom sur la ligne ET dans app:stammdaten ;
//   · le lien d'invitation : generate_link (clé service) → l'URL que le serveur enverrait
//     (einladungsLink, supabase/functions/_shared/einladungMs.js, token_hash) → ouverte DEUX fois sans
//     échange (un GET n'use rien) → « Speichern » d'un mot de passe → verifyOtp → compte confirmé.
//  LA FIN : la fiche retirée par l'écran (×), le compte Auth de test supprimé (admin API), vérifiés absents.
//
//  ENVIRONNEMENT (staging, lu SEULEMENT dans l'environnement — ordre COORD 20:30Z) :
//    VITE_SUPABASE_URL_STAGING   l'adresse Supabase du staging (refus si ce n'est pas le ref staging) ;
//    SUPABASE_SERVICE_KEY_STAGING  la clé service ; à défaut VITE_SUPABASE_KEY_STAGING ;
//    RECETTE_ADMIN_EMAIL, RECETTE_ADMIN_PASSWORT  le compte admin du staging.
//  Une variable manque → code 3 et le NOM de la variable, jamais une valeur. Aucune valeur n'est jamais
//  imprimée ; tout ce qui sort passe par `maskieren`. Aucune donnée personnelle n'est imprimée, sauf la
//  fiche de test. Aucun champ de paie n'est lu ni écrit.
//
//  COMMANDE EXACTE (staging, au feu vert de la coordination, pose l déployée et clé allumée sur staging) :
//    node scripts/recette-1218/ma-panel-staging.mjs --sortie /tmp/recette-1218-ma-panel/staging
//  À sec (aucun réseau réel) :
//    node scripts/recette-1218/ma-panel-staging.mjs --trocken --sortie /tmp/recette-1218-ma-panel/trocken
//
//  À SEC (--trocken) : vite local lancé par le script (adresses Supabase mortes), harnais ?dev=dispo,
//  clé posée dans le navigateur, Supabase et admin API simulés. C'est ce que joue le banc
//  src/__tests__/recette-1218/ma-panel-staging-trocken.test.js.
//
//  SORTIE : <sortie>/ergebnis.json et <sortie>/tabelle.md, HORS DU DÉPÔT (défaut /tmp/recette-1218-ma-panel/<horodatage>).
//  Code 0 = tout vert ; 1 = une case rouge ; 2 = garde / usage ; 3 = variable d'environnement manquante.
//  Usage : node scripts/recette-1218/ma-panel-staging.mjs [--trocken] [--sortie <dossier>] [--port 5241]
// ============================================================
import { spawn } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { STAGING_BASE, SCHLUESSEL, TOKENHASH_SCHLUESSEL, TEST_NAME, TEST_NAME_VORLAEUFIG,
  zielPruefen, hostErlaubt, testMail, fichenAus, schreibAnalyse, urteil, maskieren, tabelle } from "./ma-panel-pruefung.mjs";
import { einladungsLink } from "../../supabase/functions/_shared/einladungMs.js";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const TROCKEN = args.includes("--trocken");
const STEMPEL = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
const SORTIE = path.resolve(opt("--sortie", path.join("/tmp", "recette-1218-ma-panel", STEMPEL)));
const PORT = Number(opt("--port", 5241));
const BASE = TROCKEN ? `http://127.0.0.1:${PORT}` : STAGING_BASE;
const SB = TROCKEN ? "http://127.0.0.1:9" : String(process.env.VITE_SUPABASE_URL_STAGING || "").replace(/\/+$/, "");
const MAIL = testMail(STEMPEL);
const PASSWORT_NEU = crypto.randomBytes(18).toString("base64url") + "Aa9!";
const KEY_NAME = process.env.SUPABASE_SERVICE_KEY_STAGING ? "SUPABASE_SERVICE_KEY_STAGING" : "VITE_SUPABASE_KEY_STAGING";
const ENV = TROCKEN ? {} : { admin: process.env.RECETTE_ADMIN_EMAIL, pw: process.env.RECETTE_ADMIN_PASSWORT, key: process.env[KEY_NAME] };
const GEHEIM = [ENV.pw, ENV.key, PASSWORT_NEU];
const log = (...t) => console.log(maskieren(t.join(" "), GEHEIM));
const raus = (code, grund) => { console.error(maskieren(grund, GEHEIM)); process.exit(code); };

// ---------- gardes ----------
{
  const rel = path.relative(ROOT, SORTIE);
  if (!rel.startsWith("..") && !path.isAbsolute(rel)) raus(2, `GARDE : la sortie ${SORTIE} est dans le dépôt — choisis un dossier hors dépôt.`);
  if (!TROCKEN) {
    const fehlt = [["VITE_SUPABASE_URL_STAGING", SB], [KEY_NAME, ENV.key], ["RECETTE_ADMIN_EMAIL", ENV.admin], ["RECETTE_ADMIN_PASSWORT", ENV.pw]].filter(([, v]) => !v).map(([n]) => n);
    if (fehlt.length) raus(3, "variable d'environnement manquante : " + fehlt.join(", "));
  }
  const z = zielPruefen({ base: BASE, supabaseUrl: SB, trocken: TROCKEN });
  if (!z.ok) raus(2, "GARDE : " + z.grund);
}

// ---------- l'admin API (staging : la vraie, clé service ; à sec : simulée) ----------
const trockenServer = { users: new Map(), verify: [], schluessel: { [SCHLUESSEL]: "an", [TOKENHASH_SCHLUESSEL]: "an" } };
async function api(chemin, opts = {}) {
  if (TROCKEN) return trockenApi(chemin, opts);
  const r = await fetch(SB + chemin, { ...opts, headers: { apikey: ENV.key, Authorization: `Bearer ${ENV.key}`, "Content-Type": "application/json", ...(opts.headers || {}) } });
  const t = await r.text(); let j = null; try { j = t ? JSON.parse(t) : null; } catch { /* texte brut */ }
  return { ok: r.ok, statut: r.status, corps: j };
}
function trockenApi(chemin, opts) {
  const m = (opts.method || "GET").toUpperCase();
  if (chemin.startsWith("/rest/v1/app_config")) return { ok: true, statut: 200, corps: [{ key: "read_from", value: trockenServer.schluessel }] };
  if (chemin.startsWith("/auth/v1/admin/generate_link")) {
    const b = JSON.parse(opts.body); let u = [...trockenServer.users.values()].find((x) => x.email === b.email);
    if (!u) { u = { id: crypto.randomUUID(), email: b.email, email_confirmed_at: null }; trockenServer.users.set(u.id, u); }
    return { ok: true, statut: 200, corps: { hashed_token: "trocken" + crypto.randomBytes(12).toString("hex"), action_link: SB + "/auth/v1/verify?token=x&type=" + b.type, id: u.id, email: u.email } };
  }
  const mu = /^\/auth\/v1\/admin\/users\/([^/?]+)/.exec(chemin);
  if (mu) {
    if (m === "DELETE") { const da = trockenServer.users.delete(mu[1]); return { ok: da, statut: da ? 200 : 404, corps: {} }; }
    const u = trockenServer.users.get(mu[1]); return u ? { ok: true, statut: 200, corps: { ...u } } : { ok: false, statut: 404, corps: null };
  }
  return { ok: false, statut: 404, corps: null };
}

// ---------- vite local (à sec seulement) ----------
async function viteStarten() {
  const tot = "http://127.0.0.1:9";
  const env = { ...process.env, VITE_SUPABASE_URL: tot, VITE_SUPABASE_ANON_KEY: "banc", VITE_SUPABASE_KEY: "banc",
    VITE_SUPABASE_URL_PRODUKTION: tot, VITE_SUPABASE_ANON_KEY_PRODUKTION: "banc", VITE_SUPABASE_KEY_PRODUKTION: "banc",
    VITE_SUPABASE_URL_STAGING: tot, VITE_SUPABASE_ANON_KEY_STAGING: "banc", VITE_SUPABASE_KEY_STAGING: "banc" };
  const p = spawn("npx", ["vite", "--host", "127.0.0.1", "--port", String(PORT), "--strictPort"], { cwd: ROOT, env, stdio: "ignore", detached: true });
  for (let i = 0; i < 120; i++) {
    try { const r = await fetch(BASE + "/"); if (r.ok) return p; } catch { /* pas encore */ }
    await new Promise((r) => setTimeout(r, 500));
  }
  try { process.kill(-p.pid); } catch { /* déjà parti */ }
  raus(2, "vite local ne répond pas");
}

const warte = (ms) => new Promise((r) => setTimeout(r, ms));
const befund = { schluesselAn: false, ficheId: null, einladungAm: null, analyse: null };
const versuche = [];

async function main() {
  fs.mkdirSync(SORTIE, { recursive: true });
  // ① la clé, lue au serveur (staging) — sans elle la recette ne mesure rien
  const cfg = await api("/rest/v1/app_config?key=eq.read_from&select=key,value");
  if (!TROCKEN && (cfg.statut === 401 || cfg.statut === 403)) { befund.fehler = `la clé ${KEY_NAME} est refusée (HTTP ${cfg.statut}) — il faut la clé service du staging`; return abschluss(); }
  const karte = (cfg.ok && Array.isArray(cfg.corps) && cfg.corps[0] && cfg.corps[0].value) || {};
  befund.schluesselAn = karte[SCHLUESSEL] === "an";
  befund.tokenhashSchluessel = karte[TOKENHASH_SCHLUESSEL] || "absent";
  log(`clé ${SCHLUESSEL} = ${karte[SCHLUESSEL] || "absente"} · ${TOKENHASH_SCHLUESSEL} = ${befund.tokenhashSchluessel}`);
  if (!befund.schluesselAn) return abschluss();

  const vite = TROCKEN ? await viteStarten() : null;
  const { chromium } = TROCKEN ? await import("../lib/playwright-garde.mjs") : await import("playwright");
  const browser = await chromium.launch();
  try {
    try { await parcours(browser); } catch (e) { befund.fehler = "parcours : " + String((e && e.message) || e).split("\n")[0]; }
    try { await linkPruefen(browser); } catch (e) { befund.fehler = (befund.fehler ? befund.fehler + " · " : "") + "lien : " + String((e && e.message) || e).split("\n")[0]; if (befund.kontoWeg == null) await aufraeumenKonto(); }
  } finally {
    await browser.close();
    if (vite) { try { process.kill(-vite.pid); } catch { /* déjà parti */ } }
  }
  return abschluss();
}

function kontextBauen(browser) {
  return browser.newContext({ locale: "de-DE", timezoneId: "Europe/Berlin", viewport: { width: 1440, height: 900 } }).then(async (ctx) => {
    await ctx.route("**/*", (r) => {
      const u = r.request().url();
      if (hostErlaubt(u, { base: BASE, trocken: TROCKEN })) return r.fallback();
      versuche.push(u.slice(0, 80)); return r.abort();
    });
    return ctx;
  });
}

// Les écritures de la fiche : staging = corps des requêtes app_state / rpc ; à sec = le magasin mémoire du harnais.
function schreibBeobachter(page) {
  const schnapp = [];
  if (!TROCKEN) {
    page.on("request", (q) => {
      const u = q.url(), m = q.method();
      if (!/\/rest\/v1\/(app_state|rpc\/dokument_setzen)/.test(u) || !["POST", "PATCH"].includes(m)) return;
      const fichen = fichenAus(q.postData() || "");
      if (fichen.length) schnapp.push({ am: Date.now(), fichen });
    });
    return { schnapp, bereit: Promise.resolve(), stopp: async () => {} };
  }
  // à sec : le magasin mémoire du harnais, relu DANS la page toutes les 10 ms (horloge commune : Date.now)
  const bereit = page.evaluate(async () => {   // chaque écriture d'une clé « stammdaten » du magasin, horodatée À L'INSTANT où elle est posée
    const s = await import("/src/lib/storage.js"); window.__schnapp = [];
    for (const k of Object.keys(s.MEM)) {
      if (!/stammdaten/i.test(k)) continue;
      let wert = s.MEM[k];
      Object.defineProperty(s.MEM, k, { configurable: true, enumerable: true, get: () => wert,
        set: (v) => { wert = v; try { window.__schnapp.push({ am: Date.now(), roh: JSON.stringify(v) }); } catch { /* valeur non sérialisable */ } } });
    }
  });
  return { schnapp, bereit, stopp: async () => {
    const roh = await page.evaluate(() => window.__schnapp || []);
    for (const x of roh) schnapp.push({ am: x.am, fichen: fichenAus(x.roh) });
  } };
}

async function stammdatenOeffnen(page) {
  await page.waitForFunction(() => [...document.querySelectorAll("button")].some((x) => /^Stammdaten/.test(x.textContent.trim())), null, { timeout: 60000 });
  await page.evaluate(() => { const s = [...document.querySelectorAll("button")].find((x) => /^Stammdaten/.test(x.textContent.trim())); s.click(); });
  await page.waitForSelector("table.stamm-mitarbeiter", { timeout: 60000 });
}

async function anmelden(page) {
  if (TROCKEN) {
    await page.goto(BASE + "/?dev=dispo", { waitUntil: "networkidle" });
    await page.evaluate(async (k) => { const m = await import("/src/lib/schalterKarte.js"); m.schalterLeserSetzen(() => ({ [k]: "an" })); }, SCHLUESSEL);
    await page.getByRole("button", { name: /^Administrator/ }).click();
    return;
  }
  await page.goto(BASE + "/", { waitUntil: "domcontentloaded" });
  const welt = page.locator('[data-welt="disposition"]'); if (await welt.count()) await welt.click();
  await page.fill('input[aria-label="E-Mail"]', ENV.admin);
  await page.fill('input[aria-label="Passwort"]', ENV.pw);
  await page.getByRole("button", { name: "Anmelden" }).click();
  // « Profil wählen » : l'administrateur, s'il est proposé
  await page.waitForTimeout(3000);
  const admin = page.getByRole("button", { name: /^Administrator/ });
  if (await admin.count()) await admin.first().click();
}

async function parcours(browser) {
  const ctx = await kontextBauen(browser);
  if (TROCKEN) await ctx.route(/127\.0\.0\.1:9\//, (r) => r.fulfill({ status: 400, body: "{}" }));
  const page = await ctx.newPage();
  let einladungsAntwort = null;
  page.on("response", async (r) => {
    if (/functions\/v1\/admin-accounts/.test(r.url()) && r.request().method() === "POST") {
      const b = (() => { try { return JSON.parse(r.request().postData() || "{}"); } catch { return {}; } })();
      if (b.action === "invite") einladungsAntwort = `HTTP ${r.status()}`;
    }
  });
  page.on("request", (q) => {
    if (/functions\/v1\/admin-accounts/.test(q.url()) && q.method() === "POST") {
      const b = (() => { try { return JSON.parse(q.postData() || "{}"); } catch { return {}; } })();
      if (b.action === "invite" && befund.einladungAm == null) befund.einladungAm = Date.now();
    }
  });
  await anmelden(page);
  if (TROCKEN) await page.evaluate(async () => {   // à sec : l'Edge Function simulée DANS la page — chaque appel horodaté (Date.now, horloge commune)
    const m = await import("/src/supabase.js"); const proto = Object.getPrototypeOf(m.supabase.functions); window.__invokes = [];
    proto.invoke = async function (name, opts) { const b = (opts && opts.body) || {}; window.__invokes.push({ am: Date.now(), name, action: b.action });
      return { data: b.action === "list" ? { profiles: [] } : { ok: true, delivery: "smtp_accepted" }, error: null }; };
  });
  if (TROCKEN) await page.evaluate(async () => { const k = await import("/src/lib/kontenCache.js"); for (const d of ["master", "disposition", "", "administrator"]) k.kontenMerken(d + "|live", []); });
  await stammdatenOeffnen(page);
  const vorherIds = await page.evaluate(() => [...document.querySelectorAll("tr[data-ma-id]")].map((t) => t.getAttribute("data-ma-id")));
  const beob = schreibBeobachter(page); await beob.bereit;

  // le brouillon : aucune fiche avant le nom
  await page.locator("[data-anker=verwaltung-stamm-nouveau-mitarbeiter]").click();
  await page.waitForSelector('[data-anker="stamm.ma-entwurf"] input');
  await page.keyboard.type(TEST_NAME_VORLAEUFIG, { delay: 20 });
  await page.keyboard.press("Enter");
  const zeile = await page.waitForSelector(`tr[data-ma="${TEST_NAME_VORLAEUFIG}"]`, { timeout: 30000 });
  befund.ficheId = await zeile.getAttribute("data-ma-id");
  const row = `tr[data-ma-id="${befund.ficheId}"]`;
  log("fiche créée :", befund.ficheId);

  // e-mail (quittée : écrite), Geburtstag chiffre par chiffre (locale de-DE : TT.MM.JJJJ)
  await page.fill(`${row} input[type=email]`, MAIL); await page.keyboard.press("Tab"); await warte(2500);
  await page.focus(`${row} td[data-lbl="Geburtstag"] input`); await page.keyboard.type("10101992", { delay: 80 }); await page.keyboard.press("Tab");
  await warte(2500);

  // le nom retouché SANS blur, puis « Einladen » tout de suite
  const name = page.locator(`${row} [data-anker="stamm.ma-name"] input`);
  await name.click(); await page.keyboard.press("Control+a"); await page.keyboard.type(TEST_NAME, { delay: 20 });
  const einladen = page.locator(`${row} [data-anker="master-einladen"]`);
  await einladen.waitFor({ timeout: 30000 });
  await einladen.click();
  await warte(TROCKEN ? 1500 : 8000);
  if (TROCKEN) befund.invokes = await page.evaluate(() => window.__invokes || []);
  if (TROCKEN) { const inv = await page.evaluate(() => (window.__invokes || []).find((x) => x.action === "invite")); if (inv) { befund.einladungAm = inv.am; einladungsAntwort = "à sec : appel invite simulé (" + inv.name + ")"; } }
  befund.einladungAntwort = einladungsAntwort || "aucune réponse lue";
  await beob.stopp();
  befund.analyse = schreibAnalyse(beob.schnapp, { ficheId: befund.ficheId, vorherIds, einladungAm: befund.einladungAm });

  // rechargement (à sec : le magasin est en mémoire — on quitte la vue et on revient)
  if (TROCKEN) { await page.evaluate(() => { const s = [...document.querySelectorAll("button")].find((x) => /^Wochenplan/.test(x.textContent.trim())); if (s) s.click(); }); await warte(800); }
  else await page.reload({ waitUntil: "domcontentloaded" });
  await stammdatenOeffnen(page);
  await page.waitForSelector(row, { timeout: 30000 });
  befund.nachLadenName = await page.locator(`${row} [data-anker="stamm.ma-name"] input`).inputValue();
  befund.speicherName = await speicherName(page, befund.ficheId);

  // la fin : la fiche par l'écran (×)
  await page.locator(`${row} [data-anker="verwaltung-stamm-mitarbeiter-entfernen"] button`).click();
  await bestaetigen(page);
  await warte(TROCKEN ? 800 : 4000);
  befund.ficheWeg = (await page.locator(row).count()) === 0 && (await speicherName(page, befund.ficheId)) === null;
  await ctx.close();
}

/** Le nom rangé : staging = app:stammdaten lu par la clé service ; à sec = le magasin du harnais. */
async function speicherName(page, id) {
  let fichen = [];
  if (TROCKEN) fichen = fichenAus(await page.evaluate(async () => { const s = await import("/src/lib/storage.js"); return JSON.stringify(s.MEM || {}); }));
  else { const r = await api("/rest/v1/app_state?key=like.app%3Astammdaten*&select=key,value"); fichen = fichenAus(r.corps || []); }
  const f = fichen.filter((x) => x.id === id).pop();
  return f ? f.name : null;
}

/** La boîte de confirmation de l'app (jamais une boîte du navigateur) : le bouton d'action. */
async function bestaetigen(page) {
  const d = page.locator('[role="dialog"], [role="alertdialog"]').last();
  try { await d.waitFor({ timeout: 8000 }); } catch { return; }
  const feld = d.locator("input:not([type=checkbox]):not([type=hidden])");
  if (await feld.count()) {
    const titel = (await d.locator("button[title*='Wort eingeben']").first().getAttribute("title").catch(() => "")) || "";
    const wort = (/eingeben:\s*(\S+)/.exec(titel) || [])[1] || "LÖSCHEN";
    await feld.first().fill(wort);
  }
  const knoepfe = d.locator("button");
  const n = await knoepfe.count();
  for (let i = n - 1; i >= 0; i--) {
    const t = (await knoepfe.nth(i).textContent() || "").trim();
    if (/^(Abbrechen|Nein|Zurück)$/i.test(t)) continue;
    await knoepfe.nth(i).click(); return;
  }
}

async function linkPruefen(browser) {
  // le lien que le serveur enverrait : generate_link (invite ; repli recovery si le compte est déjà là)
  let typ = "invite";
  let g = await api("/auth/v1/admin/generate_link", { method: "POST", body: JSON.stringify({ type: "invite", email: MAIL, redirect_to: BASE }) });
  if (!g.ok) { typ = "recovery"; g = await api("/auth/v1/admin/generate_link", { method: "POST", body: JSON.stringify({ type: "recovery", email: MAIL, redirect_to: BASE }) }); }
  const c = g.corps || {};
  const hashed = c.hashed_token || (c.properties && c.properties.hashed_token);
  const userId = c.id || (c.user && c.user.id);
  befund.kontoId = userId || null;
  if (!g.ok || !hashed) { befund.linkDetail = `generate_link : HTTP ${g.statut}`; return aufraeumenKonto(); }
  const url = einladungsLink({ tokenLink: true, actionLink: c.action_link || "", hashedToken: hashed, redirectTo: BASE, typ });
  const vorher = await api(`/auth/v1/admin/users/${userId}`);
  const verify = [];
  const oeffnen = async () => {
    const ctx = await kontextBauen(browser);
    if (TROCKEN) {
      await ctx.route(/127\.0\.0\.1:9\//, (r) => r.fulfill({ status: 400, body: "{}" }));   // d'abord : Playwright donne la main à la DERNIÈRE route posée
      await ctx.route(/127\.0\.0\.1:9\/auth\/v1\/verify/, async (r) => {
        const b = (() => { try { return JSON.parse(r.request().postData() || "{}"); } catch { return {}; } })();
        trockenServer.verify.push(b); const u = trockenServer.users.get(userId); if (u) u.email_confirmed_at = new Date().toISOString();
        await r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ access_token: "a.b.c", token_type: "bearer", expires_in: 3600, refresh_token: "r", user: { id: userId, email: MAIL, aud: "authenticated" } }) });
      });
      await ctx.route(/127\.0\.0\.1:9\/auth\/v1\/(user|logout)/, (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ id: userId, email: MAIL, aud: "authenticated" }) }));
    }
    const p = await ctx.newPage();
    p.on("request", (q) => { if (/\/auth\/v1\/verify/.test(q.url()) && q.method() === "POST") verify.push(q.postData() || ""); });
    await p.goto(url, { waitUntil: "domcontentloaded" });
    return { ctx, p };
  };
  // ① deux ouvertures (le scanner de la messagerie, puis la personne) : rien n'est échangé
  const a = await oeffnen(); await warte(TROCKEN ? 2000 : 5000); await a.ctx.close();
  const b = await oeffnen();
  await b.p.waitForSelector('input[aria-label="Neues Passwort"]', { timeout: 30000 }).catch(() => {});
  befund.linkLadenOhneVerify = verify.length === 0 && (await b.p.locator('input[aria-label="Neues Passwort"]').count()) === 1;
  befund.linkDetail = `type ${typ} · formulaire ${await b.p.locator('input[aria-label="Neues Passwort"]').count() ? "présent" : "ABSENT"} · échanges au chargement : ${verify.length}`;
  // ② la personne pose son mot de passe : un seul échange, compte confirmé
  if (befund.linkLadenOhneVerify) {
    await b.p.fill('input[aria-label="Neues Passwort"]', PASSWORT_NEU);
    await b.p.fill('input[aria-label="Passwort wiederholen"]', PASSWORT_NEU);
    await b.p.getByRole("button", { name: "Speichern" }).click();
    await warte(TROCKEN ? 1500 : 6000);
    const nachher = await api(`/auth/v1/admin/users/${userId}`);
    const hash = verify.map((v) => { try { return JSON.parse(v).token_hash; } catch { return null; } });
    const bestaetigt = !!(nachher.corps && (nachher.corps.email_confirmed_at || nachher.corps.confirmed_at));
    befund.linkVerifyOk = verify.length === 1 && hash[0] === hashed && bestaetigt;
    befund.linkVerifyDetail = `échanges : ${verify.length} · jeton du lien : ${hash[0] === hashed ? "oui" : "non"} · confirmé avant : ${!!(vorher.corps && (vorher.corps.email_confirmed_at || vorher.corps.confirmed_at))} · après : ${bestaetigt}`;
  }
  await b.ctx.close();
  return aufraeumenKonto();
}

async function aufraeumenKonto() {
  const id = befund.kontoId;
  if (!id) { befund.kontoWeg = false; befund.kontoDetail = "compte de test introuvable"; return; }
  const d = await api(`/auth/v1/admin/users/${id}`, { method: "DELETE" });
  if (!TROCKEN) await api(`/rest/v1/profiles?id=eq.${id}`, { method: "DELETE" });
  const nachher = await api(`/auth/v1/admin/users/${id}`);
  befund.kontoWeg = nachher.statut === 404;
  befund.kontoDetail = `suppression HTTP ${d.statut} · relu HTTP ${nachher.statut}`;
}

function abschluss() {
  const u = urteil(befund);
  if (befund.fehler) u.faelle.push({ pruefung: "Ablauf ohne Fehler", ok: false, detail: befund.fehler }), u.gruen = false;
  if (versuche.length) u.faelle.push({ pruefung: "kein anderes Hôte als staging", ok: false, detail: versuche.slice(0, 5).join(" · ") }), u.gruen = false;
  const aus = { stempel: STEMPEL, modus: TROCKEN ? "trocken" : "staging", basis: BASE, testMail: MAIL, befund, urteil: u };
  fs.writeFileSync(path.join(SORTIE, "ergebnis.json"), maskieren(JSON.stringify(aus, null, 1), GEHEIM));
  fs.writeFileSync(path.join(SORTIE, "tabelle.md"), maskieren(tabelle(u), GEHEIM) + "\n");
  log(tabelle(u));
  log(`→ ${u.gruen ? "GRÜN" : "ROT"} · ${SORTIE}`);
  process.exitCode = u.gruen ? 0 : 1;
}

main().catch((e) => { console.error(maskieren(String((e && e.stack) || e), GEHEIM)); process.exitCode = 1; });
