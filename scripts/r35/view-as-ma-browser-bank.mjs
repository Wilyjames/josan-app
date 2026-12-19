#!/usr/bin/env node
// ============================================================
//  r35 A4/A8 (28.10.2026, Koordination) — DIE GELIEHENE ANSICHT ZEIGT AUCH
//  IN DEN PANEELEN, WAS DIE MA-SITZUNG ZEIGT. Browser-Bank.
//
//  Die vitest-Bank (src/__tests__/w4/r35-view-as-ma-gleich-ma-sitzung.test.jsx)
//  rendert den MA-Schirm serverseitig : die Paneele, die ihren Schlüssel erst
//  im Effekt laden, stehen dort nur im Ladezustand. Hier laufen sie echt :
//    · Material        (Reiter Material, MaterialMaBereich, state:material) ;
//    · Fahrgemeinschaft (Reiter Profil, MaFahrgemeinschaftPanel,
//                        state:fahrgemeinschaften) ;
//    · Fuhrpark        (Reiter Profil, MaFahrzeugPanel, state:fuhrpark).
//
//  Die App läuft unter `npx vite` (Dev-Server, Schein-Staging-Adresse
//  https://bank.supabase.co) in Chromium ; JEDER Aufruf an Supabase wird per
//  page.route vom PostgREST-Double (scripts/r33/boot-bank/pgrest.mjs) gegen
//  PGlite mit ALLEN Migrationen beantwortet — RLS, app_state_lesbar und die
//  MA-Projektion entscheiden je Konto wie auf Staging. Alles andere außer
//  dem Dev-Server wird abgebrochen und gezählt : nichts verlässt die Maschine.
//
//  Zwei Sitzungen in derselben Welt :
//    A · das MA-Konto (Anna, m-1) — liest seinen Teil ;
//    B · master → Menü « Mitarbeiter-Ansicht » → Anna (viewAsMa) — liest ganz.
//  Je Reiter wird der sichtbare Text des Inhalts verglichen ; er muss gleich
//  sein, bis auf die GEWOLLTEN Unterschiede der geliehenen Ansicht (n°303,
//  ABSICHT unten, Zeile für Zeile benannt) : der Sperrsatz statt der Geste,
//  und die zwei Abschnitte des eigenen Kontos (Benachrichtigungen, Passwort),
//  die unter viewAs fehlen — die Erlaubnis wäre die des Browsers der Dispo.
//  Dazu : die Paneele haben wirklich Daten (die eigene
//  Fahrt, das eigene Fahrzeug, die eigene Ausgabe), und die Welt der Dispo
//  trägt wirklich mehr (fremde Fahrt, fremdes Fahrzeug).
//
//    node scripts/r35/view-as-ma-browser-bank.mjs [--dump <dir>] [--sichtbar]
//  Ausgang 0 = gleich ; 1 = Abweichung (mit Zeilen-Diff) ; 2 = Bank kaputt.
//  DONNÉES INVENTÉES. Kein echtes Konto, kein Netz.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import net from "node:net";
import { chromium } from "playwright";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { SUPABASE_DEKOR, SUPABASE_STANDARDRECHTE, migrationsReihenfolge, ohneSupabaseExtension } from "../lib/migrations-bootstrap.mjs";
import { PgRest } from "../r33/boot-bank/pgrest.mjs";
import { MA_ANSICHT_SPERRWORT } from "../../src/lib/roles.js";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const DUMP = arg("dump", "");
const ROOT = process.cwd();
const FAKE = "https://bank.supabase.co";
const PASSWORT = "bank";   // nur für das Double
const HOST = "bank.staging.localhost";

const MA = { id: "00000000-0000-4000-8000-0000035d0001", email: "anna@r35d.test", role: "mitarbeiter", drole: null, maId: "m-1" };
const MASTER = { id: "00000000-0000-4000-8000-0000035d0002", email: "master@r35d.test", role: "disposition", drole: "master", maId: null };
const NAME = "Anna Muster";

const isoTag = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };

