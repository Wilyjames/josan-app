// ============================================================
//  V10 · MESURE_ECRAN — le lecteur d'ecran partage (extrait de lohn-ecran-oeil
//  le 10.09.2026, quand cette sonde a rejoint l'archive v6 : deux sondes et
//  _a9-navi.mjs l'importent, il ne pouvait pas partir avec elle).
// ============================================================

export const MESURE_ECRAN = (estMobile) => `(() => {
  const doc = document.scrollingElement || document.documentElement;
  const L1 = doc.scrollWidth <= doc.clientWidth + 1;
  const visibles = (sel) => [...document.querySelectorAll(sel)].filter((e) => {
    const r = e.getBoundingClientRect();
    const s = getComputedStyle(e);
    return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none";
  });
  // Q22 (tranchee par le propriétaire le 02.09.2026, K-1435) — LA LOI DU POUCE SE
  // MESURE SUR CE QUE LE DOIGT VISE. Un radio ou une case natifs font 13x13
  // dans tous les navigateurs ; quand ils vivent DANS leur <label>, c'est le
  // label qui les active sur toute sa surface (321x56 mesures dans les
  // Stammdaten), et c'est donc le label qu'on vise. Meme regle, meme code
  // que chrome-handy-daumen.schirm.mjs : deux instruments qui mesurent la
  // meme loi ne doivent pas la mesurer autrement.
  const zielRect = (e) => {
    const l = e.closest("label");
    return l && l.contains(e) ? l.getBoundingClientRect() : e.getBoundingClientRect();
  };
  // ============================================================
  //  04.09.2026 · K-1948 — LA LOI DU POUCE N'EST PAS APPLIQUEE AU POSTE
  //  DE TRAVAIL, ET ELLE DOIT LE DIRE AU LIEU DE RENDRE UN BLOC MUET.
  //
  //  LE FAIT MESURE (couloir A, ronde 9, SCHIRM-COULOIR-A-RONDE9-*.json) :
  //  NEUF sondes A9 sortent SANS MESURE sur la meme phrase — « L2 (loi du
  //  pouce) sur <sonde> @ <cle>_arbeitsplatz1280 — cibles interactives
  //  visibles : 0 objet(s) lu(s) a l'ecran, il en faut au moins 1 pour
  //  conclure ». Sept d'entre elles n'avaient AUCUN autre defaut : la
  //  garde K-1928 bascule le lauf entier en exit 2 (OHNE MESSUNG).
  //
  //  LA CAUSE, ET ELLE EST ICI : la boucle de L2 ne tourne QUE sous
  //  « estMobile ». A 1280 px elle ne tourne pas — mais le bloc L2 partait
  //  quand meme au rapport avec « verdict: true » et « ziele_nb: 0 », c'est a
  //  dire la signature EXACTE que la garde du cadre (schirm.mjs, K-1928)
  //  cherche pour refuser un vert rendu sur zero cible. La garde faisait
  //  son travail ; ce qu'elle lisait etait un aveu que personne n'avait
  //  ecrit : « aucune cible lue » alors que la verite est « la loi n'a
  //  pas ete appliquee a cette largeur ». Ce ne sont pas les memes faits.
  //
  //  LA REPARATION. Au poste de travail, la mesure ne rend PLUS de bloc
  //  « L2 » du tout — elle rend « L2_nicht_angewandt », qui NOMME la largeur
  //  et la raison. Le cadre passe alors son chemin (if (!L2) continue)
  //  parce qu'il n'y a aucune pretention de mesure a juger, et le
  //  telephone garde K-1928 intact : la ou la loi tourne, un vert sur
  //  zero cible reste refuse. On n'affaiblit pas la garde, on cesse de
  //  lui mentir.
  // ============================================================
  const L2_ANGEWANDT = ${estMobile};
  // « angewandt » : le releve se DECLARE. C'est le temoin le plus fort de
  // la garde du cadre (verdikt.mjs, daumenAnspruch) — il ne se deduit de
  // rien. La largeur tactile dit OUI, le poste de travail ne dit rien du
  // tout puisqu'il ne rend plus de bloc.
  let L2 = { angewandt: L2_ANGEWANDT, verdict: true, fautifs: [], hors_cible: [], fautifs_roh_nb: 0, ziele_nb: 0,
    regel: "cible effective : le <label> qui active, sinon l'element (Q22, 02.09.2026)" };
  if (L2_ANGEWANDT) {
    for (const e of visibles("button, a[href], input, select, textarea, [role=button]")) {
      const brut = e.getBoundingClientRect();
      // K-1928 (04.09.2026) : le compte des CIBLES EXAMINEES, a cote du
      // compte des bruts trop petits. Sans lui, « 0 fautif sur 0 brut »
      // ne se distingue pas de « aucune cible du tout » — et un vert
      // obtenu sur zero objet n'est pas une preuve.
      L2.ziele_nb += 1;
      // LA GARDE contre la triche : le compte BRUT reste dit a cote du compte
      // juge. Un chiffre qui baisse parce que l'instrument a change d'avis ne
      // prouve rien — les deux se relisent.
      if (Math.min(brut.width, brut.height) < 44) L2.fautifs_roh_nb += 1;
      const r = zielRect(e);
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
        // Q22 : la boite de l'ELEMENT reste dite a cote de la cible jugee —
        // le lecteur voit d'un coup si le doigt avait, oui ou non, un label.
        element_wh: Math.round(brut.width) + "x" + Math.round(brut.height),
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
  // K-1948 : au poste de travail, PAS de bloc L2 — un bloc absent ne se
  // confond avec rien ; un bloc a zero cible se confondait avec un vert
  // vole. Ce que la mesure sait, elle le dit dans le bloc nomme.
  const largeur = Math.round((doc && doc.clientWidth) || 0);
  return { L1,
    L2: L2_ANGEWANDT ? L2 : null,
    L2_nicht_angewandt: L2_ANGEWANDT ? null : {
      breite: largeur,
      regel: L2.regel,
      grund: "la loi du pouce (>=44 px) est une loi du DOIGT : elle ne se mesure qu'aux"
        + " largeurs declarees mobiles par la sonde. A " + largeur + " px cette mesure n'a pas"
        + " ete faite — ce n'est ni un OUI, ni un NON, ni une cible manquante (K-1948).",
    },
    L3, tronques, cellulesMontant, tables: visibles("table").length };
})()`;

