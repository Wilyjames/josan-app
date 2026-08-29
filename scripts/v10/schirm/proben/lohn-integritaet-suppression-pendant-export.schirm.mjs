// ============================================================
//  SCHIRM · R01 · IV. LE TRANSVERSAL DU LIEU (INTÉGRITÉ) — DOSSIERS/R01.md,
//  verbatim : « Intégrité : supprimer une règle pendant qu'un export
//  tourne ; la cascade règle vers mois figés (identité). »
//
//  LA SECONDE MOITIÉ (cascade règle vers mois figés) est DÉJÀ close par
//  A10 (lohn-a10-zuschlagregel-loeschen.schirm.mjs, identité du n°292).
//  CETTE SONDE ferme la PREMIÈRE MOITIÉ, seule restante du transversal du
//  lieu qui ne demande PAS deux sessions authentifiées distinctes.
//
//  POURQUOI DEUX ONGLETS, MÊME TECHNIQUE QUE lohn-transversal-konkurrenz
//  (n°307) : les deux gestes vivent sur DEUX écrans différents de l'app
//  (Zuschläge & Feiertage pour la suppression, Lohn (automatisch) pour
//  l'export CSV) — un seul onglet ne peut montrer les deux à la fois.
//  Le code (A7, n°384) a déjà établi que l'export CSV est un Blob LOCAL,
//  synchrone, SANS réseau — mais la SUPPRESSION, elle, écrit réellement
//  (stammdatenSchreiben, comme tout réglage de paie). La fenêtre de
//  concurrence réelle est donc celle-ci : l'écriture réseau de la
//  suppression EN VOL pendant que l'export (lecture locale instantanée)
//  se déclenche sur l'autre onglet — pas l'inverse.
//
//  CE QUI EST PROUVÉ, PAS SUPPOSÉ : (1) l'export part sans erreur même
//  si une écriture de réglage de paie est en vol ailleurs ; (2) après
//  règlement des deux, le compte de règles revient exactement à avant
//  (la suppression a tenu) ; (3) l'identité du n°292 tient MÊME sous
//  cette concurrence : aucun survivant ne change de numéro de Lohnart.
// ============================================================
import { klickText, menueBereit } from "../../gemeinsam.mjs";

const NOM_TEST = "P-R01-INTEGRITE-EXPORT-TEST";

async function versLegacyLohnMonat(page, o) {
  const ok = await page.evaluate(() => {
    const btn = [...document.querySelectorAll(".side-nav .side-grp-items button")]
      .find((b) => (b.innerText || "").trim() === "Lohn-Monat");
    if (!btn) return false;
    btn.click();
    return true;
  });
  if (!ok) return false;
  let sur = false;
  for (let i = 0; i < 10 && !sur; i++) {
    await o.attendre(600);
    sur = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
      .some((s) => /LOHN-GRUNDLAGE/.test((s.querySelector(".sec-t") || {}).innerText || "")));
  }
  return sur;
}
async function versZuschlagRegeln(page, o) {
  await klickText(page, "Zuschläge & Feiertage", { genau: true });
  let sur = false;
  for (let i = 0; i < 10 && !sur; i++) {
    await o.attendre(500);
    sur = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
      .some((s) => /ZUSCHLAG-REGELN/.test((s.querySelector(".sec-t") || {}).innerText || "")));
  }
  return sur;
}
const liesRegeln = (page) => page.evaluate(() => {
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => /ZUSCHLAG-REGELN/.test((s.querySelector(".sec-t") || {}).innerText || ""));
  if (!sec) return null;
  return [...sec.querySelectorAll("table.tbl tbody tr")].map((tr) => {
    const tds = [...tr.querySelectorAll("td")];
    return {
      aktiv: tds[0].querySelector("input[type=checkbox]").checked,
      name: tds[1].querySelector("input").value,
      lohnart: tds[7].querySelector("input").value,
    };
  });
});
const setzeInput = (page, selecteurLigne, valeur) => page.evaluate((selecteurLigne, valeur) => {
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => /ZUSCHLAG-REGELN/.test((s.querySelector(".sec-t") || {}).innerText || ""));
  const tr = [...sec.querySelectorAll("table.tbl tbody tr")].at(selecteurLigne);
  const input = tr.querySelectorAll("td")[1].querySelector("input");
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
  setter.call(input, valeur);
  input.dispatchEvent(new Event("input", { bubbles: true }));
}, selecteurLigne, valeur);

