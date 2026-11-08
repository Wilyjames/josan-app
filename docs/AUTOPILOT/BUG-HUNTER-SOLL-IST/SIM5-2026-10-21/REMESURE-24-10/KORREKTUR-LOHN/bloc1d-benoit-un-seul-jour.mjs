// ============================================================
//  SIM5 · KORREKTUR-LOHN · BLOC 1 d — LE TÉMOIN À UN SEUL JOUR
//
//  En appliquant ma règle de masquage au relevé de /abwesenheiten, j'ai
//  remplacé en bloc les noms qui n'étaient pas mes deux sujets du semis — et
//  j'ai emporté avec eux **Benoit Muster**, qui est M02, l'un de MES cinq
//  sujets (lire-loehne.mjs:26). Avec son nom j'ai enterré un FAIT : il porte
//  lui aussi un Urlaub approuvé en novembre, le 13.11.26, un vendredi.
//
//  Ce fait vaut une mesure, et pas seulement une correction : Cem a DEUX
//  congés et rend 304,00 €. Si l'arithmétique « un jour = 8 h × Grundlohn »
//  est la bonne, alors Benoit, qui n'en a qu'UN, doit rendre exactement
//  8 h × son taux — et le facteur deux de Cem cesse d'être une coïncidence
//  pour devenir une règle vérifiée sur deux sujets aux comptes différents.
//
//  Je lis son taux à l'écran. Je ne le prends PAS dans mon propre SOLL :
//  c'est cette tentation-là qui m'a fait écrire « 8 h × 19 € » sur Cem sans
//  avoir lu son barème.
//
//  LECTURE SEULE. Aucune écriture. Seuls mes sujets sont nommés.
// ============================================================
import { writeFileSync, mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";
import { resoudreCheminChromium } from "../../scripts/sim5/comptes.mjs";
import { ouvrirCompteS3, STAGING } from "../../scripts/s3/porte-s3.mjs";
import { ankommen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { SOLL } from "./lire-loehne.mjs";

const SORTIE = "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/REMESURE-24-10/KORREKTUR-LOHN";
const SUJET = "Benoit Muster";

const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
const abandonsGarde = [];
const journalPage = { console_erreurs: [], requetes_echouees: [] };
const r = {};
try {
  const { page } = await ouvrirCompteS3(browser, "p-rolle-lohn", {
    ligne: "S2", melde: (n) => abandonsGarde.push({ methode: n.methode, host: n.host, chemin: n.pfad }),
  });
  page.on("console", (m) => { if (m.type() === "error") journalPage.console_erreurs.push(m.text().slice(0, 300)); });
  page.on("requestfailed", (q) => journalPage.requetes_echouees.push({ methode: q.method(), url: q.url().split("?")[0], echec: (q.failure() || {}).errorText }));

  // ① Son barème, LU.
  await ankommen(page, STAGING, "/loehne", { timeoutMs: 90000 });
  await page.waitForTimeout(9000);
  r.build_servi = await page.evaluate(() => { const s = [...document.scripts].map((x) => x.src).find((u) => /index-.*\.js$/.test(u || "")); return s ? s.split("/").pop() : null; });
  r.bareme_lu = await page.evaluate((n) => {
    const tr = [...document.querySelectorAll("table.tbl.loehne tr")].find((x) => (x.textContent || "").includes(n));
    if (!tr) return { trouve: false };
    const inp = [...tr.querySelectorAll("input")];
    return { trouve: true, contrat: [...tr.children].map((td) => (td.textContent || "").trim()).find((t) => /Vertrag|zeit|Geringf|Werkstud/i.test(t)) || null,
      premier_champ: inp[0] ? { titre: inp[0].getAttribute("title"), valeur: inp[0].value } : null,
      titres_de_colonnes: inp.slice(0, 4).map((i) => i.getAttribute("title")) };
  }, SUJET);

  // ② Novembre, les deux surfaces.
  await ankommen(page, STAGING, "/lohnauto", { timeoutMs: 90000 });
  await page.waitForTimeout(10000);
  const moisLohn = () => page.evaluate(() => [...document.querySelectorAll(".sec-t")].map((e) => e.textContent.trim()).find((x) => /PRÜFASSISTENT/.test(x)) || null);
  let m = await moisLohn();
  for (let i = 0; i < 3 && !/2026-11/.test(String(m)); i++) {
    await page.evaluate(() => { const c = [...document.querySelectorAll("button")].find((e) => !e.disabled && /^[›▶>]$/.test((e.textContent || "").trim())); if (c) c.click(); });
    await page.waitForTimeout(5000); m = await moisLohn();
  }
  r.mois = m; r.en_novembre = /2026-11/.test(String(m));
  const sel = "div.plan-toolbar input.inp.search";
  if (await page.locator(sel).count()) { await page.fill(sel, SUJET); await page.waitForTimeout(4000); }
  r.lohn_monat = await page.evaluate((n) => {
    const tr = [...document.querySelectorAll('[data-anker="lohn.monat-zeile"]')].find((x) => (x.textContent || "").includes(n));
    if (!tr) return { ok: false, grund: `aucune ligne « ${n} » en novembre` };
    const tbl = tr.closest("table");
    return { ok: true,
      entete: tbl ? [...tbl.querySelectorAll("thead th, thead td")].map((e) => (e.textContent || "").trim()) : [],
      cellules: [...tr.children].map((td, i) => ({ i, lbl: td.getAttribute("data-lbl"), texte: (td.textContent || "").trim().replace(/\s+/g, " ").slice(0, 70) })),
      texte_de_la_ligne: (tr.textContent || "").replace(/\s+/g, " ").slice(0, 300) };
  }, SUJET);
  const ok = await page.evaluate(() => { const b = [...document.querySelectorAll("div.seg2 button")].find((x) => x.textContent.trim() === "Mitarbeiter-Verlauf"); if (!b) return false; b.click(); return true; });
  if (ok) {
    await page.waitForTimeout(6000);
    if (await page.locator(sel).count()) { await page.fill(sel, SUJET); await page.waitForTimeout(4000); }
    r.verlauf = await page.evaluate(() => {
      const t = [...document.querySelectorAll("table")].find((x) => /ABW\.?\s*BEZ/i.test(x.innerText || ""));
      if (!t) return null;
      return { entete: [...t.querySelectorAll("thead th, thead td")].map((e) => (e.textContent || "").trim()),
        lignes: [...t.querySelectorAll("tbody tr")].map((tr) => [...tr.children].map((td) => (td.textContent || "").trim().slice(0, 40))) };
    });
  }

  // ③ Le jugement, CALCULÉ ici — jamais recopié à la main.
  const euro = (s) => { const x = String(s || "").replace(/[^\d,.-]/g, "").replace(/\./g, "").replace(",", "."); const n = Number(x); return Number.isFinite(n) ? n : null; };
  const taux = r.bareme_lu && r.bareme_lu.premier_champ ? Number(String(r.bareme_lu.premier_champ.valeur).replace(",", ".")) : null;
  const cel = (r.lohn_monat && r.lohn_monat.ok ? r.lohn_monat.cellules : []) || [];
  const brutto = euro((cel.find((c) => c.lbl === "Brutto €") || {}).texte);
  const abwVerlauf = r.verlauf && r.verlauf.lignes && r.verlauf.lignes.length
    ? euro(r.verlauf.lignes[0][(r.verlauf.entete || []).findIndex((h) => /Abw/i.test(h))]) : null;
  r.jugement = {
    taux_lu_a_l_ecran: taux, taux_de_mon_SOLL_grundlohn_NU: (SOLL && SOLL.par_sujet && SOLL.par_sujet[SUJET]) ? SOLL.par_sujet[SUJET].grundlohn : null,
    taux_compose_de_mon_SOLL_qui_ne_doit_PAS_servir: (SOLL && SOLL.par_sujet && SOLL.par_sujet[SUJET]) ? SOLL.par_sujet[SUJET].total : null,
    attendu_si_la_regle_payait_le_taux_COMPOSE: (SOLL && SOLL.par_sujet && SOLL.par_sujet[SUJET]) ? 8 * SOLL.par_sujet[SUJET].total : null,
    attendu_un_jour: taux != null ? Math.round(8 * taux * 100) / 100 : null,
    lohn_monat_brutto: brutto, verlauf_abw_bez: abwVerlauf,
    les_deux_surfaces_s_accordent: brutto != null && abwVerlauf != null ? brutto === abwVerlauf : null,
    un_seul_jour_confirme: taux != null && brutto != null ? brutto === Math.round(8 * taux * 100) / 100 : null,
  };

  const resultat = {
    schema: "sim5-korrektur-lohn-bloc1d-temoin-un-jour-v1", ligne: "KORREKTUR-LOHN", konto: "p-rolle-lohn",
    niveau_preuve: "BROWSER_STAGING", staging: STAGING, t0: new Date().toISOString(),
    pourquoi: "Benoit Muster (M02) est l'un de MES sujets et porte un Urlaub approuvé le 13.11.26 (vendredi) — un SEUL jour. Il sert de témoin à l'arithmétique que Cem, avec ses DEUX jours, ne pouvait pas prouver seul. Son nom avait été emporté par ma propre règle de masquage, appliquée en bloc : la correction est au dossier.",
    sujet: SUJET, jour_de_son_urlaub: "2026-11-13 (vendredi — jour ouvré, nachweis.js:1170 ne l'écarte pas)",
    ...r, ecritures_de_donnee_de_ce_run: 0, journal_page: journalPage, abandons_garde_reseau: abandonsGarde,
  };
  mkdirSync(SORTIE, { recursive: true });
  writeFileSync(`${SORTIE}/18-bloc1d-benoit-un-seul-jour.json`, JSON.stringify(resultat, null, 1), "utf8");
  console.log("écrit:", `${SORTIE}/18-bloc1d-benoit-un-seul-jour.json`);
  console.log(JSON.stringify(r, null, 1).slice(0, 5000));
  console.log("console erreurs:", journalPage.console_erreurs.length, "| requêtes échouées:", journalPage.requetes_echouees.length);
} finally { await browser.close().catch(() => {}); }
