// ============================================================
//  04.09.2026 — RONDE 8, K-1925 · « LES FEUX NE SONT PAS PORTES PAR LA
//  SEULE COULEUR », JUGE SUR CE QU'IL Y AVAIT VRAIMENT A L'ECRAN.
//
//  LE FAIT MESURE A LA RONDE 8 (sonde a9-r10-durchfuehrung-oeil,
//  SCHIRM-LETZTER-LAUF.json) : « 1 glyphe(s) distinct(s) lu(s) sur 1
//  chip(s) porteur(s) — ["○"] » = NON. Le couloir A a pose lui-meme la
//  reserve : UN SEUL chip etait a l'ecran a cet instant, donc UN SEUL
//  glyphe pouvait etre lu. L'ancienne assertion exigeait « au moins deux
//  glyphes distincts » — sur un ecran qui ne porte qu'un statut, elle ne
//  pouvait QUE tomber, quoi que fasse l'application. Ce n'etait pas un
//  defaut de l'app : c'etait une assertion qu'aucun ecran a un seul
//  statut ne pouvait passer.
//
//  CE QUE LA LOI DIT VRAIMENT. « Distinguable sans la couleur » ne veut
//  pas dire « il y a plusieurs glyphes a l'ecran » ; cela veut dire :
//  SI L'ON EFFACE LA COULEUR, DEUX STATUTS DIFFERENTS SE LISENT ENCORE
//  DIFFEREMMENT. Ce qui reste quand la couleur s'en va, c'est le TEXTE
//  RENDU — glyphe ET mot ensemble : « ○ NOCH NICHT BESTÄTIGT » et
//  « NOCH NICHT GEMELDET » se distinguent sans aucune couleur, meme si
//  le second ne porte pas de glyphe (le banc R10 · A9 ① tient deja, au
//  depot, que chaque statut porte ses trois canaux : icone, chip, mot).
//  Le defaut est donc : DEUX FAMILLES DE COULEUR QUI SE LISENT PAREIL,
//  ou un chip qui ne porte RIEN a lire du tout.
//
//  TROIS ETATS, comme la loi du pouce depuis K-1928 :
//    OUI         — au moins deux familles de statut sont la, et aucune
//                  paire de familles ne se lit pareil sans la couleur
//    NON         — deux familles distinctes portent la MEME lecture, ou
//                  un chip de statut ne porte ni glyphe ni mot
//    SANS MESURE — moins de deux familles a l'ecran : le sol du jour ne
//                  portait pas de quoi mettre la couleur en defaut. Ce
//                  n'est ni un vert ni un rouge contre l'app.
//
//  Fonction pure : le banc au depot la met en defaut sans navigateur.
// ============================================================

/** Les jetons de couleur qui, dans la maison, NOMMENT une famille de
 *  statut (classes `kf-chip green|red|slate`, `wchip red`, `chip gruen`…).
 *  Lus dans la classe rendue, jamais supposes. */
const FAMILIEN = ["green", "gruen", "red", "rot", "slate", "grau", "gray", "orange", "amber", "blue", "blau"];

/** La famille de statut que porte la classe d'un chip, ou null si la
 *  classe ne nomme aucune couleur de statut (un chip neutre n'est pas un
 *  feu : il ne dit rien par la couleur, donc rien a mettre en defaut). */
export function familieDesChips(classe) {
  const mots = String(classe || "").toLowerCase().split(/[\s_]+/).filter(Boolean);
  for (const f of FAMILIEN) if (mots.includes(f)) return f;
  return null;
}

/**
 * Le verdict « les feux ne sont pas portes par la seule couleur ».
 *
 * @param {Array<{texte?:string, classe?:string, glyphes?:string[]}>} chips
 *        les chips RENDUS, tels que MESURE_FEUX les releve.
 * @param {object} [opts] `familienMindestens` (2 par defaut).
 * @returns {{ok:boolean, zustand:"OUI"|"NON"|"SANS MESURE", familien:object,
 *            kollisionen:Array, stumme:Array, phrase:string}}
 */
export function feuerUrteil(chips = [], opts = {}) {
  const mini = Number.isFinite(opts.familienMindestens) && opts.familienMindestens > 0
    ? Math.round(opts.familienMindestens) : 2;

  // On ne retient que les chips qui PORTENT une famille de couleur : ce
  // sont eux, et eux seuls, que la loi vise. Leur LECTURE SANS COULEUR
  // est le texte rendu, normalise — glyphe et mot ensemble.
  const parFamille = {};
  const stumme = [];
  for (const c of Array.isArray(chips) ? chips : []) {
    const f = familieDesChips(c.classe);
    if (!f) continue;
    const g = Array.isArray(c.glyphes) ? c.glyphes : [];
    const lecture = String(c.texte || "").replace(/\s+/g, " ").trim().toUpperCase();
    // Un chip de statut qui ne porte NI glyphe NI mot ne parle que par sa
    // couleur : c'est le defaut, dans sa forme la plus nue.
    if (!lecture && g.length === 0) { stumme.push({ famille: f, classe: String(c.classe || "").slice(0, 50) }); continue; }
    (parFamille[f] = parFamille[f] || { lectures: new Set(), glyphes: new Set() });
    parFamille[f].lectures.add(lecture || g.join(""));
    for (const x of g) parFamille[f].glyphes.add(x);
  }
  const familien = {};
  for (const [f, v] of Object.entries(parFamille)) familien[f] = { lectures: [...v.lectures], glyphes: [...v.glyphes] };
  const noms = Object.keys(familien);

  if (noms.length < mini && stumme.length === 0) {
    return {
      ok: false, zustand: "SANS MESURE", familien, kollisionen: [], stumme,
      phrase: `SANS MESURE — « les feux ne sont pas portes par la SEULE couleur » : ${noms.length} famille(s) de`
        + ` statut a l'ecran (${JSON.stringify(noms)}), il en faut ${mini} pour qu'une confusion puisse exister.`
        + ` Le sol du jour ne portait pas de quoi mettre la couleur en defaut ; ce n'est pas un verdict contre`
        + ` l'application (K-1925).`,
    };
  }

  // Deux familles DIFFERENTES qui se lisent pareil une fois la couleur
  // effacee : le lecteur qui ne voit pas la couleur ne peut pas trancher.
  const kollisionen = [];
  for (let i = 0; i < noms.length; i++) {
    for (let j = i + 1; j < noms.length; j++) {
      const commun = familien[noms[i]].lectures.filter((l) => familien[noms[j]].lectures.includes(l));
      if (commun.length > 0) kollisionen.push({ a: noms[i], b: noms[j], lectures: commun });
    }
  }

  const ok = stumme.length === 0 && kollisionen.length === 0;
  return {
    ok, zustand: ok ? "OUI" : "NON", familien, kollisionen, stumme,
    phrase: `les feux ne sont pas portes par la SEULE couleur — ${noms.length} famille(s) de statut lue(s)`
      + ` ${JSON.stringify(noms.map((f) => `${f}:${familien[f].lectures.join("|").slice(0, 40) || "∅"}`))} ;`
      + ` ${stumme.length} chip(s) sans rien a lire : ${JSON.stringify(stumme)} ;`
      + ` ${kollisionen.length} famille(s) confondue(s) sans la couleur : ${JSON.stringify(kollisionen)}`,
  };
}
