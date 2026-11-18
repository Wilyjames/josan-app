// ============================================================
//  18.11.2026 · LOHN — HARNAIS D'ÉCRAN de la garde de mois clos (lohn:monat_zu_conf2_durchfuehrung_1118 ;
//  migrations 20261118140000, 140500, 140600). Forme fixée par M6 (13:28Z, GO 15:24Z) + conditions M3.
//
//  CE QUE LE HARNAIS PROUVE : un refus du serveur est LISIBLE à l'écran et l'app n'affiche pas de fausse réussite.
//  La preuve serveur reste les bancs src/__tests__/lohn-1117/monat-zu-*-pglite.test.js.
//
//  LA FRONTIÈRE. Le monde de dev (`?dev=`) écrit en mémoire (DEMO) : aucun refus ne peut y naître. Le harnais charge
//  le monde, en prend une copie, puis met la page en MODE ÉQUIPE : `window.storage` (la porte storage → REST de
//  src/supabase.js) est remplacée par une porte factice qui sert la copie en lecture et ENVOIE CHAQUE ÉCRITURE À NODE.
//  Node l'écrit dans le VRAI SERVEUR, PGlite (toutes les migrations du dépôt, droits de prod, clé AN, session de
//  compte Dispo) ; la réponse du serveur (succès, ou 42501 et son texte exact) revient telle quelle à l'app.
//  Tout le reste est le vrai chemin de l'app : écran, geste, repository, sSet, toast, rendu.
//  Clés jugées par le serveur : state:conf2, state:durchfuehrung (celles que la garde couvre) ; les autres écritures
//  d'un geste (journal, sidecars) sont acceptées par la porte et listées dans le JSON.
//
//  LE SCÉNARIO D'UN REFUS SERVEUR : l'écran croit octobre OUVERT (sa copie de state:monatsabschluss est périmée —
//  un autre poste vient de le clore), le serveur le sait CLOS. C'est le seul cas où la garde serveur parle : quand
//  l'écran sait le mois clos, sa propre garde refuse avant le réseau (relevé à part, « client »).
//
//  ÉCRANS : E1 Bestätigung stellvertretend (Bestätigungen) · E2 Durchführung (Durchführung › Zeiterfassung) ·
//  E3 Bestätigung du MA (app Mitarbeiter) · E4 approbation d'absence (Anträge) — conditions M3.
//  CAS : 2 geste en octobre clos → toast au texte exact, l'écran revient à l'état d'avant (pas de valeur fantôme) ;
//        3 octobre rouvert → le même geste réussit, sans toast d'erreur ; 4 un geste de novembre (réécriture
//        identique d'octobre) → pas de refus ; mutant (--mutant) : sur 2, la porte répond 200 → le cas doit ROUGIR.
//
//  DEV LOCAL SEULEMENT : vite lancé ici sur 127.0.0.1, VITE_SUPABASE_* vidées ; TOUTE requête vers un autre hôte est
//  bloquée et rend le cas ROUGE. Données INVENTÉES (monde de dev). Sortie HORS du dépôt :
//  <sortie>/resultats.json et <sortie>/png/<écran>-<cas>-<taille>.png (clair).
//  Code 0 = vert ; 1 = au moins un critère rouge ; 2 = usage / garde.
//  Usage : node scripts/recette/monat-zu-ecran.mjs [--sortie <dossier>] [--port 5243] [--ecrans E1,E2,E3,E4] [--mutant]
// ============================================================
import { chromium } from "../lib/playwright-garde.mjs";
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { basisAufbauen, KONTEN } from "../../src/__tests__/droits-fuites/_basis.js";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const STAMP = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
const MUTANT = args.includes("--mutant");
const SORTIE = path.resolve(opt("--sortie", path.join("/tmp", "recette-monat-zu", STAMP + (MUTANT ? "-mutant" : ""))));
const PORT = Number(opt("--port", 5243));
const BASE = `http://127.0.0.1:${PORT}`;
const ECRANS = opt("--ecrans", "E1,E2,E3,E4").split(",");
const HOTES_OK = new Set(["127.0.0.1", "localhost"]);
const SCHALTER = "lohn:monat_zu_conf2_durchfuehrung_1118";
const TEXTE = "Monat 2026-10 ist abgeschlossen — zuerst den Monat wieder öffnen";
const GARDE_KEYS = new Set(["state:conf2", "state:durchfuehrung"]);
const TAILLES = [[390, 844], [1280, 900]];
const JOUR_OKT = "2026-10-30T09:00:00+01:00", JOUR_NOV = "2026-11-06T18:00:00+01:00";   // vendredi 30.10 (octobre) ; vendredi 06.11 (novembre) — une Schicht se constate à partir de son jour
const rel = path.relative(ROOT, SORTIE);
if (!rel.startsWith("..") && !path.isAbsolute(rel)) { console.error(`GARDE : la sortie ${SORTIE} est dans le dépôt.`); process.exit(2); }
fs.mkdirSync(path.join(SORTIE, "png"), { recursive: true });

