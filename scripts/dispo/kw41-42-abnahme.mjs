// ============================================================
//  CLAUSE 377 — LA RECETTE DU LECTEUR, AVANT DE SUPPRIMER QUOI QUE CE SOIT.
//
//  À QUOI SERT CE FICHIER. La clause 377 dit « tu n oublie aucun detail » et
//  « tu le fais uniquement quand tu as tout corriger ». Le 07.10.2026 la
//  fenêtre « Wochenplan restructuring » a mesuré que le lecteur de la maison
//  perd sept choses sur CE classeur. Ce script est la RECETTE de la troisième
//  condition du feu vert : il relit le classeur à blanc et dit, perte par
//  perte, si elle a disparu. Tant qu'il rend un refus, rien ne se supprime et
//  rien ne s'importe.
//
//  CE QU'IL NE FAIT PAS, ET C'EST TOUTE SA SÛRETÉ. Il n'écrit dans AUCUNE
//  base, il ne touche ni staging ni production, il n'appelle jamais
//  `dispoZusammenfuehren`. Il lit le classeur en lecture seule et il compte.
//  Il peut donc tourner cent fois sans conséquence.
//
//  POURQUOI CE N'EST PAS UN BANC, ET POURQUOI IL EN FAUT UN AUSSI. La fenêtre
//  Wochenplan écrit un banc sur les cellules EXACTES de ces deux onglets :
//  c'est lui qui empêchera la régression demain, et il tourne sans le fichier
//  de le propriétaire. Celui-ci est l'autre moitié : il mesure le VRAI classeur, celui
//  que la clause nomme, et c'est le seul qui peut prononcer la troisième
//  condition. Un banc vert sur des cellules recopiées ne prouve pas que le
//  fichier de le propriétaire passe.
//
//  USAGE
//    node scripts/dispo/kw41-42-abnahme.mjs                  (chemin par défaut)
//    node scripts/dispo/kw41-42-abnahme.mjs "C:\\...\\fichier.xlsx"
//
//  Le code de sortie fait foi : 0 si les sept pertes ont disparu, 1 sinon, 2
//  si le classeur n'a pas pu être lu. Le rapport part sur la sortie standard
//  ET dans docs/AUTOPILOT/CLAUSE-377-ABNAHME-<horodatage>.json.
// ============================================================
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import * as XLSX from "xlsx";
import { dispoLesen, dispoMengeTeilen } from "../../src/lib/dispoImport.js";

const CLASSEUR_PAR_DEFAUT =
  "C:\\Users\\wilfr\\Downloads\\Einsatzplanung Dispo 2026 (3).xlsx";
const FENSTER = { von: "2026-10-05", bis: "2026-10-18" };

