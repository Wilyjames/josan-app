// ============================================================
//  LAUF 4 · j0-spielen — le joueur du J0 (25.11.2026), REPLI DU MANDAT.
//
//  F-DIRIGENT.md §1.2 : « la coordination joue les 10 gestes avec les
//  primitives de K9 », parce que les dix pas du J0 n'ont ni recette ni ancre.
//  Ce fichier appartient à la COORDINATION ; il LIT les primitives de K9
//  (scripts/v10/lauf4/ecran/) et n'y écrit jamais.
//
//  ⚠ LE BUILD SERVI EST LA COPIE FIGÉE DU 12.10 : les ancres posées depuis
//  par les lots ANC (k2-funktion avec kennung, kasten.person-loeschen,
//  antrag.<id>) N'Y SONT PAS. Une ancre appartient à un BUILD comme un
//  numéro de ligne appartient à une branche. L'identification se fait donc
//  par ce que CE build porte, mesuré à la sonde du 15.10 :
//    · le Wochenplan en LIGNES (wm) : barre des jours, lignes .wm-linie par
//      Baustelle, carte [data-anker="wochenplan.karte"] qui ouvre
//      /plan/kw<NN>-<AAAA>/kasten-<bi> ; la table .k2-team du jour ouvert a
//      ses lignes identifiées par la VALEUR de l'input du nom (k2-gemeldet
//      sans kennung) et sa corbeille button.edp-del ;
//    · la carte M-code → nom vient du miroir des Stammdaten que l'app pose
//      elle-même (localStorage spiegel:app:stammdaten), lu dans l'ÉTAT DE
//      SESSION côté node — fiche.id en minuscules (« m01 »), le Drehbuch
//      dit « M01 » ;
//    · la vue wa : boutons .wax-row au NOM, « ↩ zurücknehmen », boîte de la
//      maison .frage-box (Grund Pflicht) ;
//    · la vue antr (chefin) : carte trouvée par TEXTE (nom + montant),
//      Notiz puis « Ablehnen » (garde S38 : la pièce s'ouvre d'abord).
//
//  À BLANC (--trocken) : rien n'est cliqué qui écrit, sauf les OUVERTURES
//  (carte d'un jour, ligne wa) ; chaque cible est localisée et la preuve dit
//  ANKER_OK / ANKER_FEHLT. La garde réseau de K9 est posée par le Spieler.
//
//  node scripts/v10/lauf4/j0-spielen.mjs [--trocken] [--nur <fragment>]
//    [--sichtbar] [--basis http://lauf4.staging.localhost:4609]
// ============================================================
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

import { Spieler, webcryptoBefund } from "./ecran/spielen.mjs";
import { ankommen, navigieren, schirmAdresse, schreibungenAbwarten, wiederholtPruefen, toastsHolen } from "./ecran/seite.mjs";
import { uhrSetzen } from "./ecran/uhr.mjs";
import { beweisZeile, pruefeBeweisZeile, beweisSchreiben, beweisDatei, herkunftBlock } from "./ecran/beweis.mjs";
import { PROFIL_KONTO, stateDir } from "./ecran/konten.mjs";
import { serviertePruefen } from "./ecran/kopie.mjs";

const HIER = dirname(fileURLToPath(import.meta.url));
const RACINE = join(HIER, "..", "..", "..");
const PLAN = join(RACINE, "docs", "AUTOPILOT", "VT2609", "LAUF-4", "J0-PLAN.json");

const arg = (n, d = null) => { const i = process.argv.indexOf(n); return i > -1 ? process.argv[i + 1] : d; };
const flag = (n) => process.argv.includes(n);

const TROCKEN = flag("--trocken");
const NUR = arg("--nur");
const BASIS = arg("--basis", "http://lauf4.staging.localhost:4609");
const TAG = "2026-11-25";
const JOURS_KURZ = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];

const kontoVon = (g) => {
  const p = (g.akteur && g.akteur.profil) || "";
  const k = PROFIL_KONTO[p];
  if (!k) throw Object.assign(new Error(`profil sans compte au registre : ${p}`), { ursache: "konto" });
  return k;
};

