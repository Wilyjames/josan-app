// ============================================================
//  SIM5-2026-10-21 · TRAIN LOHN, mission 3 (suite) — ABSENCES → PAIE.
//  Complement : la matrice « ABSENZEN & LOHN — WANN WIRD BEZAHLT ? »
//  (LohnBereich.jsx, onglet « Konditionen » de /lohnauto, ancre
//  lohn-absenzen-lohn) ANNONCE EXPLICITEMENT la regle Lohnfortzahlung :
//  « Krank wird NUR bei Vollzeit bezahlt ; Urlaub, Feiertag, UP und Büro
//  immer ». Capture cette regle + le Vertragsart effectif de M03/M04 (vu
//  sur /loehne : « — kein Vertrag — » pour tous les sujets a la derniere
//  mesure), pour savoir laquelle des lignes de la matrice s'applique.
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

async function attendreEcranReel(page, { minLen = 400, timeoutMs = 60000 } = {}) {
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
  const r = { konto: "p-rolle-lohn", quand: new Date().toISOString(), instance: "ABSENCES -> PAIE (complement regle Lohnfortzahlung)" };
  let c;
  try {
    c = await ouvrirCompte(browser, "p-rolle-lohn", { pfad: "/" });
    const ecritures = [];
    const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
    r.build_servi = await lireBuild(c.page);
    const dir = dossierPreuve("absences-impact-paie");

    // ---- Vertragsart effectif de M03/M04, vu sur /loehne ----
    r.vertrag = {};
    await navigieren(c.page, "/loehne").catch(() => {});
    await wiederholtPruefen(async () => {
      const n = await c.page.locator("table").count().catch(() => 0);
      return { ok: n > 0 };
    }, { timeoutMs: 60000, taktMs: 1500 });
    const recherche = c.page.locator("input.inp.search").first();
    await recherche.fill("Muster").catch(() => {});
    await c.page.waitForTimeout(700);
    const vertragLignes = await c.page.evaluate(() => {
      const t = Array.from(document.querySelectorAll("table")).find((tb) => {
        const h0 = tb.querySelector("thead th, thead td");
        return (h0?.innerText || "").trim().toUpperCase().startsWith("MITARBEITER");
      });
      if (!t) return null;
      const rows = [];
      for (const tr of t.querySelectorAll("tbody tr")) {
        const nameTxt = (tr.querySelector("td")?.innerText || "").trim();
        if (!nameTxt) continue;
        const vertragCell = tr.querySelectorAll("td")[1];
        rows.push({ nameTxt, vertragTexte: (vertragCell?.innerText || "").trim() });
      }
      return rows;
    }).catch(() => null);
    r.vertrag.cem = vertragLignes ? vertragLignes.find((l) => l.nameTxt.includes("Cem Muster")) : null;
    r.vertrag.daria = vertragLignes ? vertragLignes.find((l) => l.nameTxt.includes("Daria Muster")) : null;

    // ---- /lohnauto, onglet Konditionen : la matrice ABSENZEN & LOHN ----
    r.absenzen_lohn = {};
    await navigieren(c.page, "/lohnauto").catch(() => {});
    r.absenzen_lohn.attente_ecran = await attendreEcranReel(c.page).catch((e) => ({ ok: false, erreur: e.message }));
    await c.page.screenshot({ path: join(dir, "lohnauto-onglet-monat-defaut.png"), fullPage: false }).catch(() => {});

    const ongletKonditionen = c.page.getByRole("button", { name: "Konditionen", exact: true }).first();
    r.absenzen_lohn.onglet_trouve = await ongletKonditionen.count().catch(() => 0);
    if (r.absenzen_lohn.onglet_trouve) {
      await ongletKonditionen.click();
      await wiederholtPruefen(async () => {
        const n = await c.page.locator('[data-anker="lohn-konfig-auto"]').count().catch(() => 0);
        return { ok: n > 0 };
      }, { timeoutMs: 20000, taktMs: 700 });
      await c.page.waitForTimeout(500);

      const bloc = c.page.locator('[data-anker="lohn-konfig-auto"]');
      r.absenzen_lohn.bloc_pose = await bloc.count().then((n) => n > 0).catch(() => false);

      const hintTexte = await c.page.evaluate(() => {
        const hints = Array.from(document.querySelectorAll(".hint"));
        const h = hints.find((e) => (e.innerText || "").includes("Krank wird NUR bei Vollzeit"));
        return h ? h.innerText.trim() : null;
      }).catch(() => null);
      r.absenzen_lohn.hint_regle_texte = hintTexte;

      // La matrice complete : Vertragsart x categorie, cases cochees.
      const matrice = await c.page.evaluate(() => {
        const table = document.querySelector("table.absenz-tbl");
        if (!table) return null;
        const headers = Array.from(table.querySelectorAll("thead th")).map((th) => (th.getAttribute("title") || th.innerText || "").trim());
        const rows = [];
        for (const tr of table.querySelectorAll("tbody tr")) {
          const vertrag = (tr.querySelector("td")?.innerText || "").trim();
          const cases = Array.from(tr.querySelectorAll('td input[type="checkbox"]')).map((inp) => inp.checked);
          rows.push({ vertrag, cases });
        }
        return { headers, rows };
      }).catch(() => null);
      r.absenzen_lohn.matrice = matrice;
      await bloc.scrollIntoViewIfNeeded().catch(() => {});
      const section = c.page.locator("section.sec", { hasText: "ABSENZEN & LOHN" }).first();
      await section.screenshot({ path: join(dir, "absenzen-lohn-matrice.png") }).catch(async () => {
        // 23.10 : fullPage retire du repli (§7, precaution si le locator de section echoue).
        await c.page.screenshot({ path: join(dir, "absenzen-lohn-matrice-pleine-page.png"), fullPage: false }).catch(() => {});
      });
    }
    r.absenzen_lohn.refus_lu = await refusGelesen(c.page).catch(() => null);

    r.ecritures = ecritures;
    off();

    writeFileSync(join(dir, "RESULTATS-v2.json"), JSON.stringify(r, null, 2) + "\n");
    console.log("ECRIT:", join(dir, "RESULTATS-v2.json"));
    console.log(JSON.stringify(r, null, 2));
  } catch (e) {
    r.erreur_en_cours_de_route = e.message;
    console.error("ECHEC:", e);
  } finally {
    if (c) await fermerCompte(c).catch(() => {});
  }
  await browser.close().catch(() => {});
}
main().catch((e) => { console.error("chap2-absences-impact-paie-v2 : ECHEC FATAL", e); process.exit(2); });