// ------------------------------------------------------------
//  1. Les sept pertes, nommées une par une.
//
//  Chacune porte le MOT de la fenêtre Wochenplan, parce qu'un nom reformulé
//  cesse d'être vérifiable : on ne saurait plus si on contrôle la même chose.
//  Chacune porte aussi ce qu'il faut TROUVER pour qu'elle soit réparée, et ce
//  qu'on a trouvé reste dans le rapport même quand c'est juste — un contrôle
//  qui ne dit pas ce qu'il a vu ne se relit pas.
// ------------------------------------------------------------
const PERTES = [
  {
    cle: "offene-posten",
    mot: "tous les postes ouverts (fonction sans nom). Ludwigshafen, Kaiserslautern, Neustadt et Göppingen arrivent sans un seul poste",
    //  Un poste OUVERT est une fonction sans personne : c'est un trou de
    //  planification, et c'est précisément l'information la plus utile de la
    //  semaine. Quatre Baustellen n'en portaient aucun.
    baustellen: ["Ludwigshafen", "Kaiserslautern", "Neustadt", "Göppingen"],
  },
  {
    cle: "sa-koordinator",
    mot: "« SA ( KOORDINATOR ) » : Antoine Kamdem disparaît de Lohr am Main (A639419)",
    person: "Kamdem",
    anr: "A639419",
  },
  {
    cle: "drei-personen",
    mot: "« Fahrer » Foko Yannick (Niederbrechen), « Scheibensteller ? » Blend Lushaku, « BED Zöllner » Honore Kaptuemen Nzoupet : trois personnes perdues",
    personen: ["Foko", "Lushaku", "Kaptuemen"],
  },
  {
    cle: "excel-uhrzeit",
    mot: "une heure saisie en heure Excel (Offenbach, E30) arrive en « 0.875 »",
    //  0.875 × 24 = 21:00. Une heure rendue en fraction de jour n'est pas une
    //  heure « un peu mal écrite » : aucune Schicht ne peut en sortir.
    verbotenesMuster: /^0?\.\d+$/,
  },
  {
    cle: "material",
    mot: "« FA 55 M », « FA 60 M », « FA 300 M » et « ATWS 60 M » ne deviennent pas du matériel",
    material: ["FA 55 M", "FA 60 M", "FA 300 M", "ATWS 60 M"],
  },
  {
    cle: "nummernfelder",
    mot: "SAP, Share-ID et Projekt Nr finissent en remarques au lieu de leurs champs",
    marken: ["SAP", "Share-ID", "Projekt"],
  },
];

// ------------------------------------------------------------
//  2. Compter une semaine : DEUX grandeurs, jamais une.
//
//  07.10.2026, fenêtre Wochenplan, mot pour mot : « une ligne de la Dispo qui
//  porte Früh et Nacht donne deux Kästen sur la même ligne ». Le nombre de
//  lignes et le nombre de Kästen sont donc distincts, et l'un peut coller
//  pendant que l'autre a perdu une vacation.
//
//  Et une ligne se compte avec les Kästen qui n'en portent PAS :
//  `schichtSpuren.js` rend `zeileVon(b.zeile) || k<index>`, donc un Kasten
//  sans clé forme sa propre ligne. Compter les seules valeurs distinctes
//  sous-compterait toutes les Baustellen solitaires.
// ------------------------------------------------------------
//  OÙ VIVENT LES KÄSTEN, ET LA FAUTE QUE CETTE LIGNE A COÛTÉE.
//
//  07.10.2026 : j'avais écrit `woche.blocks`. `dispoLesen` rend pourtant, par
//  semaine, l'enveloppe de `fertig` : `{ blatt, tag, montag, week, zellen,
//  statistik, absenzen }`, et les Kästen vivent dans `week.blocks`. Le premier
//  tour de cette recette a donc compté ZÉRO Kasten sur deux semaines qui en
//  portent vingt-sept, et elle a REFUSÉ l'import — avec le bon verdict et un
//  motif entièrement faux : elle croyait avoir mesuré des pertes alors qu'elle
//  avait mesuré le vide. Un refus juste par accident est pire qu'un refus
//  clair, parce qu'on le croit.
//
//  Le repli sur `woche.blocks` reste, parce que deux formes ont existé ; mais
//  ZÉRO Kasten n'est jamais lu comme « zéro » : la lecture s'arrête et le dit.
const blocksVon = (woche) => (woche && woche.week && woche.week.blocks)
  || (woche && woche.blocks) || [];

