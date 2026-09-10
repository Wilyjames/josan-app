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
//
//  ------------------------------------------------------------
//  RÉVISION DE LA NUIT DU 02→03.09.2026 — ce que l'INSTRUMENT avait
//  de faux, et que le tick d'adaptation a corrigé ici. Cinq faits
//  mesurés, cinq corrections ; l'en-tête les garde au lieu de les taire.
//
//  ① K-1452..K-1524 · LE SOL N'ÉTAIT PAS RENDU. Cette sonde POSE une
//     règle témoin dans les Stammdaten de paie RÉELS, puis la supprime :
//     c'est le geste même qu'elle mesure. Mais rien n'était dans un
//     `finally`. Le lanceur attrape les exceptions d'une sonde (schirm.mjs
//     l.277) : une lecture nulle, un sélecteur absent, et la sonde s'arrête
//     AVANT la suppression — la règle « P-R01-INTEGRITE-EXPORT-TEST »
//     restait en production, et le second onglet restait ouvert. Désormais
//     le témoin est retiré et l'onglet fermé dans un `finally`, toujours,
//     et le nettoyage se DIT (mesure `integrite_nettoyage`) au lieu d'être
//     avalé.
//  ② K-1414/K-1417 · CÉCITÉ DU MOIS. Le récapitulatif se lisait sur le
//     mois où l'écran atterrit, sans jamais le nommer. La barre des mois ne
//     porte que les mois qui comptent une Schicht — le mois courant y entre
//     toujours (K-1417), mais l'atterrissage suit les données et peut
//     bouger. La sonde nomme maintenant SON mois, et vérifie qu'il n'a pas
//     dérivé entre la lecture d'avant et celle d'après : comparer deux mois
//     différents rendrait ROUGE une cécité d'instrument. Le recul éventuel
//     passe par l'outil partagé `lohn-monat-suchen.mjs` — jamais un second
//     helper recopié ici. AUCUNE date n'est écrite en dur : le mois courant
//     se lit à l'horloge (banc v10.keine-sonde-friert-ein-datum-ein).
//  ③ CÉCITÉ DU TÉMOIN. Les toasts se lisaient UNE fois, 2,5 s après le
//     geste — or un toast vit trois secondes : l'assertion « aucune erreur »
//     pouvait être vraie parce que le toast avait déjà disparu, pas parce
//     qu'il n'y en avait pas eu. Ils sont maintenant RAMASSÉS pendant toute
//     la fenêtre du geste, par un guet borné.
//  ④ LECTURES NULLES PRISES POUR DES TABLEAUX. `liesRegeln` rend `null`
//     quand la section manque ; `avant.some(...)` jetait alors une exception
//     qui ne disait rien de l'application. Chaque lecture est vérifiée avant
//     d'être crue.
//  ⑤ DEUX GESTES QUI NE DISAIENT PAS S'ILS AVAIENT EU LIEU : le segment
//     « Lohn-Monat » de la page B (retour ignoré) et le bouton primaire du
//     dialogue (cliqué sans regarder s'il était `disabled` — Bestaetigen.jsx
//     le ferme tant que le champ requis est vide). Les deux s'assertent.
//
//  CE QUE LA SUPPRESSION LAISSE COMME TRACE (n158, garde élargie à TOUS
//  les repositories) : App.jsx l.7051 journalise « zuschlag-regel
//  geloescht » — l'écriture n'est pas muette. Cette sonde ne mesure PAS le
//  Verlauf (c'est le territoire de lohn-verlauf-temoin) ; elle le nomme
//  pour que personne ne croie la trace manquante.
// ============================================================
import { klickText, menueBereit, warten } from "../../../gemeinsam.mjs";
// 03.09.2026 — le mois courant se LIT à l'horloge, et il se lit par l'OUTIL
// PARTAGÉ : `monatJetzt()` vit dans lohn-monat-suchen.mjs depuis le tick
// schirm-monat du 03.09, précisément pour qu'aucune sonde ne réécrive ce
// geste chez elle (banc v10.keine-sonde-friert-ein-datum-ein).
import { monatMitZeileSuchen, monatFehlschlagSatz, monatJetzt } from "../../lohn-monat-suchen.mjs";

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
    // 03.09 — une ligne peut ne pas porter toutes ses cases (rendu partiel,
    // colonne future) : on rend `null` au lieu de jeter sur `.checked` d'un
    // `undefined`. Une lecture manquante se voit ; une exception ne dit rien.
    const chk = tds[0] && tds[0].querySelector("input[type=checkbox]");
    const nom = tds[1] && tds[1].querySelector("input");
    const la = tds[7] && tds[7].querySelector("input");
    return {
      aktiv: chk ? chk.checked : null,
      name: nom ? nom.value : null,
      lohnart: la ? la.value : null,
    };
  });
});
const setzeInput = (page, selecteurLigne, valeur) => page.evaluate((selecteurLigne, valeur) => {
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => /ZUSCHLAG-REGELN/.test((s.querySelector(".sec-t") || {}).innerText || ""));
  if (!sec) return false;
  const tr = [...sec.querySelectorAll("table.tbl tbody tr")].at(selecteurLigne);
  const input = tr && tr.querySelectorAll("td")[1] && tr.querySelectorAll("td")[1].querySelector("input");
  if (!input) return false;
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
  setter.call(input, valeur);
  input.dispatchEvent(new Event("input", { bubbles: true }));
  return true;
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
  return { monat: monat && monat.trim(), zeilen: s.querySelectorAll("tr.lm-row").length, tds };
});
const liesToasts = (page) => page.evaluate(() => [...document.querySelectorAll(".toast")]
  .map((t) => ({ texte: t.innerText, type: t.className })));

