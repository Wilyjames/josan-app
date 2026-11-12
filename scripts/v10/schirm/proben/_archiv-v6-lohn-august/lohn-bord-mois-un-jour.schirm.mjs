// ============================================================
//  SCHIRM · R01, RUBRIQUE A5 (LES BORDS) — tentative sur le bord « mois
//  à un seul jour », laissé en réserve par
//  lohn-bord-mois-vide-taux-null.schirm.mjs (KAMPAGNE-STAND.json, A5 :
//  « mois vide, taux à zéro, mois à un seul jour, casse des décimales »
//  — les deux premiers sont clos).
//
//  L'HYPOTHÈSE DE DÉPART ÉTAIT FAUSSE, ET LA SONDE LE DIT : le 28.08,
//  P-R01-TZ80-OHNE-Z portait trois mois futurs (2026-12, 2027-01,
//  2027-02) dans son sélecteur de Nachweis — mais lire le tableau
//  journalier (au lieu de supposer qu'un mois listé porte forcément des
//  lignes) montrait que les TROIS étaient à ZÉRO ligne confirmée
//  (gesamt 0,00 €), au même titre qu'un mois réellement vide : très
//  probablement des Einsätze À L'ÉTAT BROUILLON (offen, jamais
//  confirmés — nachweis.js l.211, TEST 49 : « nicht bestätigt:
//  erscheint hier nie »), pas des jours payés. Le sélecteur de mois les
//  liste (il lit les Einsätze, pas le Nachweis) alors que le Nachweis
//  les ignore tous les trois — un fait neuf, mesuré, qui n'est PAS un
//  défaut (comportement déjà voulu et câblé par TEST 49).
//
//  CE QUE CETTE SONDE PROUVE, DONC, TEL QUEL : sur CHAQUE mois que le
//  sélecteur offre à ce compte, le Nachweis se rend SANS ERREUR (pas de
//  NaN, pas de ligne fantôme), le total suit le tableau journalier
//  (zéro ligne ⇔ 0,00 €), et le sélecteur reste fonctionnel après la
//  traversée. Si un mois porte EXACTEMENT une journée confirmée, le
//  bord cherché est là et la sonde le prouve au lieu de le rêver.
//
//  03.09.2026 — CE QUI A ÉTÉ CORRIGÉ CETTE NUIT DANS L'INSTRUMENT (la
//  nuit des 32 mesureurs / 45 réparateurs, registre K-1452..K-1524) :
//   · K-1416 / banc v10.keine-sonde-friert-ein-datum-ein — le mois
//     courant se lit à l'horloge. Le filtre des candidats excluait
//     « 2026-08 » ÉCRIT À LA MAIN : vrai le 28 août, faux depuis le 1er
//     septembre. Il excluait déjà le mauvais mois — et pire, il rangeait
//     août (qui porte de vraies lignes) parmi les mois « brouillon »
//     attendus à zéro ligne : une rougeur pure instrument, à l'heure,
//     sans qu'une ligne de l'application ait bougé. Le mois de départ se
//     LIT désormais dans le <select>, tel que l'écran l'a ouvert.
//   · K-1414 (cécité du mois), appliquée à ce bord : la sonde n'affirme
//     plus « ces mois sont à zéro ligne » (une photo du 28.08 gelée en
//     loi) ; elle affirme la COHÉRENCE (0 ligne ⇔ 0,00 €, jamais de NaN),
//     vraie quel que soit l'état du compte. Un mois qui se remplit ne
//     rougit plus l'instrument.
//   · NachweisTab.jsx l.239-243 : `monate = new Set([monat])` ∪ mois des
//     Einsätze — la liste est semée par le mois SÉLECTIONNÉ, pas par
//     aujourd'hui. Dès qu'on quitte le mois courant, celui-ci peut
//     DISPARAÎTRE des options s'il ne porte aucun Einsatz. Le retour ne
//     rougit donc plus : il relit les options avant de conclure, et
//     nomme la raison mesurée.
//     (03.09.2026, matin — l'ancienne référence « l.198 » datait d'avant le
//     journal AZK ; le bloc a glissé, la règle n'a pas bougé.)
//
//  03.09.2026, MATIN — ÉTAT FINAL DE LA CAMPAGNE ET Q1. Les 31 règles sont
//  tranchées et posées (le propriétaire a répondu en bloc), 69 des 73 clefs sont
//  fermées (restent K-1462, K-1463, K-1468, K-1469), la suite compte 790
//  fichiers, ~10 975 tests verts et 7 « expected fail ». Pour CE bord, une
//  seule conséquence : l'option de VALEUR VIDE que tolère le repérage du
//  <select> n'est plus une question ouverte. Q1 est tranchée — un Einsatz à
//  date illisible remonte dans Lohn ▸ Klärung avec la mention « Datum
//  unlesbar » (src/modules/lohn/klaerung.js). L'option muette d'ici est la
//  trace du même fait, traitée sur l'écran d'à côté : elle se tolère, elle
//  ne se juge pas.
//
//  L'OUTIL PARTAGÉ lohn-monat-suchen.mjs NE S'APPLIQUE PAS ICI, ET CE
//  N'EST PAS UN OUBLI : il recule dans la barre des mois `.mp` de l'écran
//  Lohnmonat (boutons ◀ ▶, `tr.lm-row`). Le Nachweis, lui, choisit son
//  mois par un <select> d'options — un autre organe. Dupliquer l'outil
//  pour ce <select> serait un helper de plus pour un geste de trois
//  lignes ; la doctrine (choisir son mois AVANT de lire, et nommer les
//  mois visités quand on échoue) est tenue ici telle quelle.
//
//  LE BORD « MOIS À UN SEUL JOUR » RESTE OUVERT TANT QU'AUCUN COMPTE
//  P-R01-* NE PORTE UN MOIS À EXACTEMENT UNE JOURNÉE CONFIRMÉE. Le
//  fermer exige de semer un Einsatz réel puis de le CONFIRMER
//  (Bestätigungen → Rückmeldung erfassen, comme TEST 50 l'a fait) — un
//  geste à plusieurs écrans qu'aucun tick n'a encore joué avant
//  l'expiration de la session (Wortlaut 181, jeton à durée limitée). La
//  sonde le DÉTECTE désormais toute seule le jour où ce mois existera.
// ============================================================
import { klickText } from "../../../gemeinsam.mjs";

