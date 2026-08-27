// ============================================================
//  SCHIRM · R01, RUBRIQUE A5 (LES BORDS) — dernier bord en réserve :
//  « casse des décimales à la saisie des taux » (KAMPAGNE-STAND.json,
//  A5, note du tick précédent : « les inputs de taux sont type=number :
//  la casse virgule/point est une contrainte du navigateur, pas de
//  l'app — à rejouer si un Revier futur y revient avec un intercepteur
//  dédié »). Cette sonde est cet intercepteur : elle TAPE au clavier
//  (page.type, événements clavier réels passés par le filtre natif de
//  l'input, PAS un setter JS qui contournerait ce filtre — c'est
//  précisément ce filtre qui décide si la virgule survit) au lieu de
//  poser une valeur par programme, seule façon de savoir ce qu'un
//  salarié allemand qui tape « 12,5 » obtient réellement à l'écran.
//
//  CE QUE CETTE SONDE PROUVE : sur P-R01-GERING36, code 150 (SA — jamais
//  touché par un semis antérieur : 325/375 sur d'autres comptes, 100
//  sur WERKSTUDENT), un champ vidé puis tapé au clavier avec « 12,5 »
//  donne QUOI dans .value — 12.5 (virgule convertie), "125" (virgule
//  avalée, les deux chiffres du reste concaténés — SILENCIEUSEMENT
//  100x le taux voulu, le bord dangereux), ou "12" (la frappe s'arrête
//  net à la virgule, le reste perdu) — puis si le calcul de paie
//  (placeholder du champ Zusatz voisin, rateFor) reflète la valeur
//  RÉELLEMENT écrite, jamais une valeur supposée.
//
//  RÉ-EXÉCUTION (Wortlaut 174+175, doctrine TEST 43) : la sonde LIT
//  l'état avant de poser, jamais ne suppose un champ vierge.
// ============================================================
import { klickText } from "../../gemeinsam.mjs";

const MA = "P-R01-GERING36";
const CODE = "150";

async function versStundenloehne(page, o) {
  const geste = async () => {
    await klickText(page, "Lohn");
    await o.attendre(1200);
    await klickText(page, "Stundenlöhne", { genau: true });
    let ok = false;
    for (let i = 0; i < 8 && !ok; i++) {
      await o.attendre(700);
      ok = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
        .some((s) => /STUNDENLÖHNE.*JE MITARBEITER/.test((s.querySelector(".sec-t") || {}).innerText || "")));
    }
    return ok;
  };
  let pret = await geste();
  if (!pret) pret = await geste();
  return pret;
}

const trouveLigne = (page, ma) => page.evaluate((ma) => {
  const secS = [...document.querySelectorAll("section.sec")]
    .find((s) => /STUNDENLÖHNE.*JE MITARBEITER/.test((s.querySelector(".sec-t") || {}).innerText || ""));
  const tr = [...secS.querySelectorAll("tbody tr")].find((r) => (r.querySelector("td.b") || {}).innerText.startsWith(ma));
  return !!tr;
}, ma);

const lireCellule = (page, ma, code) => page.evaluate((ma, code) => {
  const secS = [...document.querySelectorAll("section.sec")]
    .find((s) => /STUNDENLÖHNE.*JE MITARBEITER/.test((s.querySelector(".sec-t") || {}).innerText || ""));
  const headCodes = [...secS.querySelectorAll("thead th")].slice(4).map((th) => th.innerText.trim().split("\n")[0]);
  const idx = headCodes.indexOf(code);
  const tr = [...secS.querySelectorAll("tbody tr")].find((r) => (r.querySelector("td.b") || {}).innerText.startsWith(ma));
  const std = tr ? tr.querySelectorAll("td")[3].querySelector("input").value : null;
  const cell = tr ? tr.querySelectorAll("td")[4 + idx].querySelector("input") : null;
  return { idx, std, valeur: cell ? cell.value : null, placeholder: cell ? cell.placeholder : null, title: cell ? cell.title : null };
}, ma, code);

async function selecteurDeLaCellule(page, ma, code) {
  return page.evaluate((ma, code) => {
    const secS = [...document.querySelectorAll("section.sec")]
      .find((s) => /STUNDENLÖHNE.*JE MITARBEITER/.test((s.querySelector(".sec-t") || {}).innerText || ""));
    const headCodes = [...secS.querySelectorAll("thead th")].slice(4).map((th) => th.innerText.trim().split("\n")[0]);
    const idx = headCodes.indexOf(code);
    const trs = [...secS.querySelectorAll("tbody tr")];
    const trIdx = trs.findIndex((r) => (r.querySelector("td.b") || {}).innerText.startsWith(ma));
    if (trIdx < 0 || idx < 0) return null;
    // pose un marqueur temporaire pour re-trouver la cellule via un sélecteur stable
    const cell = trs[trIdx].querySelectorAll("td")[4 + idx].querySelector("input");
    cell.setAttribute("data-sonde-taux-virgule", "1");
    return true;
  }, ma, code).then((ok) => ok ? 'input[data-sonde-taux-virgule="1"]' : null);
}