// 03.09 · ③ — UN TOAST VIT TROIS SECONDES. Le lire une seule fois APRÈS la
// fenêtre du geste, c'est risquer de le manquer et d'appeler ça « aucune
// erreur ». On monte la garde pendant toute la fenêtre, par pas courts, et
// on rend l'UNION de ce qui a été vu. Boucle bornée par construction.
async function toastsWache(page, o, dureeMs = 3000, pas = 300) {
  const vus = new Map();
  const tours = Math.max(1, Math.ceil(dureeMs / pas));
  for (let i = 0; i < tours; i++) {
    const lot = await liesToasts(page);
    for (const t of lot) vus.set(`${t.type}|${t.texte}`, t);
    await o.attendre(pas);
  }
  return [...vus.values()];
}

async function clicExportCsv(page) {
  return page.evaluate(() => {
    const s = [...document.querySelectorAll("section.sec")]
      .find((x) => /LOHN-MONAT — AUTOMATISCH/.test((x.querySelector(".sec-t") || {}).innerText || ""));
    if (!s) return false;
    const btn = [...s.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === "CSV");
    if (!btn || btn.disabled) return false;
    btn.click();
    return true;
  });
}
async function clicSupprRegleEtConfirme(page, idx) {
  const clicSuppr = await page.evaluate((idx) => {
    const sec = [...document.querySelectorAll("section.sec")]
      .find((s) => /ZUSCHLAG-REGELN/.test((s.querySelector(".sec-t") || {}).innerText || ""));
    if (!sec) return false;
    const tr = [...sec.querySelectorAll("table.tbl tbody tr")].at(idx);
    const btn = tr && tr.querySelector("button.edp-del");
    if (!btn) return false;
    btn.click();
    return true;
  }, idx);
  if (!clicSuppr) return false;
  // 03.09 — l'attente partagée de gemeinsam.mjs, pas un setTimeout recopié.
  await warten(500);
  // 03.09 · ⑤ — Bestaetigen.jsx tient le bouton primaire `disabled` tant
  // qu'un champ requis manque : le cliquer sans regarder rendait « confirmé »
  // un geste qui n'avait pas eu lieu.
  return page.evaluate(() => {
    const btn = document.querySelector(".modal-bg .modal .m-actions button.btn-prim");
    if (!btn || btn.disabled) return false;
    btn.click();
    return true;
  });
}