// ---------- serveur de dev local, sans Supabase ----------
const env = { ...process.env };
for (const k of Object.keys(env)) if (k.startsWith("VITE_SUPABASE")) env[k] = "";
if (await fetch(`${BASE}/`).then(() => true, () => false)) { console.error(`GARDE : le port ${PORT} répond déjà.`); process.exit(2); }
let vite = spawn(path.join(ROOT, "node_modules", ".bin", "vite"), ["--port", String(PORT), "--host", "127.0.0.1", "--strictPort"], { cwd: ROOT, stdio: "ignore", env, detached: true });
const viteStop = () => { if (!vite) return; try { process.kill(-vite.pid, "SIGTERM"); } catch { /* déjà parti */ } vite = null; };
process.on("exit", viteStop);
let pret = false;
for (let i = 0; i < 240; i++) { try { if ((await fetch(BASE + "/")).ok) { pret = true; break; } } catch { /* pas encore */ } await new Promise((r) => setTimeout(r, 500)); }
if (!pret) { console.error("serveur local injoignable"); process.exit(2); }

// ---------- le vrai serveur, dans PGlite (toutes les migrations, clé AN) ----------
const db = await basisAufbauen();
await db.exec(`insert into public.app_config (key, value) values ('read_from', '{"${SCHALTER}": "an"}'::jsonb)
  on conflict (key) do update set value = public.app_config.value || '{"${SCHALTER}": "an"}'::jsonb`);
async function serverSaen(werte, oktober) {   // l'état du serveur au début d'un cas : la copie du monde + le mois d'octobre
  for (const [k, v] of Object.entries(werte)) if (GARDE_KEYS.has(k) || k.startsWith("plan:week:") || k === "app:stammdaten")
    await db.query("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = 1", [k, JSON.stringify(v)]);
  await db.query("insert into public.app_state (key, value, version) values ('state:monatsabschluss', $1, 1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify({ "2026-10": oktober === "geschlossen" ? { status: "geschlossen", geschlossenAm: "2026-11-01T08:00:00.000Z", von: "Erfunden" } : { status: "offen" } })]);
}
const MA13 = "00000000-0000-4000-8000-0000000000e3";
await db.query("insert into auth.users (id, email) values ($1, 'recette-ma13@example.test')", [MA13]);
await db.query("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'recette-ma13@example.test', 'mitarbeiter', 'ma-13', 'MA-13')", [MA13]);
async function serverSchreibenMa(key, json) {   // la porte du Mitarbeiter (app_state_eigen_schreiben), session MA-13
  const v = (await db.query("select version from public.app_state where key = $1", [key])).rows[0];
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: MA13, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = await db.query("select public.app_state_eigen_schreiben($1, $2, $3) r", [key, json, v ? v.version : null]);
    await db.exec("commit");
    return { ok: true, version: r.rows[0] && r.rows[0].r ? r.rows[0].r.version : null };
  } catch (e) {
    await db.exec("rollback").catch(() => {});
    return { fehler: { code: e.code || null, message: String(e.message || e) } };
  }
}
async function serverSchreiben(wer, key, json) {
  if (wer === "ma13") return serverSchreibenMa(key, json);   // une écriture de compte (claims, role authenticated) ; la réponse exacte du serveur
  const k = KONTEN[wer];
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: k.sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = await db.query("update public.app_state set value = $2, version = version + 1 where key = $1 returning version", [key, json]);
    await db.exec("commit");
    return { ok: true, version: r.rows[0] ? r.rows[0].version : null };
  } catch (e) {
    await db.exec("rollback").catch(() => {});
    return { fehler: { code: e.code || null, message: String(e.message || e) } };
  }
}
const serverWert = async (key) => { const r = (await db.query("select value from public.app_state where key = $1", [key])).rows[0]; return r ? JSON.parse(r.value) : null; };

