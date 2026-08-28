// ============================================================
//  SCHIRM · R01 · A9 (L'ECRAN), poursuite du n°382 — LE CHROME DU
//  TELEPHONE, MESURE AILLEURS QUE DANS LE LOHN.
//
//  POURQUOI CETTE SONDE EXISTE. Le n°382 a ete constate sur deux
//  ecrans du Lohn, et corrige dans styles.js — mais ce qu'il touche
//  (le tiroir de menu, la barre du haut, les onglets, les fleches de
//  mois, les liens d'action) n'appartient PAS au Lohn : c'est le
//  chrome de TOUTE l'app. Un correctif pose sur un ecran et prouve
//  sur ce seul ecran n'est pas prouve : une frontiere se traverse,
//  jamais seulement se nomme (Wortlaut 176). Cette sonde rejoue donc
//  la meme largeur (375 px, handy) sur QUATRE modules etrangers au
//  Lohn : Wochenplan, Material, Fahrzeugliste, Unterkunft.
//
//  CE QU'ELLE JUGE (assertions, donc verdict) :
//    · L1 — aucun defilement horizontal du corps de page. C'est le
//      RISQUE PROPRE du correctif : quatre boutons carres ont grandi
//      (le menu 42->44, la cloche 40->44, les outils 40->44, les
//      fleches 40->44), et une barre qui deborde se lit tout de suite.
//    · LES FAMILLES CORRIGEES — chaque instance visible des selecteurs
//      que le correctif du n°382 a releves fait bien >=44 px, sur ces
//      quatre ecrans-la aussi. Ce qui a ete repare dans le Lohn doit
//      etre repare partout, ou le correctif ment.
//
//  CE QU'ELLE MESURE SANS LE JUGER (o.mesure, aucune assertion), ET
//  POURQUOI. Le balayage L2 COMPLET de ces quatre ecrans : toute cible
//  interactive sous 44 px, quelle que soit sa famille. Ces ecrans
//  n'ont JAMAIS ete balayes par la loi du pouce ; ce que le balayage
//  y trouvera sera du FAIT NEUF, pas une regression de ce tick. Le
//  moteur numerote un fait avant de le policer : rougir ici ferait
//  porter a la Porte — donc a tout deploiement a venir — le poids
//  d'un constat que personne n'a encore instruit. Les chiffres sont
//  au rapport, nommes et comptes ; le tick qui les jugera les y
//  trouvera entiers.
// ============================================================
import { klickText } from "../../gemeinsam.mjs";

// Les quatre ecrans, par le libelle exact de leur entree de menu
// (src/legacy/App.jsx, NAVG l.1201-1213).
const ECRANS = [
  { nom: "wochenplan", klick: "Wochenplan" },
  { nom: "material", klick: "Material", genau: true },
  { nom: "fahrzeugliste", klick: "Fahrzeugliste" },
  { nom: "unterkunft", klick: "Unterkunft", genau: true },
];

// Les selecteurs que le correctif du n°382 a releves a 44 px dans
// styles.js (bloc « loi du pouce », fin de fichier).
const FAMILLES_CORRIGEES = [
  ".side-close", ".side-foot .ui-tgl button", ".side-foot .lang-sel",
  ".side-foot .side-out", ".mvs-grp button.side-grp-h",
  ".burger", ".mbt", ".mbt-lang", ".nbell",
  ".seg2 button", ".mp button", ".wp button", ".linkbtn",
];

// Copie tel quel de lohn-ecran-oeil.schirm.mjs : le role actif est un
// etat CLIENT persistant qui peut etre plus etroit que ce que la
// session permet (lecon A5, 27.08 soir).
async function assurerAdministrator(page, o) {
  const aProtokoll = () => page.evaluate(() => [...document.querySelectorAll(".side-grp-h")]
    .some((b) => /PROTOKOLL/.test((b.innerText || "").trim())));
  if (await aProtokoll()) return true;
  const surChoix = await page.evaluate(() => !document.querySelector(".side-nav"));
  if (!surChoix) {
    const bascule = await klickText(page, "Profil wechseln");
    if (!bascule) { o.mesure("daumen_diag_profil_bascule_absente", true); return false; }
    await o.attendre(1200);
  }
  await klickText(page, "Administrator");
  await o.attendre(1500);
  return aProtokoll();
}

