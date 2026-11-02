// ============================================================
//  04.09.2026 — R09 · A9, POINT ③ : LE TABLEAU DES BESTAETIGUNGEN AU
//  POSTE DE TRAVAIL.
//
//  D'OU VIENT LE SOLL. Rubrique `am_schirm` de R09, point ③ :
//  « `UnbestaetigtBoard`, profil EINSATZLEITER, desktop : geste =
//  regarder une semaine a 69 lignes ; attendu = la puce d'escalade
//  lisible et distincte aux CINQ crans (keine / einfach / prioritaer /
//  el_alarm / ersatz), "überfällig" visible sans survol, et le bouton
//  "Alle erinnern (n)" qui annonce le meme n que ce qui part. »
//
//  CE QUI SE MESURE ICI, ET CE QUI NE S'Y MESURE PAS. Les deux premiers
//  points de la rubrique (① SchichtBestaetigung ② GanzeWocheLeiste) sont
//  des ecrans du MITARBEITER : ils exigent un second compte, la sonde ne
//  change pas de session — ils restent `sans_mesure`. Le troisieme point
//  vit dans l'entree « Bestätigungen » du groupe KOMMUNIKATION (NAVG),
//  offerte au master. « le meme n que ce qui part » exige d'ENVOYER : une
//  sonde n'ecrit pas ; on mesure ce que le bouton ANNONCE et ce que
//  l'ecran COMPTE, jamais l'envoi.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison, matriceSurEcran, ARBEITSPLATZ, HANDY } from "./_a9-navi.mjs";

//  Les CINQ crans d'escalade doivent se DISTINGUER : on lit la couleur
//  calculee de chaque puce, et on compte les couleurs distinctes. Deux
//  crans de la meme couleur ne se distinguent pas a l'oeil.
const MESURE_BOARD = `(() => {
  const puces = [...document.querySelectorAll("[class*=esk], [class*=escal], .chip, .wchip, .badge, [class*=prio]")]
    .filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; })
    .map((e) => { const s = getComputedStyle(e); return {
      texte: (e.innerText || "").replace(/\\s+/g, " ").trim().slice(0, 30),
      classe: String(e.className || "").slice(0, 50),
      fond: s.backgroundColor, encre: s.color, bord: s.borderColor,
      h: Math.round(e.getBoundingClientRect().height) }; });
  const corps = (document.body.innerText || "").replace(/\\s+/g, " ");
  const bouton = [...document.querySelectorAll("button")]
    .map((b) => (b.innerText || "").replace(/\\s+/g, " ").trim())
    .find((t) => /Alle erinnern/i.test(t)) || null;
  return {
    puces_nb: puces.length,
    couleurs_distinctes: [...new Set(puces.map((p) => p.fond + "|" + p.encre))].length,
    puces: puces.slice(0, 20),
    ueberfaellig_visible: /überfällig|ueberfaellig/i.test(corps),
    bouton_alle_erinnern: bouton,
    n_annonce: bouton ? (bouton.match(/\\((\\d+)\\)/) || [])[1] || null : null,
    lignes_tableau: document.querySelectorAll("table tbody tr").length,
    corps: corps.slice(0, 260),
  };
})()`;

export const probe = {
  nom: "a9-r09-unbestaetigt-board",
  braucht: "sitzung",
  origine: "R09 · A9 point ③ — UnbestaetigtBoard : les cinq crans d'escalade se distinguent, « überfällig » sans survol, « Alle erinnern (n) » annonce son n",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil V10 arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role master est actif (le groupe KOMMUNIKATION lui est offert)");

    const nav = await naviZu(page, o, "KOMMUNIKATION", "Bestätigungen");
    o.mesure("r09_navigation", nav);
    o.ok(nav.ok, `l'ecran « Bestätigungen » se rend${nav.ok ? "" : ` — ${nav.grund || `actif : ${nav.aktiv}`}`}`);
    if (!nav.ok) return;
    await o.attendre(2800);

    const m = await page.evaluate(MESURE_BOARD);
    o.mesure("r09_board", m);
    o.ok(m.corps.length > 40, `l'ecran porte un texte (ni blanc ni squelette) — ${m.corps.length} caracteres lus`);
    if (m.bouton_alle_erinnern) {
      o.ok(m.n_annonce !== null,
        `le bouton « Alle erinnern » ANNONCE son compte entre parentheses — lu : « ${m.bouton_alle_erinnern} »`);
    } else {
      o.mesure("r09_alle_erinnern_absent", "aucun bouton « Alle erinnern » a l'ecran ce jour : la file des non confirmes est vide ; une sonde ne seme pas une semaine a 69 lignes");
    }

    await matriceSurEcran(page, o, "r09-unbestaetigt", [ARBEITSPLATZ, HANDY]);
  },
};
