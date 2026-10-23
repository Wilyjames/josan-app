// ============================================================
//  TRAIN LN+Statistik · mandat direct du coordinateur cloud (22.10 19h16,
//  relayant Wilfrid 22h20 "au statistiker", A17) : SOUS p-rolle-statistiker,
//  en UNE SEULE connexion -- Kosten-Zuordnung (clause 26) + Kosteninventar
//  (clause 27, meme ecran "statzuord") + Rentabilitaet je Baustelle (S125,
//  remontee des couts : heures payees, supplements, Tankgeld, Unterkunft,
//  materiel loue, trajets -- la meme somme partout, sans trou ni doublon).
//  S122 Kostenmodell deja teste par chap25-s122-kostenmodell.mjs (hypothese
//  Baustelle-dropdown CONFIRMEE : A/B/C absentes tant que S028 n'a pas
//  nomme d'Einsatz) -- non refait ici, juste re-verifie rapidement.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, hausInDerSeite } from "./aides.mjs";
import { wiederholtPruefen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

// MAJ 23.10 02h3x (reel, via sim5/kampagne, hors connexion -- demande
// explicite du coordinateur : preparer A17/A18 pour le train 3 avant sa
// pose). BUILD_ATTENDU est maintenant un PARAMETRE (env SIM5_BUILD_ATTENDU
// ou argv[2]) : train 3 (tete sim5/train-3-compo @ a751e1457, diffee contre
// train 2 @ sim5/train-2 cc61e6dc6) posera un nouveau bundle dont le nom
// n'est pas encore connu avant sa publication reelle sur le staging --
// figer une valeur en dur ici serait deviner. Defaut = le dernier build
// CONNU (train 2, index-6_SYAMZ3.js), a corriger via le parametre au
// prochain tour une fois le build_servi reel de train 3 annonce par la
// coordination (comme pour train 2 avant lui).
const BUILD_ATTENDU = process.env.SIM5_BUILD_ATTENDU || process.argv[2] || "index-6_SYAMZ3.js";

async function buildServi(page) {
  return page.evaluate(() => {
    const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.getAttribute("src"));
    const idx = s.find((x) => /index-.*\.js/.test(x || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

async function attendreMaison(page, timeoutMs = 90000) {
  const deadline = Date.now() + timeoutMs;
  let h = await page.evaluate(hausInDerSeite).catch(() => ({}));
  while (!h.haus && !h.profilwahl && !h.formular && Date.now() < deadline) {
    await page.waitForTimeout(1000);
    h = await page.evaluate(hausInDerSeite).catch(() => ({}));
  }
  return h;
}

async function ouvrirEcran(page, dir, label, fichier) {
  const lien = page.locator("nav a, nav button, aside a, aside button", { hasText: label }).first();
  const present = await lien.count();
  const out = { present };
  if (present) {
    await lien.click();
    await page.waitForTimeout(2000);
    const deadline = Date.now() + 20000;
    while ((await page.locator(".skel-karte, [aria-busy='true']").count()) > 0 && Date.now() < deadline) {
      await page.waitForTimeout(1000);
    }
    await page.waitForTimeout(500);
    out.texte = await page.locator("main, #root, body").first().innerText({ timeout: 5000 }).catch(() => null);
    await page.screenshot({ path: join(dir, `${fichier}.png`), fullPage: true }).catch(() => {});
  }
  return out;
}

async function main() {
  const t0 = new Date().toISOString();
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const out = { konto: "p-rolle-statistiker", creneau: "mandat direct coordinateur 19h16 (A17, remontee des couts)", ouverture_reelle_utc: t0 };
  const dir = dossierPreuve("CHAP25-REMONTEE-COUTS");
  let c;
  try {
    c = await ouvrirCompte(browser, "p-rolle-statistiker", { pfad: "/" });
    out.maison = await attendreMaison(c.page, 90000);
    out.build_servi = await buildServi(c.page);
    console.log("build_servi =", out.build_servi, "(attendu", BUILD_ATTENDU + ")");
    if (out.build_servi !== BUILD_ATTENDU) {
      out.arret_immediat = `build_servi (${out.build_servi}) != attendu (${BUILD_ATTENDU}) -- AUCUNE mesure jouee.`;
      console.log("ARRET:", out.arret_immediat);
    } else {
      // Attente PATIENTE/PASSIVE (pas d'interaction) avant tout geste --
      // enseignement de Kraftstoff (20h26-20h30, meme staging Small) :
      // interagir trop tot pendant que l'app elle-meme reessaie encore ses
      // appels profiles/app_state declenche des dizaines d'ecritures
      // spontanees bloquees par la garde, et aucun ecran n'est atteint.
      // Meme patron que Fuhrpark (chap11-creneau-relais-2.mjs), qui a
      // reussi sur ce meme staging Small : lecture seule de innerText,
      // jusqu'a 20s, aucune requete declenchee.
      const stab = await wiederholtPruefen(async () => {
        const t = await c.page.evaluate(() => document.body.innerText).catch(() => "");
        return { ok: t.length > 500 && !/Wird geladen|wird geladen/i.test(t), longueur: t.length };
      }, { timeoutMs: 20000, taktMs: 1000 }).catch((e) => ({ ok: false, erreur: e.message }));
      out.stabilisation_avant_interaction = stab;
      out.liens_disponibles = await c.page.locator("nav a, nav button, aside a, aside button").evaluateAll((els) =>
        els.map((e) => (e.textContent || "").replace(/\s+/g, " ").trim()).filter(Boolean));
      await c.page.screenshot({ path: join(dir, "00-atterrissage.png"), fullPage: true }).catch(() => {});

      // ---- Kosten-Zuordnung (statzuord) : clause 26 (Pauschal/par-Baustelle)
      //      + Kosteninventar (clause 27, meme ecran) ----
      out.kosten_zuordnung = await ouvrirEcran(c.page, dir, "Kosten-Zuordnung", "01-kosten-zuordnung");

      // ---- Rentabilität je Baustelle (rentab) : S125, remontee des couts,
      //      ET maintenant A17 (seaux "sans chantier") + A18 (Vorschlag
      //      Leistungszeitraum, nr 2541) -- lus dans le diff reel du train 3
      //      (sim5/train-3-compo @ a751e1457 vs sim5/train-2 @ cc61e6dc6,
      //      hors connexion, 23.10 02h3x reel) : LES DEUX vivent desormais
      //      sur CET ECRAN, pas sur Kosten-Zuordnung comme je le supposais
      //      avant lecture du code -- `RechnungZeitraumVorschlag` (A18) est
      //      monte en tete de `RentabilitaetTab`, et le bloc "seaux" (A17)
      //      juste sous le tableau RENTABILITÄT JE BAUSTELLE, meme fonction. ----
      out.rentabilitaet = await ouvrirEcran(c.page, dir, "Rentabilität je Baustelle", "02-rentabilitaet");
      if (out.rentabilitaet.present) {
        // Chercher la ligne "Summe" et les chiffres par Baustelle dans le texte capture.
        const lignes = (out.rentabilitaet.texte || "").split("\n").map((l) => l.trim()).filter(Boolean);
        out.rentabilitaet_lignes_pertinentes = lignes.filter((l) =>
          /Musterstadt|Summe|SIM-A|SIM-B|SIM-C|€|EUR/.test(l));
        // Export CSV si present (ne pas insister si absent).
        const exportBtn = c.page.locator("button", { hasText: "CSV" }).first();
        out.export_csv_bouton_present = await exportBtn.count();

        // ---- NOVEMBRE, PAS OCTOBRE : alerte coordinateur 23.10 02h48 UTC
        // reel, corroboree par Lohn (a1515cc38, 04h43 reel) -- l'oracle A17
        // (SHIFT-GROSS-M0X) decrit calendar.financial_month="2026-11" (gele
        // dans paket/03-FIXTURE-5-MA.json), PAS le mois courant de la
        // campagne (octobre). Comparer l'ecran d'octobre a cet oracle
        // compare deux mois differents -- piege deja tombe dedans une fois
        // par Lohn, corrige depuis. Ici : passer en periode "Monat" puis
        // naviguer jusqu'a Novembre 2026 AVANT de lire les seaux .hint,
        // sinon les montants lus seraient pour le mauvais mois (ou a 0 EUR
        // si octobre n'a simplement rien a montrer -- pas la meme chose
        // qu'un vrai zero mesure sur novembre).
        const boutonMonat = c.page.locator(".st-period button", { hasText: "Monat" }).first();
        out.a17_periode_bouton_monat_present = await boutonMonat.count();
        if (out.a17_periode_bouton_monat_present) {
          await boutonMonat.click();
          await c.page.waitForTimeout(500);
        }
        const titrePeriode = c.page.locator(".st-nav b.tnum, .st-nav b").first();
        let titreLu = (await titrePeriode.innerText().catch(() => "")).trim();
        out.a17_periode_titre_initial = titreLu;
        const boutonSuivant = c.page.locator(".st-nav button", { hasText: "›" }).first();
        const boutonPrecedent = c.page.locator(".st-nav button", { hasText: "‹" }).first();
        // Le "aujourd'hui" simule de la campagne est en octobre 2026 --
        // novembre devrait etre a UN pas en avant (›). Si quatre pas en
        // avant ne suffisent pas (ancre deja ailleurs, ex. sessionStorage
        // S76 d'une session precedente), on tente ensuite en arriere
        // (4 pas max chaque sens), plutot qu'une comparaison de chaine
        // fragile sur le titre affiche.
        for (const bouton of [boutonSuivant, boutonPrecedent]) {
          if (/novem?bre|november/i.test(titreLu)) break;
          for (let i = 0; i < 4 && !/novem?bre|november/i.test(titreLu); i++) {
            if (!(await bouton.count())) break;
            await bouton.click();
            await c.page.waitForTimeout(400);
            titreLu = (await titrePeriode.innerText().catch(() => "")).trim();
          }
        }
        out.a17_periode_titre_final = titreLu;
        out.a17_periode_est_novembre_2026 = /novem?bre|november/i.test(titreLu) && /2026/.test(titreLu);
        if (!out.a17_periode_est_novembre_2026) {
          out.a17_periode_AVERTISSEMENT = `Navigation vers Novembre 2026 non confirmee (titre final lu: "${titreLu}") -- les montants .hint ci-dessous peuvent concerner le mauvais mois, a verifier manuellement sur la capture d'ecran.`;
        }
        await c.page.waitForTimeout(500);
        await c.page.screenshot({ path: join(dir, "02b-rentabilitaet-periode-novembre.png"), fullPage: true }).catch(() => {});

        // ---- A17 (lot A, 4b2a06171, repris dans train 3) : `.st-seaue`
        // n'existe plus -- chaque seau est une ligne `.hint` (libelle
        // traduit, marque 💠 = U+1F4A0), l'explication en `.hint.muted`.
        // Libelles exacts lus dans le diff (StatistikBereich.jsx, SEAU_WORT) :
        // "Bezahlte Abwesenheiten (ohne Baustelle)" et "Mindestlohn-
        // Aufstockung (ohne Baustelle)". La phrase muette attendue :
        // "Bezahlt, aber keiner Baustelle zugeordnet — im Unternehmens-
        // Gesamt, in keiner Baustellen-Marge."
        out.a17_hints = await c.page.locator(".hint").evaluateAll((els) =>
          els.map((e) => ({
            texte: (e.textContent || "").replace(/\s+/g, " ").trim(),
            muted: e.classList.contains("muted"),
          })));
        out.a17_ligne_sans_chantier_visible = (out.a17_hints || []).some((h) =>
          !h.muted && /\u{1F4A0}/u.test(h.texte) &&
          /Abwesenheiten \(ohne Baustelle\)|Aufstockung \(ohne Baustelle\)|ohne Baustelle/i.test(h.texte));
        out.a17_explication_muette_presente = (out.a17_hints || []).some((h) =>
          h.muted && /keiner Baustelle zugeordnet/i.test(h.texte));

        // ---- A18 (lot C, repris dans train 3) : tableau "RECHNUNGEN —
        // LEISTUNGSZEITRAUM (VORSCHLAG)" monte en tete de cet ecran
        // (RechnungZeitraumVorschlag, StatistikBereich.jsx:735+854) --
        // chercher la ligne Nr. 2541 et son Betrag (eingNetto attendu
        // 2 499,36 EUR apres chargement du classeur corrige 695 lignes). ----
        const ligne2541 = c.page.locator("tr", { hasText: "2541" }).first();
        out.a18_ligne_2541_presente = await ligne2541.count();
        if (out.a18_ligne_2541_presente) {
          out.a18_ligne_2541_texte = (await ligne2541.innerText().catch(() => "")).replace(/\s+/g, " ").trim();
          out.a18_ligne_2541_montant_2499_36 = /2[.,]?\s?499[,.]3[68]/.test(out.a18_ligne_2541_texte || "");
        }
      }

      // ---- Wirtschaft (defizit) : capture rapide pour completude ----
      out.wirtschaft = await ouvrirEcran(c.page, dir, "Wirtschaft", "03-wirtschaft");

      // ---- A18 : Finanzen -> Daten (Stammdaten) -> Rechnungsausgang import --
      // Lecture seule (pas d'upload, aucune fixture disponible dans ce
      // depot -- cf prep). Verifie l'etat courant : "Noch keine Datenbank
      // geladen" ou "N Zeilen geladen" + stand, et toute mention de 2541.
      const lienFinanzen = c.page.locator("nav a, nav button, aside a, aside button", { hasText: "Kosten & Erlöse" }).first();
      out.a18_finanzen_lien_present = await lienFinanzen.count();
      if (out.a18_finanzen_lien_present) {
        await lienFinanzen.click();
        await c.page.waitForTimeout(2000);
        const ongletStammdaten = c.page.locator("button, a", { hasText: "Stammdaten" }).first();
        out.a18_onglet_stammdaten_present = await ongletStammdaten.count();
        if (out.a18_onglet_stammdaten_present) {
          await ongletStammdaten.click();
          await c.page.waitForTimeout(1500);
          const texteDaten = await c.page.locator("main, #root, body").first().innerText({ timeout: 5000 }).catch(() => null);
          out.a18_texte_stammdaten = texteDaten;
          out.a18_mention_2541 = texteDaten ? /2541/.test(texteDaten) : null;
          out.a18_mention_2499 = texteDaten ? /2[.,]?\s?499[,.]3[68]/.test(texteDaten) : null;
          out.a18_registre_charge = texteDaten ? !/Noch keine Datenbank geladen/i.test(texteDaten) : null;
          await c.page.screenshot({ path: join(dir, "04-a18-stammdaten-rechnungsausgang.png"), fullPage: true }).catch(() => {});
        }
      }
    }
  } catch (e) { out.erreur = e.message; out.stack = e.stack; }
  finally {
    if (c) await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
  out.fermeture_reelle_utc = new Date().toISOString();
  const pfad = join(dir, `releve-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(out, null, 2) + "\n");
  console.log("ECRIT:", pfad);
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