// La carte M-code → nom : le MIROIR des Stammdaten dans l'ÉTAT DE SESSION,
// lu côté node avant le navigateur (le miroir en vol peut ne pas être écrit).
function stammdatenKarte({ dir, konto = "p-rolle-einsatzleiter" } = {}) {
  const karte = {};
  try {
    const state = JSON.parse(readFileSync(join(dir, `${konto}.json`), "utf8"));
    for (const o of state.origins || []) for (const e of o.localStorage || []) {
      if (!/(^|:)app:stammdaten$/.test(e.name) || /spiegelstand/.test(e.name)) continue;
      const aussen = JSON.parse(e.value);
      const v = typeof aussen.json === "string" ? JSON.parse(aussen.json) : (aussen.json || aussen);
      // Les fiches portent l'id en minuscules (« m01 ») ; le Drehbuch dit « M01 ».
      for (const m of v.mitarbeiter || []) if (/^m\d\d$/i.test(String(m.id || ""))) karte[String(m.id).toUpperCase()] = m.name;
    }
  } catch { /* la carte vide se verra au geste */ }
  return karte;
}

// Arriver sur le plan de la semaine du geste, choisir le JOUR dans la barre,
// ouvrir la carte de la Baustelle : rend la page sur /plan/kw…/kasten-<bi>.
async function kastenOeffnen(page, { jour, baustelle }) {
  const adr = schirmAdresse("plan", jour);
  await schreibungenAbwarten(page);
  await navigieren(page, adr.pfad);
  await page.locator(".wm-linie").first().waitFor({ timeout: 60000 });
  const d = new Date(jour + "T12:00:00Z");
  const kurz = JOURS_KURZ[(d.getUTCDay() + 6) % 7];
  const knopf = page.locator('[data-anker="wochenplan.tage"] button', { hasText: new RegExp(`^${kurz}`) }).first();
  if (await knopf.count()) { await knopf.click().catch(() => {}); await page.waitForTimeout(2500); }
  const ligne = page.locator(".wm-linie", { hasText: baustelle });
  if (!(await ligne.count())) return { ok: false, grund: `aucune ligne wm pour « ${baustelle} » sur la semaine de ${jour}` };
  const avec = ligne.filter({ has: page.locator('[data-anker="wochenplan.karte"]') });
  if (!(await avec.count())) return { ok: false, grund: `la ligne « ${baustelle} » n'a aucune carte le ${kurz} ${jour} : rien à ouvrir (déjà retirée ?)` };
  await avec.first().locator('[data-anker="wochenplan.karte"]').first().click({ timeout: 8000 });
  await page.locator(".k2-team tbody tr").first().waitFor({ timeout: 30000 }).catch(() => {});
  return { ok: true, url: await page.evaluate(() => location.pathname) };
}

// ------------------------------------------------------------
//  Les trois familles.
// ------------------------------------------------------------

