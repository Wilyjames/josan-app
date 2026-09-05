// ============================================================
//  05.09.2026 — S58 « Eine Rechnung, eine Baustelle » — PASSAGE DE
//  CONFIRMATION (voie2), apres le correctif du 05.09 (App.jsx : puce
//  `.k2-rechnr-doppelt` posee sur le champ meme, cf. S58.fix.json).
//
//  Le sol de la voie4 (P-KETTE-S58-BAHNHOF / -BRUECKE) est deja seme et
//  VISIBLE au Wochenplan (confirme par recon prealable) : cette sonde ne
//  le resème pas — semer deux fois avait produit une course (le clic sur
//  la carte fraiche du second Kasten arrivait avant que React ait fini
//  de refermer le premier, d'ou « carte absente » au lauf voie4 initial).
//  Elle rouvre directement les deux Kasten existants et pose la Rechnungs-
//  Nr. dans le detail OUVERT (le champ ne vit que sous #k2-detail).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const B1 = "P-KETTE-S58-BAHNHOF";
const B2 = "P-KETTE-S58-BRUECKE";
const RECHNR = "P-S58-CONFIRM-01";

async function profilWechseln(page, o, roleLabel) {
  const bascule = await klickText(page, "Profil wechseln");
  if (!bascule) return { ok: false, grund: "bouton « Profil wechseln » introuvable" };
  await o.attendre(1200);
  const clic = await klickText(page, roleLabel);
  if (!clic) return { ok: false, grund: `tuile « ${roleLabel} » absente` };
  await o.attendre(1500);
  return { ok: true };
}

async function kastenOeffnen(page, o, titre) {
  // 05.09, confirmation : `onOpen` vit sur `.wm-top` (l'entete de la carte),
  // pas sur `.wm-card` elle-meme — un `.click()` synthetique NE BOUILLONNE
  // PAS vers un descendant, seulement vers les ANCETRES. Cliquer la carte
  // entiere ne declenchait donc RIEN (rouge d'instrument mesure par recon2 :
  // .wm-top.click() ouvre #k2-detail, .wm-card.click() ne fait rien).
  const clic = await page.evaluate((titre) => {
    const carte = [...document.querySelectorAll(".wm-card")]
      .find((c) => ((c.querySelector(".wm-name") || {}).textContent || "").trim() === titre);
    if (!carte) return false;
    const top = carte.querySelector(".wm-top") || carte;
    top.scrollIntoView({ block: "center" });
    top.click();
    return true;
  }, titre);
  if (!clic) return false;
  await o.attendre(1500);
  // Rouge d'instrument n2 (recon2, 05.09) : le nom du Kasten vit dans la
  // VALEUR de l'input `.k2-name`, jamais comme texte simple — innerText ne le
  // voit pas (les inputs ne rendent pas leur value en texte). On lit la
  // valeur, pas le texte.
  return page.evaluate((titre) => {
    const d = document.getElementById("k2-detail");
    if (!d) return false;
    const nom = d.querySelector(".k2-name");
    return !!(nom && nom.value === titre);
  }, titre);
}

async function rechnrPosen(page, o, titre, nr) {
  const ouvert = await kastenOeffnen(page, o, titre);
  if (!ouvert) return { ok: false, grund: `Kasten « ${titre} » non rouvert (carte .wm-card absente ou detail non rendu)` };
  const pose = await page.evaluate((nr) => {
    const champ = document.querySelector("#k2-detail .k2-rechnr");
    if (!champ) return false;
    const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    s.call(champ, nr);
    champ.dispatchEvent(new Event("input", { bubbles: true }));
    champ.dispatchEvent(new Event("change", { bubbles: true }));
    champ.blur();
    return true;
  }, nr);
  if (!pose) return { ok: false, grund: "champ .k2-rechnr absent du detail ouvert" };
  await o.attendre(1400);
  const dit = await page.evaluate(() => {
    const p = document.querySelector("#k2-detail .k2-rechnr-doppelt");
    const champ = document.querySelector("#k2-detail .k2-rechnr");
    return { puce: p ? (p.innerText || "").trim() : null, valeur: champ ? champ.value : null };
  });
  // referme le detail avant le prochain geste (Zuklappen)
  await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Zuklappen/.test(x.innerText || "")); if (b) b.click(); });
  await o.attendre(700);
  return { ok: true, ...dit };
}

