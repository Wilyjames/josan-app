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

// MAJ 22.10 23h5x (reel, via sim5/kampagne) : train 2 pose (SUITE VERTE
// cc61e6dc6, 23h36 reel) -- le build attendu passe desormais a
// index-6_SYAMZ3.js (meme bundle que fb28b58a7, 2 lignes de banc seules
// ont change, deja annonce "attendu pour train 2" depuis le creneau
// S1-planung 21h09-21h17 UTC). NE PAS se reconnecter avant le signal
// explicite "relais normal reprend" -- ce changement est fait hors
// connexion, en prevision du prochain tour seulement.
const BUILD_ATTENDU = "index-6_SYAMZ3.js";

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
      // Repere lot A (4b2a06171, relaye par le coordinateur 22h35 UTC reel) :
      // `.st-seaue` n'existe plus -- chaque seau est desormais une ligne
      // `.hint` avec son libelle traduit (marque 💠), l'explication en
      // `.hint.muted`. But : verifier que le seau "sans chantier" (couts
      // Gemeinkosten/nicht umgelegt) apparait bien comme une ligne NOMMEE
      // ici, pas juste une legende, une fois le train 3 pose.
      if (out.kosten_zuordnung.present) {
        out.kosten_zuordnung_hints = await c.page.locator(".hint").evaluateAll((els) =>
          els.map((e) => ({
            texte: (e.textContent || "").replace(/\s+/g, " ").trim(),
            muted: e.classList.contains("muted"),
          })));
        out.kosten_zuordnung_ligne_sans_chantier_visible = (out.kosten_zuordnung_hints || []).some((h) =>
          !h.muted && /💠/.test(h.texte) && /sans chantier|ohne chantier|nicht umgelegt|kein(e)? chantier|Gemeinkosten/i.test(h.texte));
      }

      // ---- Rentabilität je Baustelle (rentab) : S125, remontee des couts ----
      out.rentabilitaet = await ouvrirEcran(c.page, dir, "Rentabilität je Baustelle", "02-rentabilitaet");
      if (out.rentabilitaet.present) {
        // Chercher la ligne "Summe" et les chiffres par Baustelle dans le texte capture.
        const lignes = (out.rentabilitaet.texte || "").split("\n").map((l) => l.trim()).filter(Boolean);
        out.rentabilitaet_lignes_pertinentes = lignes.filter((l) =>
          /Musterstadt|Summe|SIM-A|SIM-B|SIM-C|€|EUR/.test(l));
        // Export CSV si present (ne pas insister si absent).
        const exportBtn = c.page.locator("button", { hasText: "CSV" }).first();
        out.export_csv_bouton_present = await exportBtn.count();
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
