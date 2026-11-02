// ============================================================
//  V10 · SCHIRM — CE QU'UN LAUF A LE DROIT DE CONCLURE.
//
//  03.09.2026 (soir) — K-1761 §3 · LA GARDE DE K-1713 ETAIT MORTE DANS LE
//  MODE QUE LA MAISON A ADOPTE LE MEME JOUR.
//
//  K-1713 avait pose la bonne loi (« un lauf qui n'a PAS PU mesurer ne
//  rend pas un vert, il rend SANS MESURE ») mais sur UNE SEULE premisse :
//  le JETON VIT devant un ecran indecis. Depuis K-1715 §1, le couloir du
//  pool part `--ohne-sitzung` : au premier tour le jeton est ABSENT PAR
//  CONSTRUCTION, la premisse est donc TOUJOURS fausse — et un lauf qui
//  n'avait joue que 5 sondes sur 34 rendait « SCHIRM: VERT », exit 0
//  (SCHIRM-COULOIR-A-LOKAL2.json : 29 lignes « saut … », 5 vertes, code
//  0). Le lauf voisin, jeton vivant, rendait « OHNE MESSUNG » sur le MEME
//  nombre de sondes non jouees (30) : c'etait la vivacite du jeton, et
//  non l'absence de mesure, qui decidait du verdict.
//
//  LA PREMISSE JUSTE EST LE FAIT LUI-MEME : des sondes qui devaient etre
//  mesurees ne l'ont PAS ETE. Peu importe pourquoi, peu importe le jeton.
//  Le motif du jeton reste quand il existe — c'est lui qui repare — mais
//  il ne conditionne plus rien.
//
//  Cette decision vit ICI, en fonction PURE, pour qu'un banc puisse la
//  JOUER : schirm.mjs est un lauf autonome (top-level await, Chrome
//  ouvert a l'import) que personne ne peut importer pour l'interroger.
// ============================================================

/** LE VERDICT D'UN LAUF QUI N'A PAS TOUT MESURE.
 *
 *  @param sondes      les lignes du rapport (chacune porte son `verdict`)
 *  @param geplant     combien de sondes le lauf s'etait donne a jouer
 *  @param ohneMessung ce que la page de garde a deja conclu (K-1713)
 *  @param sprungGrund le motif que la page de garde a rendu, s'il existe
 *  @param verdict     le verdict des sondes jouees ("VERT" | "ROUGE")
 *  @returns {{verdict:string, ohneMessung:boolean, sprungGrund:string|null,
 *             uebersprungen:number, gespielt:number, exitCode:number}}
 */
export function laufVerdikt({ sondes = [], geplant = 0, ohneMessung = false, sprungGrund = null, verdict = "VERT" } = {}) {
  const sautes = sondes.filter((s) => s.verdict === "UEBERSPRUNGEN");
  const gespielt = sondes.length - sautes.length;
  // K-1928 : une sonde qui A JOUE mais dont une assertion n'a trouve AUCUN
  // objet a mesurer est, pour ce point-la, aussi aveugle qu'une sonde
  // sautee. Elle ne rougit pas (rien n'est faux) et elle ne verdit pas
  // (rien n'a ete vu) : elle tire le lauf entier vers SANS MESURE.
  const blindes = sondes.filter((s) => s.verdict === "OHNE MESSUNG");

  // K-1761 §3 : l'absence de mesure suffit. Le jeton ne decide pas du verdict.
  let ohne = !!ohneMessung;
  let grund = sprungGrund || null;
  if (sautes.length && !ohne) {
    ohne = true;
    grund = grund
      || `SANS MESURE : ${sautes.length} sonde(s) sur ${geplant} n'ont PAS PU etre mesurees`
        + ` — ${sautes[0].motif || "motif non rendu"} (K-1761 §3 : l'absence de mesure suffit, le jeton ne decide pas du verdict)`;
  }
  if (blindes.length && !ohne) {
    ohne = true;
    grund = grund
      || `SANS MESURE : ${blindes.length} sonde(s) sur ${geplant} ont joue SANS TROUVER D'OBJET a mesurer`
        + ` — la premiere : ${blindes[0].nom || "sonde sans nom"}`
        + " (K-1928 : un vert obtenu sur zero objet n'est pas une preuve, c'est une absence de mesure deguisee en preuve)";
  }

  // Le ROUGE l'emporte : un fait mesure et faux vaut plus qu'une absence
  // de mesure, et il porte une reparation (K-1713).
  const endgueltig = ohne && verdict === "VERT" ? "OHNE MESSUNG" : verdict;
  return {
    verdict: endgueltig,
    ohneMessung: ohne,
    sprungGrund: grund,
    uebersprungen: sautes.length,
    ohneObjekt: blindes.length,
    gespielt,
    // K-1713 : trois etats, trois codes. VERT 0, ROUGE 1, SANS MESURE 2.
    exitCode: endgueltig === "VERT" ? 0 : (endgueltig === "OHNE MESSUNG" ? 2 : 1),
  };
}

