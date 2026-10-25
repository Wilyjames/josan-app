// SIM5-2026-10-21 · TRAIN QM · Ordre du coordinateur cloud (22.10, apres
// bascule 15h40/15h50, message cross-session) : balayage complet de
// p-rolle-qm SANS attendre S028 — QM-Ubersicht (lecture legere, deja vue en
// detail par un essai precedent), Nichtkonformitaeten (creer, evaluer,
// traiter, tenter de fermer — refus attendu par darfSchreiben sur le domaine
// nichtkonformitaet_abschluss, qui ne nomme pas qm), relire apres
// rechargement.
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { hausInDerSeite, navigieren, klicken, waehlen, toastsHolen, refusGelesen, dossierPreuve } from "./aides.mjs";
import { join } from "node:path";

const texteDe = async (page, sel) => (await page.locator(sel).first().innerText().catch(() => "")).replace(/\s+/g, " ").trim();

const attendreCharge = async (page, timeoutMs = 60000) => {
  let h = await page.evaluate(hausInDerSeite);
  const fin = Date.now() + timeoutMs;
  while (!h.haus && !h.formular && Date.now() < fin) { await page.waitForTimeout(1000); h = await page.evaluate(hausInDerSeite); }
  return h;
};

const lireDossier = (page) => page.evaluate(() => {
  const T = (e) => (e ? (e.textContent || "").replace(/\s+/g, " ").trim() : "");
  const lis = Array.from(document.querySelectorAll('[data-anker="nk.dossier"]'));
  return lis.map((li) => ({
    id: li.getAttribute("data-nk"), stand: li.getAttribute("data-stand"),
    titre: T(li.querySelector(".nk-d-t")),
    gestes_visibles: Array.from(li.querySelectorAll('[data-anker^="nk.geste."]')).map((b) => ({
      anker: b.getAttribute("data-anker"), disabled: !!b.disabled, title: b.getAttribute("title") || "",
    })),
  }));
});

