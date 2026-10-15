// ============================================================
//  LAUF 4 · j0-spielen — le joueur du J0 (25.11.2026), REPLI DU MANDAT.
//
//  F-DIRIGENT.md §1.2 : « la coordination joue les 10 gestes avec les
//  primitives de K9 », parce que les dix pas du J0 n'ont ni recette ni ancre
//  (les motifs d'excuse de M5 vivent dans J0-PLAN.json, ecran.motif). Ce
//  fichier appartient à la COORDINATION ; il LIT les primitives de K9
//  (scripts/v10/lauf4/ecran/) et n'y écrit jamais.
//
//  Trois familles, identifiées PAR LE NOM comme le mandat le permet pour le
//  seul J0 — jamais un sélecteur de classe sans attribut de donnée quand un
//  attribut existe :
//    · ligne-hors-drehbuch-retrait : la cellule du Wochenplan (vue « plan »),
//      trouvée par select[data-anker="k2-funktion"][data-tag][data-kasten]
//      [data-ma], corbeille `button.edp-del` du même <tr> (delP, sans boîte) ;
//    · bestaetigung-zuruecknehmen : vue « wa », bouton .wax-row du nom, puis
//      « ↩ zurücknehmen » et la boîte de la maison (.frage-box, Grund Pflicht) ;
//    · vorschuss-ablehnen : vue « antr » sous p-rolle-chefin, carte
//      [data-anker="antrag.<id>"], Notiz puis « ✕ Ablehnen ».
//
//  À BLANC (--trocken) : rien n'est cliqué qui écrit ; chaque cible est
//  LOCALISÉE et la ligne de preuve dit ANKER_OK / ANKER_FEHLT. La garde
//  réseau de K9 est posée par le Spieler (trocken), et seul l'origine de la
//  copie figée répond.
//
//  node scripts/v10/lauf4/j0-spielen.mjs [--trocken] [--nur <fragment>]
//    [--sichtbar] [--basis http://lauf4.staging.localhost:4609]
// ============================================================
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

import { Spieler, webcryptoBefund } from "./ecran/spielen.mjs";
import { ankommen, navigieren, schirmAdresse, schreibungenAbwarten, wiederholtPruefen } from "./ecran/seite.mjs";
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

// Le compte du geste : la table de la maison (PROFIL_KONTO), jamais le texte
// que M5 a laissé (« compte exact non relevé par M5 »).
const kontoVon = (g) => {
  const p = (g.akteur && g.akteur.profil) || "";
  const k = PROFIL_KONTO[p];
  if (!k) throw Object.assign(new Error(`profil sans compte au registre : ${p}`), { ursache: "konto" });
  return k;
};

// ------------------------------------------------------------
//  Les trois familles. Chacune rend { statut, grund, gelesen, bezeugt,
//  assertions, ursache? } ; à blanc, statut ∈ ANKER_OK / ANKER_FEHLT.
// ------------------------------------------------------------