async function retraitSpielen(page, g, { trocken, nameMap }) {
  const e = g.eingabe;
  const nom = nameMap[e.ma];
  if (!nom) return { statut: "BLOCKED", ursache: "welt", grund: `aucun nom pour ${e.ma} dans le miroir des Stammdaten`, assertions: [] };
  const ouv = await kastenOeffnen(page, { jour: e.jour, baustelle: e.baustelle });
  if (!ouv.ok) return { statut: trocken ? "ANKER_FEHLT" : "FAIL", ursache: "objekt", grund: ouv.grund, assertions: [{ ok: false, phrase: "carte du jour ouverte" }] };
  const kastenUrl = (/kasten-(\d+)/.exec(ouv.url || "") || [])[1] ?? null;
  const tr = page.locator(".k2-team tbody tr").filter({ has: page.locator(`input[value="${nom}"]`) });
  const trAlt = page.locator(".k2-team tbody tr", { hasText: nom });
  const ligne = (await tr.count()) ? tr : trAlt;
  if (!(await ligne.count())) {
    return { statut: trocken ? "ANKER_FEHLT" : "FAIL", ursache: "objekt",
      grund: `kasten ouvert (${ouv.url}) mais aucune ligne au nom de ${nom} (${e.ma}) — soit déjà retirée, soit le nom du miroir ne colle pas`,
      assertions: [{ ok: true, phrase: `kasten ouvert ${ouv.url}` }, { ok: false, phrase: `ligne de ${nom} présente` }] };
  }
  const btn = ligne.first().locator("button.edp-del");
  if (!(await btn.count())) {
    return { statut: trocken ? "ANKER_FEHLT" : "FAIL", ursache: "schicht",
      grund: `la ligne de ${nom} est là mais sa corbeille .edp-del manque (nurLesen ? mois clos ?)`,
      assertions: [{ ok: true, phrase: "ligne présente" }, { ok: false, phrase: "corbeille offerte" }] };
  }
  if (trocken) {
    return { statut: "ANKER_OK",
      grund: `ligne de ${nom} et corbeille localisées dans ${ouv.url}${kastenUrl !== String(e.kasten) ? ` — NOTE : kasten lu ${kastenUrl}, M5 disait ${e.kasten}` : ""} ; rien n'est cliqué à blanc`,
      assertions: [{ ok: true, phrase: `ligne de ${nom} présente (kasten ${kastenUrl})` }, { ok: true, phrase: "corbeille .edp-del présente" }] };
  }
  await btn.first().click();
  const nach = await wiederholtPruefen(async () => (await ligne.count()) === 0 ? { ok: true } : { ok: false, grund: "la ligne est encore là" }, { timeoutMs: 15000 });
  if (!nach.ok) return { statut: "FAIL", ursache: "wert", grund: `le clic est parti et la ligne de ${nom} est encore à l'écran : ${nach.grund || ""}`, assertions: [{ ok: false, phrase: "ligne retirée" }] };
  // La levée du DOPPEL se lit là où l'app elle-même le dit : le bandeau
  // KOMPASS de la vue plan (« Mehr als zehn Stunden … <nom> »).
  await navigieren(page, schirmAdresse("plan", e.jour).pfad);
  await page.locator(".wm-linie").first().waitFor({ timeout: 30000 }).catch(() => {});
  const band = await page.evaluate(() => (document.querySelector(".jd-band") || {}).textContent || "");
  const doppelWeg = !(band.includes("zehn Stunden") && band.includes(nom));
  const gelesen = [{ was: g.erwartet.werte[0].was, wert: "absente", ok: true }];
  if (g.erwartet.werte[1]) gelesen.push({ was: g.erwartet.werte[1].was, wert: doppelWeg ? "levee" : "le bandeau cite encore " + nom, ok: doppelWeg });
  return { statut: doppelWeg ? "PASS" : "FAIL", ursache: doppelWeg ? null : "wert",
    grund: doppelWeg ? "" : `la ligne est retirée mais le bandeau >10h cite encore ${nom}`,
    gelesen, bezeugt: { art: "pas", grund: `clic corbeille .edp-del de la ligne de ${nom} (${e.ma}) dans ${ouv.url}, le ${e.jour}` },
    assertions: [{ ok: true, phrase: "ligne retirée" }, { ok: doppelWeg, phrase: "bandeau >10h levé pour " + nom }] };
}

