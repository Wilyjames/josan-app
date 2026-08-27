// ============================================================
//  SCHIRM · R01 · A7 (LA PANNE) — REVIERE.md, verbatim : « Export
//  pendant une coupure ; écriture de réglage pendant un 401 (le
//  schreibFehlerText dit la vérité) ; retour de réseau sans double
//  compte. »
//
//  DEUX BORDS FERMÉS ICI (le troisième, la vraie panne 401, est
//  documenté plus bas — tenté ce tick, non concluant en sécurité) :
//
//  1. EXPORT PENDANT UNE COUPURE — l'export CSV (LOHN-MONAT —
//     AUTOMATISCH) est un Blob généré en mémoire depuis l'état déjà
//     chargé (src/modules/lohn/components/LohnBereich.jsx `ladeCsv`,
//     `URL.createObjectURL` — AUCUN appel réseau). Le bord attendu :
//     un export en coupure totale (page.setOfflineMode) réussit
//     exactement comme en ligne, récapitulatif du mois inchangé.
//
//  2. ÉCRITURE D'UN RÉGLAGE (Grundlohn, STUNDENLÖHNE JE MITARBEITER)
//     PENDANT UNE VRAIE COUPURE RÉSEAU, PUIS RETOUR SANS DOUBLE
//     COMPTE — src/lib/storage.js `sSet` : une coupure réelle
//     (TypeError, ni collision ni 401) ne jette pas, elle MET EN
//     FILE (`ausstandMerken`, une entrée PAR CLÉ) et l'écran le dit
//     (OfflineLeiste, « Kein Netz » puis « 1 Änderung wartet »).
//     Au retour (`window.addEventListener("online", …)` →
//     `ausstandSenden`), la valeur écrite pendant la coupure doit
//     atterrir EXACTEMENT une fois — jamais perdue, jamais doublée —
//     vérifié par un rechargement FRANC après coup (le mirroir local
//     ne suffit pas comme preuve, doctrine TEST 53/A2).
// ============================================================
import { klickText } from "../../gemeinsam.mjs";

const MA_OFFLINE = "P-R01-TZ80-OHNE-Z";

// Le dernier onglet actif dans « Lohn (automatisch) » est un état CLIENT
// persisté (leçon A5, 27.08) : un lauf antérieur peut avoir laissé le
// profil sur STUNDENLÖHNE, NACHWEIS ou KLÄRUNG plutôt que sur LOHN-MONAT.
// « pret » ne doit donc reconnaître que le MODULE (n'importe lequel de ses
// onglets), jamais un seul titre — le `segment()` qui suit se charge de
// forcer l'onglet LOHN-MONAT quel que soit le point de départ.
const TITRES_LOHN_AUTOMATISCH = /LOHN-MONAT — AUTOMATISCH|LOHN-KLÄRUNG|STUNDENLÖHNE.*JE MITARBEITER|NACHWEIS|MONATSABSCHLUSS/;
async function naviLohnAutomatischMonat(page, o) {
  await klickText(page, "Lohn");
  await o.attendre(1200);
  await klickText(page, "Lohn (automatisch)", { genau: true });
  let ok = false;
  for (let i = 0; i < 10 && !ok; i++) {
    await o.attendre(600);
    ok = await page.evaluate((muster) => [...document.querySelectorAll("section.sec")]
      .some((s) => new RegExp(muster).test((s.querySelector(".sec-t") || {}).innerText || "")), TITRES_LOHN_AUTOMATISCH.source);
  }
  if (!ok) {
    const titres = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
      .map((s) => (s.querySelector(".sec-t") || {}).innerText || null));
    o.mesure("a7_diag_titres_apres_clic_lohn_automatisch", titres);
    return false;
  }
  await segment(page, o, "Lohn-Monat");
  for (let i = 0; i < 10; i++) {
    const surMonat = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
      .some((s) => /LOHN-MONAT — AUTOMATISCH/.test((s.querySelector(".sec-t") || {}).innerText || "")));
    if (surMonat) return true;
    await o.attendre(600);
  }
  const titres2 = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
    .map((s) => (s.querySelector(".sec-t") || {}).innerText || null));
  o.mesure("a7_diag_titres_apres_segment_lohn_monat", titres2);
  return false;
}
async function segment(page, o, label) {
  const ok = await page.evaluate((label) => {
    const btn = [...document.querySelectorAll(".plan-toolbar .seg2 button")]
      .find((b) => (b.innerText || "").trim() === label);
    if (!btn) return false;
    btn.scrollIntoView({ block: "center" });
    btn.click();
    return true;
  }, label);
  await o.attendre(1200);
  return ok;
}
const liesToasts = (page) => page.evaluate(() => [...document.querySelectorAll(".toast")]
  .map((t) => ({ texte: t.innerText, type: t.className })));
