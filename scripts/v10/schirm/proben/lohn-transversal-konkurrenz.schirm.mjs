// ============================================================
//  SCHIRM · R01 · IV. LE TRANSVERSAL DU LIEU (CONCURRENCE) — DOSSIERS/R01.md,
//  verbatim : « Concurrence : deux sessions sur les Konditionen (le pas de
//  deux du n°307 ne doit pas exister ici : aucune ré-écriture croisée des
//  réglages de paie). »
//
//  CE QUE LA SONDE PROUVE, PAS SUPPOSE : le code (src/lib/lohnsaetze.js
//  `stammdatenSchreiben`, src/supabase.js `window.storage.set`) porte une
//  écriture optimiste avec CAS au niveau de la base (`.update(...).eq("key",
//  key).eq("version", erwartung.v)`), et `spiegelSchreiben` (src/legacy/
//  App.jsx) affiche un toast de collision quand elle échoue plutôt que
//  d'écraser silencieusement. Ce mécanisme existe déjà dans le code — cette
//  sonde le VÉRIFIE À L'ÉCRAN, avec deux vrais onglets du MÊME navigateur
//  (même profil, même session — un Lohn-Manager qui garde deux fenêtres
//  ouvertes est un cas réel), jamais un banc.
//
//  LE GESTE : deux Mitarbeiter-test DIFFÉRENTS (jamais le même champ — le
//  but n'est pas de tester "qui gagne sur LA MÊME case" mais que l'écriture
//  du blob ENTIER de state:lohnsaetze par l'un n'efface pas l'édition de
//  l'autre), édités quasi simultanément depuis deux onglets qui ont chargé
//  la MÊME base avant que ni l'un ni l'autre n'ait écrit. Verdict attendu,
//  symétrique (on ne sait pas à l'avance lequel des deux "gagne" la course) :
//  pour CHAQUE Mitarbeiter, sa valeur finale en base est SOIT sa propre
//  cible (l'écriture a tenu, aucun toast de collision sur SA page), SOIT
//  sa valeur d'avant (l'écriture a été REFUSÉE, et alors un toast de
//  collision est apparu sur SA page — jamais une perte silencieuse).
// ============================================================
import { klickText, menueBereit } from "../../gemeinsam.mjs";

const MA_A = "P-R01-GERING36";
const MA_B = "P-R01-TZ80-OHNE-Z";
const KOLLISION_MUSTER = /anderes Gerät war schneller/i;

async function naviStundenloehne(page, o, tag) {
  await menueBereit(page, 45, "Administrator");
  await klickText(page, "Lohn");
  await o.attendre(1200);
  await klickText(page, "Stundenlöhne", { genau: true });
  let pret = false;
  for (let i = 0; i < 8 && !pret; i++) {
    await o.attendre(700);
    pret = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
      .some((s) => /STUNDENLÖHNE.*JE MITARBEITER/.test((s.querySelector(".sec-t") || {}).innerText || "")));
  }
  if (!pret) {
    const titres = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
      .map((s) => (s.querySelector(".sec-t") || {}).innerText || null));
    o.mesure(`transversal_diag_titres_${tag}`, titres);
  }
  return pret;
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
    input.dispatchEvent(new Event("blur", { bubbles: true }));
    return input.value;
  }, ma, valeur);
}
// Poll plutôt qu'une seule lecture : les toasts s'empilent puis disparaissent
// (doctrine TEST53/A2 — un seul querySelector(".toast") peut manquer celui
// qui compte). On accumule tout ce qui a été VU pendant la fenêtre.
async function capteToasts(page, o, dureeMs) {
  const vus = new Map();
  const fin = Date.now() + dureeMs;
  while (Date.now() < fin) {
    const ts = await page.evaluate(() => [...document.querySelectorAll(".toast")].map((t) => ({ texte: t.innerText, type: t.className })));
    for (const t of ts) vus.set(t.texte, t);
    await o.attendre(250);
  }
  return [...vus.values()];
}