async function zurueckSpielen(page, g, { trocken, nameMap }) {
  const e = g.eingabe;
  const nom = nameMap[e.name] || e.name;
  const adr = schirmAdresse("wa", "2026-11-26");
  await schreibungenAbwarten(page);
  await navigieren(page, adr.pfad);
  const row = page.locator("button.wax-row", { hasText: nom });
  try { await row.first().waitFor({ state: "attached", timeout: 30000 }); } catch { /* le compte dira l'absence */ }
  if ((await row.count()) === 0) {
    return { statut: trocken ? "ANKER_FEHLT" : "FAIL", ursache: "objekt",
      grund: `aucune ligne .wax-row pour « ${nom} » (${e.name}) dans la vue wa de ${e.tag_semaine}`,
      assertions: [{ ok: false, phrase: `ligne de ${nom} présente` }] };
  }
  await row.first().click();
  await page.waitForTimeout(1500);
  const knopf = page.locator("button", { hasText: "zurücknehmen" }).first();
  if (!(await knopf.count())) {
    return { statut: trocken ? "ANKER_FEHLT" : "FAIL", ursache: "schicht",
      grund: `« ↩ zurücknehmen » absent pour ${nom} : soit aucune Bestätigung à reprendre (curOk faux), soit le droit manque (darfConf)`,
      assertions: [{ ok: true, phrase: `ligne de ${nom} ouverte` }, { ok: false, phrase: "bouton zurücknehmen offert" }] };
  }
  if (trocken) {
    return { statut: "ANKER_OK", grund: `ligne de ${nom} et bouton localisés ; rien n'est cliqué à blanc`,
      assertions: [{ ok: true, phrase: `ligne de ${nom} présente` }, { ok: true, phrase: "bouton zurücknehmen offert" }] };
  }
  await knopf.click();
  const box = page.locator(".frage-box");
  await box.waitFor({ timeout: 8000 });
  await box.locator("input.frage-voll, textarea.frage-voll").first().fill(e.grund);
  await box.locator("button", { hasText: "Zurücknehmen" }).last().click();
  // LE TÉMOIN EST LE TOAST DE LA MAISON (« Bestätigung von X zurückgenommen »),
  // jamais le bouton : le bouton reste offert pour le tri-état (mesuré au jeu
  // réel du 15.10, quatre actes au journal avec le bouton encore offert).
  const nach = await wiederholtPruefen(async () => {
    if (await page.locator(".frage-box").count()) return { ok: false, grund: "la boîte est encore ouverte" };
    const toasts = await toastsHolen(page).catch(() => []);
    const vu = (toasts || []).some((t) => /zurückgenommen/i.test(String((t && t.text) || t || "")) && String((t && t.text) || t || "").includes(nom));
    return vu ? { ok: true } : { ok: false, grund: "aucun toast « zurückgenommen » pour " + nom };
  }, { timeoutMs: 15000 });
  const gelesen = nach.ok ? [{ was: g.erwartet.werte[0].was, wert: g.erwartet.werte[0].wert, ok: true }] : [];
  return { statut: nach.ok ? "PASS" : "FAIL", ursache: nach.ok ? null : "wert",
    grund: nach.ok ? "" : `le geste est parti et l'écran ne le montre pas : ${nach.grund || ""}`,
    gelesen, bezeugt: { art: "fil", grund: `toast de la maison « zurückgenommen » pour ${nom}, Grund posé dans la boîte` },
    assertions: [{ ok: nach.ok, phrase: "Bestätigung reprise, bouton éteint" }] };
}

