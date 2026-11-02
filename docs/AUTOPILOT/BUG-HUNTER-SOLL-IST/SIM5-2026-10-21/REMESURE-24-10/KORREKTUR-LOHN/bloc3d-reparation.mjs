// ============================================================
//  SIM5 · KORREKTUR-LOHN · BLOC 3 d — JE RÉPARE CE QUE J'AI CASSÉ
//
//  CE QUE J'AI FAIT, dit sans l'atténuer : la première version de ma passe
//  3 b cherchait « un bouton dans la cellule de nom » par un REPLI —
//      p.querySelector("button") || p.closest("td").querySelector("button…")
//  — et ce <td> contient aussi le bouton 🗑 `kasten.person-loeschen`
//  (App.jsx:10852), qui n'existe QUE sur un compte autorisé à écrire. Avec
//  p-rolle-einsatzleiter, mon repli l'a trouvé et cliqué. `delPersonenZeile`
//  (App.jsx:9470-9490) ne demande de motif que si la ligne PORTE DES NOMS ;
//  une ligne vide part en silence, avec le motif « leere Zeile ».
//
//  LE DÉGÂT, MESURÉ : la carte n°0 de KW45 (lundi 02.11.2026) portait DEUX
//  lignes de poste — « 150 SA » (zeile 0) et « 100 SI » (zeile 1) ; elle n'en
//  porte plus qu'UNE (« 100 SI », réindexée en zeile 0). KW45 compte 3 postes
//  là où elle en comptait 4. La ligne perdue était VIDE : aucun nom, donc
//  aucune Bestätigung emportée — le code le dit lui-même (l.9481-9482).
//
//  POURQUOI JE RÉPARE AU LIEU DE SEULEMENT LE SIGNALER : le geste de
//  réparation a une prise EXACTE et sans ambiguïté — `button.btn-addp`
//  (« + Mitarbeiter », App.jsx:10969) et le vrai `<select>`
//  `[data-anker="k2-funktion"][data-zeile]`. Rien ici ne repose sur un repli.
//  Et laisser un dégât réparable à la charge d'une autre ligne serait pire.
//
//  CE QUE JE NE FAIS PLUS JAMAIS SUR CET ÉCRAN : aucun `closest()`, aucun
//  « premier bouton trouvé », aucun focus sur un champ de nom. Une prise
//  nommée, ou rien.
//
//  DEUX ÉCRITURES ASSUMÉES, ET SEULEMENT DEUX : ajouter une ligne de poste au
//  Kasten n°0 pour le lundi, et poser sa fonction à « 150 SA ». Puis je
//  RECHARGE et je relis : la réparation ne vaut que relue.
// ============================================================
import { writeFileSync, mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";
import { resoudreCheminChromium } from "../../scripts/sim5/comptes.mjs";
import { ouvrirCompteS3, STAGING } from "../../scripts/s3/porte-s3.mjs";
import { ankommen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const SORTIE = "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/REMESURE-24-10/KORREKTUR-LOHN";
const COMPTE = "p-rolle-einsatzleiter";
const FONCTION_A_RENDRE = "150 SA";

const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
const abandonsGarde = [];
const journalPage = { console_erreurs: [], requetes_echouees: [] };
const ecritures = [];
const r = { etapes: [] };
const pas = (nom, o) => { r.etapes.push({ pas: nom, ...o }); return o; };
try {
  const { page } = await ouvrirCompteS3(browser, COMPTE, {
    ligne: "S1", melde: (n) => abandonsGarde.push({ methode: n.methode, host: n.host, chemin: n.pfad }),
  });
  page.on("console", (m) => { if (m.type() === "error") journalPage.console_erreurs.push(m.text().slice(0, 200)); });
  page.on("requestfailed", (q) => journalPage.requetes_echouees.push({ methode: q.method(), url: q.url().split("?")[0], echec: (q.failure() || {}).errorText }));
  page.on("request", (q) => { if (["PATCH", "PUT", "DELETE"].includes(q.method()) && /\/rest\/v1\//.test(q.url())) ecritures.push({ methode: q.method(), url: q.url().split("?")[0] }); });

  const monterCarte0 = async () => {
    await ankommen(page, STAGING, "/plan/kw45-2026", { timeoutMs: 120000 });
    await page.waitForTimeout(12000);
    await page.evaluate(() => { const c = document.querySelector('[data-anker="wochenplan.karte"]'); if (c) c.click(); });
    await page.waitForTimeout(6500);
  };
  const lireCarte0 = () => page.evaluate(() => ({
    lignes: [...document.querySelectorAll('[data-anker="k2-funktion"]')].map((s) => ({ fonction: s.value, zeile: s.getAttribute("data-zeile"), tag: String(s.getAttribute("data-tag")).slice(0, 15) })),
    boutons_ajouter: [...document.querySelectorAll("button.btn-addp")].length,
    build: (() => { const s = [...document.scripts].map((x) => x.src).find((u) => /index-.*\.js$/.test(u || "")); return s ? s.split("/").pop() : null; })(),
  }));

  await monterCarte0();
  pas("① état AVANT la réparation", await lireCarte0());

  // ② Ajouter la ligne — prise EXACTE `button.btn-addp`. S'il y en a
  //    plusieurs (une par jour), je prends la PREMIÈRE et je vérifie ensuite
  //    que la ligne créée porte bien le lundi.
  const ajout = await page.evaluate(() => {
    const b = [...document.querySelectorAll("button.btn-addp")];
    if (!b.length) return { ok: false, grund: "aucun `button.btn-addp` sur cet écran" };
    const avant = document.querySelectorAll('[data-anker="k2-funktion"]').length;
    b[0].click();
    return { ok: true, nb_boutons: b.length, texte: (b[0].textContent || "").trim().slice(0, 30), lignes_avant: avant };
  });
  pas("② clic « + Mitarbeiter »", ajout);
  await page.waitForTimeout(5000);
  pas("③ état après l'ajout", await lireCarte0());

  // ④ Poser la fonction sur la ligne NEUVE — un vrai <select>, visé par son
  //    ancre ET son data-zeile, jamais par un repli.
  const poseFonction = await page.evaluate((fn) => {
    const sel = [...document.querySelectorAll('[data-anker="k2-funktion"]')];
    const vide = sel.find((s) => !String(s.value || "").trim());
    if (!vide) return { ok: false, grund: "aucune ligne sans fonction à remplir", valeurs: sel.map((s) => s.value) };
    if (![...vide.options].some((o) => o.value === fn || o.textContent.trim() === fn)) {
      return { ok: false, grund: `« ${fn} » n'est pas dans les options`, options: [...vide.options].map((o) => o.textContent.trim()).slice(0, 25) };
    }
    vide.value = fn;
    vide.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true, zeile: vide.getAttribute("data-zeile"), tag: String(vide.getAttribute("data-tag")).slice(0, 15), valeur_posee: vide.value };
  }, FONCTION_A_RENDRE);
  pas("④ pose de la fonction « 150 SA »", poseFonction);
  await page.waitForTimeout(6000);

  // ⑤ RECHARGER et RELIRE — une réparation ne vaut que relue.
  await monterCarte0();
  const apres = await lireCarte0();
  pas("⑤ état APRÈS rechargement complet", apres);
  const fonctions = (apres.lignes || []).map((l) => l.fonction);
  r.verdict = {
    attendu: "deux lignes de poste sur la carte n°0 : « 150 SA » et « 100 SI »",
    lu: fonctions,
    reparation_tenue: fonctions.includes("150 SA") && fonctions.includes("100 SI"),
  };

  const resultat = {
    schema: "sim5-korrektur-lohn-bloc3d-reparation-v1", ligne: "KORREKTUR-LOHN",
    konto_ouvert: COMPTE, konto_habituel: "p-rolle-lohn",
    niveau_preuve: "BROWSER_STAGING", staging: STAGING, t0: new Date().toISOString(),
    ce_que_j_ai_casse: "une ligne de poste VIDE de fonction « 150 SA » sur la carte n°0 de KW45 (lundi 02.11.2026), supprimée par un clic involontaire sur `kasten.person-loeschen` que mon sélecteur de REPLI a trouvé dans le <td> de la cellule de nom (App.jsx:10852). `delPersonenZeile` ne demande de motif que si la ligne porte des noms ; une ligne vide part en silence",
    ce_qui_n_a_PAS_ete_perdu: "aucun nom, donc aucune Bestätigung : le code le dit lui-même (App.jsx:9481-9482, « une rangée sans aucun nom n'a pas de réponse à perdre »)",
    la_lecon: "plus aucun `closest()`, plus aucun « premier bouton trouvé », plus aucun focus sur un champ de nom sur cet écran. Une prise NOMMÉE, ou rien. C'est la sixième fois qu'un gabarit me prend dans cette campagne, et la première où cela a causé une écriture",
    ecritures_assumees: "exactement deux gestes : ajouter une ligne de poste (button.btn-addp) et poser sa fonction (select[data-anker=k2-funktion]). Rien d'autre",
    ...r,
    requetes_d_ecriture_observees: ecritures.length,
    journal_page: journalPage, abandons_garde_reseau: abandonsGarde,
  };
  mkdirSync(SORTIE, { recursive: true });
  writeFileSync(`${SORTIE}/27-bloc3d-reparation.json`, JSON.stringify(resultat, null, 1), "utf8");
  console.log("écrit:", `${SORTIE}/27-bloc3d-reparation.json`);
  console.log(JSON.stringify({ etapes: r.etapes, verdict: r.verdict }, null, 1).slice(0, 6000));
  console.log("requêtes d'écriture observées:", ecritures.length);
} finally { await browser.close().catch(() => {}); }