function zaehlen(woche) {
  const blocks = blocksVon(woche);
  const zeilen = new Set();
  let ohneZeile = 0;
  for (const b of blocks) {
    const z = b && b.zeile ? String(b.zeile) : "";
    if (z) zeilen.add(z);
    else ohneZeile += 1;
  }
  let personen = 0, offenePosten = 0, material = 0;
  for (const b of blocks) {
    for (const p of (b && b.pers) || []) {
      for (const x of (p && p.perDay) || []) {
        const f = String((x && x.funktion) || "").trim();
        const n = String((x && x.gemeldet) || (x && x.abgerechnet) || "").trim();
        if (!f && !n) continue;
        if (n) personen += 1;
        else offenePosten += 1;
      }
    }
    //  Un matériel est un OBJET, pas une chaîne : `String(m).trim()` rendait
    //  « [object Object] », non vide, donc TOUJOURS vrai. Le compte tombait
    //  juste par accident et aurait compté une entrée vide comme du matériel.
    material += ((b && b.mat) || []).filter((m) => String((m && m.name) || "").trim()).length;
  }
  return {
    kaesten: blocks.length,
    //  Les deux grandeurs, et la somme qui est LA réponse à « combien de lignes ».
    zeilenDistinkt: zeilen.size,
    kaestenOhneZeile: ohneZeile,
    zeilen: zeilen.size + ohneZeile,
    personen,
    offenePosten,
    material,
  };
}

// ------------------------------------------------------------
//  3. Les contrôles. Chacun rend un ÉTAT À TROIS VALEURS, jamais un booléen.
//
//  « pas lu » n'est pas « lu et vide ». Si une Baustelle n'est pas dans le
//  classeur du tout, le contrôle ne peut ni réussir ni échouer : il rend
//  `unbekannt` avec sa cause, et l'appelant décide. Un booléen aurait écrit
//  « réparé » sur une absence.
// ------------------------------------------------------------
const alleBlocks = (lese) => (lese.wochen || []).flatMap((w) => blocksVon(w).map((b) => ({ b, w })));
const titelVon = (b) => ((b && b.titles) || []).find(Boolean) || "";
const allePerDay = (b) => ((b && b.pers) || []).flatMap((p) => ((p && p.perDay) || []));

function pruefeOffenePosten(lese, perte) {
  const blocks = alleBlocks(lese);
  const treffer = [], fehlen = [];
  for (const name of perte.baustellen) {
    const passende = blocks.filter(({ b }) => titelVon(b).toLowerCase().includes(name.toLowerCase()));
    if (!passende.length) { fehlen.push({ baustelle: name, grund: "nicht im Klassor gefunden" }); continue; }
    const offen = passende.reduce((n, { b }) => n + allePerDay(b).filter((x) => {
      const f = String((x && x.funktion) || "").trim();
      const nm = String((x && x.gemeldet) || (x && x.abgerechnet) || "").trim();
      return f && !nm;
    }).length, 0);
    treffer.push({ baustelle: name, kaesten: passende.length, offenePosten: offen });
  }
  if (fehlen.length) return { stand: "unbekannt", grund: "au moins une Baustelle n'est pas dans la fenêtre lue", fehlen, treffer };
  const leer = treffer.filter((t) => t.offenePosten === 0);
  if (leer.length) return { stand: "offen", grund: "des Baustellen arrivent sans un seul poste ouvert", leer, treffer };
  return { stand: "behoben", treffer };
}

function pruefePerson(lese, name, anr) {
  const blocks = alleBlocks(lese);
  const gefunden = [];
  for (const { b } of blocks) {
    for (const x of allePerDay(b)) {
      const wer = `${(x && x.gemeldet) || ""} ${(x && x.abgerechnet) || ""}`;
      if (!wer.toLowerCase().includes(name.toLowerCase())) continue;
      const nummern = ((b && b.days) || []).map((d) => String((d && d.anr) || "")).filter(Boolean);
      gefunden.push({ baustelle: titelVon(b), funktion: String((x && x.funktion) || ""), anr: nummern });
    }
  }
  if (!gefunden.length) return { stand: "offen", grund: `la personne « ${name} » n'est lue nulle part`, person: name };
  if (anr && !gefunden.some((g) => g.anr.some((a) => a.replace(/\s+/g, "").toUpperCase() === anr.toUpperCase())))
    return { stand: "offen", grund: `« ${name} » est lue, mais sur aucun Kasten portant ${anr}`, person: name, gefunden };
  return { stand: "behoben", person: name, gefunden };
}