export const probe = {
  nom: "lohn-bord-taux-virgule",
  braucht: "sitzung",
  origine: "R01 · A5 (LES BORDS)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    await o.attendre(3000);
    const surLaMaison = await page.evaluate(() => !document.querySelector("input[type=password]"));
    o.ok(surLaMaison, "le profil V10 arrive connecté (aucun formulaire de connexion)");
    if (!surLaMaison) return;

    const pret = await versStundenloehne(page, o);
    o.ok(pret, "la section STUNDENLÖHNE JE MITARBEITER & FUNKTION est rendue");
    if (!pret) return;

    const ligneTrouvee = await trouveLigne(page, MA);
    o.ok(ligneTrouvee, `${MA} porte une ligne dans le tableau`);
    if (!ligneTrouvee) return;

    const avant = await lireCellule(page, MA, CODE);
    o.mesure("taux_virgule_avant", avant);
    o.ok(avant.idx >= 0, `le code ${CODE} existe dans l'en-tête`);
    if (avant.idx < 0) return;

    const selecteur = await selecteurDeLaCellule(page, MA, CODE);
    o.ok(!!selecteur, "la cellule cible est repérée pour la frappe clavier");
    if (!selecteur) return;

    // Vide le champ puis TAPE "12,5" au clavier — véritables événements
    // clavier, filtrés par le navigateur comme le serait la frappe d'un
    // salarié réel. Aucun setter JS ici : c'est tout l'intérêt du test.
    // Vidage par Ctrl+A puis Delete (pas un simple Backspace après un
    // triple-clic : sur ce champ contrôlé React, l'écart entre le clic et
    // la frappe suivante laisse parfois le re-rendu perdre la sélection
    // avant que Backspace n'agisse — Ctrl+A la restaure juste avant Delete).
    await page.click(selecteur);
    await page.keyboard.down("Control");
    await page.keyboard.press("KeyA");
    await page.keyboard.up("Control");
    await page.keyboard.press("Delete");
    await o.attendre(300);
    await page.type(selecteur, "12,5", { delay: 80 });
    await page.evaluate((sel) => document.querySelector(sel).blur(), selecteur);
    await o.attendre(2000);

    const apresVirgule = await lireCellule(page, MA, CODE);
    o.mesure("taux_virgule_apres_saisie_virgule", apresVirgule);
    const casseSilencieuse = apresVirgule.valeur === "125";
    o.ok(!casseSilencieuse,
      `LE BORD : taper « 12,5 » (virgule) ne doit PAS se figer en « 125 » (100x le taux voulu, silencieux) — lu valeur="${apresVirgule.valeur}"`);
    o.mesure("taux_virgule_valeur_reelle", apresVirgule.valeur);
    o.ok(apresVirgule.valeur === "12.5",
      `la cellule porte bien "12.5" après la frappe (idempotent d'un lauf à l'autre, lu="${apresVirgule.valeur}")`);

    await page.screenshot({ path: "v10-r01-a5-taux-virgule.jpeg", type: "jpeg", quality: 70 });

    // Second temps : la MÊME frappe avec un POINT, comme témoin de
    // comparaison — pour dire si le bord est spécifique à la virgule ou
    // touche toute saisie décimale.
    await page.click(selecteur);
    await page.keyboard.down("Control");
    await page.keyboard.press("KeyA");
    await page.keyboard.up("Control");
    await page.keyboard.press("Delete");
    await o.attendre(300);
    await page.type(selecteur, "12.5", { delay: 80 });
    await page.evaluate((sel) => document.querySelector(sel).blur(), selecteur);
    await o.attendre(2000);
    const apresPoint = await lireCellule(page, MA, CODE);
    o.mesure("taux_point_apres_saisie", apresPoint);
    o.ok(apresPoint.valeur === "12.5",
      `TÉMOIN : taper « 12.5 » (point) donne bien "12.5" à l'écran — lu valeur="${apresPoint.valeur}"`);

    await page.screenshot({ path: "v10-r01-a5-taux-point.jpeg", type: "jpeg", quality: 70 });

    // SOL RENDU (doctrine du semis, Wortlaut 174+175) : cette sonde ÉCRIT
    // sur un champ réel (pas un instant zéro qui ne revient plus) — elle
    // doit donc le rendre vide en repartant, comme TEST 48 restaure le
    // Grundlohn qu'il déplace. Sans ce geste, la valeur "12.5" laissée ici
    // contredit le statut de P-R01-GERING36 comme « témoin sans aucun
    // barème propre » que TEST 43/44 établissent et réutilisent (constaté
    // le 27.08 soir : lohn-funktionen-katalog est passé rouge à cause de
    // ce résidu, corrigé hors sonde puis réparé ici à la source).
    await page.click(selecteur);
    await page.keyboard.down("Control");
    await page.keyboard.press("KeyA");
    await page.keyboard.up("Control");
    await page.keyboard.press("Delete");
    await o.attendre(300);
    await page.evaluate((sel) => document.querySelector(sel).blur(), selecteur);
    await o.attendre(2000);
    const apresRestauration = await lireCellule(page, MA, CODE);
    o.mesure("taux_apres_restauration", apresRestauration);
    o.ok(apresRestauration.valeur === "",
      `SOL RENDU : la cellule est revenue à l'héritage pur (vide) après le test — lu valeur="${apresRestauration.valeur}"`);
  },
};
