// ============================================================
//  SIM5-2026-10-21 · TRAIN UNTERKUNFT · CRÉNEAU DE RELAIS, APRÈS LA POSE DU
//  TRAIN 3 (correctif KASTEN-01 d'O4, sim5/train-3-compo a751e1457, diff lu
//  dans src/data/repositories/planung.js avant d'écrire ce script -- jamais
//  cru sur parole) — UNE SEULE CONNEXION pour tout le pas : (1) build_servi
//  d'abord ; (2) /plan+KW45, Kästen visibles (le correctif doit les rendre
//  non vides -- voir l'attente exacte ci-dessous) ; (3) A15, la cloche
//  Unterkunft-Bedarf (UnterkunftWaechter/bedarfGlocken, deja ecrite au code —
//  pas une fonction absente, a verifier A L'ECRAN) ; (4) BLANC-O8-DATUM-01
//  (scrollWidth/clientWidth, FR, 1440px) ; (5) si et seulement si les Kästen
//  sont visibles, S058 (creation H-A/H-B/H-C).
//
//  BUILD_ATTENDU EN PARAMETRE (argv[2]) : le train 3 n'a pas encore ete pose
//  au moment d'ecrire ce script, donc son build_servi final n'est pas connu
//  d'ici. Lancer avec `node chap12-creneau-unterkunft-passe-unique.mjs
//  <build-attendu>` une fois le temoin de pose lu dans COORDINATION.md ;
//  sans argument, retombe sur l'ancien build (index-Bm9QYjqY.js), qui
//  provoquera un arret BLOCKED_ENV correct si le train 3 est deja servi.
//
//  ATTENTE EXACTE APRES LE CORRECTIF (diff cc61e6dc6..a751e1457 lu avant
//  d'ecrire ce script, src/data/repositories/planung.js) :
//    tabellenAbgleichen appelle maintenant kvKopieIstAermer(tag, ausTabellen,
//    ausKv) AVANT tabellenSchreiben. Si la copie KV est plus PAUVRE (moins de
//    Kaesten "portes" que les tables), la fonction REND ausTabellen (les 31
//    blocs frais) SANS AUCUNE ECRITURE -- donc SANS AUCUN POST
//    plan_woche_schreiben et SANS AUCUNE entree plan_tabellen_nachgezogen
//    (qui ne peut plus partir, ce chemin d'ecriture n'est plus atteint pour
//    ce cas). A la place, kvKopieIstAermer appelle logSyncFehler(tag, ...),
//    qui n'est PAS un appel reseau (verifie dans planung.js:102 : console.error
//    + localStorage["v2:planung:sync_fehler"] uniquement, JAMAIS de PATCH/POST).
//    PREUVE A LIRE, DONC : (a) plan_woche_lesen pour KW45 doit rendre a nouveau
//    31 blocs (blocs_count_brut=31) -- confirme les tables intactes ; (b)
//    .bcard/.k2 apres clic "Öffnen" doit enfin exister ; (c) localStorage
//    "v2:planung:sync_fehler" doit porter une entree tag=KW45 dont le message
//    contient "aermer als die Tabellen" -- preuve DIRECTE et POSITIVE que le
//    nouveau code a vu et rejete la copie KV pauvre (plus forte que l'absence
//    de plan_tabellen_nachgezogen, qui ne prouve qu'une absence).
//
//  Lecture des notifications : JAMAIS un dump brut du panneau (staging
//  partage, vrais noms possibles) — uniquement les lignes dont le titre
//  correspond aux types connus du module Unterkunft (UK_BEDARF_TYP/
//  UK_PRUEFUNG_PRAEFIX/UK_LEERSTAND_PRAEFIX), jamais autre chose.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

const BUILD_ATTENDU = process.argv[2] || "index-Bm9QYjqY.js";
const DATE_MESURE = "2026-11-12";