function pruefeUhrzeiten(lese, perte) {
  //  LES DEUX MOITIÉS, ICI AUSSI. Chercher la fraction de jour et conclure
  //  « réparé » quand on ne la trouve pas laisserait passer un lecteur qui
  //  JETTE l'heure : zéro fraction de jour, zéro heure, et un vert. La
  //  Baustelle nommée par la mesure doit donc porter une VRAIE heure.
  const schlecht = [];
  for (const { b } of alleBlocks(lese)) {
    ((b && b.days) || []).forEach((d, i) => {
      const u = String((d && d.uhrzeit) || "").trim();
      if (u && perte.verbotenesMuster.test(u)) schlecht.push({ baustelle: titelVon(b), tag: i, uhrzeit: u });
    });
  }

  //  L'heure d'Offenbach est celle que la mesure a prise en flagrant délit
  //  (cellule E30 de l'onglet du 05.10, rendue « 0.875 », c'est à dire 21:00).
  const offenbach = alleBlocks(lese).filter(({ b }) => titelVon(b).toLowerCase().includes("offenbach"));
  const UHR = /\d{1,2}\s*[:.]\s*\d{2}/;
  let mitUhr = 0;
  const gelesen = [];
  for (const { b } of offenbach) {
    for (const d of (b && b.days) || []) {
      const u = String((d && d.uhrzeit) || "").trim();
      if (!u) continue;
      gelesen.push({ baustelle: titelVon(b), uhrzeit: u });
      if (UHR.test(u)) mitUhr += 1;
    }
  }

  if (schlecht.length) return { stand: "offen", grund: "une heure arrive en fraction de jour au lieu d'une heure", schlecht, offenbach: gelesen };
  if (!offenbach.length) return { stand: "unbekannt", grund: "aucune Baustelle « Offenbach » dans la fenêtre lue : le témoin de ce défaut est introuvable" };
  if (!mitUhr) return { stand: "offen", grund: "Offenbach ne porte aucune heure lisible : l'heure n'a pas été réparée, elle a été perdue", offenbach: gelesen };
  return { stand: "behoben", geprueft: "aucune Uhrzeit en fraction de jour, et Offenbach porte une heure", offenbach: gelesen };
}

//  LA FORME SE LIT CHEZ SON PRODUCTEUR, ET J'AI PAYÉ DEUX FOIS POUR L'APPRENDRE.
//
//  07.10.2026, trouvé par la fenêtre Wochenplan en JOUANT cette recette contre
//  sa branche : je lisais un matériel comme `String(m.text || m)`. Or
//  `dispoLesen` rend dans `b.mat` un OBJET
//  `{ tag, name, menge, einheit, status, standort }`, et `String(objet)` donne
//  « [object Object] », qui ne contiendra jamais « FA 55 M ». La recette
//  annonçait donc une perte de matériel sur un lecteur qui le lisait
//  parfaitement — le même défaut que `woche.blocks` contre `week.blocks`, et
//  encore un refus au motif faux.
//
//  La réparation ne consiste pas à recomposer la chaîne moi-même : ce serait
//  une troisième supposition sur la forme. Le lecteur EXPORTE son propre
//  découpeur, `dispoMengeTeilen` (« 130m ATWS » → `{ menge: "130",
//  einheit: "m", name: "ATWS" }`). Les deux côtés passent donc par LUI, et la
//  comparaison porte sur le triplet nom, quantité, unité. Si le classeur change
//  d'écriture demain, les deux côtés changeront ensemble.
const matNorm = (s) => String(s || "").replace(/\s+/g, "").toLowerCase();
const matDrilling = (x) => `${matNorm(x && x.name)}|${matNorm(x && x.menge)}|${matNorm(x && x.einheit)}`;

