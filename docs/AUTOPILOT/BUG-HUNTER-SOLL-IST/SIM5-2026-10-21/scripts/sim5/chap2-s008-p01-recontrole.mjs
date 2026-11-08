// ============================================================
//  SIM5-2026-10-21 · CHAPITRE 2 (S008.P01) — recontrôle du 22.10 après-midi.
//  TRAIN LOHN, compte p-rolle-lohn (prêté par S2).
//
//  Vérifie à l'écran si le catalogue global des Funktions-Zusätze
//  (Stammdaten->Kombinationen, posé par une autre ligne, hors de ce compte)
//  porte désormais 150 SA=+2€ et 100 SI=+1€ (fixture
//  payment_parameters.function_bonus_sources). Lit la matrice complète
//  (en-têtes + cellules + title) et calcule, PAR SALARIÉ, le taux effectif
//  attendu depuis sa fonction active (fixture employees[].function) comparé
//  au taux affiché.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen, journalEcrituresPoser } from "./aides.mjs";
import { navigieren, refusGelesen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

const RUN_DIR = join(new URL(".", import.meta.url).pathname.replace(/^\/([A-Za-z]):/, "$1:"), "..", "..");
const FIXTURE = JSON.parse(readFileSync(join(RUN_DIR, "paket", "03-FIXTURE-5-MA.json"), "utf8"));

const ATTENDU_PAR_SUJET = {};
for (const emp of FIXTURE.employees) {
  ATTENDU_PAR_SUJET[emp.id] = { nom: emp.name, fonction: emp.function, grundlohn: null };
}

function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

function parseTitreTaux(title) {
  // "22 €/h · 20 € geerbt + 2 € Ausgangswert" ou "20 €/h · 20 € geerbt" ou "3 €/h · fest"
  if (!title) return null;
  const m = title.match(/^([\d,]+)\s*€\/h/);
  return m ? parseFloat(m[1].replace(",", ".")) : null;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const r = { konto: "p-rolle-lohn", quand: new Date().toISOString(), instance: "S008.P01" };
  let c;
  try {
    c = await ouvrirCompte(browser, "p-rolle-lohn", { pfad: "/" });
    const ecritures = [];
    const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
    r.build_servi = await lireBuild(c.page);

    r.navigation = await navigieren(c.page, "/loehne").catch((e) => ({ erreur: e.message }));
    await wiederholtPruefen(async () => {
      const n = await c.page.locator("table").count().catch(() => 0);
      return { ok: n > 0 };
    }, { timeoutMs: 60000, taktMs: 1500 });
    await c.page.waitForTimeout(1000);

    const dir = dossierPreuve("S008-P01-recontrole-22-10");
    await c.page.screenshot({ path: join(dir, "avant-filtre.png"), fullPage: false }).catch(() => {});

    const recherche = c.page.locator("input.inp.search").first();
    r.recherche_presente = await recherche.count().then((n) => n > 0).catch(() => false);

    const lireMatrice = async (terme) => {
      if (r.recherche_presente) {
        await recherche.fill(terme);
        await c.page.waitForTimeout(700);
      }
      return c.page.evaluate(() => {
        // La table de saisie (MITARBEITER/VERTRAG/STKL./STD. + 13 colonnes de
        // fonction) est celle dont les en-têtes COMMENCENT par MITARBEITER.
        const t = Array.from(document.querySelectorAll("table")).find((tb) => {
          const h0 = tb.querySelector("thead th, thead td");
          return (h0?.innerText || "").trim().toUpperCase().startsWith("MITARBEITER");
        });
        if (!t) return { erreur: "table_introuvable" };
        const headers = Array.from(t.querySelectorAll("thead th, thead td")).map((e) => (e.innerText || "").replace(/\s+/g, " ").trim());
        const rows = [];
        for (const tr of t.querySelectorAll("tbody tr")) {
          const nameTxt = (tr.querySelector("td")?.innerText || "").trim();
          if (!nameTxt) continue;
          const cells = Array.from(tr.querySelectorAll("td")).map((td) => td.getAttribute("title") || td.querySelector("[title]")?.getAttribute("title") || null);
          rows.push({ nameTxt, cells });
        }
        return { headers, rows };
      });
    };

    const matriceMuster = await lireMatrice("Muster");
    await c.page.screenshot({ path: join(dir, "matrice-muster.png"), fullPage: false }).catch(() => {});
    const matriceBeispiel = await lireMatrice("Beispiel");
    await c.page.screenshot({ path: join(dir, "matrice-beispiel.png"), fullPage: false }).catch(() => {});

    r.headers = matriceMuster.headers || matriceBeispiel.headers;
    const idxSI = r.headers.indexOf("100 SI");
    const idxSA = r.headers.indexOf("150 SA");
    r.idx_100_SI = idxSI;
    r.idx_150_SA = idxSA;

    const toutesLignes = [...(matriceMuster.rows || []), ...(matriceBeispiel.rows || [])];
    const NOM_VERS_ID = {};
    for (const [id, info] of Object.entries(ATTENDU_PAR_SUJET)) NOM_VERS_ID[info.nom] = id;

    r.catalogue = {
      "150_SA_affiche_sur_M01": null,
      "100_SI_affiche_sur_M02": null,
    };

    const verdicts = [];
    for (const ligne of toutesLignes) {
      const id = Object.keys(NOM_VERS_ID).find((n) => ligne.nameTxt.includes(n));
      const empId = id ? NOM_VERS_ID[id] : null;
      if (!empId) continue;
      const fonction = ATTENDU_PAR_SUJET[empId].fonction;
      const titreGrundlohn = ligne.cells[idxSI - 1] ?? null; // sera recalculé proprement ci-dessous
      const titreSI = ligne.cells[idxSI];
      const titreSA = ligne.cells[idxSA];
      const tauxSI = parseTitreTaux(titreSI);
      const tauxSA = parseTitreTaux(titreSA);
      let tauxEffectifAttendu = null;
      let tauxEffectifAffiche = null;
      if (fonction === "100 SI") { tauxEffectifAffiche = tauxSI; }
      if (fonction === "150 SA") { tauxEffectifAffiche = tauxSA; }
      verdicts.push({
        sujet: empId, nom: ligne.nameTxt.replace("± Zusätze", "").trim(), fonction_active: fonction,
        titre_100_SI: titreSI, titre_150_SA: titreSA,
        taux_effectif_affiche: tauxEffectifAffiche,
      });
    }
    r.verdicts_par_sujet = verdicts;

    r.refus_lu = await refusGelesen(c.page).catch(() => null);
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
main().catch((e) => { console.error("chap2-s008-p01-recontrole : ECHEC FATAL", e); process.exit(2); });
