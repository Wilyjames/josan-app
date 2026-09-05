// ============================================================
//  05.09.2026 (nuit · correcteur S21 · KONF2) — LE FAUX ROUGE DE LA
//  COLONNE SPRACHE, ET L'INSTRUMENT QUI LE FABRIQUAIT.
//
//  CE QUE LA CONFIRMATION A RENDU (S21.confirm.json, voie2) : trois lignes
//  ROUGES, aucune contradiction observee a l'ecran.
//    · L4 — « la valeur de Sprache pour Elena n'a pas ete lue de facon
//      fiable ; en-tetes groupes, extrait hors-sujet (zone Vertragsart/
//      Zusätze) ».
//    · L5 / L6 — « bloc de creation non traverse, Elena deja semee ».
//
//  LA CAUSE, LUE DANS LA SOURCE (et non supposee) — DEUX FAUTES D'INSTRUMENT
//  QUI SE CACHENT L'UNE L'AUTRE :
//
//   (1) LE NOM D'UN MITARBEITER N'EST PAS DU TEXTE. Dans la table
//       MITARBEITER des Stammdaten, la premiere cellule est un CHAMP DE
//       SAISIE (App.jsx l.12046 : `<td data-lbl={tt("Name")}><input
//       className="inp cell" value={m.name} …>`). La valeur d'un `<input>`
//       n'appartient PAS a `innerText`. Le `rows.find(r => r.innerText
//       .includes("Elena Popa"))` du complement 4 ne pouvait donc JAMAIS
//       tomber sur la bonne ligne : il tombait sur la seule table de cet
//       ecran qui ecrit le nom en TEXTE — STUNDENLÖHNE (App.jsx l.8186 :
//       `<td className="b">{m.name}`), celle qui porte precisement
//       Vertrag / StKl. / Std. / Zusätze. L'« extrait hors-sujet » rendu
//       par la voie2 EST cette ligne-la : l'instrument a lu juste, dans la
//       mauvaise table.
//
//   (2) LES EN-TETES ETAIENT PRIS SUR TOUTE LA PAGE. `document
//       .querySelectorAll("table.tbl thead th")` ramasse les `th` des SIX
//       tables de l'ecran Stammdaten a la file. « Sprache » y sortait en
//       position 8 — un rang qui n'a de sens dans AUCUNE table. La table
//       MITARBEITER, elle, a une seule ligne d'en-tete, sans colspan :
//       Name · Startpunkt · Telefon · Geburtstag · E-Mail · SPRACHE ·
//       Urlaub/J. · [Konto] · [×] — Sprache y est la SIXIEME (index 5).
//       Les « en-tetes groupes/repetes » observes (« 100 SI », « STD. »,
//       « MITARBEITER » en double) ne sont pas une structure a colspan :
//       ce sont les en-tetes des tables VOISINES, concatenees.
//
//  RIEN N'EST CASSE DANS L'APPLICATION. La colonne existe, elle est a sa
//  place, elle ecrit par `upd`. Ce fichier sort du navigateur le JUGEMENT
//  de lecture — comme `_lohn-urteil.mjs` l'a fait pour R01 le 03.09 —
//  pour qu'il soit prouve au banc au lieu d'etre cru sur parole.
//
//  LA REGLE QUE CET INSTRUMENT S'IMPOSE : quand il ne sait pas, il REFUSE
//  (`lisible:false` avec un motif nomme). Il ne rend jamais la valeur
//  d'une cellule voisine. Un instrument qui ne peut pas echouer bruyamment
//  fabrique des rouges silencieux — c'est exactement ce qui s'est passe.
// ============================================================

/** Les six langues de la maison (src/i18n.js l.7) — l'empreinte du selecteur
 *  de langue, la seule marque de cette colonne qui ne depende d'AUCUNE
 *  traduction : les VALEURS des options sont des codes, pas des mots. */
export const CODES_LANGUE = ["de", "fr", "en", "tr", "pl", "ro"];

/** Le prefixe de tout objet qu'une sonde a le droit de creer, donc de retirer. */
export const PREFIXE_TEMOIN = "P-KETTE-";

