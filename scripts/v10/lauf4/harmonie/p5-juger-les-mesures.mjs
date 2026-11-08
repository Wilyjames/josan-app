// ============================================================
//  JUGER LES LIGNES MESURÉES DE LA PORTE 3, CONTRE LE REGISTRE.
//
//  Les 42 mesures sont jouées par une autre fenêtre ; j'en garde la conduite.
//  Mon travail est de relire chaque ligne quand elle tombe et de dire ce qui
//  doit remonter. Ce juge le fait mécaniquement, parce qu'une relecture à l'œil
//  sur 42 lignes et 45 portes laisse passer ce qu'on ne cherche pas.
//
//  CE QU'IL NE FAIT PAS : il ne rejoue rien et n'ouvre aucun navigateur. Il lit
//  ce que la passe a écrit et le confronte à `src/diagnose/
//  schirme-nach-abbildung.json` — la table de l'app — et aux règles du brief.
//
//  DEUX VERDICTS QU'IL NE FAUT PAS CONFONDRE, et c'est la distinction que la
//  fenêtre des lectures a apportée :
//    NON_VERIFIABLE  la ligne ne porte pas de quoi la juger (provenance
//                    absente, zéro non fiable). Ce n'est pas un reproche à la
//                    mesure, c'est une pièce qui manque au dossier.
//    DIVERGENT       la ligne porte de quoi la juger, et elle ne concorde pas.
//  Condamner une fenêtre pour un dossier incomplet serait une faute de juge.
//
//   node scripts/v10/lauf4/harmonie/p5-juger-les-mesures.mjs [--fichier <json>]
//   node scripts/v10/lauf4/harmonie/p5-juger-les-mesures.mjs --controle
// ============================================================
import { readFileSync, existsSync } from "node:fs";
import { execSync } from "node:child_process";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const W = resolve(fileURLToPath(import.meta.url), "../../../../..");
const arg = (n, d = null) => { const i = process.argv.indexOf(n); return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : d; };
const FICHIER = arg("--fichier", join(W, "docs/AUTOPILOT/VT2609/LAUF-4/P5-A-OUVRIR.json"));
const REGISTRE = join(W, "src/diagnose/schirme-nach-abbildung.json");

/** Les six ancres qui SONT le fond d'un modal : les cliquer referme le panneau. */
const ANCRES_PANNEAUX = new Set([
  "plan.import-vorschau", "plan.schicht-detail", "kette.fenster",
  "wochenplan.soll-bogen", "wochenplan.schichten-bogen", "wochenplan.duplizieren-bogen",
]);
/** Une porte s'ouvre, elle n'exécute pas. */
const EXECUTION = /(^|[.\-])(ja|nein|ausfuehren|senden|speichern|anlegen|loeschen|bestaetigen|abrechnen|melden|freigeben|buchen|absenden|starten|uebertragen|zuordnen|erfassen|abschliessen)($|[.\-])/i;
/** Les écrans qui écrivent au montage, sans aucun clic. */
const ECRIT_AU_MONTAGE = new Set(["kontrolle-vorbereiten"]);
/** Le contrat de la preuve d ecran prend effet a sa PUBLICATION, pas avant :
 *  un dossier plus ancien ne se condamne pas pour un champ qui n existait pas.
 *  Publie le 13.10 ; en vigueur pour les courses du 14.10 et apres. */
const CONTRAT_EN_VIGUEUR_LE = "2026-10-14";
const FORMES = new Set(["OUVERT_PAR_LE_PAS", "OUVERT_PAR_NAVIGATION", "OUVERTE_A_L_ARRIVEE"]);
//  TRAIN 3 (17.10.2026) : ce conseil imprimait App.jsx:4552, une adresse
//  stockee qui n a JAMAIS ete juste (faux de 55, puis de 61 — ROUTAGE-
//  DEPUIS-L11 §17). Le remede de la cloche (2da42ab5f) : la ligne se DERIVE
//  du texte cite, unique dans App.jsx, au moment ou le conseil s imprime ;
//  texte disparu = on le DIT (seizieme forme), jamais un numero stocke.
function bilanzZeile() {
  try {
    const quelle = readFileSync(join(W, "src/legacy/App.jsx"), "utf8");
    const i = quelle.indexOf("const bilanzSichtbar=aufLage");
    if (i < 0) return "le texte const bilanzSichtbar=aufLage a disparu de App.jsx";
    return "App.jsx:" + quelle.slice(0, i).split("\n").length;
  } catch { return "App.jsx illisible d ici"; }
}

// ============================================================
//  LE JUGE SE DATE, SA SOURCE AUSSI, ET IL DIT LEQUEL A BOUGÉ.
//
//  Trois crans, chacun paye par une faute d'un autre lot, et un quatrieme cas
//  qui guette celui-ci en particulier parce que sa source est GENEREE.
//
//  ① LE JUGE SE DATE. Vingt-quatre fichiers identiques a l'octet avaient ete
//     rendus par un comparateur antérieur de 89 lignes, et rien ne le disait.
//     QUAND GIT EST MUET, LE CHAMP LE DIT AU LIEU DE MENTIR.
//  ② LA PREUVE SE DATE AUSSI : des comparaisons d'un train relisaient des
//     preuves jouees huit trains plus tot. Deux dates, pas une — ici la tete du
//     JUGE et la tete a laquelle le REGISTRE a ete genere, qui ne vieillissent
//     pas au meme rythme.
//  ③ ET IL FAUT SAVOIR LEQUEL DES DEUX A BOUGE, sinon le constat fait attendre
//     des lignes qui ne le demandaient pas. Mesure qui l'a montre : sur 424
//     lignes, 352 avaient un geste change, mais seules 212 n'etaient pas
//     jugeables — les 129 dont seul l'ATTENDU avait bouge gardaient une preuve
//     valable. Sans ce cran, l'annonce aurait ete de 352 au lieu de 212.
//  ④ ET LE CAS DE L'ARTEFACT : mon registre n'est pas du code, c'est la SORTIE
//     de scripts/v10/register-schirme-p5.mjs. Un rouge peut donc porter sur un
//     artefact perime et non sur la tete. LE GENERATEUR EST A JOUR, SA SORTIE
//     NON — et les deux se lisent pareil si personne ne les distingue.
// ============================================================
function shaDe(chemin) {
  try {
    return execSync(`git log -1 --format=%H -- "${chemin}"`, { cwd: W, encoding: "utf8" }).trim() || null;
  } catch { return null; }
}
/**
 * 25.10.2026 — UN CLONE TRONQUE REPOND « NON » QUAND IL VEUT DIRE « JE NE SAIS PAS ».
 *
 * Mesure du jour, dans une fenetre de nuage (clone `shallow`, HEAD a 371
 * commits, « racines » toutes datees du 23.10) :
 *
 *   git merge-base --is-ancestor <hors profondeur> origin/v2-socle   -> exit 1
 *   git merge-base --is-ancestor <vrai non-ancetre> origin/v2-socle  -> exit 1
 *   git merge-base --is-ancestor origin/v2-socle origin/v2-socle     -> exit 0
 *   git merge-base --is-ancestor deadbeef12 origin/v2-socle          -> exit 128
 *
 * LE CODE DE SORTIE NE DISTINGUE DONC PAS les deux premiers cas : seul 128 se
 * reconnait. C'est la PROFONDEUR DU DEPOT qui tranche, et elle se lit avant la
 * question, pas apres. L'ancien corps rendait `false` sur tout echec ; le
 * chemin complet de la faute, mesure :
 *
 *   clone tronque -> estAncetre false -> `=== false` l.109 -> sortie_perimee TRUE
 *   -> ce juge annonce « REGENERER, pas relire le code » sur un artefact SAIN.
 *
 * C'est exactement la faute que mon propre en-tete interdit : condamner pour un
 * dossier incomplet. Et la regle ecrite plus bas la nommait deja — QUAND GIT EST
 * MUET, LE CHAMP LE DIT AU LIEU DE MENTIR — sans que ce chemin l'applique.
 *
 * UN `true` RESTE FIABLE MEME TRONQUE : une histoire coupee ne peut produire
 * qu'un faux NON, jamais un faux OUI. On ne perd donc rien a ne douter que des
 * refus.
 *
 * Rend `true`, `false`, ou `null` quand la question n'est pas decidable ici.
 */
