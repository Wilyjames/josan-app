// ============================================================
//  03.09.2026 (soir · correcteur R01) — LES TROIS JUGEMENTS QUE LES SONDES
//  DU LOHN RENDAIENT EN DUR, SORTIS DU NAVIGATEUR POUR ÊTRE PROUVÉS.
//
//  POURQUOI CE FICHIER EXISTE. Trois sondes de R01 rougissaient ce soir
//  (K-1545, K-1393, K-1569) et les trois bancs de mesure du couloir ont
//  rendu le même verdict : nicht_reproduziert — l'application n'a pas
//  bronché, c'est le JUGEMENT de la sonde qui était figé. Un jugement figé
//  dans un `page.evaluate` ne se prouve pas : il ne s'exécute que derrière
//  un navigateur, un build, une écluse. Sorti ici, en fonction pure, il se
//  rejoue en banc — et un banc vert est la seule preuve qui ferme une clef.
//
//  RÈGLE COMMUNE AUX TROIS : une sonde ne fige JAMAIS un état ni un euro sur
//  un témoin qui continue de vivre (P-R01-*, T14-MA-B sont des lignes
//  réelles). Elle lit l'état, elle juge une IDENTITÉ ou une RÈGLE, et elle
//  rend le sol.
// ============================================================

/** Le sol d'une cellule de taux : le vide, qui HÉRITE (App.jsx n°133). */
export const SOL_ZELLE = "";

// ------------------------------------------------------------------
//  ① K-1545 — LE SENS DU VERROU : « abgerechnet » se REFUSE dans UN SEUL
//     SENS. Le blocage documentaire interdit d'ACCORDER la Freigabe
//     (décocher→cocher). Il n'a jamais prétendu interdire de la RETIRER :
//     un mois déjà réglé se révoque toujours, verrou ou pas.
//
//     Le rouge lu au lauf de 23h07 (état de départ true → lu false après le
//     clic, aucun toast, langue de-DE) EST DONC LA RÉPONSE JUSTE DE L'APP à
//     un geste que la sonde n'aurait pas dû jouer là : elle a DÉCOCHÉ, et
//     décocher passe. La sonde lisait déjà l'état de départ (réparation du
//     03.09 midi) mais gardait les assertions du sens inverse.
//
//     LE GESTE JUSTE : si la case est trouvée COCHÉE, on la ramène au sol
//     (décochée) PENDANT QUE LE DOCUMENT EST ENCORE VALIDE — donc avant de
//     bloquer — puis on mesure le refus dans le sens qui est verrouillé.
// ------------------------------------------------------------------

/** Le plan de gestes que la sonde doit jouer, à partir du seul état lu.
 *  Aucune supposition : `etatDepart === null` (case illisible) est un
 *  échec d'INSTRUMENT nommé, jamais un défaut d'application. */
export function planFreigabeProbe(etatDepart) {
  if (etatDepart === null || typeof etatDepart !== "boolean") {
    return {
      lisible: false,
      normaliserAvantBlocage: false,
      mesurerRefus: false,
      motif: "la case « abgerechnet » n'est pas lisible — instrument, pas application",
    };
  }
  return {
    lisible: true,
    // Trouvée cochée : un geste antérieur (une volée précédente, la passe
    // interrompue à 18h45) n'a pas rendu le sol. On le rend nous-mêmes,
    // document encore valide, sinon le verrou n'est jamais mis à l'épreuve.
    normaliserAvantBlocage: etatDepart === true,
    mesurerRefus: true,
    // Le sens verrouillé, toujours le même, quel que soit l'état trouvé.
    sensMesure: { depuis: false, vers: true },
    // Ce qu'on doit rendre en partant : le sol de cette case est le décoché
    // (un mois n'est pas « abgerechnet » tant que personne ne l'a dit).
    solARendre: false,
    motif: etatDepart === true
      ? "case trouvée COCHÉE : sol rendu avant blocage, puis refus mesuré dans le sens accordé"
      : "case trouvée décochée : le refus se mesure directement",
  };
}

/** Le verdict du refus, rendu contre le sens verrouillé et jamais contre
 *  une valeur espérée. `apres` est l'état lu après le clic sous blocage. */
export function jugeRefusFreigabe({ avantClic, apresClic, toast, aufDeutsch, candidat, typDok }) {
  const bouge = apresClic !== avantClic;
  const toastTexte = toast && typeof toast.texte === "string" ? toast.texte : "";
  const toastNomme = !!toast
    && /err/.test(String(toast.classe || ""))
    && toastTexte.includes(candidat)
    && toastTexte.includes(typDok)
    && (!aufDeutsch || toastTexte.includes("gesperrt"));
  return {
    // Le refus est RÉEL quand la case n'a pas bougé…
    refusReel: !bouge,
    // …et NOMMÉ quand le toast dit qui et quoi.
    refusNomme: toastNomme,
    ok: !bouge && toastNomme,
  };
}

