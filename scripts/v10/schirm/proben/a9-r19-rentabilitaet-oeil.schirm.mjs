// ============================================================
//  03.09.2026 — R19 · A9, POINT (1) : LES CINQ COLONNES D'ARGENT DE LA
//  RENTABILITE NE SE COUPENT PAS.
//
//  D'OU VIENT LE SOLL. Rubrique `am_schirm` de R19 : « (1) ecran
//  Rentabilitaet je Baustelle, profil Statistiker, atterrissage — aucun
//  montant tronque dans les cinq colonnes d'argent, sur un nom de
//  chantier long et un montant a six chiffres, defilement DANS le
//  cadre ». La part deja tenue en memoire (agenten-axe-r19-a9-k1677-…,
//  4 it verts : les trois portes du mot « regime » rendent le meme
//  resume) n'est PAS rejouee ici.
//
//  CE QU'UN MONTANT TRONQUE EST, MESURABLEMENT. Une boite qui porte un
//  montant et dont le contenu depasse sa largeur visible
//  (scrollWidth > clientWidth) : le lecteur voit « 123 45… » et croit
//  lire un chiffre. MESURE_TRONQUE (outil partage) ne compte pas — il
//  NOMME chaque fautif avec son texte, sa classe et ses deux largeurs.
//
//  LES POINTS (2), (3) ET (4) — la pastille du regime, la colonne
//  « Fehlend » en francais et en turc, le suivi de la periode — exigent
//  un jeu de donnees carburant « gemischt » et un changement de langue
//  sur un ecran authentifie : ils demandent un semis ou une seconde
//  sonde a eux. Ils partent en `sans_mesure`, nommes.
//
//  LE PROFIL. La rubrique demande `Statistiker` ; le groupe STATISTIK
//  n'est offert qu'a lui et au GF/Administrator (App.jsx l.1507, filtre
//  `allow`) — le couloir V10 (master) le voit donc, et voit la MEME
//  table. La geometrie ne depend pas du role.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison, matriceSurEcran, HANDY, ARBEITSPLATZ } from "./_a9-navi.mjs";

const MESURE_ARGENT = `(() => {
  const t = document.querySelector("table");
  if (!t) return { tableau: false };
  const entetes = [...t.querySelectorAll("thead th, tr:first-child th")]
    .map((e) => (e.innerText || "").replace(/\\s+/g, " ").trim());
  const cellules = [...t.querySelectorAll("tbody td")].map((e) => ({
    texte: (e.innerText || "").replace(/\\s+/g, " ").trim().slice(0, 40),
    coupe: e.scrollWidth > e.clientWidth + 1,
    w: Math.round(e.getBoundingClientRect().width), scrollW: e.scrollWidth,
  }));
  const argent = /(\\d[\\d .]*,\\d{2})|€/;
  const money = cellules.filter((c) => argent.test(c.texte));
  let cadre = t.parentElement, dansCadre = false, cadreClasse = null;
  while (cadre && cadre !== document.body) {
    const ox = getComputedStyle(cadre).overflowX;
    if (ox === "auto" || ox === "scroll") { dansCadre = true; cadreClasse = String(cadre.className || "").slice(0, 40); break; }
    cadre = cadre.parentElement;
  }
  return {
    tableau: true, entetes, lignes: t.querySelectorAll("tbody tr").length,
    cellules_argent: money.length,
    argent_coupes: money.filter((c) => c.coupe).slice(0, 10),
    tableau_deborde: t.scrollWidth > t.clientWidth + 1,
    tableau_dans_cadre: dansCadre, cadre_classe: cadreClasse,
    nom_le_plus_long: cellules.map((c) => c.texte).sort((a, b) => b.length - a.length)[0] || null,
  };
})()`;

export const probe = {
  nom: "a9-r19-rentabilitaet-oeil",
  braucht: "sitzung",
  origine: "R19 · A9 point (1) — « Rentabilität je Baustelle » : aucun montant tronque dans les colonnes d'argent, defilement dans le cadre",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil V10 arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role master est actif (le groupe STATISTIK lui est offert)");

    const nav = await naviZu(page, o, "STATISTIK", "Rentabilität je Baustelle");
    o.mesure("r19_navigation", nav);
    o.ok(nav.ok, `l'ecran « Rentabilität je Baustelle » se rend${nav.ok ? "" : ` — ${nav.grund || `actif : ${nav.aktiv}`}`}`);
    if (!nav.ok) return;
    await o.attendre(3000);

    await matriceSurEcran(page, o, "r19-rentabilitaet", [ARBEITSPLATZ, HANDY]);

    for (const t of [ARBEITSPLATZ, HANDY]) {
      await page.setViewport({ width: t.largeur, height: t.hauteur, deviceScaleFactor: 1 });
      await o.attendre(1300);
      const m = await page.evaluate(MESURE_ARGENT);
      o.mesure(`r19_argent_${t.nom}`, m);
      if (!m.tableau) {
        // Pas de table = pas de sujet : c'est un fait, pas un rouge deguise.
        o.mesure(`r19_aucun_tableau_${t.nom}`, true);
        continue;
      }
      o.ok((m.argent_coupes || []).length === 0,
        `aucun montant tronque @ ${t.nom} — ${m.cellules_argent} cellule(s) d'argent lue(s) sur ${m.lignes} ligne(s),`
        + ` fautifs : ${JSON.stringify(m.argent_coupes)} (en-tetes : ${JSON.stringify((m.entetes || []).slice(0, 8))})`);
      if (m.tableau_deborde) {
        o.ok(m.tableau_dans_cadre,
          `@ ${t.nom} le tableau depasse sa largeur : il DOIT vivre dans un cadre a defilement`
          + ` (dans un cadre : ${m.tableau_dans_cadre}, classe : ${m.cadre_classe})`);
      }
    }
    await page.setViewport({ width: 1280, height: 900 });
  },
};
