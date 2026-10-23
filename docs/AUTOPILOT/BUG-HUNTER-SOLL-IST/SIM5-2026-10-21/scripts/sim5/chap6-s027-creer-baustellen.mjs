// ============================================================
//  SIM5-2026-10-21 · CHAPITRE 6 · S027 — CREER A, B ET C DANS LE WOCHENPLAN.
//
//  Clef de voute nommee par la coordination (22.10 matin) : cinq trains ont
//  prouve a l'ecran que les chantiers A/B/C n'existent pas. Ce script les
//  seme, sous p-rolle-einsatzleiter, a l'ecran du Wochenplan (Kasten), du
//  gabarit reel (bouton « + Baustelle » -> addForDay -> renderKasten,
//  src/legacy/App.jsx), sans valeur inventee.
//
//  CHOIX ASSUMES, NOMMES COMME TELS (memoire : un faux chiffre plausible
//  passe — on ne le laisse jamais passer ici) :
//    - Jour actif = AUJOURD'HUI dans la semaine COURANTE au lancement
//      (CONSIGNES-SIM5.md §note_calendrier de S027 : « semaine de l'exercice
//      = semaine courante au lancement, pas la semaine FIN »), PAS le
//      2026-10-21 litteral de la fixture (DAY0) : ce jour appartenait a une
//      semaine deja passee au moment ou cette ligne joue.
//    - Nom de la Baustelle = le `title` exact de 03-FIXTURE-5-MA.json#sites
//      (« Musterstadt A - deroulement nominal », etc.) — copie, pas invente.
//    - Projekt-Nr. = le `ref` exact de la fixture (SIM-A/B/C) — meme regle.
//    - Kunde = KUNDE-MUSTER (seul client du scenario, cree au chapitre 2,
//      decision §0bis « un seul client, un seul type de LNW »).
//    - Uhrzeit = l'horaire exact du day_shift de la fixture (08:00-16:30
//      pour les trois chantiers, DAY0).
//    - Adresse = « Musterstadt » : repris du SEUL nom de lieu que la fixture
//      donne (adresses des salaries : « Exercice M0x, Musterstadt ») — rien
//      d'invente, juste le nom de ville deja ecrit par la fixture.
//    - A-Nr., Treffpunkt, Ansprechpartner : LA FIXTURE NE LES NOMME PAS.
//      Laisses VIDES et notes comme blanc nomme plutot que remplis d'une
//      valeur plausible — exactement ce que la loi du 15.10 (« un faux
//      chiffre plausible passe ») demande d'eviter.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser, wiederholtPruefen, hausInDerSeite, fuellen, schreibungenAbwarten } from "./aides.mjs";
import { navigieren, refusGelesen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

const ICI = fileURLToPath(new URL(".", import.meta.url));
const RUN_DIR = join(ICI, "..", "..");
const FIXTURE = JSON.parse(readFileSync(join(RUN_DIR, "paket", "03-FIXTURE-5-MA.json"), "utf8"));

// Jour actif choisi : AUJOURD'HUI (TZ=Europe/Berlin), index Lundi=0..Dimanche=6
// (DAYS_S de App.jsx est dans cet ordre europeen).
function indexJourAujourdhui() {
  const now = new Date();
  const jsDay = now.getDay(); // 0=dimanche..6=samedi
  return jsDay === 0 ? 6 : jsDay - 1;
}

async function creerUnChantier(page, site, dIndex, dir) {
  const r = { site: site.id, ref: site.ref, titre: site.title };
  // Horaire reel de la fixture pour ce chantier (DAY0, tous les employes du site).
  const dayShift = (FIXTURE.day_shifts || []).find((x) => x.site === site.id);
  r.horaire_fixture = dayShift ? `${dayShift.start}-${dayShift.end}` : null;

  // Compter les boutons "+ Baustelle" AVANT (verifie qu'on vise la bonne colonne).
  const boutonsAvant = await page.locator(".wm-linie-neu .wm-slot").count();
  r.boutons_avant = boutonsAvant;
  if (dIndex >= boutonsAvant) { r.erreur = `index de jour ${dIndex} hors bornes (${boutonsAvant} colonnes)`; return r; }

  const bouton = page.locator(".wm-linie-neu .wm-slot").nth(dIndex);
  r.bouton_avant_clic = await bouton.evaluate((e) => {
    const b = e.getBoundingClientRect();
    const cs = getComputedStyle(e);
    const top = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2);
    return {
      box: { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) },
      visible: cs.visibility, display: cs.display, pointerEvents: cs.pointerEvents, disabled: !!e.disabled,
      elementAuCentreEstLui: top === e || e.contains(top), elementAuCentreTag: top ? top.tagName + "." + (top.className || "") : null,
    };
  }).catch((e) => ({ erreur: e.message }));
  await bouton.scrollIntoViewIfNeeded().catch(() => {});
  await bouton.click({ timeout: 10000 }).catch((e) => { r.clic_erreur = e.message; });
  // Le VRAI toast de l'app (pas window.__rzToasts, absent de ce build — grep
  // negatif sur src/ : ce global n'existe nulle part dans le code actuel,
  // c'est un heritage d'un harnais plus ancien). Conteneur reel :
  // <div className="toasts" data-testid="toasts"> (App.jsx l.3322).
  r.toast_reel_immediat = await page.locator('[data-testid="toast"]').allTextContents().catch(() => []);
  r.k2detail_present_immediat = await page.locator("#k2-detail").count();
  await page.waitForTimeout(300);
  r.k2detail_present_300ms = await page.locator("#k2-detail").count();
  { const box = await page.locator("#k2-detail").boundingBox().catch(() => null);
    const pfad = join(dir, `DEBUG-${site.id}-juste-apres-clic.png`);
    if (box) await page.screenshot({ path: pfad, clip: box }).catch(() => {});
    else await page.screenshot({ path: pfad, fullPage: false }).catch(() => {}); }
  await page.waitForTimeout(1200);
  r.k2detail_present_juste_apres = await page.locator("#k2-detail").count();
  r.toast_juste_apres = await page.locator('[data-testid="toast"]').allTextContents().catch(() => []);
  let posee = await wiederholtPruefen(async () => {
    const n = await page.locator("#k2-detail .k2-name").count();
    return { ok: n > 0 };
  }, { timeoutMs: 8000, taktMs: 300 });
  r.kasten_ouvert_playwright_click = posee.ok;
  if (!posee.ok) {
    // ESSAI 2 : clic natif DOM (dispatche directement dans la page), pour
    // ecarter un probleme propre au clic synthetique de Playwright.
    r.essai2_clic_natif = await page.evaluate((idx) => {
      const els = document.querySelectorAll(".wm-linie-neu .wm-slot");
      const el = els[idx];
      if (!el) return { ok: false, grund: "element absent a cet index au moment du clic natif" };
      el.click();
      return { ok: true, nb_boutons: els.length };
    }, dIndex).catch((e) => ({ ok: false, grund: e.message }));
    posee = await wiederholtPruefen(async () => {
      const n = await page.locator("#k2-detail .k2-name").count();
      return { ok: n > 0 };
    }, { timeoutMs: 8000, taktMs: 300 });
    r.kasten_ouvert_clic_natif = posee.ok;
  }
  r.kasten_ouvert = posee.ok;
  if (!posee.ok) {
    r.erreur = "le Kasten ouvert (#k2-detail) ne s'est pas pose apres le clic (playwright ET natif)";
    r.k2detail_html_extrait = await page.locator("#k2-detail").innerHTML().then((h) => h.slice(0, 1500)).catch((e) => `(absent: ${e.message})`);
    await page.screenshot({ path: join(dir, `ECHEC-${site.id}-apres-clic.png`), fullPage: false }).catch(() => {});
    return r;
  }

  // --- Nom de la Baustelle (pas d'ancre data-anker : champ `.k2-name`, StabilesFeld). ---
  const nomChamp = page.locator("#k2-detail .k2-name");
  r.nom_avant = await nomChamp.inputValue().catch(() => null);
  await nomChamp.click();
  await nomChamp.fill(site.title);
  await nomChamp.blur().catch(() => {});
  await page.waitForTimeout(400);

  // --- Kunde (NamensWahl, texte libre — freieEingabe). L'ancre `k2-kunde`
  // porte le conteneur (span) ; le VRAI champ texte est `k2-kunde-feld`
  // (NamensWahl.jsx l.219) — relu en source avant d'ecrire ce script. ---
  const fk = await fuellen(page, "k2-kunde-feld", "KUNDE-MUSTER", { timeoutMs: 8000 }).catch((e) => ({ ok: false, grund: e.message }));
  r.kunde_fuellen = fk;

  // --- Uhrzeit du jour actif (horaire reel de la fixture) ---
  if (dayShift) {
    const fu = await fuellen(page, "kasten-uhrzeit", `${dayShift.start}-${dayShift.end}`, { timeoutMs: 8000 }).catch((e) => ({ ok: false, grund: e.message }));
    r.uhrzeit_fuellen = fu;
  }

  // --- Projekt-Nr. = ref de la fixture (SIM-A/B/C) ---
  const fp = await fuellen(page, "kasten-pnr", site.ref, { timeoutMs: 8000 }).catch((e) => ({ ok: false, grund: e.message }));
  r.pnr_fuellen = fp;

  // --- Adresse = seul nom de lieu donne par la fixture ---
  const fa = await fuellen(page, "kasten-adresse", "Musterstadt", { timeoutMs: 8000 }).catch((e) => ({ ok: false, grund: e.message }));
  r.adresse_fuellen = fa;

  // A-Nr., Treffpunkt, Ansprechpartner : NON REMPLIS — relu seulement (blanc nomme).
  r.anr_present = await page.locator('[data-anker="kasten-anr"]').count().catch(() => 0);
  r.treffpunkt_present = await page.locator('[data-anker="kasten-treffpunkt"]').count().catch(() => 0);
  r.ansprechpartner_present = await page.locator('[data-anker="kasten-ansprechpartner"]').count().catch(() => 0);

  await schreibungenAbwarten(page, { timeoutMs: 20000 }).catch(() => {});
  await page.waitForTimeout(800);
  r.refus_apres_saisie = await refusGelesen(page).catch(() => null);

  await page.locator("#k2-detail").screenshot({ path: join(dir, `kasten-${site.id}-rempli.png`) }).catch((e) => { r.capture_erreur = e.message; });

  // Relecture immediate (avant tout rechargement) des valeurs commises.
  r.nom_apres = await page.locator("#k2-detail .k2-name").inputValue().catch(() => null);
  r.kunde_apres = await page.locator('[data-anker="k2-kunde-feld"]').first().inputValue().catch(() => null);
  r.uhrzeit_apres = await page.locator('[data-anker="kasten-uhrzeit"]').first().inputValue().catch(() => null);
  r.pnr_apres = await page.locator('[data-anker="kasten-pnr"]').first().inputValue().catch(() => null);
  r.adresse_apres = await page.locator('[data-anker="kasten-adresse"]').first().inputValue().catch(() => null);

  return r;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const dir = dossierPreuve("S027-COMMUN");
  const konto = process.env.SIM5_KONTO || "p-rolle-einsatzleiter";
  const out = { konto, quand: new Date().toISOString() };
  const c = await ouvrirCompte(browser, konto, { pfad: "/plan" });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  const consoleMsgs = [];
  c.page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") consoleMsgs.push(`${m.type()}: ${m.text()}`); });
  c.page.on("pageerror", (e) => consoleMsgs.push(`pageerror: ${e.message}`));
  try {
    out.build_servi = await c.page.evaluate(() => {
      const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.getAttribute("src"));
      const idx = s.find((x) => /index-.*\.js/.test(x || ""));
      return idx ? idx.replace(/^.*\//, "") : null;
    }).catch(() => null);
    const posee = await wiederholtPruefen(async () => {
      const h = await c.page.evaluate(hausInDerSeite);
      return { ok: h.haus || h.profilwahl || h.formular, ...h };
    }, { timeoutMs: 90000, taktMs: 500 });
    out.maison_posee = posee;
    if (!posee.ok) throw new Error("la maison ne s'est pas posee sur /plan");
    await navigieren(c.page, "/plan");
    await c.page.waitForTimeout(1500);
    out.semaine_affichee = await c.page.evaluate(() => (document.querySelector(".wk-pick, .week-picker") || {}).innerText || document.title).catch(() => null);
    out.pathname = await c.page.evaluate(() => location.pathname);

    // Octobre 2026 est un MOIS CLOTURE sur ce staging partage (constat ecran,
    // toast reel lu : « Oktober 2026 — Monat abgeschlossen »). La semaine
    // courante (KW43, 19-25.10) tombe entierement dedans : aucune creation
    // n'y est possible, par construction de l'app (monatSperrt), pas par
    // defaut. On saute donc sur une semaine ouverte si demande.
    const lundiCible = process.env.SIM5_MONDAY;
    const pfadSemaineCible = process.env.SIM5_WOCHE_PFAD;
    if (pfadSemaineCible) {
      // La semaine existe deja (creee par une passe precedente) : on y va
      // directement par son adresse, sans repasser par "+Woche".
      await navigieren(c.page, pfadSemaineCible);
      await c.page.waitForTimeout(1500);
      out.pathname_apres_saut_semaine = await c.page.evaluate(() => location.pathname).catch(() => null);
    } else if (lundiCible) {
      const champDate = c.page.locator(".addweek input");
      const boutonPlus = c.page.locator(".addweek button", { hasText: "Woche" });
      await champDate.fill(lundiCible).catch(() => {});
      await champDate.evaluate((el) => el.dispatchEvent(new Event("change", { bubbles: true }))).catch(() => {});
      await boutonPlus.click({ timeout: 10000 }).catch(() => {});
      await c.page.waitForTimeout(1500);
      out.toast_apres_creation_semaine = await c.page.locator('[data-testid="toast"]').allTextContents().catch(() => []);
      out.pathname_apres_saut_semaine = await c.page.evaluate(() => location.pathname).catch(() => null);
    }

    const dIndex = process.env.SIM5_DAY_INDEX != null ? Number(process.env.SIM5_DAY_INDEX) : indexJourAujourdhui();
    out.jour_choisi_index = dIndex;
    out.jour_choisi_note = "Lundi=0..Dimanche=6 ; index = aujourd'hui dans la semaine courante au lancement (TZ=Europe/Berlin)";

    // CONTROLE : ouvrir un kasten EXISTANT (VT2609) verifie si le mecanisme
    // general #k2-detail/openBi fonctionne sur ce compte/ce build, avant
    // d'accuser addForDay specifiquement.
    const ligneExistante = c.page.locator('[data-anker="wochenplan.zeile"]').first();
    out.controle_ouverture_existante = { tente: await ligneExistante.count() > 0 };
    if (out.controle_ouverture_existante.tente) {
      await ligneExistante.click().catch((e) => { out.controle_ouverture_existante.clic_erreur = e.message; });
      const p = await wiederholtPruefen(async () => ({ ok: (await c.page.locator("#k2-detail").count()) > 0 }), { timeoutMs: 10000, taktMs: 300 });
      out.controle_ouverture_existante.ouvert = p.ok;
      await c.page.locator("#k2-detail").screenshot({ path: join(dir, "CONTROLE-kasten-existant.png") }).catch(() => {});
      // On referme (clic sur fermer) pour repartir d'un etat propre.
      if (p.ok) await c.page.locator("#k2-detail .k2-close").first().click().catch(() => {});
      await c.page.waitForTimeout(500);
    }

    out.chantiers = [];
    const siteFiltre = process.env.SIM5_SITE_SEUL;
    const sites = siteFiltre ? FIXTURE.sites.filter((s) => siteFiltre.split(",").includes(s.id)) : FIXTURE.sites;
    for (const site of sites) {
      const r = await creerUnChantier(c.page, site, dIndex, dir);
      out.chantiers.push(r);
      console.log(`  ${site.id} (${site.ref}) : ${r.erreur ? "ECHEC — " + r.erreur : "cree, nom_apres=" + JSON.stringify(r.nom_apres)}`);
    }

    // Relecture APRES RECHARGEMENT — persistance reelle, pas la memoire locale.
    await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
    const posee2 = await wiederholtPruefen(async () => {
      const h = await c.page.evaluate(hausInDerSeite);
      return { ok: h.haus, ...h };
    }, { timeoutMs: 90000, taktMs: 500 });
    out.maison_posee_apres_reload = posee2.ok;
    await navigieren(c.page, "/plan");
    await c.page.waitForTimeout(2500);
    out.titres_apres_reload = await c.page.evaluate(() => Array.from(document.querySelectorAll(".wm-zl-name")).map((e) => (e.textContent || "").trim())).catch(() => []);
    out.chantiers_vus_apres_reload = (FIXTURE.sites || []).map((s) => ({
      site: s.id,
      present: out.titres_apres_reload.some((t) => t.includes(s.title) || t.includes(s.ref)),
    }));
    await c.page.screenshot({ path: join(dir, "wochenboard-apres-reload.png"), fullPage: false }).catch(() => {});

    out.ecritures = ecritures;
    out.console_messages = consoleMsgs;
  } catch (e) {
    out.erreur_en_cours_de_route = e.message;
  } finally {
    off();
    await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
  const pfad = join(dir, `S027-CREATION-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  mkdirSync(dir, { recursive: true });
  writeFileSync(pfad, JSON.stringify(out, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(out, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
