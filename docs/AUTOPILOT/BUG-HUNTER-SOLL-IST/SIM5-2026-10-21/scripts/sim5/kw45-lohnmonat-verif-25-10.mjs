// ============================================================
//  SIM5-2026-10-21 · S1 · LA VÉRIFICATION DEMANDÉE : /lohnmonat →
//  Mitarbeiter-Verlauf → NOVEMBRE 2026 → le bouton `lohn-monat-sonderfall`
//  est-il là, pour chacun des cinq ?
//
//  CORRECTIF DE MA PROPRE PASSE PRÉCÉDENTE. J'avais appelé
//  `waehlen(page,"select",…)` : l'écran n'a AUCUN <select> natif, ses listes
//  sont des JosanWahl (`.jw-knopf`). Les deux choix ont donc échoué en
//  silence et l'écran est resté sur OKTOBER 2026 — le relevé qui en sort ne
//  vaut rien, et il est refait ici. La règle de la maison (« waehlen() pour
//  toute JosanWahl ») était écrite ; je ne l'avais pas suivie.
//
//  Lecture seule : aucun clic sur le bouton Sonderfall. L'A/B appartient à
//  S2 — je rends le monde, je ne joue pas sa mesure.
//  §7 : la liste des salariés n'est jamais capturée ni recopiée ; seul son
//  COMPTE est relevé, plus les cinq du jeu, nommés parce qu'ils sont du jeu.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, waehlen } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const COMPTE = "p-rolle-master";
const LES_CINQ = ["Alice Muster", "Benoit Muster", "Cem Muster", "Daria Muster", "Elena Beispiel"];
const MOIS = "November 2026";

const lireBuild = (p) => p.evaluate(() => Array.from(document.querySelectorAll("script[src]"))
  .map((x) => x.getAttribute("src") || "").filter((x) => /index-.*\.js/.test(x)).map((x) => x.split("/").pop())).catch(() => null);

/** Toutes les JosanWahl de l'écran : leur ancre, leur valeur affichée, la
 *  classe de leur conteneur — c'est ce qui permet de viser la bonne. */
const LES_CINQ_SET = ["Alice Muster", "Benoit Muster", "Cem Muster", "Daria Muster", "Elena Beispiel"];
const listerWahlen = (page) => page.evaluate((cinq) => [...document.querySelectorAll(".jw-knopf")].map((k, i) => {
  const v = ((k.querySelector(".jw-wert") || k).textContent || "").replace(/\s+/g, " ").trim().slice(0, 60);
  return { i, anker: k.getAttribute("data-anker"),
    // §7 : un nom qui n'est pas du jeu ne se recopie pas dans une preuve.
    valeur: cinq.includes(v) ? v : (/^[A-ZÄÖÜ][a-zä-ü]+ /.test(v) ? "«personne hors jeu»" : v),
    conteneur: (k.parentElement?.className || "").slice(0, 80),
    grand_conteneur: (k.parentElement?.parentElement?.className || "").slice(0, 80) };
}, LES_CINQ_SET)).catch(() => []);

/** L'état de la section « … IM DETAIL » : le mois qu'elle annonce, la phrase
 *  « keine Einsätze », et le NOMBRE de boutons Sonderfall. */