const MA = "P-R01-TZ80-OHNE-Z";

// 03.09.2026 — LE 2ᵉ <select> N'EST PAS UNE LOI (règle déjà tenue par la sonde
// voisine lohn-bord-mois-vide-taux-null, jamais reportée ici). `sels[1]`
// supposait l'ordre de la barre `.kf-lt-akt` : NachweisTab y pose le
// Mitarbeiter (l.265), le mois (l.272), puis un champ AZK Vormonat et deux
// boutons de Bereich (l.275-292) — un champ glissé devant ferait lire le
// mauvais élément EN SILENCE. On reconnaît le sélecteur de mois à ce qu'il EST :
// celui dont les options portent des clés `AAAA-MM`.
// Et l'on TOLÈRE l'option de valeur vide : depuis la garde de monthKey
// (src/lib/dates.js l.162, banc zeit-datumsautoritaet ④ du 03.09), un Einsatz à
// date illisible rend "" au lieu de « NaN-NaN », et NachweisTab l.241
// (`s.add(monthKey(e.date))`) le sème dans cette liste. Un `every` strict
// ferait rougir la sonde sur la RÉPARATION de l'application.
// Le geste tient en quatre lignes et se RECOPIE dans chaque `evaluate` : une
// fonction du module ne franchit pas la frontière du navigateur, et la passer
// comme une chaîne à `eval` serait pire (la page peut l'interdire) — même
// raison, mot pour mot, que dans la sonde voisine.
// 03.09.2026 — BORNE : la liste des mois vient de l'application (un mois par
// Einsatz). Une boucle sans borne sur des données qui grossissent ferait
// dépasser le budget de la sonde ; douze mois suffisent à prouver le bord.
const MAX_MOIS = 12;

async function versNachweis(page, o) {
  const geste = async () => {
    await klickText(page, "Lohn");
    await o.attendre(1500);
    await klickText(page, "Lohn (automatisch)", { genau: true });
    await o.attendre(1500);
    await klickText(page, "Nachweis", { genau: true });
    let ok = false;
    for (let i = 0; i < 10 && !ok; i++) {
      await o.attendre(700);
      ok = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
        .some((s) => /STUNDENZETTEL/.test((s.querySelector(".sec-t") || {}).innerText || "")));
    }
    return ok;
  };
  let pret = await geste();
  if (!pret) pret = await geste();
  return pret;
}

// 03.09.2026 — LA SECTION SE CHERCHE, ELLE NE SE SUPPOSE PAS. `s.querySelector`
// sans garde jetait un TypeError DANS la page ; le cadre le remontait en
// « exception: … », un rouge muet qui ne nommait ni l'écran ni la cause. Le
// geste est recopié dans chaque `evaluate` parce qu'une fonction du module ne
// franchit pas la frontière du navigateur — et `eval` d'une chaîne y serait un
// piège de plus (CSP, et un outil qui triche avec sa propre lisibilité).

