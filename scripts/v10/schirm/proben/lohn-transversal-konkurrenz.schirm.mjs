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
//
//  29.08 · LA MANCHE QUE CETTE SONDE NE JOUAIT PAS — DÉFAUT n°428. Elle
//  rendait VERT (K-0091, 15/15) et elle avait raison sur ce qu'elle
//  regardait ; seulement elle rechargeait franchement la page perdante
//  juste après le refus, et sautait ainsi le geste que le toast lui-même
//  INVITE à faire : « deine Änderung wurde NICHT gespeichert » — alors on
//  la refait. Mesuré en production, deux fois, rôles inversés : ce second
//  geste PASSAIT, sans un toast, et effaçait le taux que l'autre session
//  avait enregistré (n°428, corrigé et clos le 29.08 — K-0342/K-0343). La
//  manche 2 se joue donc ICI désormais : sur la page PERDANTE, écran
//  redevenu net, encore périmée — l'écriture doit être REFUSÉE et DITE, et
//  le réglage de l'autre doit tenir. Quand la course n'est pas tranchée
//  (les deux ou aucun n'ont collisionné), la manche 2 n'a pas de perdant :
//  elle n'est pas jouée, et la sonde le DIT au lieu de rendre un vert qui
//  n'a rien vu.
// ============================================================
import { klickText, menueBereit } from "../../gemeinsam.mjs";
import { grundlohnBasisHerstellen, grundlohnSolZurueckgeben } from "../semis-soll.mjs";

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
// ============================================================
//  n°429 (29.08) — L'INSTRUMENT N'ÉCHANTILLONNE PLUS : IL ENREGISTRE.
//
//  La version d'avant relisait `.toast` toutes les 250 ms pendant la
//  fenêtre. Un toast vit 2600 ms (App.jsx l.422) — large, tant que la
//  machine est calme. Mesuré le 29.08 avec deux autres couloirs en train
//  de mesurer sur le même poste : cette sonde a rendu ROUGE deux fois en
//  accusant l'application de deux choses FAUSSES — une « perte
//  silencieuse » côté B, puis un refus non annoncé en manche 2. Un banc
//  instrumenté au MutationObserver a montré les DEUX toasts du même geste,
//  à 296 ms et 360 ms, et `window.storage.set` jamais appelé : ce n'était
//  pas l'écran qui se taisait, c'était l'échantillonnage qui ne regardait
//  pas — chaque `page.evaluate` est un aller-retour, et sous charge ces
//  allers-retours s'espacent au point d'enjamber la fenêtre entière.
//
//  Un instrument qui ÉCHANTILLONNE ment DEUX FOIS : il rate un vrai toast
//  et crie au défaut ; et le jour où le défaut existe pour de bon, il ne
//  peut plus distinguer le silence de l'écran du sien propre. On enregistre
//  donc l'APPARITION à la source, et on la relit.
// ============================================================
const AUFZEICHNER = () => {
  if (window.__v10ToastRec) return;
  window.__v10Toasts = [];
  window.__v10ToastRec = new MutationObserver((muts) => {
    for (const m of muts) for (const n of m.addedNodes) {
      if (n.nodeType === 1 && n.classList && n.classList.contains("toast"))
        window.__v10Toasts.push({ texte: n.innerText, type: n.className });
    }
  });
  window.__v10ToastRec.observe(document.body, { childList: true, subtree: true });
};
const poserAufzeichner = (page) => page.evaluate(AUFZEICHNER);
const videToasts = (page) => page.evaluate(() => { window.__v10Toasts = []; });
/** Laisse la fenêtre s'écouler, puis rend TOUT ce qui est apparu pendant
 *  (et vide le journal pour la manche suivante). */
