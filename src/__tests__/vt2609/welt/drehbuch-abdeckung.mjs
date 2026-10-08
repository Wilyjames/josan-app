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
 */
export function abdeckungsGesten({ abdeckung, struktur, repere, dejaDeckt, profilsConnus }) {
  const gesten = [];
  const connus = new Set(profilsConnus);

  // L'enrichisseur : ancre et écran, par identifiant de fonction.
  const registre = new Map();
  for (const z of abdeckung.zeilen || []) if (z.szenario) registre.set(z.szenario, z);

  // ---- 1. les fonctions de l'app, par profil et par écran -------------
  const groupes = new Map();
  for (const el of struktur.elemente || []) {
    if (el.art !== "funktion" || dejaDeckt.has(`funktion:${el.id}`)) continue;
    if (AUSGESCHLOSSEN[`funktion:${el.id}`]) continue;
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

  // Le tour de la passe de régression, compté PAR PROFIL : le premier groupe
  // ancien d'un profil va au jour 1, le deuxième au jour 2, et ainsi de suite.
  const tour = {};

  for (const g of ordre) {
    const clefSchirm = g.schirm && TAG_JE_SCHIRM[g.schirm];
    let repereJour;
    if (clefSchirm) {
      repereJour = clefSchirm;
    } else {
      tour[g.profil] = tour[g.profil] || 0;
      repereJour = REGRESSION[tour[g.profil] % REGRESSION.length];
      tour[g.profil] += 1;
    }
    const tag = repere[repereJour];
    if (!tag) throw new Error(`repère de jour inconnu : ${repereJour}`);

    for (let i = 0; i < g.elemente.length; i += 8) {
      const paquet = g.elemente.slice(i, i + 8);
      const nPaquets = Math.ceil(g.elemente.length / 8);
      const suffixe = nPaquets > 1 ? ` (${Math.floor(i / 8) + 1}/${nPaquets})` : "";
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
      gesten.push({
        tag: repere[REGRESSION[Math.floor(i / 8) % REGRESSION.length]],
        profil,
        text: `Couverture · les vues du menu de ce profil${suffixe} : chacune s'ouvre et rend son écran (jamais « Wird geladen » ni un écran vide) — ${paquet.join(", ")}`,
        anker: paquet.map((id) => `navg.${id}`),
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
      tag: repere[REGRESSION[Math.floor(i / 8) % REGRESSION.length]],
      profil: "mitarbeiter",
      text: `Couverture · les onglets de l'app Mitarbeiter${nPaquets > 1 ? ` (${Math.floor(i / 8) + 1}/${nPaquets})` : ""} : chacun s'ouvre et rend son contenu — ${paquet.join(", ")}`,
      anker: paquet.map((id) => `ma-tab.${id}`),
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
    gesten.push({
      tag: repere[TAG_JE_SCHIRM[el.id] || "J1"],
      profil: profilDesDrehbuchs(el.profile, connus),
      text: `Couverture · l'écran « ${el.titel} » du registre P5, qu'aucune fonction déclarée ne porte encore : il s'ouvre, rend son contenu et ses ancres se relèvent`,
      anker: [el.id],
      deckt: [id],
    });
  }

  return gesten;
}
