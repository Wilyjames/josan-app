// ============================================================
//  03.09.2026 — R07 · A9, POINT (a) : LA MATRICE « ALLE MITARBEITER ×
//  DOKUMENTTYPEN » AU TELEPHONE.
//
//  D'OU VIENT LE SOLL. Rubrique `am_schirm` de R07 : « Le depot ne porte
//  ni jsdom ni @testing-library/react — aucun composant ne peut etre
//  rendu en memoire. A SONDER PAR LA RONDE, ecran "Verwaltung › Dokumente
//  & Scheine" : (a) matrice Oeil "Alle Mitarbeiter × Dokumenttypen",
//  69 lignes — geste : faire defiler la grille au telephone (390 px) ;
//  attendu : la grille defile DANS son cadre, la page ne defile pas
//  horizontalement, la colonne des noms reste lisible ; (b) radar "WER
//  IST NICHT PLANBAR (n)" — attendu : le meme n que le GF-Cockpit et le
//  Teamleiter au meme instant. »
//
//  CE QUE CETTE SONDE PREND ET CE QU'ELLE LAISSE. Elle joue (a) : la
//  matrice, entierement mesurable a l'ecran sans rien semer. Elle
//  MESURE le nombre du radar (b) et le rend au rapport, mais elle ne
//  tranche pas (b) : comparer trois ecrans AU MEME INSTANT demande de
//  visiter le GF-Cockpit et le Teamleiter dans la meme seconde — c'est
//  une sonde a soi, pas une assertion glissee ici. Le chiffre lu est
//  donc consigne pour qui la jouera.
//
//  LA COLONNE DES NOMS « RESTE LISIBLE » : mesurable. Dans un cadre qui
//  defile, on POUSSE la grille a droite et on relit la premiere colonne :
//  si elle est collante (position: sticky) elle est encore visible ; si
//  elle a disparu de l'ecran, le lecteur perd le nom de la ligne qu'il
//  lit. La sonde rend les deux faits (sticky lu, visible apres poussee).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison, matriceSurEcran, HANDY, ARBEITSPLATZ } from "./_a9-navi.mjs";

const MESURE_MATRICE = `(() => {
  const cadre = [...document.querySelectorAll("div, section")].find((e) => {
    const s = getComputedStyle(e);
    return (s.overflowX === "auto" || s.overflowX === "scroll") && e.querySelector("table");
  });
  const t = document.querySelector("table");
  let nomsApres = null, sticky = null, aGlisse = null;
  if (cadre && t) {
    const premiere = t.querySelector("tbody tr td, tbody tr th");
    sticky = premiere ? getComputedStyle(premiere).position : null;
    const avant = cadre.scrollLeft;
    cadre.scrollLeft = 9999;
    aGlisse = cadre.scrollLeft > avant;
    const r = premiere ? premiere.getBoundingClientRect() : null;
    nomsApres = r ? { left: Math.round(r.left), right: Math.round(r.right),
      visible: r.right > 0 && r.left < window.innerWidth,
      texte: (premiere.innerText || "").trim().slice(0, 30) } : null;
    cadre.scrollLeft = avant;                   // le sol se rend
  }
  const radar = (document.body.innerText || "").match(/NICHT PLANBAR[^\\n]*/i);
  return {
    tableaux: document.querySelectorAll("table").length,
    lignes: t ? t.querySelectorAll("tbody tr").length : 0,
    colonnes: t ? (t.querySelector("tr") ? t.querySelector("tr").children.length : 0) : 0,
    cadre_present: !!cadre,
    cadre_classe: cadre ? String(cadre.className || "").slice(0, 50) : null,
    a_glisse: aGlisse,
    colonne_noms_position: sticky,
    colonne_noms_apres_poussee: nomsApres,
    radar_ligne: radar ? radar[0].slice(0, 120) : null,
  };
})()`;

export const probe = {
  nom: "a9-r07-dokumente-matrix",
  braucht: "sitzung",
  origine: "R07 · A9 point (a) — « Dokumente & Scheine » : la matrice Mitarbeiter × Dokumenttypen defile dans son cadre au telephone, la page non",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil V10 arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role master est actif (l'ecran de la Verwaltung lui est offert)");

    const nav = await naviZu(page, o, "PERSONAL & KOSTEN", "Dokumente & Befähigungen");
    o.mesure("r07_navigation", nav);
    o.ok(nav.ok, `l'ecran « Dokumente & Scheine » se rend${nav.ok ? "" : ` — ${nav.grund || `actif : ${nav.aktiv}`}`}`);
    if (!nav.ok) return;
    await o.attendre(2500);

    await matriceSurEcran(page, o, "r07-dokumente", [ARBEITSPLATZ, HANDY]);

    await page.setViewport({ width: HANDY.largeur, height: HANDY.hauteur, deviceScaleFactor: 1 });
    await o.attendre(1600);
    try {
      const m = await page.evaluate(MESURE_MATRICE);
      o.mesure("r07_matrice_handy390", m);
      o.ok(m.tableaux > 0, `la matrice est rendue (tableaux : ${m.tableaux}, ${m.lignes} ligne(s) × ${m.colonnes} colonne(s))`);
      if (m.tableaux > 0) {
        o.ok(m.cadre_present,
          `la matrice vit DANS un cadre a defilement (classe lue : ${m.cadre_classe}) — sans lui elle pousserait la page`);
        if (m.cadre_present && m.a_glisse !== null) {
          o.ok(m.a_glisse === true || m.colonnes <= 3,
            `la grille GLISSE quand on la pousse au telephone (a_glisse : ${m.a_glisse}, ${m.colonnes} colonne(s))`);
        }
        o.ok(!!(m.colonne_noms_apres_poussee && m.colonne_noms_apres_poussee.visible),
          `apres avoir pousse la grille a droite, la colonne des noms reste LISIBLE`
          + ` (position CSS : ${m.colonne_noms_position} ; lu : ${JSON.stringify(m.colonne_noms_apres_poussee)})`);
      }
      // (b) : le chiffre du radar est CONSIGNE, pas tranche ici (voir l'en-tete).
      o.mesure("r07_radar_nicht_planbar_lu", m.radar_ligne);
    } finally {
      await page.setViewport({ width: 1280, height: 900 });
    }
  },
};
