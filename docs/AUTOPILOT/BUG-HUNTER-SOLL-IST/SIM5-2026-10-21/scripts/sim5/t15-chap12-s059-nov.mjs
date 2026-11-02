// ============================================================
//  T15 · CHAPITRE 12 · S059 — reprise ciblée après le constat du premier
//  passage : le mois 2026-10 est FERMÉ (comme Fuhrpark au chapitre 11),
//  et bloque À LA FOIS la création du lien chantier-logement
//  (monatSperrePruefen("Zuordnung anlegen")) ET l'Einquartieren
//  (monatSperrePruefen("Belegung anlegen")) dès que la période touche
//  octobre. Le message du premier refus suggérait lui-même l'échappatoire :
//  « Oder: Zeitraum ab 2026-11-01 anlegen. » — on la suit ici pour obtenir
//  la preuve POSITIVE (lien + Einquartieren qui réussissent), tout en
//  documentant que la vérification côté salarié (P04, qui exige une
//  période couvrant AUJOURD'HUI) reste structurellement bloquée tant que
//  le mois réel courant est fermé : ce n'est pas la même preuve qu'un
//  séjour visible aujourd'hui, c'est la preuve que le mécanisme marche.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen } from "./aides.mjs";

const NOM_LOGEMENT = "T15 SIM5 25.10 — Logement d'exercice";
const MA = [
  { compte: "p-sim5-m01", nom: "Alice Muster" },
  { compte: "p-sim5-m02", nom: "Benoit Muster" },
  { compte: "p-sim5-m03", nom: "Cem Muster" },
  { compte: "p-sim5-m04", nom: "Daria Muster" },
  { compte: "p-sim5-m05", nom: "Elena Beispiel" },
];
const VON = "2026-11-01", BIS = "2026-11-15"; // hors du mois fermé, exprès

function toastTexte(page) { return page.locator('[data-testid="toast"]').first().innerText().catch(() => null); }
async function toastChange(page, avant, { timeoutMs = 10000, taktMs = 400 } = {}) {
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
function escapeRegExp(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const resultat = { quand: new Date().toISOString(), von: VON, bis: BIS };

  const c = await ouvrirCompte(browser, "p-rolle-unterkunft", { pfad: "/unterkunft" });
  try {
    await attendrePageChargee(c.page);
    await c.page.waitForTimeout(4000);

    await c.page.locator('[data-anker="unterkunft.seg-haeuser"]').click();
    await c.page.locator('[data-anker="unterkunft.haeuser"]').first().waitFor({ state: "attached", timeout: 15000 });
    let carte = c.page.locator('[data-anker="unterkunft.haeuser.karte"]', { hasText: NOM_LOGEMENT }).first();
    await carte.waitFor({ state: "attached", timeout: 15000 });
    resultat.carte_texte_avant = await carte.innerText().catch(() => null);
    resultat.baustelle_choisie = (await carte.locator(".uk-fakten span", { hasText: "🏗" }).innerText().catch(() => "")).replace(/^🏗\s*/, "").trim();

    // ---------- Lien chantier-logement (Zuordnungen), période de novembre ----------
    await c.page.locator('[data-anker="unterkunft.seg-zuordnungen"]').click();
    await c.page.waitForTimeout(600);
    const neueZuordnungKarte = c.page.locator(".uk-karte", { hasText: "Neue Zuordnung" });
    await neueZuordnungKarte.locator(".jw-knopf").click();
    await c.page.getByRole("option", { name: new RegExp(escapeRegExp(NOM_LOGEMENT)) }).click();
    await neueZuordnungKarte.locator('input[list="ukz-baustellen"]').fill(resultat.baustelle_choisie);
    const champsDateZ = neueZuordnungKarte.locator('input[type="date"]');
    await champsDateZ.nth(0).fill(VON);
    await champsDateZ.nth(1).fill(BIS);
    await neueZuordnungKarte.locator("label", { hasText: "geplante Mitarbeiter" }).locator("input").fill("5");
    const avantLien = await toastTexte(c.page);
    await neueZuordnungKarte.locator('[data-anker="unterkunft-zuordnung-anlegen"]').click();
    resultat.toast_lien_cree = await toastChange(c.page, avantLien);

    // ---------- N02 : le lien seul ne pose aucune occupation nominative ----------
    await c.page.locator('[data-anker="unterkunft.seg-haeuser"]').click();
    await c.page.locator('[data-anker="unterkunft.haeuser"]').first().waitFor({ state: "attached", timeout: 15000 });
    carte = c.page.locator('[data-anker="unterkunft.haeuser.karte"]', { hasText: NOM_LOGEMENT }).first();
    const texteApresLien = await carte.innerText().catch(() => null);
    resultat.n02_zero_belegt_apres_lien = /\b0\/\d+\s/.test(texteApresLien || "");
    resultat.carte_texte_apres_lien = texteApresLien;

    // ---------- Einquartieren les cinq identités (période novembre, 5 pour 4 places) ----------
    resultat.einquartierements = [];
    for (const m of MA) {
      try {
        await carte.locator('[data-anker="unterkunft.haeuser.karte.einquartieren"]').click();
        const champNom = carte.locator('.fgrid input[list="uk-manames"]');
        await champNom.waitFor({ state: "visible", timeout: 8000 });
        await champNom.fill(m.nom);
        const biogrid = carte.locator(".fgrid").filter({ hasText: "Bett (optional)" });
        const champsDateBeleg = biogrid.locator('input[type="date"]');
        await champsDateBeleg.nth(0).fill(VON);
        await champsDateBeleg.nth(1).fill(BIS);
        const avant = await toastTexte(c.page);
        await carte.locator('[data-anker="unterkunft.haeuser.belegen.speichern"]').click();
        const toastRes = await toastChange(c.page, avant);
        await c.page.waitForTimeout(400);
        const texteApres = await carte.innerText().catch(() => null);
        resultat.einquartierements.push({ compte: m.compte, nom: m.nom, toast: toastRes, carte_texte_apres: texteApres });
      } catch (e) {
        resultat.einquartierements.push({ compte: m.compte, nom: m.nom, erreur: e.message });
      }
    }
    resultat.carte_texte_final = await carte.innerText().catch(() => null);
  } catch (e) { resultat.erreur = e.message; }
  finally { await fermerCompte(c); await browser.close().catch(() => {}); }

  const dirJ = dossierPreuve("chap12-journal");
  const pfad = join(dirJ, `S059-nov-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(resultat, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(resultat, null, 2));
}
main().catch((e) => { console.error("t15-chap12-s059-nov : ECHEC FATAL", e); process.exit(2); });