async function retraitSpielen(page, g, { trocken, nameMap }) {
  const e = g.eingabe;
  // 15.10 : le Wochenplan rend la vue en LIGNES (wm) ; la table k2 ne se
  // rend qu'une fois le jour OUVERT par sa carte (wochenplan.karte →
  // onOpen(bi, d), « Nur diesen Tag öffnen »). On ouvre d'abord la carte de
  // la Baustelle du geste sur son jour, puis les attributs de donnée de la
  // table font l'identification, comme avant.
  const zeile = page.locator('[data-anker="wochenplan.zeile"]', { hasText: e.baustelle });
  try { await zeile.first().waitFor({ state: "attached", timeout: 25000 }); } catch { /* le compte dira l'absence */ }
  if (await zeile.count()) {
    const karte = zeile.first().locator('[data-anker="wochenplan.karte"]');
    if (await karte.count()) {
      // Le jeudi 26.11 : la carte qui porte l'heure du geste, sinon la première.
      const avecZeit = karte.filter({ hasText: (e.uhrzeit_en_trop || "").split("-")[0] || ":" });
      await ((await avecZeit.count()) ? avecZeit.first() : karte.first()).click({ timeout: 8000 }).catch(() => {});
      await page.waitForTimeout(3000);
    }
  }
  const sel = `select[data-anker="k2-funktion"][data-tag="${e.jour}"][data-ma="${e.ma}"]`;
  const loc = page.locator(sel);
  try { await loc.first().waitFor({ state: "attached", timeout: 25000 }); } catch { /* le compte dira l'absence */ }
  const n0 = await loc.count();
  // La carte du nom : la ligne porte le nom effectif à côté (NamensWahl) ;
  // on le récolte pour la famille « wa », où seul le nom s'affiche.
  try {
    const tr0 = loc.first().locator("xpath=ancestor::tr[1]");
    const nm = await tr0.locator("input").first().inputValue({ timeout: 2000 }).catch(() => null);
    if (nm && e.ma) nameMap.set(e.ma, nm.trim());
  } catch { /* la carte du nom est un confort, jamais une condition */ }
  if (n0 === 0) {
    return { statut: trocken ? "ANKER_FEHLT" : "FAIL", ursache: "objekt",
      grund: `aucune cellule ${e.ma} (kasten ${e.kasten}, ${e.jour}) : la ligne à retirer n'est pas à l'écran — soit déjà retirée, soit la semaine affichée n'est pas la bonne`,
      assertions: [{ ok: false, phrase: `cellule ${sel} présente` }] };
  }
  const tr = loc.first().locator("xpath=ancestor::tr[1]");
  const btn = tr.locator("button.edp-del");
  const btnDa = await btn.count();
  if (!btnDa) {
    return { statut: trocken ? "ANKER_FEHLT" : "FAIL", ursache: "schicht",
      grund: `la cellule ${e.ma} est là mais sa corbeille .edp-del manque dans le <tr> (nurLesen ? mois clos ?)`,
      assertions: [{ ok: true, phrase: "cellule présente" }, { ok: false, phrase: "corbeille .edp-del dans la ligne" }] };
  }
  if (trocken) {
    const kastenLu = await loc.first().getAttribute("data-kasten").catch(() => null);
    return { statut: "ANKER_OK",
      grund: `cellule et corbeille localisées ; rien n'est cliqué à blanc${kastenLu !== String(e.kasten) ? ` — NOTE : kasten lu ${kastenLu}, le plan de M5 disait ${e.kasten} (l'ordre des blocs a bougé, l'identité tient par baustelle+ma+jour)` : ""}`,
      gelesen: [],
      assertions: [{ ok: true, phrase: `cellule ${e.ma} ${e.jour} présente (${n0}, kasten lu ${kastenLu})` }, { ok: true, phrase: "corbeille .edp-del présente" }] };
  }
  await btn.first().click();
  // La vérification ne se déduit pas du clic : la cellule a disparu, et le
  // chip « Doppel: » de ce ma ce jour est levé.
  const nach = await wiederholtPruefen(async () => (await page.locator(sel).count()) === 0 ? { ok: true } : { ok: false, grund: "la cellule est encore là" }, { timeoutMs: 15000 });
  if (!nach.ok) return { statut: "FAIL", ursache: "wert", grund: `le clic est parti et la cellule ${e.ma} est encore à l'écran : ${nach.grund || ""}`,
    assertions: [{ ok: false, phrase: "cellule retirée" }] };
  const doppel = await page.locator(`select[data-anker="k2-funktion"][data-tag="${e.jour}"][data-ma="${e.ma}"]`).locator("xpath=ancestor::tr[1]").locator("text=/Doppel:/").count().catch(() => 0);
  const gelesen = [
    { was: g.erwartet.werte[0].was, wert: "absente", ok: true },
  ];
  if (g.erwartet.werte[1]) gelesen.push({ was: g.erwartet.werte[1].was, wert: doppel === 0 ? "levee" : `encore ${doppel} chip(s) Doppel`, ok: doppel === 0 });
  return { statut: doppel === 0 ? "PASS" : "FAIL", ursache: doppel === 0 ? null : "wert",
    grund: doppel === 0 ? "" : "la ligne est retirée mais un chip Doppel reste sur ce ma ce jour",
    gelesen, bezeugt: { art: "pas", grund: `clic corbeille .edp-del de la ligne (kasten ${e.kasten}, ma ${e.ma}, ${e.jour})` },
    assertions: [{ ok: true, phrase: "cellule retirée" }, { ok: doppel === 0, phrase: "chip Doppel levé" }] };
}

