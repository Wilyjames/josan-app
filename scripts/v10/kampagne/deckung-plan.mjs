// ============================================================
//  VT2609 · LE PLAN DE COUVERTURE DU LAUF 3 (08.10.2026, concept §5 et §5 bis).
//
//  Croise quatre sources pour dire ce qui manque avant que le lauf parte,
//  SANS toucher aux recettes ni au monde (clause de l'orchestre) :
//    1. src/diagnose/seiten-abdeckung.json   — les fonctions connues, leur
//       ancre, leur profil (688 au 08.10, le concept en disait 644) ;
//    2. le Drehbuch courant (DREHBUCH-14-TAGE.json) et FAMILIEN /
//       FREI_REZEPTE de spielen.mjs           — ce que l'orchestre sait jouer ;
//    3. docs/AUTOPILOT/VT2609/APP-STRUKTUR-LAUF-3.json — les 1 300 éléments
//       de l'app entière (concept §5 bis) ;
//    4. docs/AUTOPILOT/VT2609/DECKUNG-MOTIVE-LAUF-3.json — les motifs écrits
//       pour les éléments qu'aucun geste ne joue (fichier optionnel : absent,
//       il compte pour une liste vide, jamais pour un motif inventé).
//
//  CE QUE CE SCRIPT PROUVE AUJOURD'HUI, ET CE QU'IL NE PROUVE PAS ENCORE.
//  Il tourne sur le Drehbuch de septembre pour prouver que le câblage
//  fonctionne ; ce Drehbuch n'écrit pas encore le champ `deckt` sur ses
//  gestes (APP-STRUKTUR-LAUF-3.md §2) : la quasi-totalité des 1 300 éléments
//  ressortira donc, pour l'instant, « sans geste ni motif ». C'est attendu,
//  pas un défaut de cet outil — le Drehbuch v3 qui écrit `deckt` est le
//  travail d'un autre agent (note du cadre commun).
//
//  LA CORRESPONDANCE FONCTION ↔ GESTE EST UNE APPROXIMATION ÉCRITE ICI, PAS
//  DEVINÉE EN SILENCE (clause 482, je tranche et j'écris le motif) : aucun
//  champ commun ne relie aujourd'hui l'ancre d'une fonction
//  (`mitarbeiter-schicht-bestaetigen`) au nom de recette qui la joue
//  (`rz-el-schicht`). Faute de cette clé, une fonction est dite « sans
//  geste » quand AUCUNE voie orchestrée (FAMILIEN, FREI_REZEPTE, profils du
//  Drehbuch) ne touche seulement son PROFIL : c'est une maille plus large
//  qu'un geste précis, mais elle ne ment jamais dans le sens optimiste — un
//  profil absent de toute orchestration n'a sûrement aucune de ses fonctions
//  jouée. Elle peut en revanche laisser passer une fonction d'un profil
//  orchestré mais dont la recette précise manque : c'est la liste 3
//  (familles sans recette sur disque) qui couvre ce cas-là, à la maille de
//  la famille.
//
//    node scripts/v10/kampagne/deckung-plan.mjs
//    node scripts/v10/kampagne/deckung-plan.mjs --json   (le JSON seul, sur stdout)
// ============================================================
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { REPO_WURZEL } from "../repo-wurzel.mjs";
import { FAMILIEN, FREI_REZEPTE, gestenDesTages, klassifizieren } from "./spielen.mjs";

const REPO = REPO_WURZEL;
const DOSSIER = REPO + "/docs/AUTOPILOT/VT2609";

const lireJson = (chemin, defaut) => {
  if (!existsSync(chemin)) return defaut;
  try { return JSON.parse(readFileSync(chemin, "utf8")); } catch (e) { throw new Error(`${chemin} illisible : ${e.message}`); }
};