// ============================================================
//  04.09.2026 · RONDE 8 — K-1928 · UNE ASSERTION QUI N'A RIEN VU NE REND
//  NI OUI NI NON.
//
//  LE FAIT MESURE (docs/AUTOPILOT/V10/SCHIRM-LETZTER-LAUF.json, ronde 8) :
//  la loi du pouce a rendu « 0 fautif(s) juge(s) sur 0 brut(s) » = OUI sur
//  a9-r10-durchfuehrung @ handy390, et « 0 fautif(s) sur 1 brut(s) » = OUI
//  sur a9-r19-rentabilitaet @ handy390. Aux laufs precedents les MEMES
//  assertions portaient 21 puis 17 objets (r10) et 23 puis 16 (r19). Ce
//  n'est pas l'ecran qui a change de forme : c'est l'instrument qui n'a
//  plus rien trouve — et qui a rendu un VERT dessus. K-1844 et K-1845 ne
//  peuvent pas etre clos sur un vert pareil.
//
//  LE PIEGE EXACT, ET IL SE LIT DANS LE CHIFFRE : « brut(s) » ne compte
//  PAS les cibles examinees, il compte celles dont la boite BRUTE tombe
//  sous 44 px (lohn-ecran-oeil.schirm.mjs, `fautifs_roh_nb`). Zero brut
//  veut donc dire DEUX choses opposees — « toutes les cibles sont bonnes »
//  et « il n'y avait aucune cible » — et l'ancienne phrase les rendait
//  identiques. La reparation demande donc DEUX choses : compter les
//  CIBLES (`ziele_nb`), et refuser de conclure quand ce compte est zero.
//
//  C'EST LA MEME LOI QUE K-1925 (les feux de la Durchfuehrung : « 1
//  glyphe(s) distinct(s) lu(s) sur 1 chip(s) porteur(s) » = NON, alors
//  qu'un seul porteur ne PEUT PAS rendre plusieurs glyphes distincts —
//  un NON rendu faute d'objets, la faute symetrique du OUI de K-1928).
//  Une seule loi les couvre : sous le nombre d'objets qu'il FAUT pour
//  conclure, le verdict est SANS MESURE, jamais OUI, jamais NON.
// ============================================================

/** LE VERDICT D'UNE ASSERTION SELON CE QU'ELLE A EU SOUS LES YEUX.
 *
 *  @param objekte   combien d'objets la mesure a REELLEMENT lus
 *  @param mindestens combien il en faut au minimum pour conclure (>=1)
 *  @param urteil    ce que la mesure conclut, SI elle a de quoi conclure
 *  @param was       le nom de la mesure, pour la phrase
 *  @param erwartet  combien l'ecran en attendait (null si l'instrument ne
 *                   le sait pas — la phrase le dira au lieu de le taire)
 *  @returns {{verdict:"OUI"|"NON"|"SANS MESURE", gemessen:boolean,
 *             objekte:number, mindestens:number, erwartet:number|null,
 *             satz:string}}
 */
export function messungVerdikt({ objekte = 0, mindestens = 1, urteil = true, was = "la mesure", erwartet = null } = {}) {
  const n = Number.isFinite(objekte) ? Math.max(0, Math.trunc(objekte)) : null;
  const seuil = Math.max(1, Number.isFinite(mindestens) ? Math.trunc(mindestens) : 1);
  const att = Number.isFinite(erwartet) ? Math.trunc(erwartet) : null;
  if (n === null || n < seuil) {
    return {
      verdict: "SANS MESURE",
      gemessen: false,
      objekte: n === null ? 0 : n,
      mindestens: seuil,
      erwartet: att,
      satz: `SANS MESURE — ${was} : ${n === null ? "aucun compte rendu" : `${n} objet(s) lu(s)`} a l'ecran,`
        + ` il en faut au moins ${seuil} pour conclure`
        + (att === null
          ? " ; l'instrument n'a pas dit combien cet ecran en attendait — c'est le premier defaut a reparer"
          : ` ; cet ecran en attendait ${att}`)
        + " (K-1928 : un verdict rendu sur zero objet n'est pas une preuve,"
        + " c'est une absence de mesure deguisee en preuve).",
    };
  }
  return {
    verdict: urteil ? "OUI" : "NON",
    gemessen: true,
    objekte: n,
    mindestens: seuil,
    erwartet: att,
    satz: "",
  };
}