async function zurueckSpielen(page, g, { trocken, nameMap }) {
  const e = g.eingabe;
  const name = nameMap.get(e.name) || e.name;
  const row = page.locator("button.wax-row", { hasText: name });
  try { await row.first().waitFor({ state: "attached", timeout: 25000 }); } catch { /* le compte dira l'absence */ }
  if ((await row.count()) === 0) {
    return { statut: trocken ? "ANKER_FEHLT" : "FAIL", ursache: "objekt",
      grund: `aucune ligne .wax-row pour « ${name} » (eingabe.name=${e.name}) dans la vue wa de la semaine ${e.tag_semaine}`,
      assertions: [{ ok: false, phrase: `ligne de ${name} présente` }] };
  }
  await row.first().click();
  const knopf = page.locator("button", { hasText: "zurücknehmen" }).first();
  const da = await knopf.count();
  if (!da) {
    return { statut: trocken ? "ANKER_FEHLT" : "FAIL", ursache: "schicht",
      grund: `« ↩ zurücknehmen » absent pour ${name} : soit aucune Bestätigung à reprendre (curOk faux), soit le droit manque (darfConf)`,
      assertions: [{ ok: true, phrase: `ligne de ${name} ouverte` }, { ok: false, phrase: "bouton zurücknehmen offert" }] };
  }
  if (trocken) {
    return { statut: "ANKER_OK", grund: "ligne et bouton localisés ; rien n'est cliqué à blanc",
      assertions: [{ ok: true, phrase: `ligne de ${name} présente` }, { ok: true, phrase: "bouton zurücknehmen offert" }] };
  }
  await knopf.click();
  const box = page.locator(".frage-box");
  await box.waitFor({ timeout: 8000 });
  await box.locator("input.frage-voll, textarea.frage-voll").first().fill(e.grund);
  await box.locator("button", { hasText: "Zurücknehmen" }).last().click();
  // Relu : la boîte se ferme, et le bouton n'est plus offert (curOk retombe).
  const nach = await wiederholtPruefen(async () => {
    if (await page.locator(".frage-box").count()) return { ok: false, grund: "la boîte est encore ouverte" };
    const encore = await page.locator("button", { hasText: "zurücknehmen" }).count();
    return encore === 0 ? { ok: true } : { ok: false, grund: "le bouton zurücknehmen est encore offert" };
  }, { timeoutMs: 15000 });
  const gelesen = nach.ok ? [{ was: g.erwartet.werte[0].was, wert: g.erwartet.werte[0].wert, ok: true }] : [];
  return { statut: nach.ok ? "PASS" : "FAIL", ursache: nach.ok ? null : "wert",
    grund: nach.ok ? "" : `le geste est parti et l'écran ne le montre pas : ${nach.grund || ""}`,
    gelesen, bezeugt: { art: "pas", grund: `zurücknehmen de ${name}, Grund posé dans la boîte de la maison` },
    assertions: [{ ok: nach.ok, phrase: "Bestätigung reprise, bouton éteint" }] };
}

