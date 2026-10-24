// ============================================================
//  24.10.2026 · train 6 — UN TROU DE MOTIF ACCEPTE N'IMPORTE QUEL LIBELLÉ.
//
//  CE QUE LA MAISON A DÉCIDÉ LE 12.10, ET QUI EST JUSTE : dans un motif
//  attendu, « {…} » vaut « n'importe quoi ici » (motifVergleich,
//  banc/ergebnis.mjs). Sans cette règle, un geste qui citait JUSTE la phrase
//  de l'app en y laissant sa variable rougissait. Le trou est donc un outil,
//  pas une faute.
//
//  CE QUE PERSONNE N'AVAIT MESURÉ : tous les trous ne portent pas sur une
//  valeur qui VARIE. Le verrou de mois lève
//
//      Monat {m} ist geschlossen — {was} nicht mehr möglich. …
//
//  où « {m} » est le mois (il varie à l'exécution : le trou est le seul écrit
//  possible) et « {was} » est le LIBELLÉ DE L'ACTE — qui n'est pas une
//  variable mais une CONSTANTE LITTÉRALE au point d'appel :
//  monatSperrePruefen(m, "Unterkunft ändern"). Laisser ce trou ouvert, c'est
//  accepter n'importe quel libellé à cette place. Mesuré, et c'est la clause
//  ② de ce banc : le motif à trou ouvert accepte « Mitfahrt absagen » comme
//  refus de « Unterkunft ändern ». Une porte qui nomme le MAUVAIS acte passe.
//
//  ------------------------------------------------------------
//  ET LA CONSÉQUENCE QUI RENVERSE CE QUE J'AVAIS CRU.
//
//  Le champ « monat.was » de la table FAKTEN est le seul endroit du dépôt qui
//  dise quel libellé la porte doit nommer. Vingt-huit fiches le portent,
//  quarante-trois non. On m'a repris — à juste titre — d'avoir écrit neuf
//  blocs « monat » sans ce champ là où un autre lot les écrivait avec.
//
//  MAIS LA MESURE DIT PLUS : « was » DOCUMENTE le libellé, il ne FERME PAS le
//  trou, parce qu'aucune ligne de code ne le substitue au motif (vérifié dans
//  le générateur et dans les bancs). Les vingt-huit fiches documentées ne sont
//  donc pas d'un gramme plus strictes que les quarante-trois autres : les
//  soixante-et-onze acceptent toutes n'importe quel libellé. Enrichir une
//  fiche est bon pour le lecteur et ne gagne AUCUNE rigueur.
//
//  CE QUI FERMERAIT LE TROU, mesuré en clause ② : écrire le libellé DANS le
//  motif — « Monat {m} ist geschlossen — Unterkunft ändern nicht mehr
//  möglich. » Le mois reste un trou, l'acte devient une lettre, et un mauvais
//  libellé rougit aussitôt. C'est une campagne sur soixante-et-onze fiches de
//  neuf familles, dont la plupart ne sont pas du train 6 : elle appartient à
//  la maison, pas à ce lot. Dossier :
//  docs/TRAIN6/NUR-PDF-UND-OEFFENBAR/UN-TROU-DE-MOTIF-NE-VERIFIE-RIEN.md
//
//  ------------------------------------------------------------
//  CE BANC N'EST DONC PAS LA CAMPAGNE. Il est la garde qui empêche les deux
//  dettes de se PERDRE, et il est écrit POUR NE PAS POURRIR : il n'exige
//  jamais « exactement ceux-là », mais que l'ensemble reste un SOUS-ENSEMBLE
//  des connus. Réparer en fait donc baisser le compte sans jamais rougir ; en
//  ajouter un nouveau le fait rougir aussitôt. C'est la leçon des gardes qui
//  épinglent la FORME d'un correctif et rougissent sur un écran devenu plus
//  sûr.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { FAKTEN } from "../../../scripts/v10/lauf4/kontrollen.mjs";
import { motifPasst } from "../../../scripts/v10/lauf4/banc/ergebnis.mjs";