export const probe = {
  nom: "s58-confirm-voie2",
  braucht: "sitzung",
  origine: "S58.fix.json (05.09) — confirmation de la puce k2-rechnr-doppelt sur le champ meme de la saisie",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session arrivee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "role Administrator actif au depart");

    const roleEl = await profilWechseln(page, o, "Einsatzleitung");
    o.ok(roleEl.ok, `role « Einsatzleitung » actif${roleEl.ok ? "" : ` — ${roleEl.grund}`}`);
    if (!roleEl.ok) return;
    const nav = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(nav.ok, `ecran « PLANUNG > Wochenplan » atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
    if (!nav.ok) return;
    await o.attendre(1800);

    // Confirme d'abord que le sol existe reellement (pas de reconnaissance :
    // c'est l'acte de VERIFICATION, pas une supposition).
    const solLa = await page.evaluate(() => {
      const noms = [...document.querySelectorAll(".wm-card .wm-name")].map((e) => (e.textContent || "").trim());
      return { B1: noms.includes("P-KETTE-S58-BAHNHOF"), B2: noms.includes("P-KETTE-S58-BRUECKE"), total: noms.length };
    });
    o.mesure("s58c_sol_present", solLa);
    o.ok(solLa.B1 && solLa.B2, `les deux Kasten du sol S58 sont visibles au Wochenplan (${JSON.stringify(solLa)})`);
    if (!solLa.B1 || !solLa.B2) return;

    const pose1 = await rechnrPosen(page, o, B1, RECHNR);
    o.ok(pose1.ok, `Rechnungs-Nr. « ${RECHNR} » posee sur ${B1}${pose1.ok ? "" : ` — ECHEC : ${pose1.grund}`}`);
    const pose2 = await rechnrPosen(page, o, B2, RECHNR);
    o.ok(pose2.ok, `Rechnungs-Nr. « ${RECHNR} » posee sur ${B2}${pose2.ok ? "" : ` — ECHEC : ${pose2.grund}`}`);

    o.mesure("s58c_bord1_lecture", {
      apres_1re_pose: (pose1 && pose1.puce) || null,
      apres_2e_pose: (pose2 && pose2.puce) || null,
      valeur_2e_pose: (pose2 && pose2.valeur) || null,
      attendu: "la 2e pose fait apparaitre .k2-rechnr-doppelt nommant le 1er chantier, sans refuser la saisie",
    });
    o.ok(!!(pose2 && pose2.puce && pose2.puce.includes(B1)),
      `le Kasten ${B2} nomme ${B1} des la saisie (puce .k2-rechnr-doppelt)${pose2 && pose2.puce ? ` : « ${pose2.puce} »` : " — AUCUNE PUCE"}`);
    o.ok(!!(pose2 && pose2.valeur === RECHNR), `la saisie reste posee (pas de refus) : valeur lue « ${pose2 && pose2.valeur} »`);

    // Nettoyage : retire la Rechnungs-Nr. posee par CETTE sonde (residu propre
    // au scenario, cf. regle du lot) ; les deux Kasten eux-memes restent (sol
    // partage, balaye par reset-september).
    const nett1 = await rechnrPosen(page, o, B1, "");
    const nett2 = await rechnrPosen(page, o, B2, "");
    o.mesure("s58c_nettoyage_rechnr", { nett1: nett1 && nett1.valeur, nett2: nett2 && nett2.valeur });
  },
};