async function ablehnenSpielen(page, g, { trocken }) {
  const e = g.eingabe;
  const karte = page.locator(`[data-anker="antrag.${e.id}"]`);
  try { await karte.first().waitFor({ state: "attached", timeout: 25000 }); } catch { /* le compte dira l'absence */ }
  if ((await karte.count()) === 0) {
    return { statut: trocken ? "ANKER_FEHLT" : "FAIL", ursache: "objekt",
      grund: `aucune carte [data-anker="antrag.${e.id}"] dans la vue antr`,
      assertions: [{ ok: false, phrase: `carte de l'Antrag ${e.id} présente` }] };
  }
  const notiz = karte.locator("textarea");
  const knopf = karte.locator("button", { hasText: "Ablehnen" });
  const notizDa = await notiz.count(); const knopfDa = await knopf.count();
  if (!notizDa || !knopfDa) {
    return { statut: trocken ? "ANKER_FEHLT" : "FAIL", ursache: "schicht",
      grund: `carte ${e.id} là, mais ${notizDa ? "" : "le champ Notiz manque ; "}${knopfDa ? "" : "le bouton Ablehnen manque (la décision n'est pas offerte à ce profil ou à cet état)"}`,
      assertions: [{ ok: true, phrase: "carte présente" }, { ok: !!notizDa, phrase: "Notiz offerte" }, { ok: !!knopfDa, phrase: "Ablehnen offert" }] };
  }
  if (trocken) {
    const deaktiviert = await knopf.first().isDisabled().catch(() => null);
    return { statut: "ANKER_OK",
      grund: `carte, Notiz et Ablehnen localisés ; rien n'est cliqué à blanc${deaktiviert ? " — ATTENTION : Ablehnen désactivé en l'état (pièce à ouvrir d'abord ?)" : ""}`,
      assertions: [{ ok: true, phrase: "carte présente" }, { ok: true, phrase: "Notiz offerte" }, { ok: !deaktiviert, phrase: "Ablehnen activable sans pas de plus" }] };
  }
  await notiz.first().fill(e.notiz);
  if (await knopf.first().isDisabled().catch(() => false)) {
    // S38 : un refus exige la pièce OUVERTE. On ouvre le document de la carte
    // puis on revient — c'est le pas que la garde demande, pas un contournement.
    const doc = karte.locator("a, button").filter({ hasText: /Dokument|öffnen|📄/i }).first();
    if (await doc.count()) { await doc.click(); await page.waitForTimeout(1500); }
  }
  if (await knopf.first().isDisabled().catch(() => false)) {
    return { statut: "BLOCKED", ursache: "schicht",
      grund: "Ablehnen reste désactivé après la Notiz (et l'ouverture de pièce tentée) : la garde S38 demande un pas que ce joueur ne connaît pas — à instruire, pas à forcer",
      assertions: [{ ok: false, phrase: "Ablehnen activable" }] };
  }
  await knopf.first().click();
  const nach = await wiederholtPruefen(async () => {
    const t = (await karte.textContent().catch(() => "")) || "";
    return /abgelehnt/i.test(t) ? { ok: true, wert: "abgelehnt" } : { ok: false, grund: "la carte ne dit pas abgelehnt" };
  }, { timeoutMs: 15000 });
  const gelesen = nach.ok ? [{ was: g.erwartet.werte[0].was, wert: g.erwartet.werte[0].wert, ok: true }] : [];
  return { statut: nach.ok ? "PASS" : "FAIL", ursache: nach.ok ? null : "wert",
    grund: nach.ok ? "" : `le clic est parti et la carte ne dit pas « abgelehnt » : ${nach.grund || ""}`,
    gelesen, bezeugt: { art: "pas", grund: `Ablehnen de l'Antrag ${e.id} avec Notiz, sous ${PROFIL_KONTO.gf}` },
    assertions: [{ ok: nach.ok, phrase: "statut abgelehnt relu sur la carte" }] };
}