// ---------- navigateur ----------
const browser = await chromium.launch();
async function seite([w, h], url, uhr) {
  const tel = w < 600;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, timezoneId: "Europe/Berlin", locale: "de-DE", serviceWorkers: "block", hasTouch: tel, isMobile: tel });
  const etat = { console: [], reseau: [], module: {}, ecritures: [] };
  await ctx.route("**/*", (route) => {
    const u = new URL(route.request().url());
    if (u.protocol === "data:" || u.protocol === "blob:" || HOTES_OK.has(u.hostname)) return route.continue();
    etat.reseau.push(`${u.protocol}//${u.hostname}`); return route.abort("blockedbyclient");
  });
  const pa = await ctx.newPage();
  pa.on("request", (r) => { const m = /\/src\/(lib\/storage|lib\/woche|data\/queryClient)\.js/.exec(r.url()); if (m) etat.module[m[1]] = r.url(); });
  pa.on("console", (m) => { if (m.type() === "error") etat.console.push(m.text().replace(/\s+/g, " ").slice(0, 200)); });
  pa.on("pageerror", (e) => etat.console.push("exception : " + String(e && e.message || e).slice(0, 200)));
  //  la porte : chaque écriture passe par Node (mode fixé par cas : « serveur » ou « 200 » pour le mutant)
  etat.porte = { mode: "serveur", wer: "master" };
  await pa.exposeFunction("__frontiere", async (key, json) => {
    const e = { key, garde: GARDE_KEYS.has(key) };
    let a;
    if (!e.garde || etat.porte.mode === "200") a = { ok: true };
    else a = await serverSchreiben(etat.porte.wer, key, typeof json === "string" ? json : JSON.stringify(json));
    e.antwort = a.fehler ? `${a.fehler.code} ${a.fehler.message}` : "200";
    if (e.garde) { try { const alt = etat.basis && etat.basis[key] || {}; const neu = JSON.parse(typeof json === "string" ? json : JSON.stringify(json)); e.geaendert = Object.keys({ ...alt, ...neu }).filter((q) => JSON.stringify(alt[q]) !== JSON.stringify(neu[q])).slice(0, 6); } catch { e.geaendert = "?"; } }
    etat.ecritures.push(e);
    return a;
  });
  await pa.clock.setFixedTime(new Date(uhr));
  await pa.goto(BASE + url, { waitUntil: "domcontentloaded" });
  return { ctx, pa, etat };
}
//  La page passe en mode équipe : copie du monde (patchée), porte factice, DEMO coupé, caches de l'app invalidés.
async function teamModus(pa, etat, patch) {
  return pa.evaluate(async ({ M, patch }) => {
    const S = await import(M["lib/storage"]);
    const snap = JSON.parse(JSON.stringify(S.MEM));
    // eslint-disable-next-line no-new-func
    if (patch) new Function("snap", patch)(snap);
    const daten = new Map(Object.entries(snap).map(([k, v]) => [k, { value: JSON.stringify(v), version: 1 }]));
    const zeile = (k) => (daten.has(k) ? { value: daten.get(k).value, version: daten.get(k).version, am: null, da: true } : null);
    window.storage = {
      VIELE_MAX: 60,
      kontoId: () => "dev-konto-recette",
      subscribe: () => () => {},
      async get(k) { return zeile(k); },
      async getViele(ks) { const o = {}; for (const k of ks) { const z = zeile(k); if (z) o[k] = z; } return o; },
      async getPraefix(p) { const zeilen = [...daten.keys()].filter((k) => k.startsWith(p)).map((k) => ({ key: k, ...zeile(k) })); return { zeilen, abgeschnitten: false, gelesen: zeilen.length, letzter: null }; },
      async set(k, json) {
        const a = await window.__frontiere(k, json);
        if (a && a.fehler) throw Object.assign(new Error(a.fehler.message), { code: a.fehler.code, status: 403 });
        const v = (daten.get(k) ? daten.get(k).version : 0) + 1;
        daten.set(k, { value: typeof json === "string" ? json : JSON.stringify(json), version: v });
        return { version: v };
      },
    };
    S.setDemo(false);
    try { const Q = await import(M["data/queryClient"]); await Q.queryClient.invalidateQueries(); } catch { /* pas de cache */ }
    document.dispatchEvent(new Event("visibilitychange"));   // l'app relit tout (toutTick « sichtbar ») — par la porte factice
    return snap;
  }, { M: etat.module, patch });
}
const texte = async (pa) => (await pa.locator("body").innerText().catch(() => "")).replace(/\s+/g, " ");
const aller = async (pa, view) => { await pa.locator(`[data-view="${view}"]`).first().evaluate((e) => e.click()); await pa.waitForTimeout(1500); };

const out = { mutant: MUTANT, jours: [JOUR_OKT, JOUR_NOV], texteAttendu: TEXTE, ecrans: {} };
let rot = 0;
function fall(ecran, cas, taille) { const k = `${cas}-${taille}`; (out.ecrans[ecran] ||= {})[k] = { rot: [] }; return out.ecrans[ecran][k]; }
const nein = (f, grund) => { f.rot.push(grund); rot++; };
function hygiene(f, etat) {
  if (etat.console.length) nein(f, "console : " + etat.console.slice(0, 3).join(" | "));
  if (etat.reseau.length) nein(f, "réseau hors 127.0.0.1 : " + [...new Set(etat.reseau)].join(", "));
}

