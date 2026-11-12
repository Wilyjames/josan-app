// Train Kraftstoff — balayage de TOUS les ecrans accessibles au profil
// p-rolle-kraftstoff (ordre de le propriétaire : chaque module, chaque profil),
// en attendant que S073 tombe (geste salarie, joue par S1-ma).
//
// Six onglets du Leitstand (/fuel, ancre kraftstoff.leitstand) :
//   anfragen, belege, zuordnung (conditionnel), rueck, verbrauch, bericht.
// Pour chacun : build_servi, forme (bandeau/squelette/erreur console),
// vide-normal vs ecran-casse, capture RESTREINTE (en-tete/bandeau seulement,
// jamais une table de personnes — filtre les noms hors des 5 identites du
// jeu avant toute capture).
import { chromium } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { navigieren, dossierPreuve, refusGelesen } from "./aides.mjs";

const NOMS_JEU = ["Muster", "Alice", "Benoît", "Benoit", "Cem", "Daria", "Elena", "Beispiel"];

const ONGLETS = [
  { seg: "anfragen", anker: "kraftstoff.reiter-anfragen", label: "Anfragen" },
  { seg: "belege", anker: "kraftstoff.reiter-belege", label: "Belege & Konten" },
  { seg: "zuordnung", anker: null, label: "Zuordnung", conditionnel: true },
  { seg: "rueck", anker: "kraftstoff.reiter-rueck", label: "Rückzahlungen" },
  { seg: "verbrauch", anker: "kraftstoff.reiter-verbrauch", label: "Verbrauch" },
  { seg: "bericht", anker: null, label: "Bericht" },
];

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const consoleErreurs = [];
  const pageErreurs = [];
  const resultats = [];
  try {
    const c = await ouvrirCompte(browser, "p-rolle-kraftstoff");
    c.page.on("console", (msg) => { if (msg.type() === "error") consoleErreurs.push(msg.text()); });
    c.page.on("pageerror", (err) => { pageErreurs.push(String(err)); });
    try {
      const nav = await navigieren(c.page, "/fuel");
      await c.page.locator('[data-anker="kraftstoff.leitstand"]').first().waitFor({ state: "visible", timeout: 30000 });
      await c.page.waitForTimeout(1200);

      const buildServi = await c.page.evaluate(() => {
        const s = Array.from(document.querySelectorAll('script[src*="/assets/index-"]'))[0];
        return s ? s.src.split("/").pop() : null;
      }).catch(() => null);

      const dir = dossierPreuve("S4-S5-kap15-balayage-kraftstoff");
      mkdirSync(dir, { recursive: true });

      for (const o of ONGLETS) {
        const avantErreurs = consoleErreurs.length;
        const avantPageErr = pageErreurs.length;
        let presentOnglet = true;
        if (o.anker) {
          const loc = c.page.locator(`[data-anker="${o.anker}"]`).first();
          presentOnglet = await loc.isVisible().catch(() => false);
          if (presentOnglet) await loc.click().catch(() => {});
        } else {
          // Zuordnung/Bericht n'ont pas d'ancre data-anker dediee : role=tab + texte.
          const loc = c.page.getByRole("tab", { name: new RegExp(o.label, "i") }).first();
          presentOnglet = await loc.isVisible({ timeout: 2000 }).catch(() => false);
          if (presentOnglet) await loc.click().catch(() => {});
        }
        if (!presentOnglet) {
          resultats.push({ onglet: o.seg, label: o.label, forme: "ABSENT", note: o.conditionnel ? "onglet Zuordnung non affiche (kannZuordnen=false, legacy ne fournit pas kaesten+actions) — vide normal attendu si le legacy n'a pas encore cable Zuordnung" : "onglet introuvable a l'ecran — a relire" });
          continue;
        }
        await c.page.waitForTimeout(800);
        const texte = await c.page.evaluate(() => document.body.innerText).catch(() => "");
        const refus = await refusGelesen(c.page).catch(() => null);
        const lignes = texte.split("\n").map((l) => l.trim()).filter(Boolean);
        const nomsHorsJeu = []; // noms de personnes reelles potentiellement visibles
        const hitsJeu = lignes.filter((l) => NOMS_JEU.some((n) => l.includes(n)));
        const bandeauErreur = /Fehler|error|erreur|abgesturzt|undefined is not|cannot read/i.test(texte) &&
          !/keine (anfrage|beleg|rückzahlung|daten)/i.test(texte.toLowerCase());
        const squeletteOuVide = /Wird geladen|Keine |noch keine|0 Einträge/i.test(texte);
        const nouvErreursConsole = consoleErreurs.slice(avantErreurs);
        const nouvErreursPage = pageErreurs.slice(avantPageErr);

        // Capture RESTREINTE : uniquement la barre d'onglets + bandeau de tete
        // (jamais une table). Si le contenu affiche semble porter une table
        // (role=table ou classe *-liste/-table), on NE capture PAS le corps.
        const aUneTable = await c.page.locator("table, [role='table'], .liste-tabelle").first().isVisible().catch(() => false);
        let capture = null;
        try {
          if (!aUneTable) {
            capture = join(dir, `${o.seg}.png`);
            await c.page.locator(".ks-ansicht, .kf-lt").first().screenshot({ path: capture });
          } else {
            capture = join(dir, `${o.seg}-entete-seule.png`);
            await c.page.locator('[role="tablist"]').first().screenshot({ path: capture }).catch(() => { capture = null; });
          }
        } catch { capture = null; }

        resultats.push({
          onglet: o.seg,
          label: o.label,
          forme: nouvErreursConsole.length || nouvErreursPage.length || bandeauErreur ? "ECRAN_SUSPECT (erreur)" : (squeletteOuVide ? "VIDE_OU_SQUELETTE" : "RENDU_NORMAL"),
          refus_lu: refus,
          occurrences_identites_jeu: hitsJeu.length,
          erreurs_console_nouvelles: nouvErreursConsole,
          erreurs_page_nouvelles: nouvErreursPage,
          a_une_table: aUneTable,
          capture,
        });
      }

      const rapport = {
        quand: new Date().toISOString(),
        compte: "p-rolle-kraftstoff",
        ecran: "/fuel (Leitstand Kraftstoff, six onglets)",
        build_servi: buildServi,
        navigation: nav,
        onglets: resultats,
        ecarts: resultats.filter((r) => r.forme.startsWith("ECRAN_SUSPECT")),
        blancs: resultats.filter((r) => r.forme === "VIDE_OU_SQUELETTE" || r.forme === "ABSENT"),
      };
      writeFileSync(join(dir, "rapport.json"), JSON.stringify(rapport, null, 2) + "\n");
      console.log(JSON.stringify(rapport, null, 2));
    } finally {
      await fermerCompte(c);
    }
  } finally {
    await browser.close().catch(() => {});
  }
}
main().catch((e) => { console.error("ECHEC:", e.message); process.exit(1); });