// ------------------------------------------------------------------
//  ① LE COLLECTEUR — la seule partie qui touche le DOM.
//     Il ne juge rien : il rend un instantane minuscule (deux lignes par
//     table au plus) qui contient DE QUOI REJOUER LES DEUX LECTURES, la
//     fautive et la juste. Il est passe tel quel a `page.evaluate` : il ne
//     ferme sur AUCUNE variable de module (puppeteer serialise la source).
// ------------------------------------------------------------------
/* c8 ignore start — code de navigateur, joue par la sonde, pas par le banc */
export function instantaneStammdaten(nom) {
  const texte = (el) => ((el && el.textContent) || "").replace(/\s+/g, " ").trim();
  const cellules = (tr) => [...tr.querySelectorAll("td")].map((td, i) => ({
    i,
    lbl: td.getAttribute("data-lbl") || "",
    texte: texte(td).slice(0, 60),
    inputs: [...td.querySelectorAll("input")].map((inp) => inp.value || ""),
    selects: [...td.querySelectorAll("select")].map((s) => ({
      valeur: s.value || "",
      optionsValeurs: [...s.options].map((o) => o.value),
    })),
  }));
  const instantaneLigne = (tr) => ({ extrait: texte(tr).slice(0, 200), cellules: cellules(tr) });
  const tables = [...document.querySelectorAll("table")].map((t, idx) => {
    const lignes = [...t.querySelectorAll("tbody tr")];
    // (1) la ligne dont un CHAMP DE SAISIE porte le nom — la seule bonne
    //     facon de trouver un Mitarbeiter dans la table des Stammdaten.
    const parInput = lignes.find((r) => [...r.querySelectorAll("input")].some((inp) => (inp.value || "") === nom));
    // (2) la ligne dont le TEXTE contient le nom — la facon fautive,
    //     conservee parce qu'elle est la piece a conviction du faux rouge.
    const parTexte = lignes.find((r) => texte(r).includes(nom));
    return {
      idx,
      classe: t.className || "",
      entetes: [...t.querySelectorAll("thead th")].map((th) => texte(th)),
      nLignes: lignes.length,
      ligneParInput: parInput ? instantaneLigne(parInput) : null,
      ligneParTexte: parTexte ? instantaneLigne(parTexte) : null,
    };
  });
  return {
    nom,
    // Ce que l'ancien instrument prenait pour « les en-tetes » : toute la page.
    entetesGlobales: [...document.querySelectorAll("table.tbl thead th")].map((th) => texte(th)),
    boutonsTotal: document.querySelectorAll("button").length,
    // Le rang REEL du bouton de creation parmi tous les boutons de l'ecran :
    // c'est le chiffre que la coupe de la sonde doit depasser (ligne L5).
    indexBoutonAjout: [...document.querySelectorAll("button")]
      .findIndex((b) => b.classList.contains("btn-addp") && /mitarbeiter/i.test(b.textContent || "")),
    tables,
  };
}
/* c8 ignore stop */

// ------------------------------------------------------------------
//  ② LE JUGEMENT FAUTIF — garde, nomme, et prouve au banc.
//     On ne le supprime pas : tant qu'il n'est pas ECRIT quelque part, le
//     prochain qui ouvrira une sonde le reecrira de memoire.
// ------------------------------------------------------------------
/** La lecture du complement 4 (voie2), telle qu'elle etait. Rendue ici pour
 *  que la sonde puisse la rejouer DANS LE MEME PASSAGE que la bonne : le
 *  mesureur suivant tient alors, en une seule mesure, le defaut d'instrument
 *  ET sa reparation — c'est ce qui ferme un faux rouge. */
export function lireSpracheAncienne(instantane, nom) {
  const idx = (instantane.entetesGlobales || []).findIndex((t) => /sprache/i.test(t));
  const table = (instantane.tables || []).find((t) => t.ligneParTexte);
  if (!table) return { lisible: false, colIdx: idx, motif: "aucune ligne de texte ne porte le nom", nom };
  const cel = table.ligneParTexte.cellules[idx];
  const sel = cel && cel.selects[0];
  return {
    lisible: !!sel,
    colIdx: idx,
    tableClasse: table.classe,
    valeur: sel ? sel.valeur : null,
    extrait: table.ligneParTexte.extrait,
    motif: sel ? "" : "la cellule visee ne porte pas de selecteur — colonne manquee",
    nom,
  };
}

