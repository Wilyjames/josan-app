// ============================================================
//  Wortlaut 232 : le Gate Sweep à zéro rouge est la moitié de la clause (l autre moitié, le registre des pages à 100 %, vit dans seiten-abdeckung).
//  GATE SWEEP DES PORTES DE REPOSITORY — le bloc BF du cahier, au banc.
//
//  POURQUOI CE FICHIER EXISTE (ordre de Proprietaire, 11.09.2026). Le cahier
//  V10 (docs/AUTOPILOT/VT2609/CAHIER-V10-14-TAGE.md, §16 bloc BF) nomme un
//  « Gate Sweep des 604 Repository Gates » et ses onze contrôles. Jusqu'à
//  ce jour il n'existait NULLE PART : ni dans src/, ni dans un banc, ni à
//  l'écran. La sonde du profil master le disait en toutes lettres
//  (scripts/v10/schirm/proben/rz-frei-master.schirm.mjs, geste du 07.10 :
//  « aucun composant ne porte 604 portes … non tentés »). Un contrôle que
//  personne ne peut ni jouer ni lire n'est pas un contrôle : c'est une
//  phrase dans un document. Proprietaire a tranché : les deux registres du
//  cahier doivent EXISTER et se LIRE À L'ÉCRAN, dans l'app, par le Master.
//
//  CE QUE CE BANC FAIT. Il énumère les PORTES de la maison — les méthodes
//  des objets `xxxRepository` (et `abwesenheitTor`) exportés par src/ —, et
//  pour chacune il évalue les onze contrôles du bloc BF sur ce que la
//  SOURCE dit, jamais sur une intention. Chaque contrôle rend « gruen »,
//  « rot » ou « ohne » (sans objet) AVEC la ligne de source qui le prouve :
//  un vert sans ligne n'aurait pas plus de valeur que la phrase du cahier.
//
//  IL NE DEVINE RIEN, ET IL LE DIT. Un contrôle lit un IDIOME de la maison
//  (darfSchreiben, monatsTor, logEreignis, melde, sSet…). Il mesure donc ce
//  qui est ÉCRIT, pas ce qui est vrai à l'exécution — la différence est la
//  leçon « un banc n'est pas un navigateur ». Le rouge d'un contrôle est
//  une QUESTION posée à la porte, pas une condamnation ; le vert est une
//  preuve textuelle, pas une quittance de comportement.
//
//  LE FICHIER PRODUIT EST LA MÉMOIRE. `src/diagnose/gate-sweep.json` est
//  relu au début de chaque course : une porte qui PERD un contrôle déjà
//  vert fait rougir le banc, et le fichier n'est alors PAS réécrit — sinon
//  la régression s'effacerait elle-même à la course suivante. Le fichier
//  est aussi ce que l'écran Diagnose affiche (import statique) : rien n'est
//  calculé dans le navigateur.
//
//  LE DÉCOUPAGE DE LA SOURCE N'EST PAS RECOPIÉ ICI. Il vient de l'outil de
//  la garde G8 (scripts/v10/gardes/g8-bildschirm-je-tuer.mjs), éprouvé
//  depuis le 04.09 : deux vérités sur la même source, c'est une de trop.
//
//  LA MESURE A DÉMÉNAGÉ, PAS CHANGÉ (17.09.2026). Le balayage lui-même vit
//  désormais dans scripts/v10/gardes/gate-sweep.mjs, à côté du découpage de
//  source qu'il emprunte à la garde G8. Ce banc l'importe : il AFFIRME, et
//  il écrit le registre. Le moteur, lui, se laisse INTERROGER porte par
//  porte en ligne de commande — sans quoi on corrige un rouge à l'aveugle.
//
//  WORTLAUT 541 (11.10.2026, LAUF 4) — TROIS COLONNES PAR CONTRÔLE. « le
//  test doit retester le gate sweep et le seitenabdeckung mm a l ecran ».
//  Le balayage du texte ne suffit plus : chaque contrôle de chaque porte
//  porte désormais trois colonnes. La colonne CODE, ce sont les champs
//  d'aujourd'hui (stand, zeile, beleg, grund), inchangés et à leur place,
//  parce que huit lecteurs les lisent là. Les colonnes BANC et ÉCRAN
//  (`banc`, `ecran`) disent ce que le LAUF 4 a JOUÉ : PASS, FAIL ou « nicht
//  gespielt », avec la preuve (l'id du geste, le fichier BEWEIS-BANC-<jour>
//  ou BEWEIS-<jour>, la ligne). Elles se lisent par
//  scripts/v10/lauf4/register-spalten.mjs, dans docs/AUTOPILOT/VT2609/LAUF-4/
//  SEULEMENT. Tant que rien n'est joué, elles valent « nicht gespielt »,
//  jamais vert. La garde de la mémoire ne change pas : elle compare la
//  colonne CODE, et un contrôle déjà vert au code qui le perd fait rougir
//  ce banc.
// ============================================================
import { describe, it, expect } from "vitest";
import { artefaktZiel } from "./_artefakt.js";
import { readFileSync, existsSync, writeFileSync, mkdirSync, mkdtempSync, rmSync, statSync, utimesSync } from "node:fs";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { repositoriesVon, nacktAlle } from "../../scripts/v10/gardes/g8-bildschirm-je-tuer.mjs";
import {
  SRC, KONTROLLEN, GRUENDE, RUECKWEG_WORT, KRITERIEN, IDIOM, balayen, zaehle,
  hilfsObjekte, hilfsFunktionen, korpusVon, signaturVon, kontrollenVon, ruferVon,
  PLAFOND_HELFER, helferGipfel,
} from "../../scripts/v10/gardes/gate-sweep.mjs";
import {
  beweiseLaden, spaltenFuerTore, gruenMitBeweis, SPALTEN_GATE, SEITEN, STAENDE, OFFEN, PASS, FAIL, BLOCKED, herkunftVon,
  LAUF4_DIR, BEWEIS_ORDNER, DATEI_MUSTER,
  beweisTraegtSeinGeste, beweisZeilen, beweisZeilenLesungen, beweisZeilenEntfaltungen, beweisZeilenCacheLeeren, idDerZeile, kontrollZiele,
  HORS_BANC, RACINE as RACINE_PROJEKT, VERTS_EN_DOUTE, ENTSCHIEDENES_VERHALTEN,
  einzelparameterTore, einzelOffen, basculeGemessen, WARUM_OFFEN,
} from "../../scripts/v10/lauf4/register-spalten.mjs";

const ZIEL = join(SRC, "diagnose", "gate-sweep.json");

/** UNE LIGNE PAR PORTE. Le registre pèse dans le BUILD (l'écran l'importe
 *  statiquement) et se relit dans un diff : indenté à la vitest, il faisait
 *  vingt mille lignes et six cents kilo-octets ; sur une seule ligne, il
 *  serait illisible au diff. Une ligne par porte tient les deux. */
function alsJson(o, tabellen) {
  const kopf = { ...o };
  for (const t of tabellen) delete kopf[t];
  const stuecke = Object.entries(kopf).map(([k, v]) => ` ${JSON.stringify(k)}: ${JSON.stringify(v)}`);
  for (const t of tabellen)
    stuecke.push(` ${JSON.stringify(t)}: [\n` + (o[t] || []).map((x) => "  " + JSON.stringify(x)).join(",\n") + "\n ]");
  return "{\n" + stuecke.join(",\n") + "\n}\n";
}

const TORE = balayen();
const SUMME = zaehle(TORE);

// L'EMPREINTE DES CRITÈRES vit avec la règle qu'elle signe, dans le moteur.

// La mémoire committée, si elle existe.
const ALT = existsSync(ZIEL) ? JSON.parse(readFileSync(ZIEL, "utf8")) : null;
const GLEICHE_REGEL = !!ALT && ALT.kriterien === KRITERIEN;

// ============================================================
//  R33 · 27.10.2026 — UNE PORTE QUI CESSE D'ECRIRE NE PERD PAS SES CONTROLES,
//  ELLE N'EN A PLUS L'OBJET. Les verts d'une porte d'ecriture deviennent
//  « ohne » (grund L) le jour ou elle ne lit plus que : ce n'est pas une
//  surveillance qui tombe, c'est un sujet qui sort. La garde ne l'admet que
//  NOMMEMENT, avec un motif et le banc qui prouve « 0 ecriture » ; la clause
//  « LESEND_GEWORDEN » plus bas verifie la porte, le motif et le banc, et
//  qu'une porte NON declaree qui cesse d'ecrire rougit toujours.
// ============================================================
const LESEND_GEWORDEN = {
  "materialRepository.uebersicht": {
    motif: "R33 (coordination, trou state:material) : le catalogue Stammdaten est derive dans norm "
      + "et n'entre au magasin qu'avec une vraie geste ; la porte nurLesen n'ecrit plus, ce qui "
      + "permet a state:material d'entrer dans la matrice d'ecriture.",
    banc: "src/__tests__/bugs947/l06/uebersicht-ecrit-sans-garde.test.js",
    preuve: "ouvrir l'ecran = 0 ecriture",
  },
};

// ============================================================
//  24.12.2026 — UN MOTIF DEVENU FACULTATIF PAR DÉCISION (REGLES-ET-ERREURS-1224 : « le motif est facultatif »).
//  La porte ne refuse plus : elle écrit « ohne Angabe », datée et signée. Seul MISSING REASON sort, seulement pour la porte
//  nommée, seulement vers « ohne » ; la clause « MOTIF_FACULTATIF » plus bas exige le motif, le banc et le mot écrit par la porte.
// ============================================================
const MOTIF_FACULTATIF = {
  "koordinationRepository.entscheidungSchliessen": {
    motif: "décision relayée par COORD le 24.12. (12:40, 063120ca25d) : personne n'a demandé un motif obligatoire pour « Schließen »",
    datei: "src/modules/koordination/repository.js",
    ersatz: 'grund: clean(grund) || "ohne Angabe"',
    banc: "src/modules/koordination/__tests__/d4-koordination-poste-de-decision.test.jsx",
    preuve: "sans motif, la porte ferme quand même",
  },
};