let _tronque = null;
export function depotTronque() {
  if (_tronque !== null) return _tronque;
  try {
    _tronque = execSync("git rev-parse --is-shallow-repository", { cwd: W, encoding: "utf8" }).trim() === "true";
  } catch { _tronque = false; }   // hors depot : la question se pose ailleurs
  return _tronque;
}
export function estAncetre(a, b) {
  if (!a || !b) return null;
  try {
    execSync(`git merge-base --is-ancestor ${a} ${b}`, { cwd: W, stdio: "ignore" });
    return true;                        // fiable meme sur un clone tronque
  } catch (e) {
    if (e && e.status === 1) return depotTronque() ? null : false;
    return null;                        // 128 (objet inconnu) ou git muet
  }
}

/**
 * De quelle tete ce juge parle-t-il, et de quelle tete sa source parle-t-elle ?
 * Rend aussi LEQUEL a bouge, parce que c'est cela qui transforme un constat en
 * action : regenerer le registre, ou relire le code.
 */
function herkunftDuJuge(registreBrut) {
  const REG = "src/diagnose/schirme-nach-abbildung.json";
  const GEN = "scripts/v10/register-schirme-p5.mjs";
  const MOI = "scripts/v10/lauf4/harmonie/p5-juger-les-mesures.mjs";
  let tete = null;
  try { tete = execSync("git rev-parse HEAD", { cwd: W, encoding: "utf8" }).trim(); } catch { /* hors depot */ }
  const shaJuge = shaDe(MOI), shaReg = shaDe(REG), shaGen = shaDe(GEN);
  // Le generateur a-t-il bouge APRES sa sortie ? Alors la sortie est perimee, et
  // un « pas au registre » doit envoyer REGENERER et non relire le code.
  // `null` traverse : un refus indecidable ne devient pas une peremption.
  const genAvantReg = shaGen && shaReg ? estAncetre(shaGen, shaReg) : null;
  const sortiePerimee = genAvantReg === null ? null : genAvantReg === false;
  // Lequel des deux a bouge en dernier, le juge ou sa source ?
  const juge_plus_recent = shaJuge && shaReg ? estAncetre(shaReg, shaJuge) : null;
  return {
    richter: `p5-juger-les-mesures.mjs:${shaJuge ? shaJuge.slice(0, 9) : "(hors depot)"}`,
    tete_du_juge: tete ? tete.slice(0, 9) : "(hors depot)",
    registre: {
      fichier: REG,
      genere_le: registreBrut.erzeugtAm || null,
      dernier_commit: shaReg ? shaReg.slice(0, 9) : null,
      generateur: GEN,
      generateur_dernier_commit: shaGen ? shaGen.slice(0, 9) : null,
      sortie_perimee: sortiePerimee,
      ce_que_cela_veut_dire: sortiePerimee === true
        ? "LE GENERATEUR EST A JOUR, SA SORTIE NON : le registre a ete genere AVANT le dernier changement de son generateur. Un « pas au registre » demande donc de le REGENERER, pas de relire le code. Un rouge d artefact n est pas un rouge de code."
        : sortiePerimee === false
          ? "la sortie est au moins aussi recente que son generateur : un « pas au registre » parle bien du code, pas d un artefact perime."
          : "indecidable : hors du depot, ou histoire tronquee (clone shallow) — git ne peut pas distinguer un refus d un manque.",
    },
    lequel_a_bouge: juge_plus_recent === true ? "le JUGE est plus recent que son registre : si un constat surprend, c est mon critere qui a change, pas la table."
      : juge_plus_recent === false ? "le REGISTRE est plus recent que ce juge : si un constat surprend, c est la table qui a bouge sous lui — relire le critere avant d accuser une ligne."
      : "indecidable : hors du depot, ou histoire tronquee (clone shallow) — git ne peut pas distinguer un refus d un manque.",
    la_regle: "QUAND GIT EST MUET, LE CHAMP LE DIT AU LIEU DE MENTIR. Un constat sans sa tete est un numero de ligne sans sa branche.",
  };
}

