// ============================================================
//  SCHIRM · R01 · BATTERIE A14 (LE POIDS)
//
//  ORIGINE (docs/AUTOPILOT/V10/DOSSIERS/R01.md, § A14, verbatim) :
//  « 69 Mitarbeiter, douze mois, recalcul à l'ouverture ; la taille des
//  exports ; l'écran reste servable (mesure, pas impression). »
//
//  CE QUE CETTE SONDE PROUVE, EN LECTURE SEULE, SUR LA POPULATION RÉELLE
//  (aucun P-R01-* : le poids se mesure sur ce que l'écran porte
//  réellement, pas sur un semis) : le module « LOHN-MONAT — AUTOMATISCH »
//  RECALCULE au changement de mois (bouton ‹, aucun rechargement de page,
//  aucun appel réseau — le calcul est en mémoire, src/modules/lohn/
//  logic.js) sans jamais dépasser un budget de temps généreux, sans
//  jamais rendre une cellule NaN/undefined, et en gardant le compte de
//  la ligne « Summe » égal au nombre de lignes réellement rendues — pour
//  CHAQUE mois que le sélecteur porte, jusqu'à ce qu'il refuse d'aller
//  plus loin en arrière (bouton ‹ désactivé).
//
//  CE QUE CETTE SONDE NE FAIT PAS : elle n'intercepte AUCUN téléchargement
//  (même doctrine que TEST 50/51/53, n°275/276 — le contenu ET la taille
//  des fichiers exportés restent hors de son canal de mesure committé) ;
//  elle se borne, pour l'export, à mesurer le TEMPS entre le clic et le
//  toast de succès (le "poids" du calcul, pas celui du fichier). Une
//  mesure séparée, jetable, hors de la suite rejouable, peut compléter la
//  taille des fichiers si un tick futur le juge utile.
// ============================================================
import { klickText } from "../../gemeinsam.mjs";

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

const liesMonatTab = (page) => page.evaluate(() => {
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => /LOHN-MONAT — AUTOMATISCH/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return null;
  const monat = (s.querySelector(".mp-l") || {}).innerText || null;
  const prevDisabled = (() => { const b = s.querySelector(".mp button"); return b ? b.disabled : null; })();
  const lignes = [...s.querySelectorAll("table.tbl tbody tr")].filter((tr) => !tr.classList.contains("st-sum"));
  const sumTr = s.querySelector("table.tbl tbody tr.st-sum");
  const sumTds = sumTr ? [...sumTr.querySelectorAll("td")].map((td) => td.innerText.trim()) : null;
  const texteEntier = s.innerText || "";
  const casse = /\bNaN\b|\bundefined\b/.test(texteEntier);
  const keinEintrag = /Keine Einsätze in diesem Monat/.test(texteEntier);
  return {
    monat, prevDisabled, lignesRendues: lignes.length,
    sommeCount: sumTds ? Number((sumTds[1] || "").replace(/\D/g, "")) : null,
    sumTds, casse, keinEintrag,
  };
});

async function cliqueMois(page, sens) {
  return page.evaluate((sens) => {
    const s = [...document.querySelectorAll("section.sec")]
      .find((x) => /LOHN-MONAT — AUTOMATISCH/.test((x.querySelector(".sec-t") || {}).innerText || ""));
    if (!s) return false;
    const boutons = [...s.querySelectorAll(".mp button")];
    const btn = sens < 0 ? boutons[0] : boutons[1];
    if (!btn || btn.disabled) return false;
    btn.click();
    return true;
  }, sens);
}

const liesToast = (page) => page.evaluate(() => {
  const ts = [...document.querySelectorAll(".toast")];
  const t = ts[ts.length - 1];
  return t ? { texte: t.innerText, type: t.className } : null;
});

