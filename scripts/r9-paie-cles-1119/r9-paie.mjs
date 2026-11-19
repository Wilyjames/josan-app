#!/usr/bin/env node
// ============================================================
//  R9 PAIE 1119 (M6.diag, demande M6 n3pj, point a) — LE HARNAIS NAVIGATEUR DU R9 STAGING.
//  C'est M6 qui le lance contre le staging. M6.diag ne le lance jamais contre le staging (règle dure).
//  Aucun secret dans ce fichier : l'adresse et le compte viennent de l'environnement.
//    R9_URL       adresse de l'app (staging), p. ex. https://josan-app-staging.josan-cockpit.workers.dev/
//    R9_EMAIL     compte de test (r9-*@example.invalid)
//    R9_PASSWORT  son mot de passe (jamais écrit dans la sortie)
//
//    node scripts/r9-paie-cles-1119/r9-paie.mjs --schluessel ist|conf2|vw15 --fall <fall> --breite 390|1280
//         [--zeile "<texte qui désigne la ligne visée>"] [--schritte <fichier.json>] [--laeufe 5]
//         [--json <sortie.json>] [--bilder <dossier>] [--menue <id de vue>]
//    node scripts/r9-paie-cles-1119/r9-paie.mjs --vergleich an.json aus.json     (vitesse : médianes, écart %)
//
//  Cas (voir FAELLE plus bas) :
//    ist   : nicht_bestaetigt | lesepanne | schreibpanne | erfolg | manuell | tempo
//    conf2 : refus_puis_zweiter_versuch | tempo
//    vw15  : speichern | tempo
//  Les PANNES sont simulées DANS LE NAVIGATEUR (page.route) : une requête /rest/v1/ dont l'URL ou le corps nomme la
//  clé visée reçoit 500 (lecture) ou 403 + code 42501 (écriture). Rien ne touche la base pour simuler.
//  Sortie : une ligne « PASS|ÉCHEC <cas> — <raison> » par contrôle, puis « ERGEBNIS {json} ».
//  Le réseau n'est noté que par MÉTHODE, CHEMIN (sans valeurs de requête), CLÉ visée et STATUT : jamais un corps
//  (aucun montant, aucun nom ne sort).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const argv = process.argv.slice(2);
const arg = (n, d = null) => { const i = argv.indexOf("--" + n); return i < 0 ? d : argv[i + 1]; };
const warten = (ms) => new Promise((r) => setTimeout(r, ms));
const median = (xs) => { const s = [...xs].sort((a, b) => a - b); const n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : null; };

// ---------- comparaison de deux sorties (vitesse AN contre AUS) ----------
if (argv[0] === "--vergleich") {
  const [a, b] = [argv[1], argv[2]].map((f) => JSON.parse(fs.readFileSync(f, "utf8")));
  const ma = median(a.tempo_ms || []), mb = median(b.tempo_ms || []);
  const ecart = ma != null && mb ? Math.round(((ma - mb) / mb) * 1000) / 10 : null;
  const ok = ecart != null && Math.abs(ecart) <= 20 && (a.tempo_ms || []).length >= 5 && (b.tempo_ms || []).length >= 5;
  console.log(`${ok ? "PASS" : "ÉCHEC"} vitesse — médiane ${ma} ms contre ${mb} ms, écart ${ecart} % (seuil 20 %, ≥ 5 mesures par côté)`);
  console.log("ERGEBNIS " + JSON.stringify({ median_a: ma, median_b: mb, ecart_pct: ecart, ok }));
  process.exit(ok ? 0 : 1);
}