/** Pose le Mitarbeiter ET RELIT ce que le <select> porte ensuite : sans cette
 *  relecture, une sélection ratée se lisait plus loin en « Lohnkosten-Gesamt
 *  = null » et accusait l'application d'un panneau manquant. */
async function waehleMitarbeiter(page, name) {
  return page.evaluate((nom) => {
    const s = [...document.querySelectorAll("section.sec")]
      .find((x) => /STUNDENZETTEL/.test((x.querySelector(".sec-t") || {}).innerText || ""));
    if (!s) return { pose: false, grund: "section STUNDENZETTEL absente" };
    const sel = s.querySelector(".kf-lt-akt select");
    if (!sel) return { pose: false, grund: "aucun <select> dans .kf-lt-akt" };
    const hat = [...sel.querySelectorAll("option")].some((o) => o.value === nom);
    if (!hat) return { pose: false, grund: `${nom} absent de la liste des Mitarbeiter` };
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(sel, nom);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    return { pose: true, grund: null };
  }, name);
}

/** Bascule le <select> de mois. Rend le motif quand il refuse : « option
 *  absente » n'est pas « l'application casse ». */
async function waehleMonat(page, monat) {
  return page.evaluate((m) => {
    const s = [...document.querySelectorAll("section.sec")]
      .find((x) => /STUNDENZETTEL/.test((x.querySelector(".sec-t") || {}).innerText || ""));
    if (!s) return { pose: false, grund: "section STUNDENZETTEL absente", options: null };
    const monatSel = [...s.querySelectorAll(".kf-lt-akt select")]
      .find((el) => {
        const v = [...el.querySelectorAll("option")].map((o) => o.value);
        return v.some((x) => /^\d{4}-\d{2}$/.test(x))
          && v.every((x) => x === "" || /^\d{4}-\d{2}$/.test(x));
      });
    if (!monatSel) return { pose: false, grund: "aucun <select> de mois (options AAAA-MM)", options: null };
    const options = [...monatSel.querySelectorAll("option")].map((o) => o.value);
    if (!options.includes(m)) return { pose: false, grund: `option ${m} absente`, options };
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(monatSel, m);
    monatSel.dispatchEvent(new Event("change", { bubbles: true }));
    return { pose: true, grund: null, options };
  }, monat);
}

const lireEtatMois = (page) => page.evaluate(() => {
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => /STUNDENZETTEL/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return null;
  const sels = [...s.querySelectorAll(".kf-lt-akt select")];
  const maSel = sels[0];
  // 03.09.2026 — le mois se reconnaît à ses clés `AAAA-MM`, pas à son rang
  // (voir le commentaire en tête de fichier) ; l'option vide est tolérée.
  const monatSel = sels.find((el) => {
    const v = [...el.querySelectorAll("option")].map((o) => o.value);
    return v.some((x) => /^\d{4}-\d{2}$/.test(x))
      && v.every((x) => x === "" || /^\d{4}-\d{2}$/.test(x));
  });
  const options = monatSel ? [...monatSel.querySelectorAll("option")].map((o) => o.value) : null;
  const panel = [...s.querySelectorAll(".ln-panel")].find((p) => /^Lohnkosten$/.test((p.querySelector(".ln-panel-t") || {}).innerText || ""));
  const tr = panel ? [...panel.querySelectorAll("tbody tr")].find((r) => ((r.querySelector("td") || {}).innerText || "").trim() === "Lohnkosten-Gesamt") : null;
  const gesamt = tr ? tr.querySelectorAll("td")[tr.querySelectorAll("td").length - 1].innerText.trim() : null;
  const panelLignes = panel ? [...panel.querySelectorAll("tbody tr")].map((r) => (r.querySelector("td") || {}).innerText || "") : null;
  // le tableau JOURNALIER : la table dont la première colonne d'en-tête est "Tag"
  const toutesTables = [...s.querySelectorAll(".table-scroll table")].map((t) => [...t.querySelectorAll("thead th")].map((th) => th.innerText.trim()));
  // n.b. : le CSS applique text-transform:uppercase aux thead th — innerText
  // reflète le RENDU ("TAG"), pas le texte source JSX ("Tag").
  const journalier = [...s.querySelectorAll(".table-scroll table")].find((t) => {
    const th = t.querySelector("thead th");
    return th && th.innerText.trim().toUpperCase() === "TAG";
  });
  const journalierLignes = journalier
    ? [...journalier.querySelectorAll("tbody tr")].map((r) => [...r.querySelectorAll("td")].map((td) => td.innerText.trim()))
    : null;
  const vide = journalierLignes && journalierLignes.length === 1 && /Kein Eintrag/.test(journalierLignes[0][0] || "");
  return {
    maCourant: maSel ? maSel.value : null,
    monatCourant: monatSel ? monatSel.value : null,
    options,
    gesamt,
    panelLignes,
    journalierNbLignes: vide ? 0 : (journalierLignes ? journalierLignes.length : null),
    journalierLignes: vide ? [] : journalierLignes,
    toutesTables,
  };
});