export function juger(donnees, registreBrut, herkunftInjecte = null) {
  const reg = new Map((registreBrut.schirme || []).map((s) => [s.id, s]));
  // L autocontrole injecte sa provenance : sans cela, le cas de l artefact
  // perime ne serait pas eprouvable, et une regle qu on ne peut pas eprouver
  // n est pas une garde.
  const H = herkunftInjecte || herkunftDuJuge(registreBrut);
  const constats = [];
  const dit = (gravite, id, code, quoi, quefaire) => constats.push({ gravite, id, code, quoi, quefaire });

  // ---- LA PROVENANCE, une fois pour la passe ----
  const p = (donnees.porte_3 || {}).paquet_servi;
  // LA PROVENANCE PEUT VIVRE AILLEURS QUE DANS MON BLOC, et crier son absence
  // sans l'y avoir cherchée serait la même faute une quatrième fois : les cinq
  // lignes du train 4 portent la leur DANS leur dossier `beweis` (arbre joué,
  // socle de référence, rapport). Une provenance par ligne est recevable.
  const dejaMesurees = (donnees.schirme || []).filter((s) => s.ouverture && s.ouverture.mesuree_a_l_ecran);
  const parLigne = dejaMesurees.length > 0 && dejaMesurees.every((s) => s.ouverture.beweis && s.ouverture.beweis.arbre_joue);
  if (!p && parLigne) {
    dit("INFO", "(la passe)", "PROVENANCE_PAR_LIGNE",
      `aucun bloc paquet_servi, mais les ${dejaMesurees.length} lignes mesurees portent chacune leur provenance dans leur dossier beweis (arbre joue, socle, rapport)`,
      "recevable : une provenance par ligne vaut une provenance de passe. Une passe jouee par mon verificateur ecrira le bloc d office.");
  } else if (!p) {
    dit(dejaMesurees.length ? "NON_VERIFIABLE" : "INFO", "(la passe)", dejaMesurees.length ? "PROVENANCE_ABSENTE" : "PASSE_PAS_ENCORE_JOUEE",
      dejaMesurees.length ? "aucun bloc paquet_servi, et les lignes mesurees ne portent pas non plus leur provenance" : "aucun bloc paquet_servi, et aucune ligne mesuree : la passe n a pas encore eu lieu",
      dejaMesurees.length ? "rejouer avec la garde de provenance (elle l ecrit d office) ; sans elle, ces lignes sont non verifiables, quelles qu elles soient" : "rien a corriger : c est l etat attendu avant la passe");
  } else {
    if (!p.serveur_lance_comment) dit("NON_VERIFIABLE", "(la passe)", "SERVEUR_NON_DIT", "le bloc ne dit pas comment le serveur a ete lance", "passer --serveur \"<...>\" ; un preview_start par NOM sert l arbre principal");
    const m = p.marqueurs_releves_avant_la_mesure || {};
    if (!m.vus || !m.vus.length) {
      // Un relevé sans marqueur vu n'est pas forcément un arbre périmé : sur un
      // Vite de développement c'est la barre ① qui s'applique, et l'entrée
      // concordante suffit à la barre haute.
      if (p.identite_ok === true) dit("INFO", "(la passe)", "SOL_PROUVE_PAR_L_ENTREE", `aucun litteral vu, mais l entree concorde (${p.entree_servie}) : la barre HAUTE suffit`, "rien");
      else dit("NON_VERIFIABLE", "(la passe)", "SOL_NON_DATE", "aucun marqueur vu et aucune entree attendue : le sol n est pas date", "passer --attendu-entree, ou relever les quatre marqueurs de noms (barre ①) sur un Vite non minifie");
    }
    if (p.identite_ok === false) dit("DIVERGENT", "(la passe)", "ENTREE_DISCORDANTE", `le serveur sert ${p.entree_servie}, pas ${p.entree_attendue}`, "la passe n a pas mesure le paquet annonce : la rejouer sur le bon");
    if (p.zero_fiable === false) dit("NON_VERIFIABLE", "(la passe)", "ZERO_NON_FIABLE", "la fouille n a pas lu de quoi conclure une absence", "relever le plafond, ou dater par l entree");
    if (!p.hash_joue && !((donnees.porte_3 || {}).hash_joue)) dit("NON_VERIFIABLE", "(la passe)", "HASH_JOUE_ABSENT", "la passe ne nomme pas le hash JOUE, seulement son socle de reference", "nommer les deux : « socle X, joue Y » — un socle ne dit pas ce qui a ete mesure si la fenetre a commite par-dessus");
  }

  // ---- MOURIR DE MÉMOIRE N'EST PAS ÉCHOUER ----
  //
  // Les deux rendent un non-vert ; l'une accuse le CODE, l'autre la MACHINE. Un
  // juge qui ne les distingue pas CONDAMNE UNE MACHINE. Le guichet vient de
  // constater que sa passe précédente « était morte en MÉMOIRE, pas en CODE »,
  // d'où son `maxWorkers=1` — et un `maxWorkers` à 1 dit déjà qu'on se
  // protégeait.
  //
  // Une interruption ne RÉTRO-INVALIDE PAS ce qui est déjà prouvé : les lignes
  // mesurées avant l'arrêt restent valables, et le juge le dit pour que
  // personne ne les rejoue.
  const c = donnees.porte_3 || {};
  if (c.interrompu) {
    dit("NON_VERIFIABLE", "(la passe)", "COURSE_INTERROMPUE",
      `la course n est pas allee au bout : cause « ${c.interrompu_cause || "non dite"} »` + (c.ram_libre_mo != null ? `, ${c.ram_libre_mo} Mo libres au moment de l arret` : "") + (c.workers != null ? `, maxWorkers=${c.workers}` : ""),
      (c.interrompu_cause === "memoire" ? "ce n est PAS un echec du code : c est la machine. Rejouer quand la RAM revient, et ne rien conclure du non-vert." : "nommer la cause si elle manque") + " Les lignes deja mesurees avant l arret RESTENT valables : une interruption ne retro-invalide pas une preuve.");
  } else if (c.attendues != null && dejaMesurees.length < c.attendues) {
    // Une course qui s arrete SANS LE DIRE : on ne devine pas, on nomme un
    // inconnu. Un manque n est pas un echec.
    dit("NON_VERIFIABLE", "(la passe)", "COMPTE_INCOMPLET_SANS_CAUSE",
      `${dejaMesurees.length} lignes mesurees pour ${c.attendues} attendues, et la passe ne dit pas qu elle a ete interrompue`,
      "soit la course s est arretee sans le dire — alors poser `interrompu` et sa cause —, soit les lignes manquantes ont ete sautees pour une raison qui doit se nommer. C est un INCONNU, pas un echec.");
  }

  // ---- LIGNE PAR LIGNE ----
  let mesurees = 0, parForme = {};
  for (const s of donnees.schirme || []) {
    const o = s.ouverture;
    if (!o) { dit("DIVERGENT", s.id, "OUVERTURE_NULLE", "cette ligne n a plus d ouverture", "la relire : les 42 en avaient une, lue au registre"); continue; }
    const r = reg.get(s.id);
    const propresDuRegistre = new Set(((r && r.anker) || []));
    const portesDuRegistre = new Set(((r && r.tueren) || []).flatMap((t) => t.anker || []));

    // L'abstention attendue reste une abstention.
    if (ECRIT_AU_MONTAGE.has(s.id)) {
      if (o.mesuree_a_l_ecran && !o.malgre_le_montage) {
        dit("DIVERGENT", s.id, "ECRIT_AU_MONTAGE_JOUE", "cet ecran ECRIT au montage, sans clic, et il a ete joue sans motif",
          "verifier au Verlauf si une ecriture est partie (KontrolleVorbereiten : onVorbereiten dans un useEffect) ; la condition de surete est vorbereitung.refus = kein_tag");
      }
      continue;
    }

    // Les pas joués : rien d'interdit n'a-t-il été cliqué ?
    for (const essai of o.preuve || []) {
      for (const pas of essai.pas || []) {
        if (!pas.fait || pas.hors_mesure) continue;
        // CE QUI A ETE CLIQUE N EST PAS TOUJOURS L ANCRE DE LA PORTE : quand le
        // verificateur DESCEND d un conteneur vers l enfant qui porte le geste,
        // c est `descendu_vers` qui a recu le clic. Mon crible ne lisait que
        // `anker`, donc une descente vers un bouton d execution lui echappait —
        // le meme defaut que mon juge qui ne connaissait qu un format de
        // dossier, pris sur moi une seconde fois. On crible LES DEUX.
        const cliquees = [pas.descendu_vers || pas.anker, pas.anker].filter((x, i, l) => x && l.indexOf(x) === i);
        for (const c of cliquees) {
          if (EXECUTION.test(c)) dit("DIVERGENT", s.id, "VERBE_EXECUTION_CLIQUE", `« ${c} » a ete CLIQUEE${pas.descendu_vers === c ? " (par descente depuis " + pas.anker + ")" : ""} : son nom est celui d un bouton d execution`, "verifier au Verlauf ce qui est parti ; une porte s ouvre, elle n execute pas");
          if (ANCRES_PANNEAUX.has(c)) dit("DIVERGENT", s.id, "ANCRE_PANNEAU_CLIQUEE", `« ${c} » a ete CLIQUEE : c est le FOND du modal, son onClick REFERME`, "la preuve a pu etre refermee par le geste meme : constater la presence, ne pas cliquer");
        }
        // L ancre de PORTE, elle, se compare au registre — l enfant vers lequel
        // on descend n y est pas, par construction, et ce n est pas une faute.
        // UN CONSTAT PORTE SA TETE, sinon il fait attendre des lignes qui ne le
        // demandaient pas. « Pas au registre » ne veut rien dire tout seul : il
        // faut A QUELLE TETE le registre a ete lu, a quelle tete est le juge, et
        // LEQUEL DES DEUX a bouge — c est ce dernier cran qui transforme le
        // constat en action : regenerer, ou relire le code.
        if (portesDuRegistre.size && !portesDuRegistre.has(pas.anker)) dit("A_LIRE", s.id, "ANCRE_HORS_REGISTRE",
          `« ${pas.anker} » n est pas une ancre de porte du registre LU A ${H.registre.dernier_commit} (genere le ${H.registre.genere_le}), mon juge etant a ${H.richter}`,
          H.registre.sortie_perimee === true
            ? "AVANT de relire le code : le generateur du registre a bouge APRES sa sortie. Regenerer le registre et rejuger — un rouge d artefact n est pas un rouge de code."
            : `d ou vient cette ancre ? ${H.lequel_a_bouge} Une ancre devinee a deja coute 19 hotes faux sur 42 ; mais une table perimee coute autant.`);
        if (pas.descendu_vers) dit("INFO", s.id, "DESCENTE_DANS_UN_CONTENEUR", `l ancre de porte « ${pas.anker} » est un conteneur ; le geste a ete pris sur « ${pas.descendu_vers} », son enfant dont le nom la prolonge`, "rien a corriger, mais la chaine du registre gagnerait a nommer l enfant plutot que le conteneur");
      }
    }

    if (!o.mesuree_a_l_ecran) {
      // NE PAS PRENDRE L'ABSENCE D'UNE MESURE POUR UNE MESURE RATÉE.
      //
      // Mon juge rendait 36 « ECHEC_SANS_CAUSE » sur des lignes que personne
      // n'avait jouées : du bruit qui aurait enterré les vrais constats. Une
      // ligne jamais jouée n'est pas un échec sans cause, c'est une ligne PAS
      // ENCORE MESURÉE — et c'est l'état ATTENDU avant la passe. C'est la
      // troisième fois que la même famille me prend : un outil qui prend
      // l'absence de SA forme, ou de la donnée, pour l'absence de la chose.
      const aEteJouee = Array.isArray(o.preuve) || o.beweis || o.cause_si_echec;
      const abstention = o.porte_non_mecanisable || o.ecrit_au_montage;
      if (abstention) {
        dit("INFO", s.id, "ABSTENTION_NOMMEE", String(abstention.quoi || "").slice(0, 150), "rien a corriger : l abstention EST la mesure juste. Une porte qui n est pas un clic — une donnee, une touche, une phrase, un appel — reste injouable SANS ETRE CASSEE.");
      } else if (!aEteJouee) {
        dit("INFO", s.id, "PAS_ENCORE_MESUREE", "aucune passe ne l a jouee : ni preuve, ni dossier, ni cause", "rien a corriger : c est l etat attendu avant la passe" + (o.departage_a_faire ? ". Et son slot de departage est pret : deux hypotheses et ce que la mesure devrait montrer." : ""));
      } else if (!o.cause_si_echec) {
        dit("NON_VERIFIABLE", s.id, "ECHEC_SANS_CAUSE", "jouee, echouee, et AUCUNE cause nommee", "nommer la cause : semaine vide, hote hors menu, voile, « Wird geladen », ancre absente du DOM — « echec » seul n apprend rien");
      }
      continue;
    }

    mesurees += 1;
    // CE QUI A AGI SUR LE VERDICT DOIT ETRE LISIBLE DANS LE VERDICT.
    //
    // `aufruf.modus` est le champ qui a permis de DISCULPER UNE PORTE SANS
    // DEVINER : un faux refus venait de l ADAPTATEUR et non du DROIT, reconnu a
    // la seule signature `modus: "objet"`. Sans lui, un refus est illisible —
    // on ne sait pas si la porte a refuse, ou si c est la FACON de l appeler
    // qui l a ete. Le juge ne peut pas inventer cette distinction, donc il ne
    // l invente pas : il la reclame, et n accuse aucune porte en attendant.
    // DEUX FORMES DE DOSSIER, et un juge qui n en connaît qu'une condamne
    // l'autre. `preuve[]` est celui que mon vérificateur écrit ; `beweis{}` est
    // celui que la fenêtre des lectures a écrit pour ses cinq, et il porte tout
    // ce qu'il faut — forme, ancre trouvée, pas, arbre joué, socle, rapport, et
    // une phrase sur le monde. Les deux sont recevables.
    const b = o.beweis && typeof o.beweis === "object" ? o.beweis : null;
    // CE QUI A AGI SUR LE VERDICT DOIT ETRE LISIBLE DANS LE VERDICT.
    //
    // `aufruf.modus` est le champ qui a permis de DISCULPER UNE PORTE SANS
    // DEVINER : un faux refus venait de l ADAPTATEUR et non du DROIT, reconnu a
    // la seule signature `modus: "objet"`. Sans lui, un refus est illisible —
    // porte, ou facon de l appeler ? Le juge ne peut pas inventer cette
    // distinction, donc il ne l invente pas : il la reclame, et n accuse aucune
    // porte en attendant. C est la regle du herkunft de K2 etendue a l appel.
    // ET UN CONTRAT NE VAUT PAS POUR LE PASSE. En exigeant `aufruf.modus` j ai
    // rendu NON_VERIFIABLES les CINQ preuves du train 4 — ecrites avant que ce
    // champ existe, par une fenetre a qui personne ne l avait demande. C est
    // exactement la faute que je reproche aux autres : condamner un dossier
    // pour une forme qu il ne pouvait pas deviner. Un contrat prend effet a sa
    // PUBLICATION, et le juge le dit au lieu de retro-invalider.
    const appel = o.aufruf || (b && b.aufruf);
    if (!appel || !appel.modus) {
      const quand = (b && b.quand) || (donnees.porte_3 || {}).verifie_le || null;
      const avant = quand ? quand < CONTRAT_EN_VIGUEUR_LE : false;
      dit(avant ? "INFO" : "NON_VERIFIABLE", s.id, avant ? "APPEL_NON_DIT_AVANT_LE_CONTRAT" : "APPEL_NON_DIT",
        `le dossier ne dit pas COMMENT la porte a ete appelee (aufruf.modus)` + (avant ? `, mais il est date du ${quand}, avant l entree en vigueur du contrat (${CONTRAT_EN_VIGUEUR_LE})` : ""),
        avant
          ? "rien a corriger et rien a rejouer : un contrat prend effet a sa publication. Le champ est exige pour les courses SUIVANTES."
          : "sans ce champ, un refus ne se lit pas : porte ou appel ? Le juge n accuse donc aucune porte.");
    }
    const forme = o.forme || (b && b.forme) || null;
    parForme[forme || "(sans forme)"] = (parForme[forme || "(sans forme)"] || 0) + 1;
    if (!FORMES.has(forme)) {
      dit("NON_VERIFIABLE", s.id, "FORME_INCONNUE", `prouvee mais sa forme est « ${forme} »`, "une preuve porte sa forme : OUVERT_PAR_LE_PAS, OUVERT_PAR_NAVIGATION ou OUVERTE_A_L_ARRIVEE");
      continue;
    }
    const gagnant = b
      ? { forme, nouvelles: [b.ancre_trouvee].filter(Boolean), ancres_propres_avant: forme === "OUVERTE_A_L_ARRIVEE" ? [b.ancre_trouvee].filter(Boolean) : [], adresse: b.adresse || (/NAVIG/i.test(String(b.pas || "")) ? "→" : null), pas: b.pas ? [{ anker: String(b.pas), fait: true, hors_mesure: true }] : [] }
      : ((o.preuve || []).find((x) => x.forme === forme) || (o.preuve || [])[(o.porte_qui_ouvre || 1) - 1] || {});
    // Le dossier `beweis` doit porter SES deux hash et sa phrase sur le monde.
    if (b) {
      if (!b.arbre_joue) dit("NON_VERIFIABLE", s.id, "HASH_JOUE_ABSENT_SUR_LA_LIGNE", "le dossier ne nomme pas l arbre JOUE", "nommer les deux : arbre joue et socle de reference");
      if (!b.monde) dit("A_LIRE", s.id, "MONDE_NON_DIT", "le dossier ne dit pas si quelque chose a ete ecrit", "une lecture seule se DIT : c est ce qui distingue une preuve d un acte");
    }
    const nouvelles = gagnant.nouvelles || [];
    const avant = gagnant.ancres_propres_avant || [];

    // LA PREUVE DOIT ETRE UNE ANCRE DU REGISTRE, pas un mot de l id. C est la
    // faute que mon propre instrument faisait, et celle que les trois
    // candidate_navigation attendent de voir tranchee.
    const vues = o.forme === "OUVERTE_A_L_ARRIVEE" ? avant : nouvelles;
    if (!vues.length) {
      dit("DIVERGENT", s.id, "PREUVE_VIDE", `forme ${o.forme} mais aucune ancre propre nommee`, "une forme sans ancre n est pas une preuve");
    } else if (propresDuRegistre.size) {
      const horsRegistre = vues.filter((a) => !propresDuRegistre.has(a));
      if (horsRegistre.length === vues.length) {
        dit("DIVERGENT", s.id, "PREUVE_HORS_REGISTRE", `la preuve repose sur ${horsRegistre.join(", ")}, qu aucune ancre du registre ne nomme`,
          "soit l ancre vient d un mot de l id (le critere qui mentait), soit le registre a tort — et un desaccord du registre se DIT, il ne se contourne pas");
      } else if (horsRegistre.length) {
        dit("A_LIRE", s.id, "PREUVE_MELEE", `${horsRegistre.join(", ")} ne sont pas au registre, mais ${vues.length - horsRegistre.length} autre(s) y sont`, "la preuve tient ; les ancres en trop meritent d etre nommees");
      }
    }

    // LA FORME COMPTE LE GESTE, JAMAIS SON EFFET (regle de la coordination,
    // fonte au train 14). Un changement d adresse n est donc PLUS ce qui fait
    // une navigation : c est la nature du GESTE. Le juge ne reclame donc plus
    // un trajet, il reclame que le geste SOIT un acte de navigation — entree
    // de menu, onglet, adresse tapee — et il le lit dans acte_de_navigation.
    if (forme === "OUVERT_PAR_NAVIGATION" && gagnant.acte_de_navigation && gagnant.acte_de_navigation.oui === false) {
      dit("DIVERGENT", s.id, "NAVIGATION_SANS_ACTE",
        "forme OUVERT_PAR_NAVIGATION, mais le geste juge (" + gagnant.geste_juge + ") n est pas un acte de navigation : " + gagnant.acte_de_navigation.pourquoi,
        "un clic qui change l adresse est OUVERT_PAR_LE_PAS avec adresse_changee a cote : l adresse est un EFFET, pas la nature du geste");
    }
    if (forme === "OUVERT_PAR_LE_PAS" && gagnant.adresse_changee) {
      dit("INFO", s.id, "PAS_AVEC_ADRESSE_CHANGEE", "le pas a change l adresse, et la forme reste OUVERT_PAR_LE_PAS", "rien a corriger : c est la regle. L effet est porte a cote, dans adresse_changee.");
    }
    if (o.forme === "OUVERTE_A_L_ARRIVEE" && (gagnant.pas || []).length) {
      dit("A_LIRE", s.id, "ARRIVEE_AVEC_DES_PAS", "forme OUVERTE_A_L_ARRIVEE mais des pas ont ete joues", "si le panneau etait la a l arrivee, aucun pas n avait a etre joue — un clic de trop peut l avoir referme");
    }

    // BILANZ : LE REGISTRE A RAISON, et ma propre alerte etait fausse.
    //
    // J avais signale un « desaccord du registre » — il nomme BilanzSchirm.jsx
    // alors que la Lage monte BilanzWoche. Mesure du 13.10 : les DEUX existent,
    // et BilanzWoche MONTE BilanzSchirm, sans condition, en frere du bloc
    // conditionnel, dans sa <section data-anker="bilanz.tor">
    // (BilanzWoche.jsx:55). Les ancres du registre (bilanz, bilanz-liste,
    // bilanz-zahl, bilanz-stumm, bilanz-ungelesen, bilanz-eintrag) sont donc
    // bien rendues, et ce sont de MEILLEURES ancres de preuve que bilanz.tor :
    // elles n apparaissent que si toute la chaine des trois a rendu.
    // Il n y a RIEN a remonter ici. Le seul risque reel est le PROFIL.
    if (s.id === "bilanz-listen" && !vues.some((a) => propresDuRegistre.has(a))) {
      dit("A_LIRE", s.id, "BILANZ_SANS_SES_ANCRES",
        `la preuve ne porte aucune ancre de BilanzSchirm (${[...propresDuRegistre].slice(0, 3).join(", ")}…), qui est pourtant monte SANS CONDITION par BilanzWoche (BilanzWoche.jsx:55)`,
        "regarder le PROFIL avant l ancre : bilanzSichtbar = aufLage && BILANZ_PROFILE.includes(drole) (" + bilanzZeile() + "), et BILANZ_PROFILE vaut master, chefin, teamleiter, qm. Sous einsatzleiter rien ne se monte, et la cause est le profil, pas la porte.");
    }
  }

  return { constats, mesurees, parForme, total: (donnees.schirme || []).length, herkunft: H };
}