function pruefeMaterial(lese, perte) {
  const gelesen = alleBlocks(lese).flatMap(({ b }) => ((b && b.mat) || []).map((m) => ({
    drilling: matDrilling(m), name: (m && m.name) || "", menge: (m && m.menge) || "",
    einheit: (m && m.einheit) || "", baustelle: titelVon(b),
  })));
  //  Le même découpeur sur la cible : c'est la seule façon d'être sûr de
  //  comparer deux choses de même nature.
  const gesucht = perte.material.map((m) => ({ mot: m, ...dispoMengeTeilen(m) }));

  const fehlen = [], gefunden = [];
  for (const g of gesucht) {
    const d = matDrilling(g);
    const treffer = gelesen.filter((x) => x.drilling === d);
    if (treffer.length) gefunden.push({ mot: g.mot, drilling: d, baustellen: [...new Set(treffer.map((t) => t.baustelle))] });
    else fehlen.push({ mot: g.mot, drilling: d, gesucht: { name: g.name, menge: g.menge, einheit: g.einheit } });
  }

  if (fehlen.length) {
    //  LA CAUSE SE DISTINGUE : lu AILLEURS (comme un poste de personnel) n'est
    //  pas la même panne que pas lu du tout, et ne se corrige pas au même
    //  endroit.
    const alsPosten = alleBlocks(lese).flatMap(({ b }) => allePerDay(b).map((x) => matNorm((x && x.funktion) || "")));
    for (const f of fehlen) {
      const n = matNorm(f.mot);
      f.cause = alsPosten.some((p) => p.includes(n)) ? "lu comme un poste de personnel" : "pas lu du tout";
    }
    return {
      stand: "offen",
      grund: "du matériel ne devient pas du matériel",
      fehlen, gefunden,
      //  Ce que la recette a VU est dans le rapport : sans cela, un désaccord
      //  sur la forme se rejoue en aveugle.
      gelesenCount: gelesen.length,
    };
  }
  return { stand: "behoben", gefunden, gelesenCount: gelesen.length };
}