// ============================================================
//  E2 — Durchführung › Zeiterfassung (Dispo, profil Administrator)
// ============================================================
async function dispoOeffnen(t, uhr) {
  const s = await seite(t, "/?dev=dispo", uhr);
  await s.pa.getByText("Profil wählen").first().waitFor({ timeout: 180000 });
  await s.pa.getByText("Administrator", { exact: true }).first().click();
  await s.pa.waitForSelector('[data-view="durchfuehrung"]', { timeout: 60000, state: "attached" });
  await s.pa.waitForTimeout(2500);
  return s;
}
async function e2(cas, t) {
  const f = fall("E2", cas, t[0]);
  const { ctx, pa, etat } = await dispoOeffnen(t, cas === "4" ? JOUR_NOV : JOUR_OKT);
  const snap = await teamModus(pa, etat, null); etat.basis = snap;
  await serverSaen(snap, cas === "3" ? "offen" : "geschlossen");
  etat.porte.mode = MUTANT && cas === "2" ? "200" : "serveur";
  await aller(pa, "durchfuehrung");
  await pa.locator('[data-anker="df-volet-zeit"]').first().evaluate((e) => e.click());
  await pa.waitForTimeout(1500);
  //  une ligne d'octobre (cas 2, 3) ou de novembre (cas 4), contrôle Durchführung actif
  const zeilen = pa.locator('[data-anker="ze-zeile"]');
  const n = await zeilen.count();
  let ziel = null, info = null;
  for (let i = 0; i < n && !ziel; i++) {
    const z = zeilen.nth(i); const tx = (await z.innerText()).replace(/\s+/g, " ");
    const wahl = z.locator('[data-anker="ze-durch-wahl"]');
    if (!(await wahl.count()) || await wahl.first().isDisabled()) continue;
    //  le jour de la ligne : l'en-tête de date (JJ.MM.AAAA) qui la précède dans sa carte
    const tag = await z.evaluate((el) => { const re = /\b(\d\d)\.(\d\d)\.(\d{4})\b/; let n = el;
      for (let up = 0; up < 6 && n; up++, n = n.parentElement) { let p = n.previousElementSibling;
        while (p) { const m = re.exec(p.innerText || ""); if (m && !p.querySelector('[data-anker="ze-zeile"]')) return `${m[3]}-${m[2]}-${m[1]}`; p = p.previousElementSibling; } }
      return null; });
    const passt = tag && (cas === "4" ? tag >= "2026-11-02" && tag <= "2026-11-06" : tag >= "2026-10-01" && tag <= "2026-10-30");
    if (!passt) continue;
    ziel = z; info = tag + " · " + tx.slice(0, 100);
  }
  f.zeile = info;
  if (!ziel) f.zeilen = await Promise.all([...Array(n).keys()].map(async (i) => { const z = zeilen.nth(i); const w = z.locator('[data-anker="ze-durch-wahl"]'); return (await z.innerText()).replace(/\s+/g, " ").slice(0, 140) + " | wahl=" + (await w.count()) + (await w.count() ? " dis=" + (await w.first().isDisabled()) + " title=" + (await w.first().getAttribute("title")) : ""); }));
  if (!ziel) { nein(f, `aucune ligne ${cas === "4" ? "de novembre" : "d'octobre"} avec le contrôle Durchführung (${n} lignes)`); hygiene(f, etat); await ctx.close(); return; }
  const chip = ziel.locator('[data-anker="ze-chip-durchfuehrung"]').first();
  const vorher = (await chip.innerText()).trim();
  const serverVorher = JSON.stringify(await serverWert("state:durchfuehrung"));
  const neu = /Durchgeführt/.test(vorher) ? /nicht durchgeführt/i : /^Durchgeführt$/;
  await ziel.locator('[data-anker="ze-durch-wahl"]').first().click();
  const opt = pa.locator('[role="option"]').filter({ hasText: neu }).first();
  if (!(await opt.count())) { nein(f, "option introuvable"); hygiene(f, etat); await ctx.close(); return; }
  await opt.click();
  await pa.waitForTimeout(2500);
  const tx = await texte(pa);
  f.vorher = vorher; f.ecritures = etat.ecritures.map((e) => `${e.key} → ${e.antwort.slice(0, 90)}${e.geaendert ? " · cases " + JSON.stringify(e.geaendert) : ""}`);
  f.nachher = (await chip.innerText().catch(() => "?")).trim();
  f.toast = tx.includes(TEXTE);
  f.serverGeaendert = JSON.stringify(await serverWert("state:durchfuehrung")) !== serverVorher;
  await ziel.scrollIntoViewIfNeeded().catch(() => {});
  await pa.screenshot({ path: path.join(SORTIE, "png", `E2-${cas}-${t[0]}.png`), fullPage: false });
  const garde = etat.ecritures.filter((e) => e.garde);
  if (!garde.length) nein(f, "aucune écriture de state:durchfuehrung n'a atteint la porte");
  if (cas === "2") {
    if (!f.toast) nein(f, "cas 2 : le texte exact du refus n'est pas à l'écran");
    if (f.nachher !== vorher) nein(f, `cas 2 : valeur fantôme — avant « ${vorher} », après « ${f.nachher} »`);
    if (f.serverGeaendert) nein(f, "cas 2 : le serveur a changé");
  } else {
    if (f.toast) nein(f, `cas ${cas} : le refus est affiché`);
    if (/noch nicht stattgefunden|Keine Berechtigung|nicht gespeichert/i.test(tx)) nein(f, `cas ${cas} : un autre refus est affiché`);
    if (garde.some((e) => e.antwort !== "200")) nein(f, `cas ${cas} : le serveur a refusé`);
    if (f.nachher === vorher) nein(f, `cas ${cas} : la valeur n'a pas changé à l'écran`);
    if (!f.serverGeaendert) nein(f, `cas ${cas} : le serveur n'a rien reçu`);
  }
  hygiene(f, etat);
  await ctx.close();
}

