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
//  SÉCURITÉ (Wortlaut 174) : joue dans un CONTEXTE ÉPHÉMÈRE (jamais le
//  couloir profil-R01, jamais le profil MAÎTRE), sur UN SEUL
//  Mitarbeiter-test P-R01-*, jamais un salarié réel. Le Grundlohn est
//  restauré et reprouvé par une lecture fraîche avant la fin.
//
//  REVU LE 28.08 (K-0133/K-0134/K-0136) : le profil MAÎTRE ne porte
//  plus aucune session vivante (sb-<ref>-auth-token absente) depuis le
//  27.08 soir — la copie jetable du couloir profil-R01 en héritait donc
//  l'absence et bloquait net (K-0126, K-0134). CE TICK adopte le
//  CONTOURNEMENT déjà prouvé par R07/A9 (K-0143, r07-a9-ecran-matrice-
//  probe.mjs) : une connexion DIRECTE par compte de rôle (coffre DPAPI,
//  scripts/v10/oeil/rollen-konten.mjs), dans un browserContext neuf, ne
//  dépend d'AUCUNE session persistée sur disque — elle se connecte
//  elle-même à chaque lauf. Rôle choisi : "lohn" (Lohnbuchhaltung — le
//  métier de la paie, Stundenlöhne inclus), pas "master".
//
//  CORRIGE LE 03.09 (tick d'adaptation oeil-18, trois défauts DE
//  L'INSTRUMENT, pas de l'application) :
//    · trois `return` posés dans le try sautaient le `dit("VERDICT")` ET
//      le `process.exit()` : chaque cas BLOQUÉ sortait MUET avec le code
//      0 — vert. Remplacés par un bloc nommé `mesure:` / `break mesure`.
//    · la restauration du Grundlohn vivait dans le corps de la mesure :
//      une mort en chemin laissait le Mitarbeiter de test à +1 € en
//      production. Elle est maintenant dans le `finally`, et un sol non
//      rendu se CRIE (SOL_NON_RENDU_A_LA_MAIN) au lieu de se taire.
//    · lecture du Grundlohn rendue non explosive (une ligne sans td.b
//      levait une TypeError nue à l'intérieur de page.evaluate).
//
//  CORRIGE LE 28.08 (mesuré, pas supposé) : la restauration post-401
//  cliquait "Lohn" sur l'écran de connexion pour "revenir" -- un vrai
//  401 tue la session, le rechargement retombe TOUJOURS sur le
//  formulaire, et cliquer un texte absent de cet écran plantait le
//  script AVANT que le verdict ne soit écrit. Corrigé : re-connexion
//  explicite (anmelden) quand le formulaire réapparaît.
//
//  Usage : node scripts/v10/oeil/r01-a7-echt-401-probe.mjs [capture.jpeg]
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import { chromePfad, klickText, warten } from "../gemeinsam.mjs";
import { ROLLEN } from "./rollen-konten.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const MA = "P-R01-TZ80-OHNE-Z";
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const dit = (k, v) => console.log(k + " :: " + JSON.stringify(v));

function geheimnis() {
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command",
    "$c = Import-Clixml '" + COFFRE + "'; " +
    "$b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password); " +
    "try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) } " +
    "finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }"], { encoding: "utf8" }).trim();
  if (!pw) throw new Error("coffre des comptes de role vide - rejouer rollen-konten.mjs");
  return pw;
}