const liesModulRecap = (page) => page.evaluate(() => {
  const s = [...document.querySelectorAll("section.sec")].find((x) => /LOHN-MONAT — AUTOMATISCH/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return null;
  const sum = s.querySelector("tr.st-sum");
  return sum ? [...sum.querySelectorAll("td")].map((td) => td.innerText.trim()) : null;
});

async function naviStundenloehne(page, o) {
  await klickText(page, "Lohn");
  await o.attendre(1200);
  await klickText(page, "Stundenlöhne", { genau: true });
  let pret = false;
  for (let i = 0; i < 8 && !pret; i++) {
    await o.attendre(700);
    pret = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
      .some((s) => /STUNDENLÖHNE.*JE MITARBEITER/.test((s.querySelector(".sec-t") || {}).innerText || "")));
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
const liesOfflineLeiste = (page) => page.evaluate(() => {
  const el = document.querySelector(".off-leiste");
  return el ? el.innerText.trim() : null;
});

export const probe = {
  nom: "lohn-panne",
  braucht: "sitzung",
  origine: "R01 · A7 (LA PANNE)",
  konsoleErwartet: {
    muster: [/Failed to fetch/i, /ERR_INTERNET_DISCONNECTED/i, /hors ligne|mis en attente/i],
    warum: "A7 provoque elle-même une coupure réseau réelle : les lignes de console qu'elle écrit (échec réseau, mise en file) SONT la preuve du bord, pas un incident",
    hoechstens: 20,
  },
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    await o.attendre(3000);
    const surLaMaison = await page.evaluate(() => !document.querySelector("input[type=password]"));
    o.ok(surLaMaison, "le profil V10 arrive connecté (aucun formulaire de connexion)");
    if (!surLaMaison) return;

    // ============================================================
    //  1. EXPORT PENDANT UNE COUPURE
    // ============================================================
    let pret = await naviLohnAutomatischMonat(page, o);
    o.ok(pret, "l'écran Lohn-Monat (automatisch) se rend");
    if (pret) {
      await segment(page, o, "Lohn-Monat");
      const recapAvant = await liesModulRecap(page);
      o.mesure("a7_recap_avant_coupure", recapAvant);

      await page.setOfflineMode(true);
      await o.attendre(300);
      const clicOk = await page.evaluate(() => {
        const s = [...document.querySelectorAll("section.sec")].find((x) => /LOHN-MONAT — AUTOMATISCH/.test((x.querySelector(".sec-t") || {}).innerText || ""));
        if (!s) return false;
        const btn = [...s.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === "CSV");
        if (!btn) return false;
        btn.click();
        return true;
      });
      o.ok(clicOk, "le bouton CSV se clique alors que la page est HORS LIGNE (setOfflineMode)");
      await o.attendre(1500);
      const toasts = await liesToasts(page);
      o.mesure("a7_toasts_export_hors_ligne", toasts);
      o.ok(toasts.length > 0 && toasts.every((t) => !/err/.test(t.type)),
        `l'export CSV réussit malgré la coupure totale — un export est une LECTURE en mémoire (Blob local), aucun réseau requis — lu ${JSON.stringify(toasts)}`);
      const recapApres = await liesModulRecap(page);
      o.mesure("a7_recap_apres_export_hors_ligne", recapApres);
      o.ok(JSON.stringify(recapApres) === JSON.stringify(recapAvant),
        "le récapitulatif du mois est IDENTIQUE avant/après l'export hors ligne (un export n'écrit jamais)");
      await page.setOfflineMode(false);
      await o.attendre(500);
    }

    // ============================================================
    //  2. ÉCRITURE PENDANT UNE COUPURE RÉELLE, PUIS RETOUR SANS
    //     DOUBLE COMPTE
    // ============================================================
    const surStunden1 = await naviStundenloehne(page, o);
    o.ok(surStunden1, "la section STUNDENLÖHNE JE MITARBEITER se rend, avant la coupure");
    if (surStunden1) {
      const avant = await page.evaluate(lireGrundlohn, MA_OFFLINE);
      o.mesure("a7_grundlohn_avant", avant);
      o.ok(avant != null && avant !== "", `${MA_OFFLINE} existe et porte un Grundlohn dans STUNDENLÖHNE (lu: ${avant})`);
      if (avant != null && avant !== "") {
        const cible = String(Number(String(avant).replace(",", ".")) + 1);

        await page.setOfflineMode(true);
        await o.attendre(300);
        const ecrit = await ecrireGrundlohn(page, MA_OFFLINE, cible);
        o.mesure("a7_grundlohn_ecrit_hors_ligne", ecrit);
        o.ok(ecrit === cible, `le champ accepte la frappe pendant la coupure (lu: ${ecrit})`);
        await o.attendre(1800);

        const bandeauHorsLigne = await liesOfflineLeiste(page);
        o.mesure("a7_bandeau_hors_ligne", bandeauHorsLigne);
        o.ok(!!bandeauHorsLigne && /Kein Netz/.test(bandeauHorsLigne),
          `le bandeau dit HONNÊTEMENT la coupure pendant l'écriture (« Kein Netz ») — lu: ${JSON.stringify(bandeauHorsLigne)}`);
        o.ok(!!bandeauHorsLigne && /1\s*(Änderung wartet|Änderungen warten)/.test(bandeauHorsLigne),
          `UNE SEULE saisie en attente (une entrée par clé, jamais un journal) — lu: ${JSON.stringify(bandeauHorsLigne)}`);

        // ---------- RETOUR DE RÉSEAU ----------
        await page.setOfflineMode(false);
        let bandeauApres = await liesOfflineLeiste(page);
        for (let i = 0; i < 10 && bandeauApres && /Änderung/.test(bandeauApres); i++) {
          await o.attendre(800);
          bandeauApres = await liesOfflineLeiste(page);
        }
        o.mesure("a7_bandeau_apres_retour", bandeauApres);
        o.ok(!bandeauApres || !/Änderung/.test(bandeauApres),
          `le bandeau ne porte plus AUCUNE saisie en attente après le retour de réseau (envoi automatique) — lu: ${JSON.stringify(bandeauApres)}`);

        // Rechargement FRANC : preuve que le SERVEUR (pas le miroir local)
        // porte exactement la valeur écrite pendant la coupure — doctrine
        // TEST 53 / A2 (un mirroir périmé ne prouve rien).
        await page.reload({ waitUntil: "networkidle2" });
        await o.attendre(3000);
        const surProfilChoix = await page.evaluate(() => !document.querySelector(".side-nav"));
        if (surProfilChoix) { await klickText(page, "Lohn"); await o.attendre(1500); }
        const surStunden2 = await naviStundenloehne(page, o);
        o.ok(surStunden2, "après reload franc : STUNDENLÖHNE se retrouve (la session tient au rechargement)");
        if (surStunden2) {
          const apresReload = await page.evaluate(lireGrundlohn, MA_OFFLINE);
          o.mesure("a7_grundlohn_apres_retour_et_reload", apresReload);
          o.ok(apresReload === cible,
            `RETOUR DE RÉSEAU SANS DOUBLE COMPTE : le serveur porte EXACTEMENT ${cible} après reload franc (ni perdu à ${avant}, ni doublé/concaténé) — lu: ${apresReload}`);

          // ---------- SOL RENDU ----------
          await ecrireGrundlohn(page, MA_OFFLINE, avant);
          await o.attendre(2200);
          const restaure = await page.evaluate(lireGrundlohn, MA_OFFLINE);
          o.mesure("a7_grundlohn_restaure", restaure);
          o.ok(restaure === String(avant), `sol rendu : ${MA_OFFLINE} reprend son Grundlohn d'avant la sonde (lu: ${restaure})`);
        }
      }
    }

    await page.screenshot({ path: "v10-r01-a7-panne-reseau.jpeg", type: "jpeg", quality: 70 });

    // ============================================================
    //  3. ÉCRITURE PENDANT UN 401 — TENTÉE, NON CONCLUANTE CE TICK,
    //     VOLONTAIREMENT ABSENTE DE CETTE SONDE (voir BAUJOURNAL et
    //     DOSSIERS/R01.md § A7 pour le détail et la piste retenue).
    //
    //     Essayé en COPIE JETABLE du profil (jamais le profil PARTAGÉ :
    //     un vrai signOut local y bloquerait toute la campagne) avec une
    //     interception réseau qui répond 401/42501 aux seuls PATCH/POST
    //     `/rest/v1/app_state`. Résultat mesuré : la donnée se met bien
    //     en file (« 2 Änderungen warten »), mais AUCUNE déconnexion —
    //     parce que la copie porte un jeton d'AUTH toujours réellement
    //     valide, que `supabase-js` continue de rafraîchir en tâche de
    //     fond sans jamais consulter mon interception (qui ne vise que
    //     la table de données, pas `/auth/v1/*`). Ce n'est donc PAS un
    //     défaut observé — c'est une méthode de mesure qui ne reproduit
    //     pas le fait réel (n°339 avait invalidé le jeton de
    //     renouvellement lui-même, pas une seule table). Reproduire
    //     fidèlement exige soit d'attendre l'expiration naturelle du
    //     jeton, soit de corrompre le `refresh_token` stocké AVANT le
    //     rendu — les deux dépassent le geste d'un tick de mesure.
    // ============================================================
  },
};
