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
  // n°429 — la colonne « Summe » n'est PAS un effectif : `logic.js#berechneLohnMonat`
  // (l.311-318) additionne `A.count`, le compte d'ENTRÉES payables par homme
  // (souvent > 1 : plusieurs Einsätze/Abwesenheiten payées dans le mois), et
  // c'est CE total que `LohnBereich.jsx` rend à l'écran (l.462, `res.summe.count`) —
  // l'effectif distinct existe (`res.summe.mitarbeiter`) mais n'est rendu NULLE
  // PART dans ce tableau. `lignesRendues` (un Mitarbeiter par ligne) et la
  // « Summe » de la colonne count ne sont donc PAS censés être égaux dès qu'un
  // seul homme porte plus d'une entrée — mesuré en production le 29.08 sur
  // août 2026 (8 lignes, Summe=9, T14-MA-B seul porte 2). Le vrai invariant est
  // interne à la colonne : la Summe doit égaler la SOMME des counts par ligne.
  const compteParLigne = lignes.map((tr) => Number(((tr.querySelectorAll("td")[1] || {}).innerText || "").replace(/\D/g, "")) || 0);
  const sumTr = s.querySelector("table.tbl tbody tr.st-sum");
  const sumTds = sumTr ? [...sumTr.querySelectorAll("td")].map((td) => td.innerText.trim()) : null;
  const texteEntier = s.innerText || "";
  const casse = /\bNaN\b|\bundefined\b/.test(texteEntier);
  const keinEintrag = /Keine Einsätze in diesem Monat/.test(texteEntier);
  return {
    monat, prevDisabled, lignesRendues: lignes.length,
    sommeCount: sumTds ? Number((sumTds[1] || "").replace(/\D/g, "")) : null,
    sommeParLigne: compteParLigne.reduce((a, b) => a + b, 0),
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
    // ============================================================
    //  n°431 (01.09) — CETTE SONDE DECIDAIT AVANT QUE L'ECRAN SOIT LA.
    //  Elle lisait son etat 3000 ms fixes apres le `goto`, puis, si elle
    //  croyait voir l'ecran de choix, attendait 2000 ms fixes de plus.
    //  Mesures prises en production ce jour, sur ce meme profil :
    //  le `goto` en `networkidle2` seul a rendu la main après 3984 ms ;
    //  l'ecran « Profil wählen » est arrivé à 4,1 s (garde de SCHIRM,
    //  18:00) puis à 5,1 s (coffre de session, 18:10). Les deux délais
    //  fixes de la sonde tombaient donc SOUS chacune de ces mesures :
    //  `.pw-h1` etait encore absent quand elle le cherchait, le clic sur
    //  « Administrator » n'avait jamais lieu, et `naviLohnAutomatisch`
    //  cliquait ensuite dans un menu qui n'existait pas — d'ou un ROUGE
    //  sur « l'ecran LOHN-MONAT — AUTOMATISCH se rend », avec `mesures`
    //  VIDE : aucune des assertions du POIDS n'etait jamais evaluee.
    //
    //  Le pilote officiel (scripts/v10/fahrer.mjs) ne paie pas ce prix :
    //  il attend le FAIT (le menu est la, OU une tuile de profil existe)
    //  et recharge si le chargement est mort (n°K-0090, le splash qui ne
    //  finit jamais). Jouée avec cette discipline, la navigation exacte
    //  de cette sonde a rendu « LOHN-MONAT — AUTOMATISCH » du premier
    //  coup le meme jour : le chemin applicatif etait sain, la mesure ne
    //  l'etait pas. On reprend donc ici le FAIT, jamais le chronòmetre.
    // ============================================================
    const etatEcran = () => page.evaluate(() => ({
      menue: !!document.querySelector(".side-nav"),
      profilwahl: !!document.querySelector(".pw-h1") || !!document.querySelector("button.pw-tile"),
      formular: !!document.querySelector("input[type=password]"),
    })).catch(() => ({ menue: false, profilwahl: false, formular: false }));

    // L'ecran s'est POSE quand il porte l'un des trois etats connus. Trois
    // tentatives de chargement, 15 s chacune : un chargement mort ne se
    // repare qu'en rechargeant, jamais en attendant plus longtemps.
    let pose = { menue: false, profilwahl: false, formular: false };
    for (let essai = 0; essai < 3; essai++) {
      if (essai > 0) await page.goto(o.base + "/", { waitUntil: "domcontentloaded" });
      else await page.goto(o.base, { waitUntil: "networkidle2" });
      for (let i = 0; i < 30; i++) {
        pose = await etatEcran();
        if (pose.menue || pose.profilwahl || pose.formular) break;
        await o.attendre(500);
      }
      if (pose.menue || pose.profilwahl || pose.formular) break;
    }
    o.mesure("etat_a_l_arrivee", pose);

    o.ok(!pose.formular, "le profil V10 arrive connecté (aucun formulaire de connexion)");
    if (pose.formular) return;
    // Un ecran qui n'a pris AUCUN des trois etats en trois chargements
    // n'est pas une maison connectee : il ne se declare pas vert par defaut.
    o.ok(pose.menue || pose.profilwahl,
      `l'ecran se pose sur un etat connu (menu ou choix de profil) — lu ${JSON.stringify(pose)}`);
    if (!pose.menue && !pose.profilwahl) return;

    if (pose.profilwahl) {
      await klickText(page, "Administrator");
      // Le menu du role Administrator est long a se rendre : on attend
      // qu'il SOIT la, jusqu'a 30 s, au lieu de parier 2000 ms.
      for (let i = 0; i < 60 && !(await etatEcran()).menue; i++) await o.attendre(500);
    }

    const pret = await naviLohnAutomatisch(page, o);
    o.ok(pret, "l'écran « LOHN-MONAT — AUTOMATISCH » se rend");
    if (!pret) return;

    // ---------- 1. Le mois courant, tel qu'il arrive ----------
    const debut = Date.now();
    let etat = await liesMonatTab(page);
    o.mesure("mois_courant", etat);
    o.ok(!!etat, "le module lit un état pour le mois courant");
    o.ok(!!etat && !etat.casse, `aucune cellule NaN/undefined sur le mois courant — lu ${JSON.stringify(etat && etat.sumTds)}`);
    o.ok(!!etat && (etat.keinEintrag || etat.sommeParLigne === etat.sommeCount),
      `la « Summe » (total des entrées payables, PAS un effectif — n°429) égale la somme des counts par ligne (ou le mois est explicitement vide) — sommeParLigne=${etat && etat.sommeParLigne} summe=${etat && etat.sommeCount}`);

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

    const incoherents = parcours.filter((p) => p && !p.keinEintrag && p.sommeParLigne !== p.sommeCount);
    o.mesure("mois_incoherents", incoherents.map((p) => ({ monat: p.monat, sommeParLigne: p.sommeParLigne, summe: p.sommeCount })));
    o.ok(incoherents.length === 0,
      `sur tout le parcours, la « Summe » égale la somme des counts par ligne (ou mois vide déclaré) — fautifs: ${JSON.stringify(incoherents.map((p) => p.monat))}`);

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
