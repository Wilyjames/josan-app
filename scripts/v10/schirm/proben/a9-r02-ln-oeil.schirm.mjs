// ============================================================
//  04.09.2026 — R02 · A9 : LA MATRICE DE L'OEIL SUR LA LISTE DES
//  LEISTUNGSNACHWEISE.
//
//  D'OU VIENT LE SOLL. Rubrique `am_schirm` de R02/A9 : « matrice de
//  l'Oeil sur (a) la Baustellenbox, (b) la liste des LN, (c) l'ecran de
//  controle ; ATTENDU : les tableaux defilent DANS leur cadre (aucun
//  debordement horizontal de la page) ». Le point (b) est le seul des
//  trois qui s'atteint sans rien semer : il porte l'entree « Leistungs-
//  nachweise » du groupe PLANUNG (App.jsx, NAVG). Les points (a) et (c)
//  exigent la semaine a 20 boxes x 5 jours du banc A14 — un SEMIS, que
//  le cadre SCHIRM interdit a une sonde : ils restent `sans_mesure`.
//
//  LE PROFIL. La rubrique nomme LN-Manager puis Sakra ; le couloir V10
//  porte le role master, a qui le meme ecran est offert (NAVG, filtre
//  `allow`). Les trois lois de l'Oeil ne dependent pas du role.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison, matriceSurEcran, HANDY, HANDY360, ARBEITSPLATZ } from "./_a9-navi.mjs";

export const probe = {
  nom: "a9-r02-ln-oeil",
  braucht: "sitzung",
  origine: "R02 · A9 point (b) — la liste des LN : aucun debordement horizontal, les tableaux defilent dans leur cadre",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil V10 arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role master est actif (le groupe PLANUNG lui est offert)");

    const nav = await naviZu(page, o, "PLANUNG", "Leistungsnachweise");
    o.mesure("r02_navigation", nav);
    o.ok(nav.ok, `l'ecran « Leistungsnachweise » se rend${nav.ok ? "" : ` — ${nav.grund || `actif : ${nav.aktiv}`}`}`);
    if (!nav.ok) return;
    await o.attendre(2500);

    // Ce que l'ecran DIT : un tableau, ou une phrase de vide. Jamais un blanc.
    const corps = await page.evaluate(() => {
      const t = (document.body.innerText || "").replace(/\s+/g, " ").trim();
      return { longueur: t.length, debut: t.slice(0, 220), tableaux: document.querySelectorAll("table").length };
    });
    o.mesure("r02_corps", corps);
    o.ok(corps.longueur > 40, `l'ecran porte un texte (ni blanc ni squelette) — ${corps.longueur} caracteres lus`);

    await matriceSurEcran(page, o, "r02-ln", [ARBEITSPLATZ, HANDY, HANDY360]);
  },
};
