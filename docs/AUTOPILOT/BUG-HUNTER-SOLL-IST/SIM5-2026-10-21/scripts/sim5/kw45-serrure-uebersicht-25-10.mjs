// ============================================================
//  SIM5-2026-10-21 · S1 · LA SERRURE, LUE DANS LA MATRICE.
//
//  CORRECTIF DE MA PASSE DE 14:12Z. J'y choisissais le salarié par `.w-name`
//  — ce sélecteur n'existe pas sur /dokumente (c'est « — Mitarbeiter wählen — »
//  du Unterlagenkasten). Les cinq choix ont échoué, et mes cinq lectures
//  étaient donc la MÊME lecture : celle de la vue d'ensemble, pas des fiches.
//  Ce relevé-là ne prouve rien et il est remplacé par celui-ci.
//
//  LE BON INSTRUMENT ÉTAIT DÉJÀ À L'ÉCRAN : « 📊 ÜBERSICHT — ALLE MITARBEITER
//  × DOKUMENTTYPEN », une LIGNE par personne et une COLONNE par type. On y
//  lit les cinq d'un coup, sans sélectionner personne, sans rien ouvrir.
//
//  LECTURE SEULE. §7 : seules les lignes des cinq du jeu sont relevées ; les
//  autres ne sont que COMPTÉES.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const COMPTE = "p-rolle-verwaltung";
const LES_CINQ = ["Alice Muster", "Benoit Muster", "Cem Muster", "Daria Muster", "Elena Beispiel"];
const lireBuild = (p) => p.evaluate(() => {
  const s = [...document.querySelectorAll("script[src]")].map((x) => x.getAttribute("src") || "");
  const i = s.find((x) => /index-.*\.js/.test(x)); return i ? i.split("/").pop() : null;
}).catch(() => null);

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const r = { quand_debut: new Date().toISOString(), compte: COMPTE, lecture_seule: true, ecritures_verwaltung: 0 };
  const dir = dossierPreuve("semis-kw45-serrure-les-cinq");
  const c = await ouvrirCompte(browser, COMPTE, { pfad: "/dokumente" });
  c.context.on("request", (q) => { try {
    if (!["PATCH", "PUT", "DELETE", "POST"].includes(q.method())) return;
    const u = new URL(q.url()); if (!/supabase\.co$/.test(u.hostname)) return;
    if ((u.searchParams.get("key") || "").replace(/^eq\./, "") === "state:verwaltung") r.ecritures_verwaltung += 1;
  } catch { /* ignore */ } });
  try {
    const page = c.page;
    r.build_debut = await lireBuild(page);
    await navigieren(page, "/dokumente").catch(() => {});
    await wiederholtPruefen(async () => ({ ok: (await page.locator("table").count()) > 0 }), { timeoutMs: 60000, taktMs: 1000 });
    await page.waitForTimeout(3000);

    r.matrice = await page.evaluate((cinq) => {
      const tables = [...document.querySelectorAll("table")];
      // la matrice : celle dont l'en-tete commence par MITARBEITER et porte
      // les types en colonnes.
      const tb = tables.find((t) => /MITARBEITER/i.test(t.querySelector("thead")?.innerText || ""));
      if (!tb) return { trouvee: false, n_tables: tables.length };
      const colonnes = [...tb.querySelectorAll("thead th")].map((h) => (h.innerText || "").replace(/\s+/g, " ").trim());
      const lignes = [...tb.querySelectorAll("tbody tr")];
      const lire = (tr) => {
        const tds = [...tr.querySelectorAll("td,th")];
        const nom = (tds[0]?.innerText || "").replace(/\s+/g, " ").trim();
        return { nom, cellules: tds.slice(1).map((td) => ({
          texte: (td.innerText || "").replace(/\s+/g, " ").trim().slice(0, 24),
          titre: (td.getAttribute("title") || "").slice(0, 120),
          classe: (td.className || "").slice(0, 60) })) };
      };
      const toutes = lignes.map(lire);
      return {
        trouvee: true,
        colonnes,
        n_lignes_total: toutes.length,                                  // §7 : compte
        // ⚠ la 1re cellule n'est PAS le nom nu : elle vaut « 👤 <nom> <suffixe> ».
        //   Un `===` n'y trouve personne — c'est ce qui m'a fait écrire, à tort,
        //   que les cinq étaient absents du registre (passe 14:13Z). On compare
        //   donc par INCLUSION, et on garde la cellule brute pour le prouver.
        n_lignes_hors_jeu: toutes.filter((l) => !cinq.some((n) => l.nom.includes(n))).length,
        les_cinq: toutes.filter((l) => cinq.some((n) => l.nom.includes(n))),
        les_cinq_trouves: cinq.filter((n) => toutes.some((l) => l.nom.includes(n))),
        les_cinq_absents: cinq.filter((n) => !toutes.some((l) => l.nom.includes(n))),
      };
    }, LES_CINQ).catch((e) => ({ erreur: e.message }));

    // témoin global, tel que l'app l'affiche
    r.compteur_gesperrt = await page.evaluate(() =>
      ((document.body.innerText || "").match(/Gesperrt:\s*\d+\s*·\s*Dokument\s*\d+/) || [null])[0]).catch(() => null);

    r.build_fin = await lireBuild(page);
    r.bundle_stable = r.build_debut === r.build_fin;
  } catch (e) { r.erreur_fatale = e.message; }
  finally { await fermerCompte(c).catch(() => {}); await browser.close().catch(() => {}); }
  r.quand_fin = new Date().toISOString();
  const pfad = join(dir, `uebersicht-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