async function naviLohnAutomatisch(page, o) {
  const geste = async () => {
    await klickText(page, "Lohn");
    await o.attendre(1200);
    await klickText(page, "Lohn (automatisch)", { genau: true });
    let ok = false;
    for (let i = 0; i < 10 && !ok; i++) {
      await o.attendre(600);
      ok = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
        .some((s) => /LOHN-MONAT — AUTOMATISCH/.test((s.querySelector(".sec-t") || {}).innerText || "")));
    }
    return ok;
  };
  let pret = await geste();
  if (!pret) pret = await geste();
  return pret;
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
const liesModulRecap = (page) => page.evaluate(() => {
  const s = [...document.querySelectorAll("section.sec")].find((x) => /LOHN-MONAT — AUTOMATISCH/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return null;
  const monat = (s.querySelector(".mp-l") || {}).innerText || null;
  const sum = s.querySelector("tr.st-sum");
  const tds = sum ? [...sum.querySelectorAll("td")].map((td) => td.innerText.trim()) : null;
  return { monat, tds };
});
const liesToasts = (page) => page.evaluate(() => [...document.querySelectorAll(".toast")]
  .map((t) => ({ texte: t.innerText, type: t.className })));

async function clicExportCsv(page) {
  return page.evaluate(() => {
    const s = [...document.querySelectorAll("section.sec")]
      .find((x) => /LOHN-MONAT — AUTOMATISCH/.test((x.querySelector(".sec-t") || {}).innerText || ""));
    if (!s) return false;
    const btn = [...s.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === "CSV");
    if (!btn) return false;
    btn.click();
    return true;
  });
}
async function clicSupprRegleEtConfirme(page, idx) {
  const clicSuppr = await page.evaluate((idx) => {
    const sec = [...document.querySelectorAll("section.sec")]
      .find((s) => /ZUSCHLAG-REGELN/.test((s.querySelector(".sec-t") || {}).innerText || ""));
    const tr = [...sec.querySelectorAll("table.tbl tbody tr")].at(idx);
    const btn = tr.querySelector("button.edp-del");
    if (!btn) return false;
    btn.click();
    return true;
  }, idx);
  if (!clicSuppr) return false;
  await new Promise((r) => setTimeout(r, 500));
  return page.evaluate(() => {
    const btn = document.querySelector(".modal-bg .modal .m-actions button.btn-prim");
    if (!btn) return false;
    btn.click();
    return true;
  });
}

export const probe = {
  nom: "lohn-integritaet-suppression-pendant-export",
  braucht: "sitzung",
  origine: "R01 · IV. LE TRANSVERSAL DU LIEU (intégrité : supprimer une règle pendant qu'un export tourne)",
  joue: async (page, o) => {
    const pageA = page;
    pageA.setDefaultNavigationTimeout(60000);
    await pageA.goto(o.base, { waitUntil: "domcontentloaded", timeout: 60000 });
    await o.attendre(2500);
    const surLaMaisonA = await pageA.evaluate(() => !document.querySelector("input[type=password]"));
    o.ok(surLaMaisonA, "PAGE A (Zuschläge & Feiertage) arrive connectée (aucun formulaire de connexion)");
    if (!surLaMaisonA) return;

    const pageB = await pageA.browser().newPage();
    pageB.setDefaultNavigationTimeout(60000);
    await pageB.setViewport({ width: 1280, height: 900 });
    await pageB.goto(o.base, { waitUntil: "domcontentloaded", timeout: 60000 });
    await o.attendre(2500);
    const surLaMaisonB = await pageB.evaluate(() => !document.querySelector("input[type=password]"));
    o.ok(surLaMaisonB, "PAGE B (Lohn automatisch, second onglet, MÊME session) arrive connectée aussi");
    if (!surLaMaisonB) { await pageB.close(); return; }

    // ---------- PAGE A : jusqu'à ZUSCHLAG-REGELN ----------
    await menueBereit(pageA, 45, "Administrator");
    await klickText(pageA, "Lohn");
    await o.attendre(1200);
    let surA = await versLegacyLohnMonat(pageA, o);
    if (!surA) { await klickText(pageA, "Lohn"); await o.attendre(1200); surA = await versLegacyLohnMonat(pageA, o); }
    const surRegeln = surA && await versZuschlagRegeln(pageA, o);
    o.ok(!!surRegeln, "PAGE A atteint l'onglet ZUSCHLAG-REGELN");
    if (!surRegeln) { await pageB.close(); return; }

    // ---------- PAGE B : jusqu'à LOHN-MONAT — AUTOMATISCH ----------
    const surB = await naviLohnAutomatisch(pageB, o);
    o.ok(surB, "PAGE B atteint l'écran « Lohn (automatisch) »");
    if (!surB) { await pageB.close(); return; }
    await segment(pageB, o, "Lohn-Monat");

    // ---------- ÉTAT AVANT ----------
    const avant = await liesRegeln(pageA);
    o.mesure("integrite_regeln_avant", avant);
    o.ok(!avant.some((r) => r.name === NOM_TEST),
      `AUCUNE trace résiduelle d'un run précédent avant le geste (lu: ${JSON.stringify(avant.map((r) => r.name))})`);

    const recapAvant = await liesModulRecap(pageB);
    o.mesure("integrite_recap_avant", recapAvant);
    o.ok(!!recapAvant && Array.isArray(recapAvant.tds), "PAGE B : le récapitulatif du mois se lit avant le geste");

    // ---------- POSER LE TÉMOIN, INACTIF PAR CONSTRUCTION (comme A10) ----------
    await klickText(pageA, "+ Zuschlag-Regel", { genau: true });
    await o.attendre(600);
    const apresAjoutBrut = await liesRegeln(pageA);
    const idxNeuf = apresAjoutBrut.length - 1;
    o.ok(apresAjoutBrut.length === avant.length + 1,
      `UNE règle de plus après le clic (lu: ${apresAjoutBrut.length}, attendu: ${avant.length + 1})`);
    o.ok(apresAjoutBrut[idxNeuf] && apresAjoutBrut[idxNeuf].aktiv === false,
      `LA RÈGLE TÉMOIN EST INACTIVE PAR DÉFAUT — jamais calculée pour personne (lu aktiv: ${apresAjoutBrut[idxNeuf] && apresAjoutBrut[idxNeuf].aktiv})`);
    await setzeInput(pageA, idxNeuf, NOM_TEST);
    await o.attendre(400);

    // ============================================================
    //  LE GESTE : la suppression (écriture réseau réelle) part EN MÊME
    //  TEMPS que l'export CSV (lecture locale) — Promise.all, deux pages
    //  distinctes, deux connexions indépendantes.
    // ============================================================
    const [supprOk, exportOk] = await Promise.all([
      clicSupprRegleEtConfirme(pageA, idxNeuf),
      clicExportCsv(pageB),
    ]);
    o.ok(supprOk, "PAGE A : le bouton × et la confirmation « OK, löschen » sont cliqués");
    o.ok(exportOk, "PAGE B : le bouton CSV de l'export est cliqué, PENDANT que la suppression est en vol côté réseau");

    await o.attendre(2500);

    const toastsB = await liesToasts(pageB);
    o.mesure("integrite_toasts_export", toastsB);
    o.ok(toastsB.every((t) => !/err/.test(t.type)),
      `l'export ne rend AUCUNE erreur pendant qu'une écriture de réglage de paie est en vol ailleurs — lu ${JSON.stringify(toastsB)}`);

    const recapApres = await liesModulRecap(pageB);
    o.mesure("integrite_recap_apres", recapApres);
    o.ok(!!recapApres && !!recapAvant && JSON.stringify(recapApres.tds) === JSON.stringify(recapAvant.tds),
      `l'export reste une LECTURE : le récapitulatif du mois est IDENTIQUE avant/après, concurrence ou non — avant=${JSON.stringify(recapAvant && recapAvant.tds)} après=${JSON.stringify(recapApres && recapApres.tds)}`);

    // ---------- RECHARGEMENT FRANC (doctrine TEST53/A2/n307) ----------
    await pageA.reload({ waitUntil: "domcontentloaded", timeout: 60000 });
    await o.attendre(2500);
    await menueBereit(pageA, 45, "Administrator");
    await klickText(pageA, "Lohn");
    await o.attendre(1200);
    let surVerif = await versLegacyLohnMonat(pageA, o);
    if (!surVerif) { await klickText(pageA, "Lohn"); await o.attendre(1200); surVerif = await versLegacyLohnMonat(pageA, o); }
    const surRegelnVerif = surVerif && await versZuschlagRegeln(pageA, o);
    o.ok(surRegelnVerif, "après rechargement franc, ZUSCHLAG-REGELN se retrouve pour lire la vérité serveur");

    if (surRegelnVerif) {
      const apresSuppr = await liesRegeln(pageA);
      o.mesure("integrite_regeln_apres_suppression", apresSuppr);
      o.ok(apresSuppr.length === avant.length,
        `LA SUPPRESSION A TENU MALGRÉ LA CONCURRENCE : le compte de règles revient exactement à avant (lu: ${apresSuppr.length}, attendu: ${avant.length})`);
      o.ok(!apresSuppr.some((r) => r.name === NOM_TEST), "la règle témoin a disparu de l'écran, y compris après rechargement");
      const survivantsIdentiques = avant.every((r, i) =>
        apresSuppr[i] && apresSuppr[i].name === r.name && apresSuppr[i].lohnart === r.lohnart);
      o.ok(survivantsIdentiques,
        `L'IDENTITÉ DU N°292 TIENT MÊME SOUS CETTE CONCURRENCE — aucun survivant ne change de numéro de Lohnart `
        + `(avant: ${JSON.stringify(avant.map((r) => [r.name, r.lohnart]))}, `
        + `après: ${JSON.stringify(apresSuppr.map((r) => [r.name, r.lohnart]))})`);
    }

    await pageA.screenshot({ path: "v10-r01-transversal-integrite-suppression-export.jpeg", type: "jpeg", quality: 70 });
    await pageB.close();
  },
};
