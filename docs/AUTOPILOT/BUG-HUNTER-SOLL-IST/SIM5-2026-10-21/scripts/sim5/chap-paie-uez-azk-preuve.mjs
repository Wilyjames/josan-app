// ============================================================
//  SIM5-2026-10-21 · TRAIN LOHN — ORDRE PAIE n°2 de Wilfrid (23h20, via le
//  coordinateur cloud) : « le ÜZ ne marche pas et n'est pas reconnu ».
//  PROUVER A L'ECRAN avant toute correction (ne rien corriger ici).
//
//  Plan de preuve (/lohnauto, onglet Nachweis -- src/modules/lohn/components/
//  NachweisTab.jsx) :
//   1. build_servi DOIT etre index-Bm9QYjqY.js (rien ne dit vrai dans les
//      ~4 min apres une pose -- on s'arrete si ce n'est pas lui).
//   2. Pour chacun des 5 sujets du jeu, lire le tableau journalier du
//      Nachweis (colonnes Std./ÜZ, data-lbl) et chercher une journee avec
//      Std > 8 h.
//   3. Sur la premiere trouvee : capturer (a) Std + montant du jour
//      (panneau Lohnkosten), (b) la valeur ÜZ affichee pour ce jour et si un
//      champ de saisie existe, (c) le taux applique / ce que montre le
//      Nachweis, (d) le panneau AZK (Vormonat/Aufbau/Abbau/NEU) du sujet.
//   4. Verdict PASS/FAILED ecrit en clair ; ABW-LOHN-UEZ-01 si FAILED.
//
//  Preparation faite par LECTURE DE CODE (src/modules/lohn/nachweis.js,
//  commentaire n°282) : le champ uez est VOLONTAIREMENT fige a 0 depuis la
//  retractation du regime Zuschlag (Wortlaut 154, decision de Wilfrid du
//  19.08) -- les heures au-dela du contrat partent en AZK Aufbau, jamais
//  payees en plus. C'est un CANDIDAT de lecture de code, PAS une preuve :
//  le verdict final vient de l'ecran, pas de cette note.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen, journalEcrituresPoser } from "./aides.mjs";
import { navigieren, refusGelesen, waehlen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

// MAJ 23.10 06h52 UTC reel (coordinateur cloud, pose du train 3) :
// nouveau build annonce apres cette pose -- relire build_servi d'abord,
// comme toujours, sans presumer qu'il correspond encore a la reconnexion.
const BUILD_ATTENDU = "index-B41FnQFB.js";
const NOMS_JEU = ["Alice Muster", "Benoit Muster", "Cem Muster", "Daria Muster", "Elena Beispiel"];
const M_ID = { "Alice Muster": "M01", "Benoit Muster": "M02", "Cem Muster": "M03", "Daria Muster": "M04", "Elena Beispiel": "M05" };

// ---- Règle A17 de Wilfrid (22h15 réel, relayée par le coordinateur) : la
// paie est exacte au centime. Les montants attendus pour AUJOURD'HUI (22.10,
// avant que UP-M03/05.11 et BUERO-M05/06.11 n'entrent en vigueur) sont les
// SHIFT-GROSS-M0X du recalcul manuel indépendant (checkpoint BASE), déjà
// concordants à 56/56 avec le contrat -- on ne les recopie pas à la main. ----
const __dir = dirname(fileURLToPath(import.meta.url));
function oracleShiftGrossCents() {
  const d = JSON.parse(readFileSync(join(__dir, "../../SOLL-RECALCUL.json"), "utf8"));
  const parM = {};
  for (const l of d.lignes || []) {
    if (l.checkpoint === "BASE" && /^SHIFT-GROSS-M0[1-5]$/.test(l.id)) {
      parM[l.id.replace("SHIFT-GROSS-", "")] = l.soll_contrat;
    }
  }
  return parM; // { M01: 17600, ... } en centimes
}
// ---- Suite (coordinateur, 02h47 UTC reel) : nuance du lot A -- un mois
// COMPLET (novembre) se compare a MONTH-GROSS, pas SHIFT-GROSS (M03 porte
// UP, M05 porte Buero, en plus de leur shift). ----
function oracleMonthGrossCents() {
  const d = JSON.parse(readFileSync(join(__dir, "../../SOLL-RECALCUL.json"), "utf8"));
  const parM = {};
  for (const l of d.lignes || []) {
    if (l.checkpoint === "BASE" && /^MONTH-GROSS-M0[1-5]$/.test(l.id)) {
      parM[l.id.replace("MONTH-GROSS-", "")] = l.soll_contrat;
    }
  }
  return parM;
}
function parseEuroCents(txt) {
  if (txt == null) return null;
  const m = String(txt).replace(/[^\d,.-]/g, "");
  if (!m) return null;
  const n = parseFloat(m.replace(",", "."));
  return Number.isFinite(n) ? Math.round(n * 100) : null;
}

function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

function parseHeures(txt) {
  // fh() formate probablement "8,50" (virgule allemande) ou "8.5" -- on
  // accepte les deux, jamais une supposition sur le separateur.
  if (txt == null) return null;
  const n = parseFloat(String(txt).trim().replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const r = { konto: "p-rolle-lohn", quand: new Date().toISOString(), instance: "ORDRE PAIE n°2 (ÜZ) -- preuve a l'ecran avant correction, ABW-LOHN-UEZ-01 si FAILED" };
  let c;
  try {
    c = await ouvrirCompte(browser, "p-rolle-lohn", { pfad: "/" });
    const ecritures = [];
    const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
    const dir = dossierPreuve("paie-uez-azk");

    // ---- 23.10 06h52 UTC reel (mission T3) : UN rechargement explicite avant
    // de lire le build, pour ecarter un bundle mis en cache juste avant la
    // pose (demande du coordinateur : "une connexion, recharge UNE fois"). ----
    await c.page.reload({ waitUntil: "domcontentloaded", timeout: 90000 }).catch(() => {});
    await c.page.waitForTimeout(500);
    r.build_servi = await lireBuild(c.page);
    if (r.build_servi !== BUILD_ATTENDU) {
      r.arret = `build inattendu (${r.build_servi}), attendu ${BUILD_ATTENDU} -- rien ne dit vrai dans les minutes qui suivent une pose, je n'insiste pas`;
      writeFileSync(join(dir, "RESULTATS.json"), JSON.stringify(r, null, 2) + "\n");
      console.log("ARRET:", r.arret);
      return;
    }

    // ---- Clause 143 (a) : CORRECTION (connexion du 22.10 21h32 UTC reel) --
    // "BÜP" (325 BÜP = Bahnübergangsposten, un METIER de terrain) N'EST PAS
    // "Büro" (travail de bureau) : fausse piste ecartee par lecture de
    // src/lib/funktionen.js. BueroTab.jsx (hint l.542) dit que le Büro se
    // paie au GRUNDLOHN (Std.) du Mitarbeiter OU a un Fixgehalt -- jamais un
    // Funktionszusatz separe. La bonne cible sur /loehne (3e table,
    // "STUNDENLÖHNE JE MITARBEITER & FUNKTION") est donc la VALEUR (.value,
    // PAS .textContent -- un <input> ne porte rien en texte) du champ
    // Grundlohn (Std.) de la ligne d'Elena, a comparer a 20,00 (buero_rate_
    // cents=2000 de la fixture). Premiere tentative (21h32) avait lu
    // .textContent() de toute la ligne -- aveugle aux <input>, n'a capture
    // que les libelles de Vertrag/StKl (JosanWahl, pas des input). Corrige
    // ici ; PAS ENCORE REVERIFIE A L'ECRAN avec cette version. ----
    r.clause143_buero_elena = null;
    try {
      await navigieren(c.page, "/loehne");
      const tableOk = await wiederholtPruefen(async () => (
        { ok: (await c.page.locator("table").count().catch(() => 0)) > 0 }
      ), { timeoutMs: 30000, taktMs: 1000 });
      if (!tableOk.ok) {
        r.clause143_buero_elena = { ok: false, requete_pendante: true, note: "aucune table rendue sous 30 s sur /loehne -- BLOCKED_ENV, pas d'insistance" };
      } else {
        const donnees = await c.page.evaluate(() => {
          const rows = Array.from(document.querySelectorAll("table.tbl.loehne tbody tr"));
          const row = rows.find((tr) => (tr.querySelector("td.b")?.textContent || "").includes("Elena Beispiel"));
          if (!row) return null;
          const vertragTexte = row.querySelector(".w-vertrag .jw-knopf .jw-wert")?.textContent?.trim() ?? null;
          const stdInput = row.querySelector('input.inp.cell.lohn[type="number"]');
          return {
            vertrag_affiche: vertragTexte,
            grundlohn_std_value: stdInput ? stdInput.value : null,
            grundlohn_std_placeholder: stdInput ? stdInput.getAttribute("placeholder") : null,
          };
        }).catch((e) => ({ erreur: e.message }));
        if (!donnees) {
          r.clause143_buero_elena = { ok: false, note: "ligne Elena Beispiel introuvable sur /loehne a cet instant (table.tbl.loehne tbody tr, td.b)" };
        } else {
          r.clause143_buero_elena = { ok: true, ...donnees };
          const ligneElena = c.page.locator("table.tbl.loehne tbody tr", { hasText: "Elena Beispiel" }).first();
          const boite = await ligneElena.boundingBox().catch(() => null);
          if (boite) {
            await c.page.screenshot({ path: join(dir, "preuve-clause143-Elena-Beispiel.png"), clip: boite }).catch(() => {});
          }
        }
      }
    } catch (e) {
      r.clause143_buero_elena = { ok: false, erreur: e.message };
    }

    r.navigation = await navigieren(c.page, "/lohnauto").catch((e) => ({ erreur: e.message }));
    await wiederholtPruefen(async () => {
      const n = await c.page.locator("button", { hasText: "Nachweis" }).count().catch(() => 0);
      return { ok: n > 0 };
    }, { timeoutMs: 60000, taktMs: 1500 });

    const ongletNachweis = c.page.getByRole("button", { name: "Nachweis", exact: true }).first();
    const ongletTrouve = await ongletNachweis.count().catch(() => 0);
    if (!ongletTrouve) {
      r.erreur_en_cours_de_route = "onglet Nachweis introuvable";
      writeFileSync(join(dir, "RESULTATS.json"), JSON.stringify(r, null, 2) + "\n");
      console.log(JSON.stringify(r, null, 2));
      return;
    }
    await ongletNachweis.click();
    await wiederholtPruefen(async () => {
      const n = await c.page.locator(".kf-lt-akt .jw-knopf").count().catch(() => 0);
      return { ok: n >= 2 };
    }, { timeoutMs: 20000, taktMs: 800 });

    r.sujets_scannes = [];
    r.jour_plus_de_8h_trouve = null;

    // ---- A17 (Wilfrid, 22h15 reel) : paie exacte au centime pour M01-M05 ----
    const oracleParM = oracleShiftGrossCents();
    r.a17_paie_centime = {};

    for (const nom of NOMS_JEU) {
      // CORRECTION (21h32 UTC reel, connexion precedente) : className passe a
      // JosanWahl atterrit sur le DIV ENVELOPPE (.jw.w-text), PAS sur le
      // bouton .jw-knopf lui-meme (verifie dans src/modules/gemeinsam/
      // JosanWahl.jsx -- le bouton est toujours className="jw-knopf" seul,
      // {...reste} s'y etale mais className est deja destructure a part).
      // L'ancienne hypothese ".jw-knopf.w-text" ne matchait donc JAMAIS :
      // 5/5 sujets en erreur de selecteur, pas un ecart produit.
      const choix = await waehlen(c.page, ".kf-lt-akt .w-text .jw-knopf", nom).catch((e) => ({ ok: false, grund: e.message }));
      if (!choix.ok) { r.sujets_scannes.push({ nom, erreur: choix.grund }); continue; }
      await c.page.waitForTimeout(600);

      // ---- A17 : lire le contexte affiche (Mitarbeiter + Monat) et le total
      // Lohnkosten-Gesamt (derniere ligne du panneau Lohnkosten), comparer au
      // centime pres a l'oracle SHIFT-GROSS-M0X (mois courant = octobre,
      // AVANT que UP-M03/Buero-M05 n'entrent en vigueur). ----
      try {
        const contexteAffiche = await c.page.evaluate(() => Array.from(document.querySelectorAll(".kf-lt-akt .jw-knopf")).map((b) => b.textContent.trim())).catch(() => []);
        const gesamtTexte = await c.page.evaluate(() => {
          const panneaux = Array.from(document.querySelectorAll(".ln-panel"));
          const panneau = panneaux.find((p) => /Lohnkosten/i.test(p.querySelector(".ln-panel-t")?.textContent || "")) || panneaux[0];
          if (!panneau) return null;
          const table = panneau.querySelector("table.tbl-karten");
          const rows = table ? Array.from(table.querySelectorAll("tbody tr")) : [];
          const last = rows[rows.length - 1];
          if (!last) return null;
          const cells = last.querySelectorAll("td");
          return cells.length ? cells[cells.length - 1].textContent.trim() : null;
        }).catch(() => null);
        const mid = M_ID[nom];
        const ecranCents = parseEuroCents(gesamtTexte);
        const oracleCents = oracleParM[mid] ?? null;
        const ecartCents = (ecranCents != null && oracleCents != null) ? (ecranCents - oracleCents) : null;
        r.a17_paie_centime[nom] = {
          mitarbeiter_id: mid, contexte_affiche: contexteAffiche,
          lohnkosten_gesamt_ecran: gesamtTexte, lohnkosten_gesamt_ecran_cents: ecranCents,
          soll_recalcule_cents_BASE_octobre: oracleCents, ecart_cents: ecartCents,
          verdict: ecartCents === null ? "NON_COMPARABLE" : (ecartCents === 0 ? "PASS" : "ECART_UN_CENTIME_OU_PLUS"),
        };
      } catch (e) {
        r.a17_paie_centime[nom] = { erreur: e.message };
      }
      await wiederholtPruefen(async () => {
        const n = await c.page.locator("table.tbl-karten tbody tr").count().catch(() => 0);
        return { ok: n > 0 };
      }, { timeoutMs: 15000, taktMs: 700 });

      const lignes = await c.page.evaluate(() => {
        const tables = Array.from(document.querySelectorAll("table.tbl-karten"));
        // Le tableau journalier est celui dont l'en-tete porte "Tag"/"Datum"/"Std.".
        const t = tables.find((tb) => {
          const heads = Array.from(tb.querySelectorAll("thead th")).map((th) => th.textContent.trim());
          return heads.includes("Tag") && heads.includes("Std.");
        });
        if (!t) return { erreur: "tableau_journalier_introuvable" };
        const rows = Array.from(t.querySelectorAll("tbody tr")).map((tr) => {
          const cell = (lbl) => tr.querySelector(`td[data-lbl="${lbl}"]`)?.textContent?.trim() ?? null;
          return {
            tag: cell("Tag"), datum: cell("Datum"), als: cell("als"),
            von: cell("von"), bis: cell("bis"), pause: cell("Pause"),
            std: cell("Std."), uez: cell("ÜZ"), nz: cell("NZ"), sz: cell("SZ"), fz: cell("FZ"),
            baustelle: cell("Baustelle"), vma: cell("VMA"),
          };
        });
        return { rows };
      }).catch((e) => ({ erreur: e.message }));

      const nbLignes = lignes.rows ? lignes.rows.length : 0;
      const ligneLongue = lignes.rows ? lignes.rows.find((l) => (parseHeures(l.std) ?? 0) > 8) : null;
      // ---- Note du coordinateur (20h39 reel, releve lot A) : les journees
      // payees SANS chantier (absences, plancher 8h, Buero) ne remontent pas
      // chez le Statistiker -- a noter A PART, PAS a confondre avec un ecart
      // A17 centime. Ici : simple releve, aucune connexion /statistik ouverte
      // cette passe (hors perimetre du role lohn). ----
      const joursSansBaustelle = (lignes.rows || []).filter((l) => (parseHeures(l.std) ?? 0) > 0 && (!l.baustelle || /^(-|—|)$/.test(l.baustelle.trim())));
      r.sujets_scannes.push({ nom, lignes_lues: nbLignes, ligne_plus_de_8h: ligneLongue || null, jours_payes_sans_baustelle: joursSansBaustelle.length ? joursSansBaustelle : undefined });

      // ---- Suite (coordinateur, 02h17 UTC reel) : A17 lecture seule -- lire
      // le contenu BRUT (Std., Baustelle, date) de chaque ligne journaliere
      // visible, pas seulement le filtre >8h, pour trancher DONNEE ABSENTE
      // (aucune Schicht/heure qui coute, le zero est juste) vs CALCUL FAUX
      // (des heures existent et le cout affiche reste 0). ----
      const sommeHeuresMois = (lignes.rows || []).reduce((acc, l) => acc + (parseHeures(l.std) ?? 0), 0);
      const lignesAvecHeures = (lignes.rows || []).filter((l) => (parseHeures(l.std) ?? 0) > 0);
      if (r.a17_paie_centime[nom] && !r.a17_paie_centime[nom].erreur) {
        r.a17_paie_centime[nom].lignes_journalieres_completes = lignes.rows || (lignes.erreur ? { erreur: lignes.erreur } : []);
        r.a17_paie_centime[nom].somme_heures_mois_lues_a_l_ecran = sommeHeuresMois;
        // ---- Suite (02h30 UTC reel, lecture de code sur piece) : src/modules/
        // lohn/__tests__/n138-null-euro-sagt-warum.test.js documente un hint
        // dedie, affiche quand stunden>0 && !gesamt : "Kein Stundensatz
        // hinterlegt...". Le hint affirme toujours la MEME cause (absence de
        // taux) sans jamais verifier que c'est la vraie cause -- sa PRESENCE
        // ou son ABSENCE reste une donnee utile a verser, pas une preuve en
        // elle-meme. ----
        const hintN138Present = await c.page.evaluate(() => (
          Array.from(document.querySelectorAll(".hint")).some((d) => /Kein Stundensatz hinterlegt/.test(d.textContent || ""))
        )).catch(() => null);
        r.a17_paie_centime[nom].hint_n138_kein_stundensatz_present = hintN138Present;
        const ecranCents2 = r.a17_paie_centime[nom].lohnkosten_gesamt_ecran_cents;
        r.a17_paie_centime[nom].diagnostic_donnee_vs_calcul = (ecranCents2 === 0)
          ? (sommeHeuresMois > 0
              ? `CALCUL_FAUX -- ${lignesAvecHeures.length} ligne(s) portent des heures (somme ${sommeHeuresMois} h) mais Lohnkosten-Gesamt affiche 0,00 € : des heures existent et le cout dit 0.`
              : `DONNEE_ABSENTE -- aucune ligne journaliere visible ne porte d'heures (somme ${sommeHeuresMois} h sur ${nbLignes} ligne(s) lue(s)) : aucune Schicht/heure qui coute, le zero est juste (mais a confirmer : voir si d'autres jours d'octobre existent hors de ce qui est actuellement affiche).`)
          : "NON_APPLICABLE -- le montant ecran n'est pas 0, ce diagnostic ne s'applique qu'au cas zero.";
        // Capture cadree (ce sujet seul, aucune liste de personnes) du tableau
        // journalier tel qu'affiche, pour verser la preuve de ce qui a ete lu.
        const tableJournaliere = c.page.locator("table.tbl-karten", { has: c.page.locator('thead th:has-text("Tag")') }).first();
        const boiteTable = await tableJournaliere.boundingBox().catch(() => null);
        if (boiteTable) {
          await c.page.screenshot({ path: join(dir, `preuve-a17-nachweis-${M_ID[nom]}.png`), clip: boiteTable }).catch(() => {});
        }
      }

      if (ligneLongue && !r.jour_plus_de_8h_trouve) {
        // ---- Panneau AZK du meme sujet (Vormonat/Aufbau/Abbau/NEU) ----
        const azk = await c.page.evaluate(() => {
          const panneau = Array.from(document.querySelectorAll(".ln-panel")).find((p) => (p.querySelector(".ln-panel-t")?.textContent || "").trim() === "AZK");
          if (!panneau) return { trouve: false };
          const ligne = (lbl) => {
            const tr = Array.from(panneau.querySelectorAll("tr")).find((tr) => (tr.querySelector("td")?.textContent || "").trim() === lbl);
            return tr ? tr.querySelectorAll("td")[1]?.textContent?.trim() : null;
          };
          const hint = panneau.querySelector(".hint")?.textContent?.trim() || null;
          return {
            trouve: true,
            vormonat: ligne("AZK Vormonat"), aufbau: ligne("AZK Aufbau (−)"), abbau: ligne("AZK Abbau (+)"),
            neu: ligne("AZK NEU"), hint_si_pas_de_vertrag: hint,
          };
        }).catch((e) => ({ trouve: false, erreur: e.message }));

        // ---- Existe-t-il un CHAMP de saisie pour le ÜZ (vs. une cellule en lecture seule) ? ----
        const champUezExiste = await c.page.evaluate(() => {
          const cellules = Array.from(document.querySelectorAll('td[data-lbl="ÜZ"]'));
          return cellules.some((td) => td.querySelector("input,select,button"));
        }).catch(() => false);

        // ---- Lohnkosten (montant du mois, pour situer le jour dans le total) ----
        const lohnkosten = await c.page.evaluate(() => {
          const panneau = Array.from(document.querySelectorAll(".ln-panel")).find((p) => (p.querySelector(".ln-panel-t")?.textContent || "").trim() === "Lohnkosten");
          if (!panneau) return null;
          return (panneau.querySelector(".table-scroll")?.textContent || "").replace(/\s+/g, " ").trim().slice(0, 800);
        }).catch(() => null);

        r.jour_plus_de_8h_trouve = { sujet: nom, jour: ligneLongue, azk, champ_uez_saisissable: champUezExiste, lohnkosten_extrait: lohnkosten };
        await c.page.screenshot({ path: join(dir, `preuve-${nom.replace(/\s+/g, "-")}.png`), fullPage: false }).catch(() => {});
      }

      // ---- Suite (coordinateur, 02h47 UTC reel) : A17 sur NOVEMBRE, le mois
      // de l'oracle (lot A, banc cb26cd470/A17-NULL-EURO-OCTOBRE : octobre
      // n'est pas le mois que la fixture gele). Le selecteur Monat est une
      // AUTRE JosanWahl sous .kf-lt-akt, sans la classe w-text (reservee au
      // Mitarbeiter) -- wrapper ".jw.inp" sans ".w-text". Si novembre n'est
      // PAS dans les options (aucun Einsatz date de novembre encore cree
      // pour ce sujet), waehlen() echoue PROPREMENT -- ce qui est en soi une
      // donnee (le mois de l'oracle n'est pas encore joue), pas une erreur a
      // masquer. ----
      try {
        // CORRECTION (02h51 UTC reel, tentative precedente) : "novembre 2026"
        // (francais) ne matche JAMAIS "November 2026" (allemand, ce que
        // l'app rend reellement -- voir contexte_affiche captures) -- verifie
        // dans scripts/v10/schirm/proben/_hauswahl.mjs#treffer, aucun des
        // sept niveaux de secours (exact/minuscule/sans-signe/contient) ne
        // relie deux MOTS differents. Ce n'est pas une casse, c'est une
        // langue -- corrige ici.
        const choixMonat = await waehlen(c.page, ".kf-lt-akt .jw.inp:not(.w-text) .jw-knopf", "November 2026").catch((e) => ({ ok: false, grund: e.message }));
        if (!choixMonat.ok) {
          r.a17_paie_centime[nom].novembre = { ok: false, note: "novembre 2026 absent des options Monat (aucun Einsatz date de novembre encore visible pour ce sujet) ou selecteur introuvable", grund: choixMonat.grund };
        } else {
          await c.page.waitForTimeout(600);
          const contexteNov = await c.page.evaluate(() => Array.from(document.querySelectorAll(".kf-lt-akt .jw-knopf")).map((b) => b.textContent.trim())).catch(() => []);
          const gesamtNovTexte = await c.page.evaluate(() => {
            const panneaux = Array.from(document.querySelectorAll(".ln-panel"));
            const panneau = panneaux.find((p) => /Lohnkosten/i.test(p.querySelector(".ln-panel-t")?.textContent || "")) || panneaux[0];
            if (!panneau) return null;
            const table = panneau.querySelector("table.tbl-karten");
            const rows = table ? Array.from(table.querySelectorAll("tbody tr")) : [];
            const last = rows[rows.length - 1];
            if (!last) return null;
            const cells = last.querySelectorAll("td");
            return cells.length ? cells[cells.length - 1].textContent.trim() : null;
          }).catch(() => null);
          const mid = M_ID[nom];
          const ecranNovCents = parseEuroCents(gesamtNovTexte);
          // Nuance du lot A (ROUTAGE.jsonl, "A17 AU BANC") : la bonne grandeur
          // d'un mois COMPLET est MONTH-GROSS, pas SHIFT-GROSS (M03/M05
          // portent UP/Buero en plus de leur shift) -- on compare aux DEUX,
          // en nommant laquelle sert d'oracle principal.
          const oracleMoisParM = oracleMonthGrossCents();
          const oracleMoisCents = oracleMoisParM[mid] ?? oracleParM[mid] ?? null;
          const ecartNov = (ecranNovCents != null && oracleMoisCents != null) ? (ecranNovCents - oracleMoisCents) : null;
          r.a17_paie_centime[nom].novembre = {
            ok: true, contexte_affiche: contexteNov,
            lohnkosten_gesamt_ecran: gesamtNovTexte, lohnkosten_gesamt_ecran_cents: ecranNovCents,
            soll_recalcule_cents_BASE_novembre_MONTH_GROSS: oracleMoisCents, ecart_cents: ecartNov,
            verdict: ecartNov === null ? "NON_COMPARABLE" : (ecartNov === 0 ? "PASS" : "ECART_UN_CENTIME_OU_PLUS"),
          };
          const tableJournaliereNov = c.page.locator("table.tbl-karten", { has: c.page.locator('thead th:has-text("Tag")') }).first();
          const boiteNov = await tableJournaliereNov.boundingBox().catch(() => null);
          if (boiteNov) {
            await c.page.screenshot({ path: join(dir, `preuve-a17-novembre-${M_ID[nom]}.png`), clip: boiteNov }).catch(() => {});
          }
        }
        // Retour a octobre avant le sujet suivant, pour garder le reste de la
        // boucle (ÜZ, >8h) sur le mois attendu.
        await waehlen(c.page, ".kf-lt-akt .jw.inp:not(.w-text) .jw-knopf", "Oktober 2026").catch(() => {});
        await c.page.waitForTimeout(400);
      } catch (e) {
        if (r.a17_paie_centime[nom]) r.a17_paie_centime[nom].novembre = { ok: false, erreur: e.message };
      }
    }

    // ---- Secondaire (si temps restant) : l'option "Zuschlag" existe-t-elle
    // encore sur Stundenlöhne (clause 46), alors qu'elle devrait avoir
    // disparu (clause 154) ? Lecture seule, aucun clic de reglage. ----
    r.verification_secondaire_zuschlag_stundenloehne = null;
    try {
      await navigieren(c.page, "/loehne");
      await wiederholtPruefen(async () => (
        { ok: (await c.page.locator("table").count().catch(() => 0)) > 0 }
      ), { timeoutMs: 20000, taktMs: 1000 });
      const texteZuschlag = await c.page.evaluate(() => (document.body.innerText || "").match(/Zuschlag[^\n]{0,80}/g));
      r.verification_secondaire_zuschlag_stundenloehne = { mentions_texte: texteZuschlag || [] };
    } catch (e) {
      r.verification_secondaire_zuschlag_stundenloehne = { erreur: e.message };
    }

    // ---- Verdict ----
    // CORRECTION (connexion du 22.10 21h32 UTC reel) : "aucun jour >8h trouve"
    // n'est un constat valide QUE si au moins un sujet a reellement ete lu
    // (sujets_scannes sans `erreur`). Si TOUS les sujets sont en erreur
    // (ex. selecteur Mitarbeiter non resolu), il n'y a RIEN a conclure --
    // ni PASS/FAILED, ni "AUCUNE_INSTANCE_TROUVEE" (qui laissait croire a un
    // balayage reussi alors qu'aucune donnee n'a ete lue).
    const sujetsLusAvecSucces = (r.sujets_scannes || []).filter((s) => !s.erreur);
    if (sujetsLusAvecSucces.length === 0) {
      r.verdict = "AUCUNE_LECTURE";
      r.verdict_detail = `0/${(r.sujets_scannes || []).length} sujet(s) atteint(s) ce tour -- aucune donnee lue, voir sujets_scannes pour la cause (ex. selecteur Mitarbeiter non resolu). Ne pas lire ceci comme "aucune instance" : le balayage n'a pas eu lieu.`;
    } else if (!r.jour_plus_de_8h_trouve) {
      r.verdict = "AUCUNE_INSTANCE_TROUVEE";
      r.verdict_detail = `Aucun des ${sujetsLusAvecSucces.length}/5 sujets lus avec succes ne porte de journee avec Std > 8h dans les donnees actuellement visibles sur le Nachweis (sujets non lus cette passe : ${(r.sujets_scannes || []).length - sujetsLusAvecSucces.length}). Impossible de prouver ou de refuter la clause ÜZ sans une telle journee -- ne PAS en fabriquer (le role lohn ne saisit pas les Istzeiten, et aucune horloge n'est truquee). A signaler : une ligne Durchfuehrung/bureau doit semer un jour reel >8h si Wilfrid veut cette preuve.`;
    } else {
      const j = r.jour_plus_de_8h_trouve;
      const uezNonNul = parseHeures(j.jour.uez) > 0;
      r.verdict = uezNonNul ? "PASS" : "FAILED";
      r.verdict_detail = uezNonNul
        ? `La colonne ÜZ affiche ${j.jour.uez} pour le ${j.jour.datum} (${j.sujet}, Std.=${j.jour.std}) -- le regime semble actif contrairement a ce que le code laissait attendre.`
        : `La colonne ÜZ affiche "${j.jour.uez}" (lu comme 0 ou vide) pour le ${j.jour.datum} (${j.sujet}, Std.=${j.jour.std} > 8h). Aucun champ de saisie ÜZ trouve (champ_uez_saisissable=${j.champ_uez_saisissable}). AZK Aufbau pour ce mois : ${j.azk && j.azk.trouve ? j.azk.aufbau : "panneau AZK introuvable"}. CONCORDANT avec le code (nachweis.js, n°282 : uez fige a 0, regime retracte au profit de l'AZK depuis la decision de Wilfrid du 19.08, Wortlaut 154) -- mais la DEMANDE DE WILFRID (23h20) dit explicitement que le ÜZ 'ne marche pas et n'est pas reconnu', ce qui suggere qu'il n'a PAS ete informe de sa propre decision du 19.08, OU qu'il attend desormais un affichage differe (voir l'AZK Aufbau comme preuve visible que les heures SONT reconnues, juste pas payees en Zuschlag). ECART POSE (ABW-LOHN-UEZ-01) : le champ ÜZ affiche 0/vide sans aucune mention visible renvoyant a l'AZK a cet endroit precis du tableau journalier -- un Lohn-Manager qui regarde cette seule colonne croit a tort que les heures sont perdues, alors qu'elles sont (normalement) dans l'AZK Aufbau. Le defaut n'est donc PAS le calcul (qui suit la decision du 19.08) mais la LISIBILITE : rien, sur la ligne du jour elle-meme, ne dit 'ÜZ=0 car reporte en AZK' -- il faut lire un panneau separe pour le comprendre.`;
    }

    // ---- Note separee (coordinateur, 20h39 reel) : jours payes sans
    // chantier (absences / plancher 8h / Buero), releve lot A -- ne montent
    // pas chez le Statistiker. Simple consolidation ici, pas un verdict. ----
    r.note_jours_sans_baustelle_lot_a = {
      rappel: "Lot A a mesure que les journees payees SANS chantier (absences, plancher 8h, Buero) ne remontent pas chez le statistiker -- gap connu, PAS un ecart A17 centime si rencontre ici.",
      sujets_avec_au_moins_un_jour_sans_baustelle: (r.sujets_scannes || []).filter((s) => s.jours_payes_sans_baustelle).map((s) => ({ nom: s.nom, nb_jours: s.jours_payes_sans_baustelle.length })),
    };

    // ---- Verdict A17 (synthese) ----
    const a17Entrees = Object.values(r.a17_paie_centime || {});
    const a17Ecarts = a17Entrees.filter((e) => e.verdict === "ECART_UN_CENTIME_OU_PLUS");
    const a17NonComparables = a17Entrees.filter((e) => e.verdict === "NON_COMPARABLE" || e.erreur);
    r.a17_verdict = a17Entrees.length === 0 ? "AUCUNE_LECTURE"
      : a17Ecarts.length > 0 ? "ECART_ABW-LOHN-A17-CENTIME-01"
      : a17NonComparables.length === a17Entrees.length ? "NON_COMPARABLE_TOUS"
      : "PASS";
    r.a17_detail = a17Entrees.length === 0
      ? "AUCUNE LECTURE -- 0/5 sujet(s) atteint(s) ce tour (voir sujets_scannes pour la cause, p.ex. echec du selecteur Mitarbeiter). Ne PAS lire ceci comme un PASS ni comme un AUCUNE_INSTANCE : aucune donnee n'a ete comparee."
      : a17Ecarts.length > 0
        ? `ECART POSE (ABW-LOHN-A17-CENTIME-01) : ${a17Ecarts.map((e) => `${e.mitarbeiter_id} affiche ${e.lohnkosten_gesamt_ecran} (${e.lohnkosten_gesamt_ecran_cents} c) contre un recalcul independant de ${e.soll_recalcule_cents_BASE_octobre} c -- ecart de ${e.ecart_cents} centime(s)`).join(" ; ")}`
        : a17NonComparables.length > 0
          ? `Lecture partielle -- ${a17NonComparables.length}/${a17Entrees.length} sujet(s) non comparable(s) (panneau Lohnkosten non lu ou oracle absent pour ce mois) : ne PAS conclure a un PASS global sur cette seule base.`
          : "Les 5 sujets concordent au centime avec le recalcul independant (SOLL-RECALCUL.json, checkpoint BASE, mois d'octobre).";

    // ---- Suite (coordinateur, 02h17 UTC reel) : synthese DONNEE_ABSENTE vs
    // CALCUL_FAUX sur l'ensemble des 5 sujets, a partir du diagnostic
    // par-sujet calcule ci-dessus. ----
    const diagnostics = a17Entrees.filter((e) => e.diagnostic_donnee_vs_calcul).map((e) => e.diagnostic_donnee_vs_calcul);
    const nbCalculFaux = diagnostics.filter((d) => d.startsWith("CALCUL_FAUX")).length;
    const nbDonneeAbsente = diagnostics.filter((d) => d.startsWith("DONNEE_ABSENTE")).length;
    r.a17_diagnostic_synthese = diagnostics.length === 0
      ? "AUCUN_DIAGNOSTIC -- pas assez de lecture pour trancher."
      : nbCalculFaux > 0
        ? `CALCUL_FAUX pour ${nbCalculFaux}/${diagnostics.length} sujet(s) -- des heures existent a l'ecran et le cout affiche reste 0,00 € : ZERO REEL, ecart A17 confirme (ABW BLOQUANT pour le train 3, lot A, A17 seaux).`
        : nbDonneeAbsente === diagnostics.length
          ? `DONNEE_ABSENTE pour ${nbDonneeAbsente}/${diagnostics.length} sujet(s) -- aucune ligne journaliere visible ne porte d'heures : le zero affiche est coherent avec l'absence de donnee, PAS un ecart de calcul pose sur cette seule base.`
          : `MIXTE -- ${nbCalculFaux} CALCUL_FAUX, ${nbDonneeAbsente} DONNEE_ABSENTE sur ${diagnostics.length} sujet(s) : voir a17_paie_centime pour le detail par sujet.`;

    // ---- Suite (coordinateur, 02h47 UTC reel) : synthese NOVEMBRE (mois de
    // l'oracle, lot A). Si novembre n'est pas encore une option pour aucun
    // sujet, c'est en soi l'information que le mois de l'oracle n'est pas
    // encore joue -- pas une erreur d'outil. ----
    const novEntrees = NOMS_JEU.map((nom) => r.a17_paie_centime[nom]?.novembre).filter(Boolean);
    const novOk = novEntrees.filter((n) => n.ok);
    const novEcarts = novOk.filter((n) => n.verdict === "ECART_UN_CENTIME_OU_PLUS");
    r.a17_novembre_synthese = novOk.length === 0
      ? `NOVEMBRE_PAS_ENCORE_UNE_OPTION -- aucun des ${novEntrees.length} sujet(s) tente n'offre novembre 2026 dans le selecteur Monat (aucun Einsatz date de novembre encore visible) : le mois de l'oracle n'est pas encore joue, conformement a la lecture du lot A (A17-NULL-EURO-OCTOBRE). Pas une erreur, une confirmation.`
      : novEcarts.length > 0
        ? `ECART -- ${novEcarts.length}/${novOk.length} sujet(s) comparable(s) sur novembre ne concordent PAS au centime avec MONTH-GROSS : ${novEcarts.map((n) => `${n.lohnkosten_gesamt_ecran} vs ${n.soll_recalcule_cents_BASE_novembre_MONTH_GROSS} c, ecart ${n.ecart_cents}`).join(" ; ")}.`
        : `PASS -- ${novOk.length}/${novEntrees.length} sujet(s) comparable(s) sur novembre concordent au centime avec MONTH-GROSS (checkpoint BASE) : confirme en direct la mesure au banc du lot A (cb26cd470 / A17-NULL-EURO-OCTOBRE), CALCUL FAUX exclu.`;

    r.refus_lu = await refusGelesen(c.page).catch(() => null);
    r.ecritures = ecritures;
    off();

    writeFileSync(join(dir, "RESULTATS.json"), JSON.stringify(r, null, 2) + "\n");
    console.log("ECRIT:", join(dir, "RESULTATS.json"));
    console.log("VERDICT:", r.verdict, "--", (r.verdict_detail || "").slice(0, 200));
  } catch (e) {
    r.erreur_en_cours_de_route = e.message;
    console.error("ECHEC:", e);
  } finally {
    if (c) await fermerCompte(c).catch(() => {});
  }
  await browser.close().catch(() => {});
}
main().catch((e) => { console.error("chap-paie-uez-azk-preuve : ECHEC FATAL", e); process.exit(2); });
