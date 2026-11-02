// ============================================================
//  05.09.2026 (soir) — voie2, KONF2, QUATRIEME COMPLEMENT, S21 L4 SEUL.
//  Elena Popa preexistait deja (semee par une vague anterieure du meme
//  jour) : le passage principal a donc saute le bloc de creation, qui
//  seul lisait la colonne Sprache/la langue posee. Lecture directe, EN
//  PLACE, de sa ligne Stammdaten (aucune ecriture) : la colonne existe-
//  t-elle, et porte-t-elle "ro" pour Elena ?
//
//  ------------------------------------------------------------
//  05.09.2026 (nuit) — CORRECTION D'INSTRUMENT (correcteur S21, KONF2).
//  CE PASSAGE A RENDU ROUGE UNE COLONNE QUI VA BIEN. Deux fautes, nommees
//  ici et reparees dans `_s21-stammdaten-lesen.mjs` :
//
//   (1) `rows.find(r => r.innerText.includes("Elena Popa"))` — dans la
//       table MITARBEITER le nom est un CHAMP DE SAISIE (App.jsx l.12046 :
//       `<td data-lbl={tt("Name")}><input className="inp cell" value=
//       {m.name} …>`), et la valeur d'un `<input>` n'appartient pas a
//       `innerText`. Cette recherche ne pouvait donc tomber QUE sur la
//       seule table de l'ecran qui ecrit le nom en TEXTE : STUNDENLÖHNE
//       (App.jsx l.8186 : `<td className="b">{m.name}`) — celle qui porte
//       Vertrag / StKl. / Std. / Zusätze. L'« extrait hors-sujet » que ce
//       complement a rapporte EST cette ligne-la : l'instrument a lu
//       juste, dans la mauvaise table.
//
//   (2) `document.querySelectorAll("table.tbl thead th")` — les `th` des
//       SIX tables de l'ecran, a la file. « Sprache » y sortait en
//       position 8 ; dans SA table elle est la 6e (index 5). Les
//       « en-tetes groupes/repetes » observes etaient les en-tetes des
//       tables VOISINES, pas un colspan.
//
//  Ce passage rejoue desormais LES DEUX lectures sur le MEME instantane :
//  la fautive (piece a conviction du faux rouge) et la juste. Toujours
//  AUCUNE ecriture — lecture seule, sur un homme de la troupe partagee.
//  ------------------------------------------------------------
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { instantaneStammdaten, lireSpracheMA, lireSpracheAncienne } from "./_s21-stammdaten-lesen.mjs";

export const probe = {
  nom: "s21-supplement4-konf2-voie2",
  braucht: "sitzung",
  origine: "complement 4 KONF2 voie2 — lecture seule de la colonne Sprache (S21 L4) sur Elena Popa deja seme ; instrument corrige la nuit du 05.09",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `SUPP4 : session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "SUPP4 : role Administrator actif");
    const navSt = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.ok(navSt.ok, `SUPP4 : VERWALTUNG > Stammdaten atteint${navSt.ok ? "" : ` — ${navSt.grund}`}`);
    if (!navSt.ok) return;
    await o.attendre(1800);

    const CIBLE = "Elena Popa";
    const instantane = await page.evaluate(instantaneStammdaten, CIBLE);
    // L'instantane est minuscule (deux lignes par table au plus) : on le garde
    // ENTIER au rapport — c'est lui qui permet de REJUGER sans rejouer.
    o.mesure("supp4_s21_instantane_stammdaten", instantane);

    const juste = lireSpracheMA(instantane, CIBLE);
    const ancienne = lireSpracheAncienne(instantane, CIBLE);
    o.mesure("supp4_s21_lecture_juste", juste);
    o.mesure("supp4_s21_lecture_ancienne_piece_a_conviction", ancienne);

    // Le faux rouge, montre a l'ecran : les deux lectures ne parlent pas de la
    // meme table. Ce n'est pas une assertion sur l'application — c'est la
    // preuve, dans le rapport, que le ROUGE du 05.09 au soir etait un defaut
    // d'instrument. On ne le fait donc pas rougir : on le CONSIGNE.
    o.mesure("supp4_s21_les_deux_tables", {
      juste: juste.tableClasse || null,
      ancienne: ancienne.tableClasse || null,
      memeTable: (juste.tableClasse || null) === (ancienne.tableClasse || null),
      entetesGlobales_nombre: (instantane.entetesGlobales || []).length,
      rang_sprache_page_entiere: (instantane.entetesGlobales || []).findIndex((t) => /sprache/i.test(t)),
      rang_sprache_dans_sa_table: juste.parEntete,
    });

    o.ok(juste.lisible === true,
      `SUPP4 : la ligne d'Elena Popa est LUE dans la table MITARBEITER (nom cherche dans les champs de saisie, pas dans le texte)${juste.lisible ? "" : ` — ${juste.motif}`}`);
    o.ok(juste.lisible && juste.parOptions >= 0,
      `SUPP4 : colonne « Sprache » identifiee par le selecteur des six langues (colonne ${juste.parOptions}) ; rang de l'en-tete dans SA table : ${juste.parEntete}`);
    o.ok(juste.lisible && juste.lblConcorde === true,
      `SUPP4 : la cellule porte bien son data-lbl « ${juste.lbl || "—"} » (troisieme repere, celui de la forme carte sous 620 px)`);
    // ATTENTION AU SENS DE CETTE DERNIERE LIGNE. Ce que la ligne L4 promet,
    // c'est une COLONNE qui se regle a l'embauche et se relit — pas une
    // valeur deja en base. Elena a ete semee par une vague ANTERIEURE a la
    // pose de la colonne (05.09) : si la lecture est lisible et rend « de »,
    // c'est le SOL qui parle, pas l'ecran. La preuve cote application, elle,
    // est faite par la sonde du lot (s21-hommes-lot-voie5) : elle POSE « ro »
    // sur un temoin jetable qu'elle vient de creer, puis le RELIT.
    o.ok(juste.valeur === "ro",
      `SUPP4 : langue d'Elena Popa lue « ro » dans SA ligne (lu: « ${juste.valeur === null ? "—" : juste.valeur} », table « ${juste.tableClasse || "—"} », extrait: ${JSON.stringify((juste.extrait || "").slice(0, 120))})${juste.lisible && juste.valeur !== "ro" ? " — LISIBLE mais autre valeur : question de SOL (Elena semee avant la pose de la colonne), pas d'ecran" : ""}`);

    await page.screenshot({ path: "s21-supp4-stammdaten-sprache.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
  },
};