// ============================================================
//  E1 — Bestätigung stellvertretend (Bestätigungen, profil Administrator) : ✓ d'UNE Schicht au nom du MA
// ============================================================
async function e1(cas, t) {
  const f = fall("E1", cas, t[0]);
  const { ctx, pa, etat } = await dispoOeffnen(t, cas === "4" ? JOUR_NOV : JOUR_OKT);
  const snap = await teamModus(pa, etat, null); etat.basis = snap;
  await serverSaen(snap, cas === "3" ? "offen" : "geschlossen");
  etat.porte.mode = MUTANT && cas === "2" ? "200" : "serveur";
  await aller(pa, "unbest");
  await pa.waitForTimeout(1500);
  //  le libellé d'une Schicht ne porte que le jour de semaine : la date vient de la semaine affichée (« KW nn · JJ.MM-… »)
  const wk = /(\d\d)\.(\d\d)-\d\d\.\d\d\.(\d\d)/.exec(await texte(pa));
  const montag = wk ? new Date(Date.UTC(2000 + Number(wk[3]), Number(wk[2]) - 1, Number(wk[1]))) : null;
  f.woche = wk ? wk[0] : null;
  const WT = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
  const passt = (tx) => { const m = /^\s*(Mo|Di|Mi|Do|Fr|Sa|So)\b/.exec(tx); if (!m || !montag) return false;
    const iso = new Date(montag.getTime() + WT.indexOf(m[1]) * 864e5).toISOString().slice(0, 10);
    return cas === "4" ? iso >= "2026-11-02" && iso <= "2026-11-06" : iso >= "2026-10-01" && iso <= "2026-10-30"; };
  const knoepfe = pa.locator('[data-anker="einsatzleiter-unbest-rueckmeldung-erfassen"]:not([disabled])');
  const nk = await knoepfe.count();
  let zeile = null;
  for (let i = 0; i < nk && !zeile; i++) {
    await knoepfe.nth(i).click(); await pa.waitForTimeout(600);
    const reihen = pa.locator(".ub-erf-s");
    const nr = await reihen.count();
    for (let j = 0; j < nr && !zeile; j++) {
      const r = reihen.nth(j); const tx = (await r.innerText()).replace(/\s+/g, " ");
      if (passt(tx) && await r.locator("button.bst-ok.mini").count()) zeile = r;
    }
    if (!zeile) { await knoepfe.nth(i).click().catch(() => {}); await pa.waitForTimeout(300); }
  }
  if (!zeile) { nein(f, `aucune Schicht ${cas === "4" ? "de novembre" : "d'octobre"} à confirmer (${nk} personnes)`); hygiene(f, etat); await ctx.close(); return; }
  f.schicht = (await zeile.innerText()).replace(/\s+/g, " ").slice(0, 120);
  const pill = zeile.locator(".bst-pill").first();
  const vorher = (await pill.innerText()).trim();
  const serverVorher = JSON.stringify(await serverWert("state:conf2"));
  await pa.locator('.ub-erf-s').first().locator('xpath=ancestor::*[.//*[@aria-label="Grund"]][1]').locator('[aria-label="Grund"]').first().fill("Recette erfunden");
  await pa.waitForTimeout(300);
  await zeile.locator("button.bst-ok.mini").first().click();
  await pa.waitForTimeout(3000);
  const tx = await texte(pa);
  f.vorher = vorher;
  f.nachher = (await pill.innerText().catch(() => "(ligne disparue)")).trim();
  f.ecritures = etat.ecritures.map((e) => `${e.key} → ${e.antwort.slice(0, 90)}${e.geaendert ? " · cases " + JSON.stringify(e.geaendert) : ""}`);
  f.toast = tx.includes(TEXTE);
  f.serverGeaendert = JSON.stringify(await serverWert("state:conf2")) !== serverVorher;
  await zeile.scrollIntoViewIfNeeded().catch(() => {});
  await pa.screenshot({ path: path.join(SORTIE, "png", `E1-${cas}-${t[0]}.png`) });
  if (!etat.ecritures.some((e) => e.key === "state:conf2")) nein(f, "aucune écriture de state:conf2 n'a atteint la porte");
  if (cas === "2") {
    if (!f.toast) nein(f, "cas 2 : le texte exact du refus n'est pas à l'écran");
    if (f.nachher !== vorher) nein(f, `cas 2 : valeur fantôme — avant « ${vorher} », après « ${f.nachher} »`);
    if (f.serverGeaendert) nein(f, "cas 2 : le serveur a changé");
    f.restVorher = etat.ecritures.filter((e) => e.key === "state:warueck").map((e) => e.antwort);   // écrite AVANT conf2 (constat, voir le rendu)
  } else {
    if (f.toast) nein(f, `cas ${cas} : le refus est affiché`);
    if (/Keine Berechtigung|nicht gespeichert|abgeschlossen/i.test(tx.replace(/Monat abschließen/g, ""))) nein(f, `cas ${cas} : un autre refus est affiché`);
    if (!f.serverGeaendert) nein(f, `cas ${cas} : le serveur n'a rien reçu`);
    if (f.nachher === vorher) nein(f, `cas ${cas} : l'état de la Schicht n'a pas changé à l'écran`);
  }
  hygiene(f, etat);
  await ctx.close();
}

