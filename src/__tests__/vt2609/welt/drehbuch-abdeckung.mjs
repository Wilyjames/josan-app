// ============================================================
//  VT2609 · LA COUVERTURE DANS LE DREHBUCH (08.10.2026)
//
//  Concept : docs/KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-3-2026-10-08.md §5 et
//  §5 bis ; docs/AUTOPILOT/VT2609/APP-STRUKTUR-LAUF-3.md §2 et §4.
//
//  CE QUE CE FICHIER FAIT. Il DÉRIVE des gestes du Drehbuch pour tout élément
//  de l'app que les chaînes du §6 ne jouent pas déjà, et n'invente aucune
//  fonction : chaque geste vient d'un élément qu'un registre de l'app a écrit
//  lui-même.
//
//  LA LISTE À COUVRIR EST APP-STRUKTUR-LAUF-3.json, PAS LE REGISTRE DE
//  COUVERTURE — et c'est une décision, écrite ici (clause 482).
//  src/diagnose/seiten-abdeckung.json BOUGE : mesuré le 08.10, la photo dont
//  APP-STRUKTUR a été tirée portait 688 fonctions, celle de ce worktree 600
//  (88 manquantes), et la tête de la branche du lot H en portait 765 dont 52
//  autres encore. Si la liste à couvrir était le registre LOCAL, le Drehbuch
//  dirait « tout est couvert » en ignorant 88 fonctions, et le plan de
//  couverture, qui lit APP-STRUKTUR, les rendrait toutes les 88 « sans geste ».
//  Deux lecteurs, deux listes : exactement la forme d'une valeur à deux
//  écrivains. APP-STRUKTUR est donc la LISTE (c'est l'inventaire que la règle
//  du §2 nomme), et le registre de couverture n'est plus qu'un ENRICHISSEUR :
//  il ajoute l'ANCRE et l'ÉCRAN quand il connaît la fonction, et son absence
//  ne fait jamais disparaître un élément à couvrir.
//
//  POURQUOI UN GESTE PAR GROUPE, ET NON UN GESTE PAR FONCTION. Un geste du
//  Drehbuch est ce qu'un profil fait dans UNE session, à un écran : les treize
//  fonctions de la Zeiterfassung se jouent en ouvrant la Zeiterfassung une
//  fois. Un geste par fonction aurait multiplié les connexions par 688 sans
//  rien prouver de plus, et le pool de huit Chrome n'y aurait pas tenu. Les
//  groupes sont donc l'ÉCRAN quand l'identifiant ou le registre le nomme,
//  sinon le domaine que le libellé de la fonction nomme lui-même (« Plan › … »,
//  « Leitstand — … ») ; jamais un découpage inventé. Un groupe de plus de huit
//  fonctions se coupe en paquets de huit, pour qu'un verdict ne soit pas un
//  tout-ou-rien de quarante-quatre fonctions.
//
//  LE JOUR. Il vient de la table du concept §5 (« premier jour possible »)
//  pour les écrans nés depuis le 11.09 ; pour les fonctions anciennes, dont
//  l'écran n'a pas changé, c'est la PASSE DE RÉGRESSION de l'acte 1 (concept
//  §10 point 5 : une fois dans l'acte 1, et pas davantage), répartie sur les
//  cinq jours de l'acte pour qu'un profil ne reçoive pas tout le premier jour.
// ============================================================