// ------------------------------------------------------------
//  La conduite : un geste après l'autre, dans l'ordre de l'uhr.
// ------------------------------------------------------------
const familleVon = (g) => g.id.includes("ligne-hors-drehbuch-retrait") ? "retrait"
  : g.id.includes("bestaetigung-zuruecknehmen") ? "zurueck"
  : g.id.includes("vorschuss-ablehnen") ? "ablehnen" : null;
const VUE = { retrait: "plan", zurueck: "wa", ablehnen: "antr" };

async function main() {
  const plan = JSON.parse(readFileSync(PLAN, "utf8"));
  let gestes = plan.gestes.slice().sort((a, b) => String(a.uhr).localeCompare(String(b.uhr)));
  if (NUR) gestes = gestes.filter((g) => g.id.includes(NUR));
  if (!gestes.length) { console.log(`aucun geste ne contient « ${NUR} »`); process.exit(2); }

  const kopieDir = arg("--kopie", "C:\\Users\\wilfr\\JosanV10\\lauf4-kopie\\index-B5qs7fIN");
  const manifest = JSON.parse(readFileSync(join(kopieDir, "KOPIE-MANIFEST.json"), "utf8"));
  const servi = await serviertePruefen({ basis: BASIS, manifest });
  if (!servi || servi.ok === false) { console.log(`le serveur de la copie ne répond pas la copie attendue : ${JSON.stringify(servi && servi.grund || servi)}`); process.exit(3); }

  const browser = await chromium.launch({ headless: !flag("--sichtbar"), channel: "chrome" });
  // À blanc, les LECTURES restent ouvertes (le mode non scellé de K9, « et
  // seulement à blanc ») : sans elles le plan est vide et toute absence
  // serait un faux constat. Les écritures restent bloquées par la garde.
  const spieler = new Spieler({ browser, basis: BASIS, dir: stateDir({}), trocken: TROCKEN, lesenOffen: TROCKEN, maschine: "coordination-j0", log: console.log });
  spieler.paket = servi;

  const nameMap = new Map();
  const angekommen = new Set();
  const datei = beweisDatei(TAG, { trocken: TROCKEN });
  const herkunft = herkunftBlock({ lauf: 4, ausfuehrer: "j0-spielen.mjs (coordination, repli F-DIRIGENT §1.2)", paket: servi && servi.eintritt || null, maschine: "coordination-j0" });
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
        if (wc === false) throw Object.assign(new Error("WebCrypto absent : l'empreinte de l'app vaudrait null, aucun « ok » ne serait un acquis"), { ursache: "welt" });
        angekommen.add(konto);
      }
      await uhrSetzen(page, g.uhr);
      const adr = schirmAdresse(VUE[fam], g.eingabe.jour || TAG);
      await schreibungenAbwarten(page);
      await navigieren(page, adr.pfad);
      r = fam === "retrait" ? await retraitSpielen(page, g, { trocken: TROCKEN, nameMap })
        : fam === "zurueck" ? await zurueckSpielen(page, g, { trocken: TROCKEN, nameMap })
        : await ablehnenSpielen(page, g, { trocken: TROCKEN });
      if (!TROCKEN) await spieler.pool.sichern(konto);
    } catch (err) {
      r = { statut: TROCKEN ? "BLOCKED" : "BLOCKED", ursache: err.ursache || "schirm", grund: String(err.message || err).slice(0, 400), assertions: [] };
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
    console.log(`${ok ? "✓" : "✗"} ${zeile.statut}  ${g.id}${zeile.grund ? " — " + zeile.grund : ""}`);
  }

  await spieler.pool.alleSchliessen();
  await browser.close();
  console.log(`${TROCKEN ? "À BLANC" : "JOUÉ"} : ${gestes.length} geste(s), ${rot} non vert(s) → ${datei}`);
  process.exit(rot ? 1 : 0);
}

main().catch((e) => { console.error(e); process.exit(9); });