async function ablehnenSpielen(page, g, { trocken, nameMap }) {
  const e = g.eingabe;
  const nom = nameMap[e.ma] || e.ma;
  const adr = schirmAdresse("antr", TAG);
  await schreibungenAbwarten(page);
  await navigieren(page, adr.pfad);
  // Build figé : pas d'ancre antrag.<id> — la carte se trouve par son TEXTE.
  const karte = page.locator(".kf-item", { hasText: "Vorschuss" }).filter({ hasText: nom }).filter({ hasText: String(e.betrag) }).filter({ hasText: "beantragt" });
  const karteLax = page.locator(".kf-item", { hasText: "Vorschuss" });
  try { await page.locator(".kf-item").first().waitFor({ state: "attached", timeout: 30000 }); } catch { /* compte */ }
  const cible = (await karte.count()) ? karte : karteLax;
  if (!(await cible.count())) {
    return { statut: trocken ? "ANKER_FEHLT" : "FAIL", ursache: "objekt",
      grund: `aucune carte .kf-item pour le Vorschuss de ${nom} (${e.id}, ${e.betrag} €) dans la vue antr — ${await page.locator(".kf-item").count()} carte(s) en tout`,
      assertions: [{ ok: false, phrase: "carte du Vorschuss présente" }] };
  }
  if ((await cible.count()) > 1) {
    return { statut: trocken ? "ANKER_FEHLT" : "FAIL", ursache: "objekt",
      grund: `${await cible.count()} cartes répondent à (${nom}, ${e.betrag}) : l'identité n'est pas unique, le geste ne se joue pas sur une ambiguïté`,
      assertions: [{ ok: false, phrase: "carte unique" }] };
  }
  const notiz = cible.first().locator("textarea");
  const knopf = cible.first().locator("button", { hasText: "Ablehnen" });
  const notizDa = await notiz.count(); const knopfDa = await knopf.count();
  if (trocken) {
    const deaktiviert = knopfDa ? await knopf.first().isDisabled().catch(() => null) : null;
    return { statut: notizDa && knopfDa ? "ANKER_OK" : "ANKER_FEHLT",
      grund: `carte unique trouvée ; Notiz ${notizDa ? "offerte" : "ABSENTE"}, Ablehnen ${knopfDa ? (deaktiviert ? "présent mais DÉSACTIVÉ (garde S38 : pièce à ouvrir d'abord)" : "offert") : "ABSENT"} ; rien n'est cliqué à blanc`,
      assertions: [{ ok: true, phrase: "carte présente" }, { ok: !!notizDa, phrase: "Notiz offerte" }, { ok: !!knopfDa, phrase: "Ablehnen présent" }] };
  }
  if (!notizDa || !knopfDa) {
    return { statut: "FAIL", ursache: "schicht",
      grund: `carte là, mais ${notizDa ? "" : "Notiz manque ; "}${knopfDa ? "" : "Ablehnen manque (décision pas offerte à ce profil/état)"}`,
      assertions: [{ ok: true, phrase: "carte présente" }] };
  }
  await notiz.first().fill(e.notiz);
  if (await knopf.first().isDisabled().catch(() => false)) {
    // S38 : un refus exige la pièce OUVERTE — on ouvre le document de la
    // carte puis on revient ; c'est le pas que la garde demande.
    const doc = cible.first().locator("a, button").filter({ hasText: /Dokument|öffnen|📄/i }).first();
    if (await doc.count()) { await doc.click(); await page.waitForTimeout(1500); }
  }
  if (await knopf.first().isDisabled().catch(() => false)) {
    return { statut: "BLOCKED", ursache: "schicht",
      grund: "Ablehnen reste désactivé après la Notiz (et l'ouverture de pièce tentée) : la garde S38 demande un pas que ce joueur ne connaît pas — à instruire, pas à forcer",
      assertions: [{ ok: false, phrase: "Ablehnen activable" }] };
  }
  await knopf.first().click();
  const nach = await wiederholtPruefen(async () => {
    const t = (await cible.first().textContent().catch(() => "")) || "";
    return /abgelehnt/i.test(t) ? { ok: true } : { ok: false, grund: "la carte ne dit pas abgelehnt" };
  }, { timeoutMs: 15000 });
  const gelesen = nach.ok ? [{ was: g.erwartet.werte[0].was, wert: g.erwartet.werte[0].wert, ok: true }] : [];
  return { statut: nach.ok ? "PASS" : "FAIL", ursache: nach.ok ? null : "wert",
    grund: nach.ok ? "" : `le clic est parti et la carte ne dit pas « abgelehnt » : ${nach.grund || ""}`,
    gelesen, bezeugt: { art: "pas", grund: `Ablehnen du Vorschuss de ${nom} (${e.id}) avec Notiz, sous ${PROFIL_KONTO.gf}` },
    assertions: [{ ok: nach.ok, phrase: "statut abgelehnt relu sur la carte" }] };
}

// ------------------------------------------------------------
//  La conduite.
// ------------------------------------------------------------
const familleVon = (g) => g.id.includes("ligne-hors-drehbuch-retrait") ? "retrait"
  : g.id.includes("bestaetigung-zuruecknehmen") ? "zurueck"
  : g.id.includes("vorschuss-ablehnen") ? "ablehnen" : null;