async function capteToasts(page, o, dureeMs) {
  await o.attendre(dureeMs);
  return page.evaluate(() => { const t = window.__v10Toasts || []; window.__v10Toasts = []; return t; });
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

    // n°431 — LA BASE CANONIQUE D'ABORD, et AVANT l'enregistreur : reposer un
    // champ qui a glissé est une écriture, donc un toast possible, et un toast
    // de préparation n'a rien à faire dans la capture de la manche 1. Cette
    // sonde-ci est celle qui écrit les DEUX comptes partagés : c'est elle qui
    // faisait tourner le cliquet le plus vite.
    const baseA = await grundlohnBasisHerstellen({
      ma: MA_A,
      lire: (ma) => pageA.evaluate(lireGrundlohn, ma),
      ecrire: (ma, v) => ecrireGrundlohn(pageA, ma, v),
      attendre: (ms) => o.attendre(ms), o, praefix: "transversal_A",
    });
    const baseB = await grundlohnBasisHerstellen({
      ma: MA_B,
      lire: (ma) => pageB.evaluate(lireGrundlohn, ma),
      ecrire: (ma, v) => ecrireGrundlohn(pageB, ma, v),
      attendre: (ms) => o.attendre(ms), o, praefix: "transversal_B",
    });
    const avantA = baseA.basis, avantB = baseB.basis;
    if (avantA == null || avantB == null) { await pageB.close(); return; }

    // L'enregistreur AVANT le moindre geste MESURÉ : ce qui n'est pas observé
    // au moment où il apparaît ne se rattrape pas après coup.
    await poserAufzeichner(pageA);
    await poserAufzeichner(pageB);

    const cibleA = String(Number(avantA) + 1);
    const cibleB = String(Number(avantB) + 1);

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

    // ---------- MANCHE 2 (n°428) : LE GESTE QUE LE TOAST INVITE À REFAIRE ----------
    // Un seul perdant, sinon la manche n'a pas de sens : on le dit et on passe.
    const perdant = (collisionA !== collisionB)
      ? (collisionA
        ? { page: pageA, ma: MA_A, avant: avantA, autreAvant: avantB, autre: MA_B, autreCible: cibleB, nom: "A" }
        : { page: pageB, ma: MA_B, avant: avantB, autreAvant: avantA, autre: MA_A, autreCible: cibleA, nom: "B" })
      : null;
    let cible2 = null;
    if (!perdant) {
      o.mesure("transversal_manche2", { jouee: false,
        motif: `course non tranchee (collisionA=${collisionA}, collisionB=${collisionB}) — aucun perdant a qui refaire le geste` });
    } else {
      // Écran NET d'abord : un toast de la manche 1 ne doit pas se faire
      // passer pour la réponse au second geste.
      let net = false;
      for (let i = 0; i < 30 && !net; i++) {
        net = await perdant.page.evaluate(() => document.querySelectorAll(".toast").length === 0);
        if (!net) await o.attendre(300);
      }
      // Et la page doit être ENCORE périmée : si le filet des 15 s l'a déjà
      // rafraîchie, le geste refait est légitime et ne prouverait rien.
      const perimeAvant2 = await perdant.page.evaluate(lireGrundlohn, perdant.autre);
      const encorePerime = perimeAvant2 === String(perdant.autreAvant);
      cible2 = String(Number(String(perdant.avant).replace(",", ".")) + 2);
      o.mesure("transversal_manche2", { jouee: true, onglet: perdant.nom, ecran_net: net,
        champ_de_l_autre_avant: perimeAvant2, encore_perime: encorePerime, cible2 });
      if (encorePerime) {
        await videToasts(perdant.page);   // ce qui suit répond au SECOND geste, et à lui seul
        await ecrireGrundlohn(perdant.page, perdant.ma, cible2);
        const toasts2 = await capteToasts(perdant.page, o, 3000);
        o.mesure("transversal_toasts_manche2", toasts2);
        o.ok(toasts2.some((t) => KOLLISION_MUSTER.test(t.texte)),
          `n°428 — le geste REFAIT depuis la page encore périmée est REFUSÉ et DIT (onglet ${perdant.nom}, toasts vus: ${toasts2.length})`);
      } else { cible2 = null; }
    }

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

      // n°428 — CE QUE LA MANCHE 2 NE DOIT PAS AVOIR FAIT : ni passer, ni
      // emporter le réglage de l'autre. C'est la clause elle-même (« aucune
      // ré-écriture croisée des réglages de paie »), une manche plus loin.
      if (cible2 != null) {
        const sien = perdant.ma === MA_A ? apresA : apresB;
        const autre = perdant.autre === MA_A ? apresA : apresB;
        o.ok(sien !== cible2,
          `n°428 — le geste refait depuis l'écran périmé n'est PAS passé (${perdant.ma} lu: ${sien}, refusé: ${cible2})`);
        o.ok(autre === String(perdant.autreCible),
          `n°428 — le réglage que l'AUTRE session avait enregistré tient (${perdant.autre} lu: ${autre}, enregistré: ${perdant.autreCible})`);
      }

      // ---------- SOL RENDU (Wortlaut 174+175, n°431) ----------
      // On repose la CONSTANTE, et SANS CONDITION : reposer une valeur déjà
      // bonne ne coûte rien, et le « si ça a changé » d'avant ne voyait pas
      // le cas où une voisine avait écrit entre la mesure et la restauration.
      // Ré-ouvrir la page pour restaurer B nécessite sa propre lecture
      // fraîche (la sonde ne suppose jamais qu'un onglet fermé peut encore
      // écrire) : on restaure les DEUX depuis PAGE A, qui vient de recharger.
      await ecrireGrundlohn(pageA, MA_A, avantA);
      await o.attendre(2000);
      await ecrireGrundlohn(pageA, MA_B, avantB);
      await o.attendre(2000);
      await pageA.reload({ waitUntil: "domcontentloaded", timeout: 60000 });
      await o.attendre(2500);
      const pretSol = await naviStundenloehne(pageA, o, "sol");
      if (pretSol) {
        for (const [ma, praefix] of [[MA_A, "transversal_A"], [MA_B, "transversal_B"]]) {
          await grundlohnSolZurueckgeben({
            ma,
            lire: (m) => pageA.evaluate(lireGrundlohn, m),
            ecrire: (m, v) => ecrireGrundlohn(pageA, m, v),
            attendre: (ms) => o.attendre(ms), o, praefix,
          });
        }
      }
    }
    await pageB.close();
  },
};
