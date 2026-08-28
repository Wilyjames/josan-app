// ============================================================
//  SCHIRM · R01 · A9 (L'ÉCRAN) — la matrice de l'Œil, jouée sur les
//  écrans du Lohn EN PRODUCTION, AVEC SESSION (là où l'Œil lui-même
//  — scripts/v10/oeil/oeil.mjs — ne mesure qu'un seul écran PUBLIC,
//  l'Anmeldung, sur un build local : l'app n'a aucune route par écran
//  et aucune session ne s'y ouvre).
//
//  ORIGINE, verbatim (dossier R01, rubrique A9) : « Matrice de l'Œil
//  sur les écrans du Lohn (sondes de session) : largeurs, thèmes, lois
//  L1 à L4 ; les tableaux de paie défilent dans leur cadre, aucun
//  montant tronqué. »
//
//  CE QUE CETTE SONDE MESURE, aux TROIS largeurs de l'Œil (handy 375,
//  tablette 768, arbeitsplatz 1440 — même matrice, mêmes noms), sur
//  DEUX écrans réels du Lohn (LOHN-MONAT — AUTOMATISCH, le tableau
//  récapitulatif de tous les Mitarbeiter ; STUNDENZETTEL/Nachweis, le
//  damier et le panneau Lohnkosten d'un témoin) :
//    L1 — aucun défilement horizontal du CORPS de page ;
//    L2 — sur handy (mobile), toute cible interactive visible fait au
//         moins 44 px dans sa plus petite dimension (loi du pouce) ;
//    L3 — tout tableau plus large que son cadre défile dans un
//         ancêtre à overflow-x auto/scroll (`.table-scroll`, styles.js
//         l.306/1540/2746) — jamais le corps de page ;
//    « aucun montant tronqué » — aucune cellule dont le texte rendu
//         porte « € » ne déborde de sa PROPRE boîte (scrollWidth >
//         clientWidth) : un texte qui s'enveloppe grandit en hauteur,
//         jamais en largeur — un dépassement horizontal est le signe
//         d'un montant coupé, pas d'un retour à la ligne normal.
//
//  L4 (zéro erreur console) N'EST PAS RÉ-IMPLÉMENTÉE ICI : le CADRE
//  SCHIRM lui-même (scripts/v10/schirm/schirm.mjs l.142-186) capte déjà
//  TOUTE erreur de console sur `page` du premier geste au dernier et
//  fait rougir le VERDICT de la sonde entière — dupliquer cette loi
//  ferait double emploi avec ce que la doctrine du cadre garantit déjà
//  à CHAQUE sonde « sitzung ».
//
//  CE QUI RESTE HORS PORTÉE, ET POURQUOI (même famille de risque que la
//  moitié non fermée d'A8, `lohn-export-bleibt-deutsch.schirm.mjs`) :
//  le THÈME (hell/dunkel) N'EST PAS BASCULÉ. Lu dans le code avant
//  d'écrire cette sonde (src/legacy/App.jsx l.328, 413, 1559, 1600,
//  8740) : le bouton 🌙/☀️ écrit `ui.theme` dans la MÊME clé GLOBALE
//  `app:ui` que la langue et la taille de police (persistée par
//  `spiegelSchreiben`, comme `app:stammdaten`) — ce n'est ni une
//  préférence de navigateur ni de profil, et rien ne lit
//  `prefers-color-scheme` (contrairement à l'Œil local, qui peut se le
//  permettre parce qu'il tourne sur un build isolé, jamais sur la
//  production réelle). Le basculer depuis cette sonde changerait le
//  thème affiché à TOUS les utilisateurs réels de josan-cockpit.de
//  jusqu'à restauration — un risque que Wortlaut 174 interdit
//  d'assumer pour une mesure. Cette sonde mesure donc les TROIS
//  largeurs sur le SEUL thème par défaut (« hell »), sans y toucher ;
//  la piste pour qui fermera l'autre moitié est la même qu'A8 : un
//  réglage par Mitarbeiter, ou un appel direct au rendu SANS passer
//  par `setUi`/`spiegelSchreiben`.
//
//  LEÇON PAYÉE EN ÉCRIVANT CETTE SONDE, PAS UN DÉFAUT DE L'APP :
//  `page.setViewport({ isMobile: true, hasTouch: true })` — la même
//  émulation que l'Œil (`oeil.mjs`) utilise SANS conséquence sur son
//  build local isolé — fait RECHARGER l'app en PRODUCTION, avec
//  session : l'écran retombe sur « JOSAN COCKPIT WIRD GELADEN » et
//  toute la navigation faite jusque-là (rôle, section, Mitarbeiter,
//  mois) est perdue, pour les TROIS largeurs restantes de la boucle
//  (mesuré : `document.querySelectorAll("table")` rend 0 aux trois
//  largeurs après le premier changement `isMobile`). Ce n'est pas un
//  bord réel — aucun utilisateur ne bascule son appareil en mode
//  tactile EN COURS DE SESSION — c'est un artefact de l'INSTRUMENT
//  (changer le drapeau `mobile` de l'émulation Chrome force une
//  réinitialisation du contexte). Cette sonde mesure donc les trois
//  largeurs SANS `isMobile`/`hasTouch` (largeur/hauteur seules,
//  responsive par CSS media query, comme le reste de l'app) — L2 (la
//  loi du pouce) reste mesurée à la largeur `handy`, simplement sans
//  émulation tactile.
// ============================================================
import { klickText } from "../../gemeinsam.mjs";