const WERTE = {
  "app:stammdaten": { mitarbeiter: [
    { id: "m-1", name: "Anna Muster", tel: "0151-1", email: "anna@r35d.test", geburtstag: "1990-01-01", funktionen: ["150"] },
    { id: "m-2", name: "Bert Beispiel", tel: "0151-2", email: "bert@r35d.test", geburtstag: "1991-02-02", funktionen: ["300"] },
    { id: "m-3", name: "Carla Clever", tel: "0151-3", email: "carla@r35d.test", geburtstag: "1992-03-03", funktionen: ["300"] }],
    baustellen: [{ id: "bs1", name: "Nord" }, { id: "bs2", name: "Süd" }] },
  "state:material": {
    inventar: [{ id: "i-gitter", name: "Absperrgitter", preis: 10, einheit: "Stk" }, { id: "i-bake", name: "Leitbake", preis: 4, einheit: "Stk" }],
    bewegungen: [
      { id: "b1", artikelId: "i-gitter", typ: "ausgabe", menge: 2, baustelle: "Nord", empfaenger: "Anna Muster", empfaengerId: "m-1", wer: "Lager", datum: isoTag(-1), ts: isoTag(-1) + "T08:00:00Z" },
      { id: "b2", artikelId: "i-gitter", typ: "ausgabe", menge: 3, baustelle: "Nord", empfaenger: "Bert Beispiel", empfaengerId: "m-2", wer: "Lager", notiz: "für Bert", datum: isoTag(-1), ts: isoTag(-1) + "T08:05:00Z" },
      { id: "b3", artikelId: "i-bake", typ: "ausgabe", menge: 1, baustelle: "Süd", empfaenger: "Carla Clever", empfaengerId: "m-3", wer: "Lager", datum: isoTag(-1), ts: isoTag(-1) + "T08:10:00Z" }],
    rueckgaben: [{ id: "r1", maId: "m-2", maName: "Bert Beispiel", artikelId: "i-gitter", menge: 1 }],
    verbrauch: [], nichtErhalten: [], audit: [] },
  "state:fuhrpark": {
    fahrzeuge: [
      { id: "f1", kennzeichen: "B-JO 1", typ: "auto", modell: "Kombi", mitarbeiterId: "m-2", mitarbeiterName: "Bert Beispiel", notiz: "Bert fährt" },
      { id: "f2", kennzeichen: "B-JO 2", typ: "auto", modell: "Transporter", mitarbeiterId: "m-1", mitarbeiterName: "Anna Muster" }],
    zuordnungen: [
      { id: "z1", fahrzeugId: "f1", mitarbeiterId: "m-2", mitarbeiterName: "Bert Beispiel", von: "2026-10-01" },
      { id: "z2", fahrzeugId: "f2", mitarbeiterId: "m-1", mitarbeiterName: "Anna Muster", von: "2026-10-01" }],
    protokolle: [], einstellungen: {} },
  "state:fahrgemeinschaften": { fahrgemeinschaften: [
    { id: "fg1", datum: isoTag(1), baustelle: "Nord", status: "Bestätigt", plaetze: 3, treffpunkt: "Bahnhof Nord", abfahrt: "06:15",
      fahrer: { maId: "m-2", name: "Bert Beispiel" }, mitfahrer: [{ maId: "m-1", name: "Anna Muster" }],
      absagen: { "m-3": { grund: "Arzttermin", name: "Carla Clever", ts: "2026-10-26T08:00:00Z" } } },
    { id: "fg2", datum: isoTag(1), baustelle: "Süd", status: "Bestätigt", plaetze: 4, treffpunkt: "Bei Carla Clever", abfahrt: "05:30",
      fahrer: { maId: "m-3", name: "Carla Clever" }, mitfahrer: [{ maId: "m-2", name: "Bert Beispiel" }] }] },
};

