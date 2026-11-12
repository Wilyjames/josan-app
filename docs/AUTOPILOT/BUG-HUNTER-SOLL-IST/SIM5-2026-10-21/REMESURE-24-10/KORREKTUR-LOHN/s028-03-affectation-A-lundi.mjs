// ============================================================
//  SIM5 · KORREKTUR-LOHN · S028 (3/n) — PREMIÈRE AFFECTATION, MUSTERSTADT A
//
//  LE TERRAIN, MESURÉ (passe 29) : KW45 porte 33 lignes de plan d'exercice sur
//  SEPT Baustellen — A « déroulement nominal », B « imprévus », C « évolution
//  de commande », D « essai reseau », E « essai materiel », F « essai qm »,
//  G « essai fuhrpark ». Et une seule porte des lignes de poste :
//  **Musterstadt A**, avec 2 postes SA et 2 postes SI, tous LIBRES. Les six
//  autres sont `equipe_vide` : zéro poste. S028 commence donc sur A.
//
//  CETTE PASSE ÉCRIT, et c'est assumé : elle pose DEUX affectations sur la
//  carte du lundi 02.11.2026 de Musterstadt A, selon les fonctions de la
//  fixture — Benoit Muster (M02) sur « 100 SI », Cem Muster (M03) sur
//  « 150 SA ». C'est S028.P01 : « la bonne personne et la bonne fonction sur
//  chaque journée ».
//
//  LE GESTE EST CELUI D'UN UTILISATEUR, pas un raccourci : je focalise le
//  champ `[data-anker="k2-gemeldet-feld"]` de la ligne VISÉE PAR SON
//  data-zeile ET son data-tag, je TAPE le nom, je lis la liste proposée, puis
//  je clique l'option `li[data-anker="k2-gemeldet-zeile"]` dont le texte porte
//  ce nom. Jamais un `closest()`, jamais un « premier bouton trouvé ».
//
//  ET JE LIS LA PORTE. `NamensWahl` passe chaque choix par
//  `pruefe = zellePruefen(bi, pi, d, "gemeldet", wert)` et affiche un refus
//  dans `[data-anker="k2-gemeldet-refus"]`. Si la porte refuse, c'est une
//  MESURE — pas un échec de ma passe : je la consigne telle quelle.
//
//  VÉRIFIÉ APRÈS RECHARGEMENT COMPLET. Une affectation qui ne survit pas au
//  rechargement n'est pas posée — et le défaut de persistance déjà déclaré de
//  cette campagne (ABW-S013-…-PERSISTANCE) rend cette relecture obligatoire.
// ============================================================
import { writeFileSync, mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";
import { resoudreCheminChromium } from "../../scripts/sim5/comptes.mjs";
import { ouvrirCompteS3, STAGING } from "../../scripts/s3/porte-s3.mjs";
import { ankommen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const SORTIE = "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/REMESURE-24-10/KORREKTUR-LOHN";
const COMPTE = "p-rolle-einsatzleiter";
//  La fixture donne la fonction de chaque sujet (lire-loehne.mjs:32-35).
const A_POSER = [
  { zeile: "0", fonction_attendue: "100 SI", sujet: "Benoit Muster", code: "M02" },
  { zeile: "3", fonction_attendue: "150 SA", sujet: "Cem Muster", code: "M03" },
];

const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
const abandonsGarde = [];
const journalPage = { console_erreurs: [], requetes_echouees: [] };
const ecritures = [];
const r = { gestes: [] };
try {
  const { page } = await ouvrirCompteS3(browser, COMPTE, {
    ligne: "S1", melde: (n) => abandonsGarde.push({ methode: n.methode, host: n.host, chemin: n.pfad }),
  });
  page.on("console", (m) => { if (m.type() === "error") journalPage.console_erreurs.push(m.text().slice(0, 200)); });
  page.on("requestfailed", (q) => journalPage.requetes_echouees.push({ methode: q.method(), url: q.url().split("?")[0], echec: (q.failure() || {}).errorText }));
  page.on("request", (q) => { if (["PATCH", "PUT", "DELETE"].includes(q.method()) && /\/rest\/v1\//.test(q.url())) ecritures.push({ methode: q.method(), url: q.url().split("?")[0] }); });

  /** Monter la carte de Musterstadt A — visée par le NOM de sa ligne de plan. */
  const monterA = async () => {
    await ankommen(page, STAGING, "/plan/kw45-2026", { timeoutMs: 120000 });
    await page.waitForTimeout(13000);
    return page.evaluate(() => {
      const sec = [...document.querySelectorAll("section.wm-linie")]
        .find((s) => /Musterstadt A/i.test(((s.querySelector("b.wm-zl-name") || {}).textContent || "")));
      if (!sec) return { ok: false, grund: "aucune ligne de plan « Musterstadt A »" };
      const c = sec.querySelector('[data-anker="wochenplan.karte"]');
      if (!c) return { ok: false, grund: "la ligne Musterstadt A ne porte aucune carte" };
      c.click();
      return { ok: true, baustelle: ((sec.querySelector("b.wm-zl-name") || {}).textContent || "").trim() };
    });
  };
  const lireLignes = () => page.evaluate(() => [...document.querySelectorAll('[data-anker="k2-funktion"]')].map((s) => {
    const z = s.getAttribute("data-zeile");
    const env = document.querySelector(`[data-anker="k2-gemeldet"][data-zeile="${z}"]`);
    const champ = env ? env.querySelector('[data-anker="k2-gemeldet-feld"]') : null;
    return {
      zeile: z, fonction: s.value, tag: String(s.getAttribute("data-tag")).slice(0, 15),
      baustelle: s.getAttribute("data-baustelle") || null,
      nom_gemeldet: champ ? champ.value : null,
      refus_visible: env ? ((env.querySelector('[data-anker="k2-gemeldet-refus"]') || {}).textContent || null) : null,
    };
  }));

  const mont = await monterA();
  r.montage = mont;
  if (!mont.ok) throw new Error("montage impossible: " + mont.grund);
  await page.waitForTimeout(6500);
  r.avant = await lireLignes();

  for (const cible of A_POSER) {
    const g = { cible };
    // ① Vérifier que la ligne visée porte bien la fonction attendue — sinon on NE TOUCHE PAS.
    const verif = await page.evaluate((c) => {
      const s = document.querySelector(`[data-anker="k2-funktion"][data-zeile="${c.zeile}"]`);
      if (!s) return { ok: false, grund: `aucune ligne data-zeile="${c.zeile}"` };
      if (String(s.value).trim() !== c.fonction_attendue) return { ok: false, grund: `la ligne ${c.zeile} porte « ${s.value} » et non « ${c.fonction_attendue} » — je ne touche pas` };
      return { ok: true, fonction: s.value, tag: String(s.getAttribute("data-tag")).slice(0, 15) };
    }, cible);
    g.verification_de_la_ligne = verif;
    if (!verif.ok) { r.gestes.push(g); continue; }

    // ② Focaliser le champ de CETTE ligne, taper le nom.
    const sel = `[data-anker="k2-gemeldet"][data-zeile="${cible.zeile}"] [data-anker="k2-gemeldet-feld"]`;
    g.focus = await page.evaluate((s) => { const e = document.querySelector(s); if (!e) return { ok: false }; e.focus(); return { ok: true, valeur_avant: e.value }; }, sel);
    await page.waitForTimeout(1200);
    await page.fill(sel, cible.sujet).catch(async () => { await page.type(sel, cible.sujet, { delay: 40 }); });
    await page.waitForTimeout(2500);

    // ③ Lire la liste proposée, et cliquer l'option EXACTE.
    g.liste = await page.evaluate((info) => {
      const env = document.querySelector(`[data-anker="k2-gemeldet"][data-zeile="${info.zeile}"]`);
      const ul = env ? env.querySelector('[data-anker="k2-gemeldet-liste"], ul.nwahl-liste') : null;
      if (!ul) return { ouverte: false, grund: "aucune liste ouverte après la saisie" };
      const li = [...ul.querySelectorAll('li[role="option"], li.nwahl-zeile')];
      return {
        ouverte: true, nb: li.length,
        entrees: li.map((l) => ({ texte: (l.innerText || "").replace(/\s+/g, " ").trim().slice(0, 120), fremd: l.classList.contains("nwahl-fremd"), art: l.getAttribute("data-art"), infobulle: l.getAttribute("title") })),
      };
    }, cible);
    const clic = await page.evaluate((info) => {
      const env = document.querySelector(`[data-anker="k2-gemeldet"][data-zeile="${info.zeile}"]`);
      const ul = env ? env.querySelector('[data-anker="k2-gemeldet-liste"], ul.nwahl-liste') : null;
      if (!ul) return { ok: false, grund: "liste absente au moment du clic" };
      const o = [...ul.querySelectorAll('li[role="option"], li.nwahl-zeile')].find((l) => (l.innerText || "").includes(info.sujet));
      if (!o) return { ok: false, grund: `« ${info.sujet} » n'est pas proposé`, proposes: [...ul.querySelectorAll("li")].map((l) => (l.innerText || "").trim().slice(0, 40)).slice(0, 10) };
      o.click();
      return { ok: true, option: (o.innerText || "").replace(/\s+/g, " ").trim().slice(0, 100) };
    }, cible);
    g.clic_sur_l_option = clic;
    await page.waitForTimeout(4500);
    // ④ Ce que la porte dit, tout de suite.
    g.apres_le_geste = await page.evaluate((info) => {
      const env = document.querySelector(`[data-anker="k2-gemeldet"][data-zeile="${info.zeile}"]`);
      const champ = env ? env.querySelector('[data-anker="k2-gemeldet-feld"]') : null;
      return {
        valeur_du_champ: champ ? champ.value : null,
        refus: env ? ((env.querySelector('[data-anker="k2-gemeldet-refus"]') || {}).textContent || null) : null,
        chips: env ? [...env.querySelectorAll(".wchip")].map((c) => (c.textContent || "").trim().slice(0, 50)) : [],
        toasts: [...document.querySelectorAll(".toast, [role=status]")].map((t) => (t.textContent || "").trim().slice(0, 100)).filter(Boolean).slice(0, 4),
      };
    }, cible);
    r.gestes.push(g);
  }

  // ⑤ RECHARGER et RELIRE — une affectation qui ne survit pas n'est pas posée.
  const remont = await monterA();
  r.remontage = remont;
  await page.waitForTimeout(6500);
  r.apres_rechargement = await lireLignes();
  r.verdict = {
    attendu: A_POSER.map((c) => `zeile ${c.zeile} (${c.fonction_attendue}) → ${c.sujet}`),
    lu: (r.apres_rechargement || []).map((l) => `zeile ${l.zeile} (${l.fonction}) → ${l.nom_gemeldet || "«vide»"}`),
    tenu: A_POSER.every((c) => (r.apres_rechargement || []).some((l) => l.zeile === c.zeile && String(l.nom_gemeldet || "").includes(c.sujet))),
  };

  const resultat = {
    schema: "sim5-korrektur-lohn-s028-03-affectation-A-lundi-v1", ligne: "KORREKTUR-LOHN",
    konto_ouvert: COMPTE, konto_habituel: "p-rolle-lohn",
    ordre: "le propriétaire, 25.10, confirmé une 2e fois via d2 : « Oui il doit faire le s028 au staging »",
    niveau_preuve: "BROWSER_STAGING", staging: STAGING, t0: new Date().toISOString(),
    assertion_jouee: "S028.P01 — « la bonne personne et la bonne fonction sont enregistrées sur chaque journée » (source page 11)",
    ecritures_assumees: "DEUX affectations sur la carte du lundi 02.11.2026 de Musterstadt A : Benoit Muster (M02) sur « 100 SI », Cem Muster (M03) sur « 150 SA ». Rien d'autre",
    le_geste: "celui d'un utilisateur : focus du champ de la ligne VISÉE par data-zeile, saisie du nom, lecture de la liste, clic sur l'option exacte. Aucun closest(), aucun « premier bouton trouvé »",
    ...r,
    requetes_d_ecriture_observees: ecritures.length,
    journal_page: journalPage, abandons_garde_reseau: abandonsGarde,
  };
  mkdirSync(SORTIE, { recursive: true });
  writeFileSync(`${SORTIE}/30-s028-03-affectation-A-lundi.json`, JSON.stringify(resultat, null, 1), "utf8");
  console.log("écrit:", `${SORTIE}/30-s028-03-affectation-A-lundi.json`);
  console.log(JSON.stringify({ montage: r.montage, avant: r.avant, gestes: r.gestes, apres: r.apres_rechargement, verdict: r.verdict }, null, 1).slice(0, 8000));
} finally { await browser.close().catch(() => {}); }