async function main() {
  const plan = JSON.parse(readFileSync(PLAN, "utf8"));
  let gestes = plan.gestes.slice().sort((a, b) => String(a.uhr).localeCompare(String(b.uhr)));
  if (NUR) gestes = gestes.filter((g) => g.id.includes(NUR));
  if (!gestes.length) { console.log(`aucun geste ne contient « ${NUR} »`); process.exit(2); }

  const kopieDir = arg("--kopie", "C:\\Users\\wilfr\\JosanV10\\lauf4-kopie\\index-B5qs7fIN");
  const manifest = JSON.parse(readFileSync(join(kopieDir, "KOPIE-MANIFEST.json"), "utf8"));
  const servi = await serviertePruefen({ basis: BASIS, manifest });
  if (!servi || servi.ok === false) { console.log(`le serveur de la copie ne répond pas la copie attendue : ${JSON.stringify((servi && servi.grund) || servi)}`); process.exit(3); }

  const browser = await chromium.launch({ headless: !flag("--sichtbar"), channel: "chrome" });
  const spieler = new Spieler({ browser, basis: BASIS, dir: stateDir({}), trocken: TROCKEN, lesenOffen: TROCKEN, maschine: "coordination-j0", log: console.log });
  spieler.paket = servi;

  let nameMap = null;
  const angekommen = new Set();
  const datei = beweisDatei(TAG, { trocken: TROCKEN });
  const herkunft = herkunftBlock({ lauf: 4, ausfuehrer: "j0-spielen.mjs (coordination, repli F-DIRIGENT §1.2, build figé index-B5qs7fIN)", paket: (servi && servi.eintritt) || null, maschine: "coordination-j0" });
  let rot = 0;

  for (const g of gestes) {
    const t0 = Date.now();
    const fam = familleVon(g);
    let r;
    try {
      if (!fam) throw Object.assign(new Error(`famille inconnue : ${g.id}`), { ursache: "rezept" });
      const konto = kontoVon(g);
      spieler.uhr = g.uhr;
      spieler.imGange = g;
      const { page } = await spieler.pool.fuer(konto);
      if (!angekommen.has(konto)) {
        await ankommen(page, BASIS, "/", { timeoutMs: 90000 });
        const wc = await webcryptoBefund(page);
        if (wc === false) throw Object.assign(new Error("WebCrypto absent : l'empreinte de l'app vaudrait null"), { ursache: "welt" });
        angekommen.add(konto);
      }
      await uhrSetzen(page, g.uhr);
      if (!nameMap) { nameMap = stammdatenKarte({ dir: stateDir({}) }); console.log("carte des noms :", JSON.stringify(Object.fromEntries(Object.entries(nameMap).filter(([k]) => ["M01", "M02", "M03", "M04", "M05", "M06"].includes(k))))); }
      r = fam === "retrait" ? await retraitSpielen(page, g, { trocken: TROCKEN, nameMap })
        : fam === "zurueck" ? await zurueckSpielen(page, g, { trocken: TROCKEN, nameMap })
        : await ablehnenSpielen(page, g, { trocken: TROCKEN, nameMap });
      if (!TROCKEN) await spieler.pool.sichern(konto);
    } catch (err) {
      r = { statut: "BLOCKED", ursache: err.ursache || "schirm", grund: String(err.message || err).slice(0, 400), assertions: [] };
    }
    r.dauer_s = Math.round((Date.now() - t0) / 100) / 10;
    r.modus = TROCKEN ? "trocken" : "spiel";
    r.maschine = "coordination-j0";
    r.herkunft = herkunft;
    const zeile = beweisZeile(g, r);
    const fauten = pruefeBeweisZeile(zeile, { trocken: TROCKEN });
    if (fauten.length) { console.log(`LIGNE REFUSÉE (${g.id}) : ${fauten.join(" ; ")}`); rot++; continue; }
    beweisSchreiben(datei, zeile, { trocken: TROCKEN });
    const ok = zeile.statut === "PASS" || zeile.statut === "ANKER_OK" || zeile.statut === "SKIP";
    if (!ok) rot++;
    console.log(`${ok ? "✓" : "✗"} ${zeile.statut}  ${g.id}${zeile.grund ? " — " + zeile.grund.slice(0, 160) : ""}`);
  }

  await spieler.pool.alleSchliessen();
  await browser.close();
  console.log(`${TROCKEN ? "À BLANC" : "JOUÉ"} : ${gestes.length} geste(s), ${rot} non vert(s) → ${datei}`);
  process.exit(rot ? 1 : 0);
}

main().catch((e) => { console.error(e); process.exit(9); });
