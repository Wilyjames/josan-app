// ============================================================
//  SIM5-2026-10-21 · TRAIN LOHN, mission 3 (22.10 apres-midi) — ABSENCES → PAIE.
//
//  S1-bureau a seme deux absences (ist/semis-absences.json) :
//    INC-B-LEAVE : Cem Muster (M03), Urlaub, 2026-11-10, statut GENEHMIGT.
//    INC-B-SICK  : Daria Muster (M04), Krankmeldung, 2026-11-11, statut GENEHMIGT.
//  Toutes deux FUTURES au 22.10.2026 (T0 reel). Cette mesure, COTE PAIE
//  (compte p-rolle-lohn, AUCUN autre), verifie tout ce qui est deja visible
//  AVANT la date : l'absence apparait-elle dans les ecrans de paie ? un
//  montant change-t-il A TORT avant la date (rien ne doit s'ajouter a
//  BASE) ? les regles Lohnfortzahlung/deduction sont-elles annoncees quelque
//  part ? Ce qui exige la date reelle (02.11+) reste un BLANC nomme.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen, journalEcrituresPoser } from "./aides.mjs";
import { navigieren, refusGelesen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

/** Piège de lecture nommé par CONSIGNES-SIM5.md §5 : « Wird geladen » n'est
 *  pas un écran vide. On attend que le texte de la page ne porte plus AUCUNE
 *  forme du splash (« wird geladen », « profil wird geladen », coquille
 *  « JOSAN COCKPIT ») et porte au moins `minLen` caractères utiles. */
async function attendreEcranReel(page, { minLen = 400, timeoutMs = 45000 } = {}) {
  return wiederholtPruefen(async () => {
    const txt = await page.evaluate(() => (document.body.innerText || "")).catch(() => "");
    const chargement = /wird geladen/i.test(txt);
    return { ok: !chargement && txt.length >= minLen, longueur: txt.length, chargement };
  }, { timeoutMs, taktMs: 800 });
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const r = { konto: "p-rolle-lohn", quand: new Date().toISOString(), mission: "ABSENCES -> PAIE (T0=22.10.2026, absences au 10.11 et 11.11.2026)" };
  let c;
  try {
    c = await ouvrirCompte(browser, "p-rolle-lohn", { pfad: "/" });
    const ecritures = [];
    const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
    r.build_servi = await lireBuild(c.page);
    const dir = dossierPreuve("absences-impact-paie");

    // ---- 1) /antr : la demande visible depuis le compte lohn ? ----
    r.antr = {};
    r.antr.navigation = await navigieren(c.page, "/antr").catch((e) => ({ erreur: e.message }));
    r.antr.attente = await attendreEcranReel(c.page).catch((e) => ({ ok: false, erreur: e.message }));
    const texteAntr = await c.page.evaluate(() => (document.body.innerText || "")).catch(() => "");
    r.antr.cem_muster_visible = texteAntr.includes("Cem Muster");
    r.antr.daria_muster_visible = texteAntr.includes("Daria Muster");
    r.antr.genehmigt_vu = (texteAntr.match(/GENEHMIGT/g) || []).length;
    r.antr.hint_planung_texte = (texteAntr.match(/Bestätigte Krankmeldungen[^\n]*Cockpit gewarnt\.?/) || [null])[0];
    // 23.10 : fullPage retire (§7, risque de capturer une liste de personnes hors sujets du jeu sur /antr).
    await c.page.screenshot({ path: join(dir, "antr-depuis-lohn.png"), fullPage: false }).catch(() => {});
    r.antr.refus_lu = await refusGelesen(c.page).catch(() => null);

    // ---- 2) /abwesenheiten : l'Übersicht, et son annonce explicite de regle ----
    r.abwesenheiten = {};
    r.abwesenheiten.navigation = await navigieren(c.page, "/abwesenheiten").catch((e) => ({ erreur: e.message }));
    r.abwesenheiten.attente = await attendreEcranReel(c.page).catch((e) => ({ ok: false, erreur: e.message }));
    const texteAbw = await c.page.evaluate(() => (document.body.innerText || "")).catch(() => "");
    r.abwesenheiten.cem_muster_visible = texteAbw.includes("Cem Muster");
    r.abwesenheiten.daria_muster_visible = texteAbw.includes("Daria Muster");
    r.abwesenheiten.hint_regle_lohn_texte = (texteAbw.match(/Genehmigte Urlaube[^\n]*Regeln \(Konditionen\)\.?/) || [null])[0];
    // 23.10 : fullPage retire (§7, risque de capturer une liste de personnes hors sujets du jeu sur /abwesenheiten).
    await c.page.screenshot({ path: join(dir, "abwesenheiten-depuis-lohn.png"), fullPage: false }).catch(() => {});
    // Lire les deux lignes precises (von/bis/statut) si la table est posee.
    const lignesAbw = await c.page.evaluate(() => {
      const rows = Array.from(document.querySelectorAll("table tbody tr"));
      return rows.map((tr) => (tr.innerText || "").replace(/\s+/g, " ").trim()).filter((t) => t.includes("Muster") || t.includes("Beispiel"));
    }).catch(() => []);
    r.abwesenheiten.lignes_m03_m04 = lignesAbw.filter((l) => l.includes("Cem Muster") || l.includes("Daria Muster"));
    r.abwesenheiten.refus_lu = await refusGelesen(c.page).catch(() => null);

    // ---- 3) /loehne : rien ne doit avoir change pour M03/M04 (rates independants de l'absence) ----
    r.loehne_inchange = {};
    await navigieren(c.page, "/loehne").catch(() => {});
    await wiederholtPruefen(async () => {
      const n = await c.page.locator("table").count().catch(() => 0);
      return { ok: n > 0 };
    }, { timeoutMs: 60000, taktMs: 1500 });
    const recherche = c.page.locator("input.inp.search").first();
    await recherche.fill("Muster").catch(() => {});
    await c.page.waitForTimeout(700);
    const matrice = await c.page.evaluate(() => {
      const t = Array.from(document.querySelectorAll("table")).find((tb) => {
        const h0 = tb.querySelector("thead th, thead td");
        return (h0?.innerText || "").trim().toUpperCase().startsWith("MITARBEITER");
      });
      if (!t) return null;
      const rows = [];
      for (const tr of t.querySelectorAll("tbody tr")) {
        const nameTxt = (tr.querySelector("td")?.innerText || "").trim();
        if (!nameTxt) continue;
        const cells = Array.from(tr.querySelectorAll("td")).map((td) => td.getAttribute("title") || td.querySelector("[title]")?.getAttribute("title") || null);
        rows.push({ nameTxt, cells });
      }
      return rows;
    }).catch(() => null);
    const cem = matrice ? matrice.find((l) => l.nameTxt.includes("Cem Muster")) : null;
    const daria = matrice ? matrice.find((l) => l.nameTxt.includes("Daria Muster")) : null;
    r.loehne_inchange.cem_M03_100SI = cem ? cem.cells[4] : null;
    r.loehne_inchange.cem_M03_150SA = cem ? cem.cells[5] : null;
    r.loehne_inchange.daria_M04_100SI = daria ? daria.cells[4] : null;
    r.loehne_inchange.daria_M04_150SA = daria ? daria.cells[5] : null;
    await c.page.screenshot({ path: join(dir, "loehne-apres-semis-absences.png"), fullPage: false }).catch(() => {});

    // ---- 4) /lohnauto : rien ne doit apparaitre pour les dates futures ----
    r.lohnauto = {};
    await navigieren(c.page, "/lohnauto").catch(() => {});
    r.lohnauto.attente = await attendreEcranReel(c.page).catch((e) => ({ ok: false, erreur: e.message }));
    const texteAuto = await c.page.evaluate(() => (document.body.innerText || "").slice(0, 4000)).catch(() => "");
    r.lohnauto.texte_releve = texteAuto.replace(/\s+/g, " ").trim().slice(0, 2000);
    r.lohnauto.mentionne_urlaub_krank = /Urlaub|Krank/i.test(texteAuto);
    r.lohnauto.mentionne_novembre = /11\.2026|November/i.test(texteAuto);
    // 23.10 : fullPage retire (§7, precaution -- /lohnauto peut aussi lister des Mitarbeiter).
    await c.page.screenshot({ path: join(dir, "lohnauto-apres-semis-absences.png"), fullPage: false }).catch(() => {});

    // ---- 5) /lohnmonat : le mois cloturable, selecteur de mois ----
    r.lohnmonat = {};
    r.lohnmonat.navigation = await navigieren(c.page, "/lohnmonat").catch((e) => ({ erreur: e.message }));
    r.lohnmonat.attente = await attendreEcranReel(c.page).catch((e) => ({ ok: false, erreur: e.message }));
    const texteMonat = await c.page.evaluate(() => (document.body.innerText || "").slice(0, 3000)).catch(() => "");
    r.lohnmonat.texte_releve = texteMonat.replace(/\s+/g, " ").trim().slice(0, 1500);
    r.lohnmonat.mentionne_novembre = /11\.2026|November/i.test(texteMonat);
    r.lohnmonat.mentionne_m03_m04 = /Cem Muster|Daria Muster/.test(texteMonat);
    // 23.10 : fullPage retire (§7, precaution -- /lohnmonat peut aussi lister des Mitarbeiter).
    await c.page.screenshot({ path: join(dir, "lohnmonat-apres-semis-absences.png"), fullPage: false }).catch(() => {});
    r.lohnmonat.refus_lu = await refusGelesen(c.page).catch(() => null);

    r.ecritures = ecritures;
    off();

    writeFileSync(join(dir, "RESULTATS.json"), JSON.stringify(r, null, 2) + "\n");
    console.log("ECRIT:", join(dir, "RESULTATS.json"));
    console.log(JSON.stringify(r, null, 2));
  } catch (e) {
    r.erreur_en_cours_de_route = e.message;
    console.error("ECHEC:", e);
  } finally {
    if (c) await fermerCompte(c).catch(() => {});
  }
  await browser.close().catch(() => {});
}
main().catch((e) => { console.error("chap2-absences-impact-paie : ECHEC FATAL", e); process.exit(2); });