// 03.09.2026 — `montantsAttendus` : « au moins un tableau » et « au moins une
// cellule € » ne sont pas des lois de l'application, ce sont les CONDITIONS de
// la mesure. Depuis K-1417 (le mois courant est toujours dans la barre, même
// vide), un mois sans ligne est un état NORMAL de l'écran : ne juger ces deux
// conditions que lorsque l'appelant a VÉRIFIÉ que le mois ouvert porte bien la
// ligne du témoin — sinon les dire en mesure, sans verdict.
async function mesureTroisLargeurs(page, o, ecranNom, { montantsAttendus = true } = {}) {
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
      // Q22 (02.09) : le compte BRUT (sur la boîte de l'élément) est dit à côté
      // du compte JUGÉ (sur le label qui active) — voir l'en-tête, point 3.
      // K-1928 : le verdict de L2 n'est plus le booleen calcule dans la
      // page — il vient du jugement a TROIS etats, qui refuse de rendre
      // OUI quand aucune cible n'a ete mesuree.
      const u2 = l2Urteil(m.L2, { erwartetMindestens: 1 });
      o.mesure(`${ecranNom}_${l.nom}_L2_urteil`, { zustand: u2.zustand, ziele: u2.ziele, grund: u2.grund });
      o.ok(u2.ok, `${ecranNom} @ ${l.nom} — ${u2.phrase}`);
    }
    if (montantsAttendus) {
      o.ok(m.tables > 0, `${ecranNom} @ ${l.nom} — au moins un tableau de paie rendu (lu : ${m.tables})`);
      o.ok(m.cellulesMontant > 0, `${ecranNom} @ ${l.nom} — au moins une cellule « € » lue (lu : ${m.cellulesMontant})`);
    }
    o.ok(m.L3.verdict, `${ecranNom} @ ${l.nom} — L3 : les tableaux plus larges que leur cadre défilent dans un ancêtre à overflow-x (jamais le corps de page) — fautifs : ${JSON.stringify(m.L3.fautifs.slice(0, 5))}`);
    o.ok(m.tronques.length === 0, `${ecranNom} @ ${l.nom} — aucun montant tronqué (${m.tronques.length} cellule(s) « € » débordant de sa propre boîte) — ${JSON.stringify(m.tronques.slice(0, 3))}`);

    await page.screenshot({ path: `v10-r01-a9-${ecranNom}-${l.nom}.jpeg`, type: "jpeg", quality: 70 });
  }
  return parLargeur;
}
