// ============================================================
//  V10 · R01 · A7 (LA PANNE) — LE TROISIEME BORD : ÉCRITURE PENDANT UN
//  VRAI 401, PAS UN TUNNEL.
//
//  DEUX TENTATIVES ANTÉRIEURES (BAUJOURNAL, DOSSIERS/R01.md §A7) avaient
//  échoué à REPRODUIRE LE FAIT : une réponse 401 entièrement FABRIQUÉE
//  côté client (page.setRequestInterception + request.respond()) ne
//  change rien à l'AUTHORIZATION réellement envoyée — supabase-js
//  continue de rafraîchir un jeton toujours réellement valide en tâche
//  de fond (/auth/v1/*, hors du filtre qui ne visait que /rest/v1/
//  app_state), et rien ne meurt jamais.
//
//  CE QUE CETTE SONDE FAIT DE NEUF : elle ne FABRIQUE aucune réponse.
//  Elle intercepte la SEULE requête d'écriture sur app_state et
//  RÉÉCRIT SON EN-TÊTE Authorization vers un jeton syntaxiquement
//  invalide AVANT qu'elle parte — le VRAI serveur Supabase répond alors
//  lui-même, avec son VRAI corps et son VRAI statut. Le jeton persisté
//  sur le disque et le rafraîchissement en tâche de fond ne sont jamais
//  touchés : seule CETTE requête précise voyage cassée.
//
//  SÉCURITÉ (Wortlaut 174) : joue sur une COPIE JETABLE du couloir
//  profil-R01 (jamais le profil partagé), sur UN SEUL Mitarbeiter-test
//  P-R01-*, jamais un salarié réel. Le Grundlohn est restauré et
//  reprouvé par une lecture fraîche avant la fin.
//
//  Usage : node scripts/v10/oeil/r01-a7-echt-401-probe.mjs [capture.jpeg]
// ============================================================
import puppeteer from "puppeteer-core";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { mkdtempSync, rmSync, cpSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { chromePfad, profilPfad, klickText, warten } from "../gemeinsam.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const MA = "P-R01-TZ80-OHNE-Z";
const dit = (k, v) => console.log(k + " :: " + JSON.stringify(v));

const TITRE_STUNDEN = /STUNDENLÖHNE.*JE MITARBEITER/;
async function naviStundenloehne(page) {
  await klickText(page, "Lohn");
  await warten(1200);
  await klickText(page, "Stundenlöhne", { genau: true });
  for (let i = 0; i < 8; i++) {
    await warten(700);
    const ok = await page.evaluate((m) => [...document.querySelectorAll("section.sec")]
      .some((s) => new RegExp(m).test((s.querySelector(".sec-t") || {}).innerText || "")), TITRE_STUNDEN.source);
    if (ok) return true;
  }
  return false;
}
const lireGrundlohn = (ma) => {
  const secS = [...document.querySelectorAll("section.sec")]
    .find((s) => /STUNDENLÖHNE.*JE MITARBEITER/.test((s.querySelector(".sec-t") || {}).innerText || ""));
  if (!secS) return null;
  const tr = [...secS.querySelectorAll("tbody tr")].find((r) => (r.querySelector("td.b") || {}).innerText.startsWith(ma));
  if (!tr) return null;
  const input = tr.querySelectorAll("td")[3].querySelector("input");
  return input ? input.value : null;
};
async function ecrireGrundlohn(page, ma, valeur) {
  return page.evaluate((ma, valeur) => {
    const secS = [...document.querySelectorAll("section.sec")]
      .find((s) => /STUNDENLÖHNE.*JE MITARBEITER/.test((s.querySelector(".sec-t") || {}).innerText || ""));
    const tr = [...secS.querySelectorAll("tbody tr")].find((r) => (r.querySelector("td.b") || {}).innerText.startsWith(ma));
    const input = tr.querySelectorAll("td")[3].querySelector("input");
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(input, String(valeur));
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
    input.blur();
    return input.value;
  }, ma, valeur);
}
const liesOfflineLeiste = (page) => page.evaluate(() => {
  const el = document.querySelector(".off-leiste");
  return el ? el.innerText.trim() : null;
});
const surFormulaireConnexion = (page) => page.evaluate(() => !!document.querySelector("input[type=password]"));

async function main() {
  const source = profilPfad();
  const copie = mkdtempSync(join(tmpdir(), "v10-r01-a7-401-"));
  dit("profil_source", source);
  dit("profil_jetable", copie);
  cpSync(source, copie, { recursive: true, errorOnExist: false, force: true });
  // Les fichiers Singleton* sont des sockets/verrous du PROCESSUS Chrome
  // source recopiés tels quels : la copie jetable en hérite et Chrome la
  // croit déjà ouverte. Ils n'ont aucun rôle de session — on les efface.
  for (const f of readdirSync(copie)) {
    if (f.startsWith("Singleton")) rmSync(join(copie, f), { force: true });
  }

  const nav = await puppeteer.launch({
    executablePath: chromePfad(), headless: false, userDataDir: copie,
    defaultViewport: null, args: ["--no-first-run", "--window-size=1280,900"],
  });
  const consoleLignes = [];
  const reponses401 = [];
  let sortie = { verdict: "INCONCLUANT" };
  try {
    const [page] = await nav.pages();
    page.on("console", (m) => consoleLignes.push(m.text()));
    page.on("response", (r) => {
      if (/\/rest\/v1\/app_state/.test(r.url()) && r.request().method() !== "GET") {
        reponses401.push({ status: r.status(), url: r.url().slice(0, 160), methode: r.request().method() });
      }
    });

    await page.goto("https://josan-cockpit.de/", { waitUntil: "networkidle2" });
    await warten(2500);
    const vivanteAvant = !(await surFormulaireConnexion(page));
    dit("session_vivante_avant", vivanteAvant);
    if (!vivanteAvant) { sortie = { verdict: "BLOQUE", motif: "copie jetable sans session vivante" }; return; }

    const pret = await naviStundenloehne(page);
    dit("stundenloehne_rendu", pret);
    if (!pret) { sortie = { verdict: "BLOQUE", motif: "STUNDENLÖHNE ne s'est pas rendu" }; return; }

    const avant = await page.evaluate(lireGrundlohn, MA);
    dit("grundlohn_avant", avant);
    if (avant == null || avant === "") { sortie = { verdict: "BLOQUE", motif: `${MA} sans Grundlohn lisible` }; return; }
    const cible = String(Number(String(avant).replace(",", ".")) + 1);

    // ---------- LE GESTE : casser SEULEMENT l'Authorization des écritures app_state ----------
    await page.setRequestInterception(true);
    let interceptions = 0;
    const surIntercept = (req) => {
      const url = req.url();
      const methode = req.method();
      if (/\/rest\/v1\/app_state/.test(url) && methode !== "GET") {
        interceptions++;
        const headers = { ...req.headers(), authorization: "Bearer casse.n401.invalide" };
        req.continue({ headers });
      } else {
        req.continue();
      }
    };
    page.on("request", surIntercept);

    const ecrit = await ecrireGrundlohn(page, MA, cible);
    dit("grundlohn_ecrit_pendant_401", ecrit);
    await warten(3000);

    page.off("request", surIntercept);
    await page.setRequestInterception(false);

    dit("requetes_app_state_interceptees", interceptions);
    dit("reponses_reelles_app_state", reponses401);
    dit("console_pendant_le_401", consoleLignes.filter((l) => /Sitzung|hors ligne|storage/i.test(l)));

    const bandeau = await liesOfflineLeiste(page);
    dit("bandeau_apres_401", bandeau);
    const surLoginApres = await surFormulaireConnexion(page);
    dit("formulaire_connexion_apres_401", surLoginApres);

    const meldetSitzungAbgelaufen = consoleLignes.some((l) => /Sitzung abgelaufen/i.test(l));
    const meldetHorsLigne = consoleLignes.some((l) => /hors ligne — mis en attente/i.test(l));
    const statutsVus = [...new Set(reponses401.map((r) => r.status))];

    // ---------- RESTAURATION (avant tout verdict, jamais laisser le sol sale) ----------
    await page.reload({ waitUntil: "networkidle2" });
    await warten(3000);
    if (await surFormulaireConnexion(page)) { await klickText(page, "Lohn"); await warten(1500); }
    await naviStundenloehne(page);
    const apresReload = await page.evaluate(lireGrundlohn, MA);
    dit("grundlohn_apres_reload_franc", apresReload);
    await ecrireGrundlohn(page, MA, avant);
    await warten(2200);
    const restaure = await page.evaluate(lireGrundlohn, MA);
    dit("grundlohn_restaure", restaure);
    await page.reload({ waitUntil: "networkidle2" });
    await warten(3000);
    if (await surFormulaireConnexion(page)) { await klickText(page, "Lohn"); await warten(1500); }
    await naviStundenloehne(page);
    const solVerifie = await page.evaluate(lireGrundlohn, MA);
    dit("grundlohn_sol_reverifie_apres_reload", solVerifie);

    sortie = {
      verdict: surLoginApres && meldetSitzungAbgelaufen ? "SESSION_RECONNUE_MORTE"
        : meldetHorsLigne ? "CONFOND_401_AVEC_HORS_LIGNE"
        : "AUTRE",
      statuts_http_reels_vus: statutsVus,
      formulaire_connexion_apres_401: surLoginApres,
      console_sitzung_abgelaufen: meldetSitzungAbgelaufen,
      console_hors_ligne: meldetHorsLigne,
      bandeau_apres_401: bandeau,
      grundlohn_avant, grundlohn_ecrit_pendant_401: ecrit, cible,
      grundlohn_apres_reload_franc: apresReload,
      grundlohn_restaure: restaure,
      grundlohn_sol_reverifie: solVerifie,
      sol_rendu: solVerifie === String(avant),
      requetes_interceptees: interceptions,
    };

    if (process.argv[2]) await page.screenshot({ path: join(repo, "docs", "AUTOPILOT", "V10", process.argv[2]), type: "jpeg", quality: 70 });
  } finally {
    await nav.close();
    await warten(500);
    rmSync(copie, { recursive: true, force: true });
    dit("profil_jetable_efface", copie);
  }
  dit("VERDICT", sortie);
  process.exit(sortie.verdict === "SESSION_RECONNUE_MORTE" || sortie.verdict === "CONFOND_401_AVEC_HORS_LIGNE" ? 0 : 1);
}

main().catch((e) => { console.error("ERREUR", e); process.exit(2); });