async function weltBauen() {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(SUPABASE_DEKOR);
  await db.exec(SUPABASE_STANDARDRECHTE);
  const MIG = path.join(ROOT, "supabase", "migrations");
  for (const f of await migrationsReihenfolge(MIG)) {
    try { await db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(path.join(MIG, f), "utf8")))); }
    catch (e) { throw new Error(`${f}: ${String(e.message || e).split("\n")[0]}`); }
  }
  await db.exec(__anwenden(() => fs.readFileSync(path.join(ROOT, "supabase", "seed.sql"), "utf8")));
  for (const k of [MA, MASTER]) {
    await db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [k.id, k.email]);
    await db.query(`insert into public.profiles (id, email, role, drole, mitarbeiter_id, name, aktiv) values ($1, $2, $3, $4, $5, $6, true)
      on conflict (id) do update set role = excluded.role, drole = excluded.drole, mitarbeiter_id = excluded.mitarbeiter_id`,
    [k.id, k.email, k.role, k.drole, k.maId, k.maId ? NAME : null]);
  }
  let v = 1;
  for (const [k, w] of Object.entries(WERTE))
    await db.query(`insert into public.app_state (key, value, version) values ($1, $2, $3)
      on conflict (key) do update set value = excluded.value, version = excluded.version`, [k, JSON.stringify(w), v++]);
  return db;
}

const freierPort = () => new Promise((r) => { const s = net.createServer(); s.listen(0, "127.0.0.1", () => { const p = s.address().port; s.close(() => r(p)); }); });