// Mesure DANS la page. isMobile/hasTouch deliberement omis : leur
// bascule fait recharger l'app en production (lecon inscrite en tete
// de lohn-ecran-oeil.schirm.mjs).
const MESURE = (familles) => `(() => {
  const doc = document.scrollingElement || document.documentElement;
  const L1 = doc.scrollWidth <= doc.clientWidth + 1;
  const visibles = (sel) => [...document.querySelectorAll(sel)].filter((e) => {
    const r = e.getBoundingClientRect();
    const s = getComputedStyle(e);
    return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none";
  });
  const decrire = (e) => {
    const r = e.getBoundingClientRect();
    return {
      balise: e.tagName.toLowerCase(),
      texte: (e.innerText || e.value || e.getAttribute("aria-label") || "").trim().slice(0, 40),
      px: Math.round(Math.min(r.width, r.height)),
      classe: String(e.className || "").slice(0, 60),
    };
  };
  // (a) LES FAMILLES CORRIGEES — jugees.
  const familles = {};
  for (const sel of ${JSON.stringify(familles)}) {
    const vus = visibles(sel);
    familles[sel] = { vus: vus.length, sous44: vus.filter((e) => {
      const r = e.getBoundingClientRect();
      return Math.min(r.width, r.height) < 44;
    }).map(decrire) };
  }
  const sous44 = Object.values(familles).reduce((n, f) => n + f.sous44.length, 0);
  // (b) LE BALAYAGE COMPLET — mesure seule, jamais jugee ici.
  const balayage = [];
  for (const e of visibles("button, a[href], input, select, textarea, [role=button]")) {
    const r = e.getBoundingClientRect();
    if (Math.min(r.width, r.height) >= 44) continue;
    if (getComputedStyle(e).pointerEvents === "none") continue;
    balayage.push(decrire(e));
  }
  return { L1, familles, familles_sous44: sous44, balayage_nb: balayage.length, balayage: balayage.slice(0, 40) };
})()`;

export const probe = {
  nom: "chrome-handy-daumen",
  braucht: "sitzung",
  origine: "n°382 (poursuite) — le chrome du telephone hors du Lohn",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    await o.attendre(3000);
    const surLaMaison = await page.evaluate(() => !document.querySelector("input[type=password]"));
    o.ok(surLaMaison, "le profil V10 arrive connecte (aucun formulaire de connexion)");
    if (!surLaMaison) return;
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif (groupe PROTOKOLL visible)");

    for (const e of ECRANS) {
      await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
      await o.attendre(400);
      await klickText(page, e.klick, e.genau ? { genau: true } : undefined);
      // Premier lauf ROUGE, et ce n'etait pas l'app : « section.sec » est le
      // gabarit des ecrans du Lohn, pas une loi de l'app. Le Wochenplan se
      // rend dans sa propre barre d'outils (.plan-toolbar) sans une seule
      // <section class=sec> — un instrument qui ne connait qu'un gabarit
      // declare absent tout ce qui est bati autrement. On demande donc au
      // CONTENU d'etre la, pas a une classe precise d'y etre.
      let rendu = false;
      for (let i = 0; i < 10 && !rendu; i++) {
        await o.attendre(600);
        rendu = await page.evaluate(() => {
          const c = document.querySelector(".content") || document.querySelector(".main");
          return !!c && c.querySelectorAll("button, table, input, select").length > 2;
        });
      }
      o.ok(rendu, `l'ecran « ${e.klick} » se rend (contenu interactif dans .content)`);
      if (!rendu) continue;

      await page.setViewport({ width: 375, height: 812, deviceScaleFactor: 1 });
      await o.attendre(700);
      const m = await page.evaluate(MESURE(FAMILLES_CORRIGEES));
      o.mesure(`${e.nom}_handy`, m);
      o.ok(m.L1, `${e.nom} @ handy (375px) — L1 : pas de defilement horizontal du corps de page`);
      o.ok(m.familles_sous44 === 0,
        `${e.nom} @ handy — les familles relevees par le correctif du n°382 font >=44px ICI AUSSI`
        + ` — ${m.familles_sous44} sous le seuil : ${JSON.stringify(Object.entries(m.familles)
          .filter(([, f]) => f.sous44.length).map(([sel, f]) => ({ sel, ex: f.sous44.slice(0, 3) })))}`);
      await page.screenshot({ path: `v10-n382-chrome-${e.nom}-handy.jpeg`, type: "jpeg", quality: 70 });
    }
    await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  },
};