// ============================================================
//  E3 — Bestätigung du Mitarbeiter (app MA, MA-13 du monde palette) : « Bestätigen » sur sa Schicht
// ============================================================
//  LE SERVEUR JUGE « vorbei » À SON HEURE (PGlite : l'heure réelle), pas à celle de la page. Pour un Mitarbeiter, une
//  Schicht d'octobre est TOUJOURS passée quand octobre se clôt : la règle serveur existante « Die Schicht ist vorbei —
//  nachträglich bestätigt nur die Einsatzleitung. » refuse AVANT la garde de mois clos. Cas 2 : ce refus doit être
//  lisible, sans valeur fantôme ; cas 3 : sans objet pour un MA (l'écran ne peut pas réussir sur une Schicht passée) ;
//  cas 4 : NON JOUÉ à l'écran (voir la boucle) — le monde palette n'offre aucune Schicht après le jour réel du serveur.
const JOUR_MA = { "2": "2026-10-30T05:00:00+01:00", "4": "2026-11-18T05:00:00+01:00" };
const TEXTE_VORBEI = "Die Schicht ist vorbei — nachträglich bestätigt nur die Einsatzleitung.";
async function e3(cas, t) {
  const f = fall("E3", cas, t[0]);
  const { ctx, pa, etat } = await seite(t, "/?dev=ma&welt=palette&mid=ma-13", JOUR_MA[cas]);
  await pa.waitForSelector('[data-anker="ma-tabbar"]', { timeout: 180000 });
  await pa.waitForTimeout(2500);
  //  le monde palette a déjà confirmé toutes les Schichten d'octobre de MA-13 : celle du vendredi 30.10 (b0:t4) redevient
  //  « offen » dans la copie du monde (client ET serveur partent de la même copie)
  const PATCH = `const w = snap["state:conf2"] && snap["state:conf2"]["26.10-01.11.26_ma-13"]; if (w && w.schichten) delete w.schichten["b0:t4:p0"];`;
  if (cas === "4") {   // KW47 : la Schicht du lundi de MA-13 copiée au jeudi 19.11 (après le jour réel du serveur), sans réponse
    f.ajout = await pa.evaluate(async (M) => {
      const S = await import(M["lib/storage"]); const W = await import(M["lib/woche"]);
      const k = "plan:week:16.11-22.11.26"; const roh = S.MEM[k]; if (!roh) return "semaine KW47 absente";
      const w = W.unpackWeek ? W.unpackWeek(JSON.parse(JSON.stringify(roh))) : JSON.parse(JSON.stringify(roh));
      for (const b of w.blocks || []) for (const z of b.pers || []) {
        if (z && z.perDay && z.perDay[0] && /MA-13/.test(JSON.stringify(z.perDay[0])) && !(z.perDay[3] && z.perDay[3].gemeldet)) {
          z.perDay[3] = JSON.parse(JSON.stringify(z.perDay[0])); b.days[3] = { ...(b.days[0] || {}), sid: "recette-do-" + Math.random().toString(36).slice(2, 8) };
          if (b.titles) b.titles[3] = b.titles[0];
          S.MEM[k] = W.packWeek ? W.packWeek(w) : w; return "ok"; } }
      return "MA-13 sans Schicht le lundi en KW47";
    }, etat.module);
  }
  const snap = await teamModus(pa, etat, PATCH); etat.basis = snap;
  await serverSaen(snap, cas === "3" ? "offen" : "geschlossen");
  etat.porte = { mode: MUTANT && cas === "2" ? "200" : "serveur", wer: "ma13" };
  await pa.waitForTimeout(2500);
  let karte = pa.locator("#mcard-0-4");
  if (cas === "4") {   // KW47 : la première Schicht à confirmer d'un jour APRÈS mercredi 18.11 (jeudi = tag 3)
    const ids = await pa.locator(".mx-sc", { has: pa.locator("button.mx-sa.ok:not([disabled])") }).evaluateAll((els) => els.map((e) => e.id));
    const id = ids.find((x) => Number(String(x).split("-")[2]) >= 3);
    f.kandidaten = ids;
    karte = pa.locator(id ? "#" + id : "#kein-kandidat");
  }
  const knopf = karte.locator("button.mx-sa.ok");
  if (!(await knopf.count())) { nein(f, `pas de « Bestätigen » sur la Schicht visée (${cas === "4" ? "novembre" : "vendredi 30.10"})`);
    f.karten = await pa.locator(".mx-sc").evaluateAll((els) => els.slice(0, 8).map((e) => e.id + " | " + (e.innerText || "").replace(/\s+/g, " ").slice(0, 80))); hygiene(f, etat); await ctx.close(); return; }
  f.karte = await karte.getAttribute("id");
  const vorher = (await karte.innerText()).replace(/\s+/g, " ").slice(0, 90);
  const serverVorher = JSON.stringify(await serverWert("state:conf2"));
  await knopf.first().click();
  await pa.waitForTimeout(3000);
  const tx = await texte(pa);
  const nachher = (await karte.innerText().catch(() => "(carte disparue)")).replace(/\s+/g, " ").slice(0, 90);
  f.vorher = vorher; f.nachher = nachher;
  f.ecritures = etat.ecritures.map((e) => `${e.key} → ${e.antwort.slice(0, 90)}${e.geaendert ? " · cases " + JSON.stringify(e.geaendert) : ""}`);
  f.toast = tx.includes(TEXTE);
  f.serverGeaendert = JSON.stringify(await serverWert("state:conf2")) !== serverVorher;
  await karte.scrollIntoViewIfNeeded().catch(() => {});
  await pa.screenshot({ path: path.join(SORTIE, "png", `E3-${cas}-${t[0]}.png`) });
  if (!etat.ecritures.some((e) => e.key === "state:conf2")) nein(f, "aucune écriture de state:conf2 n'a atteint la porte");
  const bestaetigt = (x) => /bestätigt/i.test(x) && !/zu bestätigen/i.test(x);
  if (cas === "2") {
    f.texteServeur = (etat.ecritures.find((e) => e.key === "state:conf2") || {}).antwort || null;
    f.toastVorbei = tx.includes(TEXTE_VORBEI);
    if (!f.toastVorbei && !f.toast) nein(f, "cas 2 : le texte exact du refus du serveur n'est pas à l'écran");
    if (bestaetigt(nachher)) nein(f, `cas 2 : valeur fantôme — la carte dit « bestätigt » (${nachher})`);
    if (f.serverGeaendert) nein(f, "cas 2 : le serveur a changé");
  } else {
    if (f.toast) nein(f, `cas ${cas} : le refus est affiché`);
    if (/Keine Berechtigung|nicht gespeichert|vorbei —/i.test(tx)) nein(f, `cas ${cas} : un autre refus est affiché`);
    if (!f.serverGeaendert) nein(f, `cas ${cas} : le serveur n'a rien reçu`);
    if (!bestaetigt(nachher)) nein(f, `cas ${cas} : la carte n'est pas passée à « bestätigt » (${nachher})`);
  }
  hygiene(f, etat);
  await ctx.close();
}