export const probe = {
  nom: "lohn-transversal-konkurrenz",
  braucht: "sitzung",
  origine: "R01 · IV. LE TRANSVERSAL DU LIEU (concurrence Konditionen, n°307)",
  joue: async (page, o) => {
    const pageA = page;
    pageA.setDefaultNavigationTimeout(60000);
    // Cinq Reviere tournent en parallèle sur la même machine, contre la même
    // production/Supabase : "networkidle2" peut ne jamais se satisfaire sous
    // cette charge (le filet de 15 s de l'app, les canaux realtime d'autres
    // couloirs). "domcontentloaded" suffit — le DOM applicatif est ensuite
    // attendu explicitement par naviStundenloehne (poll, jamais supposé).
    await pageA.goto(o.base, { waitUntil: "domcontentloaded", timeout: 60000 });
    await o.attendre(2500);
    const surLaMaisonA = await pageA.evaluate(() => !document.querySelector("input[type=password]"));
    o.ok(surLaMaisonA, "PAGE A arrive connectée (aucun formulaire de connexion)");
    if (!surLaMaisonA) return;

    const pageB = await pageA.browser().newPage();
    pageB.setDefaultNavigationTimeout(60000);
    await pageB.setViewport({ width: 1280, height: 900 });
    await pageB.goto(o.base, { waitUntil: "domcontentloaded", timeout: 60000 });
    await o.attendre(2500);
    const surLaMaisonB = await pageB.evaluate(() => !document.querySelector("input[type=password]"));
    o.ok(surLaMaisonB, "PAGE B (second onglet, MÊME navigateur/profil — même session) arrive connectée aussi");
    if (!surLaMaisonB) { await pageB.close(); return; }

    const pretA = await naviStundenloehne(pageA, o, "A");
    const pretB = await naviStundenloehne(pageB, o, "B");
    o.ok(pretA && pretB, "les DEUX onglets atteignent STUNDENLÖHNE JE MITARBEITER, chacun sa propre lecture de l'état");
    if (!pretA || !pretB) { await pageB.close(); return; }

    const avantA = await pageA.evaluate(lireGrundlohn, MA_A);
    const avantB = await pageB.evaluate(lireGrundlohn, MA_B);
    o.mesure("transversal_avant_A", { ma: MA_A, valeur: avantA });
    o.mesure("transversal_avant_B", { ma: MA_B, valeur: avantB });
    o.ok(avantA != null && avantA !== "", `${MA_A} porte un Grundlohn lisible sur la PAGE A (lu: ${avantA})`);
    o.ok(avantB != null && avantB !== "", `${MA_B} porte un Grundlohn lisible sur la PAGE B (lu: ${avantB})`);
    if (avantA == null || avantB == null) { await pageB.close(); return; }

    const cibleA = String(Number(String(avantA).replace(",", ".")) + 1);
    const cibleB = String(Number(String(avantB).replace(",", ".")) + 1);

    // LE GESTE : les deux écritures partent EN MÊME TEMPS (Promise.all, deux
    // pages distinctes donc deux connexions réseau indépendantes) — chacune
    // construit son blob `state:lohnsaetze` à partir de SA PROPRE lecture,
    // faite AVANT que l'autre n'ait rien écrit. C'est exactement le pas de
    // deux du n°307 : deux éditeurs, un seul blob, la course est réelle.
    const [ecritA, ecritB] = await Promise.all([
      ecrireGrundlohn(pageA, MA_A, cibleA),
      ecrireGrundlohn(pageB, MA_B, cibleB),
    ]);
    o.ok(ecritA === cibleA && ecritB === cibleB,
      `les deux champs acceptent la frappe concurrente avant tout règlement serveur (A: ${ecritA}, B: ${ecritB})`);

    const [toastsA, toastsB] = await Promise.all([
      capteToasts(pageA, o, 3200),
      capteToasts(pageB, o, 3200),
    ]);
    o.mesure("transversal_toasts_A", toastsA);
    o.mesure("transversal_toasts_B", toastsB);
    const collisionA = toastsA.some((t) => KOLLISION_MUSTER.test(t.texte));
    const collisionB = toastsB.some((t) => KOLLISION_MUSTER.test(t.texte));
    o.mesure("transversal_collision", { A: collisionA, B: collisionB });

    // RECHARGEMENT FRANC (doctrine TEST53/A2) : seule la vérité SERVEUR
    // compte, jamais le miroir local d'un onglet qui vient d'écrire.
    await pageA.reload({ waitUntil: "domcontentloaded", timeout: 60000 });
    await o.attendre(2500);
    const pretVerif = await naviStundenloehne(pageA, o, "verif");
    o.ok(pretVerif, "après rechargement franc, STUNDENLÖHNE se retrouve pour lire la vérité serveur");
    let apresA = null, apresB = null;
    if (pretVerif) {
      apresA = await pageA.evaluate(lireGrundlohn, MA_A);
      apresB = await pageA.evaluate(lireGrundlohn, MA_B);
      o.mesure("transversal_apres_A", apresA);
      o.mesure("transversal_apres_B", apresB);

      // LA GARDE, SYMÉTRIQUE : pour CHAQUE Mitarbeiter, sa valeur finale est
      // SOIT sa propre cible (l'écriture a tenu), SOIT sa valeur d'avant
      // (refusée) — jamais autre chose (pas de corruption/concaténation).
      o.ok(apresA === cibleA || apresA === String(avantA),
        `${MA_A} vaut sa cible ou sa valeur d'avant, jamais autre chose (lu: ${apresA}, cible: ${cibleA}, avant: ${avantA})`);
      o.ok(apresB === cibleB || apresB === String(avantB),
        `${MA_B} vaut sa cible ou sa valeur d'avant, jamais autre chose (lu: ${apresB}, cible: ${cibleB}, avant: ${avantB})`);

      // AUCUN MENSONGE : si la page a tenu (valeur = cible), elle n'a PAS pu
      // annoncer une collision sur SA PROPRE écriture ; si elle a échoué
      // (valeur = avant), la collision doit avoir été DITE, jamais silencieuse.
      const aTenuA = apresA === cibleA;
      const aTenuB = apresB === cibleB;
      o.ok(!(aTenuA && collisionA),
        `PAGE A n'annonce PAS une collision quand SON écriture a en réalité tenu (aTenu=${aTenuA}, collisionA=${collisionA})`);
      o.ok(aTenuA || collisionA,
        `si l'écriture de A a été refusée (valeur restée à ${avantA}), la collision est ANNONCÉE à l'écran, jamais silencieuse — collisionA=${collisionA}`);
      o.ok(!(aTenuB && collisionB),
        `PAGE B n'annonce PAS une collision quand SON écriture a en réalité tenu (aTenu=${aTenuB}, collisionB=${collisionB})`);
      o.ok(aTenuB || collisionB,
        `si l'écriture de B a été refusée (valeur restée à ${avantB}), la collision est ANNONCÉE à l'écran, jamais silencieuse — collisionB=${collisionB}`);

      // ---------- SOL RENDU (Wortlaut 174+175) ----------
      if (apresA !== String(avantA)) {
        await ecrireGrundlohn(pageA, MA_A, avantA);
        await o.attendre(2000);
      }
      // Ré-ouvrir la page pour restaurer B nécessite sa propre lecture
      // fraîche (la sonde ne suppose jamais qu'un onglet fermé peut encore
      // écrire) : on restaure les DEUX depuis PAGE A, qui vient de recharger.
      if (apresB !== String(avantB)) {
        await ecrireGrundlohn(pageA, MA_B, avantB);
        await o.attendre(2000);
      }
      await pageA.reload({ waitUntil: "domcontentloaded", timeout: 60000 });
      await o.attendre(2500);
      const pretSol = await naviStundenloehne(pageA, o, "sol");
      if (pretSol) {
        const solA = await pageA.evaluate(lireGrundlohn, MA_A);
        const solB = await pageA.evaluate(lireGrundlohn, MA_B);
        o.mesure("transversal_sol_rendu", { A: solA, B: solB });
        o.ok(solA === String(avantA), `sol rendu : ${MA_A} reprend son Grundlohn d'avant la sonde (lu: ${solA}, attendu: ${avantA})`);
        o.ok(solB === String(avantB), `sol rendu : ${MA_B} reprend son Grundlohn d'avant la sonde (lu: ${solB}, attendu: ${avantB})`);
      }
    }
    await pageB.close();
  },
};