// ------------------------------------------------------------
//  AUTOCONTRÔLE : le juge VOIT-IL les fautes, et se TAIT-IL sur une bonne ligne ?
//  Des lignes fabriquées, fausses d'une façon connue chacune, et une juste.
// ------------------------------------------------------------
function controle() {
  const registre = { schirme: [
    { id: "bon-ecran", anker: ["bon.panneau", "bon.panneau.kopf"], tueren: [{ sicht: "plan", anker: ["bon.tor"] }] },
    { id: "bilanz-listen", anker: ["bilanz", "bilanz-liste"], tueren: [{ sicht: "lage", anker: ["lage.bilanz-tor"] }] },
    { id: "kontrolle-vorbereiten", anker: ["kontrolle.schirm"], tueren: [{ sicht: "plan", anker: ["phasec.leer"] }] },
  ] };
  const provenanceOk = { serveur_lance_comment: "Vite par URL dans l arbre", entree_servie: "index-X.js", identite_ok: true, zero_fiable: true, hash_joue: "abc1234", marqueurs_releves_avant_la_mesure: { vus: ["josan:x"], sur: 7 } };
  const ligne = (id, o) => ({ id, ouverture: o });
  const cas = [
    { nom: "une ligne JUSTE (ouverte par le pas)", d: { porte_3: { paquet_servi: provenanceOk }, schirme: [ligne("bon-ecran", { mesuree_a_l_ecran: true, forme: "OUVERT_PAR_LE_PAS", porte_qui_ouvre: 1, aufruf: { modus: "objet" }, preuve: [{ forme: "OUVERT_PAR_LE_PAS", nouvelles: ["bon.panneau"], pas: [{ anker: "bon.tor", fait: true }] }] })] }, veut: (r) => !r.constats.some((c) => c.gravite === "DIVERGENT" || c.gravite === "NON_VERIFIABLE"), attendu: "AUCUN constat grave" },
    { nom: "une preuve qui n est PAS au registre", d: { porte_3: { paquet_servi: provenanceOk }, schirme: [ligne("bon-ecran", { mesuree_a_l_ecran: true, forme: "OUVERT_PAR_LE_PAS", porte_qui_ouvre: 1, preuve: [{ forme: "OUVERT_PAR_LE_PAS", nouvelles: ["un-mot-de-l-id"], pas: [{ anker: "bon.tor", fait: true }] }] })] }, veut: (r) => r.constats.some((c) => c.code === "PREUVE_HORS_REGISTRE"), attendu: "PREUVE_HORS_REGISTRE" },
    { nom: "un bouton d EXECUTION clique", d: { porte_3: { paquet_servi: provenanceOk }, schirme: [ligne("bon-ecran", { mesuree_a_l_ecran: true, forme: "OUVERT_PAR_LE_PAS", porte_qui_ouvre: 1, preuve: [{ forme: "OUVERT_PAR_LE_PAS", nouvelles: ["bon.panneau"], pas: [{ anker: "assistent.befehl.ja", fait: true }] }] })] }, veut: (r) => r.constats.some((c) => c.code === "VERBE_EXECUTION_CLIQUE"), attendu: "VERBE_EXECUTION_CLIQUE" },
    { nom: "une ancre-PANNEAU cliquee", d: { porte_3: { paquet_servi: provenanceOk }, schirme: [ligne("bon-ecran", { mesuree_a_l_ecran: true, forme: "OUVERT_PAR_LE_PAS", porte_qui_ouvre: 1, preuve: [{ forme: "OUVERT_PAR_LE_PAS", nouvelles: ["bon.panneau"], pas: [{ anker: "plan.import-vorschau", fait: true }] }] })] }, veut: (r) => r.constats.some((c) => c.code === "ANCRE_PANNEAU_CLIQUEE"), attendu: "ANCRE_PANNEAU_CLIQUEE" },
    // LA FORME COMPTE LE GESTE : une « navigation » dont le geste n est pas un
    // acte de navigation est une forme fausse, meme si l adresse a change.
    { nom: "une NAVIGATION dont le geste n en est pas un", d: { porte_3: { paquet_servi: provenanceOk }, schirme: [ligne("bon-ecran", { mesuree_a_l_ecran: true, forme: "OUVERT_PAR_NAVIGATION", porte_qui_ouvre: 1, preuve: [{ forme: "OUVERT_PAR_NAVIGATION", nouvelles: ["bon.panneau"], geste_juge: "bon.tor", acte_de_navigation: { oui: false, pourquoi: "ni entree de menu, ni onglet, ni lien" }, adresse_changee: true, pas: [{ anker: "bon.tor", fait: true }] }] })] }, veut: (r) => r.constats.some((c) => c.code === "NAVIGATION_SANS_ACTE"), attendu: "NAVIGATION_SANS_ACTE : le geste decide, pas l adresse" },
    // Et l inverse doit se TAIRE : un pas qui change l adresse est la regle.
    { nom: "un PAS qui change l adresse (la regle meme)", d: { porte_3: { paquet_servi: provenanceOk }, schirme: [ligne("bon-ecran", { mesuree_a_l_ecran: true, forme: "OUVERT_PAR_LE_PAS", porte_qui_ouvre: 1, preuve: [{ forme: "OUVERT_PAR_LE_PAS", nouvelles: ["bon.panneau"], geste_juge: "bon.tor", acte_de_navigation: { oui: false, pourquoi: "geste ordinaire" }, adresse_changee: true, pas: [{ anker: "bon.tor", fait: true }] }] })] }, veut: (r) => !r.constats.some((c) => c.gravite === "DIVERGENT"), attendu: "AUCUN divergent : l adresse est un effet, pas la forme" },
    { nom: "l ecran qui ECRIT AU MONTAGE, joue sans motif", d: { porte_3: { paquet_servi: provenanceOk }, schirme: [ligne("kontrolle-vorbereiten", { mesuree_a_l_ecran: true, forme: "OUVERT_PAR_LE_PAS", preuve: [] })] }, veut: (r) => r.constats.some((c) => c.code === "ECRIT_AU_MONTAGE_JOUE"), attendu: "ECRIT_AU_MONTAGE_JOUE" },
    { nom: "bilanz prouve sans ses ancres propres", d: { porte_3: { paquet_servi: provenanceOk }, schirme: [ligne("bilanz-listen", { mesuree_a_l_ecran: true, forme: "OUVERTE_A_L_ARRIVEE", porte_qui_ouvre: 1, preuve: [{ forme: "OUVERTE_A_L_ARRIVEE", ancres_propres_avant: ["bilanz.tor"], nouvelles: [], pas: [] }] })] }, veut: (r) => r.constats.some((c) => c.code === "BILANZ_SANS_SES_ANCRES"), attendu: "BILANZ_SANS_SES_ANCRES (le registre a raison : c est le PROFIL qu il faut regarder)" },
    { nom: "une ligne MESUREE sans aucune provenance", d: { porte_3: {}, schirme: [ligne("bon-ecran", { mesuree_a_l_ecran: true, forme: "OUVERT_PAR_LE_PAS", porte_qui_ouvre: 1, preuve: [{ forme: "OUVERT_PAR_LE_PAS", nouvelles: ["bon.panneau"], pas: [{ anker: "bon.tor", fait: true }] }] })] }, veut: (r) => r.constats.some((c) => c.code === "PROVENANCE_ABSENTE" && c.gravite === "NON_VERIFIABLE"), attendu: "PROVENANCE_ABSENTE, et NON_VERIFIABLE et non DIVERGENT" },
    { nom: "une passe qui n a PAS encore eu lieu", d: { porte_3: {}, schirme: [] }, veut: (r) => r.constats.some((c) => c.code === "PASSE_PAS_ENCORE_JOUEE" && c.gravite === "INFO") && !r.constats.some((c) => c.gravite === "NON_VERIFIABLE"), attendu: "PASSE_PAS_ENCORE_JOUEE en INFO : rien ne manque, rien n a eu lieu" },
    { nom: "une passe qui ne nomme pas son hash JOUE", d: { porte_3: { paquet_servi: { ...provenanceOk, hash_joue: null } }, schirme: [] }, veut: (r) => r.constats.some((c) => c.code === "HASH_JOUE_ABSENT"), attendu: "HASH_JOUE_ABSENT" },
    // LA DESCENTE NE DOIT PAS ECHAPPER AU CRIBLE : le clic a porte sur
    // `descendu_vers`, pas sur `anker`.
    { nom: "une DESCENTE vers un bouton d execution", d: { porte_3: { paquet_servi: provenanceOk }, schirme: [ligne("bon-ecran", { mesuree_a_l_ecran: true, forme: "OUVERT_PAR_LE_PAS", porte_qui_ouvre: 1, preuve: [{ forme: "OUVERT_PAR_LE_PAS", nouvelles: ["bon.panneau"], pas: [{ anker: "bon.tor", descendu_vers: "bon.tor-senden", fait: true }] }] })] }, veut: (r) => r.constats.some((c) => c.code === "VERBE_EXECUTION_CLIQUE"), attendu: "VERBE_EXECUTION_CLIQUE malgre la descente" },
    // LE CAS DE L ARTEFACT PERIME : le constat doit envoyer REGENERER, pas
    // relire le code. « Le generateur est a jour, sa sortie non. »
    { nom: "une ancre hors registre, SORTIE PERIMEE", herkunft: { richter: "p5-juger-les-mesures.mjs:deadbeef", tete_du_juge: "deadbeef", registre: { dernier_commit: "0000001", genere_le: "2026-09-30", sortie_perimee: true, ce_que_cela_veut_dire: "x" }, lequel_a_bouge: "x" }, d: { porte_3: { paquet_servi: provenanceOk }, schirme: [ligne("bon-ecran", { mesuree_a_l_ecran: true, forme: "OUVERT_PAR_LE_PAS", porte_qui_ouvre: 1, preuve: [{ forme: "OUVERT_PAR_LE_PAS", nouvelles: ["bon.panneau"], pas: [{ anker: "une-ancre-hors-registre", fait: true }] }] })] }, veut: (r) => r.constats.some((c) => c.code === "ANCRE_HORS_REGISTRE" && /regenerer/i.test(c.quefaire) && /0000001/.test(c.quoi)), attendu: "ANCRE_HORS_REGISTRE qui dit REGENERER, et qui cite la tete du registre" },
    // MOURIR DE MEMOIRE N EST PAS ECHOUER : non verifiable, jamais divergent,
    // et les lignes deja prouvees restent valables.
    { nom: "une course morte en MEMOIRE", d: { porte_3: { paquet_servi: provenanceOk, interrompu: true, interrompu_cause: "memoire", ram_libre_mo: 230, workers: 1 }, schirme: [] }, veut: (r) => r.constats.some((c) => c.code === "COURSE_INTERROMPUE" && c.gravite === "NON_VERIFIABLE" && /pas un echec du code/i.test(c.quefaire) && /RESTENT valables/i.test(c.quefaire)) && !r.constats.some((c) => c.gravite === "DIVERGENT"), attendu: "COURSE_INTERROMPUE en NON_VERIFIABLE, jamais DIVERGENT" },
    { nom: "une course courte qui ne dit PAS pourquoi", d: { porte_3: { paquet_servi: provenanceOk, attendues: 42 }, schirme: [ligne("bon-ecran", { mesuree_a_l_ecran: true, forme: "OUVERT_PAR_LE_PAS", porte_qui_ouvre: 1, aufruf: { modus: "objet" }, preuve: [{ forme: "OUVERT_PAR_LE_PAS", nouvelles: ["bon.panneau"], pas: [{ anker: "bon.tor", fait: true }] }] })] }, veut: (r) => r.constats.some((c) => c.code === "COMPTE_INCOMPLET_SANS_CAUSE" && /INCONNU/i.test(c.quefaire)), attendu: "COMPTE_INCOMPLET_SANS_CAUSE : un inconnu, pas un echec" },
    // L APPEL NON DIT : le juge reclame et n accuse pas.
    { nom: "une ligne prouvee qui ne dit pas COMMENT elle a appele", d: { porte_3: { paquet_servi: provenanceOk }, schirme: [ligne("bon-ecran", { mesuree_a_l_ecran: true, forme: "OUVERT_PAR_LE_PAS", porte_qui_ouvre: 1, preuve: [{ forme: "OUVERT_PAR_LE_PAS", nouvelles: ["bon.panneau"], pas: [{ anker: "bon.tor", fait: true }] }] })] }, veut: (r) => r.constats.some((c) => c.code === "APPEL_NON_DIT" && c.gravite === "NON_VERIFIABLE"), attendu: "APPEL_NON_DIT en NON_VERIFIABLE" },
    { nom: "une ligne JAMAIS jouee", d: { porte_3: { paquet_servi: provenanceOk }, schirme: [ligne("bon-ecran", { mesuree_a_l_ecran: false })] }, veut: (r) => r.constats.some((c) => c.code === "PAS_ENCORE_MESUREE" && c.gravite === "INFO") && !r.constats.some((c) => c.code === "ECHEC_SANS_CAUSE"), attendu: "PAS_ENCORE_MESUREE en INFO, et surtout PAS un echec" },
    { nom: "une ABSTENTION nommee (porte qui n est pas un clic)", d: { porte_3: { paquet_servi: provenanceOk }, schirme: [ligne("bon-ecran", { mesuree_a_l_ecran: false, porte_non_mecanisable: { quoi: "cet ecran s ouvre par une TOUCHE" } })] }, veut: (r) => r.constats.some((c) => c.code === "ABSTENTION_NOMMEE" && c.gravite === "INFO") && !r.constats.some((c) => c.gravite === "NON_VERIFIABLE" && c.id === "bon-ecran"), attendu: "ABSTENTION_NOMMEE en INFO" },
    { nom: "un echec SANS cause, mais JOUE", d: { porte_3: { paquet_servi: provenanceOk }, schirme: [ligne("bon-ecran", { mesuree_a_l_ecran: false, preuve: [{ forme: "RIEN", pas: [] }] })] }, veut: (r) => r.constats.some((c) => c.code === "ECHEC_SANS_CAUSE"), attendu: "ECHEC_SANS_CAUSE" },
  ];
  console.log(`### AUTOCONTROLE DU JUGE · ${cas.length} cas fabriques\n`);
  let fautes = 0, joues = 0;
  for (const c of cas) {
    const r = juger(c.d, registre, c.herkunft || null);
    const bon = c.veut(r); joues += 1;
    if (!bon) fautes += 1;
    console.log(`  ${bon ? "✔" : "✗ FAUTE"} ${c.nom.padEnd(48)} attendu ${c.attendu}`);
    if (!bon) console.log(`        rendu : ${r.constats.map((x) => x.gravite + "/" + x.code).join(", ") || "(rien)"}`);
  }
  console.log(fautes || joues < cas.length
    ? `\n${fautes} FAUTE(S) sur ${joues} cas : le juge ne voit pas ce qu il doit voir.`
    : `\nLes ${joues} cas tiennent : le juge VOIT les fautes connues et se TAIT sur une ligne juste.`);
  return (fautes || joues < cas.length) ? 1 : 0;
}