async function viteStarten() {
  const port = await freierPort();
  const kind = spawn("npx", ["vite", "--host", "127.0.0.1", "--port", String(port), "--strictPort"], {
    cwd: ROOT, stdio: ["ignore", "pipe", "pipe"], detached: true,   // 13.12 (Z1 t7) : son propre groupe — npx ne transmet pas SIGTERM à vite, qui restait orphelin
    env: { ...process.env, VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank", BROWSER: "none" } });
  let log = "";
  kind.stdout.on("data", (d) => { log += d; }); kind.stderr.on("data", (d) => { log += d; });
  const bis = Date.now() + 120000;
  while (Date.now() < bis && !/Local:|ready in/i.test(log)) {
    if (kind.exitCode != null) throw new Error("vite beendet: " + log.slice(-400));
    await new Promise((r) => setTimeout(r, 200));
  }
  if (!/Local:|ready in/i.test(log)) throw new Error("vite startet nicht: " + log.slice(-400));
  return { kind, port };
}

/** Eine Sitzung : anmelden, (für master) die Mitarbeiter-Ansicht öffnen, je Reiter den Inhalt lesen. */
async function sitzung(browser, db, port, konto, reiter) {
  const rest = new PgRest(db, new Map([[MA.email, MA], [MASTER.email, MASTER]]));
  const APP = `http://${HOST}:${port}/`;
  const ctx = await browser.newContext({ viewport: { width: 1400, height: 1000 }, serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin" });
  const page = await ctx.newPage();
  const fremd = []; const fehler = []; const gelesen = new Set(); let offen = 0; let letzter = Date.now();
  await ctx.routeWebSocket(/.*/, (ws) => {
    if (!ws.url().startsWith(FAKE.replace("https", "wss"))) { ws.connectToServer(); return; }   // vite-HMR : an den Dev-Server
    ws.onMessage((roh) => {
      let m; try { m = JSON.parse(String(roh)); } catch { return; }
      const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
      const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
      if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) });
      else if (event === "heartbeat" || event === "access_token" || event === "phx_leave") antwort({});
    });
  });
  await ctx.route("**/*", async (route) => {
    const r = route.request(); const url = r.url();
    if (url.startsWith(`http://${HOST}:${port}`)) return route.continue();
    if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 100)); return route.abort(); }
    offen++; letzter = Date.now();
    let antwort;
    try { antwort = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); }
    catch (e) { antwort = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    offen--; letzter = Date.now();
    const u = new URL(url);
    const k = decodeURIComponent((/key=(?:eq|in)\.([^&]+)/.exec(u.search) || [])[1] || "");
    if (k) gelesen.add(k);
    // 13.12 (Z1 t7) : une lecture groupée « key=in.(a,b,c) » lit CHACUNE de ses clés (sinon elles n'étaient comptées qu'en bloc).
    if (/^\(.*\)$/.test(k)) for (const x of k.slice(1, -1).split(",")) gelesen.add(x.replace(/^"|"$/g, "").trim());
    try { const b = JSON.parse(r.postData() || "null"); const z = Array.isArray(b) ? b[0] : b;
      for (const x of [].concat(z && (z.p_keys || z.p_key || z.key) || [])) gelesen.add(String(x)); } catch { /* kein JSON */ }
    if (antwort.status >= 400) fehler.push(`${antwort.status} ${r.method()} ${u.pathname}${k ? " " + k : ""}`);
    return route.fulfill({ status: antwort.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(antwort.headers || {}) }, body: antwort.body });
  });
  const ruhig = async (min = 1500) => { const bis = Date.now() + 30000; await page.waitForTimeout(300);
    while (Date.now() < bis) { if (offen === 0 && Date.now() - letzter > min) return; await page.waitForTimeout(100); } };

  await page.goto(APP, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("input[type=email]", { timeout: 120000 });
  if (konto === MASTER) { await page.getByText("Disposition", { exact: true }).first().click().catch(() => {}); await page.waitForTimeout(300); }
  await page.fill("input[type=email]", konto.email);
  await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  if (konto === MASTER) {
    await page.waitForSelector(".mvs-grp", { timeout: 120000 });
    await ruhig();
    await page.click(".mvs-grp .side-grp-h");
    await page.locator(".mvs-grp .side-grp-items button", { hasText: NAME }).first().click();
  }
  await page.waitForSelector("[data-anker=ma-tabbar]", { timeout: 120000 }).catch(async (e) => {
    const t = await page.evaluate(() => (document.body && document.body.innerText || "").slice(0, 600)).catch(() => "");
    if (DUMP) await page.screenshot({ path: path.join(DUMP, "haengt-" + (konto.drole || "ma") + ".png") }).catch(() => {});
    throw new Error(`${konto.email} : MA-Schirm erscheint nicht. Schirm : ${t.replace(/\n/g, " | ")} — Fehler : ${fehler.slice(0, 6).join(" | ")}`, { cause: e });
  });
  await ruhig();
  // Das Willkommen (Onboarding) liegt über dem Schirm : schließen, wie der Mensch.
  await page.getByText("Später einrichten", { exact: false }).first().click({ timeout: 3000 }).catch(() => {});
  const aus = {};
  for (const r of reiter) {
    await page.click(`[data-anker=ma-tab-${r.name}]`);
    // 13.12 (Z1 t7) : depuis MA-DESIGN (08.11, src/modules/ma-design/kopfMenu.js), « Profil » en bas du panneau ouvre le menu
    // de l'en-tête (mx-sheet) ; le Profil en est la première ligne (data-anker ma-avatar). On le choisit comme la personne.
    if (r.name === "profil") {
      const zeile = page.locator("[data-anker=ma-kopf-gesten] [data-anker=ma-avatar]").first();
      if (await zeile.isVisible({ timeout: 3000 }).catch(() => false)) await zeile.click();
    }
    await ruhig();
    // nur der Inhalt des Reiters ; der Sperrhinweis der geliehenen Ansicht (.ma-nurlesen) ist ihr eigener Satz
    aus[r.name] = await page.evaluate(() => {
      const c = document.querySelector(".macontent");
      if (!c) return "";
      const k = c.cloneNode(true);
      for (const el of k.querySelectorAll(".ma-nurlesen")) el.remove();
      document.body.appendChild(k); const t = k.innerText || ""; k.remove();
      return t;
    });
  }
  await ctx.close();
  return { aus, fremd, fehler, gelesen: [...gelesen].sort() };
}