const SCHLUESSEL = arg("schluessel"), FALL = arg("fall"), BREITE = Number(arg("breite", "390"));
const URL_APP = process.env.R9_URL, EMAIL = process.env.R9_EMAIL, PASSWORT = process.env.R9_PASSWORT;
if (!SCHLUESSEL || !FALL || !URL_APP || !EMAIL || !PASSWORT) {
  console.error("usage : R9_URL=… R9_EMAIL=… R9_PASSWORT=… node r9-paie.mjs --schluessel ist|conf2|vw15 --fall <fall> --breite 390|1280 [--zeile …]");
  process.exit(2);
}
if (/josan-cockpit\.de\/?$|^https?:\/\/(www\.)?josan-cockpit\.de/.test(URL_APP)) { console.error("REFUS : ce harnais ne vise jamais la prod."); process.exit(2); }
const ZEILE = arg("zeile"), LAEUFE = Number(arg("laeufe", "5")), JSON_OUT = arg("json"), BILDER = arg("bilder");
const PEXEC = process.env.R9_CHROMIUM || (fs.existsSync("/opt/pw-browsers/chromium") ? "/opt/pw-browsers/chromium" : undefined);

// Les textes attendus — ceux du code (src/modules/zeitbefund/istDurchfuehrung.js, Zeiterfassung.jsx).
const TEXTE = {
  nicht_bestaetigt: ["Ist-Zeit freigegeben. Schicht offen — die Bestätigung macht der Disponent. Keine Durchführung gesetzt.",
    "Ist-Zeit freigegeben. Schicht abgelehnt — keine Durchführung gesetzt.", "Ist-Zeit freigegeben. Schicht nicht bestätigt (pendeln) — keine Durchführung gesetzt."],
  lesepanne: ["Ist-Zeit freigegeben. Die Bestätigung konnte nicht gelesen werden — keine Durchführung gesetzt. Bitte neu laden und erneut prüfen."],
  schreibpanne: ["Ist-Zeit freigegeben. Die Durchführung konnte nicht gesetzt werden — bitte erneut versuchen."],
  erfolg: ["Ist-Zeit freigegeben — der Leistungsnachweis nimmt jetzt die Ist-Zeit."],
};
const MENUE = { ist: "zeitbefund", conf2: "unbest", vw15: "stamm" };

// ---------- réseau : classement lecture / écriture, clé visée ----------
function schluesselIn(url, body) {
  const t = decodeURIComponent(String(url)) + " " + String(body || "");
  const m = t.match(/(state:[a-z0-9_]+|app:stammdaten)/gi);
  return m ? [...new Set(m.map((x) => x.toLowerCase()))] : [];
}
function istLesen(method, url) {
  if (method === "GET" || method === "HEAD") return true;
  const p = new URL(url).pathname;
  return /\/rpc\/[a-z0-9_]*(lesen|lies|get|read|laden|liste)[a-z0-9_]*$/i.test(p);
}
const netz = [];
let panne = null;   // { schluessel: [..], art: "lesen"|"schreiben" }
let pannenTreffer = 0;