const lireDetail = (page) => page.evaluate((cinq) => {
  const secs = [...document.querySelectorAll("section, .sec")];
  const s = secs.find((x) => /IM DETAIL/i.test(x.innerText || ""));
  const txt = s ? (s.innerText || "").replace(/\s+/g, " ").trim() : null;
  return {
    titre: txt ? (txt.match(/[A-ZÄÖÜ]+\s+\d{4}\s+IM DETAIL[^·]*/) || [txt.slice(0, 80)])[0] : null,
    phrase_keine_einsaetze: txt ? /In diesem Monat keine Einsätze für/.test(txt) : null,
    n_boutons_sonderfall: document.querySelectorAll('[data-anker="lohn-monat-sonderfall"]').length,
    n_lignes_einsatz: s ? s.querySelectorAll("tbody tr").length : null,
    extrait: txt ? cinq.reduce((a) => a, txt.slice(0, 300)).replace(/keine Einsätze für [^.]{1,40}\./,
      (m) => cinq.some((c) => m.includes(c)) ? m : "keine Einsätze für «personne hors jeu».") : null,
    // §7 : si la phrase nomme quelqu'un qui n'est pas du jeu, on ne le recopie pas.
    nom_dans_la_phrase: (() => { const n = txt ? ((txt.match(/keine Einsätze für ([^.]{1,40})\./) || [])[1] || null) : null;
      return n == null ? null : (cinq.includes(n.trim()) ? n.trim() : "«personne hors jeu»"); })(),
  };
}, LES_CINQ).catch((e) => ({ erreur: e.message }));

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const r = { quand_debut: new Date().toISOString(), compte: COMPTE, mois_vise: MOIS, lecture_seule: true };
  const dir = dossierPreuve("semis-kw45-lohnmonat");
  const c = await ouvrirCompte(browser, COMPTE, { pfad: "/" });
  try {
    const page = c.page;
    r.build_debut = await lireBuild(page);
    r.nav = await navigieren(page, "/lohnmonat").catch((e) => ({ ok: false, grund: e.message }));
    await page.waitForTimeout(4000);
    r.onglet_verlauf = await page.locator("button", { hasText: "Mitarbeiter-Verlauf" }).first()
      .click({ timeout: 10000 }).then(() => ({ ok: true })).catch((e) => ({ ok: false, grund: e.message }));
    await page.waitForTimeout(3000);

    r.wahlen_vues = await listerWahlen(page);
    r.mois_control = await page.evaluate(() => {
      const mp = document.querySelector(".mp"); if (!mp) return null;
      return { libelle: (mp.querySelector(".mp-l")?.textContent || "").trim(),
        boutons: [...mp.querySelectorAll("button")].map((b) => ({ t: (b.textContent || "").trim(), aus: b.disabled, aria: b.getAttribute("aria-label") })) };
    }).catch(() => null);
    const selMa = ".w-name";
    r.ma_wahl_presente = await page.locator(selMa).count().catch(() => 0);

    // Le mois : avancer par › jusqu'a lire MOIS dans `.mp-l` (12 pas au plus).
    const avancerAuMois = async () => {
      for (let n = 0; n < 12; n++) {
        const lu = await page.locator(".mp .mp-l").first().innerText().then((t) => t.trim()).catch(() => null);
        if (lu === MOIS) return { ok: true, pas: n, libelle: lu };
        const suivant = page.locator(".mp button").last();
        if (await suivant.isDisabled().catch(() => true)) return { ok: false, pas: n, libelle: lu, grund: "le › est désactivé : pas de mois suivant" };
        await suivant.click({ timeout: 8000 }).catch(() => {});
        await page.waitForTimeout(1800);
      }
      return { ok: false, grund: "12 pas sans atteindre " + MOIS };
    };
    r.choix_mois = await avancerAuMois();
    await page.waitForTimeout(2500);
    r.detail_apres_mois = await lireDetail(page);

    // §7 : la liste des salaries est rendue par son COMPTE, jamais recopiee.
    r.n_salaries_dans_la_liste = await page.evaluate(() => {
      const k = document.querySelector(".w-name .jw-knopf"); if (!k) return null;
      k.click();
      const id = k.getAttribute("aria-controls");
      const f = id ? document.getElementById(id) : null;
      const n = f ? f.querySelectorAll('[role="option"]').length : null;
      k.click();
      return n;
    }).catch(() => null);

    r.par_salarie = [];
    for (const nom of LES_CINQ) {
      const u = { nom };
      u.choix = await waehlen(page, selMa, [nom], { timeoutMs: 12000 }).catch((e) => ({ ok: false, grund: e.message }));
      await page.waitForTimeout(3000);
      // le mois peut se re-poser au changement de salarie : on le reaffirme
      u.mois_relu = await page.locator(".mp .mp-l").first().innerText().then((t) => t.trim()).catch(() => null);
      if (u.mois_relu && u.mois_relu !== MOIS) {
        u.mois_repose = await avancerAuMois();
        await page.waitForTimeout(2500);
      }
      u.detail = await lireDetail(page);
      r.par_salarie.push(u);
    }

    // une seule capture, cadree sur la section de detail (pas la liste des noms)
    await page.evaluate(() => {
      const s = [...document.querySelectorAll("section, .sec")].find((x) => /IM DETAIL/i.test(x.innerText || ""));
      if (s) s.setAttribute("data-preuve-cible", "1");
    }).catch(() => {});
    await page.locator('[data-preuve-cible="1"]').first()
      .screenshot({ path: join(dir, "lohnmonat-detail-novembre.png") }).catch(() => {});

    r.build_fin = await lireBuild(page);
  } catch (e) { r.erreur_fatale = e.message; }
  finally { await fermerCompte(c); await browser.close().catch(() => {}); }
  r.quand_fin = new Date().toISOString();
  r.bundle_stable = JSON.stringify(r.build_debut) === JSON.stringify(r.build_fin);
  const pfad = join(dir, `lohnmonat-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