// ------------------------------------------------------------------
//  ② K-1569 — LE TITLE D'UNE CELLULE DE TAUX N'EST PAS TOUJOURS UNE
//     DÉCOMPOSITION, ET C'EST VOULU.
//
//     src/legacy/App.jsx l.6744-6749, mot pour mot :
//       gesetzt = L[f] != null && L[f] !== ""
//       erbt    = (!gesetzt && Number(L.std||0)) ? rateFor(...) : null
//       title   = erbt != null ? `X € ± Y € = Z €/h` : f
//       placeholder = erbt != null ? eurKurz(erbt) : "·"
//
//     UNE CELLULE REMPLIE N'HÉRITE PLUS : elle EST le taux final (« Ein
//     ausgefülltes Feld übersteuert alles — es IST der Endsatz »). L'app
//     rend alors le seul libellé de la fonction, « 150 SA ».
//
//     LES DEUX ROUGES DE K-1569 SONT DONC UN SEUL FAIT : le témoin
//     P-R01-GERING36 porte un taux explicite sur le 2e des 13 codes (« 1 »
//     sur le code 150) ; le title « 150 SA » n'est pas une troncature, c'est
//     la conséquence MÉCANIQUE du premier. La sonde exigeait une
//     décomposition sur une cellule qu'elle venait elle-même de lire
//     non-vide : elle accusait l'app de ne pas tenir une promesse que l'app
//     ne fait qu'aux cellules héritées.
// ------------------------------------------------------------------

/** Vrai quand la cellule est en MODE HÉRITÉ — le seul mode où l'app promet
 *  une décomposition dans le title. */
export function estHeritee(cellule) {
  return !!cellule && (cellule.valeur === "" || cellule.valeur === null || cellule.valeur === undefined);
}

/** Juge UNE cellule (code × Mitarbeiter) de la table STUNDENLÖHNE.
 *  - héritée      → la décomposition doit être lisible ET arithmétique.
 *  - explicite    → ÉCARTÉE du jugement d'arithmétique, et NOMMÉE : c'est
 *                   une salissure de témoin, un fait d'instrument à rendre
 *                   au sol, jamais un défaut de l'application. */
export function jugeKatalogZelle(cellule, grundlohn, libelleFonction) {
  if (!cellule || cellule.manquant) {
    return { code: cellule && cellule.code, ok: false, genre: "manquante", motif: "la cellule n'existe pas" };
  }
  if (!estHeritee(cellule)) {
    return {
      code: cellule.code,
      ok: true,
      genre: "explicite",
      valeur: cellule.valeur,
      // L'app tient sa parole même là : le title vaut le libellé de la
      // fonction. On le VÉRIFIE, au lieu de crier « title illisible ».
      titleConforme: String(cellule.title || "") === String(libelleFonction || ""),
      motif: `taux explicite « ${cellule.valeur} » — l'app rend le libellé « ${cellule.title} », comme promis (App.jsx n°133)`,
    };
  }
  // 05.09 : le title nomme ses parts (« 18 € geerbt + 0 € Ausgangswert = 18 €/h »,
  // « … eigen … ») — un mot entre le montant et le signe ne change rien aux nombres.
  const m = String(cellule.title || "").match(/([\d,]+)\s*€(?:\s*\p{L}+)?\s*([+−])\s*([\d,]+)\s*€(?:\s*\p{L}+)?\s*=\s*([\d,]+)\s*€\/h/u);
  if (!m) return { code: cellule.code, ok: false, genre: "heritee", motif: `title illisible: "${cellule.title}"` };
  const nb = (s) => Number(String(s).replace(",", "."));
  const base = nb(m[1]);
  const signe = m[2] === "−" ? -1 : 1;
  const zu = nb(m[3]);
  const total = nb(m[4]);
  const attendu = Math.round((base + signe * zu) * 100) / 100;
  const placeholderNum = nb(cellule.placeholder);
  return {
    code: cellule.code,
    genre: "heritee",
    base, zu: signe * zu, total, placeholder: cellule.placeholder,
    ok: base === grundlohn && attendu === total && placeholderNum === total,
  };
}

/** Le verdict d'ensemble, et la LISTE DES TÉMOINS SALIS — pour que le
 *  rapport nomme la sonde à réparer au lieu d'accuser l'écran. */