/** Le verrou de mois, tel qu'il lève — la même phrase dans
 *  fahrgemeinschaft/repository.js:65, unterkunft/repository.js:65 et
 *  fuhrpark/repository.js:148, au mot et au tiret près. */
const GABARIT = "Monat {m} ist geschlossen — {was} nicht mehr möglich. Erst den Monatsabschluss öffnen.";

/** LES QUARANTE-CINQ FICHES QUI PORTENT LE TROU SANS DIRE SON ARGUMENT, au
 *  24.10.2026, nommées par leur porte — parce qu'un nom se retrouve et qu'un
 *  chiffre se périme.
 *
 *  TRENTE-SIX sont dans la BASE et dans train5-compo À L'IDENTIQUE (mesuré par
 *  « git show » des deux côtés) : c'est la dette de la maison, et la
 *  réparation de chacune appartient à son domaine.
 *
 *  NEUF sont les miennes — les blocs « monat » d'unterkunft que j'ai écrits
 *  sans leur champ. Un autre lot a écrit les mêmes AVEC, et la fonte prend son
 *  côté : ces neuf quitteront donc cette liste à la fonte, et le sous-ensemble
 *  de la clause ③ restera vert quand elles partiront. Je les nomme au lieu de
 *  les taire, parce qu'une dette anonyme n'est pas une dette. */
const SANS_ARGUMENT = new Map(Object.entries({
  // --- befund (6)
  "befundRepository.aufgabeTrennen": "befund",
  "befundRepository.aufgabeVerknuepfen": "befund",
  "befundRepository.befundAbschliessen": "befund",
  "befundRepository.befundAnlegen": "befund",
  "befundRepository.befundWiedereroeffnen": "befund",
  "befundRepository.befundZuruecknehmen": "befund",
  // --- fahrgemeinschaften (1)
  "fahrgemeinschaftenRepository.durchgefuehrtSetzen": "fahrgemeinschaften",
  // --- material (9)
  "materialRepository.ausgabeStornieren": "material",
  "materialRepository.bewegungMengeKorrigieren": "material",
  "materialRepository.fehlschlagAufheben": "material",
  "materialRepository.inventarLoeschen": "material",
  "materialRepository.rueckgabeEntscheiden": "material",
  "materialRepository.rueckgabeNeuEntscheiden": "material",
  "materialRepository.stornoAufheben": "material",
  "materialRepository.verbrauchBuchen": "material",
  "materialRepository.verbrauchZuruecknehmen": "material",
  // --- notation (4)
  "notationRepository.bewertungZuruecknehmen": "notation",
  "notationRepository.ereignisEntscheiden": "notation",
  "notationRepository.schuldEntscheiden": "notation",
  "notationRepository.stellungnahmeLoeschen": "notation",
  // --- unterkunftEntscheidung (4)
  "unterkunftEntscheidungRepository.entscheidungFesthalten": "unterkunftEntscheidung",
  "unterkunftEntscheidungRepository.entscheidungZuruecknehmen": "unterkunftEntscheidung",
  "unterkunftEntscheidungRepository.rueckblickSetzen": "unterkunftEntscheidung",
  "unterkunftEntscheidungRepository.schrittSetzen": "unterkunftEntscheidung",
  // --- unterkunftZahlung (5)
  "unterkunftZahlungRepository.erfassen": "unterkunftZahlung",
  "unterkunftZahlungRepository.korrigieren": "unterkunftZahlung",
  "unterkunftZahlungRepository.loeschen": "unterkunftZahlung",
  "unterkunftZahlungRepository.planErzeugen": "unterkunftZahlung",
  "unterkunftZahlungRepository.planen": "unterkunftZahlung",
  // --- unterkunft, dette de la base (7)
  "unterkunftRepository.belegungAendern": "unterkunft (base)",
  "unterkunftRepository.belegungWiederOeffnen": "unterkunft (base)",
  "unterkunftRepository.tagSetzen": "unterkunft (base)",
  "unterkunftRepository.zahlungErfassen": "unterkunft (base)",
  "unterkunftRepository.zahlungLoeschen": "unterkunft (base)",
  "unterkunftVertragRepository.wiederOeffnen": "unterkunft (base)",
  "unterkunftZuordnungRepository.wiederOeffnen": "unterkunft (base)",
  // --- LES NEUF MIENNES : la fonte prend le côté de l'autre lot, qui les
  //     écrit AVEC leur champ. Elles quitteront cette liste à la fonte.
  "unterkunftRepository.aendern": "train 6 (la fonte prend l'autre côté)",
  "unterkunftRepository.belegen": "train 6 (la fonte prend l'autre côté)",
  "unterkunftRepository.loeschen": "train 6 (la fonte prend l'autre côté)",
  "unterkunftVertragRepository.aendern": "train 6 (la fonte prend l'autre côté)",
  "unterkunftVertragRepository.anlegen": "train 6 (la fonte prend l'autre côté)",
  "unterkunftVertragRepository.beenden": "train 6 (la fonte prend l'autre côté)",
  "unterkunftZuordnungRepository.aendern": "train 6 (la fonte prend l'autre côté)",
  "unterkunftZuordnungRepository.anlegen": "train 6 (la fonte prend l'autre côté)",
  "unterkunftZuordnungRepository.beenden": "train 6 (la fonte prend l'autre côté)",
}));