export function planDeCouverture({
  abdeckung = lireJson(REPO + "/src/diagnose/seiten-abdeckung.json", { zeilen: [] }),
  drehbuch = lireJson(DOSSIER + "/DREHBUCH-14-TAGE.json", { tage: [] }),
  struktur = lireJson(DOSSIER + "/APP-STRUKTUR-LAUF-3.json", { elemente: [] }),
  motifs = lireJson(DOSSIER + "/DECKUNG-MOTIVE-LAUF-3.json", []),
  // Le registre P5 des ecrans : il porte les ancres de chaque ecran, et c est
  // par elles qu une sonde `u-*` prouve qu elle touche une fonction nommee.
  p5 = lireJson(REPO + "/src/diagnose/schirme-nach-abbildung.json", { schirme: [] }),
  rezepteExistants = null,   // injecté par les bancs ; sinon lu sur disque plus bas
} = {}) {
  // ---- 1. le vocabulaire que l'orchestre connaît déjà ----------------
  const rezeptsDesFamilien = new Set();
  const profilsOrchestres = new Set();
  for (const f of FAMILIEN) {
    profilsOrchestres.add(f.profil);
    // 08.10.2026 — les `pas()` de FAMILIEN produisent leurs rezept dynamiquement
    // (parfois selon le texte du geste) ; on les sonde avec un faux match plutôt
    // que de relire le texte source, pour rester vrai même si une famille change.
    try {
      const faux = { 0: "faux" };
      // un m[] minimal : la plupart des pas() n'indexent que m[1]..m[5], jamais au-delà.
      for (let i = 1; i <= 6; i++) faux[i] = "X";
      const sortie = f.pas({ text: "" }, faux);
      for (const p of sortie || []) if (p && p.rezept) rezeptsDesFamilien.add(p.rezept);
    } catch {
      // une famille dont le pas() calcule sur son match réel (ex. zahl(m[4]))
      // peut lever sur un faux match : ce n'est pas une absence de recette,
      // seulement une sonde qui ne lui convient pas. On ne la compte pas en
      // échec pour autant — voir la liste 3, qui relit le nom littéral ci-dessous.
    }
  }
  for (const [profil, r] of Object.entries(FREI_REZEPTE)) { profilsOrchestres.add(profil); rezeptsDesFamilien.add(r.rezept); }
  for (const t of drehbuch.tage || []) for (const profil of Object.keys(t.profile || {})) profilsOrchestres.add(profil);

  // 08.10.2026 — en complément de la sonde dynamique ci-dessus (qui peut
  // manquer un rezept si le pas() lève avant de le rendre), on relit aussi les
  // littéraux `rezept: "rz-…"` du code source de spielen.mjs : une ceinture
  // et des bretelles, jamais un remplacement l'un de l'autre.
  const sourceSpielen = readFileSync(REPO + "/scripts/v10/kampagne/spielen.mjs", "utf8");
  for (const m of sourceSpielen.matchAll(/rezept:\s*"([^"]+)"/g)) rezeptsDesFamilien.add(m[1]);

  // ============================================================
  //  08.10.2026 (soir, cablage) — LA SONDE NE VOYAIT PAS UNE RECETTE NOMMEE
  //  PAR UN GABARIT, ET C'EST LE RISQUE QUE SON AUTEUR AVAIT ECRIT.
  //
  //  Le rapport de l'agent de l'orchestre le nommait le matin meme : « une
  //  recette nommee dynamiquement (template string construit a l'execution)
  //  resterait invisible aux deux methodes. Aucun cas de ce type trouve a ce
  //  jour, mais ce n'est pas une preuve d'exhaustivite. » Le cablage du soir en
  //  a cree vingt-huit : `rezept: `u-${schirm}`` pour les sondes d'ecran, et
  //  `rezept: ankerRezeptFuer(profil)` pour la lecture par ancre. Ni la sonde a
  //  faux match (ces routes ne sont pas dans FAMILIEN) ni la relecture des
  //  litteraux `rezept: "…"` ne les voient.
  //
  //  LA CAUSE N'EST PAS LE GABARIT, C'EST LA SOURCE. On sondait le CLASSEUR
  //  avec de faux gestes, alors que les VRAIS gestes sont sous la main : le
  //  Drehbuch est deja relu juste en dessous pour la liste 2. Un classement des
  //  1 153 gestes reels nomme exactement les recettes que le lauf va lancer,
  //  sans faux match et sans gabarit invisible. La sonde a faux match et la
  //  relecture des litteraux RESTENT : elles couvrent les familles qu'aucun
  //  geste du Drehbuch d'aujourd'hui ne reveille, et dont la recette doit
  //  exister tout de meme.
  // ============================================================
  const gestesSansFamille = [];
  for (const t of drehbuch.tage || []) {
    for (const [profil, gestes] of Object.entries(t.profile || {})) {
      gestes.forEach((g, i) => {
        const k = klassifizieren(profil, { ...g, tag: t.datum });
        for (const p of k.pas || []) if (p && p.rezept) rezeptsDesFamilien.add(p.rezept);
        if (k.familie === "frei" && (!k.pas || k.pas.length === 0)) {
          gestesSansFamille.push({ id: `${t.datum}|${profil}|${i}`, tag: t.datum, profil, text: g.text });
        }
      });
    }
  }

  // ---- liste 3 : familles sans recette existante sur disque -------
  const existe = rezeptsExistants(rezepteExistants);
  const famillesSansRecette = [...rezeptsDesFamilien].filter((r) => !existe(r)).sort();

  // 08.10.2026 — UN IDENTIFIANT D'ÉLÉMENT EST `art:id`, ET `deckt` EST UNE
  // LISTE. Deux corrections d'un même défaut de lecture : ① les identifiants
  // d'APP-STRUKTUR ne sont uniques QUE préfixés de leur art (la vue
  // « datencenter » et l'écran P5 « datencenter-fiche » cohabitent, et deux
  // arts pourraient porter le même mot) ; ② un geste couvre plusieurs
  // éléments — les treize fonctions d'un écran se jouent en l'ouvrant une
  // fois. L'ancienne lecture prenait `g.deckt` pour UNE chaîne : elle aurait
  // compté une liste de huit pour un élément nommé « funktion:a,funktion:b… »,
  // donc pour aucun, en silence.
  const idsCouvertsParGeste = new Set();
  for (const t of drehbuch.tage || []) {
    for (const gestes of Object.values(t.profile || {})) {
      for (const g of gestes) {
        if (!g.deckt) continue;
        for (const d of Array.isArray(g.deckt) ? g.deckt : [g.deckt]) idsCouvertsParGeste.add(d);
      }
    }
  }

  // ---- 4. liste 1 : fonctions sans geste --------------------------------
  //
  // 08.10.2026 — LA MAILLE PASSE DU PROFIL À LA FONCTION, parce que le
  // Drehbuch v3 écrit enfin le champ `deckt`. L'approximation de la veille
  // (« une fonction est sans geste quand son PROFIL n'est touché par aucune
  // voie orchestrée ») était la seule possible tant qu'aucun champ ne reliait
  // l'ancre d'une fonction au geste qui la joue ; elle ne mentait pas dans le
  // sens optimiste, mais elle ne mesurait presque rien : les seize profils
  // étant tous orchestrés, elle rendait zéro quoi qu'il arrive.
  // La maille est désormais la FONCTION elle-même : elle est dite « sans
  // geste » quand aucun geste du Drehbuch ne la nomme dans son `deckt`, et la
  // liste des fonctions à couvrir est celle de l'inventaire des 1 300
  // (APP-STRUKTUR), jamais celle du registre de couverture local — qui est une
  // photo, et qui bouge (mesuré le 08.10 : 600 fonctions dans ce worktree, 688
  // dans la photo de l'inventaire, 765 à la tête de la branche du lot H).
  // L'ancre reste lue dans le registre quand il connaît la fonction, parce que
  // c'est lui qui la porte.
  const ankerJeFunktion = new Map();
  for (const z of abdeckung.zeilen || []) if (z.szenario) ankerJeFunktion.set(z.szenario, z);
  // UNE FONCTION QU'UNE DÉCISION ÉCRITE EXCLUT N'EST PAS « SANS GESTE ».
  // Elle est MOTIVÉE, et la confondre avec un trou ferait refuser le départ du
  // lauf pour une décision déjà prise (le Werksreset, décision 217). Les deux
  // listes se tiennent donc séparées, et la seconde se compte aussi : une
  // exclusion qu'on ne voit plus est une exclusion qui s'oublie.
  const motifsConnus = new Map();
  for (const m of motifs) motifsConnus.set(m.id, m);
  const fonctionsExclues = [];
  const fonctionsSansGeste = [];
  for (const e of struktur.elemente || []) {
    if (e.art !== "funktion" || idsCouvertsParGeste.has(`funktion:${e.id}`)) continue;
    const z = ankerJeFunktion.get(e.id);
    const ligne = { id: e.id, anker: (z && z.anker) || null, profil: (e.profile || [])[0] || null, funktion: e.titel };
    const m = motifsConnus.get(`funktion:${e.id}`);
    if (m) fonctionsExclues.push({ ...ligne, motif: m.motif, ...(m.decision ? { decision: m.decision } : {}), ...(m.banc ? { banc: m.banc } : {}) });
    else fonctionsSansGeste.push(ligne);
  }
  // La maille du profil reste MESURÉE à côté, parce qu'elle dit autre chose :
  // un profil absent de toute orchestration n'a sûrement aucune de ses
  // fonctions jouée, quel que soit ce que le champ `deckt` prétend.
  const profilsSansVoie = [...new Set((struktur.elemente || [])
    .filter((e) => e.art === "funktion")
    .flatMap((e) => e.profile || [])
    .filter((p) => !profilsOrchestres.has(p) && p !== "chefin"))].sort();

  // ============================================================
  //  08.10.2026 (soir, cablage) — « COUVERT » N'EST PAS « TOUCHE » : LA
  //  CINQUIEME LISTE, CELLE DES FAUX COUVERTS POSSIBLES.
  //
  //  Le champ `deckt` est une DECLARATION du Drehbuch : « ce geste nomme cette
  //  fonction ». Il ne dit pas que la recette vers laquelle le geste est route
  //  touche vraiment cette fonction. Une fonction nommee par un geste dont la
  //  recette ne la touche pas est pire qu'une fonction sans geste : elle sort
  //  du compte des trous en se declarant couverte, et le lauf partirait en
  //  croyant la prouver ([[garde-fou-cache-manque]]).
  //
  //  CE QUI SE LIT ICI, ET CE QUI NE SE LIT PAS. Trois liens se verifient par
  //  identite, sans ouvrir un navigateur :
  //    ① PAR L'ANCRE — le geste porte, dans son champ `anker`, l'ancre que le
  //       registre de couverture donne a cette fonction. La recette de lecture
  //       par ancre la cherchera litteralement.
  //    ② PAR L'ECRAN — le geste est route vers une sonde `u-<ecran>` et le
  //       registre P5 donne cette ancre a cet ecran. La sonde joue toutes les
  //       recettes de l'ecran.
  //    ③ PAR UNE FAMILLE D'ACTE — le geste tombe dans un motif nomme de
  //       FAMILIEN. Celles-la POSENT puis RELISENT (c'est leur doctrine) ; le
  //       lien vit dans le corps de la recette et ne se lit pas d'ici. On ne
  //       le compte donc PAS comme prouve : on le compte a part, et on le dit.
  //  Ce qui ne tombe dans aucun des trois est un faux couvert POSSIBLE, nomme
  //  fonction par fonction. Le mot « possible » est exact : une recette d'acte
  //  peut toucher une fonction sans qu'aucun champ ne le dise.
  //
  //  POURQUOI CETTE LISTE NE REFUSE PAS LE DEPART. Elle ne juge pas un trou,
  //  elle mesure une incertitude : la transformer en condition de depart
  //  ferait refuser le lauf pour des liens qui existent et que ce fichier ne
  //  sait pas lire. Elle se COMPTE, et le pupitre la lit avant le J0.
  // ============================================================
  const nommeesParFamille = new Set();
  const ankerDesGestes = new Map();      // id d'element -> [ancres des gestes qui le couvrent]
  const uSchirmeDesGestes = new Map();   // id d'element -> [ecrans sondes des gestes qui le couvrent]
  for (const t of drehbuch.tage || []) {
    for (const [profil, gestes] of Object.entries(t.profile || {})) {
      for (const g of gestes) {
        const cles = (Array.isArray(g.deckt) ? g.deckt : g.deckt ? [g.deckt] : []);
        if (!cles.length) continue;
        const k = klassifizieren(profil, { ...g, tag: t.datum });
        const parFamilleNommee = !/^(frei|u-|kette-|anker-)/.test(k.familie);
        const ankern = [].concat(g.anker || []).filter(Boolean).map(String);
        const schirme = (k.pas || []).map((x) => x && x.params && x.params.schirm).filter(Boolean);
        for (const cle of cles) {
          if (parFamilleNommee) nommeesParFamille.add(cle);
          if (ankern.length) ankerDesGestes.set(cle, [...(ankerDesGestes.get(cle) || []), ...ankern]);
          if (schirme.length) uSchirmeDesGestes.set(cle, [...(uSchirmeDesGestes.get(cle) || []), ...schirme]);
        }
      }
    }
  }
  const ankerDesSchirme = new Map();
  for (const sc of (p5.schirme || [])) {
    ankerDesSchirme.set(sc.id, new Set([...(sc.anker || []), ...((sc.tueren || []).flatMap((x) => x.anker || []))].map(String)));
  }
  const lienProuveParAnker = [], lienProuveParSchirm = [], lienDansUneRecetteDActe = [], fauxCouvertsPossibles = [], sansAnkerAuRegistre = [];
  for (const e of struktur.elemente || []) {
    if (e.art !== "funktion") continue;
    const cle = `funktion:${e.id}`;
    if (!idsCouvertsParGeste.has(cle)) continue;
    const z = ankerJeFunktion.get(e.id);
    const anker = z && z.anker ? String(z.anker) : null;
    // SANS LIGNE AU REGISTRE, AUCUN LIEN NE SE LIT, ET ON NE L'OUBLIE PAS.
    // L'inventaire des 1 300 et le registre de couverture sont deux lecteurs de
    // l'app, et deux listes : une fonction de l'inventaire que le registre ne
    // connait pas n'a pas d'ancre a confronter. Ce n'est NI un faux couvert NI
    // un lien prouve — c'est une ancre qui manque, et elle se COMPTE, sans quoi
    // le total ne ferme pas et personne ne s'en apercoit.
    if (!anker) { sansAnkerAuRegistre.push(e.id); continue; }
    if ((ankerDesGestes.get(cle) || []).includes(anker)) { lienProuveParAnker.push(e.id); continue; }
    if ((uSchirmeDesGestes.get(cle) || []).some((sc) => (ankerDesSchirme.get(sc) || new Set()).has(anker))) { lienProuveParSchirm.push(e.id); continue; }
    if (nommeesParFamille.has(cle)) { lienDansUneRecetteDActe.push(e.id); continue; }
    fauxCouvertsPossibles.push({ id: e.id, anker, funktion: e.titel, profil: (e.profile || [])[0] || null });
  }

  // ---- 5. exclusions motivées (décisions connues, écrites ici) -------
  // 08.10.2026 (clause 482) — deux exclusions tranchées par avance, avant même
  // que DECKUNG-MOTIVE-LAUF-3.json existe : le Werksreset (décision 217,
  // jamais joué en test, irréversible) et le gel du paquet (les builds MSIX,
  // hors de l'horloge de test et de ce lauf applicatif). Toute AUTRE
  // exclusion vit dans le fichier des motifs, jamais ici en dur.
  const exclusionsConnues = [
    { id: "BE|master|master-werksreset", motif: "ausgeschlossen", decision: "217", texte: "Sortie d'usine : irréversible, jamais jouée en test ([[werksreset-portee]])." },
    { id: "gel-du-paquet", motif: "ausgeschlossen", decision: "gel du paquet (MSIX)", texte: "Les builds et la distribution MSIX ne sont pas un geste applicatif de ce lauf : hors de l'horloge de test." },
  ];

  // ---- 6. les 1 300 éléments : geste (deckt) ou motif -----------------
  const motifsValides = new Set(["prozess", "banc", "ausgeschlossen", "teil-von"]);
  for (const m of motifs) if (!motifsValides.has(m.motif)) throw new Error(`motif « ${m.motif} » inconnu pour ${m.id} — attendu prozess, banc, ausgeschlossen ou teil-von`);


  const motifsParId = new Map();
  for (const m of [...exclusionsConnues, ...motifs]) motifsParId.set(m.id, m);

  const parMotif = { prozess: [], banc: [], ausgeschlossen: [], "teil-von": [] };
  const elementsSansGesteNiMotif = [];
  for (const el of struktur.elemente || []) {
    const cle = `${el.art}:${el.id}`;
    if (idsCouvertsParGeste.has(cle)) continue;
    const m = motifsParId.get(cle) || motifsParId.get(el.id);
    if (!m) { elementsSansGesteNiMotif.push({ id: cle, art: el.art, titel: el.titel }); continue; }
    if (m.motif === "teil-von") {
      const cible = m.cible || m.id_cible;
      if (!cible || !idsCouvertsParGeste.has(cible)) {
        elementsSansGesteNiMotif.push({ id: cle, art: el.art, titel: el.titel, raison: `motif teil-von sans cible couverte par un geste (cible lue : ${cible || "absente"})` });
        continue;
      }
    }
    parMotif[m.motif].push({ id: cle, art: el.art, titel: el.titel, ...(m.decision ? { decision: m.decision } : {}), ...(m.banc ? { banc: m.banc } : {}) });
  }

  const ok = fonctionsSansGeste.length === 0 && gestesSansFamille.length === 0 && famillesSansRecette.length === 0 && elementsSansGesteNiMotif.length === 0;
  // La cinquieme liste MESURE et ne refuse pas : voir son en-tete.
  const liens = {
    prouve_par_anker: lienProuveParAnker.length,
    prouve_par_schirm: lienProuveParSchirm.length,
    dans_une_recette_d_acte: lienDansUneRecetteDActe.length,
    faux_couverts_possibles: fauxCouvertsPossibles.length,
    sans_anker_au_registre: sansAnkerAuRegistre.length,
    total: lienProuveParAnker.length + lienProuveParSchirm.length + lienDansUneRecetteDActe.length + fauxCouvertsPossibles.length + sansAnkerAuRegistre.length,
  };

  return {
    erzeugtAm: new Date().toISOString(),
    drehbuchLu: { tage: (drehbuch.tage || []).length, version: drehbuch.version || null },
    fonctionsSansGeste,
    fonctionsExclues,
    profilsSansVoie,
    gestesSansFamille,
    famillesSansRecette,
    liens,
    fauxCouvertsPossibles,
    fonctionsCouvertesSansAnkerAuRegistre: sansAnkerAuRegistre,
    elements1300: {
      total: (struktur.elemente || []).length,
      couvertsParGeste: idsCouvertsParGeste.size,
      parMotif: { prozess: parMotif.prozess.length, banc: parMotif.banc.length, ausgeschlossen: parMotif.ausgeschlossen.length, "teil-von": parMotif["teil-von"].length },
      detailParMotif: parMotif,
      elementsSansGesteNiMotif,
    },
    ok,
  };
}