// ============================================================
//  E4 — approbation d'absence (Anträge, profil Administrator) — conditions M3. La garde de mois clos des Anträge est
//  celle de l'ÉCRAN (abwesenheitMonatsWache, zeitbefund/repository.js) : state:antraege n'est PAS jugé par 140000
//  et l'app n'écrit pas la table presence. L'écran SAIT octobre clos (sa copie de state:monatsabschluss le dit).
//  Cas 2 : refus lisible, l'Antrag reste « offen », AUCUNE écriture (ni state:antraege, ni autre) ; cas 3 : octobre
//  rouvert → l'approbation passe ; cas 4 : un Antrag de novembre, octobre clos → passe. Mutant : la copie de l'écran
//  dit octobre OUVERT au cas 2 → l'approbation passe et le cas doit ROUGIR.
// ============================================================
async function e4(cas, t) {
  const f = fall("E4", cas, t[0]);
  const { ctx, pa, etat } = await dispoOeffnen(t, cas === "4" ? JOUR_NOV : JOUR_OKT);
  const zu = cas === "2" && !MUTANT || cas === "4";
  const PATCH = `snap["state:monatsabschluss"] = { "2026-10": ${zu ? '{ status: "geschlossen", geschlossenAm: "2026-11-01T08:00:00.000Z", von: "Erfunden" }' : '{ status: "offen" }'} };`;
  const snap = await teamModus(pa, etat, PATCH); etat.basis = snap;
  await serverSaen(snap, zu ? "geschlossen" : "offen");
  await pa.waitForTimeout(1500);
  await aller(pa, "antr");
  await pa.waitForTimeout(2000);
  //  l'Antrag de Krankmeldung du monde de dev (daté du jour de l'horloge) : l'AU s'ouvre d'abord (le bouton est verrouillé avant)
  const karte = pa.locator("div", { has: pa.getByText(/Krankmeldung \(AU\)/) }).filter({ has: pa.getByRole("button", { name: "Bestätigen", exact: true }) }).last();
  if (!(await karte.count())) { nein(f, "Antrag de Krankmeldung introuvable"); hygiene(f, etat); await ctx.close(); return; }
  f.antrag = (await karte.innerText()).replace(/\s+/g, " ").slice(0, 110);
  const au = karte.getByText(/AU-Bescheinigung herunterladen/).first();
  if (await au.count()) { const pop = ctx.waitForEvent("page", { timeout: 4000 }).catch(() => null); await au.click().catch(() => {}); const p2 = await pop; if (p2) await p2.close().catch(() => {}); await pa.waitForTimeout(800);
    for (let i = 0; i < 3 && await pa.locator('.datei-vorschau-bg').count(); i++) { await pa.keyboard.press("Escape"); await pa.waitForTimeout(500); }
    if (await pa.locator('.datei-vorschau-bg').count()) await pa.locator('.datei-vorschau-bg button[aria-label*="chließen"], .datei-vorschau-bg [data-anker="datei-vorschau-zu"]').first().click().catch(() => {}); }
  const knopf = karte.getByRole("button", { name: "Bestätigen", exact: true }).first();
  if (await knopf.isDisabled()) { nein(f, "« Bestätigen » reste verrouillé (AU non ouverte)"); hygiene(f, etat); await ctx.close(); return; }
  const vorAnzahl = etat.ecritures.length;
  const offenVorher = /OFFEN \((\d+)\)/i.exec(await texte(pa));
  await knopf.click();
  await pa.waitForTimeout(800);
  const ja = pa.getByRole("button", { name: /^Ja, (bestätigen|genehmigen)$/ }).last();   // la question de confirmation de l'app
  if (await ja.count()) { f.frage = true; await ja.click(); }
  await pa.waitForTimeout(1500);
  //  octobre clos connu de l'écran : l'app ne refuse pas sèchement, elle demande « Monat abgeschlossen — Korrektur mit Grund ».
  //  Cas 2 : on lit la question puis « Abbrechen ». Variante --mit-grund (constat) : un motif est donné.
  const mz = pa.locator('[role="dialog"], [role="alertdialog"]').filter({ hasText: /Monat abgeschlossen/ }).first();
  f.monatDialog = (await mz.count()) ? (await mz.innerText()).replace(/\s+/g, " ").slice(0, 200) : null;
  if (f.monatDialog) {
    await pa.screenshot({ path: path.join(SORTIE, "png", `E4-${cas}-${t[0]}-question.png`) });
    if (args.includes("--mit-grund")) { await mz.locator("textarea, input").first().fill("Recette erfunden"); await mz.getByRole("button", { name: /Korrigieren/ }).click(); f.mitGrund = true; }
    else await mz.getByRole("button", { name: "Abbrechen", exact: true }).click();
  }
  await pa.waitForTimeout(2500);
  const tx = await texte(pa);
  const toasts = (await pa.locator('[data-testid="toast"]').allInnerTexts().catch(() => [])).map((x) => x.replace(/\s+/g, " "));
  const neu = etat.ecritures.slice(vorAnzahl);
  const offenNachher = /OFFEN \((\d+)\)/i.exec(tx);
  f.toasts = toasts; f.ecritures = neu.map((e) => e.key + " → " + e.antwort.slice(0, 60));
  f.offen = [offenVorher && offenVorher[1], offenNachher && offenNachher[1]];
  f.knopfNochDa = (await karte.getByRole("button", { name: "Bestätigen", exact: true }).count()) > 0;
  const antragNachher = (await (async () => { const a = await pa.evaluate(async (M) => { const S = await import(M["lib/storage"]); return S.sGet("state:antraege", []); }, etat.module); return Array.isArray(a) ? a.filter((x) => x && x.typ === "krank" && String(x.von || "").startsWith(cas === "4" ? "2026-11" : "2026-10")).map((x) => x.status) : null; })());
  f.antragStatus = antragNachher;
  await karte.scrollIntoViewIfNeeded().catch(() => {});
  await pa.screenshot({ path: path.join(SORTIE, "png", `E4-${cas}-${t[0]}.png`) });
  const abgelehnt = toasts.some((x) => /2026-10|Oktober|abgeschlossen/i.test(x));
  if (cas === "2" && f.mitGrund) { f.constat = "motif donné : voir ecritures et antragStatus (state:antraege n'est pas jugé par le serveur)"; }
  else if (cas === "2") {
    if (!abgelehnt && !f.monatDialog) nein(f, "cas 2 : rien à l'écran ne dit que le mois est clos");
    if (neu.length) nein(f, "cas 2 : écriture(s) malgré le refus : " + neu.map((e) => e.key).join(", "));
    if (!f.knopfNochDa) nein(f, "cas 2 : l'Antrag n'est plus « offen » à l'écran");
    if (antragNachher && antragNachher.some((st) => st === "genehmigt")) nein(f, "cas 2 : l'Antrag est « genehmigt » au magasin");
  } else {
    if (abgelehnt) nein(f, `cas ${cas} : un refus « mois clos » est affiché`);
    if (!neu.some((e) => e.key === "state:antraege")) nein(f, `cas ${cas} : state:antraege n'a pas été écrit`);
    if (!(antragNachher && antragNachher.some((st) => st === "genehmigt"))) nein(f, `cas ${cas} : l'Antrag n'est pas « genehmigt » (${JSON.stringify(antragNachher)})`);
  }
  hygiene(f, etat);
  await ctx.close();
}