/** LES DIX-HUIT FICHES DONT LA CITATION DE LIGNE EST PÉRIMÉE, au 24.10.2026.
 *  Leur champ « was » nomme le bon libellé et une ligne d'appel qui a bougé —
 *  l'écart va de 5 à 80 lignes et CROÎT avec le numéro, signature d'insertions
 *  accumulées au-dessus. Le libellé, lui, se retrouve : c'est la preuve que
 *  « désigner par ce que la chose EST » tient là où un numéro lâche. Elles ne
 *  mentent sur rien de mesuré (aucun banc ne lit ce numéro) : c'est du papier
 *  périmé, et la clause ④ empêche qu'il y en ait un de plus. */
const CITATION_PERIMEE = new Set([
  "fahrgemeinschaftRepository.aendern",
  "fahrgemeinschaftRepository.aussteigen",
  "fahrgemeinschaftRepository.einsteigen",
  "fahrgemeinschaftRepository.fahrerAusgefallen",
  "fahrgemeinschaftRepository.fahrerZurueck",
  "fahrgemeinschaftRepository.loeschen",
  "fahrgemeinschaftRepository.wiederherstellen",
  "fahrgemeinschaftenRepository.ablehnen",
  "fahrgemeinschaftenRepository.ablehnungAufheben",
  "fahrgemeinschaftenRepository.aendern",
  "fahrgemeinschaftenRepository.bestaetigen",
  "fahrgemeinschaftenRepository.bestaetigungAufheben",
  "fahrgemeinschaftenRepository.empfangBestaetigen",
  "fahrgemeinschaftenRepository.empfangZurueckziehen",
  "fahrgemeinschaftenRepository.fahrerAusgefallen",
  "fahrgemeinschaftenRepository.fahrerZurueck",
  "fahrgemeinschaftenRepository.mitfahrtAbsagen",
  "fahrgemeinschaftenRepository.statusSetzen",
]);

/** LA SOURCE EST LA TABLE ELLE-MÊME, pas un balayage du fichier : FAKTEN est
 *  importée là où elle est produite, comme le font gate-sweep.test.js et
 *  invariant-refus-motif-plein.test.js. Un grep sur le texte de kontrollen.mjs
 *  compterait aussi le « {was} » du gabarit recopié dans les commentaires. */
const blocsDeMois = Object.entries(FAKTEN)
  .map(([fiche, f]) => ({ fiche, monat: f && f.monat }))
  .filter((x) => x.monat && typeof x.monat.motif === "string");

const aTrouDeLibelle = blocsDeMois.filter((x) => x.monat.motif.includes("{was}"));
const porteSonArgument = (m) => typeof m.was === "string" && m.was.trim().length > 0;