// n°303 : was die geliehene Ansicht ABSICHTLICH anders zeigt — keine Daten, Gesten und das eigene Konto.
const ABSICHT = {
  // 13.12 (Z1 t7) : l'écran Material neuf (maB3/MaterialMa.jsx) cache le geste « QR-Code scannen » sous nurLesen ; son texte
  // (titre et sous-titre sur une ligne) n'est donc que dans la session du MA — geste, pas donnée (n°303).
  material: { viewAs: [MA_ANSICHT_SPERRWORT], eigen: [/^Mitnehmen oder zurückbringen$/, /^QR-Code scannen\s*Mitnehmen oder zurückbringen$/] },
  profil: { viewAs: [/^Zurück zur Disposition$/], eigen: [/^🔔$/, /^BENACHRICHTIGUNGEN$/, /^Push aufs Handy/, /Benachrichtigungen/, /^Push (ist )?aktiv/,
    /^✱$/, /^Passwort ändern$/, /^NEUES PASSWORT$/, /^WIEDERHOLEN$/, /Passwort (anzeigen|speichern)/, /^Mindestens 6 Zeichen/,
    // 13.12 (Z1 t7) — le Profil au dessin de la palette (ma-profil/ProfilMaquette.jsx), mêmes règles qu'avant, nommées :
    /^PASSWORT ÄNDERN$/, /^Neues PasswortWiederholen$/,                                  // compte propre (déjà ci-dessus, casse du dessin neuf)
    /^Foto ändern$/, /^Speichern$/, /^Datei \(optional\)Foto oder PDFSpeichern$/,      // gestes : photo, enregistrer, déposer un Nachweis
    /^Rückgabe \/ ProtokollPanne melden/, /^Fahrzeug anfragen$/,                         // gestes du véhicule
    /^✓ Ich komme✗ Kann nicht mitfahrenProblem melden$/,                                 // gestes de la Fahrgemeinschaft
    /^Ersteinrichtung ansehen \(erste Anmeldung\)Abmelden$/,                            // compte propre
    // compte propre : les Lesebestätigungen lisent le compte CONNECTÉ (ProfilTeamNachweise.jsx, « jamais sous viewAs »)
    /^Im Team-Chat bestätigtLesebestätigung$/, /^Noch keine Lesebestätigung im Team-Chat\.$/] },
};
// 13.12 (Z1 t7) : même DONNÉE, autre mise en page — une ligne de la session du MA porte en plus son geste (« …Speichern »,
// « …Melden ») ou réunit sur une ligne ce que la vue empruntée pose en plusieurs (les jours de la Verfügbarkeit : boutons
// en ligne d'un côté, lignes de l'autre). Elle s'apparie seulement si le TEXTE est identique, au geste près ; rien d'autre.
const GESTE_AM_ENDE = /(Speichern|Melden)$/;
function paaren(nurA, nurB) {
  const A = [...nurA]; const B = [];
  for (const z of nurB) {
    const kern = z.replace(GESTE_AM_ENDE, "");
    let ok = false;
    for (let i = 0; i < A.length && !ok; i++) {
      let s = "";
      for (let j = i; j < A.length && s.length < kern.length; j++) { s += A[j]; if (s === kern) { A.splice(i, j - i + 1); ok = true; break; } }
    }
    if (!ok) B.push(z);
  }
  return { nurA: A, nurB: B };
}
const gewollt = (zeile, liste) => liste.some((m) => (typeof m === "string" ? m === zeile : m.test(zeile)));
const zeilen = (t) => String(t).split("\n").map((s) => s.trim()).filter(Boolean);
function diff(a, b) {
  const A = zeilen(a); const B = zeilen(b); const nurA = A.filter((x) => !B.includes(x)); const nurB = B.filter((x) => !A.includes(x));
  return { nurA, nurB, gleich: nurA.length === 0 && nurB.length === 0 && A.length === B.length };
}

const REITER = [{ name: "material" }, { name: "profil" }];
// Was die Paneele zeigen MÜSSEN (sonst vergleicht die Bank zwei leere Schirme).
const PFLICHT = { material: ["Absperrgitter"], profil: ["B-JO 2", "Bahnhof Nord"] };
// Was der MA nie sieht — in keiner der beiden Ansichten.
const NIE = { material: ["Carla Clever", "für Bert"], profil: ["B-JO 1", "Bei Carla Clever", "Arzttermin"] };