async function main() {
  const out = { schluessel: SCHLUESSEL, fall: FALL, breite: BREITE, url_host: new URL(URL_APP).host, kontrollen: [], tempo_ms: [], netz: [], konsole: [], start: new Date().toISOString() };
  const kontrolle = (name, ok, grund) => { out.kontrollen.push({ name, ok: !!ok, grund }); console.log(`${ok ? "PASS" : "ÉCHEC"} ${SCHLUESSEL}/${FALL}/${BREITE} ${name} — ${grund}`); };
  const browser = await chromium.launch({ ...(PEXEC ? { executablePath: PEXEC } : {}), args: ["--headless", "--no-sandbox"] });
  const ctx = await browser.newContext({ viewport: { width: BREITE, height: BREITE < 600 ? 844 : 900 }, ...(BREITE < 600 ? { hasTouch: true, isMobile: true } : {}) });
  const page = await ctx.newPage();
  page.on("console", (m) => { if (m.type() === "error") out.konsole.push(m.text().slice(0, 160)); });
  page.on("pageerror", (e) => out.konsole.push("pageerror: " + String(e && e.message).slice(0, 160)));
  await page.route(/\/(rest|functions)\/v1\//, async (route) => {
    const r = route.request();
    const keys = schluesselIn(r.url(), r.postData());
    const lesen = istLesen(r.method(), r.url());
    if (panne && keys.some((k) => panne.schluessel.includes(k)) && (panne.art === "lesen") === lesen) {
      pannenTreffer++;
      const body = panne.art === "lesen" ? { message: "R9 simulierte Lesepanne" } : { code: "42501", message: "permission denied (R9 simuliert)" };
      return route.fulfill({ status: panne.art === "lesen" ? 500 : 403, contentType: "application/json", body: JSON.stringify(body) });
    }
    return route.continue();
  });
  page.on("response", (res) => {
    const r = res.request(); const u = new URL(r.url());
    if (!/\/(rest|functions)\/v1\//.test(u.pathname)) return;
    netz.push({ t: Date.now(), m: r.method(), p: u.pathname, k: schluesselIn(r.url(), r.postData()), s: res.status(), lesen: istLesen(r.method(), r.url()) });
  });
  const schreibVon = (key, ab = 0) => netz.filter((x) => x.t >= ab && !x.lesen && x.k.includes(key));
  const bild = async (name) => { if (!BILDER) return; fs.mkdirSync(BILDER, { recursive: true }); await page.screenshot({ path: path.join(BILDER, `${SCHLUESSEL}-${FALL}-${BREITE}-${name}.png`), fullPage: true }).catch(() => {}); };
  const ueberlauf = () => page.evaluate(() => ({ doc: document.documentElement.scrollWidth, vw: window.innerWidth,
    modal: [...document.querySelectorAll(".modal, [role=dialog]")].filter((m) => m.scrollWidth > m.clientWidth + 1).length }));
  const ansichtOeffnen = async () => {
    const id = arg("menue", MENUE[SCHLUESSEL]);
    const t0 = Date.now();
    const knopf = page.locator(`[data-anker="menue-eintrag-${id}"]`).first();
    if (!(await knopf.isVisible().catch(() => false))) {   // téléphone : le menu est replié
      const burger = page.locator('[data-anker="menue-oeffnen"], [aria-label="Menü"], [aria-label="Menu"]').first();
      if (await burger.count()) await burger.click().catch(() => {});
    }
    await knopf.click({ timeout: 20000 });
    await page.waitForLoadState("networkidle", { timeout: 20000 }).catch(() => {});
    return Date.now() - t0;
  };
  const zeileFinden = (anker) => {
    let l = page.locator(`[data-anker="${anker}"]`);
    if (ZEILE) l = page.locator("tr, li, .row, [role=row], div").filter({ hasText: ZEILE }).locator(`[data-anker="${anker}"]`);
    return l.first();
  };

  // ---------- connexion ----------
  await page.goto(URL_APP, { waitUntil: "domcontentloaded" });
  await page.fill("input[type=email]", EMAIL);
  await page.fill("input[type=password]", PASSWORT);
  await Promise.all([page.waitForLoadState("networkidle", { timeout: 30000 }).catch(() => {}), page.locator("button[type=submit]").first().click()]);
  await page.locator('[data-anker^="menue-eintrag-"]').first().waitFor({ timeout: 30000 });
  kontrolle("connexion", true, "menu visible");

  try {
    if (FALL === "tempo") {
      for (let i = 0; i < LAEUFE; i++) {
        await page.reload({ waitUntil: "domcontentloaded" });
        await page.locator('[data-anker^="menue-eintrag-"]').first().waitFor({ timeout: 30000 });
        out.tempo_ms.push(await ansichtOeffnen());
      }
      kontrolle("tempo", out.tempo_ms.length >= 5, `${out.tempo_ms.length} mesures, médiane ${median(out.tempo_ms)} ms (comparer AN/AUS avec --vergleich)`);
    } else if (SCHLUESSEL === "ist") {
      await ansichtOeffnen();
      const knopf = zeileFinden("ze-ist-freigeben");
      await knopf.waitFor({ timeout: 20000 });
      await bild("vorher");
      if (FALL === "lesepanne") panne = { schluessel: ["state:conf2", "state:conf"], art: "lesen" };
      if (FALL === "schreibpanne") panne = { schluessel: ["state:durchfuehrung"], art: "schreiben" };
      const ab = Date.now();
      await knopf.click();
      const erwartet = TEXTE[FALL === "manuell" ? "erfolg" : FALL] || [];
      const gesehen = await page.waitForFunction((texte) => texte.find((t) => document.body.innerText.includes(t)) || null, erwartet, { timeout: 20000 }).then((h) => h.jsonValue()).catch(() => null);
      await warten(1500);
      await bild("nachher");
      kontrolle("texte", !!gesehen, gesehen ? `« ${gesehen} »` : `aucun des textes attendus (${erwartet.length}) n'est apparu`);
      if (FALL === "lesepanne" || FALL === "schreibpanne") kontrolle("panne", pannenTreffer > 0, `${pannenTreffer} requête(s) interceptée(s) (${panne.art} ${panne.schluessel.join(",")})`);
      const ds = schreibVon("state:durchfuehrung", ab);
      const dsOk = ds.filter((x) => x.s < 400).length;
      if (FALL === "erfolg") kontrolle("durchfuehrung", dsOk >= 1, `${dsOk} écriture(s) state:durchfuehrung réussie(s)`);
      else kontrolle("durchfuehrung", dsOk === 0, `${dsOk} écriture(s) state:durchfuehrung réussie(s) (attendu 0${FALL === "manuell" ? " : un statut posé à la main n'est jamais écrasé" : ""})`);
      const conf = schreibVon("state:conf2", ab).length;
      kontrolle("bestaetigung", conf === 0, `${conf} écriture(s) state:conf2 (attendu 0 : le rôle lohn ne confirme jamais)`);
    } else if (SCHLUESSEL === "conf2" && FALL === "refus_puis_zweiter_versuch") {
      await ansichtOeffnen();
      await zeileFinden("einsatzleiter-unbest-rueckmeldung-erfassen").click({ timeout: 20000 });
      const grund = page.locator(".ub-erf textarea").first();
      if (await grund.count()) await grund.fill("R9-Test (erfunden)");
      panne = { schluessel: ["state:conf2"], art: "schreiben" };
      const ab1 = Date.now();
      await page.locator(".ub-erf button.bst-ok").first().click();
      await warten(3000);
      await bild("refus");
      kontrolle("panne", pannenTreffer > 0, `${pannenTreffer} écriture(s) state:conf2 refusée(s) 42501 (simulé)`);
      const w1 = schreibVon("state:warueck", ab1).filter((x) => x.s < 400).length;
      kontrolle("warueck_vide", w1 === 0, `${w1} écriture(s) state:warueck réussie(s) après le refus (attendu 0)`);
      let dialog = null;
      page.once("dialog", async (d) => { dialog = d.type(); await d.dismiss().catch(() => {}); });
      await page.evaluate(() => { location.href = location.href; }).catch(() => {});
      await warten(1500);
      kontrolle("beforeunload", dialog === "beforeunload", dialog ? `dialogue « ${dialog} » à la sortie` : "AUCUN avertissement avant de quitter");
      panne = null;
      const ab2 = Date.now();
      const knopf2 = page.locator(".ub-erf button.bst-ok").first();
      if (!(await knopf2.isVisible().catch(() => false))) await zeileFinden("einsatzleiter-unbest-rueckmeldung-erfassen").click({ timeout: 20000 });
      await page.locator(".ub-erf button.bst-ok").first().click({ timeout: 20000 });
      await page.waitForLoadState("networkidle", { timeout: 20000 }).catch(() => {});
      await warten(2000);
      await bild("zweiter-versuch");
      const c2 = schreibVon("state:conf2", ab2).filter((x) => x.s < 400), w2 = schreibVon("state:warueck", ab2).filter((x) => x.s < 400);
      kontrolle("zweiter_versuch", c2.length >= 1 && w2.length >= 1 && c2[0].t <= w2[0].t, `conf2 ${c2.length}×, warueck ${w2.length}× ; ordre ${c2.length && w2.length ? (c2[0].t <= w2[0].t ? "conf2 puis warueck" : "warueck AVANT conf2") : "—"}`);
      let dialog2 = null;
      page.once("dialog", async (d) => { dialog2 = d.type(); await d.dismiss().catch(() => {}); });
      await page.evaluate(() => { location.href = location.href; }).catch(() => {});
      await warten(1500);
      kontrolle("beforeunload_leve", dialog2 === null, dialog2 ? `encore un dialogue « ${dialog2} »` : "plus d'avertissement après le 2e essai réussi");
    } else if (SCHLUESSEL === "vw15" && FALL === "speichern") {
      // La fiche dépend des données du staging : les gestes (choisir l'homme, changer un champ NON salarial,
      // enregistrer) viennent de --schritte (voir schritte-vw15.beispiel.json). Le harnais juge le réseau.
      await ansichtOeffnen();
      const schritte = JSON.parse(fs.readFileSync(arg("schritte", path.join(path.dirname(new URL(import.meta.url).pathname), "schritte-vw15.beispiel.json")), "utf8"));
      const ab = Date.now();
      for (const s of schritte) {
        if (s.klick) await page.locator(s.klick).first().click({ timeout: 20000 });
        if (s.fuellen) await page.locator(s.fuellen).first().fill(s.text || "");
        if (s.warte) await page.locator(s.warte).first().waitFor({ timeout: 20000 });
        if (s.taste) await page.keyboard.press(s.taste);
        if (s.ms) await warten(s.ms);
      }
      await page.waitForLoadState("networkidle", { timeout: 20000 }).catch(() => {});
      await warten(1500);
      await bild("gespeichert");
      const st = schreibVon("app:stammdaten", ab);
      const verweigert = st.filter((x) => x.s === 403 || x.s === 401).length, ok = st.filter((x) => x.s < 400).length;
      kontrolle("speichern", ok >= 1 && verweigert === 0, `app:stammdaten : ${ok} écriture(s) réussie(s), ${verweigert} refus 401/403 (AN attendu : ≥ 1 et 0 ; AUS : le témoin du défaut est le refus)`);
      const lohn = schreibVon("state:lohnsaetze", ab).length;
      kontrolle("lohnsaetze_intact", lohn === 0, `${lohn} écriture(s) state:lohnsaetze (attendu 0 pour la Verwaltung)`);
      kontrolle("md5", true, "à juger par M6 : loehne-blob-lesen.sql avant/après, md5_lohnteil identique sous AN");
    } else {
      kontrolle("fall", false, `cas inconnu pour ${SCHLUESSEL} : ${FALL}`);
    }
    const u = await ueberlauf();
    kontrolle("ueberlauf", u.doc <= u.vw && u.modal === 0, `scrollWidth ${u.doc} / largeur ${u.vw}, fenêtres qui débordent ${u.modal}`);
    const fremd = netz.filter((x) => x.s >= 400 && !(panne || pannenTreffer)).length;
    kontrolle("reseau", fremd === 0 || pannenTreffer > 0, `${netz.filter((x) => x.s >= 400).length} réponse(s) ≥ 400 (dont ${pannenTreffer} simulée(s))`);
    kontrolle("konsole", out.konsole.length === 0 || pannenTreffer > 0, `${out.konsole.length} erreur(s) console${pannenTreffer ? " (pannes simulées : attendu)" : ""}`);
  } catch (e) {
    await bild("fehler");
    kontrolle("ablauf", false, String(e && e.message).split("\n")[0].slice(0, 200));
  }
  out.netz = netz.map(({ m, p, k, s, lesen }) => ({ m, p, k, s, lesen }));
  out.pannen = pannenTreffer; out.ende = new Date().toISOString();
  out.ok = out.kontrollen.every((k) => k.ok);
  if (JSON_OUT) fs.writeFileSync(JSON_OUT, JSON.stringify(out, null, 1));
  console.log("ERGEBNIS " + JSON.stringify({ schluessel: SCHLUESSEL, fall: FALL, breite: BREITE, ok: out.ok, tempo_median: median(out.tempo_ms), pannen: pannenTreffer }));
  await browser.close();
  process.exit(out.ok ? 0 : 1);
}
main().catch((e) => { console.error(e); process.exit(3); });