/** Le domaine qu'un libellé de fonction nomme lui-même, avant le premier « › » ou « — ». */
const bereichVonTitel = (f) => String(f || "")
  .split("›")[0].split("—")[0]
  .replace(/\(.*$/, "")
  .replace(/\s+/g, " ").trim() || "Allgemein";

/**
 * Le premier jour possible de chaque écran du registre P5, tel que le concept
 * §5 le fixe. La clef est l'identifiant `schirm` ; la valeur est un repère de
 * la fenêtre (J1 … J14), jamais une date écrite en dur : la fenêtre se déplace
 * sans toucher à cette table.
 */
const TAG_JE_SCHIRM = {
  // Le plan se pose le premier jour ; tout ce qui en naît le suit.
  "schicht-detail": "J1", "nachweis-panel": "J1",
  "wochenplan-zelle-zusatz": "J1", "wochenplan-material": "J1",
  "zeiterfassung": "J1",
  "akte": "J1", "dokument-ansicht": "J1",
  "baustellen-checkliste": "J1", "kontrolle-vorbereiten": "J1",
  "kunden": "J1", "pflichten-deckung": "J1",
  // L'Import-Vorschau se joue le jour où le classeur de la semaine suivante
  // entre (samedi 28.11, maillons T2 ⑩ et ⑪), pas un autre.
  "import-vorschau": "J3",
  "stammdaten-kombinationen": "J1",
  "unterkunft-entscheidung": "J1", "unterkunft-uebersicht": "J1", "unterkunft-haeuser": "J1",
  "bericht-leser": "J1", "menue": "J1", "mobbar": "J1",
  "navigation": "J1", "nav-lupe": "J1", "nav-favoriten": "J1", "nav-tasten": "J1",
  "kraftstoff-anfrage-motiv": "J1", "kraftstoff-meine-woche": "J1", "kraftstoff-verbrauch-woche": "J1",
  "lage": "J1", "josan-tiroir": "J1",
  // Le deuxième jour : ce qui n'existe qu'après la première Schicht.
  "buero-kalender": "J2", "lnw-vorbereitung": "J2", "lnw-bearbeiten": "J2",
  "ln-postfach": "J2", "sakra-mappe": "J2", "ma-dokument": "J2",
  "assistent-heute": "J2",
  // Le troisième : un Auftrag à planifier avant l'acte 2, une délégation.
  "machbarkeit": "J3", "assistent-befehl": "J3",
  // Fin de l'acte 1 : la complétude a de quoi se juger.
  "wirtschaft": "J5", "bilanz": "J5", "bilanz-listen": "J5",
  // L'acte 2 : le premier écart est joué par un Mitarbeiter le premier jour.
  "nk-register": "J6", "ma-abweichung": "J6", "qm-uebersicht": "J6",
  // Le Datencenter a de quoi chercher et de quoi classer après le changement de mois.
  "datencenter-blicke-suche": "J9", "datencenter-zu-klaeren": "J9",
  "datencenter-dossiers": "J9", "datencenter-fiche": "J9",
  // Le hors ligne se joue avec la coupure réseau du cahier (bloc AB).
  "ln-unterwegs": "J10",
  // L'acte 3 : l'expérience, puis le paquet d'un Kasten après ses signatures.
  "erfahrung-karte": "J13",
  "datencenter-nachweis-paket": "J14", "audit-mappe": "J14",
};

/** Les cinq jours de la passe de régression de l'acte 1, dans l'ordre. */
const REGRESSION = ["J1", "J2", "J3", "J4", "J5"];

/**
 *  CE QU'UNE DÉCISION ÉCRITE EXCLUT NE REÇOIT PAS DE GESTE, MÊME PAR UNE PASSE
 *  DE COUVERTURE (08.10.2026, trouvé par le banc drehbuch-v3).
 *  La passe de couverture balaye les fonctions d'un écran en bloc ; celle du
 *  groupe « master | Diagnose » emportait avec elles « Werksreset ausführen »,
 *  et le Drehbuch demandait donc de jouer la sortie d'usine — irréversible, et
 *  exclue par la décision 217 depuis le premier lauf ([[werksreset-portee]]).
 *  Un balayage ne doit pas défaire une décision : les éléments nommés ici
 *  sortent de la couverture et reçoivent leur motif `ausgeschlossen`.
 */
export const AUSGESCHLOSSEN = {
  "funktion:BE|master|master-werksreset": {
    motif: "ausgeschlossen", decision: "217",
    texte: "Diagnose › MASTER-SCHALTER › Werksreset ausführen : irréversible, jamais jouée en test ([[werksreset-portee]]). Le geste existe à l'écran et reste hors du lauf avec ce motif ; le reste du groupe « Diagnose » du Master se joue normalement.",
  },
};

// ============================================================
//  08.10.2026 (couverture 2) — LE REGISTRE DE COUVERTURE EXCLUT ONZE
//  FONCTIONS PAR ÉCRIT, ET LA PASSE DE COUVERTURE LES REPRENAIT TOUTES.
//
//  CE QUE J'AI MESURÉ. Le lot H a écrit dans src/diagnose/seiten-abdeckung.json
//  un champ `ausgelassen: { klausel, motif }` sur onze fonctions du Master, au
//  titre de la clause 497 (« ce qui ne peut pas se faire est laissé, NOMMÉ »).
//  Cinq sont destructives sur le monde PARTAGÉ du staging (Werksreset, backfill,
//  restauration d'une sauvegarde, son annulation, libération du stockage) ; six
//  envoient un VRAI courriel à une VRAIE personne (invitation, rôle, mot de
//  passe, activation, suppression de compte, invitation du compte d'un
//  Mitarbeiter). La passe de couverture ci-dessous balaye les fonctions d'un
//  écran en bloc : elle leur donnait un geste, et le Drehbuch demandait donc
//  d'effacer le monde que le lauf est en train de prouver, ou d'écrire à
//  quelqu'un. C'est exactement la faute que la table AUSGESCHLOSSEN ci-dessus
//  existe pour empêcher, à la onzième puissance.
//
//  POURQUOI DÉRIVÉ ET NON RECOPIÉ (clause 482, je tranche et j'écris le motif).
//  Recopier les onze identifiants ici en ferait une seconde liste à tenir à
//  jour : le jour où le registre en exclut une douzième, le Drehbuch lui
//  donnerait un geste en silence. La décision vit chez SON écrivain — le
//  registre de couverture — et ce fichier la LIT. Le Werksreset garde en plus
//  son entrée littérale ci-dessus (décision 217, antérieure au registre et
//  indépendante de sa fraîcheur) : deux gardes, jamais une.
// ============================================================
export function ausgeschlosseneFunktionen(abdeckung) {
  const aus = { ...AUSGESCHLOSSEN };
  for (const z of (abdeckung && abdeckung.zeilen) || []) {
    if (!z.szenario || !z.ausgelassen) continue;
    const cle = `funktion:${z.szenario}`;
    if (aus[cle]) continue;   // la décision littérale l'emporte sur la dérivée
    aus[cle] = {
      motif: "ausgeschlossen",
      decision: String(z.ausgelassen.klausel || "497"),
      texte: `${z.funktion} : le registre de couverture l'a laissée de côté, nommée, au titre de la clause ${z.ausgelassen.klausel || "497"} — ${z.ausgelassen.motif}`,
    };
  }
  return aus;
}

/** Le registre nomme le compte « chefin » ; le Drehbuch l'appelle « gf ». */
const profilDesDrehbuchs = (liste, connus) => (liste || []).find((x) => connus.has(x))
  || ((liste || []).includes("chefin") ? "gf" : "master");

/**
 * Dérive les gestes de couverture.
 * @param {object} abdeckung      src/diagnose/seiten-abdeckung.json (enrichisseur)
 * @param {object} struktur       APP-STRUKTUR-LAUF-3.json (la liste à couvrir)
 * @param {object} repere         { J1: "2026-11-26", … J14: "2026-12-09" }
 * @param {Set<string>} dejaDeckt les `art:id` que les chaînes couvrent déjà
 * @param {string[]} profilsConnus les profils que le Drehbuch orchestre
 * @param {object} vorlast le nombre de gestes que chaque jour de la régression
 *   porte DÉJÀ avant cette passe (clef J1…J5) — voir CHARGE plus bas. Absent,
 *   la passe ne pèse que ses propres paquets, comme avant le 08.10 au soir.
 */
export function abdeckungsGesten({ abdeckung, struktur, repere, dejaDeckt, profilsConnus, vorlast = null }) {
  const gesten = [];
  const connus = new Set(profilsConnus);
  // Les exclusions écrites : la décision 217 et celles que le registre porte.
  const EXCLUES = ausgeschlosseneFunktionen(abdeckung);

  // L'enrichisseur : ancre et écran, par identifiant de fonction.
  const registre = new Map();
  for (const z of abdeckung.zeilen || []) if (z.szenario) registre.set(z.szenario, z);

  // ---- 1. les fonctions de l'app, par profil et par écran -------------
  const groupes = new Map();
  for (const el of struktur.elemente || []) {
    if (el.art !== "funktion" || dejaDeckt.has(`funktion:${el.id}`)) continue;
    if (EXCLUES[`funktion:${el.id}`]) continue;
    const z = registre.get(el.id) || null;
    // L'écran : l'identifiant « U|<écran>|<ancre> » le nomme lui-même, sinon
    // le registre, sinon rien (une fonction ancienne du bloc BE).
    const part = String(el.id).split("|");
    const schirm = (part.length >= 3 && part[0] === "U" ? part[1] : null) || (z && z.schirm) || null;
    // L'ancre : la troisième part de l'identifiant, ou celle du registre.
    const anker = (z && z.anker) || (part.length >= 3 ? part[2] : null) || null;
    const profil = profilDesDrehbuchs(el.profile, connus);
    const bereich = schirm || bereichVonTitel(el.titel);
    const cle = `${profil}\u0000${bereich}`;
    if (!groupes.has(cle)) groupes.set(cle, { profil, schirm, bereich, elemente: [] });
    groupes.get(cle).elemente.push({ id: el.id, titel: el.titel, anker, ergebnis: el.ergebnis || "" });
  }

  // L'ordre des groupes est TOTAL (profil puis domaine) pour que deux
  // générations du Drehbuch rendent exactement les mêmes gestes dans le même
  // ordre : les verdicts du registre sont indexés par la POSITION du geste.
  const ordre = [...groupes.values()].sort((a, b) => a.profil.localeCompare(b.profil) || a.bereich.localeCompare(b.bereich));

  // ============================================================
  //  08.10.2026 (rattrapage LAUF 3) — LA CHARGE DE L'ACTE 1 S'ÉQUILIBRE, ELLE
  //  NE SE SUBIT PLUS.
  //
  //  MESURÉ AVANT CE CORRECTIF : 181 gestes au 26.11 (J1) contre 46 au 08.12 —
  //  deux causes, toutes deux dans ce fichier. ① TAG_JE_SCHIRM épingle
  //  vingt-quatre écrans sur le seul J1 (« le plan se pose le premier
  //  jour »...), ce qui est juste pour le PREMIER jour POSSIBLE de chacun
  //  mais ne dit pas qu'il faut TOUS les jouer ce jour-là : rien n'empêche de
  //  jouer un de ces groupes le 27, le 28, le 29 ou le 30.11, l'objet existe
  //  toujours. ② les sections ②③④ (vues du menu, onglets du Mitarbeiter,
  //  écrans P5 orphelins) redémarraient leur compteur de paquets à zéro à
  //  CHAQUE groupe, et REGRESSION[0] = J1 : le premier paquet de chacun des
  //  seize profils retombait donc systématiquement sur J1.
  //
  //  LE CORRECTIF : un compteur de charge PARTAGÉ entre les quatre sections
  //  (`CHARGE`), et un paquet part sur le jour le MOINS chargé PARMI CEUX OÙ
  //  SON OBJET EXISTE DÉJÀ — jamais avant son premier jour possible
  //  (TAG_JE_SCHIRM), jamais hors de la fenêtre de régression (REGRESSION,
  //  J1..J5) pour un écran régressé. Aucune fonction n'est déplacée hors de
  //  sa fenêtre légitime : elle est seulement CHOISIE, parmi les jours où
  //  elle est déjà légitime, pour équilibrer la charge. Déterministe : la
  //  même liste d'entrée, dans le même ordre, rend toujours la même
  //  affectation (`ordre` est trié, et à charge égale le jour le plus tôt
  //  l'emporte), donc les verdicts du registre restent indexés à la même
  //  position d'un Drehbuch à l'autre.
  //
  //  CE QUE CE CORRECTIF NE TOUCHE PAS : un `clefSchirm` HORS de REGRESSION
  //  (J6, J9, J10, J13, J14 — actes 2 et 3) reste un jour FIXE, littéral,
  //  jamais équilibré : la demande (concept, point 3 du rattrapage du 08.10)
  //  ne porte que sur « les cinq jours de l'acte 1 ».
  // ============================================================
  // ============================================================
  //  08.10.2026 (jour 1 et soir) — LA BALANCE PARTAIT DE ZÉRO SUR UNE BALANCE
  //  DÉJÀ CHARGÉE : UN COMPTEUR DE CHARGE À DEUX ENDROITS.
  //
  //  CE QUI A ÉTÉ MESURÉ. Après le correctif du matin, cette passe répartissait
  //  ses 223 gestes presque à égalité sur les cinq jours de l'acte 1 (50, 41,
  //  47, 36, 49) — et c'était bien le « jour le moins chargé », mais le moins
  //  chargé DE SES PROPRES PAQUETS. Or le jour portait déjà autre chose : le
  //  mouvement du sol, la couche vivante du cahier, le covoiturage, le chat et
  //  les maillons des chaînes, soit 111 gestes au 26.11 contre 49 au dimanche
  //  29.11. En ajoutant 50 au jour qui en portait 111 et 36 à celui qui en
  //  portait 49, la passe CREUSAIT l'écart qu'elle croyait combler : 161 contre
  //  85. La charge d'un jour avait deux compteurs, et celui qui décidait ne
  //  voyait que sa moitié ([[un-plafond-vit-a-deux-endroits]]).
  //
  //  LE CORRECTIF : le compteur part de la charge RÉELLE du jour (`vorlast`,
  //  comptée par drehbuch.mjs sur les gestes déjà posés), et non de zéro. La
  //  passe nivelle alors le TOTAL de la journée. Rien d'autre ne change : un
  //  paquet ne va jamais avant son premier jour possible, ni hors de la fenêtre
  //  de régression, et à charge égale le jour le plus tôt l'emporte — donc
  //  l'affectation reste déterministe et les verdicts du registre restent
  //  indexés à la même position d'un Drehbuch à l'autre.
  //
  //  CE QUE CE CORRECTIF NE PEUT PAS FAIRE, ET IL FAUT LE DIRE. L'acte 1 porte
  //  622 gestes sur cinq jours : nivelé parfaitement, cela fait 124 par jour, et
  //  AUCUN rangement ne descend sous cette moyenne. Une cible de 110 par jour
  //  demanderait que 72 gestes quittent l'acte 1 ; or la passe de régression y
  //  est enfermée par une décision écrite du concept (§10 point 5, « une fois
  //  dans l'acte 1, et pas davantage »). Le plancher est donc arithmétique, pas
  //  technique, et le défaire est une décision de la coordination, pas la mienne.
  // ============================================================
  const CHARGE = Object.fromEntries(REGRESSION.map((j) => [j, (vorlast && Number(vorlast[j])) || 0]));
  // L'UNITÉ DE LA BALANCE EST LE GESTE, PAS LA FONCTION (08.10 au soir).
  // Le premier écrit pesait un paquet par le nombre de FONCTIONS qu'il porte
  // (jusqu'à huit), alors que la charge d'un jour se compte en GESTES — c'est
  // l'unité du concept (« 161 gestes au 26.11 ») et celle de `vorlast`. Les deux
  // unités mêlées gonflaient la charge de cette passe d'environ trois fois :
  // la balance croyait avoir posé 700 là où elle avait posé 223, et le
  // nivellement s'en allait. Un paquet est UNE session à UN écran : il pèse un.
  const jourEquilibre = (minJour) => {
    const iMin = Math.max(0, REGRESSION.indexOf(minJour || REGRESSION[0]));
    let meilleur = iMin;
    for (let i = iMin + 1; i < REGRESSION.length; i++) if (CHARGE[REGRESSION[i]] < CHARGE[REGRESSION[meilleur]]) meilleur = i;
    CHARGE[REGRESSION[meilleur]] += 1;
    return REGRESSION[meilleur];
  };

  for (const g of ordre) {
    const clefSchirm = g.schirm && TAG_JE_SCHIRM[g.schirm];
    const horsRegression = clefSchirm && !REGRESSION.includes(clefSchirm);

    for (let i = 0; i < g.elemente.length; i += 8) {
      const paquet = g.elemente.slice(i, i + 8);
      const nPaquets = Math.ceil(g.elemente.length / 8);
      const suffixe = nPaquets > 1 ? ` (${Math.floor(i / 8) + 1}/${nPaquets})` : "";
      const repereJour = horsRegression ? clefSchirm : jourEquilibre(clefSchirm);
      const tag = repere[repereJour];
      if (!tag) throw new Error(`repère de jour inconnu : ${repereJour}`);
      const deckt = paquet.map((x) => `funktion:${x.id}`);
      // L'écran du registre P5 est couvert par le premier paquet de son groupe.
      if (g.schirm && i === 0 && !dejaDeckt.has(`schirm-p5:${g.schirm}`)) deckt.push(`schirm-p5:${g.schirm}`);
      const ancres = paquet.map((x) => x.anker).filter(Boolean);
      // Le titre d'une fonction contient souvent son domaine avant « › » : on
      // ne le répète pas dans chaque ligne du geste, le geste le porte déjà.
      const court = (t) => { const p = String(t).split("›"); return (p.length > 1 ? p.slice(1).join("›") : p[0]).trim(); };
      gesten.push({
        tag, profil: g.profil,
        text: `Couverture · ${g.bereich}${suffixe} : ${paquet.length} fonction(s) de l'app jouées PAR LEUR ANCRE — ${paquet.map((x) => `${court(x.titel)} [${x.anker || "sans ancre déclarée"}]`).join(" ; ")}`,
        anker: ancres,
        deckt,
      });
    }
  }

  // ---- 2. les vues du menu que les chaînes ne touchent pas ------------
  // Chaque vue est jouée par UN profil : le premier de sa liste que le
  // Drehbuch orchestre. Une vue ouverte sous un profil qui n'y a pas droit
  // n'est pas une couverture, c'est un refus (il vit en T14).
  const parProfil = new Map();
  for (const el of struktur.elemente || []) {
    if (el.art !== "ansicht" || dejaDeckt.has(`ansicht:${el.id}`)) continue;
    const profil = profilDesDrehbuchs(el.profile, connus);
    if (!parProfil.has(profil)) parProfil.set(profil, []);
    parProfil.get(profil).push(el.id);
  }
  for (const [profil, ids] of [...parProfil.entries()].sort()) {
    for (let i = 0; i < ids.length; i += 8) {
      const paquet = ids.slice(i, i + 8);
      const nPaquets = Math.ceil(ids.length / 8);
      const suffixe = nPaquets > 1 ? ` (${Math.floor(i / 8) + 1}/${nPaquets})` : "";
      // Aucune contrainte de premier jour ici (une vue du menu existe depuis
      // J1) : le paquet part sur le jour le moins chargé de toute la fenêtre,
      // au lieu de redémarrer à J1 pour chaque profil (cause ② ci-dessus).
      gesten.push({
        tag: repere[jourEquilibre(null)],
        profil,
        text: `Couverture · les vues du menu de ce profil${suffixe} : chacune s'ouvre et rend son écran (jamais « Wird geladen » ni un écran vide) — ${paquet.join(", ")}`,
        // 08.10.2026, passe ANCRES 3 — L'ANCRE D'UNE ENTRÉE DE MENU EXISTE, ET
        // ELLE N'EST PAS CELLE DU GROUPE. Ces gestes écrivaient `navg.<id>`,
        // un nom que personne n'écrit : les dix-sept tombaient en propositions,
        // et une passe précédente a conclu qu'il fallait une ancre d'item « à
        // poser par l'app ». L'app la pose depuis le 06.09 :
        // `data-anker={"menue-eintrag-"+id}` sur CHAQUE entrée, avec son
        // `data-view={id}` (src/legacy/App.jsx:5262). L'ancre du GROUPE
        // (`menue-gruppe-<NOM>`) aurait été un faux couvert : deux entrées
        // portent le même libellé — `unbest` sous KOMMUNIKATION et
        // `bestaetigungen` sous PERSONAL & KOSTEN s'appellent toutes deux
        // « Bestätigungen » — et plusieurs items vivent dans un même groupe.
        // L'id de la vue, lui, est unique par construction (`go(id)`,
        // `view===id`), donc l'ancre d'item l'est aussi.
        anker: paquet.map((id) => `menue-eintrag-${id}`),
        deckt: paquet.map((id) => `ansicht:${id}`),
      });
    }
  }

  // ---- 3. les onglets du Mitarbeiter ---------------------------------
  const tabs = (struktur.elemente || []).filter((e) => e.art === "ma-tab" && !dejaDeckt.has(`ma-tab:${e.id}`)).map((e) => e.id);
  for (let i = 0; i < tabs.length; i += 8) {
    const paquet = tabs.slice(i, i + 8);
    const nPaquets = Math.ceil(tabs.length / 8);
    gesten.push({
      tag: repere[jourEquilibre(null)],
      profil: "mitarbeiter",
      text: `Couverture · les onglets de l'app Mitarbeiter${nPaquets > 1 ? ` (${Math.floor(i / 8) + 1}/${nPaquets})` : ""} : chacun s'ouvre et rend son contenu — ${paquet.join(", ")}`,
      // 08.10.2026, passe ANCRES 3 — même correction que pour le menu : la
      // barre d'onglets du Mitarbeiter porte UNE ancre PAR ONGLET,
      // `data-anker={"ma-tab-"+id}` (src/legacy/App.jsx:19327), sous la barre
      // `ma-tabbar`. Le point de `ma-tab.<id>` n'était écrit nulle part.
      anker: paquet.map((id) => `ma-tab-${id}`),
      deckt: paquet.map((id) => `ma-tab:${id}`),
    });
  }

  // ---- 4. les écrans du registre P5 qu'aucune fonction ne porte -------
  // Un écran inscrit au registre P5 sans une seule fonction déclarée est un
  // écran que la couverture ne connaît pas encore : il reçoit son geste ici,
  // sous le profil que le registre lui donne, au jour de la table ci-dessus.
  const dejaMitGeste = new Set();
  for (const g of gesten) for (const d of g.deckt || []) dejaMitGeste.add(d);
  for (const el of (struktur.elemente || []).filter((e) => e.art === "schirm-p5")) {
    const id = `schirm-p5:${el.id}`;
    if (dejaDeckt.has(id) || dejaMitGeste.has(id)) continue;
    const clefSchirm = TAG_JE_SCHIRM[el.id] || "J1";
    const repereJour = REGRESSION.includes(clefSchirm) ? jourEquilibre(clefSchirm) : clefSchirm;
    gesten.push({
      tag: repere[repereJour],
      profil: profilDesDrehbuchs(el.profile, connus),
      text: `Couverture · l'écran « ${el.titel} » du registre P5, qu'aucune fonction déclarée ne porte encore : il s'ouvre, rend son contenu et ses ancres se relèvent`,
      anker: [el.id],
      deckt: [id],
    });
  }

  return gesten;
}