/** Sait si un rezept existe sur disque (scripts/v10/schirm/proben/<rezept>.schirm.mjs). */
function rezeptsExistants(injecte) {
  if (injecte) return injecte;
  const dossier = REPO + "/scripts/v10/schirm/proben";
  const cache = new Map();
  return (rezept) => {
    if (cache.has(rezept)) return cache.get(rezept);
    const v = existsSync(`${dossier}/${rezept}.schirm.mjs`);
    cache.set(rezept, v);
    return v;
  };
}

if (process.argv[1] && /deckung-plan\.mjs$/.test(process.argv[1].replace(/\\/g, "/"))) {
  const plan = planDeCouverture();
  const fichier = DOSSIER + "/DECKUNG-PLAN-LAUF-3.json";
  writeFileSync(fichier, JSON.stringify(plan, null, 1));
  if (!process.argv.includes("--json")) {
    console.log(`écrit : ${fichier}`);
    console.log(`fonctions sans geste (maille de la fonction) : ${plan.fonctionsSansGeste.length}`);
    console.log(`fonctions exclues par une décision écrite : ${plan.fonctionsExclues.length}${plan.fonctionsExclues.length ? " — " + plan.fonctionsExclues.map((f) => `${f.id} (${f.decision || f.motif})`).join(", ") : ""}`);
    console.log(`profils sans aucune voie orchestrée : ${plan.profilsSansVoie.length}${plan.profilsSansVoie.length ? " — " + plan.profilsSansVoie.join(", ") : ""}`);
    console.log(`gestes sans famille : ${plan.gestesSansFamille.length}`);
    console.log(`familles sans recette sur disque : ${plan.famillesSansRecette.length}`);
  console.log(`liens geste → fonction : ${plan.liens.prouve_par_anker} prouvés par l'ancre, ${plan.liens.prouve_par_schirm} par l'écran sondé, ${plan.liens.dans_une_recette_d_acte} dans une recette d'acte (non lisible ici), ${plan.liens.faux_couverts_possibles} faux couvert(s) possible(s), ${plan.liens.sans_anker_au_registre} sans ancre au registre (sur ${plan.liens.total} fonctions couvertes)`);
    console.log(`éléments (1300) : ${plan.elements1300.couvertsParGeste} couverts par geste, ${JSON.stringify(plan.elements1300.parMotif)}, ${plan.elements1300.elementsSansGesteNiMotif.length} sans geste ni motif`);
  } else {
    console.log(JSON.stringify(plan));
  }
  process.exit(plan.ok ? 0 : 1);
}
