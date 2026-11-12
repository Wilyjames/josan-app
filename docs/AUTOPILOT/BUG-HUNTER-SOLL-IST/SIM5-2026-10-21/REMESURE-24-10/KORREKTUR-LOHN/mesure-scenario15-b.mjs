// ============================================================
//  SIM5 · KORREKTUR-LOHN · ⑤bis GRAND SCÉNARIO N°15 — LA BONNE PORTE
//
//  Ma première passe (`05-scenario15-mesure.json`) a mesuré `/lohnmonat` et
//  n'y a trouvé aucun de mes cinq sujets. C'ÉTAIT LE MAUVAIS ÉCRAN, et je le
//  dis au lieu de le laisser passer pour un écart : `/lohnmonat` est l'écran
//  legacy « LOHN-GRUNDLAGE … ALLE MITARBEITER » (une table, pas de détail).
//  Les lignes que le scénario n°15 demande de « contrôler une par une »
//  vivent sur **`/lohnauto`** (`LohnBereich.jsx`, monté par App.jsx:5913),
//  un écran à ONGLETS (`div.seg`, l.2653-2661) : Lohn-Monat ·
//  Mitarbeiter-Verlauf · Nachweis · Büro · Abzüge · Klärung · Konditionen.
//  Une mesure prise sur le premier onglet seul aurait déclaré « absent » ce
//  qui était simplement derrière un onglet — le pire des faux écarts.
//
//  TROIS ONGLETS PORTENT LE SCÉNARIO :
//   · « Lohn-Monat » → les lignes ①②③④⑤⑦ et LE TOTAL (table
//     `data-anker="lohn.monat-zeile"`, détail en `tr.lm-det`) ;
//   · « Büro »       → la ligne ⑥ (Bürostunden) ;
//   · « Konditionen » → les deux interrupteurs qui DÉCIDENT du SOLL de ② et
//     ④ (`nurBestaetigt`, `ausfallBezahltZuschlaege`) et les ZUSCHLAG-SÄTZE
//     dont dépend ⑦ (Nachtstunden). On les LIT ; on ne les suppose pas.
//
//  LECTURE SEULE. Les clics ne font que changer d'onglet et déplier une
//  ligne de détail — le tableau EST un bouton d'ouverture. Aucun `fill`.
//  Masquage : seuls mes cinq sujets sont nommés ; des autres je ne garde
//  qu'un COMPTE.
// ============================================================
import { writeFileSync, mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";
import { resoudreCheminChromium } from "../../scripts/sim5/comptes.mjs";
import { ouvrirCompteS3, STAGING } from "../../scripts/s3/porte-s3.mjs";
import { ankommen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { SUJETS } from "./lire-loehne.mjs";

const SORTIE = "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/REMESURE-24-10/KORREKTUR-LOHN";
const LIGNE_GARDE = "S2";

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
  const tete = await page.evaluate(() => ({
    chemin: location.pathname,
    build_servi: (() => { const s = [...document.scripts].map((x) => x.src).find((u) => /index-.*\.js$/.test(u || "")); return s ? s.split("/").pop() : null; })(),
    onglets: [...document.querySelectorAll("div.seg button")].map((b) => ({ texte: b.textContent.trim(), actif: b.classList.contains("on") })),
    sections: [...document.querySelectorAll(".sec-t")].map((e) => e.textContent.trim()),
    bandeaux: [...document.querySelectorAll('.hint[role="note"]')].map((e) => e.textContent.trim().slice(0, 240)).slice(0, 8),
  }));

  /** Changer d'onglet par son libellé, et VÉRIFIER qu'il est devenu actif —
   *  un clic qui n'a pas pris rendrait la mesure de l'onglet précédent sous
   *  le nom du suivant. */
  async function onglet(libelle) {
    const ok = await page.evaluate((l) => {
      const b = [...document.querySelectorAll("div.seg button")].find((x) => x.textContent.trim() === l);
      if (!b) return { ok: false, grund: `onglet « ${l} » absent de la barre` };
      b.click(); return { ok: true };
    }, libelle);
    if (!ok.ok) return ok;
    await page.waitForTimeout(5000);
    const actif = await page.evaluate((l) => {
      const b = [...document.querySelectorAll("div.seg button")].find((x) => x.textContent.trim() === l);
      return !!(b && b.classList.contains("on"));
    }, libelle);
    return { ok: actif, grund: actif ? null : `l'onglet « ${libelle} » n'est pas devenu actif après le clic`, sections: await page.evaluate(() => [...document.querySelectorAll(".sec-t")].map((e) => e.textContent.trim())) };
  }

  // ---------- ONGLET « Lohn-Monat » : les lignes, une par une, et le total ----------
  const ongletMonat = await onglet("Lohn-Monat");
  const inventaireMonat = await page.evaluate((sujets) => {
    const lignes = [...document.querySelectorAll('[data-anker="lohn.monat-zeile"]')];
    const nomDe = (tr) => {
      const b = tr.querySelector("td.b") || tr.children[0];
      if (!b) return "";
      return [...b.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).filter(Boolean).join(" ").trim()
        || (b.textContent || "").trim().split("\n")[0].trim();
    };
    const tous = lignes.map(nomDe);
    return {
      nb_lignes_total: lignes.length,
      mes_sujets_presents: tous.filter((n) => sujets.some((s) => n.includes(s))),
      nb_lignes_de_tiers: tous.filter((n) => !sujets.some((s) => n.includes(s))).length,
      entetes: (() => { const t = lignes[0] && lignes[0].closest("table"); return t ? [...t.querySelectorAll("thead th")].map((th) => th.textContent.trim()) : null; })(),
    };
  }, SUJETS);

  const parSujet = {};
  for (const nom of SUJETS) {
    const vise = await page.evaluate((n) => {
      document.querySelectorAll("[data-s15]").forEach((e) => e.removeAttribute("data-s15"));
      for (const tr of document.querySelectorAll('[data-anker="lohn.monat-zeile"]')) {
        if (!(tr.textContent || "").includes(n)) continue;
        tr.setAttribute("data-s15", "cible");
        const agr = {};
        for (const td of tr.children) { const l = td.getAttribute("data-lbl"); if (l) agr[l] = td.textContent.trim().slice(0, 200); }
        return { ok: true, agregat: agr, deja_ouvert: /▴/.test(tr.textContent || "") };
      }
      return { ok: false, grund: `aucune ligne « ${n} » dans la table du Lohn-Monat` };
    }, nom);
    if (!vise.ok) { parSujet[nom] = vise; continue; }
    if (!vise.deja_ouvert) { await page.click('[data-s15="cible"]').catch(() => {}); await page.waitForTimeout(2500); }
    parSujet[nom] = await page.evaluate(() => {
      const tr0 = document.querySelector('[data-s15="cible"]');
      if (!tr0) return { ok: false, grund: "la ligne visée a disparu après le clic" };
      const agr = {};
      for (const td of tr0.children) { const l = td.getAttribute("data-lbl"); if (l) agr[l] = td.textContent.trim().slice(0, 200); }
      const det = [];
      let cur = tr0.nextElementSibling;
      while (cur && cur.classList.contains("lm-det")) {
        const l = {};
        for (const td of cur.children) { const k = td.getAttribute("data-lbl"); if (k) l[k] = td.textContent.trim().slice(0, 240); }
        if (Object.keys(l).length) det.push(l);
        cur = cur.nextElementSibling;
      }
      return { ok: true, agregat: agr, lignes: det, nb_lignes: det.length };
    });
  }

  // ---------- ONGLET « Büro » : la ligne ⑥ ----------
  const ongletBuero = await onglet("Büro");
  const buero = await page.evaluate((sujets) => ({
    sections: [...document.querySelectorAll(".sec-t")].map((e) => e.textContent.trim()),
    tables: [...document.querySelectorAll("table")].slice(0, 3).map((t) => ({
      entetes: [...t.querySelectorAll("thead th")].map((th) => th.textContent.trim()),
      nb_lignes: t.querySelectorAll("tbody tr").length,
      mes_sujets: [...t.querySelectorAll("tbody tr")].map((tr) => tr.textContent.trim()).filter((x) => sujets.some((s) => x.includes(s))).map((x) => x.slice(0, 200)),
    })),
    vide: [...document.querySelectorAll(".hint, .leer, .empty")].map((e) => e.textContent.trim().slice(0, 200)).slice(0, 6),
  }), SUJETS);

  // ---------- ONGLET « Konditionen » : les interrupteurs du SOLL ----------
  const ongletKond = await onglet("Konditionen");
  const konditionen = await page.evaluate(() => {
    const ch = (a) => { const e = document.querySelector(`[data-anker="${a}"]`); return e ? (e.type === "checkbox" ? e.checked : e.value) : null; };
    const s = document.querySelector('[data-anker="lohn-zuschlag-saetze"]');
    return {
      verrou_lecture_seule: (() => { const d = document.querySelector('[data-anker="loehne-nur-lesen"]'); return d ? d.textContent.trim() : null; })(),
      ausfallBezahltZuschlaege: ch("lohn.konfig.ausfallBezahltZuschlaege"),
      nurBestaetigt: ch("lohn.konfig.nurBestaetigt"),
      rundung: ch("lohn.konfig.rundung"),
      sections: [...document.querySelectorAll(".sec-t")].map((e) => e.textContent.trim()),
      zuschlag_saetze: s ? [...s.querySelectorAll("tbody tr")].slice(0, 14).map((tr) => {
        const c = [...tr.children];
        const v = (td) => { if (!td) return null; const i = td.querySelector("input,select"); return i ? (i.type === "checkbox" ? i.checked : i.value) : td.textContent.trim(); };
        return { aktiv: v(c[0]), bezeichnung: v(c[1]), prozent: v(c[2]), typ: v(c[3]), von: v(c[4]), bis: v(c[5]), gueltig_ab: v(c[6]), lohnart: v(c[7]) };
      }) : null,
      absenzen_lohn: (() => {
        const a = document.querySelector('[data-anker="lohn-absenzen-lohn"]');
        if (!a) return null;
        const t = a.closest("section") || a;
        return [...t.querySelectorAll("tbody tr")].slice(0, 10).map((tr) => tr.textContent.trim().replace(/\s+/g, " ").slice(0, 180));
      })(),
    };
  });

  const resultat = {
    schema: "sim5-korrektur-lohn-scenario15-v2", ligne: "KORREKTUR-LOHN", konto: "p-rolle-lohn",
    niveau_preuve: "BROWSER_STAGING", staging: STAGING, t0: new Date().toISOString(),
    ordre: "d2 (25.10) sur ordre de le propriétaire : mesurer le module Lohn contre le Grand scénario n°15, docs/ANFORDERUNGEN-WORTLAUT.md:3178",
    tete_annoncee_par_la_coordination: "5dacd70bd (train 12 + hotfix)",
    correction_de_ma_premiere_passe: "la passe 05 a mesuré /lohnmonat (écran legacy LOHN-GRUNDLAGE, sans détail) ; les lignes du scénario vivent sur /lohnauto, écran à onglets. Ce n'était pas un écart de l'app : c'était ma mauvaise porte.",
    arrivee: arr, tete,
    onglet_lohn_monat: ongletMonat, inventaire_lohn_monat: inventaireMonat, par_sujet: parSujet,
    onglet_buero: ongletBuero, buero,
    onglet_konditionen: ongletKond, konditionen,
    ecritures_de_ce_run: 0,
    journal_page: journalPage, abandons_garde_reseau: abandonsGarde,
  };
  mkdirSync(SORTIE, { recursive: true });
  writeFileSync(`${SORTIE}/06-scenario15-lohnauto.json`, JSON.stringify(resultat, null, 1), "utf8");
  console.log("écrit:", `${SORTIE}/06-scenario15-lohnauto.json`);
  console.log(JSON.stringify({
    build: tete.build_servi, chemin: tete.chemin,
    onglets: tete.onglets, sections_par_defaut: tete.sections, bandeaux: tete.bandeaux,
    inventaire: inventaireMonat,
    sujets: Object.fromEntries(Object.entries(parSujet).map(([n, v]) => [n, { ok: v.ok, grund: v.grund || null, nb_lignes: v.nb_lignes ?? null, agregat: v.agregat || null }])),
    buero: { ok: ongletBuero.ok, grund: ongletBuero.grund, sections: buero.sections, tables: buero.tables, vide: buero.vide },
    konditionen: { ok: ongletKond.ok, grund: ongletKond.grund, ...konditionen },
  }, null, 1));
  console.log("console erreurs:", journalPage.console_erreurs.length, "| requêtes échouées:", journalPage.requetes_echouees.length);
} finally {
  await browser.close().catch(() => {});
}