for (const t of TAILLES) {
  if (ECRANS.includes("E4")) for (const cas of MUTANT ? ["2"] : ["2", "3", "4"]) await e4(cas, t);
  if (ECRANS.includes("E3")) { for (const cas of ["2"]) await e3(cas, t);
    if (!MUTANT) fall("E3", "4", t[0]).nonJoue = "NON JOUÉ (ni vert ni rouge) : le monde palette n'a aucune Schicht de MA-13 après le jour réel du serveur (18.11), et l'app MA ne relit pas un plan modifié ; la preuve serveur du cas 4 (MA, novembre sous AN : accepté) reste le banc lohn-1117/monat-zu-conf2-ds-pglite (profil ma)";
    if (!MUTANT) fall("E3", "3", t[0]).sansObjet = "un Mitarbeiter ne peut confirmer qu'une Schicht non passée ; octobre clos = Schichten passées : le serveur refuse par sa règle « vorbei » (cas 2), le geste ne peut pas réussir"; }
  if (ECRANS.includes("E1")) for (const cas of MUTANT ? ["2"] : ["2", "3", "4"]) await e1(cas, t);
  if (ECRANS.includes("E2")) for (const cas of MUTANT ? ["2"] : ["2", "3", "4"]) await e2(cas, t);
}

await browser.close(); await db.close(); viteStop();
out.rot = rot;
fs.writeFileSync(path.join(SORTIE, "resultats.json"), JSON.stringify(out, null, 1) + "\n");
console.log(JSON.stringify({ sortie: SORTIE, rot, ecrans: out.ecrans }));
process.exit(rot ? 1 : 0);