// ============================================================
//  04.11.2026 (train 5, Business-Audit) — DEUX VERTS HÉRITÉS, PAS MESURÉS.
//  `projekteRepository.anlegen` et `.nachtragErfassen` portaient au registre
//  une NOTIFICATION verte dont la preuve était la cloche de `varianteAnnehmen`
//  (« machbarkeit_angenommen ») : `hilfsFunktionen` prêtait à la constante
//  d'une ligne `frischGeschrieben` le corps de l'objet qui la suit. Le train 5
//  les avait admis NOMMÉMENT (VERT_HERITE) en attendant la mesure juste.
//  04.11.2026 (lot C, AUD-GATE-SWEEP) — LA MESURE EST JUSTE (`einzeilerEigen`,
//  gate-sweep.mjs `hilfsFunktionen`) et le registre est régénéré : il ne porte
//  plus ces verts, l'exception n'a plus d'objet et elle est RETIRÉE. La garde
//  qui la vérifiait devient la garde de la mesure : la preuve d'un vert se lit
//  dans le corps de la porte ou de ses appuis, jamais chez la voisine.
// ============================================================
/** Le corps propre d'une méthode `async <nom>(` du fichier, jusqu'à la suivante. */
function methodenKoerper(datei, nom) {
  const z = readFileSync(join(RACINE_PROJEKT, datei), "utf8").split("\n");
  const i = z.findIndex((l) => new RegExp(`^  async ${nom}\\(`).test(l));
  if (i < 0) return null;
  let j = i + 1;
  while (j < z.length && !/^ {2}(?:async )?[A-Za-z_$][\w$]*\(/.test(z[j])) j++;
  return z.slice(i, j).join("\n");
}

/** Les contrôles qui étaient VERTS et ne le sont plus — une ligne par
 *  cellule, avec l'état qu'elle a PRIS : un `rot` dit que l'instrument juge
 *  encore et refuse, un `ohne` dit qu'il a cessé de juger. Les deux sont des
 *  pertes ; elles ne se lisent pas de la même façon. */
function verlusteVon(alt, neu, lesendGeworden = LESEND_GEWORDEN, motifFacultatif = MOTIF_FACULTATIF) {
  if (!alt || !Array.isArray(alt.tore)) return [];
  const jetzt = new Map(neu.map((t) => [t.porte, t]));
  const raus = [];
  for (const a of alt.tore) {
    const n = jetzt.get(a.porte);
    if (!n) continue;                     // porte disparue : ce n'est pas une régression de contrôle
    // R33 : une porte DECLAREE devenue lecture pure n'a plus d'ecriture a
    // garder — comme une porte disparue, mais seulement si elle est nommee
    // (LESEND_GEWORDEN) ET que le balayage la lit bien non ecrivante.
    if (a.schreibend && !n.schreibend && lesendGeworden[a.porte]) continue;
    for (const k of KONTROLLEN) {
      const avant = ((a.kontrollen || {})[k] || {}).stand;
      const apres = ((n.kontrollen || {})[k] || {}).stand;
      if (avant !== "gruen" || apres === "gruen") continue;
      if (k === "MISSING REASON" && apres === "ohne" && motifFacultatif[a.porte]) continue;
      raus.push({
        porte: a.porte, kontrolle: k, vorher: avant, nachher: apres || "absent",
        text: `${a.porte} · ${k} : ${avant} → ${apres || "absent"}`,
      });
    }
  }
  return raus;
}

/** LES PERTES, TOUJOURS MESURÉES — même quand la règle a changé. La garde ②
 *  ne PARLE que sous la même règle, et c'est juste ; mais la mesure, elle, se
 *  fait dans tous les cas, parce que la garde ② bis en a besoin. */
const VERLUSTE = verlusteVon(ALT, TORE);

const RUECK = GLEICHE_REGEL ? VERLUSTE.map((v) => v.text) : [];

// ============================================================
//  16.10.2026 · BUGS-947 (L15) — LE TROU DE LA GARDE DE MÉMOIRE.
//
//  Quand l'empreinte des critères change, la garde ② SE TAIT : elle refuse de
//  comparer deux mesures faites avec deux mètres différents. C'est juste, et
//  c'est aussi une porte ouverte : sous couvert d'un changement de règle,
//  TOUTE perte de vert passe, y compris celle qu'aucun changement de règle
//  n'explique.
//
//  CE N'EST PAS UNE CRAINTE, C'EST ARRIVÉ. Mesure rapportée par la
//  coordination cette nuit : quatre portes du module `ln` passent de « gruen »
//  à « ohne » sur CLOSED MONTH. Les lignes de preuve que le registre citait
//  existent encore à l'identique, et l'une des portes a gagné deux verrous de
//  plus — la protection n'a pas bougé, elle est plus forte. Ce qui a bougé,
//  c'est le CODE : le calcul du mois est parti dans une fonction d'appui. La
//  règle de CLOSED MONTH, elle, n'avait pas changé d'un mot. Une garde qui se
//  tait sur tout dès qu'un SEUL contrôle change de règle laisserait passer
//  cela sans un bruit, et le registre dirait « ohne », qui se lit « rien à
//  surveiller ici ».
//
//  LA RÈGLE NEUVE : un changement de règle ne peut faire perdre des verts QUE
//  sur les contrôles dont la règle a changé, et ces contrôles sont NOMMÉS
//  ici, chacun avec le mot que le moteur a inscrit dans son empreinte. La
//  déclaration ne se croit pas : son mot doit être DANS l'empreinte (sans
//  quoi n'importe qui s'autoriserait n'importe quelle perte en écrivant une
//  ligne de banc), et elle n'autorise rien du tout quand l'empreinte n'a pas
//  bougé — là, c'est ② qui parle, et elle n'accepte aucune perte. Une
//  déclaration oubliée ne protège donc jamais rien.
//
//  MESURÉ SUR CE LOT, contre le registre de `76b259d1c` : 87 verts perdus,
//  50 devenus `rot` et 37 devenus `ohne`, et TOUS sur ces deux contrôles —
//  DOUBLE CLICK 41, IDEMPOTENCE 46. Aucun autre contrôle n'a perdu une seule
//  cellule. Les 87 étaient des verts FAUX : ils se tenaient sur une forme
//  présente, jamais sur un comportement.
// ============================================================
const REGEL_GEAENDERT = {
  "CLOSED MONTH": {
    wort: "monatErreichbar",
    nur: ["mehrleistungBestaetigen", "mehrleistungMelden", "mehrleistungUebernehmen", "mehrleistungWiederOeffnen", "nachtragNachweisErgaenzen"]
      .map((x) => `nachtragTerrainRepository.${x}`),
    // Deutsch : dieser Text geht in den Katalog src/diagnose/gate-sweep.json (Sprache 1218).
    motif: "25.12.2026 (A6) : der Name einer Hilfsfunktion der Monatssperre zählt nur dort, wo er erreichbar ist (eigene Datei oder Export). "
      + "Fünf grüne Zellen sind entfallen, alle in nachtragTerrainRepository : ihr „pruefen(wache, porte)“ prüft das RECHT, es trug nur den Namen eines anderen „pruefen“, das den Monat liest. Keine Sperre im Code hat sich bewegt.",
  },
  "RÜCKWEG": {
    wort: "rueckwegGrenze",
    motif: "18.10 (train 4) : la declaration @rueckweg ne deborde plus sur la porte voisine — "
      + "la lecture remonte depuis la porte, traverse vides et commentaires, et la premiere ligne "
      + "de CODE la borne (rueckwegErklaert). Mesure : la marque de ereignisEntscheiden peignait "
      + "stellungnahmeAntworten et stellungnahmeStatus (notation, transferts d'une ligne empiles), "
      + "celle de markAlleGelesen peignait bestaetigen, ablehnen et erinnern (notifications), celle "
      + "de rueckgabeEinreichen peignait ses voisines (material) : six verts retires etaient des "
      + "verts HERITES, pas mesures. Meme jour : « neuEntscheiden » entre dans selbstUmkehr (R2) — "
      + "une porte qui re-decide se defait d'elle-meme, comme la Schuldfrage ; "
      + "rueckgabeNeuEntscheiden, seule porte de cette forme, passe de vert herite a R2.",
  },
  "DOUBLE CLICK": {
    wort: "zweiterKlickZustand",
    motif: "une garde d'EXISTENCE (if (!alt) throw) ne compte plus comme garde de second clic : "
      + "la condition doit interroger ce que le premier clic a CHANGE. "
      + "EXCEPTION DU RETRAIT DUR (L07, 16.10 ; nommee en toutes lettres le 17.10 sur demande de la "
      + "coordination) : quand le geste SUPPRIME, l'absence EST l'etat — if (!x) throw compte comme "
      + "garde de second clic A LA CONDITION que la recherche et la suppression se nomment par la "
      + "meme liste et la meme clef (harteLoeschung, conditions a/b/c). Sans cette phrase, une "
      + "cellule juste se lirait comme une entorse et servirait de precedent aux gardes d'existence "
      + "tolerees qu'elle n'est pas. "
      + "04.11 (frischeLesung) : `&& !frischGelesen(…)` se retire d'une condition avant de la juger — "
      + "la garde de la lecture tombee (speicher_stumm, S061-5) est une garde d'absence ; les trois "
      + "portes de lehren citent desormais leur vraie garde de second clic",
  },
  "IDEMPOTENCE": {
    wort: "kennungStabil",
    motif: "l'idempotence ne se lit plus dans la PRESENCE du mot id: mais dans une ADRESSE stable : "
      + "une identite fabriquee a l'ecriture sur une porte qui empile ne reprend rien. "
      + "17.10 (train 4) : la GARDE DE CONTENU mesuree par les bancs D-IDEM compte comme adresse — "
      + "la porte relit le magasin, cherche l'ecrit au contenu entier (gleicherInhalt = ….find() "
      + "et if (gleicherInhalt) return) et rend la piece deja ecrite ; le rejeu sans clef retombe "
      + "sur la meme piece. Le mot seul ne prouve rien : il faut la recherche ET le retour. "
      + "Meme jour, seconde forme : la garde schon (Q-B1) — la relecture cherche LA PIECE puis sort "
      + "sur sa presence ou sur l etat de la derniere decision avant d ajouter ; une clef d envoi "
      + "omissible (clientRequestId) ne compte toujours pas. "
      + "Meme jour, troisieme lecture : l empilement LOCAL d une porte qui ne tient pas le magasin "
      + "(aucune ecriture propre dans le corps : ni sSet, ni setItem, ni table, ni schreibungVormerken) "
      + "rend ohne I3, pas rouge — l inventaire d un ZIP ou le rapport d une cloture meurt avec l appel, "
      + "et ce qui s ecrit passe par une autre porte, mesuree a sa propre ligne (la lehre de S3). "
      + "Le piege tient : empiler PUIS poser la liste par sSet reste rouge. "
      + "Meme jour, quatrieme et cinquieme lectures : le TABLEAU-RAPPORT local (const x = [] qui ne "
      + "parait dans aucune ecriture de magasin) ne compte pas pour la pile — il nourrit le retour et "
      + "le journal et meurt avec l appel ; et la GARDE DE VACUITE devant une remise a zero (sortie "
      + "sur !store.champ.length AVANT la pile, ecriture qui pose : [] ou : {}) vaut garde de rejeu — "
      + "un tableau deja vide ne se vide pas deux fois. Les pieges tiennent : une liste fraiche posee "
      + "au magasin accuse, une remise a zero sans sortie de vacuite accuse. "
      + "04.11.2026 (AUD-GATE-SWEEP, einzeilerEigen) : aktenRepository.setzen citait le compteur "
      + "d'akteZaehlerSchreiben (l.102), herite d'une constante d'une ligne ; il ecrit le registre ENTIER (ohne I0)",
  },
  // 04.11.2026 · AUD-GATE-SWEEP (lot C) — `einzeilerEigen` : une constante
  // d'une ligne ne prête plus à la porte le corps de la fonction qui la suit.
  // Les verts perdus ici citaient une ligne de la VOISINE (le motif de
  // `lehreSchliessen` l.183 pour `lehreSchreiben`, la levée de `loeschen`
  // l.424 pour `anlegen` et `nachtragErfassen`, la cloche de `lehreSchliessen`
  // l.203) : des verts hérités, aucun mesuré. Les vrais rouges révélés par
  // la même mesure sont corrigés dans le CODE (nachfassen, aktenRepository).
  "MISSING REASON": {
    wort: "einzeilerEigen",
    motif: "04.11 (AUD-GATE-SWEEP) : une constante d'une ligne s'arrete a sa ligne dans hilfsFunktionen ; "
      + "cinq portes (lehreSchreiben, erloesSchicht.zuordnen, projekte.anlegen, nachtragErfassen, "
      + "befundAnlegen) citaient le refus sans motif d'une porte VOISINE, et passent a ohne G0",
  },
  "NOTIFICATION": {
    wort: "einzeilerEigen",
    motif: "04.11 (AUD-GATE-SWEEP) : meme mesure — la cloche citee pour lehreSchreiben est celle de "
      + "lehreSchliessen (glocke geschlossen, l.203) : un vert herite, ohne N0 sous la mesure juste ; "
      + "anlegen et nachtragErfassen (VERT_HERITE du train 5, retire) ne le portaient deja plus",
  },
  // 16.10.2026 · JOSAN-V2-016. Les trois controles de droit lisent `tor.wache`
  // en premier et rendaient vert sur sa seule DECLARATION. Or `seriellesReposi-
  // tory` sort de la garde toute methode nommee dans `nurLesen` : une porte
  // ainsi declaree, qui ECRIT quand meme, recevait trois verts de droit sur une
  // garde qui ne la couvre pas. Les verts perdus ici sont des verts VOULUS.
  "GOOD ACTOR": {
    wort: "nurLesenGarde",
    motif: "une porte nommee dans `nurLesen` est hors de la garde : sa declaration ne prouve plus "
      + "que la porte sait qui agit, il faut que sa signature ou son corps le disent",
  },
  "WRONG ACTOR": {
    wort: "nurLesenGarde",
    motif: "une porte nommee dans `nurLesen` est hors de la garde du droit : le refus doit se lire "
      + "DANS son corps, la declaration de garde ne vaut plus comme preuve",
  },
  "LIVE RIGHT REMOVED": {
    wort: "nurLesenGarde",
    motif: "une porte nommee dans `nurLesen` ne relit aucune matrice a chaque appel, puisque la "
      + "garde ne la couvre pas : sans droit dans son corps, il n'y a rien qui doive rester vivant",
  },
};

/** Les pertes qu'AUCUNE règle déclarée n'explique. Sous une règle inchangée,
 *  la déclaration ne vaut rien : ② refuse déjà toute perte, et une
 *  déclaration laissée là ne doit pas devenir un passe-droit permanent. */
function unerklaerteVerluste(verluste, erklaert, gleicheRegel) {
  if (gleicheRegel) return verluste;
  // 25.12.2026 (A6) : une declaration peut nommer ses portes (`nur`) ; elle n'excuse alors qu'elles.
  return verluste.filter((v) => { const d = erklaert[v.kontrolle]; return !d || (d.nur && !d.nur.includes(v.porte)); });
}

// Wortlaut 541 : les preuves du LAUF 4, et les colonnes banc et écran qu'elles portent.
const BEWEISE = beweiseLaden();
const SPALTEN = spaltenFuerTore(TORE, BEWEISE);

// ------------------------------------------------------------
//  ① LE DÉTECTEUR D'ABORD — un banc qui ne mesure rien ne prouve rien.
// ------------------------------------------------------------

describe("GATE SWEEP · le balayage lui-même", () => {
  it("SAIN — la maison rend bien un peuple de portes, réparties sur ses modules", () => {
    expect(TORE.length, "aucune porte trouvée : le balayage est cassé").toBeGreaterThan(400);
    const module = new Set(TORE.map((t) => t.modul));
    expect(module.size, "les portes se concentrent sur trop peu de modules").toBeGreaterThan(15);
    for (const mod of ["kraftstoff", "verwaltung", "material", "lohn", "fuhrpark", "unterkunft"])
      expect(module.has(mod), `le module ${mod} n'a plus une seule porte`).toBe(true);
  });

  it("SAIN — chaque porte porte ses onze contrôles, chacun avec un état connu", () => {
    const mauvais = [];
    for (const t of TORE) {
      for (const k of KONTROLLEN) {
        const c = t.kontrollen[k];
        if (!c || !["gruen", "rot", "ohne"].includes(c.stand)) mauvais.push(`${t.porte} · ${k}`);
      }
    }
    expect(mauvais, `contrôles manquants ou illisibles : ${mauvais.slice(0, 10).join(", ")}`).toEqual([]);
    expect(SUMME.gruen + SUMME.rot + SUMME.ohne).toBe(TORE.length * KONTROLLEN.length);
  });

  it("SAIN — un vert cite TOUJOURS une ligne de source, sauf le RÜCKWEG qui cite sa porte jumelle", () => {
    const ohneBeleg = [];
    for (const t of TORE) for (const k of KONTROLLEN) {
      const c = t.kontrollen[k];
      if (c.stand !== "gruen") continue;
      if (k === "RÜCKWEG") { if (!String(c.beleg || "").startsWith(RUECKWEG_WORT)) ohneBeleg.push(`${t.porte} · ${k}`); continue; }
      if (!c.zeile || !c.beleg) ohneBeleg.push(`${t.porte} · ${k}`);
    }
    expect(ohneBeleg, `verts sans preuve : ${ohneBeleg.slice(0, 10).join(", ")}`).toEqual([]);
  });

  it("SAIN — un rouge et un « sans objet » citent TOUJOURS un motif de la légende", () => {
    const unbekannt = new Set();
    for (const t of TORE) for (const k of KONTROLLEN) {
      const c = t.kontrollen[k];
      if (c.stand === "gruen") continue;
      if (!c.grund || !GRUENDE[c.grund]) unbekannt.add(`${k} → ${c.grund || "(vide)"}`);
    }
    expect([...unbekannt], "des motifs sans légende : l'écran n'aurait rien à montrer").toEqual([]);
  });

  it("SAIN — le détecteur distingue une porte nue d'une porte complète, sur un témoin écrit ici", () => {
    // Deux portes, la même forme, tout ce qui les sépare est ÉCRIT.
    const TEMOIN = [
      'import { sSet, sGet, seriellesRepository } from "../../lib/storage.js";',
      "const kv = {",
      // Le témoin nu POSE de l'argent, et il l'écrit comme la maison l'écrit :
      // un CHAMP, avec son deux-points. L'instrument ne compte plus l'argent dont
      // on PARLE (une cloche, une ligne de Verlauf en citent sans rien poser dans
      // un mois) mais celui qu'une porte POSE — un témoin qui nommait `betrag`
      // en raccourci ne portait donc plus la matière que ④ surveille.
      // 23.09.2026 — et il EMPILE sur ce qu'il relit, sans rien refuser : c'est la
      // forme réelle d'une porte que le second clic double. Une porte qui
      // REMPLACE la clé entière par la valeur reçue (D4) ne double rien, et
      // un témoin écrit ainsi n'aurait plus rien prouvé sur ⑦.
      "  async nackt({ id, monat, betrag }) { const S = await sGet(KEY, []); await sSet(KEY, [...S, { id, monat, betrag: betrag }]); },",
      "  async voll({ id, monat, grund, rolle, schreibRechte }) {",
      "    if (!darfSchreiben(rolle, \"demo\", schreibRechte)) throw new Error(\"kein Recht\");",
      "    await monatsTor(monat, \"\");",
      "    const S = await sGet(KEY, {});",
      "    if (S[id]) throw new Error(\"bereits erledigt\");",
      "    const neu = { id: id || uid(), monat, grund };",
      "    await sSet(KEY, { ...S, [neu.id]: neu });",
      "    await logEreignis({ domaene: \"demo\", aktion: \"demo_voll\" });",
      "    await melde({ an: \"dispo:lohn\", typ: \"demo\" });",
      "  },",
      "  async vollLoeschen(id, grund) {",
      "    const S = await sGet(KEY, {});",
      "    if (!grund) throw new Error(\"Grund ist Pflicht\");",
      "    await sSet(KEY, S);",
      "    await logEreignis({ domaene: \"demo\" });",
      "  },",
      "};",
      "export const demoRepository = seriellesRepository(KEY, kv);",
      "",
    ].join("\n");
    const zeilen = TEMOIN.split("\n");
    const nz = nacktAlle(zeilen);
    const objekte = hilfsObjekte(zeilen, nz);
    const repo = repositoriesVon(TEMOIN, "src/modules/demo/repository.js")[0];
    expect(repo, "le témoin n'expose aucun repository").toBeTruthy();
    const lis = (nom) => {
      const m = repo.methoden.find((x) => x.name === nom);
      const korpus = korpusVon(m, zeilen, nz, objekte, hilfsFunktionen(zeilen, nz));
      return kontrollenVon({
        korpus, signatur: signaturVon(korpus), schreibend: true, name: nom,
        geschwister: new Set(repo.methoden.map((x) => x.name)),
      });
    };
    const nackt = lis("nackt");
    const voll = lis("voll");
    const zurueck = lis("vollLoeschen");
    // La porte nue : rouge partout où la maison attend quelque chose.
    for (const k of ["GOOD ACTOR", "WRONG ACTOR", "CLOSED MONTH", "DOUBLE CLICK", "AUDIT"])
      expect(nackt[k].stand, `le détecteur ne voit pas le manque : ${k}`).toBe("rot");
    // La porte complète : verte, et chaque vert cite sa ligne.
    for (const k of ["GOOD ACTOR", "WRONG ACTOR", "LIVE RIGHT REMOVED", "CLOSED MONTH",
      "STALE VERSION/CAS", "DOUBLE CLICK", "IDEMPOTENCE", "AUDIT", "NOTIFICATION"])
      expect(voll[k].stand, `le détecteur ne voit pas ce qui est écrit : ${k}`).toBe("gruen");
    // Elle ne défait rien : aucun motif ne lui est dû.
    expect(voll["MISSING REASON"].stand, "un motif exigé d'une porte qui ne défait rien").toBe("ohne");
    expect(voll["RÜCKWEG"].stand, "le frère `vollLoeschen` existe pourtant").toBe("gruen");
    expect(voll["RÜCKWEG"].beleg).toBe(RUECKWEG_WORT + "vollLoeschen");
    // Le retour, lui, DOIT son motif — et il n'attend pas de retour.
    expect(zurueck["MISSING REASON"].stand, "le motif « Grund ist Pflicht » n'est pas lu").toBe("gruen");
    expect(zurueck["RÜCKWEG"].stand).toBe("ohne");
  });

  it("SAIN — une façade d'une ligne hérite de l'implémentation qu'elle appelle", () => {
    // `kraftstoffRepository.annehmen` est une façade (`return kv.annehmen(...)`)
    // dont TOUT le travail vit dans l'objet `kv`. Sans la résolution, elle
    // serait muette, sans cloche et sans verrou — trois rouges faux.
    const t = TORE.find((x) => x.porte === "kraftstoffRepository.annehmen");
    expect(t, "la porte kraftstoffRepository.annehmen a disparu").toBeTruthy();
    expect(t.kontrollen["AUDIT"].stand, "la façade n'a pas retrouvé son implémentation").toBe("gruen");
    expect(t.kontrollen["AUDIT"].zeile).toBeGreaterThan(t.zeile === null ? 0 : 0);
  });

  // ------------------------------------------------------------
  //  16.10.2026 · BUGS-947 L09 — LA BORNE NE DOIT JAMAIS TRANCHER.
  //
  //  Le corpus d'une porte ne dependait pas de ce qu'elle appelle mais du
  //  RANG auquel son fichier declarait ses aides : un compte de six sur une
  //  liste prise de haut en bas. Declarer une fonction sans rapport plus
  //  haut dans le meme fichier faisait sortir le verrou du mois clos du
  //  corpus d'une porte dont aucune ligne n'avait bouge, et ④ passait de
  //  VERT a HORS SUJET. N'importe quel lot pouvait donc faire tomber ce
  //  controle chez un autre sans le savoir.
  //
  //  On prend maintenant toutes les aides que la facade appelle. Il reste
  //  une borne de securite, posee tres au-dessus du maximum mesure pour
  //  qu'un fichier pathologique ne fasse pas remonter la maison entiere.
  //  CETTE CLAUSE EST LA POUR QU'ELLE NE DECIDE JAMAIS EN SILENCE : le jour
  //  ou une porte l'approche, ce banc le DIT, au lieu de laisser une
  //  troncature trancher un verdict. Et alors on relit le perimetre — on ne
  //  monte pas la borne pour faire taire le banc.
  // ------------------------------------------------------------
  it("GARDE — aucune porte n'approche la borne des fonctions d'appui : elle ne tranche aucun verdict", () => {
    expect(helferGipfel.hoehe, "le balayage n'a pas publie son point le plus haut").toBeGreaterThan(0);
    expect(
      helferGipfel.hoehe,
      `la porte ${helferGipfel.tor}:${helferGipfel.zeile} remonte ${helferGipfel.hoehe} `
      + `fonctions d'appui, sur une borne de ${PLAFOND_HELFER} : on s'approche de la troncature, `
      + "et une troncature decide d'un verdict par le RANG de declaration. "
      + "Relire le perimetre de korpusVon — ne PAS monter la borne.",
    ).toBeLessThanOrEqual(PLAFOND_HELFER - 8);
  });

  // ------------------------------------------------------------
  //  16.10.2026 · BUGS-947 L09 — LE FAUX VERT QUE CE CORRECTIF A FABRIQUE,
  //  NOMME ICI AU LIEU D'ETRE TU.
  //
  //  En retirant le rang de declaration du corpus, `korrekturKontext` entre
  //  dans le corpus de `durchfuehrungRepository.setzen`. Elle LIT un etat
  //  (`abschlussRepository.istGeschlossen`) et n'ecrit rien : le controle ⑦
  //  la prend donc pour un LECTEUR LOCAL, commence sa fenetre a son appel, et
  //  trouve juste dessous le refus du MOIS CLOS (:248) qu'il compte pour une
  //  garde de SECOND CLIC. Le verdict d'avant, `ohne` D2, etait LE BON : cette
  //  porte POSE une valeur et NOMME le second clic (`unveraendert`).
  //
  //  Ce n'est pas une classe neuve : la base porte deja le meme faux vert sur
  //  `zeitbefundRepository.abrechnungSetzen` ⑦ (:686, le refus du mois lui
  //  aussi), sans rien de ce lot — c'est l'avertissement que la note du
  //  01.10 a laisse dans `kontrollenVon` (« citaient alors un verrou de mois
  //  ou un refus de droit au lieu de leur vrai refus »).
  //
  //  LE REMEDE EST ECRIT, MESURE ET PAS POSE : ecarter du lecteur local les
  //  noms de `monatsPrueferVon` retire les DEUX faux verts, et fait passer
  //  `abrechnungSetzen` ⑦ a `rot` D1 — verdict relu, et JUSTE (elle empile un
  //  `korrekturen` avec une identite frappee a l'ecriture, et ne compare rien
  //  entre sa relecture et son ecriture). Le publier change la REGLE d'un
  //  controle : cela demande son propre mot declare dans `REGEL_GEAENDERT`,
  //  et non l'excuse de `zweiterKlickZustand`, qui decrit autre chose. C'est
  //  un lot a soi (RAPPORT-L15).
  //
  //  CETTE CLAUSE EPINGLE donc les deux cellules telles qu'elles sont : le
  //  jour ou l'une bouge, le banc le dit, et personne ne decouvre un faux
  //  vert devenu invisible.
  // ------------------------------------------------------------
  it("GARDE — les deux faux verts de ⑦ qui citent un verrou de mois sont EPINGLES, pas tus", () => {
    // ON EPINGLE LA NATURE DE LA PREUVE, PAS SON NUMERO DE LIGNE.
    //
    // Premiere version de cette clause : `expect(c.zeile).toBe(248)`. C'etait
    // le defaut que j'ai moi-meme diagnostique sur `HORS_BANC` — « une
    // citation qui epingle un NUMERO DE LIGNE ne mesure pas ce qu'elle croit
    // mesurer, elle mesure la stabilite du fichier ». Les deux portes vivent
    // dans des fichiers que d'autres lots touchent : sur l'arbre
    // d'integration, les memes lignes se lisent deja :258 et :770. La clause
    // aurait rougi a la fusion en accusant un code qui n'a pas bouge.
    //
    // ET LE TEXTE NE SUFFIT PAS ICI : `throw new Error(ABRECHNUNG_NACH_ABSCHLUSS)`
    // parait DEUX fois dans `zeitbefund/repository.js` (deux portes soeurs
    // portent la meme garde, :686 et :770), donc l'unicite exigee pour
    // `HORS_BANC` n'est pas atteignable. On epingle donc ce qui ne derive
    // pas : le controle est VERT, et la ligne qu'il cite pour preuve NOMME LA
    // CLOTURE DU MOIS. C'est exactement l'enonce du faux vert, et il tient
    // quel que soit le numero.
    const VERROU_DU_MOIS = /\bABRECHNUNG_NACH_ABSCHLUSS\b|\bkorrektur\.fehler\b/;
    // 16.10.2026 · BUGS-947, fusion de la seconde vague — L'ENTREE
    // `zeitbefundRepository.abrechnungSetzen` EST RETIREE PAR LA MESURE que
    // cette clause exigeait : le faux vert est mort par REPARATION, pas par
    // excuse. La porte porte desormais une vraie garde de rejeu
    // (`clientRequestId`, meme idiome que ses quatre voisines, posee APRES
    // toutes les gardes — zeitbefund/repository.js, bloc « DEUX CLICS
    // FAISAIENT DEUX LIGNES DE PAIE »), et la preuve ⑦ du registre cite
    // cette garde reelle (`if (schon) return schon;`), plus le verrou du
    // mois. Le vert est devenu juste ; l'epingle n'a plus d'objet.
    //
    // 18.10.2026 · train 4 — LA SECONDE ENTREE MEURT DE LA MEME MORT, mesuree
    // comme la clause l'exige : `durchfuehrungRepository.setzen` reconnait
    // desormais la repetition EN TETE de porte (`if (unveraendert) return
    // vorherEintrag…`, avant l'ecriture et avant le verrou — decision n°465),
    // parce que le banc des 28 jours a montre que le rejeu REECRIVAIT le
    // magasin (ts + main du second clic, deux recits du meme fait). La preuve
    // ⑦ de la lecture fraiche cite cette garde reelle, plus le refus du mois
    // que `korrekturKontext` pretait a une relecture. Le temoin
    // train4-durchfuehrung-rejeu-ohne-schrift.test.js mesure la garde dans
    // les deux sens. Le vert est devenu juste ; la liste est vide, et la
    // clause reste debout pour le prochain faux vert de cette famille.
    const epingles = [];
    for (const [porte, pourquoi] of epingles) {
      const t = TORE.find((x) => x.porte === porte);
      expect(t, `la porte ${porte} a disparu`).toBeTruthy();
      const c = t.kontrollen["DOUBLE CLICK"];
      expect(
        c.stand,
        `${porte} ⑦ (${pourquoi}) : si ce controle n'est plus vert, le remede du lecteur local `
        + "a ete pose — retirer cette entree, et declarer sa regle dans REGEL_GEAENDERT avec son "
        + "propre mot (zweiterKlickZustand decrit autre chose)",
      ).toBe("gruen");
      const quelle = readFileSync(join(RACINE_PROJEKT, t.datei), "utf8").split("\n");
      const zitat = quelle[c.zeile - 1] || "";
      expect(
        zitat,
        `${porte} ⑦ cite ${t.datei}:${c.zeile}, qui ne nomme plus la cloture du mois : `
        + "ce n'est plus le faux vert decrit ici, et il faut le MESURER avant de toucher a "
        + "cette clause (RAPPORT-L15)",
      ).toMatch(VERROU_DU_MOIS);
      // Et c'est bien un REFUS qui sert de preuve a un controle de second clic.
      expect(zitat, `${porte}:${c.zeile} ne porte pas un refus`).toMatch(/throw\s+new\s+Error/);
    }
  });

  it("GARDE — le corpus d'une porte ne depend pas du RANG auquel son fichier declare ses aides", () => {
    // LE TEMOIN EST ECRIT ICI : la meme porte, le meme verrou, et la seule
    // difference est une fonction SANS RAPPORT declaree plus haut. Le verrou
    // doit se lire dans les deux cas — et sur SA ligne, pas sur l'appel.
    const base = [
      'import { abschlussRepository } from "../../lib/abschluss.js";',
      'import { sSet, sGet, seriellesRepository } from "../../lib/storage.js";',
      "const KEY = \"t\";",
      // CINQ AIDES SANS RAPPORT, puis le verrou. Elles sont ecrites sur
      // trois lignes parce que c'est ainsi que la maison declare ses
      // fonctions, et que c'est ainsi que l'outil les voit.
      ...[1, 2, 3, 4, 5].flatMap((i) => [`function a${i}() {`, `  return ${i};`, "}"]),
      "async function monatsTor(monat) {",
      "  const zu = await abschlussRepository.istGeschlossen(monat);",
      "  return zu ? \"zu\" : null;",
      "}",
      "const _roh = {",
      "  async schreiben({ monat, betrag, akteur, grund }) {",
      "    if (!grund) throw new Error(\"Grund ist Pflicht\");",
      // LA PORTE APPELLE TOUT LE MONDE : c'est ce qui remplit le corpus et
      // ce qui faisait de la place au plafond un rang de declaration.
      "    const n = a1() + a2() + a3() + a4() + a5() + a6();",
      "    const halt = await monatsTor(monat);",
      "    if (halt) throw new Error(halt);",
      "    const alt = await sGet(KEY, {});",
      "    if (alt.betrag === betrag) return alt;",
      "    const neu = { ...alt, betrag, akteur, n };",
      "    await sSet(KEY, neu);",
      "    return neu;",
      "  },",
      "};",
      "export const temoinRepository = seriellesRepository(KEY, _roh, {});",
    ];
    const A6 = ["function a6() {", "  return 6;", "}"];
    const iVerrou = base.findIndex((z) => /^async function monatsTor/.test(z));
    // `a6` declaree APRES le verrou : cinq aides avant lui, il entre encore.
    const sansPousse = base.slice();
    sansPousse.splice(iVerrou + 4, 0, ...A6);
    // LA MEME SOURCE, A TROIS LIGNES PRES : `a6` declaree AVANT le verrou.
    // Elle prend la sixieme place et pousse `monatsTor` au septieme rang.
    // AUCUNE LIGNE DE LA PORTE N'A BOUGE.
    const pousse = base.slice();
    pousse.splice(iVerrou, 0, ...A6);

    const verrouVu = (lignes) => {
      const nz = nacktAlle(lignes);
      const fns = hilfsFunktionen(lignes, nz);
      const objs = hilfsObjekte(lignes, nz);
      const me = [...(objs.get("_roh") || new Map())].find(([n]) => n === "schreiben");
      expect(me, "le temoin n'expose pas sa porte").toBeTruthy();
      const korpus = korpusVon({ name: "schreiben", zeile: me[1].zeile, ...me[1] }, lignes, nz, objs, fns);
      return korpus.find((z) => /istGeschlossen\s*\(/.test(z.code || ""));
    };

    const sans = verrouVu(sansPousse);
    const avec = verrouVu(pousse);
    // LE TEMOIN DOIT POUVOIR ECHOUER : sans cette premiere affirmation, une
    // source que l'outil ne lit pas du tout passerait pour une preuve.
    expect(sans, "le verrou du temoin ne se lit meme pas sans la fonction qui pousse").toBeTruthy();
    expect(
      avec,
      "une fonction SANS RAPPORT declaree plus haut a fait sortir le verrou du corpus : "
      + "le rang de declaration decide encore d'un verdict (BUGS-947 L09)",
    ).toBeTruthy();
    // Et la preuve cite la ligne du VERROU, pas celle de l'appel.
    expect(avec.code).toMatch(/istGeschlossen/);
  });

  // ------------------------------------------------------------
  //  UN EMPILEMENT ECRIT DEFENSIVEMENT N'EST PAS UN REMPLACEMENT (16.10).
  //
  //  `anhaengen` exigeait une LETTRE apres les trois points, donc
  //  `[...((store && store.items) || []), a]` ne mordait pas. Et quand
  //  `haeuftAn` est faux, ⑧ ne peut plus rendre que `ohne` I0, dont la legende
  //  dit : « eine Wiederholung ersetzt, sie häuft nichts an ». Le registre
  //  DECLARAIT donc remplacantes deux portes que le banc de la maison mesure
  //  empilantes — `didem-19-anschlag-deux-annonces` : « sans clef, 2
  //  annonce(s) pour un clic ». Un faux `ohne` qui CACHE un defaut, l'inverse
  //  d'un faux rouge qui en invente un.
  //
  //  LES DEUX TEMOINS SONT ECRITS ICI, et le second est le faux rouge
  //  symetrique : un ensemble LU defensivement (`[...(x || [])][0]`) ne doit
  //  pas devenir un empilement.
  // ------------------------------------------------------------
  it("GARDE — `[...(x || []), neuf]` empile, et ⑧ ne le declare plus remplacant", () => {
    const EMPILE = "    await sSet(KEY, { items: [...((s && s.items) || []), neu] });";
    const LISE = "    const erste = [...((s && s.items) || [])][0] || null;";
    // LE CONSTAT LUI-MEME, EPINGLE : la lecture d'avant est AVEUGLE a cette
    // ligne. Si cette affirmation tombe un jour, c'est que `anhaengen` a ete
    // elargi — et alors `anhaengenGeklammert` n'a plus de raison d'etre.
    expect(IDIOM.anhaengen.test(EMPILE),
      "`anhaengen` voit maintenant l'empilement entre parentheses : la lecture separee de ⑧ "
      + "n'a plus de raison d'etre, la retirer au lieu de la laisser dormir",
    ).toBe(false);
    expect(IDIOM.anhaengenGeklammert.test(EMPILE), "l'empilement defensif n'est pas vu").toBe(true);

    const TEMOIN = [
      'import { sGet, sSet } from "../../lib/storage.js";',
      "const KEY = \"state:demo\";",
      "const kv = {",
      "  async empilen({ text, akteur }) {",
      "    const s = await sGet(KEY, { items: [] });",
      "    const neu = { id: uid(), text, von: akteur || null };",
      EMPILE,
      "    await logEreignis({ domaene: \"demo\", akteur });",
      "    return neu;",
      "  },",
      "  async lesenUndSetzen({ karte, akteur }) {",
      "    const s = await sGet(KEY, { items: [] });",
      LISE,
      "    await sSet(KEY, karte);",
      "    await logEreignis({ domaene: \"demo\", akteur, vorher: erste });",
      "    return karte;",
      "  },",
      "  async inhaltGeschuetzt({ text, akteur }) {",
      "    const s = await sGet(KEY, { items: [] });",
      "    const neu = { id: uid(), text, von: akteur || null };",
      "    const gleicherInhalt = s.items.find((e) => e && e.text === text && e.von === (akteur || null));",
      "    if (gleicherInhalt) return gleicherInhalt;",
      "    await sSet(KEY, { items: [...((s && s.items) || []), neu] });",
      "    await logEreignis({ domaene: \"demo\", akteur });",
      "    return neu;",
      "  },",
      "  async schonGeschuetzt({ text, akteur }) {",
      "    const s = await sGet(KEY, { items: [] });",
      "    const neu = { id: uid(), text, von: akteur || null };",
      "    const schon = s.items.find((e) => e && e.text === text);",
      "    if (schon) return { eintrag: schon, wiederholung: true };",
      "    await sSet(KEY, { items: [...((s && s.items) || []), neu] });",
      "    await logEreignis({ domaene: \"demo\", akteur });",
      "    return neu;",
      "  },",
      "  async schonOhneSuche({ text, akteur, schonDa }) {",
      "    const s = await sGet(KEY, { items: [] });",
      "    const neu = { id: uid(), text, von: akteur || null };",
      "    const schon = schonDa; // le MOT sans la relecture du magasin",
      "    if (schon) return { eintrag: schon };",
      "    await sSet(KEY, { items: [...((s && s.items) || []), neu] });",
      "    await logEreignis({ domaene: \"demo\", akteur });",
      "    return neu;",
      "  },",
      "  async schonMehrzeilig({ text, akteur }) {",
      "    const s = await sGet(KEY, { items: [] });",
      "    const neu = { id: uid(), text, von: akteur || null };",
      "    const schon = s.items",
      "      .filter(Boolean)",
      "      .find((e) => e.text === text && e.von === (akteur || null));",
      "    if (schon) return { eintrag: schon, wiederholung: true };",
      "    await sSet(KEY, { items: [...((s && s.items) || []), neu] });",
      "    await logEreignis({ domaene: \"demo\", akteur });",
      "    return neu;",
      "  },",
      "  async schonMehrzeiligRuf({ text, akteur, clientRequestId = null }) {",
      "    const s = await sGet(KEY, { items: [] });",
      "    const neu = { id: uid(), text, von: akteur || null };",
      "    const schon = s.items",
      "      .filter(Boolean)",
      "      .find((e) => e.clientRequestId === clientRequestId);",
      "    if (schon) return { eintrag: schon, wiederholung: true };",
      "    await sSet(KEY, { items: [...((s && s.items) || []), neu] });",
      "    await logEreignis({ domaene: \"demo\", akteur });",
      "    return neu;",
      "  },",
      "  async berichtet({ karte, akteur }) {",
      "    const s = await sGet(KEY, { items: [] });",
      "    const getan = [];",
      "    for (const e of s.items || []) if (e && e.offen) getan.push(e.id);",
      "    await sSet(KEY, karte);",
      "    await logEreignis({ domaene: \"demo\", akteur, details: { getan: getan.length } });",
      "    return { getan };",
      "  },",
      "  async berichtGebaut({ text, akteur }) {",
      "    const liste = [];",
      "    liste.push({ id: uid(), text });",
      "    await sSet(KEY, liste);",
      "    await logEreignis({ domaene: \"demo\", akteur });",
      "    return liste;",
      "  },",
      "  async geleert({ wer, grund }) {",
      "    const s = await sGet(KEY, { items: [], audit: [] });",
      "    if (!s.items.length) return { anzahl: 0 };",
      "    const audit = [...s.audit, { id: uid(), wer, grund }];",
      "    await sSet(KEY, { items: [], audit });",
      "    await logEreignis({ domaene: \"demo\", akteur: wer });",
      "    return { anzahl: s.items.length };",
      "  },",
      "  async geleertOhneWache({ wer, grund }) {",
      "    const s = await sGet(KEY, { items: [], audit: [] });",
      "    const audit = [...s.audit, { id: uid(), wer, grund }];",
      "    await sSet(KEY, { items: [], audit });",
      "    await logEreignis({ domaene: \"demo\", akteur: wer });",
      "    return { anzahl: s.items.length };",
      "  },",
      "  async altesBereinigen({ akteur }) {",
      "    const s = await sGet(KEY, { items: [] });",
      "    const tote = s.items.filter((e) => e && e.verwaist);",
      "    const protokoll = s.protokoll || [];",
      "    await sSet(KEY, { items: s.items.filter((e) => e && !e.verwaist), protokoll: [...protokoll, { id: uid(), anzahl: tote.length }] });",
      "    await logEreignis({ domaene: \"demo\", akteur });",
      "    return tote.length;",
      "  },",
      "  async exportiert({ stuecke, akteur }) {",
      "    const zeilen = [];",
      "    for (const s of stuecke || []) zeilen.push({ datei: s.name || \"—\" });",
      "    await logEreignis({ domaene: \"demo\", akteur });",
      "    return { zeilen };",
      "  },",
      "  async inhaltNurWort({ text, akteur }) {",
      "    const s = await sGet(KEY, { items: [] });",
      "    const neu = { id: uid(), text, von: akteur || null };",
      "    const gleicherInhalt = false; // le MOT sans la recherche",
      "    if (gleicherInhalt) return neu;",
      "    await sSet(KEY, { items: [...((s && s.items) || []), neu] });",
      "    await logEreignis({ domaene: \"demo\", akteur });",
      "    return neu;",
      "  },",
      "};",
      "export const demoRepository = seriellesRepository(KEY, kv);",
      "",
    ].join("\n");
    const zeilen = TEMOIN.split("\n");
    const nz = nacktAlle(zeilen);
    const objekte = hilfsObjekte(zeilen, nz);
    const repo = repositoriesVon(TEMOIN, "src/modules/demo/repository.js")[0];
    expect(repo, "le temoin n'expose aucun repository").toBeTruthy();
    const lis = (nom) => {
      const m = repo.methoden.find((x) => x.name === nom);
      const korpus = korpusVon(m, zeilen, nz, objekte, hilfsFunktionen(zeilen, nz));
      return kontrollenVon({
        korpus, signatur: signaturVon(korpus), schreibend: true, name: nom,
        geschwister: new Set(repo.methoden.map((x) => x.name)),
      });
    };
    // ① LA PORTE QUI EMPILE, avec une identite frappee a l'ecriture : I2, et
    //    surtout PAS `ohne` I0 (« une repetition remplace »).
    const empile = lis("empilen")["IDEMPOTENCE"];
    expect(empile.stand, "une porte qui empile derriere une parenthese se declare encore remplacante")
      .toBe("rot");
    expect(empile.grund, "l'identite est frappee a l'ecriture : le motif doit le dire").toBe("I2");
    // ② LE FAUX ROUGE SYMETRIQUE : une LECTURE defensive n'empile rien, et la
    //    porte qui remet la carte ENTIERE garde son `ohne` I0.
    const lu = lis("lesenUndSetzen")["IDEMPOTENCE"];
    expect(lu.stand, "un ensemble LU entre parentheses est pris pour un empilement : "
      + "c'est le faux rouge symetrique du faux `ohne` que cette regle corrige").toBe("ohne");
    expect(lu.grund, "et son motif reste celui du remplacement de la cle entiere").toBe("I0");
    // ③ 17.10 (train 4) — LA GARDE DE CONTENU MESUREE (didem-13 ② et ⑦) :
    //    la recherche au contenu entier PUIS le retour de la piece deja
    //    ecrite valent adresse — le rejeu sans clef retombe au meme endroit.
    const inhalt = lis("inhaltGeschuetzt")["IDEMPOTENCE"];
    expect(inhalt.stand, "la garde de contenu (gleicherInhalt = ….find() + if return) doit valoir adresse")
      .toBe("gruen");
    // ④ ET LE PIEGE : le MOT sans la RECHERCHE ne prouve rien — une porte qui
    //    pose `gleicherInhalt` sans relire le magasin empile toujours.
    const wort = lis("inhaltNurWort")["IDEMPOTENCE"];
    expect(wort.stand, "le mot gleicherInhalt sans .find() ne doit PAS verdir la porte").toBe("rot");
    expect(wort.grund).toBe("I2");
    // ⑤ 17.10 (train 4, seconde forme) — LA GARDE « SCHON » (Q-B1) : la
    //    relecture cherche LA PIECE puis sort sur sa presence avant l ajout.
    const schon = lis("schonGeschuetzt")["IDEMPOTENCE"];
    expect(schon.stand, "if (schon) return apres la relecture du magasin vaut adresse de rejeu")
      .toBe("gruen");
    // ⑥ ET SON PIEGE : le mot `schon` sans la RECHERCHE dans le magasin ne
    //    prouve rien — la porte empile toujours.
    const schonFaux = lis("schonOhneSuche")["IDEMPOTENCE"];
    expect(schonFaux.stand, "schon sans .find() sur le magasin ne doit PAS verdir la porte").toBe("rot");
    // ⑦ 17.10 — LA RECHERCHE PEUT S ETALER : `const schon = liste` puis
    //    `.filter(...)` puis `.find(...)` est la MEME instruction (c est la
    //    forme de material.nichtErhaltenMelden). L instrument la joint
    //    jusqu au point-virgule au lieu de lire la ligne seule.
    const mehrzeilig = lis("schonMehrzeilig")["IDEMPOTENCE"];
    expect(mehrzeilig.stand, "la garde schon etalee sur trois lignes vaut autant que sur une")
      .toBe("gruen");
    // ⑧ ET L EXCLUSION TIENT SUR L INSTRUCTION JOINTE : une recherche par
    //    clef d ENVOI (clientRequestId) reste une clef que l appelant peut
    //    omettre (didem-19), qu elle tienne sur une ligne ou trois.
    const mehrzeiligRuf = lis("schonMehrzeiligRuf")["IDEMPOTENCE"];
    expect(mehrzeiligRuf.stand, "une recherche etalee par clientRequestId ne doit PAS verdir la porte")
      .toBe("rot");
    // ⑨ 17.10 — L EMPILEMENT LOCAL : une porte qui pousse dans un tableau
    //    qui meurt avec l appel (inventaire de ZIP, rapport) et n ecrit
    //    AUCUN magasin de sa main rend ohne I3 — la lehre de S3 portee a ⑧.
    //    Le piege est le temoin ① : empiler PUIS poser par sSet reste rouge.
    const exportiert = lis("exportiert")["IDEMPOTENCE"];
    expect(exportiert.stand, "un push local sans aucune ecriture de magasin propre ne doit pas accuser")
      .toBe("ohne");
    expect(exportiert.grund).toBe("I3");
    // ⑩ 17.10 — LE TABLEAU-RAPPORT LOCAL : `const getan = []` nourrit le
    //    retour et le journal, jamais le magasin (l ecriture pose la carte
    //    entiere). Ses push ne sont pas une pile.
    const berichtet = lis("berichtet")["IDEMPOTENCE"];
    expect(berichtet.stand, "un tableau-rapport local ne doit pas accuser la porte d empiler")
      .toBe("ohne");
    expect(berichtet.grund).toBe("I0");
    // ⑪ ET SON PIEGE : une liste fraiche POSEE au magasin n est pas un
    //    rapport — devant le doute, la garde accuse.
    const gebaut = lis("berichtGebaut")["IDEMPOTENCE"];
    expect(gebaut.stand, "une liste fraiche ecrite par sSet garde son rouge").toBe("rot");
    // ⑫ 17.10 — LA GARDE DE VACUITE devant une remise a zero : « un tableau
    //    deja vide ne se vide pas deux fois ». Le rejeu n ecrit rien, pas
    //    meme sa ligne d audit.
    const geleert = lis("geleert")["IDEMPOTENCE"];
    expect(geleert.stand, "la sortie sur vacuite avant la remise a zero vaut garde de rejeu")
      .toBe("gruen");
    // ⑬ ET SON PIEGE : la meme remise a zero SANS la sortie double sa ligne
    //    d audit a chaque rejeu.
    const ohneWache = lis("geleertOhneWache")["IDEMPOTENCE"];
    expect(ohneWache.stand, "une remise a zero sans garde de vacuite doit rester accusee").toBe("rot");
    // ⑭ 17.10 (R1) — UNE BEREINIGUNG SUIT UN EVENEMENT : elle nettoie ce
    //    qu'une suppression a laisse (orphelins), elle ne cree rien qu'il
    //    faudrait reprendre. Le mot « bereinig » entre dans la famille
    //    nachlaufend de ⑪ et vaut R3, meme quand la porte empile son
    //    protokoll.
    const bereinigt = lis("altesBereinigen")["RÜCKWEG"];
    expect(bereinigt.stand, "une Bereinigung ne doit pas devoir de porte de retour").toBe("ohne");
    expect(bereinigt.grund).toBe("R3");
  });

  // ------------------------------------------------------------
  //  UNE GARDE D'EXISTENCE DEVANT UNE SUPPRESSION DURE (constat de L07,
  //  16.10, mesure par EXECUTION — il a envoye le second clic pour de vrai).
  //
  //  `zweiterKlickZustand` dit qu'une condition qui ne teste QUE la presence
  //  n'a rien mesure du premier clic. VRAI d'une transition de statut, FAUX
  //  d'une suppression DURE : quand le premier clic RETIRE la piece, l'absence
  //  EST ce qu'il a change. Trois conditions, et chacune a ete trouvee par une
  //  mesure, pas par un raisonnement :
  //    (a) la garde interroge la piece TROUVEE PAR LA CLEF, pas un parametre ;
  //    (b) le retrait est INCONDITIONNEL (pas de `else` qui repose a cote) ;
  //    (c) le retrait porte sur LA PIECE QUE LA GARDE A CHERCHEE.
  //  (c) manquait a ma premiere pose, et c'est mon propre diff des 7392
  //  cellules qui l'a trouvee : deux portes de `fahrgemeinschaft` passaient au
  //  vert en cherchant la FAHRGEMEINSCHAFT et en retirant la confirmation d'un
  //  MEMBRE — deux pieces differentes, et au second clic `mitfahrtAbsagen`
  //  re-ecrit son absage, son journal et sa cloche.
  // ------------------------------------------------------------
  it("GARDE — la suppression dure est une garde de second clic, et retirer AUTRE CHOSE ne l'est pas", () => {
    const TEMOIN = [
      'import { sGet, sSet } from "../../lib/storage.js";',
      'const KEY = "state:demo";',
      "const kv = {",
      // ① LA SUPPRESSION DURE : la garde cherche la piece, le retrait l'enleve.
      "  async hartLoeschen({ id, akteur }) {",
      "    const S = await sGet(KEY, { stuecke: [] });",
      "    const alt = (S.stuecke || []).find((x) => x.id === id);",
      "    if (!alt) return { id, schon: true };",
      "    await sSet(KEY, { ...S, stuecke: (S.stuecke || []).filter((x) => x.id !== id) });",
      '    await logEreignis({ domaene: "demo", akteur, ref: id });',
      "    return { id, geloescht: true };",
      "  },",
      // ② LA GARDE D'UNE PIECE, LE RETRAIT D'UNE AUTRE : au second clic la
      //    piece cherchee est TOUJOURS LA, et la porte rejoue son geste.
      "  async mitgliedAbsagen({ id, wer, grund, akteur }) {",
      "    const S = await sGet(KEY, { stuecke: [] });",
      "    const fg = (S.stuecke || []).find((x) => x.id === id);",
      "    if (!fg) return { id, fehlt: true };",
      "    const empfangen = { ...(fg.empfangen || {}) };",
      "    delete empfangen[wer];",
      "    const neu = { ...fg, empfangen, absagen: { ...(fg.absagen || {}),",
      "      [wer]: { grund, ts: new Date().toISOString() } } };",
      "    await sSet(KEY, { ...S, stuecke: (S.stuecke || []).map((x) => (x.id === id ? neu : x)) });",
      '    await logEreignis({ domaene: "demo", akteur, ref: id });',
      "    return neu;",
      "  },",
      // ③ UN PARAMETRE VALIDE, UN CHAMP EFFACE CONDITIONNELLEMENT : ni l'un ni
      //    l'autre ne dit quoi que ce soit d'un second clic.
      "  async feldSetzen({ id, schluessel, wert, akteur }) {",
      '    if (!id) throw new Error("Identitaet fehlt");',
      "    const S = await sGet(KEY, { karte: {} });",
      "    const neu = { ...(S.karte || {}) };",
      "    if (wert == null) delete neu[schluessel]; else neu[schluessel] = wert;",
      "    await sSet(KEY, { ...S, karte: neu });",
      '    await logEreignis({ domaene: "demo", akteur, ref: id });',
      "    return neu;",
      "  },",
      "};",
      "export const demoRepository = seriellesRepository(KEY, kv);",
      "",
    ].join("\n");
    const zeilen = TEMOIN.split("\n");
    const nz = nacktAlle(zeilen);
    const objekte = hilfsObjekte(zeilen, nz);
    const repo = repositoriesVon(TEMOIN, "src/modules/demo/repository.js")[0];
    expect(repo, "le temoin n'expose aucun repository").toBeTruthy();
    const lis = (nom) => {
      const me = repo.methoden.find((x) => x.name === nom);
      const korpus = korpusVon(me, zeilen, nz, objekte, hilfsFunktionen(zeilen, nz));
      return kontrollenVon({
        korpus, signatur: signaturVon(korpus), schreibend: true, name: nom,
        geschwister: new Set(repo.methoden.map((x) => x.name)),
      });
    };
    // LE TEMOIN POSITIF D'ABORD : sans lui, les deux refus ci-dessous
    // passeraient aussi sur un detecteur qui n'exempte RIEN.
    expect(
      lis("hartLoeschen")["DOUBLE CLICK"].stand,
      "une garde d'existence devant une suppression DURE est encore accusee : l'exemption ne "
      + "mesure rien (BUGS-947, constat de L07)",
    ).toBe("gruen");
    expect(
      lis("mitgliedAbsagen")["DOUBLE CLICK"].stand,
      "la porte cherche UNE piece et en retire UNE AUTRE : au second clic la piece cherchee est "
      + "toujours la et le geste se rejoue. L'exemption ne doit pas la couvrir — c'est la "
      + "condition (c), trouvee par le diff des 7392 cellules",
    ).not.toBe("gruen");
    expect(
      lis("feldSetzen")["DOUBLE CLICK"].stand,
      "une validation de PARAMETRE et un effacement CONDITIONNEL de champ sont pris pour une "
      + "suppression dure : conditions (a) et (b)",
    ).not.toBe("gruen");
  });

  it("GARDE — les deux portes que le banc mesurait empilantes portent desormais leur garde sans clef", () => {
    // EPINGLE PAR LA NATURE, jamais par un numero de ligne.
    // 17.10.2026 (train 4) — RETOURNEE par le chemin que cette clause
    // elle-meme avait trace : « si c'est le CORPS qui a change — une garde
    // INCONDITIONNELLE, pas une clef que l'appelant peut omettre — alors
    // mesurer, et seulement alors toucher a ceci ». Le corps a change :
    // anschlaege.erstellen porte la garde de contenu de la maison (forme
    // buero : egalite ENTIERE dans la minute, pieces a clef sautees), et
    // kanal.senden cherche son jumeau dans TOUT le fil (quatre secondes, au
    // contenu), plus seulement au dernier rang. didem-19 ① mesure le retour.
    for (const [porte, pourquoi] of [
      ["anschlaegeRepository.erstellen", "didem-19 ① mesure 1 annonce pour un clic sans clef"],
      ["kanalRepository.senden", "le jumeau se cherche au contenu dans tout le fil"],
    ]) {
      const t = TORE.find((x) => x.porte === porte);
      expect(t, `la porte ${porte} a disparu`).toBeTruthy();
      const c = t.kontrollen["IDEMPOTENCE"];
      expect(
        c.stand,
        `${porte} ⑧ (${pourquoi}) : la garde sans clef posee le 17.10 n'est plus reconnue. `
        + "Si le CORPS a reperdu sa garde inconditionnelle, c'est la porte qu'il faut reparer, "
        + "pas cette clause (RAPPORT-L15)",
      ).toBe("gruen");
    }
    // ET LE BANC DE LA MAISON QUI LE MESURE EXISTE TOUJOURS, cite par son TEXTE :
    // c'est lui qui tranche, pas mon motif.
    const didem = readFileSync(join(RACINE_PROJEKT,
      "src/__tests__/lauf4/didem-19-anschlag-deux-annonces.test.js"), "utf8");
    expect(didem, "le banc qui mesure l'envoi SANS CLEF a disparu ou change "
      + "de mot : c'est lui qui fonde le vert ci-dessus").toMatch(/sans clef[^\n]*annonce\(s\) pour un clic/);
  });

  // ------------------------------------------------------------
  //  16.10.2026 · BUGS-947 · L15 · JOSAN-V2-016 — AUCUN VERDICT DE DROIT NE
  //  S'APPUIE SUR UNE GARDE QUI NE COUVRE PAS SA PORTE.
  //
  //  Le defaut n'etait pas une regex trop courte : le registre portait la
  //  contradiction a UN CHAMP de distance — `ohneGarde: true` a cote de
  //  `GOOD ACTOR: gruen`, le vert cite par la declaration `wache:
  //  torWache(...)`. La regle est donc enoncee comme un INVARIANT du
  //  registre, pas comme une liste de deux portes : une porte qui arriverait
  //  demain avec la meme forme la fait rougir sans qu'on la nomme ici.
  //
  //  ET LA CLAUSE NE SERAIT RIEN SI ELLE NE MESURAIT RIEN : le second bloc
  //  verifie que l'invariant a bien de quoi mordre — au moins une porte
  //  marquee `ohneGarde` existe, et au moins une d'entre elles garde un vert
  //  de droit fonde sur son CORPS. Sans ce bloc, un jour ou le drapeau
  //  cesserait d'etre pose, la clause passerait au vert en ne regardant rien.
  // ------------------------------------------------------------
  it("GARDE — un vert de DROIT ne se fonde jamais sur une garde dont la porte est exclue", () => {
    const RECHTE = ["GOOD ACTOR", "WRONG ACTOR", "LIVE RIGHT REMOVED"];
    const fautes = [];
    let sansGarde = 0, vertsSurLeCorps = 0;
    for (const t of TORE) {
      if (!t.ohneGarde) continue;
      sansGarde++;
      for (const k of RECHTE) {
        const c = t.kontrollen[k];
        if (!c || c.stand !== "gruen") continue;
        if (/torWache\s*\(|^\s*wache\s*:/.test(c.beleg || "")) fautes.push(`${t.porte} · ${k}`);
        else vertsSurLeCorps++;
      }
    }
    expect(
      fautes,
      "des verts de droit cites par la declaration d'une garde qui ne couvre pas la porte "
      + `(elle est nommee dans nurLesen ou ohneWache) : ${fautes.join(" | ")}`,
    ).toEqual([]);
    // La clause MORD : il y a bien des portes sans garde, et le vert fonde sur
    // le corps reste possible — la regle n'a pas rougi en bloc.
    expect(sansGarde, "aucune porte n'est marquee ohneGarde : le drapeau a cesse d'etre pose, "
      + "et l'invariant ci-dessus ne regarde plus rien").toBeGreaterThan(0);
    expect(vertsSurLeCorps, "aucun vert de droit ne subsiste sur une porte sans garde : la regle "
      + "rougit en bloc au lieu de distinguer la garde de la preuve dans le corps").toBeGreaterThan(0);
  });
});

// ------------------------------------------------------------
//  ② LA MÉMOIRE — une porte qui perd un contrôle fait rougir la maison.
// ------------------------------------------------------------
describe("GATE SWEEP · la mémoire du fichier committé", () => {
  // ------------------------------------------------------------
  //  LA MEMOIRE A-T-ELLE ETE LUE ? (mesure de L12, 16.10)
  //
  //  `ALT = existsSync(ZIEL) ? JSON.parse(…) : null`, et `verlusteVon` rend
  //  `[]` des que `alt` est nul. Donc **un registre ABSENT se lit « aucune
  //  regression »** — la meme reponse que « rien n'a ete perdu », alors que
  //  c'est « je n'ai rien pu comparer ». Le silence est du cote du fichier
  //  MANQUANT : un fichier present mais en conflit non resolu fait JETER
  //  `JSON.parse`, ce qui est bruyant et donc sans danger.
  //
  //  Cette clause ne change aucun verdict : elle rend la comparaison AUDIBLE.
  //  Si quelqu'un efface le registre, elle echoue une fois — la clause
  //  d'ecriture le regenere dans la meme course, et la passe suivante est
  //  verte. Une fois, c'est exactement ce qu'il faut : le jour ou la memoire
  //  manque, personne ne doit lire un vert a la place d'un « je ne sais pas ».
  // ------------------------------------------------------------
  it("GARDE — la memoire a bien ETE LUE : un registre absent ne se lit pas « aucune regression »", () => {
    expect(
      existsSync(ZIEL),
      "src/diagnose/gate-sweep.json est absent : la garde des verts perdus ne compare RIEN et "
      + "rend « aucune regression ». Rejouer ce banc une seconde fois : la clause d'ecriture "
      + "vient de le regenerer",
    ).toBe(true);
    expect(ALT && Array.isArray(ALT.tore), "le registre ne porte pas de portes : rien a comparer")
      .toBe(true);
    expect(ALT.tore.length, "le registre est vide").toBeGreaterThan(0);
    // ET LA MEMOIRE PARLE BIEN DE CET ARBRE : un registre venu d'ailleurs
    // comparerait des portes qui n'existent pas ici, et ne perdrait jamais rien.
    const communes = ALT.tore.filter((a) => TORE.some((t) => t.porte === a.porte)).length;
    expect(
      communes,
      "aucune porte du registre ne se retrouve dans le balayage : la memoire ne decrit pas cet "
      + "arbre, et la garde des verts perdus ne peut rien perdre",
    ).toBeGreaterThan(0);
  });

  it("GARDE — aucune porte ne PERD un contrôle déjà vert", () => {
    // Quand la RÈGLE a changé, la garde se tait au lieu d'accuser : elle ne
    // compare que deux mesures faites avec le même mètre (voir KRITERIEN).
    if (!GLEICHE_REGEL) {
      expect(ALT === null || typeof ALT.kriterien === "string" || ALT.kriterien === undefined).toBe(true);
      return;
    }
    expect(RUECK, `régressions : ${RUECK.slice(0, 12).join(" | ")}`).toEqual([]);
  });

  it("GARDE — un changement de règle ne perd des verts QUE sur les contrôles dont la règle a changé", () => {
    // La déclaration ne s'auto-autorise pas : chaque contrôle nommé existe, et
    // le mot de son changement est DANS l'empreinte du moteur. Sans ce lien,
    // une ligne de banc suffirait a excuser n'importe quelle perte.
    for (const [k, d] of Object.entries(REGEL_GEAENDERT)) {
      expect(KONTROLLEN, `${k} n'est pas un contrôle de la maison`).toContain(k);
      expect(d.motif && d.motif.length, `${k} est déclaré changé sans motif`).toBeGreaterThan(30);
      expect(KRITERIEN.includes(JSON.stringify(d.wort)),
        `${k} se dit changé par « ${d.wort} », mot absent de l'empreinte du moteur`).toBe(true);
    }
    const unerklaert = unerklaerteVerluste(VERLUSTE, REGEL_GEAENDERT, GLEICHE_REGEL);
    expect(unerklaert.map((v) => v.text),
      "des verts perdus sur un contrôle dont la règle n'a PAS changé : "
      + "le code a bougé, ou l'instrument a cessé de regarder — "
      + unerklaert.slice(0, 12).map((v) => v.text).join(" | ")).toEqual([]);
  });

  it("GARDE — le détecteur voit une surveillance qui TOMBE, sur un témoin écrit ici", () => {
    // 16.10.2026 — la clause au-dessus est muette le jour où rien ne se perd,
    // et une clause muette ne prouve rien. On lui donne donc une MÉMOIRE
    // FABRIQUÉE : une porte bien vivante, dont le registre d'hier disait que
    // son CLOSED MONTH était vert. C'est exactement la forme du cas `ln`.
    const echt = TORE.find((t) => t.schreibend && t.kontrollen["CLOSED MONTH"].stand === "ohne");
    expect(echt, "aucune porte d'écriture sans objet sur CLOSED MONTH : le témoin n'est plus écrivable").toBeTruthy();
    const gedaechtnis = {
      kriterien: "la-regle-d-hier",
      tore: [{ porte: echt.porte, kontrollen: { "CLOSED MONTH": { stand: "gruen", zeile: 1, beleg: "témoin" } } }],
    };
    const v = verlusteVon(gedaechtnis, TORE);
    expect(v.map((x) => `${x.porte} · ${x.kontrolle}`)).toEqual([`${echt.porte} · CLOSED MONTH`]);
    expect(v[0].nachher, "la perte ne dit pas que l'instrument a CESSÉ de juger").toBe("ohne");
    // Règle changée ailleurs : la perte reste accusée, parce que CLOSED MONTH
    // n'est pas du voyage. C'est le cas `ln`, et il doit rougir.
    expect(unerklaerteVerluste(v, REGEL_GEAENDERT, false)).toHaveLength(1);
    // Règle changée SUR CE CONTRÔLE : la perte est portée, et elle passe.
    expect(unerklaerteVerluste(v, { "CLOSED MONTH": { wort: "monatSoeur", motif: "x" } }, false)).toEqual([]);
    // Et sous une règle INCHANGÉE, aucune déclaration n'excuse quoi que ce
    // soit : une déclaration oubliée ne devient pas un passe-droit.
    expect(unerklaerteVerluste(v, { "CLOSED MONTH": { wort: "monatSoeur", motif: "x" } }, true)).toHaveLength(1);
  });

  it("GARDE — LESEND_GEWORDEN : chaque porte declaree ne lit plus, a son motif et son banc ; une porte non declaree rougit", () => {
    for (const [porte, d] of Object.entries(LESEND_GEWORDEN)) {
      const t = TORE.find((x) => x.porte === porte);
      expect(t, `${porte} n'est plus une porte du balayage`).toBeTruthy();
      expect(t.schreibend, `${porte} est declaree lecture pure mais le balayage la voit ecrire`).toBe(false);
      expect(d.motif && d.motif.length, `${porte} sans motif`).toBeGreaterThan(30);
      const banc = readFileSync(join(RACINE_PROJEKT, d.banc), "utf8");
      expect(banc, `le banc de ${porte} ne porte pas sa preuve`).toContain(d.preuve);
    }
    // Le temoin : la meme porte, NON declaree, qui passe d'ecrivante a
    // lecture pure, est une perte.
    const echt = TORE.find((t) => !t.schreibend);
    const gedaechtnis = { tore: [{ porte: echt.porte, schreibend: true,
      kontrollen: { "GOOD ACTOR": { stand: "gruen", zeile: 1, beleg: "témoin" } } }] };
    expect(verlusteVon(gedaechtnis, TORE, {}).map((v) => v.porte)).toEqual([echt.porte]);
    expect(verlusteVon(gedaechtnis, TORE, { [echt.porte]: {} }), "declaree, elle sort").toEqual([]);
  });

  it("GARDE — MOTIF_FACULTATIF : la porte nommée écrit « ohne Angabe » et a son banc ; toute autre perte rougit", () => {
    for (const [porte, d] of Object.entries(MOTIF_FACULTATIF)) {
      expect(TORE.find((x) => x.porte === porte), `${porte} n'est plus une porte du balayage`).toBeTruthy();
      expect(d.motif && d.motif.length, `${porte} sans motif`).toBeGreaterThan(30);
      expect(methodenKoerper(d.datei, porte.split(".").pop()), `${porte} n'écrit plus le mot qui remplace le motif`).toContain(d.ersatz);
      expect(readFileSync(join(RACINE_PROJEKT, d.banc), "utf8"), `le banc de ${porte} ne porte pas sa preuve`).toContain(d.preuve);
    }
    // Le témoin : la même perte, non déclarée, est accusée ; déclarée, un autre contrôle de la même porte l'est toujours.
    const porte = Object.keys(MOTIF_FACULTATIF)[0], echt = TORE.find((t) => t.porte === porte);
    const alt = (k) => ({ tore: [{ porte, schreibend: true, kontrollen: { [k]: { stand: "gruen", zeile: 1, beleg: "témoin" } } }] });
    expect(verlusteVon(alt("MISSING REASON"), TORE, {}, {}).map((v) => v.kontrolle)).toEqual(["MISSING REASON"]);
    expect(verlusteVon(alt("MISSING REASON"), TORE)).toEqual([]);
    expect(echt.kontrollen["CLOSED MONTH"].stand).toBe("ohne");
    expect(verlusteVon(alt("CLOSED MONTH"), TORE).map((v) => v.kontrolle)).toEqual(["CLOSED MONTH"]);
  });

  it("GARDE — VERT_HERITE retiré : la cloche de la voisine ne peint plus anlegen ni nachtragErfassen", () => {
    // 04.11.2026 · AUD-GATE-SWEEP — la preuve que l'exception est devenue
    // inutile, mesurée et non crue : sous la mesure juste, ni la porte ni la
    // mémoire ne portent ce vert, et la cloche citée vit bien chez la voisine.
    const beleg = 'melde({ an: "dispo:teamleiter", typ: "machbarkeit_angenommen", prioritaet: "wichtig",';
    const datei = "src/modules/projekte/repository.js";
    const nachbar = methodenKoerper(datei, "varianteAnnehmen");
    expect(nachbar && nachbar.includes(beleg.slice(0, 60)), "la cloche témoin a quitté varianteAnnehmen").toBe(true);
    for (const porte of ["projekteRepository.anlegen", "projekteRepository.nachtragErfassen"]) {
      const eigen = methodenKoerper(datei, porte.split(".").pop());
      expect(eigen && !eigen.includes(beleg.slice(0, 60)), `${porte} porte la cloche dans son corps`).toBe(true);
      const t = TORE.find((x) => x.porte === porte);
      expect(t, porte).toBeTruthy();
      const n = t.kontrollen.NOTIFICATION;
      expect(n.stand === "gruen" && String(n.beleg || "").includes("machbarkeit_angenommen"),
        `${porte} : la mesure prête encore la cloche de la voisine`).toBe(false);
    }
    // Le témoin de l'instrument : une constante d'une ligne s'arrête à sa ligne.
    const z = ["const frischGeschrieben = (k) => istFrisch(k);", "export const repo = {", "  async a() {", "    melde({});", "  },", "};"];
    const h = hilfsFunktionen(z, z);
    expect(h.get("frischGeschrieben"), "la constante d'une ligne emprunte le corps qui la suit").toEqual({ zeile: 1, bis: 1 });
  });

  it("le registre est écrit dans src/diagnose/gate-sweep.json, pour l'écran du Master", () => {
    // Une régression ne se réécrit JAMAIS : le fichier est la mémoire, et
    // une mémoire qui s'aligne sur la faute ne garde plus rien.
    expect(RUECK).toEqual([]);
    // …et sous une règle neuve, on n'écrit pas davantage une perte que
    // personne n'a portée : sinon la mémoire avalerait la chute.
    expect(unerklaerteVerluste(VERLUSTE, REGEL_GEAENDERT, GLEICHE_REGEL).map((v) => v.text)).toEqual([]);
    const neu = {
      erzeugtAm: new Date().toISOString(),
      quelle: "src/__tests__/gate-sweep.test.js",
      cahier: "docs/AUTOPILOT/VT2609/CAHIER-V10-14-TAGE.md §16, bloc BF",
      kriterien: KRITERIEN,
      // 16.10.2026 (L15) — QUELS CONTROLES ONT CHANGE DE REGLE, et ce qui a
      // ete perdu en les changeant. Une empreinte dit QUE la regle a bouge ;
      // elle ne dit pas OU, et un lecteur du diff ne peut donc pas savoir si
      // un « ohne » neuf est un sujet devenu hors sujet ou une surveillance
      // qui est tombee. Ces deux champs le disent.
      regelGeaendert: Object.fromEntries(
        Object.entries(REGEL_GEAENDERT).map(([k, d]) => [k, { wort: d.wort, motif: d.motif }])),
      verlusteDieserMessung: VERLUSTE.map((v) => ({
        porte: v.porte, kontrolle: v.kontrolle, nachher: v.nachher,
        wort: (REGEL_GEAENDERT[v.kontrolle] || {}).wort || "",
      })),
      gruende: GRUENDE,
      kontrollen: KONTROLLEN,
      summe: SUMME,
      // Wortlaut 541 : ce que les colonnes veulent dire, ce qu'elles comptent, d'où elles viennent.
      spalten: SPALTEN_GATE,
      summeSpalten: SPALTEN.summe,
      // 07.11.2026 (K12) : pourquoi chaque « nicht gespielt » ne l'est pas, par motif dérivé.
      summeWarumSpalten: SPALTEN.summeWarum,
      quellenLauf4: SPALTEN.quellen,
      // 13.10.2026 — ce qui est hors registre se compte et se NOMME ici :
      // une mesure qui ne se pose nulle part ne doit pas pour autant
      // disparaitre. L'ecran du Master la montre.
      ausserRegister: SPALTEN.summeAusserRegister,
      // 13.10.2026 — d'ou vient ce qu'on lit : le lecteur, SON empreinte, la
      // fenetre lue et ce qui a ete lu. Relire sur la tete du moment ne suffit
      // pas si le producteur relisait plus vieux.
      herkunft: herkunftVon(BEWEISE),
      tore: SPALTEN.tore,
    };
    // L'horodatage ne change que si le CONTENU change : sinon chaque course
    // salirait le dépôt d'un fichier « modifié » qui dit la même chose.
    const sansDatum = (o) => JSON.stringify({ ...o, erzeugtAm: null });
    if (ALT && sansDatum(ALT) === sansDatum(neu)) return expect(ALT.tore.length).toBe(TORE.length);
    const AUS = artefaktZiel(ZIEL);   // 28.10.2026 : fichier suivi seulement avec ERZEUGEN=1
    mkdirSync(dirname(AUS), { recursive: true });
    writeFileSync(AUS, alsJson(neu, ["tore"]), "utf8");
    expect(JSON.parse(readFileSync(AUS, "utf8")).tore.length).toBe(TORE.length);
  });
});

// ------------------------------------------------------------
//  ③ CE QUE LE BALAYAGE DIT DE LA MAISON, AUJOURD'HUI.
// ------------------------------------------------------------
describe("GATE SWEEP · ce que la maison montre", () => {
  it("le compte des portes est rendu tel qu'il est, jamais arrondi sur le cahier", () => {
    // Le cahier écrit « 604 » (bloc BF). Ce banc ne s'y aligne pas : il rend
    // le nombre MESURÉ sur la surface exportée. L'écart est expliqué dans le
    // rapport de mission, pas maquillé ici.
    expect(SUMME.portes).toBe(TORE.length);
    expect(SUMME.portes).toBeGreaterThan(400);
    // 25.12.2026 : 807 portes mesurées (borne 800 du début dépassée par les portes ouvertes depuis le 24.12.).
    // La borne ne garde que contre un balayage devenu fou ; la mémoire, porte par porte, est gate-sweep.json.
    expect(SUMME.portes).toBeLessThan(1000);
  });

  it("les portes de lecture pure ne portent aucun rouge : rien ne leur est demandé", () => {
    const faux = TORE.filter((t) => !t.schreibend)
      .filter((t) => KONTROLLEN.some((k) => t.kontrollen[k].stand === "rot"));
    expect(faux.map((t) => t.porte), "une lecture accusée d'un manque d'écriture").toEqual([]);
  });

  it("les portes qui écrivent sont la grande majorité, et chacune a son module et sa ligne", () => {
    const schreibend = TORE.filter((t) => t.schreibend);
    expect(schreibend.length).toBeGreaterThan(TORE.length / 2);
    for (const t of TORE.slice(0, 50)) {
      expect(t.datei, `${t.porte} sans fichier`).toMatch(/^src\//);
      expect(t.zeile, `${t.porte} sans ligne`).toBeGreaterThan(0);
      expect(t.modul, `${t.porte} sans module`).toBeTruthy();
    }
  });
});

// ------------------------------------------------------------
//  ④ WORTLAUT 541 — LES COLONNES BANC ET ÉCRAN, À CÔTÉ DU CODE.
// ------------------------------------------------------------
describe("GATE SWEEP · les colonnes banc et écran du LAUF 4 (Wortlaut 541)", () => {
  it("chaque contrôle de chaque porte porte ses trois colonnes, chacune dans un état connu", () => {
    const mauvais = [];
    for (const t of SPALTEN.tore) for (const k of KONTROLLEN) {
      const c = t.kontrollen[k];
      if (!c || !["gruen", "rot", "ohne"].includes(c.stand)) mauvais.push(`${t.porte} · ${k} · code`);
      for (const s of SEITEN) if (!c || !c[s] || !STAENDE.includes(c[s].stand)) mauvais.push(`${t.porte} · ${k} · ${s}`);
    }
    expect(mauvais, mauvais.slice(0, 10).join(", ")).toEqual([]);
    for (const s of SEITEN) {
      const z = SPALTEN.summe[s];
      expect(z.pass + z.fail + z.blockiert + z.ohneObjekt + z.nichtGespielt, `le compte de la colonne ${s}`).toBe(TORE.length * KONTROLLEN.length);
    }
  });

  it("la colonne CODE est le balayage d'aujourd'hui, inchangé par les deux autres", () => {
    const parPorte = new Map(TORE.map((t) => [t.porte, t]));
    const veraendert = [];
    for (const t of SPALTEN.tore) for (const k of KONTROLLEN) {
      const { banc, ecran, ...code } = t.kontrollen[k];
      if (JSON.stringify(code) !== JSON.stringify(parPorte.get(t.porte).kontrollen[k])) veraendert.push(`${t.porte} · ${k}`);
      expect(banc).toBeTruthy();
      expect(ecran).toBeTruthy();
    }
    expect(veraendert).toEqual([]);
    expect(SPALTEN.tore.map((t) => t.porte)).toEqual(TORE.map((t) => t.porte));
  });

  it("un vert du banc ou de l'écran cite son geste, son fichier et sa ligne, et la ligne porte bien ce geste", () => {
    const faux = [];
    for (const t of SPALTEN.tore) for (const k of KONTROLLEN) for (const s of SEITEN) {
      const c = t.kontrollen[k][s];
      if (c.stand !== PASS) continue;
      if (!gruenMitBeweis(c)) { faux.push(`${t.porte} · ${k} · ${s} : vert sans preuve`); continue; }
      expect(c.beweis.datei, "le fichier de preuve porte le nom de son côté").toMatch(DATEI_MUSTER[s]);
      // La MÊME vérification, sur le même octet du même fichier ; chaque
      // fichier n'est lu qu'une fois (register-spalten.mjs, bloc du 13.10).
      if (!beweisTraegtSeinGeste(c.beweis)) faux.push(`${t.porte} · ${k} · ${s} : ${c.beweis.datei}:${c.beweis.zeile} ne porte pas ${c.beweis.geste}`);
    }
    expect(faux, faux.slice(0, 10).join(" | ")).toEqual([]);
  }, 120000);   // train 5 : relit chaque preuve du LAUF 4 à sa ligne, > 20 s sous la suite

  it("GARDE — vérifier un vert ne RELIT pas son fichier : le coût suit les fichiers, pas les cellules", () => {
    // 13.10.2026, K12 — LE DÉFAUT QUE CE GARDE EMPÊCHE DE ROUVRIR. L'essai
    // ci-dessus relisait le fichier de preuve ENTIER à chaque cellule PASS :
    // 2 099 cellules pour 21 fichiers, 2,18 Go lus, 11 386 ms, à 8,6 s d'un
    // plafond qui NE MONTE PAS. Le coût grandissait avec chaque jour joué du
    // LAUF 4, donc le banc serait tombé de lui-même, et un timeout n'est pas
    // un vert. La primitive lit chaque fichier une fois ; ce garde le MESURE,
    // parce qu'une famille close sans garde se rouvre en silence.
    const dateien = BEWEISE.banc.dateien;
    expect(dateien.length, "aucun fichier de preuve au banc : ce garde ne mesurerait rien").toBeGreaterThan(0);
    beweisZeilenCacheLeeren();
    const demandes = 400;
    for (let i = 0; i < demandes; i += 1) beweisZeilen(dateien[i % dateien.length]);
    const attendu = Math.min(demandes, dateien.length);
    expect(beweisZeilenEntfaltungen(),
      `${demandes} demandes sur ${attendu} fichiers : le contenu est DÉPLIÉ à chaque demande`).toBe(attendu);
    // 15.10.2026 — LE COMPTE QUE CETTE GARDE MESURE A CHANGÉ DE NOM AVEC LA
    // CLEF. Les octets sont désormais relus à CHAQUE demande (12,1 ms pour les
    // 29 fichiers de preuve, 11,6 Mo) parce que la clef porte sur le CONTENU ;
    // ce que le cache économise est le DÉCODAGE utf8 + le découpage (216,8 +
    // 6,7 ms), soit dix-huit fois plus. La garde mesure donc l'économie
    // réelle, et le prix assumé est dans une assertion, pas un commentaire.
    expect(beweisZeilenLesungen(),
      "les octets sont lus à chaque demande : c'est le prix d'une clef qui porte sur le contenu").toBe(demandes);

    // ET LE CACHE NE SERT JAMAIS UNE MESURE PÉRIMÉE : un fichier qui change
    // en cours de course est relu. Sans cette moitié, l'économie ci-dessus
    // deviendrait un mensonge dès qu'un lot écrit une preuve pendant la course.
    const bac = mkdtempSync(join(tmpdir(), "k12-preuve-"));
    const nom = "BEWEIS-BANC-2026-11-26.jsonl";
    writeFileSync(join(bac, nom), JSON.stringify({ id: "avant" }) + "\n");
    expect(idDerZeile(beweisZeilen(nom, { dir: bac })[0])).toBe("avant");
    writeFileSync(join(bac, nom), JSON.stringify({ id: "apres" }) + "\n");
    expect(idDerZeile(beweisZeilen(nom, { dir: bac })[0]), "le cache sert une mesure périmée").toBe("apres");

    // 15.10.2026 (mesure du boss sur NTFS, reproduite par la coordination) —
    // LA COLLISION EST FORCÉE, PAS ESPÉRÉE. L'ancienne clef était
    // `taille \u0000 mtimeMs` : deux écritures de MÊME TAILLE dans la MÊME
    // milliseconde rendaient une marque identique et le cache servait une
    // mesure périmée. Le rouge était INTERMITTENT — 19 collisions sur 20 chez
    // le boss, 4 sur 20 chez la coordination, un facteur cinq — donc un rejeu
    // vert n'aurait rien prouvé. Ici la date est REPOSÉE À L'IDENTIQUE après
    // chaque écriture (`utimesSync`) et les deux contenus font le même nombre
    // d'octets : la marque de l'ancienne clef est alors identique PAR
    // CONSTRUCTION, sur tout système de fichiers, à chaque tour. Une garde qui
    // dépend de la granularité de l'horloge n'est pas une garde.
    const fest = new Date(1763000000000);
    const paar = [JSON.stringify({ id: "aaaaa" }) + "\n", JSON.stringify({ id: "bbbbb" }) + "\n"];
    expect(paar[0].length, "les deux contenus doivent faire la MÊME taille, sinon rien n'est forcé")
      .toBe(paar[1].length);
    for (let tour = 0; tour < 25; tour += 1) {
      const attenduTour = tour % 2 === 0 ? "aaaaa" : "bbbbb";
      writeFileSync(join(bac, nom), paar[tour % 2]);
      utimesSync(join(bac, nom), fest, fest);
      const stt = statSync(join(bac, nom));
      expect(`${stt.size}\u0000${stt.mtimeMs}`,
        `tour ${tour} : la collision n'est pas forcée, l'épreuve ne prouverait rien`)
        .toBe(`${paar[0].length}\u0000${fest.getTime()}`);
      expect(idDerZeile(beweisZeilen(nom, { dir: bac })[0]),
        `tour ${tour} : le cache sert une mesure périmée sous une marque de stat IDENTIQUE`)
        .toBe(attenduTour);
    }
    rmSync(bac, { recursive: true, force: true });
  });

  it("une absence d'appelant n'est jamais conclue d'un NOM : l'alias d'import est cherché", () => {
    // 13.10.2026 (trouvaille de la session S2, mesurée ici) — UN MAGASIN PEUT
    // ÊTRE ÉTALÉ DANS UN AUTRE, et alors les appelants écrivent l'ALIAS.
    //
    // `src/modules/datencenter/registerRepository.js:560-562` étale deux
    // magasins entiers : `{ ...dokumentregisterRepository,
    // ...dokumentregisterZeigerRepository }`. Un appelant écrit donc
    // `registerRepository.zeigerSetzen(`, et une recherche sur le nom RÉEL de
    // la porte ne trouvait RIEN : 12 portes du registre étaient dans ce cas.
    // La tolérance W0 d'une porte déclarée sans garde exige un appelant réel ;
    // sans l'alias, elle la refuse pour une absence qui n'existe pas.
    //
    // MESURÉ le jour du correctif : résoudre l'alias ne change AUCUN contrôle
    // du registre d'aujourd'hui (ces douze portes sont gardées à l'export et
    // n'avaient pas besoin de la tolérance). Le piège était donc latent, et ce
    // banc est là pour qu'il ne se rouvre pas en silence : ce que le crible
    // conclut d'un nom, il le conclut faux sur tout module aliasé.
    const rufer = ruferVon(SRC);
    const alias = "registerRepository.zeigerSetzen";
    const echt = "dokumentregisterZeigerRepository.zeigerSetzen";
    const sousAlias = rufer.get(alias);
    expect(sousAlias && sousAlias.size, `aucun appelant sous l'alias « ${alias} » : la source a changé, relire ce banc`).toBeGreaterThan(0);
    const sousNom = rufer.get(echt);
    expect(sousNom && sousNom.size, `« ${echt} » n'a aucun appelant sous son vrai nom : l'alias n'est plus cherché`).toBeGreaterThan(0);
    // Et les deux listes disent les MÊMES fichiers : c'est le même appel.
    expect([...sousNom].sort()).toEqual([...sousAlias].sort());
  });

  it("aucune preuve du LAUF 4 ne nomme une porte ou un contrôle inconnus : rien ne se perd en silence", () => {
    // Une porte hors registre mais SIGNEE dans TORE-AUSSER-REGISTER.json n'est
    // pas perdue en silence : la liste d'exclusions est son acte (12.10). Tout
    // le reste, un controle inconnu en tete, reste un rouge.
    //
    // 13.10.2026, MESURE QUI A CHANGE CETTE REGLE. Sur le rejeu de K2 (6 773
    // lignes), 419 lignes nomment une porte absente du registre, sur 40 noms
    // dont 39 etaient deja signes. La signature les excusait TOUTES ; or onze
    // d'entre elles portaient une REPONSE DE L'APP (4 PASS et 7 FAIL) sur huit
    // portes que le registre n'a pas. Quatre verts et sept rouges reellement
    // joues ne se voyaient donc nulle part : la signature rendait le nom
    // legitime et laissait tomber la mesure, ce que ce banc existe justement
    // pour empecher.
    //
    // Quatre regles, donc, la ou il n'y en avait qu'une :
    //   ① tout ce qui est hors registre est COMPTE et NOMME dans la tete du
    //      registre, que son nom soit signe ou non ;
    //   ② une REPONSE DE L'APP portee par un nom hors registre est un rouge
    //      DUR : aucune signature ne couvre la perte d'une mesure ;
    //   ③ un NOM NOUVEAU reste un rouge, signe ou bloque : c'est le
    //      declencheur que la coordination s'est donne, et il reste entier ;
    //   ④ une valeur qui n'est pas un nom de porte ne se signe pas ; elle est
    //      nommee dans le registre avec le motif que le joueur a ecrit, et
    //      rapportee a qui l'a produite. Signer « logEreignis
    //      (src/lib/verlauf.js) » comme une porte ecrirait la faute deux fois
    //      au lieu de la corriger.
    const AUSSER = JSON.parse(readFileSync(join(LAUF4_DIR, "TORE-AUSSER-REGISTER.json"), "utf8"));
    const gezeichnet = new Set(AUSSER.tore.map((t) => t.tor));
    for (const s of SEITEN) {
      const liste = SPALTEN.ausserRegister[s];
      // ① aucune ligne hors registre n'echappe au compte : les phrases du banc
      //    et les objets du registre disent la MEME chose, ligne pour ligne.
      const phrases = SPALTEN.verwaist[s].filter((v) => /porte inconnue|ce n'est pas un nom de porte/.test(v));
      expect(liste.length, `${s} : ${phrases.length} phrase(s) hors registre pour ${liste.length} ligne(s) comptée(s)`).toBe(phrases.length);
      const summe = SPALTEN.summeAusserRegister[s];
      expect(summe.zeilen).toBe(liste.length);
      expect(summe.mitVerdikt + summe.blockiert + summe.nichtGespielt).toBe(liste.length);
      // ② une REPONSE DE L'APP portee par une porte hors registre ne se pose
      //    dans aucune cellule : elle doit donc etre NOMMEE dans la tete du
      //    registre, avec sa porte, son fichier et sa ligne, et son nom doit
      //    etre signe. Mesure du 13.10 : onze lignes (4 PASS, 7 FAIL) sur huit
      //    portes. Le rouge dur serait injuste ici — il exigerait huit portes
      //    neuves dans l'app pour une faute qui n'est pas la sienne — mais le
      //    SILENCE serait pire : c'est la visibilite qui est exigee, et elle
      //    se verifie, nom par nom.
      const perdu = liste.filter((x) => x.stand === PASS || x.stand === FAIL);
      for (const x of perdu) {
        expect(x.name, "une réponse perdue sans sa porte").toBeTruthy();
        expect(x.datei, `${x.name} : une réponse perdue sans son fichier`).toMatch(DATEI_MUSTER[s]);
        expect(Number.isInteger(x.zeile) && x.zeile > 0, `${x.name} : une réponse perdue sans sa ligne`).toBe(true);
        expect(gezeichnet.has(x.name), `${x.name} : une réponse de l'app sur une porte hors registre NON signée`).toBe(true);
        const n = summe.namen.find((y) => y.name === x.name);
        expect(n && n.mitVerdikt > 0, `${x.name} : la tête du registre ne dit pas qu'une réponse y a été jouée`).toBe(true);
      }
      expect(summe.mitVerdikt, `${s} : le compte des réponses perdues`).toBe(perdu.length);
      // ③ un nom de porte nouveau : rouge jusqu'a sa signature.
      const neu = [...new Set(liste.filter((x) => x.istName && !gezeichnet.has(x.name)).map((x) => x.name))];
      expect(neu, `${s} : porte(s) hors registre non signée(s) : ${neu.join(" | ")}`).toEqual([]);
      // ④ une valeur qui n'est pas un nom n'est jamais signee, et jamais verte.
      for (const x of liste.filter((y) => !y.istName)) {
        expect(gezeichnet.has(x.name), `une valeur qui n'est pas un nom de porte est signée : « ${x.name} »`).toBe(false);
        expect(x.grund, `${x.datei}:${x.zeile} : « ${x.name} » sans le motif de son joueur`).toBeTruthy();
      }
      // Le reste des phrases (controle inconnu, empreinte perimee) reste rouge.
      const andere = SPALTEN.verwaist[s].filter((v) => !/porte inconnue|ce n'est pas un nom de porte/.test(v));
      expect(andere, `${s} : ${andere.slice(0, 6).join(" | ")}`).toEqual([]);
    }
  });

  it("un refus du monde n'est pas un rouge de l'app : BLOCKED porte son motif, et sans motif il reste rouge", () => {
    // Mesure du 13.10 sur le rejeu de K2 : des 13 343 cibles de controle que
    // les preuves posent, 6 115 (45,8 %) ne sont PAS une reponse de l'app —
    // 4 065 NICHT_SPIELBAR, 1 826 MONDE, 224 FEHLER (le banc a leve). Les
    // compter en rouge accusait l'app de ce que le monde n'avait pas seme et
    // noyait les vrais rouges : 901 rouges mesures contre 3 938 annonces.
    for (const s of SEITEN) {
      const zellen = SPALTEN.tore.flatMap((t) => KONTROLLEN.map((k) => ({ t, k, c: t.kontrollen[k][s] })));
      const bloque = zellen.filter((x) => x.c.stand === BLOCKED);
      expect(SPALTEN.summe[s].blockiert).toBe(bloque.length);
      for (const x of bloque) {
        // Un BLOCKED sans motif reste rouge : c'est la regle de l'audit M6, et
        // elle vaut pour les deux registres.
        expect(x.c.beweis && x.c.beweis.grund, `${x.t.porte} · ${x.k} · ${s} : un bloqué sans motif`).toBeTruthy();
        expect(x.c.beweis.datei, `${x.t.porte} · ${x.k} · ${s} : un bloqué sans son fichier`).toMatch(DATEI_MUSTER[s]);
      }
      // Un vrai rouge ne se cache jamais derriere un bloque : une cellule
      // rouge cite un statut, et ce statut n'est pas un motif de blocage.
      for (const x of zellen.filter((y) => y.c.stand === FAIL).slice(0, 200)) {
        expect(x.c.beweis, `${x.t.porte} · ${x.k} · ${s} : un rouge sans preuve`).toBeTruthy();
      }
    }
  });

  it("GARDE — une dette ouverte sur les verts interdit de citer un compte de verts, et chaque dette porte son motif", () => {
    // 15.10.2026, consigne de la coordination : « AUCUNE PORTE DE PHASE NE SE
    // DÉCLARE VERTE TANT QUE CES LIGNES NE SONT PAS CORRIGÉES OU MARQUÉES », et
    // « un vert faux dans un chiffre est pire qu'un trou dans le chiffre ».
    //
    // Ce banc rend cette consigne MÉCANIQUE au lieu de la laisser à la
    // mémoire d'un lecteur : tant qu'une dette est ouverte, la tête du
    // registre porte `gruenZitierbar: false`, et chaque dette doit porter de
    // quoi être jugée — son motif, sa date, son propriétaire, et ce qui la
    // refermerait. Une dette sans motif serait un trou sans explication, donc
    // le pire des deux mondes.
    expect(VERTS_EN_DOUTE.length, "plus aucune dette déclarée : relire les mesures avant de les supprimer").toBeGreaterThan(0);
    for (const d of VERTS_EN_DOUTE) {
      expect(d.id, "une dette sans nom").toBeTruthy();
      expect(d.grund, `${d.id} : une dette sans motif`).toBeTruthy();
      expect(d.datum, `${d.id} : une dette sans date`).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(d.besitzer, `${d.id} : une dette sans propriétaire ne se referme jamais`).toBeTruthy();
      expect(d.aufloesung, `${d.id} : une dette sans ce qui la refermerait`).toBeTruthy();
    }
    // Le mécanisme est CÂBLÉ, pas décoratif : le drapeau suit les dettes.
    const offen = VERTS_EN_DOUTE.filter((d) => d.offen).map((d) => d.id);
    expect(SPALTEN.vertsEnDoute.offen).toEqual(offen);
    expect(SPALTEN.vertsEnDoute.gruenZitierbar,
      `dettes ouvertes (${offen.join(", ")}) et pourtant les verts se citent`).toBe(offen.length === 0);
    // Et le compte des cellules mises en doute est MONTRÉ, pour que personne
    // n'ait à le deviner — quand la portée est bornée par des portes.
    for (const p of SPALTEN.vertsEnDoute.proDette) {
      const d = VERTS_EN_DOUTE.find((x) => x.id === p.id);
      if (d.tore) expect(p.zellen, `${p.id} : la portée est bornée mais rien n'est compté`).toBeGreaterThanOrEqual(0);
      else expect(p.hinweis, `${p.id} : portée non bornée et non expliquée`).toBeTruthy();
    }
    // 15.10.2026 — UNE TRANSITION ANNONCÉE DOIT ÊTRE DANS LE REGISTRE, PAS
    // SEULEMENT DANS MA SOURCE.
    //
    //  POURQUOI CETTE GARDE EXISTE. Le correctif ③ de K2 fera tomber 84 verts
    //  en abstentions motivées au prochain rejeu. Qui comparera les deux
    //  rejeux SANS la cause conclura à une régression — la maison a payé
    //  quatre fois cette nuit un chiffre lu sans sa cause. La phrase ne vaut
    //  donc que si elle voyage AVEC le registre, parce que ce lecteur-là
    //  n'ouvre pas `register-spalten.mjs`.
    //
    //  ET UNE DETTE NE SE FERME PAS SUR UNE ANNONCE. Tant que le socle que je
    //  lis ne porte pas le correctif, la dette reste `offen` : basculer sur
    //  une annonce déclarerait citables des verts produits AVANT lui.
    for (const d of VERTS_EN_DOUTE) {
      if (!d.korrektivGemeldet) continue;
      const p = SPALTEN.vertsEnDoute.proDette.find((x) => x.id === d.id);
      expect(p && p.korrektivGemeldet,
        `${d.id} : un correctif est annoncé en amont et le registre ne le dit pas`).toBeTruthy();
      expect(d.korrektivGemeldet.von, `${d.id} : un correctif annoncé sans sa source`).toBeTruthy();
      expect(d.korrektivGemeldet.am, `${d.id} : un correctif annoncé sans sa date`).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      // 15.10.2026 — CETTE CLAUSE NE VAUT QUE POUR UNE DETTE SANS BASCULE
      // MESURÉE, et c'est mon propre succès qui l'a bornée. MESURÉ ICI :
      // RELEVE-SANS-LE-RENDU annonce un correctif et n'a PAS de bloc
      // `bascule` — c'est cette clause, et elle seule, qui l'empêche de se
      // fermer sur une annonce. GRUEN-OHNE-GELESENE-SCHRIFT, elle, EN a un :
      // son `offen` n'est plus une déclaration mais la DÉRIVATION des deux
      // jambes, et ⑳ bis la juge sur la paire mesurée. Garder `toBe(true)`
      // ici l'exigerait ouverte même quand les deux jambes sont remplies :
      // deux clauses qui ne peuvent plus être vraies ensemble dès que la
      // dérivation réussit, dont l'une SUPPOSE et l'autre MESURE. On garde
      // celle qui mesure, et on ne retire rien à celles qui n'ont pas de
      // quoi être mesurées.
      if (!d.korrektivGemeldet.bascule) {
        expect(d.offen,
          `${d.id} : fermée sur une ANNONCE et sans bascule mesurée — le correctif doit être dans le socle lu, et un rejeu l'avoir produit`).toBe(true);
      }
      if (d.uebergang) {
        expect(p.uebergang && p.uebergang.satz,
          `${d.id} : la transition ne voyage pas avec le registre`).toBeTruthy();
        expect(p.uebergang.satz,
          `${d.id} : une transition qui ne dit pas que c'est un PROGRÈS se lira comme une rechute`).toMatch(/PROGRÈS/);
      }
    }
  });

  it("⑳ GARDE — la famille de l'enveloppe EST la dérivation, et la garde prouve qu'elle RÉPOND à ses entrées", async () => {
    // 15.10.2026 — CETTE GARDE A CHANGÉ DE TRAVAIL, ET C'EST LE VERDICT A2
    // `8c066f5df` QUI ME L'A FAIT VOIR. K2 M'AVAIT PRÉVENUE AVANT DE LIVRER.
    //
    //  AVANT : le registre portait une liste écrite à la main et cette garde
    //  redérivait pour la comparer. Un cran de trop — le littéral restait ce
    //  que les LECTEURS du registre lisent, et la garde ne faisait que crier
    //  après coup. Le nom de cette garde disait « une liste écrite à la main
    //  ne décide de rien » PENDANT QUE la liste décidait.
    //
    //  MAINTENANT : `dette.tore` EST la dérivation (`einzelparameterTore`).
    //  Comparer la dérivation à elle-même ne prouverait rien, alors cette
    //  garde prouve autre chose, et de plus fort : que la valeur RÉPOND À SES
    //  ENTRÉES. Une constante déguisée en dérivation passerait l'ancienne
    //  garde et échoue celle-ci.
    const { FAKTEN } = await import(join(RACINE_PROJEKT, "scripts", "v10", "lauf4", "kontrollen.mjs"));
    const dette = VERTS_EN_DOUTE.find((d) => d.id === "EINZELPARAMETER-HUELLE");
    expect(dette, "la dette EINZELPARAMETER-HUELLE a disparu").toBeTruthy();
    expect(dette.herleitung, "une liste sans la commande qui la refait").toBeTruthy();

    // ① CE QU'ELLE REND AUJOURD'HUI, et chaque membre revérifié sur SES DEUX
    //    jambes depuis les sources — pas depuis le registre.
    // 05.11.2026 — UNE FAMILLE VIDE EST ADMISE, MAIS SEULEMENT MESURÉE.
    //  Sur les preuves de la course 9 la dérivation rend [] : la dernière
    //  porte exposée (`psaBestellungLiefern`, objet ×3 avant) est rejouée en
    //  adaptateur. La dette est alors SOLDÉE — `offen` le suit — et ce qui
    //  empêche ce vide d'être une panne, c'est ③ plus bas : une porte de
    //  forme A injectée en mode objet DOIT faire réapparaître la famille.
    const famille = dette.tore;
    expect(Array.isArray(famille),
      "la dérivation ne rend plus de famille : FAKTEN ou le balayage manquent, la dette n'a plus de portée mesurée").toBe(true);
    expect(dette.offen,
      `famille ${JSON.stringify(famille)} : la dette doit être ${famille.length > 0 ? "ouverte" : "soldée"}`)
      .toBe(famille.length > 0);
    if (!famille.length) expect(dette.soldiert && dette.soldiert.am, "soldée sans dire quand ni par quoi").toBeTruthy();
    const parPorte = new Map(TORE.map((t) => [t.porte, t]));
    const paramVon = (porte) => {
      const t = parPorte.get(porte); if (!t) return null;
      const texte = readFileSync(join(RACINE_PROJEKT, t.datei), "utf8").split("\n");
      const m = /\(\s*([A-Za-z_$][\w$]*)\s*\)/.exec(texte[t.zeile - 1] || "");
      return m ? m[1] : null;
    };
    // Le mode d'appel RÉEL, lu au relevé : le défaut n'existe qu'en
    // `modus: "objet"`, où le banc passe UN SEUL argument (l'eingabe entière),
    // donc `{n: valeur}` arrive dans `n` et le DOUBLE. `beweiseLaden` laisse
    // tomber `aufruf` : on lit les fichiers BRUTS, par la primitive mémoïsée.
    const objetModus = new Set();
    for (const datei of BEWEISE.banc.dateien) {
      for (const l of beweisZeilen(datei)) {
        if (!l.trim()) continue;
        let o; try { o = JSON.parse(l); } catch { continue; }
        if (o.aufruf && o.aufruf.modus === "objet" && o.tor) objetModus.add(o.tor);
      }
    }
    for (const porte of famille) {
      const f = FAKTEN[porte];
      expect(f, `${porte} : rendue par la dérivation mais absente de FAKTEN`).toBeTruthy();
      const last = Object.keys(f.eingabe || {}).filter((k) => k !== "basis");
      expect(last.length, `${porte} : la charge n'a plus une seule clef (${last.join(",")})`).toBe(1);
      expect(last[0], `${porte} : la clef de charge ne porte plus le nom du paramètre unique`).toBe(paramVon(porte));
      expect(objetModus.has(porte),
        `${porte} : plus aucun appel en modus "objet" au relevé — le défaut n'existe qu'à cet appel-là`).toBe(true);
    }

    // ② ET LA PREUVE QU'ELLE DÉRIVE : on lui donne un relevé AMPUTÉ d'une des
    //    portes de la famille, et la famille doit RÉTRÉCIR d'exactement elle.
    //    Une constante rendrait la même liste et cette garde rougirait.
    //    05.11.2026 : quand la famille réelle est vide, l'amputation se joue
    //    sur la famille INJECTÉE de ③ — sans quoi elle ne prouverait rien.

    // ③ ET LA PREUVE QU'UN VIDE N'EST PAS UNE PANNE (05.11.2026). Les portes
    //    de forme A, relues depuis FAKTEN et les sources, sont injectées en
    //    `modus: "objet"` dans un relevé synthétique ajouté au vrai : la
    //    dérivation doit les rendre TOUTES (plus la famille réelle), et
    //    aucune autre. CE QUE ③ PROUVE, ET CE QU'IL NE PROUVE PAS (relecture
    //    adverse du 05.11) : il prouve que la dérivation lit FAKTEN, les
    //    sources et le canal `zusatz` ; il ne prouve PAS qu'elle lit les
    //    FICHIERS du relevé — `zusatz` est un chemin indépendant d'eux, et
    //    une lecture de fichiers cassée (dossier vide, plus aucun `aufruf`)
    //    passerait ③ en rendant [] sur le vrai relevé, donc en soldant la
    //    dette. C'est ④ plus bas qui ferme ce trou, par des mutations du
    //    relevé RÉEL passées par `dir`.
    const formeA = TORE.map((t) => t.porte).filter((porte) => {
      const e = FAKTEN[porte] && FAKTEN[porte].eingabe;
      if (!e || typeof e !== "object" || Array.isArray(e)) return false;
      const last = Object.keys(e).filter((k) => k !== "basis");
      if (last.length !== 1) return false;
      try { return last[0] === paramVon(porte); } catch { return false; }
    }).sort();
    expect(formeA.length, "plus aucune porte de forme A : la dérivation n'a plus rien à mesurer").toBeGreaterThan(0);
    const injecte = formeA.map((tor) => ({ tor, aufruf: { modus: "objet", objekt: null } }));
    const reapparue = einzelparameterTore(TORE, { zusatz: injecte });
    expect([...reapparue].sort(),
      "injectées en mode objet, les portes de forme A ne font pas réapparaître la famille : la dérivation ne lit plus le relevé")
      .toEqual([...new Set([...formeA, ...famille])].sort());
    // Une seule porte injectée : elle seule s'ajoute. Et un tor inconnu ou un
    // autre modus n'ajoute rien.
    const une = einzelparameterTore(TORE, { zusatz: [
      injecte[0],
      { tor: "porte.inexistante", aufruf: { modus: "objet" } },
      ...formeA.slice(1).map((tor) => ({ tor, aufruf: { modus: "adaptateur" } })),
    ] });
    expect([...une].sort()).toEqual([...new Set([formeA[0], ...famille])].sort());
    // Le mémo n'a pas été pollué par l'injection.
    expect([...einzelparameterTore()]).toEqual([...famille]);

    const base = famille.length ? famille : reapparue;
    const zusatz = famille.length ? null : injecte;
    const victime = base[0];
    const ampute = einzelparameterTore(TORE.filter((t) => t.porte !== victime), zusatz ? { zusatz } : {});
    expect([...ampute].sort(),
      `la dérivation ne répond pas à son relevé : amputée de ${victime}, elle rend la même famille — c'est une constante déguisée`)
      .toEqual(base.filter((p) => p !== victime).sort());

    // ④ UNE LECTURE CASSÉE NE SOLDE PAS LA DETTE (05.11.2026, relecture
    //    adverse de eb16d576f). Mutations du relevé RÉEL, passées par `dir`
    //    — le chemin des fichiers, pas `zusatz`.
    const tmp = mkdtempSync(join(tmpdir(), "einzel-"));
    try {
      // (a) dossier vide : aucun fichier lu → indéterminable, pas soldé.
      const leer = join(tmp, "leer"); mkdirSync(leer);
      expect(einzelparameterTore(TORE, { dir: leer }),
        "relevé VIDE : la famille doit être indéterminable (null), pas [] — sinon une lecture cassée solde la dette").toBeNull();
      // (b) copie d'un vrai BEWEIS-BANC dont on a retiré `aufruf` : le fichier
      //     se lit, mais il ne dit plus rien du mode d'appel → null.
      const quelle = [...BEWEISE.banc.dateien].sort()[0];
      expect(quelle, "aucun BEWEIS-BANC au relevé").toBeTruthy();
      const stumm = join(tmp, "stumm"); mkdirSync(stumm);
      const ohne = beweisZeilen(quelle).map((l) => {
        if (!l.trim()) return l;
        let o; try { o = JSON.parse(l); } catch { return l; }
        delete o.aufruf; return JSON.stringify(o);
      });
      writeFileSync(join(stumm, quelle), ohne.join("\n"));
      expect(einzelparameterTore(TORE, { dir: stumm }),
        `${quelle} sans \`aufruf\` : la famille doit être indéterminable (null), pas []`).toBeNull();
      // (c) garde positive : le corpus posé porte bien `aufruf` — sans quoi
      //     la famille réelle elle-même serait null et ① rougirait.
      let mitAufruf = 0;
      for (const datei of BEWEISE.banc.dateien) {
        for (const l of beweisZeilen(datei)) {
          if (!l.includes('"aufruf"')) continue;
          let o; try { o = JSON.parse(l); } catch { continue; }
          if (o && o.aufruf) { mitAufruf += 1; break; }
        }
        if (mitAufruf) break;
      }
      expect(mitAufruf, "le corpus posé n'a plus AUCUNE ligne avec `aufruf`").toBeGreaterThanOrEqual(1);
      // (d) psa rejouée en objet, par un FICHIER passé via `dir` (pas zusatz) :
      //     la famille réapparaît par le chemin des fichiers.
      const PSA = "verwaltungRepository.psaBestellungLiefern";
      expect(formeA, `${PSA} n'est plus de forme A : (d) ne prouverait rien`).toContain(PSA);
      const rejeu = join(tmp, "rejeu"); mkdirSync(rejeu);
      writeFileSync(join(rejeu, "BEWEIS-BANC-2099-01-01.jsonl"),
        JSON.stringify({ tor: PSA, aufruf: { modus: "objet", objekt: null } }) + "\n");
      expect([...einzelparameterTore(TORE, { dir: rejeu })],
        `${PSA} rejouée en objet dans un FICHIER du relevé : la famille ne réapparaît pas`).toEqual([PSA]);
      // Le mémo n'a été touché par aucune des mutations.
      expect([...einzelparameterTore()]).toEqual([...famille]);
    } finally { rmSync(tmp, { recursive: true, force: true }); }
    // `offen` est un GETTER sur la dérivation, et sa règle est einzelOffen :
    // seule une famille mesurée vide solde.
    const desc = Object.getOwnPropertyDescriptor(dette, "offen");
    expect(desc && typeof desc.get, "`offen` n'est plus un getter : il redevient posé à la main").toBe("function");
    expect(einzelOffen([])).toBe(false);
    expect(einzelOffen(null)).toBe(true);
    expect(einzelOffen(["x"])).toBe(true);
  });

  it("⑳ bis GARDE — les deux jambes de la bascule SONT mesurées, et `offen` se dérive d'elles", () => {
    // 15.10.2026 — CE QUE CE BOOLÉEN COÛTAIT À QUELQU'UN D'AUTRE.
    //
    //  `jambeBErfuellt: false` était écrit à la main. Le rejeu de K2 fait
    //  passer sa seconde jambe de 0 à 120 — et mon registre n'aurait pas
    //  bougé, donc K2 restait hors du train EN ATTENDANT MA MAIN. Une dette
    //  dont la fermeture dépend de ma disponibilité n'est pas une mesure,
    //  c'est un verrou.
    //
    //  Les deux jambes et `offen` sont maintenant dérivés. Cette garde ne
    //  compare donc plus un littéral à une mesure : elle prouve que la mesure
    //  RÉPOND, dans les deux sens, et que `offen` suit.
    for (const d of VERTS_EN_DOUTE) {
      const b = d.korrektivGemeldet && d.korrektivGemeldet.bascule;
      if (!b) continue;

      // ① LA JAMBE (a), REVÉRIFIÉE DEPUIS LA SOURCE DU BANC.
      const prueferQuelle = readFileSync(
        join(RACINE_PROJEKT, "scripts", "v10", "lauf4", "banc", "pruefer.mjs"), "utf8");
      expect(b.jambeAErfuellt,
        `${d.id} : la jambe (a) dérivée ne suit plus la source de pruefer.mjs`)
        .toBe(prueferQuelle.includes("passageOhneSchrift"));

      // ② LA JAMBE (b), REVÉRIFIÉE DANS LA DONNÉE — jamais sur une date de
      //    fichier : une date dit quand on a écrit, pas ce qu'on a écrit.
      let bMesure = false;
      for (const datei of BEWEISE.banc.dateien) {
        if (beweisZeilen(datei).some((l) => l.includes(b.marke))) { bMesure = true; break; }
      }
      expect(b.jambeBErfuellt,
        `${d.id} : la jambe (b) dérivée ne suit plus les preuves`).toBe(bMesure);

      // ③ ET LA PREUVE QU'ELLE RÉPOND, DANS LES DEUX SENS. C'est elle qui
      //    garantit qu'au rejeu de K2 la jambe basculera TOUTE SEULE.
      const present = basculeGemessen("lohnExportRepository");
      expect(present.jambeBErfuellt,
        "la jambe (b) ne voit pas un motif qui EST dans les preuves : elle ne mesure rien").toBe(true);
      const absent = basculeGemessen("motif-que-personne-n-a-jamais-ecrit-K12");
      expect(absent.jambeBErfuellt,
        "la jambe (b) voit un motif qui n'est PAS dans les preuves : elle rend vrai sans lire").toBe(false);

      // ④ ET `offen` SE DÉRIVE DES DEUX JAMBES. Ni une de moins, ni
      //    « c'est annoncé » : la dette est ouverte tant que les deux ne sont
      //    pas remplies, et elle se fermera sans qu'une main y revienne.
      expect(d.offen,
        `${d.id} : jambes (a)=${b.jambeAErfuellt} (b)=${b.jambeBErfuellt} — la dette doit être ${!(b.jambeAErfuellt && b.jambeBErfuellt)}`)
        .toBe(!(b.jambeAErfuellt && b.jambeBErfuellt));
    }
  });

  it("㉒ GARDE — un rouge qui cite un comportement DÉCIDÉ porte des citations qui existent, et la cellule suit sa preuve", () => {
    // 15.10.2026 — POURQUOI, ET J'AVAIS ÉCRIT LE CONTRAIRE LA VEILLE.
    //
    //  J'ai publié qu'« un export rejoué qui ajoute une seconde ligne d'export
    //  est un vrai constat ». FAUX : l'export REMPLACE et le DIT (décision
    //  28), rien n'est détruit, et la maison a rencontré ce cas à l'écran puis
    //  corrigé LE DÉTECTEUR et non le dépôt. Mon rouge était juste comme
    //  MESURE et faux comme VERDICT, et je l'avais routé à D2 comme un défaut.
    //
    //  CE BANC NE REPEINT RIEN : la loi du 13.10 garde le FAIL nommé. Il
    //  vérifie que chaque citation EXISTE — une citation non vérifiée est
    //  exactement ce que ce registre existe pour empêcher.
    expect(ENTSCHIEDENES_VERHALTEN.length,
      "plus aucun comportement décidé déclaré : relire avant de supprimer").toBeGreaterThan(0);
    for (const e of ENTSCHIEDENES_VERHALTEN) {
      expect(e.datum, `${e.anker} : sans date`).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(e.entscheidung, `${e.anker} : sans la décision qu'il cite`).toBeTruthy();
      expect(e.belege.length, `${e.anker} : sans citation`).toBeGreaterThan(0);
      // UNE CITATION SE VÉRIFIE PAR SON TEXTE, PAS PAR SON NUMÉRO. J'ai cité
      // `aufrufer.mjs:2495`, M4 `:2322`, et la ligne est au `:2499` ici : un
      // numéro dérive à chaque fonte, un fragment attendu rougit quand il
      // dérive. C'est la différence entre corriger un cas et fermer la cause.
      for (const b of e.belege) {
        const abs = join(RACINE_PROJEKT, b.datei);
        expect(existsSync(abs), `${e.anker} : la citation ${b.datei} n'existe pas`).toBe(true);
        expect(b.note, `${e.anker} : ${b.datei} citée sans dire ce qu'elle prouve`).toBeTruthy();
        if (b.erwartet) {
          expect(readFileSync(abs, "utf8").includes(b.erwartet),
            `${e.anker} : ${b.datei} ne dit plus « ${b.erwartet} » — la citation a dérivé`).toBe(true);
        }
      }
      // ET LA CELLULE SUIT SA PREUVE : nommer n'est pas repeindre.
      // 07.11.2026 (K12, train 24) — la garde figeait « FAIL » comme une
      // DONNÉE. La course 10 (a564b526a) a rejoué le geste : la ligne citée
      // (`BEWEIS-BANC-2026-12-04.jsonl:68`) dit maintenant PASS par le
      // détecteur corrigé (code D5, deux sorties réelles). Le registre qui
      // la recopie ne repeint rien ; c'est la garde qui mentait. Ce qui est
      // gardé reste la loi : la cellule vaut le verdict de SA ligne de
      // preuve, jamais celui que la déclaration suggérerait — et la
      // déclaration n'est lue par AUCUNE dérivation (grep de
      // register-spalten.mjs : une seule occurrence, la sienne).
      const abdeckungPfad = join(RACINE_PROJEKT, "src", "diagnose", "seiten-abdeckung.json");
      const abdeckung = existsSync(abdeckungPfad)
        ? JSON.parse(readFileSync(abdeckungPfad, "utf8")) : { zeilen: [] };
      const z = (abdeckung.zeilen || []).find((x) => x.anker === e.anker);
      // 07.11.2026 (verdict C.rel-k12, mutant M8) : une cellule jouée SANS sa
      // preuve ne se saute pas — c'est exactement le vert à la main que cette
      // garde existe pour refuser.
      if (z && z.banc && (z.banc.stand === "PASS" || z.banc.stand === "FAIL")) {
        expect(z.banc.beweis && z.banc.beweis.datei,
          `${e.anker} : la cellule banc dit ${z.banc.stand} sans citer sa preuve — un verdict sans ligne est peint`).toBeTruthy();
        const zeilen = beweisZeilen(z.banc.beweis.datei);
        const roh = zeilen[z.banc.beweis.zeile - 1];
        expect(roh, `${e.anker} : la preuve citée ${z.banc.beweis.datei}:${z.banc.beweis.zeile} n'existe pas`).toBeTruthy();
        const zeile = JSON.parse(roh);
        expect(zeile.id, `${e.anker} : la ligne citée ne porte pas le geste cité`).toBe(z.banc.beweis.geste);
        expect(z.banc.stand,
          `${e.anker} : le registre ne suit plus sa preuve — un comportement décidé se NOMME, il ne se blanchit pas`).toBe(zeile.verdict);
      }
    }
  });

  it("GARDE §11 — aucune cellule « nicht gespielt » muette : chaque contrôle non joué porte son motif, DÉRIVÉ et revérifié ici", () => {
    // 07.11.2026 (K12, train 24) — mesuré sur 39f14f7cc : 1 940 cellules banc
    // et 3 783 écran sans un mot. Le motif ne change pas l'état ; il dit
    // pourquoi, et chaque motif se revérifie contre la donnée.
    const parId = new Map(BEWEISE.drehbuch.map((g) => [g.id, g]));
    const mauvais = [];
    for (const s of SEITEN) {
      const tage = new Set(BEWEISE[s].dateien.map((n) => n.match(/(\d{4}-\d{2}-\d{2})\.jsonl$/)[1]));
      const zaehler = {};
      for (const t of SPALTEN.tore) for (const [k, kc] of Object.entries(t.kontrollen)) {
        const c = kc[s];
        const wo = `${t.porte} · ${k} · ${s}`;
        if (c.stand !== OFFEN) { if (c.warum) mauvais.push(`${wo} : motif sur un état ${c.stand}`); continue; }
        const w = c.warum;
        if (!w || !WARUM_OFFEN.includes(w.art)) { mauvais.push(`${wo} : sans motif connu`); continue; }
        zaehler[w.art] = (zaehler[w.art] || 0) + 1;
        if (w.art === "nicht spielbar") {
          const roh = beweisZeilen(w.beweis.datei)[w.beweis.zeile - 1] || "";
          if (idDerZeile(roh) !== w.beweis.geste) mauvais.push(`${wo} : la ligne citée ne porte pas le geste`);
          if (!w.grund) mauvais.push(`${wo} : non jouable sans phrase`);
          // La phrase de la recette ne se perd pas : si la ligne en porte une,
          // le motif n'a pas le droit de dire « sans motif ».
          let o = {}; try { o = JSON.parse(roh); } catch { /* nommé plus haut */ }
          const ke = Array.isArray(o.kontrollen) ? o.kontrollen.find((x) => x && x.kontrolle === k) : null;
          const phrase = (ke && (ke.motif || ke.grund)) || o.grund || o.motif;
          if (phrase && /sans motif/.test(w.grund)) mauvais.push(`${wo} : la recette a écrit une phrase, le motif l'a perdue`);
          const l = BEWEISE[s].letzte.find((x) => x.datei === w.beweis.datei && x.zeile === w.beweis.zeile);
          if (!l || l.veraltet) mauvais.push(`${wo} : « nicht spielbar » sur une ligne périmée ou absente`);
        }
        if (w.art === "veraltet") {
          const l = BEWEISE[s].letzte.find((x) => x.datei === w.beweis.datei && x.zeile === w.beweis.zeile);
          if (!l || !l.veraltet) mauvais.push(`${wo} : « veraltet » sur une ligne qui ne l'est pas`);
        }
        if (w.art === "wartet") {
          if (!w.tage.length || w.tage.some((d) => tage.has(d))) mauvais.push(`${wo} : « wartet » avec un jour joué ou sans jour`);
          if (s === "ecran" && w.phase !== "F") mauvais.push(`${wo} : à l'écran, l'attente est celle de la phase F`);
          if (s === "banc" && w.phase !== undefined) mauvais.push(`${wo} : au banc, aucune phase n'est inventée`);
        }
        if (w.art === "ohne Zeile") {
          if (!(w.gesten > 0) || !w.beispiele.length) mauvais.push(`${wo} : « ohne Zeile » sans geste nommé`);
          if (!w.tage.length || !w.tage.every((d) => tage.has(d))) mauvais.push(`${wo} : « ohne Zeile » cite un jour non joué`);
          for (const id of w.beispiele) if (!parId.has(id)) mauvais.push(`${wo} : geste cité ${id} absent du Drehbuch`);
        }
      }
      expect(SPALTEN.summeWarum[s], `${s} : le compte des motifs ne recompte pas`).toEqual(zaehler);
      expect(Object.values(zaehler).reduce((a, b) => a + b, 0), `${s} : motifs ≠ cellules non jouées`).toBe(SPALTEN.summe[s].nichtGespielt);
    }
    expect(mauvais, mauvais.slice(0, 10).join(" | ")).toEqual([]);
  });

  it("GARDE — « hors banc » n'est pas une phrase : les deux lignes qui la prouvent sont là, et la mesure la confirme", () => {
    // 15.10.2026, K12 — M4 renvoie une classe TROU (`D-STALE-VERSION-HORS-BANC`,
    // 189 lignes) : des contrôles que le banc ne peut NI verdir NI rougir, par
    // sa propre construction. Fondement vérifié à la source, pas rapporté.
    //
    // Un BLOCKED se lit « cette fois-là, le monde n'avait pas semé » — donc un
    // essai à refaire. Ceci est plus fort : ce côté-là est CLOS. Sans la dire
    // une fois, chaque fenêtre qui lit les bloqués de STALE VERSION/CAS croira
    // qu'un rejeu les refermera, et le §11 attendra un vert qui ne viendra
    // jamais du banc.
    //
    // La phrase est donc tenue par ses DEUX bouts : les lignes de source qui
    // la fondent, et la mesure qui la confirme. Si l'un des deux change, ce
    // banc le dit, et `HORS_BANC` doit être relu — jamais l'inverse.
    // 05.11.2026 (gate-sweep) : la mesure a démenti la seule déclaration. Le banc
    // joue STALE VERSION/CAS sur un serveur à versions (banc/teamspeicher.mjs),
    // et la colonne banc porte des verts ET des rouges mesurés. La garde se
    // retourne : plus AUCUNE déclaration, et la mesure le confirme.
    expect(HORS_BANC).toEqual([]);
    const staleBanc = { PASS: 0, FAIL: 0 };
    for (const t of JSON.parse(readFileSync(ZIEL, "utf8")).tore) { const c = t.kontrollen["STALE VERSION/CAS"]; if (c && c.banc && staleBanc[c.banc.stand] != null) staleBanc[c.banc.stand]++; }
    expect(staleBanc.PASS, "STALE VERSION/CAS n'a aucun vert au banc : le serveur à versions ne joue plus").toBeGreaterThan(0);
    for (const h of HORS_BANC) {
      expect(SEITEN).toContain(h.seite);
      expect(KONTROLLEN).toContain(h.kontrolle);
      expect(h.grund, "un « hors banc » sans motif ne vaut rien").toBeTruthy();
      expect(h.quellen.length, "un « hors banc » sans ligne de source est une opinion").toBeGreaterThan(0);
      // ① LES LIGNES DE SOURCE EXISTENT ET DISENT ENCORE CE QU'ELLES DISAIENT.
      //
      // 16.10.2026 · BUGS-947 · L15 — PAR LEUR TEXTE, PLUS PAR LEUR NUMERO.
      // Cette boucle lisait `datei:zeile` et verifiait que la ligne n'est pas
      // VIDE : une exigence presque nulle, et pourtant fragile. Mesure sur
      // l'arbre des seize lots : un autre lot a insere sept lignes dans
      // `src/lib/storage.js`, la ligne 682 est devenue vide, et ce banc a
      // rougi alors que la garde de collision vit toujours — a :689. Un
      // numero de ligne ne survit pas a une fusion ; le texte, si.
      for (const t of h.texte) {
        const quelle = readFileSync(join(RACINE_PROJEKT, t.datei), "utf8");
        const combien = quelle.split(t.text).length - 1;
        expect(combien, `« ${t.text} » introuvable dans ${t.datei} : ${h.grund} n'est peut-etre plus vrai`)
          .toBeGreaterThan(0);
        // UNE SEULE FOIS : deux occurrences et la citation ne designe plus rien.
        expect(combien, `« ${t.text} » apparait ${combien} fois dans ${t.datei} : la citation ne designe plus une ligne`)
          .toBe(1);
      }
      // Le numero reste documentaire, et il DOIT nommer un fichier qui existe.
      for (const q of h.quellen) {
        const [datei] = q.split(":");
        expect(existsSync(join(RACINE_PROJEKT, datei)), `${q} : le fichier a disparu`).toBe(true);
        expect(h.texte.some((t) => t.datei === datei),
          `${q} est cite sans son texte : une citation par numero seul pourrit a la fusion`).toBe(true);
      }
      // La garde de collision exige toujours `!DEMO`, et le bac à sable du
      // banc pose toujours `setDemo(true)` : c'est TOUTE la cause.
      expect(readFileSync(join(RACINE_PROJEKT, "src", "lib", "storage.js"), "utf8"),
        "la garde de collision n'exige plus !DEMO : « hors banc » est peut-être faux").toMatch(/if\(!DEMO&&istTeamModus\(\)&&nachKollision\.has\(key\)/);
      expect(readFileSync(join(RACINE_PROJEKT, "scripts", "v10", "lauf4", "banc", "sandkasten.mjs"), "utf8"),
        "le bac à sable ne pose plus setDemo(true) : « hors banc » est peut-être faux").toMatch(/setDemo\(true\)/);
      // ② ET LA MESURE LE CONFIRME : ni vert ni rouge, sur AUCUNE porte.
      const gemessen = SPALTEN.horsBanc.find((x) => x.seite === h.seite && x.kontrolle === h.kontrolle).gemessen;
      expect(gemessen[PASS] || 0, `${h.kontrolle} est VERT au ${h.seite} : « hors banc » est faux`).toBe(0);
      expect(gemessen[FAIL] || 0, `${h.kontrolle} est ROUGE au ${h.seite} : « hors banc » est faux`).toBe(0);
    }
  });

  it("GARDE — aucun BLOCKED ne cache un FAIL : un refus du monde ne couvre jamais une réponse de l'app", () => {
    // 15.10.2026, K12, demande de la coordination — « vérifier qu'aucun des
    // 3 042 BLOCKED ne cache un FAIL ; c'est le genre de silence qui coûte
    // cher au LAUF 4, et personne d'autre ne peut le lire ».
    //
    // MESURÉ, et la réponse est ZÉRO. Remonté non pas à la cellule (la croire
    // serait croire ce qu'on vérifie) mais aux LIGNES BRUTES qui la visent.
    // Sur les 3 042 cellules BLOCKED de la colonne banc, les statuts que les
    // preuves y posent sont : NICHT_SPIELBAR 3 714, MONDE 395, FEHLER 22 —
    // tous des refus du monde ou du banc — plus 55 « FAIL » et 66 « PASS »
    // qui sont des verdicts EMPRUNTÉS au geste sur des portes de LECTURE, et
    // que la loi du 13.10 range en « ohne Objekt » (nommé vaut mesuré, non
    // nommé vaut non mesuré). Aucun n'est la mesure d'un contrôle.
    //
    // ET CE ZÉRO EST STRUCTUREL, pas une chance du jour : `zelle` range le
    // FAIL AVANT le bloqué, donc un contrôle NOMMÉ en échec ne peut jamais
    // se retrouver derrière un BLOCKED. Cette garde tient cette propriété,
    // parce qu'un ordre de tri se change en une ligne et que le silence qui
    // s'ensuivrait ne se verrait nulle part.
    const index = new Map(TORE.map((t) => [t.porte, t]));
    const parZelle = new Map();
    for (const z of BEWEISE.banc.letzte)
      for (const ziel of kontrollZiele(z, index).ziele) {
        const key = `${ziel.porte}\u0000${ziel.kontrolle}`;
        if (!parZelle.has(key)) parZelle.set(key, []);
        parZelle.get(key).push({ ...ziel, datei: z.datei, zeile: z.zeile });
      }
    const verdeckt = [];
    const ohneGrund = [];
    let blockiert = 0;
    for (const t of SPALTEN.tore) for (const k of KONTROLLEN) {
      const c = t.kontrollen[k].banc;
      if (c.stand !== BLOCKED) continue;
      blockiert += 1;
      // Un BLOCKED sans motif reste rouge : sans motif, rien ne distingue un
      // blocage d'un silence.
      if (!(c.beweis && c.beweis.grund)) ohneGrund.push(`${t.porte} · ${k}`);
      for (const l of parZelle.get(`${t.porte}\u0000${k}`) || [])
        if (l.verdikt === FAIL)
          verdeckt.push(`${t.porte} · ${k} · ${l.datei}:${l.zeile} (${l.roh})`);
    }
    expect(blockiert, "aucune cellule BLOCKED : cette garde ne mesurerait rien").toBeGreaterThan(0);
    expect(verdeckt, `un FAIL caché derrière un bloqué : ${verdeckt.slice(0, 5).join(" | ")}`).toEqual([]);
    expect(ohneGrund, `un bloqué sans motif : ${ohneGrund.slice(0, 5).join(", ")}`).toEqual([]);
  });

  it("aucune ligne de preuve illisible, d'un autre jour que son fichier, ni de contrôle sans porte : un rouge ne se perd pas", () => {
    for (const s of SEITEN) {
      const u = BEWEISE[s].unlesbar.map((x) => `${x.datei}:${x.zeile} ${x.fehler}`);
      expect(u, `${s} : ${u.slice(0, 6).join(" | ")}`).toEqual([]);
      expect(SPALTEN.ohneTor[s], `${s} : ${SPALTEN.ohneTor[s].slice(0, 6).join(" | ")}`).toEqual([]);
    }
  });

  it("les preuves viennent du dossier du LAUF 4 seulement, jamais d'un tour de septembre ni du bloc BE", () => {
    expect(BEWEIS_ORDNER).toBe("docs/AUTOPILOT/VT2609/LAUF-4");
    expect(LAUF4_DIR.split(/[\\/]/).slice(-4).join("/")).toBe(BEWEIS_ORDNER.split("/").slice(-4).join("/"));
    for (const s of SEITEN) for (const d of SPALTEN.quellen[s].dateien) expect(d).toMatch(DATEI_MUSTER[s]);
    expect(SPALTEN.quellen.banc.dateien.filter((d) => SPALTEN.quellen.ecran.dateien.includes(d)), "un fichier compté des deux côtés").toEqual([]);
  });

  it("PHASE G — la colonne ÉCRAN se remplit PAR LE JEU : zéro est un état, pas un câblage mort", () => {
    // 14.10.2026, K12 — POURQUOI CE TÉMOIN EXISTE. La colonne écran du Gate
    // Sweep vaut « nicht gespielt » sur ses 7 392 cellules, et c'est l'état
    // NORMAL de la préparation : aucun geste d'écran n'a encore nommé une
    // porte et un contrôle. Mais rien ne distinguait ce zéro honnête d'un
    // CÂBLAGE MORT — l'essai voisin ne garde que la moitié « rien de vert
    // sans preuve », et il ne se déclenche même plus, puisqu'un fichier
    // d'écran existe (2 lignes, 2 PASS, qui nomment des ancres et vont donc
    // à la Seitenabdeckung, où elles comptent : `summeLauf4.ecran.pass = 2`).
    // Un registre qui ne peut pas prouver qu'il se remplirait est un registre
    // qu'on croit. Celui-ci le MONTRE, sur une preuve d'écran témoin, de la
    // forme exacte que lit l'instrument (`statut`, `tor`, `kontrollen`).
    const porte = TORE.find((t) => t.schreibend).porte;
    const kontrolle = KONTROLLEN[0];
    const geste = "2026-12-15|master|k12-temoin-colonne-ecran|tce-r1";
    const bac = mkdtempSync(join(tmpdir(), "k12-ecran-"));
    const nom = "BEWEIS-2026-12-15.jsonl";
    writeFileSync(join(bac, nom), JSON.stringify({
      id: geste, tag: "2026-12-15", spieler: "master", rezept: "tce-r1",
      statut: "PASS", tor: porte,
      kontrollen: [{ kontrolle, verdict: "PASS", stand: "gruen", motif: "témoin du câblage", mesure: null }],
    }) + "\n");

    const temoin = spaltenFuerTore(TORE, beweiseLaden({ dir: bac, gesten: [] }));
    const c = temoin.tore.find((t) => t.porte === porte).kontrollen[kontrolle].ecran;

    // ① la cellule est devenue verte, PAR LA PREUVE et nulle part ailleurs.
    expect(c.stand, "une preuve d'écran ne colore pas la colonne écran : le câblage est mort").toBe(PASS);
    expect(gruenMitBeweis(c), "la cellule est verte sans porter sa preuve entière").toBe(true);
    expect(c.beweis.datei).toBe(nom);
    expect(c.beweis.geste).toBe(geste);
    // ② et la preuve citée porte BIEN ce geste, vérifié sur l'octet du fichier.
    expect(beweisTraegtSeinGeste(c.beweis, { dir: bac }), "la ligne citée ne porte pas le geste cité").toBe(true);
    // ③ UNE SEULE cellule bouge : une preuve ne peint pas la surface.
    expect(temoin.summe.ecran.pass, "une seule preuve a verdi plus d'une cellule").toBe(1);
    expect(temoin.summe.ecran.nichtGespielt).toBe(TORE.length * KONTROLLEN.length - 1);
    // ④ et le banc, qu'aucune preuve ne touche ici, reste entier à « non joué ».
    expect(temoin.summe.banc.nichtGespielt, "une preuve d'écran a coloré le banc").toBe(TORE.length * KONTROLLEN.length);
    rmSync(bac, { recursive: true, force: true });

    // ⑤ L'ÉTAT DU SOCLE, DIT COMME IL EST. Jusqu'au 05.11.2026 l'écran n'avait
    // pas été joué et ce banc exigeait zéro vert. Depuis le jeu réel (Inhaber,
    // « tu dois tout rejouer » : BEWEIS-<jour>.jsonl de spielen.mjs), la colonne
    // se remplit : chaque vert doit porter SA preuve, et la ligne citée doit
    // porter le geste cité, vérifié sur l'octet du fichier — jamais un vert nu.
    // Et aucune ligne d'écran perdue en silence.
    const verts = SPALTEN.tore.flatMap((t) => Object.values(t.kontrollen).map((k) => k.ecran)).filter((c) => c && c.stand === PASS);
    expect(verts.length, "le compte des verts d'écran diffère de la somme").toBe(SPALTEN.summe.ecran.pass);
    for (const c of verts) {
      expect(gruenMitBeweis(c), "une cellule d'écran est verte sans porter sa preuve entière").toBe(true);
      expect(beweisTraegtSeinGeste(c.beweis), "la ligne d'écran citée ne porte pas le geste cité").toBe(true);
    }
    expect(SPALTEN.quellen.ecran.nichtZuordenbar, "une ligne d'écran ne se range nulle part").toBe(0);
    expect(SPALTEN.quellen.ecran.unlesbar).toBe(0);
  });

  it("tant qu'un contrôle n'est pas joué, il vaut « nicht gespielt », et rien n'est vert sans une ligne de preuve", () => {
    for (const s of SEITEN) {
      const zeilen = SPALTEN.quellen[s].zeilen;
      if (zeilen === 0) {
        expect(SPALTEN.summe[s].pass, `${s} : un vert sans une seule ligne de preuve`).toBe(0);
        expect(SPALTEN.summe[s].fail).toBe(0);
        expect(SPALTEN.summe[s].blockiert, `${s} : un bloqué sans une seule ligne de preuve`).toBe(0);
        expect(SPALTEN.summe[s].ohneObjekt, `${s} : un « ohne Objekt » sans une seule ligne de preuve`).toBe(0);
        expect(SPALTEN.summe[s].nichtGespielt).toBe(TORE.length * KONTROLLEN.length);
      }
      const offen = SPALTEN.tore.flatMap((t) => KONTROLLEN.map((k) => t.kontrollen[k][s])).filter((c) => c.stand === OFFEN);
      for (const c of offen.slice(0, 50)) expect(c.beweis, "un contrôle non joué ne cite aucune preuve").toBeUndefined();
    }
  });
});