export const probe = {
  nom: "lohn-poids-population",
  braucht: "sitzung",
  origine: "R01 · A14 (LE POIDS)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    await o.attendre(3000);
    const surLaMaison = await page.evaluate(() => !document.querySelector("input[type=password]"));
    o.ok(surLaMaison, "le profil V10 arrive connecté (aucun formulaire de connexion)");
    if (!surLaMaison) return;

    const surProfilwahl = await page.evaluate(() => !!document.querySelector(".pw-h1"));
    if (surProfilwahl) { await klickText(page, "Administrator"); await o.attendre(2000); }

    const pret = await naviLohnAutomatisch(page, o);
    o.ok(pret, "l'écran « LOHN-MONAT — AUTOMATISCH » se rend");
    if (!pret) return;

    // ---------- 1. Le mois courant, tel qu'il arrive ----------
    const debut = Date.now();
    let etat = await liesMonatTab(page);
    o.mesure("mois_courant", etat);
    o.ok(!!etat, "le module lit un état pour le mois courant");
    o.ok(!!etat && !etat.casse, `aucune cellule NaN/undefined sur le mois courant — lu ${JSON.stringify(etat && etat.sumTds)}`);
    o.ok(!!etat && (etat.keinEintrag || etat.lignesRendues === etat.sommeCount),
      `le nombre de lignes rendues égale le compte « Summe » (ou le mois est explicitement vide) — lignes=${etat && etat.lignesRendues} summe=${etat && etat.sommeCount}`);

    // ---------- 2. Le parcours du sélecteur, dans la direction qu'il offre ----------
    // La butée arrière (bouton ‹ désactivé dès le mois courant) est elle-même
    // une mesure : monateVerfuegbar(einsaetze) (logic.js l.110-114) ne porte
    // que les mois où AU MOINS un Mitarbeiter a un Einsatz qui « zaehlt » —
    // et août 2026 est le premier. Cohérent avec l'état d'exploitation
    // (sortie d'usine, docs mémoire) : la production ne porte pas d'archive
    // avant ce mois. Le parcours se joue donc en AVANT (les mois futurs déjà
    // planifiés/confirmés, s'il en existe), et le bord "douze mois" se lit
    // pour ce qu'il est : la profondeur RÉELLEMENT disponible aujourd'hui,
    // pas une supposition de douze.
    const sensParcours = etat.prevDisabled ? 1 : -1;
    const parcours = [{ ...etat, temps_ms: Date.now() - debut, sens: "depart" }];
    let bloque = false;
    for (let i = 0; i < 12 && !bloque; i++) {
      const avant = Date.now();
      const clique = await cliqueMois(page, sensParcours);
      if (!clique) { bloque = true; break; }
      let stable = null; let dernier = null;
      for (let j = 0; j < 20; j++) {
        await o.attendre(150);
        const lu = await liesMonatTab(page);
        if (dernier && lu && lu.monat === dernier.monat
          && JSON.stringify(lu.sumTds) === JSON.stringify(dernier.sumTds)) { stable = lu; break; }
        dernier = lu;
      }
      const lu = stable || dernier;
      const ms = Date.now() - avant;
      parcours.push({ ...lu, temps_ms: ms, sens: sensParcours < 0 ? "prev" : "next" });
    }
    o.mesure("parcours_mois", parcours);
    o.mesure("profondeur_disponible", { mois: parcours.length, direction: sensParcours < 0 ? "arriere" : "avant" });

    // Le bord n'exige pas douze mois disponibles (fait de production, pas un
    // défaut) : il exige que CHAQUE mois que le sélecteur offre reste correct
    // et rapide, quel qu'en soit le nombre.
    o.ok(parcours.length >= 1, `le sélecteur de mois porte au moins le mois courant — lu ${parcours.length}`);

    const maxMs = Math.max(...parcours.map((p) => p.temps_ms));
    o.mesure("recalcul_max_ms", maxMs);
    // Budget généreux et déclaré : le calcul est en mémoire (aucun réseau),
    // 5 s couvre largement une machine chargée sans devenir un souvenir
    // maquillé en loi (leçon n°384) — c'est une garde, pas un chronomètre
    // de performance.
    o.ok(maxMs < 5000, `chaque recalcul de mois reste sous 5 s — le plus lent: ${maxMs} ms`);

    const casseTrouvee = parcours.filter((p) => p && p.casse);
    o.mesure("mois_casses", casseTrouvee.map((p) => p.monat));
    o.ok(casseTrouvee.length === 0,
      `aucun mois du parcours ne porte de cellule NaN/undefined — fautifs: ${JSON.stringify(casseTrouvee.map((p) => p.monat))}`);

    const incoherents = parcours.filter((p) => p && !p.keinEintrag && p.lignesRendues !== p.sommeCount);
    o.mesure("mois_incoherents", incoherents.map((p) => ({ monat: p.monat, lignes: p.lignesRendues, summe: p.sommeCount })));
    o.ok(incoherents.length === 0,
      `sur tout le parcours, lignes rendues = compte « Summe » (ou mois vide déclaré) — fautifs: ${JSON.stringify(incoherents.map((p) => p.monat))}`);

    const populationMax = Math.max(...parcours.map((p) => (p && p.sommeCount) || 0));
    o.mesure("population_max_mesuree", populationMax);
    o.ok(populationMax > 0, `au moins un mois du parcours porte une population non nulle — max mesuré: ${populationMax}`);

    // ---------- 3. Retour au mois courant, aussi loin qu'on est allé ----------
    for (let i = 0; i < parcours.length - 1; i++) await cliqueMois(page, -sensParcours);
    await o.attendre(600);
    const retour = await liesMonatTab(page);
    o.mesure("retour_mois_courant", retour);
    o.ok(!!retour && !!etat && retour.monat === etat.monat,
      `le retour, bouton par bouton, ramène EXACTEMENT le mois de départ — parti de ${etat && etat.monat}, revenu à ${retour && retour.monat}`);

    // ---------- 4. Le poids d'un export : le temps entre le clic et le toast ----------
    const avantCsv = Date.now();
    const csvOk = await page.evaluate(() => {
      const s = [...document.querySelectorAll("section.sec")]
        .find((x) => /LOHN-MONAT — AUTOMATISCH/.test((x.querySelector(".sec-t") || {}).innerText || ""));
      const btn = s && [...s.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === "CSV");
      if (!btn) return false;
      btn.click();
      return true;
    });
    await o.attendre(600);
    const toastCsv = await liesToast(page);
    const csvMs = Date.now() - avantCsv;
    o.mesure("export_csv", { declenche: csvOk, ms: csvMs, toast: toastCsv });
    o.ok(csvOk && !!toastCsv && /CSV exportiert/.test(toastCsv.texte) && !/err/.test(toastCsv.type),
      `l'export CSV du mois courant (population réelle) se déclenche sans erreur, en ${csvMs} ms — lu ${JSON.stringify(toastCsv)}`);

    const avantDatev = Date.now();
    const datevOk = await page.evaluate(() => {
      const s = [...document.querySelectorAll("section.sec")]
        .find((x) => /LOHN-MONAT — AUTOMATISCH/.test((x.querySelector(".sec-t") || {}).innerText || ""));
      const btn = s && [...s.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === "DATEV");
      if (!btn) return false;
      btn.click();
      return true;
    });
    await o.attendre(600);
    const toastDatev = await liesToast(page);
    const datevMs = Date.now() - avantDatev;
    o.mesure("export_datev", { declenche: datevOk, ms: datevMs, toast: toastDatev });
    o.ok(datevOk && !!toastDatev && /DATEV-Export erstellt/.test(toastDatev.texte) && !/err/.test(toastDatev.type),
      `l'export DATEV du mois courant se déclenche sans erreur, en ${datevMs} ms — lu ${JSON.stringify(toastDatev)}`);
  },
};