export function jugeKatalogTemoin(cellules, grundlohn, libelles) {
  const juges = cellules.map((c, i) => jugeKatalogZelle(c, grundlohn, libelles[i]));
  const salies = juges.filter((j) => j.genre === "explicite");
  const heritees = juges.filter((j) => j.genre === "heritee");
  return {
    juges,
    salies: salies.map((j) => ({ code: j.code, valeur: j.valeur })),
    // La cohérence se juge SUR LES CELLULES HÉRITÉES, et il en faut au moins
    // une : un témoin entièrement sali ne prouve plus rien, et le dire est
    // le fait utile.
    arithmetiqueOk: heritees.length > 0 && heritees.every((j) => j.ok),
    temoinPur: salies.length === 0,
    echecs: juges.filter((j) => !j.ok),
  };
}

// ------------------------------------------------------------------
//  ③ K-1393 — L'ÉTALON NE SE PROUVE PAS AVEC UN EURO GRAVÉ SUR UN HOMME
//     VIVANT.
//
//     La sonde exigeait `Grundlohn === "0,00 €"` sur T14-MA-B, phrase
//     héritée du 27.08 quand TEST 48 venait d'effacer son taux. Le 03.09
//     l'écran lit 270,00 € : un taux a été reposé sur ce Mitarbeiter RÉEL
//     entre-temps, et 18 €/h × 15 h = 270,00 € est le calcul JUSTE (banc
//     messung-r01-k1393, it ①). L'app n'a rien fait de mal ; la sonde a
//     figé une donnée.
//
//     CE QUI RESTE VRAI POUR TOUJOURS, ET QUI SE MESURE DONC À LA PLACE :
//     l'IDENTITÉ des six surfaces — Brutto = Grundlohn + Zuschläge +
//     Abwesenheiten bezahlt (logic.js l.335) et Auszahlung = Brutto −
//     Abzüge — plus la RÈGLE du trou : un Grundlohn à 0,00 € n'est licite
//     que s'il est NOMMÉ à l'écran (« ohne Satz » / « kein Satz »), jamais
//     muet.
// ------------------------------------------------------------------

/** « 270,00 € » → 270 · « – » / « — » / "" → 0 · illisible → null */
export function euroLu(txt) {
  const s = String(txt == null ? "" : txt).trim();
  if (s === "" || s === "–" || s === "—" || s === "-") return 0;
  const m = s.match(/-?[\d.]*\d(?:,\d+)?/);
  if (!m) return null;
  const n = Number(m[0].replace(/\./g, "").replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

/** Juge la ligne module (9 colonnes) de l'étalon, par identité et par règle.
 *  `nomCell` est la 1re colonne : elle porte les absences payées
 *  (« ABW. BEZ. 288,00 € ») et, quand il n'y a pas de taux, le mot du trou. */
export function jugeEtalonZeile(colonnes) {
  if (!Array.isArray(colonnes) || colonnes.length < 8) {
    return { ok: false, motif: `ligne illisible (lu ${JSON.stringify(colonnes)})` };
  }
  const [nom, , , gGrund, gZu, gBrutto, gAbz, gAus] = colonnes;
  const grund = euroLu(gGrund);
  const zuschlag = euroLu(gZu);
  const brutto = euroLu(gBrutto);
  const abzuege = euroLu(gAbz);
  const auszahlung = euroLu(gAus);
  if ([grund, zuschlag, brutto, abzuege, auszahlung].some((v) => v === null)) {
    return { ok: false, motif: `un montant de la ligne ne se lit pas (lu ${JSON.stringify(colonnes)})` };
  }
  // Les absences payées vivent dans la cellule du nom, pas dans une colonne.
  const mAbw = String(nom || "").match(/ABW\.\s*BEZ\.\s*([\d.]*\d(?:,\d+)?)\s*€/i);
  const abwBez = mAbw ? euroLu(mAbw[1]) : 0;
  const r2 = (n) => Math.round(n * 100) / 100;
  const identiteBrutto = r2(grund + zuschlag + abwBez) === r2(brutto);
  const identiteAuszahlung = r2(brutto - abzuege) === r2(auszahlung);
  // LA RÈGLE DU TROU, à la place de l'euro gravé : zéro est licite, mais
  // jamais muet (INSTRUIT/R01, rubrique A5 — `ohneSatz` nomme les heures).
  const nomme = /ohne\s*satz|kein\s*satz|1×\s*ohne/i.test(String(nom || ""));
  const trouLicite = grund > 0 || nomme;
  return {
    grund, zuschlag, abwBez, brutto, abzuege, auszahlung,
    identiteBrutto, identiteAuszahlung, trouLicite, grundlohnActif: grund > 0,
    ok: identiteBrutto && identiteAuszahlung && trouLicite,
    motif: identiteBrutto && identiteAuszahlung && trouLicite
      ? `identité tenue : ${grund} + ${zuschlag} + ${abwBez} = ${brutto} ; ${brutto} − ${abzuege} = ${auszahlung}`
      : `identité rompue ou trou muet (lu ${JSON.stringify(colonnes)})`,
  };
}