function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const out = { quand: new Date().toISOString(), konto: "p-rolle-unterkunft", staging: true, etapes: {} };
  let c;
  try {
    c = await ouvrirCompte(browser, "p-rolle-unterkunft", { pfad: "/plan" });
    const ecritures = [];
    const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });

    // DEMANDE COORDINATEUR (23.10 00h38, apres O1 9d317842b ; correctif reel
    // lu ensuite dans train-3-compo, voir l'entete du fichier) : apres le
    // correctif d'O4, plan_tabellen_nachgezogen ne doit PLUS apparaitre pour
    // KW45 (le chemin d'ecriture n'est plus atteint quand la copie KV est
    // pauvre) -- sa PRESENCE serait donc un signal que le correctif ne s'est
    // pas engage pour cette semaine, pas une preuve de reussite. Listener
    // local (comme chap12-abw-plan-kv-fallback.mjs), jamais touche a
    // aides.mjs (partage par toute la campagne).
    const TAG_KW45 = "02.11-08.11.26";
    const relevesLesen = [];
    const relevesEventlog = [];
    c.page.on("response", async (resp) => {
      try {
        const url = resp.url();
        if (/rpc\/plan_woche_lesen/.test(url)) {
          let corps = null; try { corps = resp.request().postData(); } catch {}
          let tag = null; try { tag = corps ? JSON.parse(corps).p_tag : null; } catch {}
          if (tag !== TAG_KW45) return;
          let json = null; try { json = await resp.json(); } catch {}
          relevesLesen.push({
            tag, statut: resp.status(),
            woche_presente: !!(json && json.woche),
            blocs_count_brut: json && json.woche && Array.isArray(json.woche.blocks) ? json.woche.blocks.length : null,
          });
        } else if (/rest\/v1\/app_state/.test(url) && resp.request().method() === "PATCH") {
          let corps = null; try { corps = resp.request().postData(); } catch {}
          if (corps && corps.includes("plan_tabellen_nachgezogen")) {
            relevesEventlog.push({ statut: resp.status(), contient_plan_tabellen_nachgezogen: true, tag_vise_present: corps.includes(TAG_KW45) });
          }
        }
      } catch { /* reponse illisible : rien d'ecrit plutot qu'une ligne fausse */ }
    });

    // (1) build_servi D'ABORD, obligatoire avant tout geste.
    out.build_servi = await lireBuild(c.page);
    if (out.build_servi !== BUILD_ATTENDU) {
      out.arret = `build_servi non conforme (${out.build_servi} != ${BUILD_ATTENDU}) : arrêt immédiat, BLOCKED_ENV`;
      out.ecritures = ecritures; off();
      const dirA = dossierPreuve("CRENEAU-UNTERKUNFT-22-10");
      writeFileSync(join(dirA, `ARRET-BUILD-${out.quand.replace(/[:.]/g, "-")}.json`), JSON.stringify(out, null, 2) + "\n");
      console.log("ARRET BUILD NON CONFORME:", out.build_servi);
      return;
    }

    const dir = dossierPreuve("CRENEAU-UNTERKUNFT-22-10");

    // (2) /plan + KW45 : Kästen visibles ?
    await c.page.waitForSelector(".wp .jw-knopf", { timeout: 20000 }).catch(() => {});
    try {
      const wpKnopf = c.page.locator(".wp .jw-knopf").first();
      if (await wpKnopf.count()) {
        await wpKnopf.click({ timeout: 8000 }).catch(() => {});
        const optionKw45 = c.page.locator('.jw-blatt .jw-zeile', { hasText: "KW 45" }).first();
        if (await optionKw45.count().catch(() => 0)) await optionKw45.click({ timeout: 5000 }).catch(() => {});
      }
    } catch { /* lu tel quel plus bas */ }
    await c.page.waitForTimeout(2500);
    // CORRECTION O1 (sim5/korrektur-o1, 1e26d1f93) : .bcard/.k2 = id="kasten-<wi>-<bi>"
    // (App.jsx:9910) N'EXISTE QUE SOUS UN KASTEN OUVERT (openBi!=null, App.jsx:7063 part
    // de null) -- bcard_count vaut 0 sur TOUT /plan fraichement charge, Baustelle active ou
    // pas. Ne JAMAIS lire ce compte comme preuve avant d'avoir clique un bouton "Öffnen"
    // (PlanungsPanel.jsx:468, onKastenOeffnen). datalist_baustelle_options (plus bas, onglet
    // Unterkünfte) reste la mesure independante de cet etat d'ouverture : elle vient de
    // aktiveBaustellenNamen(data.weeks) (App.jsx:6061), pas du DOM du Kasten.
    const boutonOeffnen = c.page.locator('button:has-text("Öffnen")').first();
    let kastenOuvertId = null;
    if (await boutonOeffnen.count().catch(() => 0)) {
      await boutonOeffnen.click({ timeout: 5000 }).catch(() => {});
      await c.page.waitForTimeout(800);
      kastenOuvertId = await c.page.locator('[id^="kasten-"]').first().getAttribute("id").catch(() => null);
    }
    out.etapes.plan_kw45 = {
      url: c.page.url(),
      bouton_oeffnen_trouve: await boutonOeffnen.count().catch(() => 0) > 0,
      kasten_ouvert_id: kastenOuvertId,
      bcard_count_apres_ouverture: await c.page.locator(".bcard, .k2").count().catch(() => null),
      kompass_musterstadt_present: await c.page.locator("text=Musterstadt").count().catch(() => null),
    };
    await c.page.screenshot({ path: join(dir, "01-plan-kw45.png") }).catch(() => {});
    // Preuve exploitable seulement si un bouton Öffnen existait ET que malgre le clic
    // aucun .bcard/.k2 n'apparait : sinon (aucun bouton trouve) ne rien conclure ici,
    // s'appuyer sur datalist_baustelle_options (etape Unterkünfte) à la place.
    out.etapes.plan_kw45.ecart_demontre_par_ouverture = (
      out.etapes.plan_kw45.bouton_oeffnen_trouve && out.etapes.plan_kw45.bcard_count_apres_ouverture === 0
    );

    // PREUVE DIRECTE DU CORRECTIF O4 (voir l'entete du fichier) : la fonction
    // kvKopieIstAermer appelle logSyncFehler, qui n'ecrit QUE dans la console
    // et localStorage["v2:planung:sync_fehler"] (planung.js:102, jamais de
    // reseau) -- lire ce journal confirme POSITIVEMENT que le code neuf a vu
    // et rejete une copie KV pauvre pour ce tag, sans dependre d'une absence.
    out.etapes.plan_kw45.sync_fehler_localstorage_kw45 = await c.page.evaluate((tagVise) => {
      try {
        const log = JSON.parse(localStorage.getItem("v2:planung:sync_fehler") || "[]");
        return log.filter((e) => e && e.tag === tagVise);
      } catch { return null; }
    }, TAG_KW45).catch(() => null);

    // (3) A15 — la cloche Unterkunft-Bedarf (deja codee : UnterkunftWaechter/bedarfGlocken)
    await navigieren(c.page, "/unterkunft").catch(() => {});
    await c.page.waitForTimeout(1500);
    try {
      const knopfGlocke = c.page.locator('[data-anker="schale-glocke-knopf"]').first();
      await knopfGlocke.waitFor({ state: "visible", timeout: 8000 });
      const ruf = await c.page.locator('[data-anker="schale-glocke-ruf"]').first().textContent().catch(() => null);
      await knopfGlocke.click();
      await c.page.waitForTimeout(600);
      const panel = c.page.locator('[data-anker="schale-glocke-panel"]').first();
      const avisTextes = await panel.locator("*").allTextContents().catch(() => []);
      // INCIDENT-TRAINUNTERKUNFT-filtrage-001 : "Unterkunft prüfen" nomme la personne
      // (k.mitarbeiterName, voir src/modules/unterkunft/glocken.js) -- JAMAIS garder son
      // texte verbatim sur un staging partage. Seul "Unterkunft-Bedarf offen" est sans
      // nom par construction (Baustelle + chiffres). Les autres types ne comptent QUE
      // par occurrence, jamais par texte.
      const TYPES_CONNUS = [
        "Unterkunft-Bedarf offen", "Unterkunft prüfen", "Leerstand: Haus ohne Belegung",
        "Leerstand: Haus kaum belegt", "Unterkunft-Vertrag", "Unterkunft-Zuordnung",
        "Unterkunft zugeordnet", "Unterkunft-Problem",
      ];
      const plusLong = avisTextes.reduce((a, b) => (b.length > a.length ? b : a), "");
      const comptesParType = Object.fromEntries(TYPES_CONNUS.map((t) => [t, plusLong.split(t).length - 1]));
      const lignesSureteBedarfOffen = [...new Set(
        [...plusLong.matchAll(/Unterkunft-Bedarf offen(VT[\w-]* [^:]+: \d+ Personen mit Bedarf, \d+ Plätze vorgesehen — \d+ ohne Unterkunft)/g)]
          .map((m) => m[1])
      )];
      out.etapes.a15_cloche_bedarf = {
        badge_texte: ruf,
        panel_trouve: await panel.count().catch(() => 0) > 0,
        comptes_par_type_dans_le_panneau: comptesParType,
        lignes_surete_bedarf_offen_seulement: lignesSureteBedarfOffen,
      };
      await panel.screenshot({ path: join(dir, "02-glocke-panel.png") }).catch((e) => { out.etapes.a15_cloche_bedarf.capture_erreur = e.message; });
    } catch (e) {
      out.etapes.a15_cloche_bedarf = { erreur: e.message };
    }

    // (4) BLANC-O8-DATUM-01 — langue FR, 1440px, scrollWidth/clientWidth
    try {
      await c.page.setViewportSize({ width: 1440, height: 900 });
      const langueBouton = c.page.locator(".mbt-lang .jw-knopf").first();
      await langueBouton.waitFor({ state: "visible", timeout: 8000 });
      await langueBouton.click();
      const optionFr = c.page.locator('.jw-blatt .jw-zeile[data-wert="fr"]').first();
      await optionFr.waitFor({ state: "visible", timeout: 5000 });
      await optionFr.click();
      await c.page.waitForTimeout(600);
      await navigieren(c.page, "/unterkunft").catch(() => {});
      await c.page.waitForTimeout(1200);

      const mesurer = async (ankerSel, nom) => {
        const bloc = { anker: ankerSel };
        try {
          const conteneur = c.page.locator(ankerSel).first();
          await conteneur.waitFor({ state: "visible", timeout: 8000 });
          const champ = conteneur.locator("span.datum-anzeige").first();
          await champ.waitFor({ state: "attached", timeout: 8000 });
          bloc.texte_affiche = await champ.textContent().catch(() => null);
          const mesures = await champ.evaluate((el) => ({ scrollWidth: el.scrollWidth, clientWidth: el.clientWidth }));
          bloc.scrollWidth = mesures.scrollWidth; bloc.clientWidth = mesures.clientWidth;
          bloc.debordement = mesures.scrollWidth > mesures.clientWidth;
          await champ.screenshot({ path: join(dir, `03-${nom}.png`) }).catch(() => {});
        } catch (e) { bloc.erreur = e.message; }
        return bloc;
      };

      const detailsNeu = c.page.locator('[data-anker="unterkunft-entscheidung.kandidat-neu"]').first();
      await detailsNeu.waitFor({ state: "attached", timeout: 8000 });
      const dejaOuvert = await detailsNeu.evaluate((el) => el.open).catch(() => false);
      if (!dejaOuvert) await detailsNeu.locator("summary").first().click();
      await c.page.waitForTimeout(300);
      const champVon = detailsNeu.locator('label:has-text("von") input[type="date"]').first();
      if (await champVon.count()) { await champVon.fill(DATE_MESURE); await c.page.waitForTimeout(200); }
      out.etapes.blanc_o8_datum = { kandidat_neu: await mesurer('[data-anker="unterkunft-entscheidung.kandidat-neu"]', "kandidat-neu") };

      const nGeprueft = await c.page.locator('[data-anker="unterkunft-entscheidung.fall.angebot.geprueft"]').count();
      if (nGeprueft > 0) {
        const geprueftLoc = c.page.locator('[data-anker="unterkunft-entscheidung.fall.angebot.geprueft"]').first();
        await geprueftLoc.scrollIntoViewIfNeeded().catch(() => {});
        const inputGeprueft = geprueftLoc.locator('input[type="date"]').first();
        await inputGeprueft.fill(DATE_MESURE); await c.page.waitForTimeout(200);
        out.etapes.blanc_o8_datum.fall_angebot_geprueft = await mesurer('[data-anker="unterkunft-entscheidung.fall.angebot.geprueft"]', "fall-angebot-geprueft");
      } else {
        out.etapes.blanc_o8_datum.fall_angebot_geprueft = { non_mesure: true, raison: "aucun dossier ne porte ce champ" };
      }
    } catch (e) {
      out.etapes.blanc_o8_datum = { erreur_fatale: e.message };
    }

    out.releves_plan_woche_lesen_kw45 = relevesLesen;
    out.releves_eventlog_plan_tabellen_nachgezogen = relevesEventlog;
    out.ecritures = ecritures;
    off();
  } catch (e) {
    out.erreur_fatale = e.message;
  } finally {
    if (c) await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
  const dirJ = dossierPreuve("CRENEAU-UNTERKUNFT-22-10");
  const pfad = join(dirJ, `PASSE-${out.quand.replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(out, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify({ build_servi: out.build_servi, plan_kw45: out.etapes.plan_kw45, a15: out.etapes.a15_cloche_bedarf }, null, 2));
}
main().catch((e) => { console.error("chap12-creneau-unterkunft-passe-unique : ECHEC FATAL", e); process.exit(2); });
