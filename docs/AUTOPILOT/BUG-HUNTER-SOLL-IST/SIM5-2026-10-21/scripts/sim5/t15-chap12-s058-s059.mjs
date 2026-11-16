// ============================================================
//  T15 · CHAPITRE 12 · S058 « Nous préparons une Unterkunft » + S059
//  « Nous relions le chantier et logeons les personnes ». Lu AVANT
//  d'écrire (UnterkunftHaeuser.jsx, UnterkunftZuordnungen.jsx) :
//   - Anlegen (12 champs) — « Baustelle » un input libre avec datalist
//     (noms de chantiers, pas de personnes). Adresse = SEUL `.f2 input`
//     de UkFelder (Bemerkungen est aussi `.f2` mais un `textarea`).
//   - « 🌍 km berechnen » appelle une route OpenStreetMap réelle — si la
//     Baustelle choisie n'a pas d'adresse connue (`baustellenAdr`), la
//     porte REFUSE (défaut n°175 déjà corrigé : elle ne devine jamais) ;
//     l'action source dit elle-même « calcul OU correction prévue » : la
//     saisie manuelle du km, dans ce cas, EST le chemin prévu.
//   - « Ändern » (n°176, corrige les 12 champs, PRÉSERVE occupations et
//     paiements) — un seul champ changé (Kontakt), affiché sur la carte
//     en « ☎ ... » (ligne 462), donc relisible sans rouvrir le formulaire.
//   - « Einquartieren » (unterkunft.haeuser.karte.einquartieren) : nom
//     libre + von/bis + lit optionnel. RÈGLE 15 confirmée dans le code :
//     un conflit (lit, ou même personne déjà ailleurs) n'est JAMAIS un
//     refus, seulement un avertissement (toast "warn") — le séjour
//     s'écrit quand même. La puce d'en-tête « N/Plätze belegt » (ligne
//     424) relit le fait réel, sans jamais bloquer au-delà de la
//     capacité : 5 personnes dans 4 places doit afficher « 5/4 belegt ».
//   - Le LIEN chantier-logement (S059, onglet Baustellen = seg-zuordnungen,
//     UnterkunftZuordnungen.jsx) est un objet DISTINCT de l'occupation
//     nominative : créer une Zuordnung (geplant=5) ne pose AUCUNE
//     Belegung — vérifié explicitement entre les deux phases (N02).
//   - Côté salarié : MaUnterkunftPanel (App.jsx ~20149-20238, anker
//     "ma-unterkunft-problem", onglet /ma/profil, section « MEINE
//     UNTERKUNFT ») retrouve adresse/période/contact dès que
//     maUnterkunftAm(ukListe, nom, heute) matche — donc seulement si le
//     séjour couvre AUJOURD'HUI (25.10.26, choisi ici : von=J-2, bis=J+10).
//   - Toute lecture de toast attend un CHANGEMENT par rapport au texte
//     capturé juste avant le clic (constat chapitre 11 : un toast lu
//     trop tôt est celui du geste précédent).
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen } from "./aides.mjs";

const NOM_LOGEMENT = "T15 SIM5 25.10 — Logement d'exercice";
const ADRESSE = "Musterweg 1, 10115 Berlin";
const MA = [
  { compte: "p-sim5-m01", nom: "Alice Muster" },
  { compte: "p-sim5-m02", nom: "Benoit Muster" },
  { compte: "p-sim5-m03", nom: "Cem Muster" },
  { compte: "p-sim5-m04", nom: "Daria Muster" },
  { compte: "p-sim5-m05", nom: "Elena Beispiel" },
];