function pruefeNummernfelder(lese, perte) {
  //  La perte est un DÉPLACEMENT : la valeur existe, mais dans les remarques au
  //  lieu de son champ. Le lecteur corrigé pose les trois sur le JOUR, dans
  //  `sap`, `shareId` et `pnr` (dispoImport.js, Wortlaut 377).
  //
  //  PREMIÈRE VERSION DE CE CONTRÔLE, ET POURQUOI ELLE ÉTAIT FAUSSE. Elle
  //  cherchait la marque dans les notes et concluait « réparé » quand elle ne
  //  l'y trouvait pas. Un lecteur qui aurait JETÉ les trois valeurs au lieu de
  //  les déplacer l'aurait donc fait passer au vert : une source absente et un
  //  zéro ne disent pas la même chose, et c'est exactement ce que la clause 377
  //  appelle « oublier un détail ». Le contrôle exige donc les DEUX moitiés.
  //
  //  ① LES CHAMPS SONT REMPLIS QUELQUE PART. Sinon le déplacement n'a pas été
  //     réparé, il a été remplacé par une perte sèche.
  const gefuellt = { sap: 0, shareId: 0, pnr: 0 };
  for (const { b } of alleBlocks(lese)) {
    for (const d of (b && b.days) || []) {
      for (const f of Object.keys(gefuellt)) if (String((d && d[f]) || "").trim()) gefuellt[f] += 1;
    }
  }
  const leereFelder = Object.keys(gefuellt).filter((f) => gefuellt[f] === 0);

  //  ② UNE MARQUE RESTÉE EN REMARQUE N'EST UNE PERTE QUE SI SON CHAMP EST VIDE
  //     CE JOUR-LÀ. 07.10.2026, fenêtre Wochenplan : deux exceptions sont
  //     VOULUES et ne doivent pas être comptées comme des pertes.
  //       · la forme couplée dont la suite n'est pas un numéro
  //         (« FFM-16115 / DUA Stopfen ») : la Share-ID part dans son champ et
  //         le reste demeure en remarque ;
  //       · une seconde valeur différente pour un champ déjà rempli le même
  //         jour : le texte brut entier reste en remarque et le premier gagne.
  //     Dans les deux cas le champ EST rempli, donc rien n'a été perdu, et un
  //     contrôle aveugle à cela aurait refusé l'import pour une règle de la
  //     maison.
  //     « G.016183825 » (05.10!A49, Lohr am Main) n'est reconnu ni comme SAP ni
  //     comme Share-ID et reste en remarque, puisque personne ne sait ce que
  //     c'est. Il ne porte aucune des trois marques et n'est donc pas vu ici.
  const FELD_VON_MARKE = { SAP: "sap", "Share-ID": "shareId", Projekt: "pnr" };
  const verloren = [], geduldet = [];
  for (const { b } of alleBlocks(lese)) {
    ((b && b.days) || []).forEach((d, tag) => {
      for (const n of (d && d.notizen) || []) {
        const t = String((n && n.roh) || (n && n.text) || n || "");
        for (const marke of perte.marken) {
          if (!t.toLowerCase().includes(marke.toLowerCase())) continue;
          const feld = FELD_VON_MARKE[marke];
          const wert = String((d && d[feld]) || "").trim();
          const fall = { baustelle: titelVon(b), tag, marke, feld, text: t.slice(0, 80) };
          if (wert) geduldet.push({ ...fall, feldWert: wert, grund: "le champ est rempli ce jour-là : règle voulue" });
          else verloren.push(fall);
        }
      }
    });
  }

  if (leereFelder.length) {
    return {
      stand: "offen",
      grund: `des champs ne sont remplis nulle part : ${leereFelder.join(", ")}`,
      gefuellt, verloren, geduldet,
    };
  }
  if (verloren.length) {
    return {
      stand: "offen",
      grund: "une marque reste en remarque alors que son champ est VIDE ce jour-là",
      gefuellt, verloren, geduldet,
    };
  }
  return {
    stand: "behoben",
    gefuellt,
    //  Ce qui a été toléré reste ÉCRIT : un contrôle qui ne dit pas ce qu'il a
    //  laissé passer ne se relit pas.
    geduldet,
  };
}

