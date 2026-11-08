// ============================================================
//  SIM5-2026-10-21 · TRAIN LOHN — balayage approfondi de /loehne.
//  Demande du coordinateur cloud (16 h 30, message direct) : chaque menu,
//  chaque onglet de p-rolle-lohn, Stundenlohne (lecture seule du catalogue :
//  150 SA=+2€ pose, 100 SI encore a 0), Zuschlage, export, refus attendus.
//  NOTE : depuis ce poste, le staging sert encore index-DDW1eYaE.js au
//  moment de ce script (voir COORDINATION.md, 22.10 ~16h30) -- mesure
//  honnete sur le build REELLEMENT vu, pas suppose.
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

const NOMS_JEU = ["Alice Muster", "Benoit Muster", "Cem Muster", "Daria Muster", "Elena Beispiel"];

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const r = { konto: "p-rolle-lohn", quand: new Date().toISOString(), instance: "Balayage approfondi /loehne (16h30, demande coordinateur)" };
  let c;
  try {
    c = await ouvrirCompte(browser, "p-rolle-lohn", { pfad: "/" });
    const ecritures = [];
    const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
    r.build_servi = await lireBuild(c.page);
    const dir = dossierPreuve("balayage-approfondi-loehne");

    r.navigation = await navigieren(c.page, "/loehne").catch((e) => ({ erreur: e.message }));
    const attente = await wiederholtPruefen(async () => {
      const n = await c.page.locator("table").count().catch(() => 0);
      return { ok: n > 0, n };
    }, { timeoutMs: 90000, taktMs: 2000 });
    r.attente = attente;
    if (!attente.ok) {
      r.erreur_en_cours_de_route = "ecran non pose dans la fenetre d'attente";
    } else {
      await c.page.waitForTimeout(800);

      // ---- Boutons/onglets/liens visibles sur l'ecran, pour cartographier ce
      // qui existe reellement (export, Zuschlage, etc.) sans deviner un nom. ----
      const elements = await c.page.evaluate(() => {
        const texteDe = (el) => (el.innerText || el.getAttribute("aria-label") || el.title || "").replace(/\s+/g, " ").trim();
        const boutons = Array.from(document.querySelectorAll("button")).map(texteDe).filter(Boolean);
        const liens = Array.from(document.querySelectorAll("a")).map(texteDe).filter(Boolean);
        const onglets = Array.from(document.querySelectorAll('[role="tab"], .tab, .onglet')).map(texteDe).filter(Boolean);
        return { boutons: [...new Set(boutons)], liens: [...new Set(liens)], onglets: [...new Set(onglets)] };
      }).catch(() => ({}));
      r.elements_visibles = elements;

      // ---- Recherche d'un export (bouton texte contenant export/csv/pdf/telecharger) ----
      const motsExport = /export|csv|pdf|t[ée]l[ée]charg|download/i;
      r.export_candidats = (elements.boutons || []).filter((b) => motsExport.test(b))
        .concat((elements.liens || []).filter((l) => motsExport.test(l)));

      // ---- Zuschlage : cherche une section/texte dedie, sans cliquer (lecture seule) ----
      const zuschlag = await c.page.evaluate(() => {
        const body = document.body.innerText || "";
        const idx = body.search(/Zuschl[äa]ge?/i);
        if (idx < 0) return { trouve: false };
        return { trouve: true, extrait: body.slice(Math.max(0, idx - 60), idx + 300) };
      }).catch(() => ({ trouve: false }));
      r.zuschlage_texte = zuschlag;

      // ---- Catalogue 150 SA / 100 SI pour les 5 sujets (lecture seule) ----
      const recherche = c.page.locator("input.inp.search").first();
      const presenceRecherche = await recherche.count().then((n) => n > 0).catch(() => false);
      r.recherche_presente = presenceRecherche;

      async function lireMatrice(terme) {
        if (presenceRecherche) {
          await recherche.fill(terme);
          await c.page.waitForTimeout(700);
        }
        return c.page.evaluate(() => {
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
            const cells = Array.from(tr.querySelectorAll("td")).map((td) => td.getAttribute("title") || td.querySelector("[title]")?.getAttribute("title") || (td.innerText || "").trim());
            rows.push({ nameTxt, cells });
          }
          return { headers, rows };
        });
      }

      const toutesLignes = [];
      for (const terme of ["Muster", "Beispiel"]) {
        const m = await lireMatrice(terme);
        if (m.rows) toutesLignes.push(...m.rows);
        if (m.headers && !r.headers) r.headers = m.headers;
      }
      // Laisse le filtre sur "Beispiel" (un seul sujet du jeu) plutot que vide :
      // une table non filtree a deja expose des tiers reels dans cette passe
      // (lecon §7). Aucune capture n'est prise de la table elle-meme de toute
      // facon (voir plus bas, capture seulement si un filtre etroit est actif).

      if (r.headers) {
        const idxSI = r.headers.indexOf("100 SI");
        const idxSA = r.headers.indexOf("150 SA");
        r.idx_100_SI = idxSI;
        r.idx_150_SA = idxSA;
        r.catalogue_par_sujet = toutesLignes
          .filter((l) => NOMS_JEU.some((n) => l.nameTxt.includes(n)))
          .map((l) => ({
            sujet: NOMS_JEU.find((n) => l.nameTxt.includes(n)),
            titre_100_SI: idxSI >= 0 ? l.cells[idxSI] : null,
            titre_150_SA: idxSA >= 0 ? l.cells[idxSA] : null,
          }));
      } else {
        r.catalogue_lecture_echouee = true;
      }

      // ---- Refus attendus : tenter une action hors perimetre du role lohn,
      // sans jamais ecrire (on verifie juste l'etat des commandes, pas un clic
      // qui ecrirait). Ex : un bouton de suppression/validation globale
      // devrait etre absent ou desactive pour ce role. ----
      const commandesSensibles = await c.page.evaluate(() => {
        const mots = /supprimer|l[öo]schen|valider tout|alle (freigeben|best[äa]tigen)|export global/i;
        return Array.from(document.querySelectorAll("button"))
          .map((b) => ({ texte: (b.innerText || "").trim(), disabled: b.disabled }))
          .filter((b) => mots.test(b.texte));
      }).catch(() => []);
      r.commandes_sensibles_vues = commandesSensibles;

      r.refus_lu = await refusGelesen(c.page).catch(() => null);
      // Capture seulement avec le filtre etroit "Beispiel" (un seul sujet du
      // jeu) encore actif : jamais la table non filtree (tiers reels, lecon
      // §7 deja payee deux fois cet apres-midi).
    }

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
main().catch((e) => { console.error("chap2-balayage-approfondi-loehne : ECHEC FATAL", e); process.exit(2); });