function toastTexte(page) { return page.locator('[data-testid="toast"]').first().innerText().catch(() => null); }
async function toastChange(page, avant, { timeoutMs = 8000, taktMs = 400 } = {}) {
  const r = await wiederholtPruefen(async () => {
    const t = await toastTexte(page);
    return { ok: t != null && t !== avant, valeur: t };
  }, { timeoutMs, taktMs });
  return r.valeur;
}
async function attendrePageChargee(page) {
  await wiederholtPruefen(async () => {
    const t = await page.locator("body").innerText().catch(() => "");
    return { ok: !/wird geladen/i.test(t) };
  }, { timeoutMs: 30000, taktMs: 800 });
}
function isoDansNJours(n) { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); }
function escapeRegExp(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const resultat = { quand: new Date().toISOString(), s058: {}, s059: {} };

  const c = await ouvrirCompte(browser, "p-rolle-unterkunft", { pfad: "/unterkunft" });
  let carte, baustelleChoisie = "";
  try {
    await attendrePageChargee(c.page);
    await c.page.waitForTimeout(4000); // toast périmé du tout premier chargement (constat chapitre 11)

    // ========================================================
    //  S058 — onglet Unterkünfte (Haeuser)
    // ========================================================
    await c.page.locator('[data-anker="unterkunft.seg-haeuser"]').click();
    await c.page.locator('[data-anker="unterkunft.haeuser"]').first().waitFor({ state: "attached", timeout: 15000 });

    carte = c.page.locator('[data-anker="unterkunft.haeuser.karte"]', { hasText: NOM_LOGEMENT }).first();
    resultat.s058.deja_existant = await carte.count().then((n) => n > 0);

    if (!resultat.s058.deja_existant) {
      const blocNeu = c.page.locator('[data-anker="unterkunft.haeuser.neu"]');
      await blocNeu.locator("input").first().fill(NOM_LOGEMENT); // Name
      const baustellesDatalistId = await blocNeu.locator('input[list^="uk-baustellen-"]').getAttribute("list");
      const options = await c.page.locator(`#${baustellesDatalistId} option`).evaluateAll((els) => els.map((e) => e.getAttribute("value")));
      resultat.s058.nb_baustellen_disponibles = options.length;
      baustelleChoisie = options[0] || "";
      await blocNeu.locator('input[list^="uk-baustellen-"]').fill(baustelleChoisie);
      // Confirmé en lisant UkFelder (l.121-145) : Adresse est le SEUL
      // `.f2 input` (Bemerkungen est aussi `.f2` mais un `textarea`).
      await blocNeu.locator('.f2 input').nth(0).fill(ADRESSE);
      await blocNeu.locator('input[type="number"]').nth(1).fill("4"); // Plätze
      await blocNeu.locator('input[type="number"]').nth(2).fill("450"); // €/Monat

      const avantKm = await toastTexte(c.page);
      await blocNeu.locator("button", { hasText: "km berechnen" }).click();
      resultat.s058.toast_km = await toastChange(c.page, avantKm, { timeoutMs: 6000 });
      resultat.s058.km_apres_calcul = await blocNeu.locator('input[type="number"]').first().inputValue().catch(() => null);
      if (!resultat.s058.km_apres_calcul) {
        // « utilisez le calcul de distance OU la correction prévue » —
        // sans adresse connue pour la Baustelle, la correction manuelle
        // EST le chemin prévu par l'action source (pas un contournement).
        await blocNeu.locator('input[type="number"]').first().fill("12");
        resultat.s058.km_repli_manuel = true;
      }

      const avantAnlegen = await toastTexte(c.page);
      await blocNeu.locator('[data-anker="unterkunft.haeuser.neu.anlegen"]').click();
      resultat.s058.toast_anlegen = await toastChange(c.page, avantAnlegen, { timeoutMs: 6000 });
      carte = c.page.locator('[data-anker="unterkunft.haeuser.karte"]', { hasText: NOM_LOGEMENT }).first();
    }

    await carte.waitFor({ state: "attached", timeout: 15000 });
    resultat.s058.carte_texte_avant = await carte.innerText().catch(() => null);
    // N01 : enregistrer le logement ne crée pas d'occupation nominative.
    resultat.s058.n01_zero_belegt_avant = /\b0\/\d+\s/.test(resultat.s058.carte_texte_avant || "");

    if (!baustelleChoisie) {
      const baustelleSpan = carte.locator(".uk-fakten span", { hasText: "🏗" });
      baustelleChoisie = (await baustelleSpan.innerText().catch(() => "")).replace(/^🏗\s*/, "").trim();
    }
    resultat.s058.baustelle_choisie = baustelleChoisie;

    // ---------- S058.P03 : Ändern — corriger un seul champ (Kontakt) ----------
    const avantAendern = await toastTexte(c.page);
    await carte.locator('[data-anker="unterkunft.haeuser.karte.aendern"]').click();
    const labelKontakt = carte.locator("label", { hasText: "Kontakt" }).locator("input");
    await labelKontakt.waitFor({ state: "visible", timeout: 8000 });
    const nouveauKontakt = "T15-SIM5 · kontakt-" + Date.now() + "@josan-test.invalid";
    await labelKontakt.fill(nouveauKontakt);
    await carte.locator('[data-anker="unterkunft.haeuser.aendern.speichern"]').click();
    resultat.s058.toast_aendern = await toastChange(c.page, avantAendern, { timeoutMs: 6000 });
    const texteApresAendern = await carte.innerText().catch(() => null);
    resultat.s058.kontakt_persiste = (texteApresAendern || "").includes(nouveauKontakt);
    resultat.s058.carte_texte_apres_aendern = texteApresAendern;

    // ========================================================
    //  S059.P01 — onglet Baustellen (Zuordnungen) : le LIEN
    //  chantier-logement, distinct de l'occupation nominative.
    // ========================================================
    await c.page.locator('[data-anker="unterkunft.seg-zuordnungen"]').click();
    await c.page.waitForTimeout(600);
    const neueZuordnungKarte = c.page.locator(".uk-karte", { hasText: "Neue Zuordnung" });
    await neueZuordnungKarte.locator(".jw-knopf").click();
    await c.page.getByRole("option", { name: new RegExp(escapeRegExp(NOM_LOGEMENT)) }).click();
    await neueZuordnungKarte.locator('input[list="ukz-baustellen"]').fill(baustelleChoisie);
    const vonZ = isoDansNJours(-2), bisZ = isoDansNJours(10);
    resultat.s059.lien_von = vonZ; resultat.s059.lien_bis = bisZ;
    const champsDateZ = neueZuordnungKarte.locator('input[type="date"]');
    await champsDateZ.nth(0).fill(vonZ);
    await champsDateZ.nth(1).fill(bisZ);
    await neueZuordnungKarte.locator("label", { hasText: "geplante Mitarbeiter" }).locator("input").fill("5");
    const avantZuordnung = await toastTexte(c.page);
    await neueZuordnungKarte.locator('[data-anker="unterkunft-zuordnung-anlegen"]').click();
    resultat.s059.toast_lien_cree = await toastChange(c.page, avantZuordnung, { timeoutMs: 6000 });

    // ---------- N02 : le lien seul ne pose aucun séjour nominatif ----------
    await c.page.locator('[data-anker="unterkunft.seg-haeuser"]').click();
    await c.page.locator('[data-anker="unterkunft.haeuser"]').first().waitFor({ state: "attached", timeout: 15000 });
    carte = c.page.locator('[data-anker="unterkunft.haeuser.karte"]', { hasText: NOM_LOGEMENT }).first();
    const texteApresLien = await carte.innerText().catch(() => null);
    resultat.s059.n02_zero_belegt_apres_lien = /\b0\/\d+\s/.test(texteApresLien || "");

    // ========================================================
    //  S059.P02-P03 — Einquartieren les cinq identités (M01..M05),
    //  période couvrant AUJOURD'HUI, 5 personnes dans 4 places (le
    //  dépassement attendu, jamais bloqué — règle 15).
    // ========================================================
    resultat.s059.einquartierements = [];
    const vonB = isoDansNJours(-2), bisB = isoDansNJours(10);
    for (const m of MA) {
      try {
        await carte.locator('[data-anker="unterkunft.haeuser.karte.einquartieren"]').click();
        const champNom = carte.locator('.fgrid input[list="uk-manames"]');
        await champNom.waitFor({ state: "visible", timeout: 8000 });
        await champNom.fill(m.nom);
        const biogrid = carte.locator(".fgrid").filter({ hasText: "Bett (optional)" });
        const champsDateBeleg = biogrid.locator('input[type="date"]');
        await champsDateBeleg.nth(0).fill(vonB);
        await champsDateBeleg.nth(1).fill(bisB);
        const avant = await toastTexte(c.page);
        await carte.locator('[data-anker="unterkunft.haeuser.belegen.speichern"]').click();
        const toastRes = await toastChange(c.page, avant, { timeoutMs: 6000 });
        await c.page.waitForTimeout(300);
        const texteApres = await carte.innerText().catch(() => null);
        resultat.s059.einquartierements.push({ compte: m.compte, nom: m.nom, von: vonB, bis: bisB, toast: toastRes, carte_texte_apres: texteApres });
      } catch (e) {
        resultat.s059.einquartierements.push({ compte: m.compte, nom: m.nom, erreur: e.message });
      }
    }
    resultat.s059.carte_texte_final = await carte.innerText().catch(() => null);
  } catch (e) { resultat.erreur = e.message; }
  finally { await fermerCompte(c); }

  // ========================================================
  //  S059.P04 — côté salarié : chacun des cinq retrouve son séjour.
  // ========================================================
  resultat.s059.ma_verif = [];
  for (const m of MA) {
    const c2 = await ouvrirCompte(browser, m.compte, { pfad: "/ma/profil" });
    try {
      await attendrePageChargee(c2.page);
      await c2.page.waitForTimeout(1500);
      const sectionPresente = await c2.page.getByText("MEINE UNTERKUNFT").count().then((n) => n > 0);
      const logementVisible = await c2.page.getByText(NOM_LOGEMENT).count().then((n) => n > 0);
      const boutonProbleme = await c2.page.locator('[data-anker="ma-unterkunft-problem"]').count().then((n) => n > 0);
      resultat.s059.ma_verif.push({ compte: m.compte, nom: m.nom, section_presente: sectionPresente, logement_visible: logementVisible, bouton_probleme_present: boutonProbleme });
    } catch (e) {
      resultat.s059.ma_verif.push({ compte: m.compte, nom: m.nom, erreur: e.message });
    } finally { await fermerCompte(c2); }
  }

  await browser.close().catch(() => {});
  const dirJ = dossierPreuve("chap12-journal");
  const pfad = join(dirJ, `S058-S059-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(resultat, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(resultat, null, 2));
}
main().catch((e) => { console.error("t15-chap12-s058-s059 : ECHEC FATAL", e); process.exit(2); });