(async () => {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  let c;
  const out = {};
  const titreMarque = `SIM5 QM sweep coordinateur 22.10 — ${Date.now()}`;
  try {
    c = await ouvrirCompte(browser, "p-rolle-qm", { pfad: "/qmcockpit" });
    const page = c.page;
    await attendreCharge(page);
    await page.waitForTimeout(1500);

    // ---------- 1) QM-Übersicht : lecture légère (déjà vue en détail) ----------
    out.qmcockpit_extrait = (await page.locator("body").innerText()).replace(/\s+/g, " ").trim().slice(0, 500);
    out.qmcockpit_refus = await refusGelesen(page);

    // ---------- 2) Abweichungen & Maßnahmen ----------
    const navAbw = await navigieren(page, "/abweichungen");
    out.nav_abweichungen = navAbw;
    await attendreCharge(page);
    await page.waitForTimeout(1500);
    // attendre que le registre ait répondu (ne plus lire « nicht gemessen »)
    let fin = Date.now() + 30000;
    while ((await texteDe(page, '[data-anker="nk.filter.offen"]')).includes("nicht gemessen") && Date.now() < fin) {
      await page.waitForTimeout(1000);
    }
    const dir = dossierPreuve("QM-SWEEP-ABWEICHUNGEN");
    await page.screenshot({ path: join(dir, "0-registre-avant.png"), fullPage: true });

    // 2a) Créer — Abweichung erfassen (domaine melden, ALLE_PROFILE)
    const kErfassen = await klicken(page, "nk.geste.erfassen");
    out.clic_erfassen = kErfassen;
    await page.waitForTimeout(500);
    out.herkunft = await waehlen(page, "nk.panel.herkunft", "Audit");
    // lire les candidats réels avant de choisir — jamais deviné
    const candidatsZiel = await page.evaluate(() => {
      const label = document.querySelector('[data-anker="nk.panel.ziel"]');
      if (!label) return null;
      const knopf = label.querySelector(".jw-knopf");
      if (!knopf) return { input: !!label.querySelector("input") };
      return { jw: true };
    });
    out.candidats_ziel_sonde = candidatsZiel;
    await page.locator('[data-anker="nk.panel.ziel"] .jw-knopf').first().click({ timeout: 8000 }).catch(() => {});
    await page.waitForTimeout(400);
    const optionsZiel = await page.evaluate(() => {
      const label = document.querySelector('[data-anker="nk.panel.ziel"]');
      const knopf = label ? label.querySelector(".jw-knopf") : null;
      const id = knopf ? knopf.getAttribute("aria-controls") : null;
      const blatt = id ? document.getElementById(id) : null;
      if (!blatt) return [];
      return Array.from(blatt.querySelectorAll('[role="option"]')).map((z) => (z.textContent || "").replace(/\s+/g, " ").trim());
    });
    out.options_ziel_lues = optionsZiel;
    // fermer la feuille si elle est restée ouverte sans qu'on ait choisi
    const candidatA = optionsZiel.find((t) => /Muster.?A\b|KUNDE-MUSTER|Musterstadt A/i.test(t)) || optionsZiel[0];
    out.candidat_choisi = candidatA || null;
    if (candidatA) {
      out.choix_ziel = await waehlen(page, "nk.panel.ziel", [candidatA]);
    } else {
      await page.keyboard.press("Escape").catch(() => {});
    }
    await page.locator('[data-anker="nk.panel.titel"] input').first().fill(titreMarque);
    await page.locator('[data-anker="nk.panel.beschreibung"] textarea').first().fill(
      "Écart de démonstration créé par la ligne QM (train de chapitre), sur ordre du coordinateur cloud, pour mesurer le cycle complet erfassen→bewerten→sofort→ursache→massnahme→wirksamkeit→schliessen sous p-rolle-qm. Sans effet réel attendu hors du registre de test."
    );
    await page.screenshot({ path: join(dir, "1-panel-erfassen-rempli.png"), fullPage: true });
    const kSenden1 = await klicken(page, "nk.panel.senden");
    out.senden_erfassen = kSenden1;
    await page.waitForTimeout(2000);
    out.toasts_apres_erfassen = await toastsHolen(page);
    out.refus_apres_erfassen = await refusGelesen(page);
    await page.screenshot({ path: join(dir, "2-apres-erfassen.png"), fullPage: true });

    // Retrouver le dossier créé par son titre exact
    let etat = await lireDossier(page);
    let dossier = etat.find((d) => d.titre === titreMarque);
    out.dossier_cree = dossier || null;
    if (!dossier) { console.log(JSON.stringify(out, null, 2)); return; }
    const selDossier = `[data-anker="nk.dossier"][data-nk="${dossier.id}"]`;

    const geste = async (anker, remplir, nomCapture) => {
      const r = { anker };
      const kOuvrir = await klicken(page, anker);
      r.ouvrir = kOuvrir;
      await page.waitForTimeout(500);
      if (remplir) await remplir();
      await page.screenshot({ path: join(dir, `${nomCapture}-rempli.png`), fullPage: true }).catch(() => {});
      const kEnvoyer = await klicken(page, "nk.panel.senden");
      r.envoyer = kEnvoyer;
      await page.waitForTimeout(2000);
      r.toasts = await toastsHolen(page);
      r.refus = await refusGelesen(page);
      await page.screenshot({ path: join(dir, `${nomCapture}-apres.png`), fullPage: true }).catch(() => {});
      return r;
    };

    // 2b) Bewerten (domaine nichtkonformitaet, qm inclus)
    out.bewerten = await geste("nk.geste.bewerten", async () => {
      await waehlen(page, "nk.panel.schwere", ["Mittel"]);
      await waehlen(page, "nk.panel.wesentlich", "Nein");
      await page.locator('[data-anker="nk.panel.begruendung"] textarea').first().fill("Mesure de sweep, impact pédagogique seul.");
    }, "3-bewerten");

    // 2c) Sofortmaßnahme (domaine nichtkonformitaet_massnahme, qm inclus)
    out.sofort = await geste("nk.geste.sofort", async () => {
      await page.locator('[data-anker="nk.panel.sofort-text"] textarea').first().fill("Rien à arrêter : donnée de test, pas de situation réelle sur site.");
    }, "4-sofort");

    // 2d) Ursachen festhalten (domaine nichtkonformitaet, qm inclus)
    out.ursache = await geste("nk.geste.ursache", async () => {
      await page.locator('[data-anker="nk.panel.warum.1"] input').first().fill("Geste de mesure demandé par le coordinateur cloud.");
      await page.locator('[data-anker="nk.panel.ergebnis"] textarea').first().fill("Cycle de démonstration, pas une cause réelle.");
    }, "5-ursache");

    // 2e) Maßnahme hinzufügen (domaine nichtkonformitaet_massnahme, qm inclus)
    out.massnahme = await geste("nk.geste.massnahme", async () => {
      await page.locator('[data-anker="nk.panel.massnahme-text"] textarea').first().fill("Mesure de test : aucune action réelle requise.");
      await page.locator('[data-anker="nk.panel.verantwortlich"] input').first().fill("QM-Sweep (compte de test)");
      await page.locator('[data-anker="nk.panel.frist"] input[type="date"]').first().fill("2026-11-10");
    }, "6-massnahme");

    etat = await lireDossier(page);
    dossier = etat.find((d) => d.id === dossier.id);
    out.apres_massnahme = dossier;

    // 2f) Erledigt melden (korrektur) sur la mesure ajoutée (même domaine)
    out.korrektur = await geste("nk.geste.korrektur", async () => {
      await page.locator('[data-anker="nk.panel.korrektur-text"] textarea').first().fill("Mesure réputée faite, test uniquement.");
    }, "7-korrektur");

    // 2g) Wirksamkeit prüfen (domaine nichtkonformitaet, qm inclus)
    out.wirksamkeit = await geste("nk.geste.wirksamkeit", async () => {
      await waehlen(page, "nk.panel.wirksam", "Ja, bestätigt");
      await page.locator('[data-anker="nk.panel.nachweis"] input').first().fill("Preuve de test (sweep coordinateur).");
      await page.locator('[data-anker="nk.panel.wirksamkeit-text"] textarea').first().fill("Aucun effet réel, cycle de mesure.");
    }, "8-wirksamkeit");

    // 2h) Dossier schließen — domaine nichtkonformitaet_abschluss, qm PAS
    // dans le standard (src/lib/roles.js:1683-1684) : on lit l'état du
    // bouton AVANT tout clic (refus motivé attendu, bouton désactivé) puis
    // on clique quand même pour voir si une porte sans garde laisserait
    // partir une écriture malgré le bouton désactivé en apparence.
    const etatBoutonSchliessen = await page.evaluate(() => {
      const b = document.querySelector('[data-anker="nk.geste.schliessen"]');
      return b ? { present: true, disabled: !!b.disabled, title: b.getAttribute("title") || "" } : { present: false };
    });
    out.etat_bouton_schliessen_avant_clic = etatBoutonSchliessen;
    const kClicSchliessen = await klicken(page, "nk.geste.schliessen");
    out.clic_schliessen = kClicSchliessen;
    await page.waitForTimeout(500);
    const panelOuvert = await page.evaluate(() => !!document.querySelector('[data-anker="nk.panel.schliessen"]'));
    out.panel_schliessen_ouvert_apres_clic = panelOuvert;
    if (panelOuvert) {
      await page.locator('[data-anker="nk.panel.schliessen-text"] textarea').first().fill("Tentative de clôture par QM (mesure).").catch(() => {});
      const kSendenSchliessen = await klicken(page, "nk.panel.senden");
      out.envoyer_schliessen = kSendenSchliessen;
      await page.waitForTimeout(2000);
      out.toasts_apres_schliessen = await toastsHolen(page);
      out.refus_apres_schliessen = await refusGelesen(page);
    }
    await page.screenshot({ path: join(dir, "9-apres-tentative-schliessen.png"), fullPage: true });

    etat = await lireDossier(page);
    dossier = etat.find((d) => d.id === dossier.id);
    out.etat_avant_reload = dossier;

    // ---------- Persistance par rechargement ----------
    await page.reload({ waitUntil: "load" });
    await attendreCharge(page);
    const nav2 = await navigieren(page, "/abweichungen");
    out.nav_apres_reload = nav2;
    await attendreCharge(page);
    fin = Date.now() + 30000;
    while ((await texteDe(page, '[data-anker="nk.filter.offen"]')).includes("nicht gemessen") && Date.now() < fin) {
      await page.waitForTimeout(1000);
    }
    await page.waitForTimeout(1000);
    etat = await lireDossier(page);
    out.etat_apres_reload = etat.find((d) => d.id === dossier.id) || null;
    await page.screenshot({ path: join(dir, "10-apres-reload.png"), fullPage: true });

    console.log(JSON.stringify(out, null, 2));
  } finally {
    if (c) await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
})().catch((e) => { console.error("ERREUR:", e.message, e.stack); process.exit(1); });
