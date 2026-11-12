// ============================================================
//  SIM5 · KORREKTUR-LOHN · ⑤ter GRAND SCÉNARIO N°15 — LES SEPT ONGLETS
//
//  Troisième passe, et la bonne. Les deux premières ont buté sur MON
//  instrument, jamais sur l'app, et je l'écris parce qu'un faux écart coûte
//  plus cher qu'une passe perdue :
//   · passe 05 : mesuré `/lohnmonat` (écran legacy « LOHN-GRUNDLAGE », sans
//     détail) au lieu de `/lohnauto` ;
//   · passe 06 : cherché la barre d'onglets en `div.seg` alors qu'elle porte
//     `div.seg2` (LohnBereich.jsx:2651). Zéro bouton trouvé — j'ai failli
//     déclarer « les onglets Büro et Konditionen sont absents pour le profil
//     Lohn » alors qu'ils sont là et que je regardais la mauvaise classe.
//
//  CE QUI TRANCHE L'ABSENCE DE MES SUJETS. La table d'octobre porte 16
//  lignes pour une maison de 126 Mitarbeiter : « absent de mon balayage » et
//  « absent du mois » ne sont PAS la même chose, et la différence décide si
//  c'est un écart ou un blanc. L'écran offre lui-même le moyen de trancher :
//  son champ « Mitarbeiter suchen … » (`title` : « Gilt in allen
//  Lohn-Bereichen »). Je cherche chacun de mes cinq sujets par son nom —
//  c'est le geste du Lohn-Manager, il filtre l'affichage et n'écrit aucune
//  donnée. Un nom qui ne rend aucune ligne APRÈS recherche est absent du
//  mois pour de bon.
//
//  LECTURE SEULE sur la donnée : les seuls gestes sont changer d'onglet,
//  déplier une ligne et taper dans un champ de RECHERCHE. Aucune écriture.
//  Masquage : seuls mes cinq sujets sont nommés. Des hints de l'écran je ne
//  garde que ceux qui portent une RÈGLE (liste blanche) — les bandeaux de
//  Freigabe et de Klärung nomment des tiers, ils ne sont pas capturés.
// ============================================================
import { writeFileSync, mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";
import { resoudreCheminChromium } from "../../scripts/sim5/comptes.mjs";
import { ouvrirCompteS3, STAGING } from "../../scripts/s3/porte-s3.mjs";
import { ankommen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { SUJETS } from "./lire-loehne.mjs";

const SORTIE = "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/REMESURE-24-10/KORREKTUR-LOHN";
const LIGNE_GARDE = "S2";
/** Liste blanche des hints à capturer : ceux qui énoncent une RÈGLE de paie.
 *  Tout le reste est écarté — les bandeaux nominatifs en premier. */
const HINTS_REGLE = ["Grundlohn =", "Nur die Auffälligkeiten", "Stunden gerundet", "Std. =", "zählt die geplanten Stunden", "Leere Funktions-Felder"];

const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
const abandonsGarde = [];
const journalPage = { console_erreurs: [], requetes_echouees: [] };
try {
  const { page } = await ouvrirCompteS3(browser, "p-rolle-lohn", {
    ligne: LIGNE_GARDE, melde: (n) => abandonsGarde.push({ methode: n.methode, host: n.host, chemin: n.pfad }),
  });
  page.on("console", (m) => { if (m.type() === "error") journalPage.console_erreurs.push(m.text().slice(0, 300)); });
  page.on("requestfailed", (r) => journalPage.requetes_echouees.push({ methode: r.method(), url: r.url().split("?")[0], echec: (r.failure() || {}).errorText }));

  const arr = await ankommen(page, STAGING, "/lohnauto", { timeoutMs: 90000 });
  await page.waitForTimeout(9000);

  const hints = (liste) => page.evaluate((wl) => [...document.querySelectorAll(".hint")]
    .map((e) => e.textContent.trim().replace(/\s+/g, " "))
    .filter((t) => wl.some((w) => t.includes(w))).map((t) => t.slice(0, 300)).slice(0, 8), liste);

  const tete = {
    chemin: await page.evaluate(() => location.pathname),
    build_servi: await page.evaluate(() => { const s = [...document.scripts].map((x) => x.src).find((u) => /index-.*\.js$/.test(u || "")); return s ? s.split("/").pop() : null; }),
    onglets: await page.evaluate(() => [...document.querySelectorAll("div.seg2 button")].map((b) => ({ texte: b.textContent.trim(), actif: b.classList.contains("on") }))),
    sections: await page.evaluate(() => [...document.querySelectorAll(".sec-t")].map((e) => e.textContent.trim())),
    hints_de_regle: await hints(HINTS_REGLE),
    champ_recherche: await page.evaluate(() => { const e = document.querySelector("div.plan-toolbar input.inp.search"); return e ? { present: true, placeholder: e.getAttribute("placeholder"), title: e.getAttribute("title") } : { present: false }; }),
  };

  async function onglet(libelle) {
    const r = await page.evaluate((l) => {
      const b = [...document.querySelectorAll("div.seg2 button")].find((x) => x.textContent.trim() === l);
      if (!b) return { ok: false, grund: `onglet « ${l} » absent de la barre seg2` };
      b.click(); return { ok: true };
    }, libelle);
    if (!r.ok) return r;
    await page.waitForTimeout(5500);
    const actif = await page.evaluate((l) => { const b = [...document.querySelectorAll("div.seg2 button")].find((x) => x.textContent.trim() === l); return !!(b && b.classList.contains("on")); }, libelle);
    return { ok: actif, grund: actif ? null : `« ${libelle} » n'est pas devenu actif`, sections: await page.evaluate(() => [...document.querySelectorAll(".sec-t")].map((e) => e.textContent.trim())) };
  }

  /** Tape un nom dans le champ de recherche de l'écran et rend ce que la
   *  table montre alors. Vider le champ est fait par le même geste. */
  async function chercher(nom) {
    const sel = "div.plan-toolbar input.inp.search";
    if (!(await page.locator(sel).count())) return { ok: false, grund: "champ de recherche absent" };
    await page.fill(sel, nom);
    await page.waitForTimeout(3500);
    const r = await page.evaluate((sujets) => {
      const lignes = [...document.querySelectorAll('[data-anker="lohn.monat-zeile"]')];
      const nomDe = (tr) => { const b = tr.querySelector("td.b") || tr.children[0]; return b ? ([...b.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).filter(Boolean).join(" ").trim() || (b.textContent || "").trim().split("\n")[0].trim()) : ""; };
      const tous = lignes.map(nomDe);
      return {
        nb_lignes_apres_recherche: lignes.length,
        mes_sujets: tous.filter((n) => sujets.some((s) => n.includes(s))),
        nb_tiers: tous.filter((n) => !sujets.some((s) => n.includes(s))).length,
        message_vide: [...document.querySelectorAll("tbody tr")].map((tr) => tr.textContent.trim()).filter((t) => /kein|keine|nichts|leer/i.test(t)).slice(0, 2),
      };
    }, SUJETS);
    return { ok: true, recherche: nom, ...r };
  }

  // ---------- ONGLET « Lohn-Monat » ----------
  const oMonat = await onglet("Lohn-Monat");
  const inventaire = await page.evaluate((sujets) => {
    const lignes = [...document.querySelectorAll('[data-anker="lohn.monat-zeile"]')];
    const nomDe = (tr) => { const b = tr.querySelector("td.b") || tr.children[0]; return b ? ([...b.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).filter(Boolean).join(" ").trim() || (b.textContent || "").trim().split("\n")[0].trim()) : ""; };
    const tous = lignes.map(nomDe);
    return { nb_lignes: lignes.length, mes_sujets: tous.filter((n) => sujets.some((s) => n.includes(s))), nb_tiers: tous.filter((n) => !sujets.some((s) => n.includes(s))).length };
  }, SUJETS);
  const recherches = {};
  for (const nom of SUJETS) recherches[nom] = await chercher(nom);
  await page.fill("div.plan-toolbar input.inp.search", "").catch(() => {});
  await page.waitForTimeout(2500);

  // ---------- ONGLET « Konditionen » : les interrupteurs du SOLL ----------
  const oKond = await onglet("Konditionen");
  const konditionen = await page.evaluate(() => {
    const ch = (a) => { const e = document.querySelector(`[data-anker="${a}"]`); return e ? (e.type === "checkbox" ? e.checked : e.value) : null; };
    const s = document.querySelector('[data-anker="lohn-zuschlag-saetze"]');
    return {
      verrou_lecture_seule: (() => { const d = document.querySelector('[data-anker="loehne-nur-lesen"]'); return d ? d.textContent.trim() : null; })(),
      nurBestaetigt: ch("lohn.konfig.nurBestaetigt"),
      ausfallBezahltZuschlaege: ch("lohn.konfig.ausfallBezahltZuschlaege"),
      rundung: ch("lohn.konfig.rundung"),
      ziel_wochenstunden: (() => { const e = document.querySelector('[ankername="lohn-ziel-wochenstunden"], [data-anker="lohn-ziel-wochenstunden"]'); return e ? e.value : null; })(),
      zuschlag_saetze: s ? [...s.querySelectorAll("tbody tr")].slice(0, 14).map((tr) => {
        const c = [...tr.children];
        const v = (td) => { if (!td) return null; const i = td.querySelector("input,select"); return i ? (i.type === "checkbox" ? i.checked : i.value) : td.textContent.trim(); };
        return { aktiv: v(c[0]), bezeichnung: v(c[1]), prozent: v(c[2]), typ: v(c[3]), von: v(c[4]), bis: v(c[5]) };
      }) : null,
    };
  });

  // ---------- ONGLET « Büro » : la ligne ⑥ ----------
  const oBuero = await onglet("Büro");
  const buero = await page.evaluate((sujets) => ({
    tables: [...document.querySelectorAll("table")].slice(0, 2).map((t) => ({
      entetes: [...t.querySelectorAll("thead th")].map((th) => th.textContent.trim()),
      nb_lignes: t.querySelectorAll("tbody tr").length,
      mes_sujets: [...t.querySelectorAll("tbody tr")].map((tr) => tr.textContent.trim().replace(/\s+/g, " ")).filter((x) => sujets.some((s) => x.includes(s))).map((x) => x.slice(0, 220)),
    })),
  }), SUJETS);

  // ---------- ONGLET « Nachweis » : les catégories par homme (Urlaub, Büro, UP, Krank) ----------
  const oNach = await onglet("Nachweis");
  const nachweis = await page.evaluate((sujets) => ({
    sections: [...document.querySelectorAll(".sec-t")].map((e) => e.textContent.trim()).slice(0, 8),
    selects: [...document.querySelectorAll("select")].slice(0, 4).map((s) => ({ valeur: s.value, options_dont_mes_sujets: [...s.options].map((o) => o.textContent.trim()).filter((t) => sujets.some((x) => t.includes(x))) })),
  }), SUJETS);

  const resultat = {
    schema: "sim5-korrektur-lohn-scenario15-v3", ligne: "KORREKTUR-LOHN", konto: "p-rolle-lohn",
    niveau_preuve: "BROWSER_STAGING", staging: STAGING, t0: new Date().toISOString(),
    ordre: "d2 (25.10) sur ordre de le propriétaire : mesurer le module Lohn contre le Grand scénario n°15, docs/ANFORDERUNGEN-WORTLAUT.md:3178",
    tete_annoncee_par_la_coordination: "5dacd70bd (train 12 + hotfix)",
    fautes_de_mes_passes_precedentes: [
      "passe 05 : /lohnmonat au lieu de /lohnauto (écran legacy sans détail)",
      "passe 06 : barre d'onglets cherchée en `div.seg` au lieu de `div.seg2` (LohnBereich.jsx:2651) — zéro onglet trouvé, failli déclarer un faux écart",
    ],
    arrivee: arr, tete,
    onglet_lohn_monat: oMonat, inventaire_octobre: inventaire, recherche_par_sujet: recherches,
    onglet_konditionen: oKond, konditionen,
    onglet_buero: oBuero, buero,
    onglet_nachweis: oNach, nachweis,
    ecritures_de_donnee_de_ce_run: 0,
    journal_page: journalPage, abandons_garde_reseau: abandonsGarde,
  };
  mkdirSync(SORTIE, { recursive: true });
  writeFileSync(`${SORTIE}/07-scenario15-sept-onglets.json`, JSON.stringify(resultat, null, 1), "utf8");
  console.log("écrit:", `${SORTIE}/07-scenario15-sept-onglets.json`);
  console.log(JSON.stringify({ tete, inventaire, recherches, konditionen: { ok: oKond.ok, grund: oKond.grund, ...konditionen }, buero: { ok: oBuero.ok, grund: oBuero.grund, ...buero }, nachweis: { ok: oNach.ok, grund: oNach.grund, ...nachweis } }, null, 1));
  console.log("console erreurs:", journalPage.console_erreurs.length, "| requêtes échouées:", journalPage.requetes_echouees.length);
} finally {
  await browser.close().catch(() => {});
}