// ------------------------------------------------------------------
//  ③ LE JUGEMENT JUSTE — deux reperes independants, accord exige.
//     · repere A : l'en-tete de LA table (jamais ceux de la page) ;
//     · repere B : la cellule qui porte le selecteur des LANGUES, reconnue
//       a ses codes d'options — aucun mot allemand, donc valable dans les
//       six langues de la maison.
//     S'ils se contredisent : REFUS. S'il n'y a pas de nom en champ de
//     saisie : REFUS. La valeur d'une voisine n'est jamais rendue.
// ------------------------------------------------------------------
export function lireSpracheMA(instantane, nom) {
  const tables = (instantane.tables || []).filter((t) => t.ligneParInput);
  if (!tables.length) {
    return {
      lisible: false, valeur: null, nom,
      motif: "aucune table ne porte ce nom dans un champ de saisie — la table MITARBEITER n'est pas a l'ecran, ou le nom n'y est pas (le nom d'un Mitarbeiter vit dans un <input> : il n'est PAS du texte)",
    };
  }
  if (tables.length > 1) {
    return {
      lisible: false, valeur: null, nom,
      motif: `${tables.length} tables portent ce nom en champ de saisie — ambigu, refus de choisir`,
      classes: tables.map((t) => t.classe),
    };
  }
  const table = tables[0];
  const parEntete = (table.entetes || []).findIndex((t) => /sprache/i.test(t));
  const parOptions = table.ligneParInput.cellules.findIndex((c) => {
    const s = c.selects[0];
    if (!s || !s.optionsValeurs || s.optionsValeurs.length !== CODES_LANGUE.length) return false;
    return CODES_LANGUE.every((k) => s.optionsValeurs.includes(k));
  });
  if (parOptions < 0) {
    return {
      lisible: false, valeur: null, nom, parEntete, tableClasse: table.classe,
      motif: "aucune cellule de la ligne ne porte le selecteur des six langues — la colonne Sprache n'est pas rendue dans cette table",
      extrait: table.ligneParInput.extrait,
    };
  }
  if (parEntete >= 0 && parEntete !== parOptions) {
    return {
      lisible: false, valeur: null, nom, parEntete, parOptions, tableClasse: table.classe,
      motif: `les deux reperes se contredisent — en-tete « Sprache » en colonne ${parEntete}, selecteur des langues en colonne ${parOptions} : refus de rendre une valeur`,
    };
  }
  const cel = table.ligneParInput.cellules[parOptions];
  const entete = table.entetes[parOptions] || "";
  return {
    lisible: true,
    valeur: cel.selects[0].valeur,
    nom,
    colIdx: parOptions,
    parEntete,
    parOptions,
    tableClasse: table.classe,
    entete,
    // Troisieme repere, celui de la forme carte (<620 px) : chaque `<td>`
    // reprend l'en-tete de sa colonne dans `data-lbl`. S'il concorde, la
    // colonne est certaine ; s'il manque, la lecture reste valable (les
    // deux premiers reperes suffisent) et on le DIT.
    lblConcorde: !!cel.lbl && cel.lbl === entete,
    lbl: cel.lbl,
    extrait: table.ligneParInput.extrait,
    motif: "",
  };
}

// ------------------------------------------------------------------
//  ④ LA GARDE DE L'INCIDENT — ce qu'une sonde a le droit de RETIRER.
//     L'incident S21 (deux « Bahnarzt-Untersuchung » posees sur la
//     Personalakte d'un salarie REEL) est venu d'une sonde qui a ecrit sur
//     un porteur qu'elle n'avait pas lu. La reciproque tue plus vite : une
//     sonde qui RETIRE la mauvaise ligne efface un homme de la maison.
//     Un seul nom est retirable : celui que la sonde vient elle-meme de
//     creer, et il porte son prefixe.
// ------------------------------------------------------------------
export function darfEntfernen(nom) {
  return typeof nom === "string" && nom.startsWith(PREFIXE_TEMOIN) && nom.length > PREFIXE_TEMOIN.length;
}

/** Le nom du temoin jetable d'un passage : unique par voie ET par passage,
 *  pour que deux voies simultanees ne se marchent jamais dessus. */
export function nomTemoin(voie, horodatage) {
  return `${PREFIXE_TEMOIN}S21-NEU-V${voie}-${horodatage}`;
}

// ------------------------------------------------------------------
//  ⑤ L'ARITHMETIQUE DE LA COUPE (ligne L5) — pourquoi 100 ne pouvait pas
//     voir le bouton, et jusqu'ou 600 tient.
//     Table MITARBEITER, par ligne : le bouton « × » (toujours) + la
//     cellule Konto quand l'ecran est celui d'un Administrator — soit
//     « Einladen » (1 bouton) pour qui n'a pas de compte, soit
//     « Reset » + « Löschen » (2 boutons) pour qui en a un.
//     Le « + Mitarbeiter » vient APRES la table entiere.
// ------------------------------------------------------------------
export function boutonsVorAddP({ nMitarbeiter, isAdmin = true, mitKonto = 0 }) {
  const n = Math.max(0, Number(nMitarbeiter) || 0);
  const k = Math.min(n, Math.max(0, Number(mitKonto) || 0));
  const parLigne = 1 + (isAdmin ? 1 : 0); // × (+ Einladen si Administrator)
  return n * parLigne + (isAdmin ? k : 0); // + le 2e bouton des lignes a compte
}

/** Une coupe est suffisante si elle laisse passer le bouton — et la marge
 *  se dit en hommes, pas en pourcentage : c'est ce qui vieillit. */
export function coupeGenuegt(coupe, nBoutonsAvant) {
  return { suffisante: coupe > nBoutonsAvant, coupe, nBoutonsAvant };
}