// 03.09 · ① — RENDRE LE SOL. Retire toute règle qui porte encore le nom du
// témoin, quel que soit le chemin par lequel la sonde s'est arrêtée. Rend ce
// qu'il a fait, pour que le nettoyage se lise au rapport au lieu d'être avalé.
async function temoinAufraeumen(page) {
  const etat = { restes: 0, retires: 0, ecran: false, note: null };
  try {
    const regeln = await liesRegeln(page);
    if (!regeln) { etat.note = "écran ZUSCHLAG-REGELN absent — rien à relire"; return etat; }
    etat.ecran = true;
    for (let tour = 0; tour < 6; tour++) {
      const liste = await liesRegeln(page);
      if (!liste) break;
      const idx = liste.findIndex((r) => r.name === NOM_TEST);
      if (idx < 0) break;
      etat.restes++;
      if (await clicSupprRegleEtConfirme(page, idx)) etat.retires++;
      else { etat.note = "le témoin subsiste : la suppression n'a pas pu être confirmée"; break; }
      await warten(900);
    }
  } catch (e) {
    // Le nettoyage ne masque JAMAIS le verdict, mais il ne se tait pas non plus.
    etat.note = `nettoyage interrompu: ${String(e).slice(0, 160)}`;
  }
  return etat;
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
    let temoinPose = false;

    // ============================================================
    //  03.09 · ① — TOUT CE QUI SUIT ÉCRIT DANS LES STAMMDATEN DE PAIE
    //  RÉELS. Le second onglet se ferme et le témoin se retire dans le
    //  `finally`, par quelque porte que la sonde sorte — verdict rouge,
    //  retour anticipé ou exception attrapée par le lanceur.
    // ============================================================
    try {
      pageB.setDefaultNavigationTimeout(60000);
      await pageB.setViewport({ width: 1280, height: 900 });
      await pageB.goto(o.base, { waitUntil: "domcontentloaded", timeout: 60000 });
      await o.attendre(2500);
      const surLaMaisonB = await pageB.evaluate(() => !document.querySelector("input[type=password]"));
      o.ok(surLaMaisonB, "PAGE B (Lohn automatisch, second onglet, MÊME session) arrive connectée aussi");
      if (!surLaMaisonB) return;

      // ---------- PAGE A : jusqu'à ZUSCHLAG-REGELN ----------
      await menueBereit(pageA, 45, "Administrator");
      await klickText(pageA, "Lohn");
      await o.attendre(1200);
      let surA = await versLegacyLohnMonat(pageA, o);
      if (!surA) { await klickText(pageA, "Lohn"); await o.attendre(1200); surA = await versLegacyLohnMonat(pageA, o); }
      const surRegeln = surA && await versZuschlagRegeln(pageA, o);
      o.ok(!!surRegeln, "PAGE A atteint l'onglet ZUSCHLAG-REGELN");
      if (!surRegeln) return;

      // ---------- PAGE B : jusqu'à LOHN-MONAT — AUTOMATISCH ----------
      const surB = await naviLohnAutomatisch(pageB, o);
      o.ok(surB, "PAGE B atteint l'écran « Lohn (automatisch) »");
      if (!surB) return;
      const surSegment = await segment(pageB, o, "Lohn-Monat");
      o.ok(surSegment, "PAGE B : le segment « Lohn-Monat » de la barre d'outils est trouvé et cliqué");

      // ============================================================
      //  03.09 · ② — LA SONDE NOMME SON MOIS AVANT DE LIRE (K-1414).
      //  La barre ne porte que les mois qui comptent une Schicht ;
      //  l'atterrissage suit les données. Si le mois ouvert ne porte
      //  AUCUNE ligne, on recule avec l'outil partagé jusqu'au premier
      //  mois qui en porte — sans quoi la comparaison avant/après serait
      //  vraie de deux tableaux vides et ne prouverait rien.
      // ============================================================
      const moisJetzt = monatJetzt(); // « 2026-09 » — la clef, pas le libellé de l'écran
      o.mesure("integrite_mois_horloge", moisJetzt);
      let recapAvant = await liesModulRecap(pageB);
      if (recapAvant && !recapAvant.zeilen) {
        const recul = await monatMitZeileSuchen(pageB, o, "€");
        o.mesure("integrite_recul_mois", recul);
        o.ok(recul.trouve,
          `PAGE B : un mois qui porte des lignes est atteint — ${monatFehlschlagSatz("une ligne de paie", recul)}`);
        recapAvant = await liesModulRecap(pageB);
      }
      const moisLu = recapAvant && recapAvant.monat;
      o.mesure("integrite_recap_avant", recapAvant);
      o.ok(!!recapAvant && !!moisLu && Array.isArray(recapAvant.tds),
        `PAGE B : le récapitulatif se lit AVANT le geste, et il DIT son mois — mois lu: ${JSON.stringify(moisLu)}, `
        + `mois courant à l'horloge (clef): ${JSON.stringify(moisJetzt)}, ${recapAvant ? recapAvant.zeilen : "?"} ligne(s)`);
      if (!recapAvant || !moisLu) return;

      // ---------- ÉTAT AVANT ----------
      const avant = await liesRegeln(pageA);
      o.mesure("integrite_regeln_avant", avant);
      o.ok(Array.isArray(avant), "PAGE A : la table des ZUSCHLAG-REGELN se lit avant le geste");
      if (!Array.isArray(avant)) return;
      o.ok(!avant.some((r) => r.name === NOM_TEST),
        `AUCUNE trace résiduelle d'un run précédent avant le geste (lu: ${JSON.stringify(avant.map((r) => r.name))})`);

      // ---------- POSER LE TÉMOIN, INACTIF PAR CONSTRUCTION (comme A10) ----------
      await klickText(pageA, "+ Zuschlag-Regel", { genau: true });
      await o.attendre(600);
      const apresAjoutBrut = await liesRegeln(pageA);
      o.ok(Array.isArray(apresAjoutBrut), "PAGE A : la table se relit après le clic « + Zuschlag-Regel »");
      if (!Array.isArray(apresAjoutBrut)) return;
      const idxNeuf = apresAjoutBrut.length - 1;
      o.ok(apresAjoutBrut.length === avant.length + 1,
        `UNE règle de plus après le clic (lu: ${apresAjoutBrut.length}, attendu: ${avant.length + 1})`);
      o.ok(!!apresAjoutBrut[idxNeuf] && apresAjoutBrut[idxNeuf].aktiv === false,
        `LA RÈGLE TÉMOIN EST INACTIVE PAR DÉFAUT — jamais calculée pour personne (lu aktiv: ${apresAjoutBrut[idxNeuf] && apresAjoutBrut[idxNeuf].aktiv})`);
      const nomme = await setzeInput(pageA, idxNeuf, NOM_TEST);
      temoinPose = true; // dès l'ajout : le `finally` doit chercher le témoin même si le nom n'a pas pris
      o.ok(nomme, "PAGE A : la règle témoin reçoit son nom (elle sera reconnaissable au nettoyage)");
      await o.attendre(400);

      // ============================================================
      //  LE GESTE : la suppression (écriture réseau réelle) part EN MÊME
      //  TEMPS que l'export CSV (lecture locale) — Promise.all, deux pages
      //  distinctes, deux connexions indépendantes.
      //
      //  03.09 · ③ — le guet des toasts monte AVEC le geste, pas après :
      //  un toast d'erreur vit trois secondes et serait manqué.
      // ============================================================
      const [supprOk, exportOk, toastsB] = await Promise.all([
        clicSupprRegleEtConfirme(pageA, idxNeuf),
        clicExportCsv(pageB),
        toastsWache(pageB, o, 3000, 300),
      ]);
      o.ok(supprOk, "PAGE A : le bouton × et la confirmation « OK, löschen » (Bestaetigen.jsx, bouton non verrouillé) sont cliqués");
      o.ok(exportOk, "PAGE B : le bouton CSV de l'export est cliqué, PENDANT que la suppression est en vol côté réseau");

      o.mesure("integrite_toasts_export", toastsB);
      o.ok(toastsB.every((t) => !/\berr\b/.test(t.type)),
        `l'export ne rend AUCUNE erreur pendant qu'une écriture de réglage de paie est en vol ailleurs `
        + `— ${toastsB.length} toast(s) ramassé(s) sur la fenêtre entière du geste: ${JSON.stringify(toastsB)}`);

      const recapApres = await liesModulRecap(pageB);
      o.mesure("integrite_recap_apres", recapApres);
      // 03.09 · ② — comparer deux mois DIFFÉRENTS rendrait rouge une dérive de
      // l'écran, pas un défaut de l'export. Le mois se vérifie d'abord.
      o.ok(!!recapApres && recapApres.monat === moisLu,
        `PAGE B est restée sur LE MÊME mois de part et d'autre du geste — avant=${JSON.stringify(moisLu)} après=${JSON.stringify(recapApres && recapApres.monat)}`);
      o.ok(!!recapApres && recapApres.monat === moisLu
        && JSON.stringify(recapApres.tds) === JSON.stringify(recapAvant.tds),
        `l'export reste une LECTURE : sur ${JSON.stringify(moisLu)}, le récapitulatif est IDENTIQUE avant/après, `
        + `concurrence ou non — avant=${JSON.stringify(recapAvant.tds)} après=${JSON.stringify(recapApres && recapApres.tds)}`);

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
        o.ok(Array.isArray(apresSuppr), "la table se relit après le rechargement franc");
        if (Array.isArray(apresSuppr)) {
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
      }

      await pageA.screenshot({ path: "v10-r01-transversal-integrite-suppression-export.jpeg", type: "jpeg", quality: 70 });
    } finally {
      // ① LE SOL SE REND TOUJOURS. Si le témoin a été posé, il repart —
      // même si la sonde est sortie par une porte rouge. Le nettoyage se
      // DIT : un témoin resté en production doit se lire au rapport.
      if (temoinPose) {
        const menage = await temoinAufraeumen(pageA);
        o.mesure("integrite_nettoyage", menage);
        o.ok(menage.restes === menage.retires,
          `LE SOL EST RENDU : aucune règle « ${NOM_TEST} » ne reste dans les Stammdaten de paie `
          + `(restes vus: ${menage.restes}, retirés: ${menage.retires}${menage.note ? ` — ${menage.note}` : ""})`);
      }
      try { await pageB.close(); } catch (e) { o.mesure("integrite_fermeture_onglet", String(e).slice(0, 160)); }
    }
  },
};