describe("LAUF 4 · le trou {was} d'un motif de mois, et ce qu'il accepte", () => {
  it("① le socle tient : la table se lit, le trou existe, et le champ existe aussi", () => {
    // Sans ce point, tout le reste serait vert sur du vide : une table illisible
    // ne rendrait aucun bloc, donc aucune fiche fautive, donc trois clauses
    // vertes qui ne mesurent rien. C'est la faute que la maison nomme « une
    // garde qui se compare à elle-même reste verte ».
    expect(blocsDeMois.length, "la table ne rend aucun bloc de mois")
      .toBeGreaterThan(150);
    expect(aTrouDeLibelle.length,
      "aucun motif ne porte le trou {was} : ce banc n'aurait plus d'objet")
      .toBeGreaterThan(50);
    expect(aTrouDeLibelle.filter((x) => porteSonArgument(x.monat)).length,
      "aucune fiche ne porte le champ was : la convention mesurée n'existerait pas")
      .toBeGreaterThan(20);
  });

  it("② LE TÉMOIN DU MÉCANISME : le trou ouvert accepte un libellé FAUX, le trou fermé le refuse", () => {
    const juste = "Monat 2026-11 ist geschlossen — Unterkunft ändern nicht mehr möglich. Erst den Monatsabschluss öffnen.";
    const faux = "Monat 2026-11 ist geschlossen — Mitfahrt absagen nicht mehr möglich. Erst den Monatsabschluss öffnen.";

    // Le trou OUVERT, tel que les soixante-et-onze fiches l'écrivent.
    expect(motifPasst(GABARIT, juste), "le bon libellé doit passer").toBe(true);
    expect(motifPasst(GABARIT, faux),
      "VOICI LE FAIT : le motif à trou ouvert accepte « Mitfahrt absagen » comme refus "
      + "de « Unterkunft ändern ». Une porte qui nomme le mauvais acte reste verte. "
      + "Si cette clause rougit, c'est que la maison a FERMÉ le trou — bonne nouvelle, "
      + "et il faut alors retirer ce banc, pas le rafistoler.").toBe(true);

    // Le trou FERMÉ : l'acte écrit en lettres, le mois toujours en trou.
    const ferme = "Monat {m} ist geschlossen — Unterkunft ändern nicht mehr möglich. Erst den Monatsabschluss öffnen.";
    expect(motifPasst(ferme, juste), "le bon libellé passe toujours").toBe(true);
    expect(motifPasst(ferme, faux),
      "le libellé écrit en lettres doit REFUSER un autre acte — c'est ce qui ferait du "
      + "motif une mesure plutôt qu'une phrase").toBe(false);
  });

  it("③ AUCUNE FICHE DE PLUS ne porte le trou sans dire son argument", () => {
    const inconnues = aTrouDeLibelle
      .filter((x) => !porteSonArgument(x.monat))
      .map((x) => x.fiche)
      .filter((f) => !SANS_ARGUMENT.has(f));
    expect(inconnues,
      "fiche(s) NEUVE(s) dont le motif laisse le trou {was} ouvert sans que rien ne dise "
      + "quel libellé la porte doit nommer. Le champ « monat.was » est le seul endroit du "
      + "dépôt qui le dise : il s'écrit « <libellé littéral de l'appel> (appel l.<ligne>) », "
      + "et le libellé se lit au point d'appel, second argument de monatSperrePruefen. "
      + "Attention : l'écrire DOCUMENTE, ça ne ferme pas le trou (clause ②). Dossier : "
      + "docs/TRAIN6/NUR-PDF-UND-OEFFENBAR/UN-TROU-DE-MOTIF-NE-VERIFIE-RIEN.md").toEqual([]);
    // La borne haute seulement : réparer fait BAISSER sans jamais rougir.
    const manquantes = aTrouDeLibelle.filter((x) => !porteSonArgument(x.monat));
    expect(manquantes.length).toBeLessThanOrEqual(SANS_ARGUMENT.size);
  });

  it("⑤ LA FERMETURE EXISTE DEJA pour la famille befund, et `motifKonkret` doit rester le motif trous REMPLIS", () => {
    // 24.10.2026 — TROUVE EN MESURANT CE BANC : six fiches (toute la famille
    // `befund`) portent un champ `motifKonkret` qui est le motif AVEC SES TROUS
    // FERMES : « Monat 2026-11 ist abgeschlossen — kein neuer Befund (zuerst
    // den Monat wieder öffnen) ». C'est exactement la forme que la clause ②
    // montre comme la seule qui mesure — et AUCUNE ligne de code ne la lit
    // (verifie : `refus()` ne garde que ce que `motifVon` rend, et
    // `motifKonkret` n'atteint pas la sortie du generateur).
    //
    // La fermeture n'a donc pas a etre inventee : elle a un nom, un format, et
    // un precedent complet. Il reste a la CONSOMMER. Ce point la garde honnete
    // en attendant : une phrase concrete qui cesserait de dire son gabarit
    // serait pire qu'absente, puisque c'est elle qu'on consommera.
    const porteurs = blocsDeMois.filter((x) => x.monat.motifKonkret !== undefined);
    expect(porteurs.length,
      "plus aucune fiche ne porte `motifKonkret` : le precedent de la fermeture a disparu "
      + "du depot, et avec lui le format que la maison avait deja trouve").toBeGreaterThan(0);

    const ecarts = [];
    for (const { fiche, monat } of porteurs) {
      const concret = String(monat.motifKonkret || "");
      // Chaque morceau du gabarit HORS trou doit se retrouver dans la phrase
      // concrete. On ne compare pas les trous eux-memes : c'est precisement ce
      // qu'ils ont de variable.
      const morceaux = String(monat.motif || "").split(/\{[a-zA-Z]+\}/)
        .map((s) => s.trim()).filter((s) => s.length > 2);
      const manquants = morceaux.filter((m) => !concret.includes(m));
      if (manquants.length) ecarts.push(fiche + " : la phrase concrete ne dit plus « " + manquants[0] + " »");
    }
    expect(ecarts,
      "une phrase concrete ne dit plus son gabarit : l'une des deux a ete modifiee sans "
      + "l'autre. C'est la forme sur laquelle la maison fermera les trous, donc elle doit "
      + "rester fidele au mot. Dossier : "
      + "docs/TRAIN6/NUR-PDF-UND-OEFFENBAR/UN-TROU-DE-MOTIF-NE-VERIFIE-RIEN.md").toEqual([]);
  });

  it("④ AUCUNE CITATION DE LIGNE DE PLUS ne se périme en silence", () => {
    const neuves = [];
    for (const { fiche, monat } of aTrouDeLibelle) {
      if (!porteSonArgument(monat)) continue;
      const ligneDite = (monat.was.match(/appel l\.(\d+)/) || [])[1];
      if (!ligneDite) continue; // un « was » qui ne cite aucune ligne ne peut pas se périmer
      const fichier = String(monat.quelle || "").split(":")[0];
      if (!fichier || !existsSync(fichier)) continue;
      const libelle = monat.was.split(" (appel")[0].trim();
      const lignes = readFileSync(fichier, "utf8").split("\n");
      if ((lignes[Number(ligneDite) - 1] || "").includes(libelle)) continue;
      if (CITATION_PERIMEE.has(fiche)) continue;
      const reelles = [];
      lignes.forEach((l, i) => {
        if (l.includes("monatSperrePruefen") && l.includes(libelle)) reelles.push(i + 1);
      });
      neuves.push(fiche + " : la fiche dit l." + ligneDite + ", l'appel « " + libelle
        + " » est à l." + (reelles.join("/") || "INTROUVABLE") + " dans " + fichier);
    }
    expect(neuves,
      "citation(s) de ligne NEUVE(s) qui ne tient plus : le champ « was » nomme une ligne "
      + "d'appel qui a bougé. Le libellé, lui, se retrouve — c'est pourquoi la réparation "
      + "n'est pas de recaler le numéro (il se repérimera) mais de désigner l'appel par ce "
      + "qu'il EST. Si la ligne est INTROUVABLE, c'est plus grave : le libellé lui-même a "
      + "changé, et le motif attendu ne dit plus ce que la porte dit.").toEqual([]);
  });
});