export const probe = {
  nom: "lohn-bord-mois-un-jour",
  braucht: "sitzung",
  origine: "R01 · A5 (LES BORDS)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    await o.attendre(3000);
    const surLaMaison = await page.evaluate(() => !document.querySelector("input[type=password]"));
    o.ok(surLaMaison, "le profil V10 arrive connecté (aucun formulaire de connexion)");
    if (!surLaMaison) return;

    const pret = await versNachweis(page, o);
    o.ok(pret, "l'onglet Nachweis (Lohn automatisch) se rend");
    if (!pret) return;

    const poseMa = await waehleMitarbeiter(page, MA);
    o.ok(poseMa.pose, `le Mitarbeiter ${MA} se choisit dans le Nachweis (${poseMa.grund || "posé"})`);
    if (!poseMa.pose) return;
    await o.attendre(1800);

    const etatInitial = await lireEtatMois(page);
    o.ok(!!etatInitial, "la section STUNDENZETTEL se lit après le choix du Mitarbeiter");
    if (!etatInitial) return;
    o.ok(etatInitial.maCourant === MA,
      `le <select> porte bien ${MA} après le changement (lu: ${JSON.stringify(etatInitial.maCourant)})`);
    o.mesure("mois_un_jour_options", etatInitial.options);

    // 03.09.2026 (K-1416) — LE MOIS DE DÉPART SE LIT À L'ÉCRAN, JAMAIS EN DUR.
    // Ce filtre portait « 2026-08 » écrit à la main : vrai le 28 août, faux le
    // 1er septembre à minuit. Il excluait alors le mauvais mois ET rangeait
    // août — qui porte de vraies lignes — parmi les mois attendus à zéro : une
    // rougeur d'instrument, à l'heure, sans qu'une ligne de l'app ait bougé.
    const monatAnfangs = etatInitial.monatCourant;
    const candidats = (etatInitial.options || []).filter((m) => m !== monatAnfangs).slice(0, MAX_MOIS);
    o.mesure("mois_un_jour_depart", monatAnfangs);
    o.ok(candidats.length > 0,
      `${MA} porte au moins un mois hors du mois ouvert ${monatAnfangs} (lu: ${JSON.stringify(candidats)})`);

    const parMois = {};
    try {
      for (const mois of candidats) {
        const bascule = await waehleMonat(page, mois);
        o.ok(bascule.pose, `le sélecteur de mois accepte ${mois} (${bascule.grund || "option présente et sélectionnable"})`);
        if (!bascule.pose) continue;
        await o.attendre(1500);
        parMois[mois] = await lireEtatMois(page);
      }
      o.mesure("mois_un_jour_par_mois", Object.fromEntries(
        Object.entries(parMois).map(([m, e]) => [m, { gesamt: e && e.gesamt, journalierNbLignes: e && e.journalierNbLignes, toutesTables: e && e.toutesTables }])
      ));

      // 03.09.2026 (doctrine K-1414, l'autre bout) — CE QUE LA SONDE AFFIRME
      // EST VRAI QUEL QUE SOIT L'ÉTAT DU COMPTE. Elle affirmait « ces mois
      // portent zéro ligne » : une photo du 28.08 gelée en loi, qui rougissait
      // le jour où un Einsatz s'y confirmerait — alors que c'est exactement ce
      // que la rubrique A5 CHERCHE. Elle affirme désormais la COHÉRENCE entre
      // le tableau journalier et le total, et mesure le reste.
      for (const [mois, etat] of Object.entries(parMois)) {
        o.ok(!!etat && etat.journalierNbLignes != null,
          `${mois} : le tableau journalier se rend et se compte (lu: ${etat && etat.journalierNbLignes})`);
        if (!etat) continue;
        o.ok(!/NaN|undefined|Infinity/.test(JSON.stringify(etat.panelLignes) + String(etat.gesamt)),
          `${mois} : le panneau Lohnkosten ne porte ni NaN ni undefined (gesamt lu: ${JSON.stringify(etat.gesamt)})`);
        if (etat.journalierNbLignes === 0) {
          o.ok(etat.gesamt === "0,00 €",
            `${mois} : listé par le sélecteur mais sans ligne confirmée (Einsatz brouillon, TEST 49) — Lohnkosten-Gesamt = 0,00 € comme un mois vide (lu: ${JSON.stringify(etat.gesamt)})`);
        } else {
          o.ok(!!etat.gesamt && etat.gesamt !== "0,00 €",
            `${mois} : ${etat.journalierNbLignes} ligne(s) confirmée(s) — le total suit le tableau et n'est pas 0,00 € (lu: ${JSON.stringify(etat.gesamt)})`);
        }
      }

      // LE BORD CHERCHÉ, s'il existe enfin : un mois à EXACTEMENT une journée
      // confirmée. Mesuré depuis toujours, il n'était jamais éprouvé.
      const unSeulJour = Object.entries(parMois).find(([, e]) => e && e.journalierNbLignes === 1);
      o.mesure("mois_un_jour_trouve", unSeulJour ? unSeulJour[0] : null);
      if (unSeulJour) {
        const [mois, etat] = unSeulJour;
        o.ok(Array.isArray(etat.journalierLignes) && etat.journalierLignes.length === 1
          && !/NaN|undefined/.test(JSON.stringify(etat.journalierLignes)),
          `BORD A5 CLOS : ${mois} porte exactement UNE journée confirmée et se rend sans casse (ligne lue: ${JSON.stringify(etat.journalierLignes[0])}, gesamt ${etat.gesamt})`);
      } else {
        o.mesure("mois_un_jour_reste_ouvert",
          `aucun mois de ${MA} ne porte exactement une journée confirmée — visités : ${Object.keys(parMois).join(" → ") || "aucun"}`);
      }
    } finally {
      // LE SOL SE REND TOUJOURS, même si une assertion plus haut est tombée :
      // la sonde suivante trouve l'écran sur le mois où elle l'attend.
      const retour = await waehleMonat(page, monatAnfangs);
      await o.attendre(1200);
      const finale = await lireEtatMois(page);

      // 02.09.2026 — LE MOIS COURANT SE LIT A L'HORLOGE, JAMAIS EN DUR. « 2026-08 »
      // ecrit a la main etait vrai le jour de l'ecriture et faux le 1er septembre
      // a minuit : une sonde figee sur une date rougit toute seule au changement
      // de mois et fait croire a un defaut de l'application.
      // 03.09.2026 — `monatAnfangs` (le mois que l'ÉCRAN a ouvert) reste la
      // référence du retour : NachweisTab sème sa liste avec le mois SÉLECTIONNÉ
      // (l.239-243, `new Set([monat])`), donc le mois courant peut avoir quitté les
      // options s'il ne porte aucun Einsatz — ce n'est pas un défaut, et la
      // sonde le NOMME au lieu de rougir. `monatJetzt` reste l'horloge : le
      // retour vaut aussi quand l'écran a ouvert sur le mois d'aujourd'hui.
      const monatJetzt = new Date().toISOString().slice(0, 7);
      o.mesure("mois_un_jour_retour", { vise: monatAnfangs, horloge: monatJetzt, pose: retour.pose, grund: retour.grund, options: retour.options });
      if (retour.pose) {
        o.ok(!!finale && (finale.monatCourant === monatJetzt || finale.monatCourant === monatAnfangs),
          `après la traversée, le sélecteur revient au mois d'ouverture ${monatAnfangs} (horloge: ${monatJetzt}, lu: ${finale && finale.monatCourant})`);
      } else {
        // Le mois de départ n'est plus offert : la sonde prouve alors ce qui
        // reste vrai — le sélecteur RÉPOND encore — sans inventer un défaut.
        o.ok(!!finale && Array.isArray(finale.options) && finale.options.includes(finale.monatCourant),
          `${monatAnfangs} a quitté les options (${retour.grund}) — liste semée par le mois sélectionné, pas un défaut ; le sélecteur reste cohérent sur ${finale && finale.monatCourant} (options: ${JSON.stringify(finale && finale.options)})`);
      }
      await page.screenshot({ path: "v10-r01-a5-mois-brouillon.jpeg", type: "jpeg", quality: 70 });
    }
  },
};