async function anmelden(page, mail, pw) {
  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded", timeout: 60000 });
  await new Promise((s) => setTimeout(s, 2500));
  await page.focus("input[type=email]");
  await page.keyboard.sendCharacter(mail);
  await page.focus("input[type=password]");
  await page.keyboard.sendCharacter(pw);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  let dedans = false;
  for (let i = 0; i < 25 && !dedans; i++) {
    await new Promise((s) => setTimeout(s, 900));
    dedans = await page.evaluate(() => !document.querySelector("input[type=password]"));
  }
  if (!dedans) throw new Error("la connexion n'aboutit pas");
  for (let i = 0; i < 60; i++) {
    const a = await page.evaluate(() => document.body.innerText.includes("Mein Konto"));
    if (a) break;
    await new Promise((s) => setTimeout(s, 1000));
  }
}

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
  // 03.09.2026 — `(… || {}).innerText.startsWith` explosait sur toute ligne
  // sans td.b : une TypeError nue dans page.evaluate au lieu d'un « pas trouvé ».
  const tr = [...secS.querySelectorAll("tbody tr")].find((r) => (((r.querySelector("td.b") || {}).innerText) || "").startsWith(ma));
  if (!tr) return null;
  const cellules = tr.querySelectorAll("td");
  const input = cellules[3] ? cellules[3].querySelector("input") : null; // td[3] = Std. (Grundlohn) : Mitarbeiter · Vertrag · StKl. · Std.
  return input ? input.value : null;
};
async function ecrireGrundlohn(page, ma, valeur) {
  return page.evaluate((ma, valeur) => {
    const secS = [...document.querySelectorAll("section.sec")]
      .find((s) => /STUNDENLÖHNE.*JE MITARBEITER/.test((s.querySelector(".sec-t") || {}).innerText || ""));
    if (!secS) return null;
    const tr = [...secS.querySelectorAll("tbody tr")].find((r) => (((r.querySelector("td.b") || {}).innerText) || "").startsWith(ma));
    if (!tr) return null;
    const cellules = tr.querySelectorAll("td");
    const input = cellules[3] ? cellules[3].querySelector("input") : null;
    if (!input) return null;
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
  const pw = geheimnis();
  const role = ROLLEN.find((r) => r.drole === "lohn");
  if (!role) throw new Error("compte de role 'lohn' introuvable — rejouer rollen-konten.mjs");
  dit("compte_role", role.mail);

  const nav = await puppeteer.launch({
    executablePath: chromePfad(), headless: "new",
    args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1280, height: 900 },
  });
  const consoleLignes = [];
  const reponses401 = [];
  let sortie = { verdict: "INCONCLUANT" };
  // 03.09.2026 (tick oeil-18) — ces trois-la vivent HORS du try : le `finally`
  // doit pouvoir rendre le sol meme si la mesure meurt en chemin (voir plus bas).
  let page = null;
  let grundlohnAvant = null;
  let ecritureFaite = false;
  let solRendu = false;
  try {
    const ctx = await nav.createBrowserContext();
    page = await ctx.newPage();
    // Borne (03.09.2026) : la console d'une page qui boucle faisait grossir ce
    // tableau sans fin ; le verdict n'en lit qu'un filtre.
    page.on("console", (m) => { if (consoleLignes.length < 800) consoleLignes.push(m.text()); });
    page.on("response", (r) => {
      if (/\/rest\/v1\/app_state/.test(r.url()) && r.request().method() !== "GET") {
        reponses401.push({ status: r.status(), url: r.url().slice(0, 160), methode: r.request().method() });
      }
    });

    // 03.09.2026 (tick oeil-18) — CE BLOC NOMMÉ REMPLACE TROIS `return`.
    // MESURÉ, pas supposé : un `return` posé DANS le try sautait le
    // `dit("VERDICT", …)` ET le `process.exit(…)` de la fin de main() — la
    // sonde se taisait et rendait le code 0, c'est-à-dire VERT, pour chacun de
    // ses trois cas BLOQUÉ. Un instrument qui n'a rien pu mesurer ne doit
    // jamais ressembler à un instrument qui a tout vu. `break mesure` sort du
    // bloc, laisse tourner le `finally`, et fait tomber le verdict.
    mesure: {
      await anmelden(page, role.mail, pw);
      const vivanteAvant = !(await surFormulaireConnexion(page));
      dit("session_vivante_avant", vivanteAvant);
      if (!vivanteAvant) { sortie = { verdict: "BLOQUE", motif: "connexion directe sans aboutir" }; break mesure; }

      const pret = await naviStundenloehne(page);
      dit("stundenloehne_rendu", pret);
      if (!pret) { sortie = { verdict: "BLOQUE", motif: "STUNDENLÖHNE ne s'est pas rendu" }; break mesure; }

      const avant = await page.evaluate(lireGrundlohn, MA);
      dit("grundlohn_avant", avant);
      if (avant == null || avant === "") { sortie = { verdict: "BLOQUE", motif: `${MA} sans Grundlohn lisible` }; break mesure; }
      grundlohnAvant = String(avant);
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

      ecritureFaite = true; // posé AVANT le geste : si l'écriture part et que la page meurt, le finally doit le savoir.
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
      // UN VRAI 401 TUE LA SESSION : le rechargement retombe sur le formulaire
      // de connexion (c'est le VERDICT, pas un accroc) -- il faut se
      // RECONNECTER avant de pouvoir lire ou écrire quoi que ce soit, cliquer
      // "Lohn" sur un écran de connexion ne fait rien (leçon payée le 28.08).
      await page.reload({ waitUntil: "networkidle2" });
      await warten(3000);
      if (await surFormulaireConnexion(page)) { await anmelden(page, role.mail, pw); await warten(1500); }
      await naviStundenloehne(page);
      const apresReload = await page.evaluate(lireGrundlohn, MA);
      dit("grundlohn_apres_reload_franc", apresReload);
      if (apresReload != null && apresReload !== String(avant)) {
        await ecrireGrundlohn(page, MA, avant);
        await warten(2200);
      }
      const restaure = await page.evaluate(lireGrundlohn, MA);
      dit("grundlohn_restaure", restaure);
      await page.reload({ waitUntil: "networkidle2" });
      await warten(3000);
      if (await surFormulaireConnexion(page)) { await anmelden(page, role.mail, pw); await warten(1500); }
      await naviStundenloehne(page);
      const solVerifie = await page.evaluate(lireGrundlohn, MA);
      solRendu = solVerifie === grundlohnAvant; // le finally n'a plus rien à faire s'il l'est déjà.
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
        grundlohn_avant: avant, grundlohn_ecrit_pendant_401: ecrit, cible,
        grundlohn_apres_reload_franc: apresReload,
        grundlohn_restaure: restaure,
        grundlohn_sol_reverifie: solVerifie,
        sol_rendu: solVerifie === String(avant),
        requetes_interceptees: interceptions,
      };

      if (process.argv[2]) await page.screenshot({ path: join(repo, "docs", "AUTOPILOT", "V10", process.argv[2]), type: "jpeg", quality: 70 });
    }
  } catch (e) {
    // 03.09.2026 — une erreur ne se perd plus : elle DEVIENT le verdict, et le
    // `finally` rend quand meme le sol.
    sortie = { verdict: "ERREUR", motif: String(e).slice(0, 500) };
  } finally {
    // ---------- LE SOL, RENDU MEME QUAND LA MESURE MEURT (03.09.2026) ----------
    // MESURÉ : la restauration du Grundlohn vivait DANS le corps de la mesure.
    // Si le geste du 401 tuait la page avant elle (session morte, timeout,
    // sélecteur disparu), le Mitarbeiter de test P-R01-* restait en production
    // avec un Grundlohn +1 € — une sonde qui laisse le sol sale coûte deux fois.
    if (page && ecritureFaite && !solRendu && grundlohnAvant != null) {
      try {
        await page.reload({ waitUntil: "networkidle2", timeout: 60000 });
        await warten(2500);
        if (await surFormulaireConnexion(page)) { await anmelden(page, role.mail, pw); await warten(1500); }
        await naviStundenloehne(page);
        const reste = await page.evaluate(lireGrundlohn, MA);
        if (reste != null && reste !== grundlohnAvant) {
          await ecrireGrundlohn(page, MA, grundlohnAvant);
          await warten(2200);
        }
        const apres = await page.evaluate(lireGrundlohn, MA);
        solRendu = apres === grundlohnAvant;
        dit("sol_rendu_par_le_finally", { attendu: grundlohnAvant, lu: apres, rendu: solRendu });
      } catch (e2) {
        // JAMAIS silencieux : un sol non rendu se crie, il ne s'avale pas.
        solRendu = false;
        dit("SOL_NON_RENDU_A_LA_MAIN", { mitarbeiter: MA, valeur_a_remettre: grundlohnAvant, erreur: String(e2).slice(0, 300) });
        sortie = { ...sortie, sol_non_rendu: true, valeur_a_remettre: grundlohnAvant };
      }
    }
    await nav.close();
    await warten(500);
  }
  dit("VERDICT", sortie);
  process.exit(sortie.verdict === "SESSION_RECONNUE_MORTE" || sortie.verdict === "CONFOND_401_AVEC_HORS_LIGNE" ? 0 : 1);
}

main().catch((e) => { console.error("ERREUR", e); process.exit(2); });
