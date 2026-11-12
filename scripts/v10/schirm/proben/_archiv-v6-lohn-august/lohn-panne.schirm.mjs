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
//
//  ────────────────────────────────────────────────────────────
//  ADAPTATION DE LA NUIT DU 02→03.09.2026 (tick « probe-lohn-panne »).
//  Contexte mesuré ce soir HORS du moteur : 32 agents de mesure, 245
//  défauts rapportés dont 73 graves confirmés (registre K-1452..K-1524),
//  dossier des règles K-1525 clos par K-1542 (le propriétaire a retenu toutes les
//  recommandations), puis 45 agents de réparation. Les défauts s'y prouvent
//  par `it.fails(...)` dans src/**\/__tests__/agenten-<territoire>-*.test.js
//  — un « expected fail » est un test QUI PASSE tant que le défaut vit,
//  jamais un rouge. Cette sonde-ci ne lit aucun bilan vitest : rien à
//  reprendre de ce côté.
//
//  TROIS DÉFAUTS DE L'INSTRUMENT corrigés ici cette nuit — aucun ne disait
//  quoi que ce soit de l'application :
//
//  a) CÉCITÉ DU MOIS (leçon K-1414, tranche K-1417). Le bord 1 lisait
//     `tr.st-sum` sur le mois où l'écran atterrit. Or la barre des mois ne
//     porte que les mois qui comptent une Schicht, le mois COURANT y entre
//     toujours (K-1417), et le récapitulatif N'EXISTE PAS quand le mois est
//     vide (LohnBereich.jsx : `{!res.rows.length && …"Keine Einsätze in
//     diesem Monat."}` — le `<tr className="st-sum">` n'est rendu que si
//     `res.rows.length`). La comparaison avant/après valait donc
//     « null === null » : un VERT qui ne prouvait rien. La sonde CHOISIT
//     désormais son mois AVANT de lire, avec l'outil partagé
//     scripts/v10/schirm/lohn-monat-suchen.mjs (aucun helper recopié), et
//     ne juge le bord que sur un récapitulatif qui existe.
//
//  b) SOL NON RENDU. Le retour du réseau et la restitution du Grundlohn
//     vivaient au fond de trois `if` imbriqués : la moindre exception après
//     l'écriture hors ligne laissait le témoin décalé d'un cran pour toutes
//     les Reviere voisines — le cliquet de n°431, ce que `semis-soll` existe
//     précisément pour empêcher. Réseau et sol se rendent maintenant dans un
//     `finally`, et l'échec de la restitution PARLE (assertion), il ne se
//     tait pas.
//
//  c) LECTURE QUI JETTE. `lireGrundlohn`/`ecrireGrundlohn` faisaient
//     `(… || {}).innerText.startsWith(…)` : une ligne sans `td.b` tuait la
//     sonde en pleine coupure, sans une seule assertion. Elles rendent
//     désormais `null` et l'assertion nomme ce qui manque.
//
//  Rien ici ne touche aux modèles du moteur, ni à src/, supabase/ ou
//  package.json (lecture seule, pour s'aligner sur l'écran réel).
// ============================================================
import { klickText } from "../../../gemeinsam.mjs";
import { grundlohnBasisHerstellen, grundlohnSolZurueckgeben } from "../../semis-soll.mjs";
// 03.09.2026 · K-1414/K-1417 — le geste du mois est PARTAGÉ, jamais recopié
// dans une sonde : `proben/` ne contient que des sondes (K-0087).
import { monatMitZeileSuchen, monatFehlschlagSatz } from "../../lohn-monat-suchen.mjs";

const MA_OFFLINE = "P-R01-TZ80-OHNE-Z";

