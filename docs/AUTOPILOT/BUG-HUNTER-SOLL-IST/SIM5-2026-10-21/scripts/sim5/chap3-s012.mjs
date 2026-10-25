// ============================================================
//  SIM5-2026-10-21 · CHAPITRE 3 (S012) — chaque p-sim5-m0X depose son
//  Nachweis (Profil -> Meine Nachweise), reprenant le type Prufungsschein
//  demande par la Verwaltung en S011 (meme bezeichnung, pour la continuite
//  S013/S014).
//
//  « MEINE NACHWEISE » n'a pas d'ancre data-anker/testid dans src/legacy/
//  App.jsx (MaProfil, verifie par lecture directe). L'icone de sa Sec, 🎓,
//  est en revanche un texte INVARIANT par la langue (emoji, pas un mot) et
//  unique sur cette page (🛡 distingue « Meine Unterweisungen » juste apres) —
//  c'est donc l'ancre retenue ici, a defaut de data-anker reel.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser, wiederholtPruefen } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

const MA = [
  { id: "p-sim5-m01", nom: "Alice Muster", type: "Prüfungsschein 150 SA Sakra" },
  { id: "p-sim5-m02", nom: "Benoit Muster", type: "Prüfungsschein 100 SI Sicherungsposten" },
  { id: "p-sim5-m03", nom: "Cem Muster", type: "Prüfungsschein 150 SA Sakra" },
  { id: "p-sim5-m04", nom: "Daria Muster", type: "Prüfungsschein 100 SI Sicherungsposten" },
  { id: "p-sim5-m05", nom: "Elena Beispiel", type: "Prüfungsschein 150 SA Sakra" },
];
const ABLAUF = "2027-11-02"; // paket/03-FIXTURE-5-MA.json: document_metadata[].valid_until

function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

async function attendreProfilPose(page) {
  // T15, 25.10.2026 — correction d'instrument (pas un défaut Josan) : sur ce
  // conteneur, la maison met parfois plus de 45 s à poser, et guetter
  // directement la section "🎓" sans d'abord attendre la coque générale
  // (.maapp/nav.tabbar) donnait 0/5 comptes à chaque passe (versuche=46,
  // n=0) alors qu'une attente en deux temps la retrouve en quelques
  // secondes (mesuré : .maapp présent en 4 tentatives, 🎓 juste après).
  await wiederholtPruefen(async () => {
    const n = await page.locator(".maapp, nav.tabbar").count().catch(() => 0);
    return { ok: n > 0 };
  }, { timeoutMs: 90000, taktMs: 1500 });
  return wiederholtPruefen(async () => {
    const n = await page.locator('section.sec:has(span.sec-n:text("🎓"))').count().catch(() => 0);
    return { ok: n > 0, n };
  }, { timeoutMs: 45000, taktMs: 1000 });
}

async function uneSession(browser, hotes, ma) {
  const o = { ma: ma.id, nom: ma.nom, type: ma.type };
  const c = await ouvrirCompte(browser, ma.id, { pfad: "/ma/profil" });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  try {
    o.build_servi = await lireBuild(c.page);
    // Diagnostic du 21.10 (21h26, _diag-s012-profil.mjs) : un compte p-sim5-m0X
    // jamais passe par l'onboarding est REDIRIGE vers /ma/heute avec la carte
    // « Willkommen, <Prenom> ! » par-dessus, quelle que soit la cible visee —
    // /profil n'est jamais atteint tant qu'elle n'est pas fermee. Explique les
    // deux echecs identiques (5/5 comptes, versuche=45-46) des passes precedentes :
    // ce n'etait pas une charge machine, c'etait cette carte. On la ferme par son
    // propre bouton (« Später einrichten — direkt zur App », pas invente) avant
    // de viser /profil, sans rien cocher a sa place (une date de naissance n'est
    // pas une donnee du scenario).
    const spaeter = c.page.getByRole("button", { name: /Später einrichten/ });
    o.onboarding_vu = await spaeter.count().then((n) => n > 0).catch(() => false);
    if (o.onboarding_vu) { await spaeter.click(); await c.page.waitForTimeout(600); }
    // T15, 25.10.2026 — second correctif d'instrument : la route MA est
    // "/ma/profil", pas "/profil" (vérifié par t15-diag-s012-profil.mjs,
    // qui atteint la section 🎓 en quelques secondes par cette route). Avec
    // "/profil" seul, `navigieren` rendait "déjà sur /profil" sans jamais
    // poser la coque Mitarbeiter — d'où l'échec 5/5 à chaque passe
    // précédente, qui n'était ni une lenteur machine ni un défaut Josan.
    o.nav = await navigieren(c.page, "/ma/profil");
    o.attente_pose = await attendreProfilPose(c.page);
    const secNachweise = c.page.locator('section.sec:has(span.sec-n:text("🎓"))').first();
    o.avant = await secNachweise.innerText().catch(() => null);
    await secNachweise.locator('input.inp[placeholder^="Bezeichnung"]').fill(ma.type);
    // DatumFeld : input[type=date] natif sous le calque.
    await secNachweise.locator('input[type="date"]').fill(ABLAUF);
    await secNachweise.getByRole("button", { name: "Speichern" }).click();
    await c.page.waitForTimeout(1500);
    o.toast = await c.page.locator('[data-testid="toast"]').first().innerText().catch(() => null);
    o.apres_sans_reload = await secNachweise.innerText().catch(() => null);
    o.ligne_visible_sans_reload = (o.apres_sans_reload || "").includes(ma.type);
    // Relecture apres rechargement complet — jamais confiance dans le DOM courant.
    await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
    await navigieren(c.page, "/ma/profil");
    await attendreProfilPose(c.page);
    const secApresReload = c.page.locator('section.sec:has(span.sec-n:text("🎓"))').first();
    o.apres_reload = await secApresReload.innerText().catch(() => null);
    o.ligne_persiste_apres_reload = (o.apres_reload || "").includes(ma.type);
    await secApresReload.screenshot({ path: join(dossierPreuve("S012-" + ma.id), "meine-nachweise-apres-reload.png") }).catch(() => {});
    // Lecture de "Meine Unterweisungen & Schulungen" (vide a ce stade — S018 s'y appuiera plus tard).
    const secUw = c.page.locator('section.sec:has(span.sec-n:text("🛡"))').first();
    o.unterweisungen_texte = await secUw.innerText().catch(() => null);
    o.ecritures = ecritures;
  } catch (e) { o.erreur = e.message; }
  finally { off(); await fermerCompte(c); }
  return o;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const resultat = { quand: new Date().toISOString(), S012: {} };
  for (const ma of MA) {
    resultat.S012[ma.id] = await uneSession(browser, hotes, ma).catch((e) => ({ erreur_fatale: e.message }));
  }
  await browser.close().catch(() => {});
  const dirJ = dossierPreuve("chap3-journal");
  mkdirSync(dirJ, { recursive: true });
  const pfad = join(dirJ, `S012-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(resultat, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(resultat, null, 2));
}
main().catch((e) => { console.error("chap3 S012 : ECHEC FATAL", e); process.exit(2); });