/** LA LOI DU POUCE (L2) JUGEE PAR LE NOMBRE DE CIBLES, PAS PAR LE NOMBRE
 *  DE FAUTIFS. Prend le bloc `L2` rendu par MESURE_ECRAN et rend le
 *  verdict de K-1928 plus la phrase que la sonde consignera.
 *
 *  `ziele_nb` ABSENT n'est pas « zero cible » : c'est un instrument qui
 *  n'a pas compte. Les deux se refusent de la meme facon — un vert ne se
 *  rend pas sur un compte qu'on n'a pas fait — mais la phrase les
 *  distingue, pour que le lecteur repare le bon defaut. */
export function daumenVerdikt(L2 = {}, { ecran = "l'ecran", groesse = "", erwartet = null } = {}) {
  const fautifs = Array.isArray(L2.fautifs) ? L2.fautifs : [];
  const horsCible = Array.isArray(L2.hors_cible) ? L2.hors_cible : [];
  const ziele = Number.isFinite(L2.ziele_nb) ? L2.ziele_nb : null;
  const ou = `${ecran}${groesse ? ` @ ${groesse}` : ""}`;
  const u = messungVerdikt({
    objekte: ziele === null ? NaN : ziele,
    mindestens: 1,
    urteil: fautifs.length === 0,
    was: `L2 (loi du pouce) sur ${ou} — cibles interactives visibles`,
    erwartet,
  });
  const compte = `${fautifs.length} fautif(s) juge(s) sur ${ziele === null ? "?" : ziele} cible(s) lue(s)`
    + `, dont ${Number.isFinite(L2.fautifs_roh_nb) ? L2.fautifs_roh_nb : "?"} sous 44 px a la boite brute`
    + `, ${horsCible.length} hors cible (doigt traversant)`;
  return {
    ...u,
    ziele,
    fautifs: fautifs.length,
    satz: u.gemessen
      ? `${ou} — L2 : toute cible interactive fait >=44px (${L2.regel || "regle non rendue"}) — ${compte} ;`
        + ` fautifs : ${JSON.stringify(fautifs.slice(0, 6).map((f) => ({ t: f.texte, px: f.px, el: f.element_wh })))}`
      : `${ou} — L2 : ${u.satz} [${compte}]`,
  };
}

// ============================================================
//  04.09.2026 · K-1948 — UN RELEVE N'EST PAS UNE PRETENTION.
//
//  LE FAIT, MESURE A L'ECRAN (build local 4194 du 04.09 07:14, rapport
//  docs/AUTOPILOT/V10/SCHIRM-COULOIR-A-RONDE9-A9R1.json) : NEUF sondes A9
//  ont bascule le lauf entier en OHNE MESSUNG (exit 2) sur un SEUL bloc,
//  toujours le meme — leur mesure `<cle>_arbeitsplatz1280`. Sept d'entre
//  elles (r10, r11, r12, r13, r15, r18, r19) n'avaient AUCUN autre defaut
//  et sont sorties SANS MESURE au lieu de VERT.
//
//  CE N'ETAIT PAS L'APP, ET LA PREUVE EST DANS LE MEME RAPPORT : a la
//  MEME largeur, L1 et L3 sont verts sur les neuf ; au TELEPHONE le meme
//  bloc L2 compte pour de bon (258 cibles pour r16, 195 pour r07, 200
//  pour r19, 175 pour r10). Un ecran qui offre 258 cibles a 390 px n'en
//  offre pas zero a 1280.
//
//  LA CAUSE, LUE DANS LA FORME DU RELEVE. `MESURE_ECRAN(estMobile)`
//  (proben/lohn-ecran-oeil.schirm.mjs) n'entre dans la boucle de la loi
//  du pouce QUE si `estMobile`. A 1280, `L2` reste donc son litteral de
//  depart — `{verdict:true, fautifs:[], hors_cible:[], fautifs_roh_nb:0,
//  ziele_nb:0}` — et il est INDISCERNABLE, par sa seule forme, d'un
//  releve qui aurait cherche des cibles et n'en aurait trouve aucune.
//  La garde de K-1928 voyait « vert sur zero cible » et accusait.
//
//  OR PERSONNE N'AVAIT RIEN PRETENDU. Les sondes ne jugent la loi du
//  pouce qu'aux largeurs tactiles : `matriceSurEcran` et
//  `mesureTroisLargeurs` n'appellent `l2Urteil` que `if (t.mobile)`, et
//  ne consignent alors `<cle>_<taille>_L2_urteil` que la. A 1280, aucune
//  assertion L2 n'est rendue, aucun jugement n'est consigne : il n'y a
//  pas de vert a demasquer, il y a un releve brut que la loi du pouce ne
//  concerne pas (Q22 : le pouce est la loi du doigt, pas celle du bureau).
//
//  LA REGLE QUE CETTE FONCTION POSE, ET ELLE NE RETIRE RIEN A K-1928 :
//  la garde ne juge que les blocs pour lesquels la sonde a CONSIGNE un
//  jugement. Trois temoins, du plus fort au plus faible :
//    · `L2.angewandt` — le releve le dit LUI-MEME (true/false). C'est le
//      temoin qu'il faudra poser a la source, dans MESURE_ECRAN ; il est
//      lu ici des aujourd'hui pour que la garde bascule sur le fait
//      declare le jour ou le proprietaire des sondes l'ecrira.
//    · `<cle>.L2_urteil` — le jugement pose DANS la mesure
//      (`matriceSurEcran`, _a9-navi.mjs).
//    · `<cle>_L2_urteil` — le jugement consigne A COTE, en mesure propre
//      (les trois appelants de MESURE_ECRAN le font tous).
//  Sans aucun de ces trois : releve sans pretention. Il n'est PAS
//  silencieusement jete — la garde le NOMME au rapport — mais il ne
//  bascule pas un lauf, parce qu'aucun verdict n'a ete rendu dessus.
//
//  LA PROTECTION DE K-1928 TIENT MOT POUR MOT : un bloc mobile a zero
//  cible porte TOUJOURS son `L2_urteil` (les trois appelants le posent
//  des que `t.mobile`), donc il porte une pretention, donc il est juge,
//  donc il rend SANS MESURE — exactement comme a la ronde 8.
// ============================================================

