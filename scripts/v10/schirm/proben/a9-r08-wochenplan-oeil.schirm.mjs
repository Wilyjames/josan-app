// ============================================================
//  03.09.2026 — R08 · A9 : LA MATRICE DE L'OEIL SUR LE WOCHENPLAN.
//
//  D'OU VIENT LE SOLL. Rubrique `am_schirm` de R08, mot pour mot :
//  « Non jouable en memoire : la matrice de l'Oeil demande un
//  navigateur. CE QUE LA RONDE DOIT SONDER : ecran = Wochenplan (vue
//  "plan") ; fenetre 390x844. Geste 1 : faire defiler la grille
//  horizontalement puis verticalement. ATTENDU : la grille defile DANS
//  SON CADRE (aucun debordement horizontal du body — lois L1/L3),
//  chaque cellule editable >= 44 px de haut (loi du pouce), en-tete de
//  semaine lisible. » Le contenu LOGIQUE est deja prouve en machine
//  (A14) : cette sonde ne le remesure pas, elle mesure l'ECRAN.
//
//  CE QUE « DEFILE DANS SON CADRE » VEUT DIRE, MESURABLEMENT. Deux
//  faits distincts, et la sonde les separe :
//   ① le CORPS de page ne defile pas horizontalement (L1) ;
//   ② la grille, elle, DOIT pouvoir defiler : un cadre a `overflow-x`
//      auto/scroll dont le contenu depasse. Une grille qui ne depasse
//      pas est un fait NORMAL (semaine vide) : on le dit, on ne
//      l'accuse pas.
//  Le geste de defilement est joue pour de vrai (scrollLeft/scrollTop
//  poses puis RELUS) : un cadre qui n'accepte pas le geste rend le meme
//  zero, et c'est ca le defaut — pas la presence d'une classe CSS.
//
//  LE PROFIL. La rubrique demande `einsatzleiter`. Le couloir V10 porte
//  le role master (vollzugriff) : il VOIT le meme Wochenplan et davantage.
//  Les lois de l'Oeil (debordement, taille des cibles) ne dependent pas
//  du role — elles se mesurent sur la grille rendue. Ce que ce profil ne
//  peut PAS trancher (le tiroir de l'assistant, geste 2, qui exige un
//  jour a effectif bloque et un semis) est laisse a `sans_mesure` : une
//  sonde ne seme rien (regle du cadre SCHIRM).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison, matriceSurEcran, HANDY, ARBEITSPLATZ } from "./_a9-navi.mjs";

const MESURE_GRILLE = `(() => {
  const cadres = [...document.querySelectorAll("div, section, table")].filter((e) => {
    const s = getComputedStyle(e);
    const r = e.getBoundingClientRect();
    return r.width > 60 && r.height > 60 && (s.overflowX === "auto" || s.overflowX === "scroll");
  });
  const geste = cadres.map((e) => {
    const avantX = e.scrollLeft, avantY = e.scrollTop;
    e.scrollLeft = 9999; e.scrollTop = 9999;
    const apresX = e.scrollLeft, apresY = e.scrollTop;
    e.scrollLeft = avantX; e.scrollTop = avantY;      // le sol se rend
    return {
      classe: String(e.className || "").slice(0, 50),
      deborde_x: e.scrollWidth > e.clientWidth + 1,
      a_glisse_x: apresX > avantX,
      a_glisse_y: apresY > avantY,
      scrollW: e.scrollWidth, clientW: e.clientWidth,
    };
  });
  // Les cellules editables du plan : ce qui porte un champ de saisie ou un
  // bouton DANS une ligne de grille. On mesure leur HAUTEUR (loi du pouce).
  const cellules = [...document.querySelectorAll("td, .kasten, .plan-cell, [class*=zelle], [class*=cell]")]
    .filter((e) => {
      const r = e.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return false;
      return !!e.querySelector("input, select, textarea, button, [role=button]");
    })
    .map((e) => ({ h: Math.round(e.getBoundingClientRect().height),
      classe: String(e.className || "").slice(0, 40),
      texte: (e.innerText || "").replace(/\\s+/g, " ").trim().slice(0, 30) }));
  const entetes = [...document.querySelectorAll("th, .plan-kopf, .wk-kopf, [class*=kopf], [class*=head]")]
    .map((e) => (e.innerText || "").replace(/\\s+/g, " ").trim()).filter(Boolean).slice(0, 14);
  return { cadres: geste.slice(0, 8), cellules_editables: cellules.length,
    cellules_trop_basses: cellules.filter((c) => c.h < 44).slice(0, 8),
    entetes };
})()`;

export const probe = {
  nom: "a9-r08-wochenplan-oeil",
  braucht: "sitzung",
  origine: "R08 · A9 — Wochenplan au telephone (390x844) : L1/L3, la grille defile dans son cadre, cellules editables >=44px, en-tete lisible",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil V10 arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role master est actif (le Wochenplan complet lui est offert)");

    const nav = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.mesure("r08_navigation", nav);
    o.ok(nav.ok, `l'ecran « Wochenplan » (vue plan) se rend${nav.ok ? "" : ` — ${nav.grund || `actif : ${nav.aktiv}`}`}`);
    if (!nav.ok) return;

    await matriceSurEcran(page, o, "r08-wochenplan", [ARBEITSPLATZ, HANDY]);

    // Le geste du defilement, au telephone, joue pour de vrai.
    await page.setViewport({ width: HANDY.largeur, height: HANDY.hauteur, deviceScaleFactor: 1 });
    await o.attendre(1400);
    try {
      const g = await page.evaluate(MESURE_GRILLE);
      o.mesure("r08_grille_handy390", g);
      const debordants = (g.cadres || []).filter((c) => c.deborde_x);
      o.mesure("r08_cadres_qui_debordent", debordants);
      o.ok((g.cadres || []).length > 0,
        `l'ecran porte au moins un cadre a defilement (lu : ${(g.cadres || []).length}) — sans cadre, une grille large deborderait la page`);
      o.ok(debordants.every((c) => c.a_glisse_x),
        `chaque cadre dont le contenu depasse GLISSE vraiment quand on le pousse`
        + ` (fautifs : ${JSON.stringify(debordants.filter((c) => !c.a_glisse_x).slice(0, 4))})`);
      o.ok((g.cellules_trop_basses || []).length === 0,
        `chaque cellule editable du plan fait >=44 px de haut (loi du pouce) —`
        + ` ${g.cellules_editables} cellule(s) editable(s) lue(s), fautives : ${JSON.stringify(g.cellules_trop_basses)}`);
      o.ok((g.entetes || []).length > 0,
        `l'en-tete de semaine est rendu et lisible (lu : ${JSON.stringify((g.entetes || []).slice(0, 8))})`);
    } finally {
      await page.setViewport({ width: 1280, height: 900 });
    }
  },
};