// ------------------------------------------------------------
//  4. Le tour, et le verdict.
// ------------------------------------------------------------
function main() {
  const pfad = process.argv[2] || CLASSEUR_PAR_DEFAUT;
  if (!existsSync(pfad)) {
    console.error(`REFUS : le classeur n'est pas là.\n  cherché : ${pfad}\nDonner le chemin en premier argument.`);
    process.exit(2);
  }
  let lese;
  try {
    const wb = XLSX.read(readFileSync(pfad), { type: "buffer", cellDates: false });
    lese = dispoLesen(wb, FENSTER);
  } catch (e) {
    console.error(`REFUS : le classeur n'a pas pu être lu.\n  ${e && e.message ? e.message : e}`);
    process.exit(2);
  }

  const wochen = (lese.wochen || []).map((w) => ({ montag: w.montag || w.tag || "", ...zaehlen(w) }));

  //  UNE LECTURE VIDE N'EST PAS UNE LECTURE. Sans ce garde, tous les contrôles
  //  qui suivent passeraient sur du néant : « la personne n'est lue nulle
  //  part », « le matériel ne devient pas du matériel », et la recette aurait
  //  l'air de mesurer sept pertes alors qu'elle ne mesure rien. C'est la faute
  //  que cette recette a commise à son premier tour.
  if (!wochen.length) {
    console.error(`REFUS : aucune semaine dans la fenêtre ${FENSTER.von} au ${FENSTER.bis}.\n  Le classeur a été lu, mais ses onglets ne coupent pas cette fenêtre.`);
    process.exit(2);
  }
  const ohneKasten = wochen.filter((w) => w.kaesten === 0);
  if (ohneKasten.length) {
    console.error([
      "REFUS : une semaine est lue sans un seul Kasten, et ce n'est pas un zéro.",
      ...ohneKasten.map((w) => `  semaine du ${w.montag} : 0 Kasten`),
      "  Soit le lecteur ne comprend pas cet onglet, soit la forme de sa réponse",
      "  a changé et cette recette lit la mauvaise clé (les Kästen vivent dans",
      "  week.blocks). Les contrôles ne sont PAS joués : sur une lecture vide,",
      "  ils auraient tous annoncé une perte.",
    ].join("\n"));
    process.exit(2);
  }

  const kontrollen = {};
  for (const p of PERTES) {
    if (p.cle === "offene-posten") kontrollen[p.cle] = { mot: p.mot, ...pruefeOffenePosten(lese, p) };
    else if (p.cle === "sa-koordinator") kontrollen[p.cle] = { mot: p.mot, ...pruefePerson(lese, p.person, p.anr) };
    else if (p.cle === "drei-personen") {
      const einzeln = p.personen.map((n) => pruefePerson(lese, n, null));
      const offen = einzeln.filter((x) => x.stand === "offen");
      kontrollen[p.cle] = offen.length
        ? { mot: p.mot, stand: "offen", grund: "des personnes ne sont lues nulle part", offen, einzeln }
        : { mot: p.mot, stand: "behoben", einzeln };
    }
    else if (p.cle === "excel-uhrzeit") kontrollen[p.cle] = { mot: p.mot, ...pruefeUhrzeiten(lese, p) };
    else if (p.cle === "material") kontrollen[p.cle] = { mot: p.mot, ...pruefeMaterial(lese, p) };
    else if (p.cle === "nummernfelder") kontrollen[p.cle] = { mot: p.mot, ...pruefeNummernfelder(lese, p) };
  }

  const offen = Object.entries(kontrollen).filter(([, v]) => v.stand === "offen");
  const unbekannt = Object.entries(kontrollen).filter(([, v]) => v.stand === "unbekannt");
  //  LE VERDICT NE SE CALCULE PAS DEUX FOIS. Un seul endroit décide, et il
  //  compte les DEUX états qui ne sont pas « behoben » : une inconnue n'est
  //  pas une réussite.
  const bereit = offen.length === 0 && unbekannt.length === 0;

  const bericht = {
    was: "Clause 377 — recette du lecteur sur le classeur de la Dispo",
    wann: new Date().toISOString(),
    klassor: pfad,
    fenster: FENSTER,
    statistik: lese.statistik,
    absenzen: (lese.absenzen || []).length,
    wochen,
    kontrollen,
    verdikt: bereit ? "bereit" : "nicht bereit",
    //  Le motif du refus est OBLIGATOIRE : un refus sans sa cause ne se
    //  corrige pas.
    grund: bereit ? "" : [
      offen.length ? `${offen.length} perte(s) encore ouverte(s) : ${offen.map(([k]) => k).join(", ")}` : "",
      unbekannt.length ? `${unbekannt.length} contrôle(s) sans réponse : ${unbekannt.map(([k]) => k).join(", ")}` : "",
    ].filter(Boolean).join(" ; "),
  };

  const ziel = resolve(process.cwd(), `docs/AUTOPILOT/CLAUSE-377-ABNAHME-${bericht.wann.replace(/[:.]/g, "-")}.json`);
  mkdirSync(dirname(ziel), { recursive: true });
  writeFileSync(ziel, JSON.stringify(bericht, null, 2), "utf8");

  console.log(JSON.stringify({ verdikt: bericht.verdikt, grund: bericht.grund, wochen, bericht: ziel }, null, 2));
  process.exit(bereit ? 0 : 1);
}

main();
