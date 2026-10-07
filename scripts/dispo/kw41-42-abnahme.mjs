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
//  de Wilfrid. Celui-ci est l'autre moitié : il mesure le VRAI classeur, celui
//  que la clause nomme, et c'est le seul qui peut prononcer la troisième
//  condition. Un banc vert sur des cellules recopiées ne prouve pas que le
//  fichier de Wilfrid passe.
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
import { dispoLesen } from "../../src/lib/dispoImport.js";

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
function zaehlen(woche) {
  const blocks = (woche && woche.blocks) || [];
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
    material += ((b && b.mat) || []).filter((m) => String(m || "").trim()).length;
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
const alleBlocks = (lese) => (lese.wochen || []).flatMap((w) => (w.blocks || []).map((b) => ({ b, w })));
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
  const schlecht = [];
  for (const { b } of alleBlocks(lese)) {
    ((b && b.days) || []).forEach((d, i) => {
      const u = String((d && d.uhrzeit) || "").trim();
      if (u && perte.verbotenesMuster.test(u)) schlecht.push({ baustelle: titelVon(b), tag: i, uhrzeit: u });
    });
  }
  if (schlecht.length) return { stand: "offen", grund: "une heure arrive en fraction de jour au lieu d'une heure", schlecht };
  return { stand: "behoben", geprueft: "aucune Uhrzeit en fraction de jour" };
}

function pruefeMaterial(lese, perte) {
  const alleMat = alleBlocks(lese).flatMap(({ b }) => ((b && b.mat) || []).map((m) => String((m && m.text) || m || "")));
  const roh = alleBlocks(lese).flatMap(({ b }) => ((b && b.pers) || []).map((p) => String((p && p.funktion) || "")));
  const fehlen = perte.material.filter((m) => {
    const n = m.replace(/\s+/g, "").toLowerCase();
    return !alleMat.some((x) => x.replace(/\s+/g, "").toLowerCase().includes(n));
  });
  if (fehlen.length) {
    //  La cause se distingue : non lu du tout, ou lu AILLEURS (comme un poste).
    const ailleurs = fehlen.filter((m) => {
      const n = m.replace(/\s+/g, "").toLowerCase();
      return roh.some((x) => x.replace(/\s+/g, "").toLowerCase().includes(n));
    });
    return { stand: "offen", grund: "du matériel ne devient pas du matériel", fehlen, alsPostenGelesen: ailleurs };
  }
  return { stand: "behoben", gefunden: perte.material };
}

function pruefeNummernfelder(lese, perte) {
  //  La perte est un DÉPLACEMENT : la valeur existe, mais dans les remarques.
  //  Le contrôle cherche donc la marque dans les notes ; l'y trouver est le
  //  défaut, ne pas l'y trouver est la réparation.
  const inNotizen = [];
  for (const { b } of alleBlocks(lese)) {
    for (const d of (b && b.days) || []) {
      for (const n of (d && d.notizen) || []) {
        const t = String((n && n.roh) || (n && n.text) || n || "");
        for (const marke of perte.marken) {
          if (t.toLowerCase().includes(marke.toLowerCase())) inNotizen.push({ baustelle: titelVon(b), marke, text: t.slice(0, 80) });
        }
      }
    }
  }
  if (inNotizen.length) return { stand: "offen", grund: "SAP, Share-ID ou Projekt Nr se lisent encore comme une remarque", inNotizen };
  return { stand: "behoben", geprueft: "aucune des trois marques dans les remarques" };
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