/** LE RELEVE L2 PORTE-T-IL UNE PRETENTION QU'ON PUISSE JUGER ?
 *
 *  @param name    le nom de la mesure (`<cle>_<taille>`)
 *  @param mesures toutes les mesures consignees par la sonde
 *  @param L2      le bloc L2 lui-meme (facultatif : sinon lu dans `mesures`)
 *  @returns {{anspruch:boolean, zeuge:string|null, grund:string}}
 */
export function daumenAnspruch(name = "", mesures = {}, L2 = null) {
  const mes = mesures && typeof mesures === "object" ? mesures : {};
  const propre = mes[name] && typeof mes[name] === "object" ? mes[name] : {};
  const bloc = L2 && typeof L2 === "object" ? L2 : (propre.L2 && typeof propre.L2 === "object" ? propre.L2 : null);

  // ① Le releve se declare. C'est le temoin le plus fort : il ne se deduit
  //    de rien, il est dit — et il tranche dans les DEUX sens.
  if (bloc && bloc.angewandt === true) {
    return { anspruch: true, zeuge: "angewandt",
      grund: `le releve « ${name} » declare lui-meme que la loi du pouce y a ete APPLIQUEE (angewandt: true)` };
  }
  if (bloc && bloc.angewandt === false) {
    return { anspruch: false, zeuge: "angewandt",
      grund: `le releve « ${name} » declare lui-meme que la loi du pouce n'y a PAS ete appliquee`
        + " (angewandt: false) — cette largeur n'est pas tactile, le pouce n'y a pas de loi (Q22)" };
  }
  // ② Le jugement pose DANS la mesure (matriceSurEcran).
  if (propre.L2_urteil && typeof propre.L2_urteil === "object") {
    return { anspruch: true, zeuge: `${name}.L2_urteil`,
      grund: `la sonde a consigne son jugement de la loi du pouce dans « ${name} » (L2_urteil)` };
  }
  // ③ Le jugement consigne A COTE, en mesure propre.
  const voisin = mes[`${name}_L2_urteil`];
  if (voisin && typeof voisin === "object") {
    return { anspruch: true, zeuge: `${name}_L2_urteil`,
      grund: `la sonde a consigne son jugement de la loi du pouce en mesure propre (${name}_L2_urteil)` };
  }
  return { anspruch: false, zeuge: null,
    grund: `aucun jugement de la loi du pouce n'est consigne pour « ${name} » — ni angewandt,`
      + ` ni ${name}.L2_urteil, ni ${name}_L2_urteil : ce bloc est un RELEVE, pas une pretention,`
      + " et un verdict ne se rend pas contre une phrase que personne n'a prononcee (K-1948)" };
}