const MA = "P-R01-VOLLZEIT";
const MONAT = "2026-08";

const LARGEURS = [
  { nom: "handy", largeur: 375, hauteur: 812, mobile: true },
  { nom: "tablette", largeur: 768, hauteur: 1024, mobile: false },
  { nom: "arbeitsplatz", largeur: 1440, hauteur: 900, mobile: false },
];

// Copié tel quel de lohn-verlauf-temoin.schirm.mjs (A13) : le rôle
// actif est un état CLIENT persistant qui peut être plus étroit que ce
// que la session permet (leçon A5, 27.08 soir) — on l'élargit toujours
// explicitement plutôt que de le supposer hérité d'un lauf antérieur.
async function assurerAdministrator(page, o) {
  const aProtokoll = () => page.evaluate(() => [...document.querySelectorAll(".side-grp-h")]
    .some((b) => /PROTOKOLL/.test((b.innerText || "").trim())));
  if (await aProtokoll()) return true;
  const surChoix = await page.evaluate(() => !document.querySelector(".side-nav"));
  if (!surChoix) {
    const bascule = await klickText(page, "Profil wechseln");
    if (!bascule) { o.mesure("a9_diag_profil_bascule_absente", true); return false; }
    await o.attendre(1200);
  }
  await klickText(page, "Administrator");
  await o.attendre(1500);
  return aProtokoll();
}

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

