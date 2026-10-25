// SIM5 · S1 · SEMIS KW45 — RECON 2, LECTURE SEULE : la structure exacte des
// lignes de la KW45 et de la cellule qui porte la Schicht du lundi 02.11.
// Aucune ecriture. Objectif : viser juste au geste, pas a l'aveugle.
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser, waehlen } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

const COMPTE = "p-rolle-master";
const lireBuild = (p) => p.evaluate(() => Array.from(document.querySelectorAll("script[src]"))
  .map((x) => x.getAttribute("src") || "").filter((x) => /index-.*\.js/.test(x)).map((x) => x.split("/").pop())).catch(() => null);

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const r = { quand: new Date().toISOString(), compte: COMPTE, lecture_seule: true };
  const dir = dossierPreuve("semis-kw45-recon");
  const c = await ouvrirCompte(browser, COMPTE, { pfad: "/" });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: supabaseHosts().staging });
  try {
    const page = c.page;
    r.build_debut = await lireBuild(page);
    await navigieren(page, "/plan/kw45-2026");
    await page.waitForTimeout(2500);
    await waehlen(page, ".wp", ["KW", "45"], { timeoutMs: 10000 }).catch(() => {});
    await page.waitForTimeout(1500);
    r.wp = await page.locator(".wp").first().innerText().catch(() => null);

    // En-tete des jours : quel index = lundi 02.11 ?
    r.jours = await page.evaluate(() => [...document.querySelectorAll(".wm-kopf")]
      .map((k, i) => ({ i, texte: (k.innerText || "").replace(/\s+/g, " ").trim() }))).catch(() => null);

    // Les 39 lignes : leur NOM (wm-zl-name), et pour chacune l'index des
    // cellules non vides.
    r.lignes = await page.evaluate(() => [...document.querySelectorAll(".wm-linie")].map((l, i) => {
      const nom = (l.querySelector(".wm-zl-name")?.innerText || "").replace(/\s+/g, " ").trim();
      const meta = (l.querySelector(".wm-zl-meta")?.innerText || "").replace(/\s+/g, " ").trim();
      const occ = [...l.querySelectorAll(".wm-zelle")].map((z, j) => ({ j, vide: z.classList.contains("wm-leer") }))
        .filter((z) => !z.vide).map((z) => z.j);
      return { i, nom: nom.slice(0, 90), meta: meta.slice(0, 90), cellules_occupees: occ };
    })).catch((e) => ({ erreur: e.message }));

    // La PREMIERE ligne dont une cellule est occupee : son HTML, pour viser.
    r.premiere_occupee = await page.evaluate(() => {
      const lignes = [...document.querySelectorAll(".wm-linie")];
      for (let i = 0; i < lignes.length; i++) {
        const z = [...lignes[i].querySelectorAll(".wm-zelle")].findIndex((x) => !x.classList.contains("wm-leer"));
        if (z < 0) continue;
        const cell = lignes[i].querySelectorAll(".wm-zelle")[z];
        return { ligne: i, cellule: z,
          nom_ligne: (lignes[i].querySelector(".wm-zl-name")?.innerText || "").trim(),
          html: cell.outerHTML.slice(0, 6000),
          boutons: [...cell.querySelectorAll("button,[role=button]")].map((b) => ({
            classe: b.className, anker: b.getAttribute("data-anker"), titre: b.getAttribute("title"),
            texte: (b.innerText || "").replace(/\s+/g, " ").trim().slice(0, 60) })) };
      }
      return null;
    }).catch((e) => ({ erreur: e.message }));

    r.build_fin = await lireBuild(page);
    r.ecritures_observees = ecritures.length;
  } catch (e) { r.erreur_fatale = e.message; }
  finally { off(); await fermerCompte(c); await browser.close().catch(() => {}); }
  const pfad = join(dir, `recon2-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