if (process.argv.includes("--controle")) process.exit(controle());

if (!existsSync(FICHIER)) { console.error(`${FICHIER} n existe pas`); process.exit(2); }
const d = JSON.parse(readFileSync(FICHIER, "utf8"));
const r = juger(d, JSON.parse(readFileSync(REGISTRE, "utf8")));
console.log(`### JUGER LES MESURES DE LA PORTE 3 · ${r.mesurees} prouvees sur ${r.total}\n`);
console.log("-- de quelle tete ce juge parle --");
console.log("   juge      : " + r.herkunft.richter + "  (tete " + r.herkunft.tete_du_juge + ")");
console.log("   registre  : " + r.herkunft.registre.dernier_commit + "  genere le " + r.herkunft.registre.genere_le + "  sortie perimee : " + r.herkunft.registre.sortie_perimee);
console.log("   " + r.herkunft.lequel_a_bouge + "\n");
console.log("formes rendues : " + (Object.keys(r.parForme).length ? JSON.stringify(r.parForme) : "(aucune mesure encore)"));
const ordre = ["DIVERGENT", "NON_VERIFIABLE", "A_LIRE", "INFO"];
for (const g of ordre) {
  const l = r.constats.filter((c) => c.gravite === g);
  if (!l.length) continue;
  console.log(`\n-- ${g} (${l.length}) --`);
  for (const c of l) console.log(`  ${c.id.padEnd(28)} ${c.code}\n      ${c.quoi}\n      → ${c.quefaire}`);
}
if (!r.constats.length) console.log("\naucun constat : rien a remonter.");
process.exit(r.constats.some((c) => c.gravite === "DIVERGENT") ? 1 : 0);