let vite; let browser; let db; let code = 0;
try {
  db = await weltBauen();
  vite = await viteStarten();
  browser = await chromium.launch({ headless: !process.argv.includes("--sichtbar"), args: ["--no-sandbox", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] });
  const eigen = await sitzung(browser, db, vite.port, MA, REITER);
  const geliehen = await sitzung(browser, db, vite.port, MASTER, REITER);
  if (DUMP) { fs.mkdirSync(DUMP, { recursive: true }); fs.writeFileSync(path.join(DUMP, "view-as-ma.json"), JSON.stringify({ eigen, geliehen }, null, 1)); }
  const bericht = [];
  for (const s of [eigen, geliehen]) if (s.fremd.length) { bericht.push("BANK : Aufrufe außerhalb : " + s.fremd.slice(0, 3).join(", ")); code = 2; }
  for (const r of REITER) {
    for (const [wer, s] of [["MA-Sitzung", eigen], ["viewAsMa", geliehen]]) {
      for (const p of PFLICHT[r.name]) if (!s.aus[r.name].includes(p)) { bericht.push(`BANK : ${wer} /${r.name} zeigt « ${p} » nicht — Paneel leer ?`); code = Math.max(code, 2); }
      for (const n of NIE[r.name]) if (s.aus[r.name].includes(n)) { bericht.push(`ABWEICHUNG : ${wer} /${r.name} zeigt « ${n} »`); code = Math.max(code, 1); }
    }
    const roh = diff(geliehen.aus[r.name], eigen.aus[r.name]);
    const gp = paaren(roh.nurA, roh.nurB);
    const d = { nurA: gp.nurA.filter((z) => !gewollt(z, ABSICHT[r.name].viewAs)), nurB: gp.nurB.filter((z) => !gewollt(z, ABSICHT[r.name].eigen)) };
    d.gleich = !d.nurA.length && !d.nurB.length;
    if (!d.gleich) { code = Math.max(code, 1); bericht.push(`ABWEICHUNG /${r.name} :\n  nur viewAsMa : ${JSON.stringify(d.nurA)}\n  nur MA-Sitzung : ${JSON.stringify(d.nurB)}`); }
    else bericht.push(`gleich /${r.name} : ${zeilen(eigen.aus[r.name]).length} Zeilen (gewollt anders, n°303 : ${roh.nurA.length} nur viewAs, ${roh.nurB.length} nur MA-Sitzung)`);
  }
  const panelSchluessel = ["state:material", "state:fuhrpark", "state:fahrgemeinschaften"];
  for (const k of panelSchluessel) for (const [wer, s] of [["MA-Sitzung", eigen], ["viewAsMa", geliehen]])
    if (!s.gelesen.includes(k)) { bericht.push(`BANK : ${wer} hat ${k} nicht gelesen`); code = Math.max(code, 2); }
  const fehl = [...new Set([...eigen.fehler, ...geliehen.fehler])];
  if (fehl.length) bericht.push("Hinweis, Fehlerantworten des Doubles : " + fehl.slice(0, 8).join(" | "));
  console.log(bericht.join("\n"));
  console.log(code === 0 ? "OK — viewAsMa zeigt in Material, Fahrgemeinschaft und Fuhrpark genau, was die MA-Sitzung zeigt."
    : code === 1 ? "ROT — Abweichung." : "BANK KAPUTT — siehe oben.");
} catch (e) {
  console.error("BANK KAPUTT :", e && e.stack || e); code = 2;
} finally {
  if (browser) await browser.close().catch(() => {});
  if (vite) { try { process.kill(-vite.kind.pid, "SIGTERM"); } catch { vite.kind.kill("SIGTERM"); } }   // le groupe entier : npx ET vite
  if (db) await db.close().catch(() => {});
}
process.exit(code);