async function versNachweis(page, o) {
  const geste = async () => {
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

async function waehleImNachweis(page, name, monat) {
  await page.evaluate((name, monat) => {
    const s = [...document.querySelectorAll("section.sec")].find((x) => /STUNDENZETTEL/.test((x.querySelector(".sec-t") || {}).innerText || ""));
    const sels = s.querySelectorAll(".kf-lt-akt select");
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(sels[0], name); sels[0].dispatchEvent(new Event("change", { bubbles: true }));
    setter.call(sels[1], monat); sels[1].dispatchEvent(new Event("change", { bubbles: true }));
  }, name, monat);
}

// ---------- les lois, mesurées DANS la page — même méthode que l'Œil
// (scripts/v10/oeil/oeil.mjs MESURE_LOIS), restreinte à L1/L2/L3 et à
// la clause « montant tronqué » (L4 est du ressort du cadre SCHIRM). ----------
const MESURE_ECRAN = (estMobile) => `(() => {
  const doc = document.scrollingElement || document.documentElement;
  const L1 = doc.scrollWidth <= doc.clientWidth + 1;
  const visibles = (sel) => [...document.querySelectorAll(sel)].filter((e) => {
    const r = e.getBoundingClientRect();
    const s = getComputedStyle(e);
    return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none";
  });
  let L2 = { verdict: true, fautifs: [], hors_cible: [] };
  if (${estMobile}) {
    for (const e of visibles("button, a[href], input, select, textarea, [role=button]")) {
      const r = e.getBoundingClientRect();
      const min = Math.min(r.width, r.height);
      if (min >= 44) continue;
      // n°382 : la loi du pouce parle des cibles INTERACTIVES. Un element
      // que le doigt TRAVERSE (pointer-events:none) n'est pas une cible :
      // le grossir n'aiderait personne et repousserait les vraies cibles.
      // Il n'est pas SILENCIEUSEMENT ecarte pour autant — il est compte a
      // part, dans << hors_cible >>, pour que le jour ou quelqu'un rend inerte
      // un bouton qui devait agir, la mesure le dise encore.
      if (getComputedStyle(e).pointerEvents === "none") {
        L2.hors_cible.push({
          balise: e.tagName.toLowerCase(),
          texte: (e.innerText || e.value || e.getAttribute("aria-label") || "").trim().slice(0, 40),
          px: Math.round(min),
          classe: String(e.className || "").slice(0, 60),
        });
        continue;
      }
      L2.fautifs.push({
        balise: e.tagName.toLowerCase(),
        texte: (e.innerText || e.value || e.getAttribute("aria-label") || "").trim().slice(0, 40),
        px: Math.round(min),
        w: Math.round(r.width),
        h: Math.round(r.height),
        classe: String(e.className || "").slice(0, 60),
        parent: String((e.parentElement || {}).className || "").slice(0, 40),
      });
    }
    L2.verdict = L2.fautifs.length === 0;
  }
  let L3 = { verdict: true, fautifs: [] };
  for (const e of visibles("table")) {
    if (e.scrollWidth <= e.clientWidth + 1) continue;
    let a = e.parentElement, cadre = false;
    while (a && a !== document.body) {
      const o = getComputedStyle(a).overflowX;
      if (o === "auto" || o === "scroll") { cadre = true; break; }
      a = a.parentElement;
    }
    if (!cadre) L3.fautifs.push({ balise: e.tagName.toLowerCase(), classe: String(e.className).slice(0, 60) });
  }
  L3.verdict = L3.fautifs.length === 0;

  // « aucun montant tronqué » : toute cellule dont le texte RENDU porte
  // « € » et dont le contenu déborde de SA PROPRE boîte en LARGEUR — un
  // retour à la ligne normal grandit en hauteur, jamais en largeur.
  const tronques = [];
  let cellulesMontant = 0;
  for (const td of visibles("td, th")) {
    const t = (td.innerText || "").trim();
    if (!/€/.test(t)) continue;
    cellulesMontant += 1;
    if (td.scrollWidth > td.clientWidth + 1) tronques.push({
      texte: t.slice(0, 40), scrollWidth: td.scrollWidth, clientWidth: td.clientWidth,
    });
  }
  return { L1, L2, L3, tronques, cellulesMontant, tables: visibles("table").length };
})()`;

async function mesureTroisLargeurs(page, o, ecranNom) {
  const parLargeur = {};
  for (const l of LARGEURS) {
    // isMobile/hasTouch délibérément OMIS — voir la leçon en tête de fichier :
    // l'émulation tactile de Chrome force un rechargement de l'app en
    // production. Largeur/hauteur seules suffisent au CSS responsive.
    await page.setViewport({ width: l.largeur, height: l.hauteur, deviceScaleFactor: 1 });
    await o.attendre(700);
    const m = await page.evaluate(MESURE_ECRAN(l.mobile));
    parLargeur[l.nom] = m;
    o.mesure(`${ecranNom}_${l.nom}`, m);

    o.ok(m.L1, `${ecranNom} @ ${l.nom} (${l.largeur}px) — L1 : pas de défilement horizontal du corps de page (scrollWidth/clientWidth lus)`);
    if (l.mobile) {
      // n°382 (28.08) : cette phrase n'affichait QUE `slice(0, 5)` sans dire
      // combien il y en avait — le constat n°382 a donc nomme CINQ boutons
      // quand la mesure en portait QUARANTE-QUATRE. Un plafond d'affichage
      // muet se lit comme une liste complete. Le NOMBRE passe desormais
      // devant l'echantillon ; la liste entiere reste dans `o.mesure`.
      o.ok(m.L2.verdict, `${ecranNom} @ ${l.nom} — L2 : toute cible interactive fait ≥44px (loi du pouce) — ${m.L2.fautifs.length} fautif(s), ${(m.L2.hors_cible || []).length} hors cible (doigt traversant), echantillon des 5 premiers fautifs : ${JSON.stringify(m.L2.fautifs.slice(0, 5).map((f) => ({ t: f.texte, px: f.px, c: f.classe })))}`);
    }
    o.ok(m.tables > 0, `${ecranNom} @ ${l.nom} — au moins un tableau de paie rendu (lu : ${m.tables})`);
    o.ok(m.L3.verdict, `${ecranNom} @ ${l.nom} — L3 : les tableaux plus larges que leur cadre défilent dans un ancêtre à overflow-x (jamais le corps de page) — fautifs : ${JSON.stringify(m.L3.fautifs.slice(0, 5))}`);
    o.ok(m.cellulesMontant > 0, `${ecranNom} @ ${l.nom} — au moins une cellule « € » lue (lu : ${m.cellulesMontant})`);
    o.ok(m.tronques.length === 0, `${ecranNom} @ ${l.nom} — aucun montant tronqué (${m.tronques.length} cellule(s) « € » débordant de sa propre boîte) — ${JSON.stringify(m.tronques.slice(0, 3))}`);

    await page.screenshot({ path: `v10-r01-a9-${ecranNom}-${l.nom}.jpeg`, type: "jpeg", quality: 70 });
  }
  return parLargeur;
}

export const probe = {
  nom: "lohn-ecran-oeil",
  braucht: "sitzung",
  origine: "R01 · A9 (L'ÉCRAN) — matrice de l'Œil sur les écrans du Lohn",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    await o.attendre(3000);
    const surLaMaison = await page.evaluate(() => !document.querySelector("input[type=password]"));
    o.ok(surLaMaison, "le profil V10 arrive connecté (aucun formulaire de connexion)");
    if (!surLaMaison) return;

    const aAdmin = await assurerAdministrator(page, o);
    o.ok(aAdmin, "le rôle Administrator est actif (vollzugriff, groupe PROTOKOLL visible)");

    // ---------- écran 1 : LOHN-MONAT — AUTOMATISCH (module, récapitulatif de tous les Mitarbeiter) ----------
    const pretModule = await naviLohnAutomatisch(page, o);
    o.ok(pretModule, "l'écran « LOHN-MONAT — AUTOMATISCH » (module) se rend");
    if (pretModule) await mesureTroisLargeurs(page, o, "lohn-monat-module");

    // ---------- écran 2 : STUNDENZETTEL (Nachweis), témoin P-R01-VOLLZEIT / 2026-08 ----------
    // Revenir d'abord à la largeur de nav par défaut (le clic « Nachweis »
    // se fait sur l'écran encore ouvert par l'étape précédente, qui a fini
    // au dernier viewport de la boucle ci-dessus — 1440px, sans conséquence
    // pour un onglet).
    const pretNachweis = await versNachweis(page, o);
    o.ok(pretNachweis, "l'onglet « Nachweis » se rend");
    if (pretNachweis) {
      await waehleImNachweis(page, MA, MONAT);
      await o.attendre(1800);
      await mesureTroisLargeurs(page, o, "lohn-nachweis-p-r01-vollzeit");
    }

    // remise au viewport par défaut du cadre SCHIRM, par hygiène (aucune
    // donnée touchée : ce geste ne lit et n'écrit rien).
    await page.setViewport({ width: 1280, height: 900 });
  },
};