// Le dernier onglet actif dans « Lohn (automatisch) » est un état CLIENT
// persisté (leçon A5, 27.08) : un lauf antérieur peut avoir laissé le
// profil sur STUNDENLÖHNE, NACHWEIS ou KLÄRUNG plutôt que sur LOHN-MONAT.
// « pret » ne doit donc reconnaître que le MODULE (n'importe lequel de ses
// onglets), jamais un seul titre — le `segment()` qui suit se charge de
// forcer l'onglet LOHN-MONAT quel que soit le point de départ.
const TITRES_LOHN_AUTOMATISCH = /LOHN-MONAT — AUTOMATISCH|LOHN-KLÄRUNG|(?:STUNDENLÖHNE|STUNDENSÄTZE).*JE MITARBEITER|NACHWEIS|MONATSABSCHLUSS/;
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
      .some((s) => /(?:STUNDENLÖHNE|STUNDENSÄTZE).*JE MITARBEITER/.test((s.querySelector(".sec-t") || {}).innerText || "")));
  }
  return pret;
}
// 03.09.2026 · défaut (c) de l'en-tête — `(… || {}).innerText.startsWith(ma)`
// jetait un TypeError dès qu'une ligne du tableau n'avait pas de `td.b`
// (séparateur, ligne de somme). En pleine coupure, la sonde mourait sans une
// seule assertion : le rapport ne disait alors ni le bord, ni pourquoi. Une
// lecture qui ne trouve pas rend `null` ; c'est l'assertion qui juge.
const lireGrundlohn = (ma) => {
  const secS = [...document.querySelectorAll("section.sec")]
    .find((s) => /(?:STUNDENLÖHNE|STUNDENSÄTZE).*JE MITARBEITER/.test((s.querySelector(".sec-t") || {}).innerText || ""));
  if (!secS) return null;
  const tr = [...secS.querySelectorAll("tbody tr")]
    .find((r) => ((r.querySelector("td.b") || {}).innerText || "").startsWith(ma));
  if (!tr) return null;
  const cellule = tr.querySelectorAll("td")[3];
  const input = cellule ? cellule.querySelector("input") : null;
  return input ? input.value : null;
};
async function ecrireGrundlohn(page, ma, valeur) {
  return page.evaluate((ma, valeur) => {
    const secS = [...document.querySelectorAll("section.sec")]
      .find((s) => /(?:STUNDENLÖHNE|STUNDENSÄTZE).*JE MITARBEITER/.test((s.querySelector(".sec-t") || {}).innerText || ""));
    if (!secS) return null;
    const tr = [...secS.querySelectorAll("tbody tr")]
      .find((r) => ((r.querySelector("td.b") || {}).innerText || "").startsWith(ma));
    if (!tr) return null;
    const cellule = tr.querySelectorAll("td")[3];
    const input = cellule ? cellule.querySelector("input") : null;
    if (!input) return null;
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
  // ============================================================
  //  n°384 · LE PLAFOND COMPTAIT UN NOMBRE QUI N'EST PAS UN FAIT SUR L'APP.
  //
  //  Il valait 20, posé d'après UNE mesure. Mesuré depuis, sur la MÊME
  //  production et le MÊME code : 5, 7, 9 — puis 25, puis 59 deux fois.
  //
  //  CE N'EST PAS LE CACHE, et c'est mesuré, pas supposé : profil vidé de
  //  son Service Worker, de son Cache Storage (130 entrées) et de son cache
  //  HTTP, la sonde rend SEPT refus, tous de DONNÉE, PAS UN SEUL morceau de
  //  l'app. Le compte ne bouge pas d'un pouce avec la fraîcheur du build.
  //
  //  C'EST LA DURÉE DE LA COUPURE. La loi, mesurée en production sur le même
  //  écran, en coupant le réseau et rien d'autre : 5 s → 0 refus ; 20 s → 9 ;
  //  60 s → 71. Elle n'est même pas linéaire : sous la coupure, les lectures
  //  réessaient (1 s, 2 s, 4 s), le filet de sécurité de l'app
  //  (src/legacy/App.jsx, `setInterval(() => refresh({}), 15000)`) relance
  //  tout l'état partagé toutes les quinze secondes, et les rafales
  //  s'empilent : 1 puis 2 puis 5, 6, 11, 12, 15 requêtes par paquet à
  //  mesure que la coupure dure. Or la sonde NE CONTRÔLE PAS cette durée :
  //  ses fenêtres valent deux secondes de minuteries plus le temps réel de
  //  ses allers-retours avec la page — et la Porte, qui déploie (P6b) juste
  //  avant de jouer P7, charge la machine et allonge précisément ces
  //  allers-retours. La Porte truquait donc la pièce qu'elle jetait.
  //
  //  ET LA DURÉE N'EST PAS TOUT — la mesure le dit, l'élégance dirait
  //  autre chose. Cette sonde-ci, rejouée en production après correctif :
  //  VINGT-CINQ refus pour QUATRE secondes de coupure, dont vingt-trois
  //  dans la seule fenêtre d'écriture (2,2 s). L'écriture hors ligne met en
  //  file et réessaie, et cette tempête-là est propre au GESTE, pas à la
  //  seule horloge. Les deux jambes disent la même chose : le compte suit
  //  ce que la sonde FAIT sous la coupure, jamais le code qu'elle juge —
  //  et vingt-cinq, sous l'ancien plafond de 20, aurait été un rouge de
  //  plus, ce soir, sur un code que personne n'avait touché.
  //
  //  LE PLAFOND N'EST DONC PLUS LE GARDE-FOU, ET IL NE FAIT PLUS SEMBLANT
  //  D'EN ÊTRE UN : il est porté à ce que le mécanisme permet sur une
  //  fenêtre étirée, et la garde passe à une assertion qui, elle, dit
  //  quelque chose de VRAI sur l'app — AUCUNE requête ne tombe hors des
  //  fenêtres que la sonde a elle-même ouvertes. Un mur qui s'écroule pour
  //  de bon se voit là, et non dans un compte de lignes que la sonde
  //  fabrique. Et pour qu'un rouge reste LISIBLE le jour où il revient, le
  //  rapport porte désormais la durée de chaque fenêtre à côté du compte :
  //  les deux nombres ensemble se lisent, l'un sans l'autre ne dit rien.
  // ============================================================
  konsoleErwartet: {
    muster: [/Failed to fetch/i, /ERR_INTERNET_DISCONNECTED/i, /hors ligne|mis en attente/i],
    warum: "A7 coupe elle-même le réseau : ces lignes SONT la preuve du bord. Leur NOMBRE ne dit rien du code — il dit si le filet de sécurité de 15 s (App.jsx, refresh de tout l'état partagé) est tombé dans une fenêtre hors ligne. Le garde-fou est l'assertion « aucune requête ne tombe hors des fenêtres ouvertes », pas ce compte",
    hoechstens: 120,
  },
  joue: async (page, o) => {
    // n°384 · CETTE SONDE COUPE LE RÉSEAU : elle doit dire ce qu'elle a fait
    // tomber. Chaque requête refusée est nommée (URL, type, fenêtre), et
    // rangée selon ce qu'elle prouve : la DONNÉE (l'appel à la table, le bord
    // que la sonde démontre) ou l'APP elle-même (un morceau de la coquille que
    // le navigateur redemandait au moment où la coupure est tombée — un fait
    // sur le cache, jamais sur le code jugé).
    const tombees = [];
    let fenetre = "en ligne";
    const surRefus = (r) => {
      // 03.09.2026 · une URL illisible n'est ni « app » ni « donnee » : la
      // ranger d'office en « donnee » (ce que faisait le `catch` muet) faisait
      // mentir le tri du rapport. Elle se nomme maintenant pour ce qu'elle est.
      let hote = null;
      try { hote = new URL(r.url()).host; } catch { hote = null; }
      tombees.push({
        fenetre,
        quoi: hote === null ? "unlesbar" : hote.endsWith("josan-cockpit.de") ? "app" : "donnee",
        typ: r.resourceType(),
        url: r.url().slice(0, 160),
        grund: (r.failure() || {}).errorText || "",
      });
    };
    page.on("requestfailed", surRefus);
    // La DURÉE de chaque fenêtre est la grandeur qui explique tout (voir le
    // bloc n°384 plus haut) : elle est donc mesurée, jamais supposée.
    const duree = {};
    let ouverteA = 0;
    const horsLigne = async (etat, nom) => {
      if (etat) { fenetre = nom; ouverteA = Date.now(); }
      else if (fenetre !== "en ligne") { duree[fenetre] = Math.round((Date.now() - ouverteA) / 100) / 10; fenetre = "en ligne"; }
      await page.setOfflineMode(etat);
    };
    o.horsLigneBilan = () => {
      const par = (k) => tombees.reduce((a, t) => { a[t[k]] = (a[t[k]] || 0) + 1; return a; }, {});
      const secondes = Object.values(duree).reduce((a, b) => a + b, 0);
      return { total: tombees.length, secondes_hors_ligne: secondes, duree_par_fenetre_s: { ...duree },
        par_fenetre: par("fenetre"), par_nature: par("quoi"), par_type: par("typ"), detail: tombees.slice(0, 80) };
    };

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
      // 03.09.2026 · défaut (a) : CHOISIR LE MOIS AVANT DE LIRE. La barre des
      // mois porte toujours le mois courant (K-1417) et l'écran atterrit là où
      // sont les données ; sur un mois sans Einsatz il n'y a PAS de
      // `tr.st-sum`, et la comparaison avant/après valait « null === null ».
      // On recule avec l'outil partagé jusqu'au mois qui porte le témoin.
      const rMois = await monatMitZeileSuchen(page, o, MA_OFFLINE);
      o.mesure("a7_monat_gewaehlt", rMois);
      const recapAvant = await liesModulRecap(page);
      o.mesure("a7_recap_avant_coupure", recapAvant);
      // Un récapitulatif ABSENT n'est pas un défaut de l'app : c'est la sonde
      // qui regarde un mois vide (K-1414). Elle le dit sous son propre nom,
      // en nommant les mois visités, au lieu de rendre un vert creux.
      o.ok(recapAvant !== null,
        `le mois lu porte bien un récapitulatif (tr.st-sum) — sans lui, le bord de l'export ne se juge pas : ${monatFehlschlagSatz(MA_OFFLINE, rMois)}`);

      await horsLigne(true, "coupure-export");
      // 03.09.2026 · défaut (b) : le réseau se rend TOUJOURS. Une exception au
      // milieu de la fenêtre laissait la page hors ligne pour tout le reste de
      // la sonde — et la fenêtre ouverte fabriquait ensuite des refus qu'aucun
      // geste ne réclamait.
      try {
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
          `le récapitulatif du mois est IDENTIQUE avant/après l'export hors ligne (un export n'écrit jamais) — mois lu : ${rMois.mois || "?"}`);
      } finally {
        await horsLigne(false);
      }
      await o.attendre(500);
    }

    // ============================================================
    //  2. ÉCRITURE PENDANT UNE COUPURE RÉELLE, PUIS RETOUR SANS
    //     DOUBLE COMPTE
    // ============================================================
    const surStunden1 = await naviStundenloehne(page, o);
    o.ok(surStunden1, "la section STUNDENLÖHNE JE MITARBEITER se rend, avant la coupure");
    if (surStunden1) {
      // n°431 — la sonde part du SOL CANONIQUE, jamais de sa lecture locale.
      // Sous cinq Reviere concurrents, « avant » peut déjà être le résidu
      // d'une voisine ; bâtir la cible dessus fait tourner le cliquet d'un cran.
      const { basis } = await grundlohnBasisHerstellen({
        ma: MA_OFFLINE,
        lire: (ma) => page.evaluate(lireGrundlohn, ma),
        ecrire: (ma, v) => ecrireGrundlohn(page, ma, v),
        attendre: (ms) => o.attendre(ms), o, praefix: "a7",
      });
      if (basis != null) {
        const cible = String(Number(basis) + 1);
        // 03.09.2026 · défaut (b) — À PARTIR D'ICI LE TÉMOIN EST DÉPLACÉ.
        // Quoi qu'il arrive ensuite (exception dans la page, écran perdu,
        // reload qui n'aboutit pas), le réseau PUIS le sol se rendent dans le
        // `finally`. Sans lui, le Grundlohn restait à `cible` et le cliquet de
        // n°431 tournait d'un cran pour les Reviere qui partagent la même
        // production — le défaut d'instrument le plus cher de tous, puisqu'il
        // fait rougir des sondes voisines qui, elles, ne fautent pas.
        let solRendu = false;
        const rendreLeSol = () => grundlohnSolZurueckgeben({
          ma: MA_OFFLINE,
          lire: (ma) => page.evaluate(lireGrundlohn, ma),
          ecrire: (ma, v) => ecrireGrundlohn(page, ma, v),
          attendre: (ms) => o.attendre(ms), o, praefix: "a7",
        });
        try {
          await horsLigne(true, "coupure-ecriture");
          await o.attendre(300);
          const ecrit = await ecrireGrundlohn(page, MA_OFFLINE, cible);
          o.mesure("a7_grundlohn_ecrit_hors_ligne", ecrit);
          o.ok(ecrit === cible, `le champ accepte la frappe pendant la coupure (lu: ${JSON.stringify(ecrit)})`);
          await o.attendre(1800);

          const bandeauHorsLigne = await liesOfflineLeiste(page);
          o.mesure("a7_bandeau_hors_ligne", bandeauHorsLigne);
          o.ok(!!bandeauHorsLigne && /Kein Netz/.test(bandeauHorsLigne),
            `le bandeau dit HONNÊTEMENT la coupure pendant l'écriture (« Kein Netz ») — lu: ${JSON.stringify(bandeauHorsLigne)}`);
          o.ok(!!bandeauHorsLigne && /1\s*(Änderung wartet|Änderungen warten)/.test(bandeauHorsLigne),
            `UNE SEULE saisie en attente (une entrée par clé, jamais un journal) — lu: ${JSON.stringify(bandeauHorsLigne)}`);

          // ---------- RETOUR DE RÉSEAU ----------
          await horsLigne(false);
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
              `RETOUR DE RÉSEAU SANS DOUBLE COMPTE : le serveur porte EXACTEMENT ${cible} après reload franc (ni perdu à ${basis}, ni doublé/concaténé) — lu: ${JSON.stringify(apresReload)}`);

            // ---------- SOL RENDU (n°431 : vers la CONSTANTE, pas vers « avant ») ----------
            await rendreLeSol();
            solRendu = true;
          }
        } finally {
          // Le réseau d'abord (sans lui, rien ne se rend), le sol ensuite.
          try {
            await horsLigne(false);
            if (!solRendu) {
              const repris = await naviStundenloehne(page, o);
              o.mesure("a7_ecran_repris_pour_rendre_le_sol", repris);
              if (repris) { await rendreLeSol(); solRendu = true; }
            }
          } catch (e) {
            // JAMAIS muet : ce catch existe pour que l'échec de la restitution
            // ne masque pas l'erreur d'origine, pas pour l'avaler. Il MESURE,
            // et l'assertion juste en dessous rougit.
            o.mesure("a7_sol_rendu_fehler", String(e).slice(0, 200));
          }
          o.ok(solRendu,
            `LE SOL EST RENDU : ${MA_OFFLINE} revient à la constante de semis-soll (n°431) quoi qu'il soit arrivé au bord`
            + ` — sinon son Grundlohn reste à ${cible} et fait rougir les sondes voisines`);
        }
      }
    }

    const bilan = o.horsLigneBilan();
    // 03.09.2026 · le compte est ARRÊTÉ au moment où il est jugé : sans cela,
    // les abandons du dernier écran continuaient d'entrer dans un tableau déjà
    // lu, et le chiffre du rapport ne correspondait plus à l'assertion.
    page.off("requestfailed", surRefus);
    o.mesure("a7_refus_provoques", bilan);
    // n°384 · LA VRAIE GARDE. La coupure appartient à la sonde : tout ce qui
    // tombe PENDANT ses fenêtres est son propre ouvrage. Ce qui tombe EN
    // LIGNE ne lui appartient pas — c'est la production qui parle. On juge
    // donc cela, et non un nombre que la sonde fabrique. (Les abandons de
    // requête d'un rechargement, `ERR_ABORTED`, ne sont pas des refus de
    // réseau : ils restent comptés au rapport, jamais jugés ici.)
    const fuiteEnLigne = bilan.detail.filter((t) => t.fenetre === "en ligne" && /ERR_INTERNET_DISCONNECTED/.test(t.grund));
    o.ok(fuiteEnLigne.length === 0,
      `la coupure reste ENFERMÉE dans les fenêtres que la sonde a ouvertes : aucune requête refusée pour absence de réseau hors de celles-ci — ${fuiteEnLigne.length} fuite(s)`
      + (fuiteEnLigne.length ? `, echantillon : ${JSON.stringify(fuiteEnLigne.slice(0, 3))}` : "")
      + ` [refus provoqués : ${bilan.total} en ${bilan.secondes_hors_ligne} s de coupure`
      + ` — ${JSON.stringify(bilan.duree_par_fenetre_s)} ; par fenêtre ${JSON.stringify(bilan.par_fenetre)}`
      + ` ; par nature ${JSON.stringify(bilan.par_nature)}. Le compte suit la DURÉE, jamais le code : n°384]`);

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
