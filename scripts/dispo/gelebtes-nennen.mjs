// ============================================================
//  LE PAS 2 DE LA CLAUSE 377 — NOMMER LE VÉCU AVANT DE SUPPRIMER.
//
//  « on supprime mais avant on sauvegarde » (le propriétaire, 07.10.2026). La
//  procédure ajoute, au pas 2 : un Kasten qui porte un acte VÉCU ne se supprime
//  pas sans que le propriétaire le voie NOMMÉ. La clause 375 dit que le vécu ne se
//  copie pas ; il ne s'efface pas davantage par commodité.
//
//  CE QUE CE SCRIPT LIT. Un fichier de sauvegarde (le pas 1), c'est à dire une
//  ou plusieurs semaines dépliées, et il rend la liste des Kästen qui portent
//  du vécu, un par un, avec CE QU'ILS PORTENT. Il ne touche aucune base : il
//  lit un fichier et compte.
//
//  ──────────────────────────────────────────────────────────────────────────
//  CE QU'IL NE PEUT PAS VOIR, ET POURQUOI C'EST ÉCRIT ICI EN GROS.
//
//  Le vécu ne vit pas tout entier dans la cellule. `tagDuplizieren.js` le dit
//  en toutes lettres : le statut, « kritisch » et les coches LN, LO, RE sont
//  DANS la case (`VERLEBT_TAG`), mais « les confirmations et les Ist-Zeiten ne
//  vivent pas dans la cellule ». Un scan de matériel non plus.
//
//  Un outil qui dirait « aucun vécu » après n'avoir regardé que la cellule
//  serait donc un FAUX VERT sur le geste le plus dangereux de toute la
//  procédure : celui qui efface. Il ne le dira jamais. Quand il ne trouve rien
//  dans les cellules, il rend « rien DANS LES CASES », nomme les trois sources
//  qu'il n'a pas consultées, et rend un code de sortie qui n'est pas un
//  blanc-seing.
//
//  C'est la règle de la maison sur l'inconnu : une source absente et un zéro
//  disent deux choses différentes, et montrer l'un pour l'autre est la faute
//  qu'on paie le plus cher.
//
//  ET CE QU'IL NE PEUT PAS DÉMÊLER, MESURÉ LE 07.10 SUR LE VRAI CLASSEUR.
//  Lancé sur la lecture des KW 41 et 42, il nomme « Lohr Am Main », lundi et
//  mardi, coche LN = « X ». Ces croix viennent du CLASSEUR : la Dispo les a
//  écrites dans Excel, l'import les pose, et les supprimer puis réimporter les
//  rendrait à l'identique. Une croix que quelqu'un aurait cochée DANS L'APP
//  après l'import, elle, serait perdue.
//
//  Le CHAMP lui-même ne porte aucune provenance, exactement comme
//  `dispoImport.js` le dit de ses champs de base, qu'il présume humains faute
//  de pouvoir trancher. J'en ai d'abord conclu que rien ne pouvait démêler les
//  deux. C'ÉTAIT TROP ABSOLU, et la maison avait déjà la réponse.
//
//  LA SIGNATURE DE LA SEMAINE, trouvée dans l'outil qui a défait l'import du
//  16.09 (`scripts/v10/balayage/excel-import-zuruecknehmen.mjs`) : « aucune
//  cellule ne porte d'identifiant Mitarbeiter (`maId`) : c'est la signature
//  d'une semaine venue d'Excel et jamais touchée par l'écran ». Le parseur ne
//  pose pas d'identifiant ; l'écran, si. Cet outil en fait même un REFUS
//  d'écrire : « une seule cellule avec `maId` » et il s'arrête.
//
//  Le raisonnement ne porte donc pas sur la croix mais sur la SEMAINE : si
//  personne n'a travaillé dans l'écran, personne n'y a coché. C'est une preuve
//  par le haut, et elle ne vaut QUE dans ce sens — des identifiants présents ne
//  disent pas quelle croix fut cochée à la main, seulement que quelqu'un est
//  passé. L'outil rend donc les deux faits côte à côte et ne fusionne pas ce
//  qu'il sait avec ce qu'il suppose.
//
//  Ignorer LN pour rendre le rapport « propre » serait choisir au hasard de
//  perdre la seconde sorte. Le pas 2 dit « un Kasten qui porte du VÉCU ne se
//  supprime pas sans que le propriétaire le voie NOMMÉ » : l'outil nomme, l'homme
//  tranche, et la signature lui donne de quoi trancher vite.
//  ──────────────────────────────────────────────────────────────────────────
//
//  USAGE
//    node scripts/dispo/gelebtes-nennen.mjs <sauvegarde.json>
//
//  Codes de sortie, et aucun ne veut dire « vas-y » :
//    0  aucune trace de vécu DANS LES CASES ; les trois sources hors cellule
//       restent à vérifier à la main, et le script le redit.
//    1  du vécu est trouvé et NOMMÉ : la suppression s'arrête ici et remonte
//       à le propriétaire.
//    2  le fichier n'a pas pu être lu, ou il ne porte aucune semaine.
// ============================================================
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { unpackWeek } from "../../src/lib/woche.js";

//  Les cinq champs du vécu dans la case, repris de `VERLEBT_TAG`
//  (`tagDuplizieren.js`). Le nom de chacun est dit en clair : un rapport qui
//  écrit « re » tout seul n'est pas lisible par qui décide.
const VERLEBT_TAG = {
  status: "le statut de la Schicht",
  kritisch: "la marque « kritisch »",
  ln: "la coche LN (Leistungsnachweis)",
  lo: "la coche LO",
  re: "la coche RE (Rechnung)",
};
//  Sur une ligne de matériel : ce qui prouve qu'on y a touché pour de vrai.
const VERLEBT_MATERIAL = {
  status: "l'état du matériel (sortie, scan)",
  standort: "le lieu où le matériel se trouve",
};
//  Les sources que ce script NE LIT PAS, nommées pour que la vérification
//  manuelle sache où aller.
const NICHT_GELESEN = [
  "les confirmations (Zusagen) : elles ne vivent pas dans la cellule",
  "les Ist-Zeiten de la saisie des temps : elles ne vivent pas dans la cellule",
  "les scans de matériel enregistrés hors de la ligne de matériel",
];

const txt = (v) => String(v == null ? "" : v).trim();
//  DEUX FORMES ENTRENT ICI, ET L'UNE D'ELLES EST COMPACTE.
//
//  La sortie de `dispoLesen` est DÉPLIÉE. La sauvegarde du pas 1, elle, vient
//  de `plan:week:*`, que la base garde sous la forme COMPACTE de `packWeek` :
//  un Kasten y porte les clés `a, rn, t, d, p, m` et ses jours sont des
//  tableaux de positions. Lue sans être dépliée, une semaine compacte rend zéro
//  personne, zéro matériel et AUCUNE trace de vécu — donc un rapport qui dit
//  « rien à signaler » juste avant une suppression. Mesuré le 07.10 sur le
//  staging, où 48 Kästen rendaient 0 personne.
//
//  La forme compacte se reconnaît à ses clés, et on la déplie avec la fonction
//  de la maison, jamais à la main.
const istKompakt = (b) => !!b && typeof b === "object" && !Array.isArray(b)
  && ("t" in b || "d" in b) && !("titles" in b) && !("days" in b);

function blocksVon(w) {
  const roh = (w && w.week && w.week.blocks) || (w && w.blocks) || [];
  if (!roh.length || !istKompakt(roh[0])) return roh;
  const quelle = (w && w.week) || w;
  try { return (unpackWeek(quelle) || {}).blocks || []; }
  catch { return roh; }
}
const titelVon = (b) => ((b && b.titles) || []).find(Boolean) || "(Kasten sans nom)";
const TAGE = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];

function vecuDesKastens(b) {
  const traces = [];
  ((b && b.days) || []).forEach((D, i) => {
    for (const [feld, sinn] of Object.entries(VERLEBT_TAG)) {
      const v = txt(D && D[feld]);
      if (v) traces.push({ wo: `jour ${TAGE[i] || i}`, feld, sinn, wert: v });
    }
  });
  for (const m of (b && b.mat) || []) {
    for (const [feld, sinn] of Object.entries(VERLEBT_MATERIAL)) {
      const v = txt(m && m[feld]);
      if (v) traces.push({ wo: `matériel « ${txt(m.name) || "?"} » (jour ${TAGE[Number(m.tag)] || m.tag})`, feld, sinn, wert: v });
    }
  }
  //  `marken.kopiertVon` n'est PAS du vécu : c'est la trace d'une copie que le
  //  planificateur n'a pas encore touchée. La confondre avec un acte vécu
  //  bloquerait des suppressions légitimes, et un outil qui refuse trop finit
  //  par être contourné.
  return traces;
}

function main() {
  const pfad = process.argv[2];
  if (!pfad) {
    console.error("REFUS : donner le fichier de sauvegarde en argument.\n  node scripts/dispo/gelebtes-nennen.mjs <sauvegarde.json>");
    process.exit(2);
  }
  let daten;
  try { daten = JSON.parse(readFileSync(pfad, "utf8")); }
  catch (e) {
    console.error(`REFUS : le fichier n'a pas pu être lu.\n  ${pfad}\n  ${e && e.message ? e.message : e}`);
    process.exit(2);
  }

  //  La sauvegarde peut être la sortie de `dispoLesen` (`{ wochen: [...] }`) ou
  //  une liste de semaines. Les deux formes sont acceptées, et toute AUTRE
  //  forme est refusée au lieu d'être devinée : deviner une forme est la faute
  //  que cette campagne a déjà payée deux fois.
  const wochen = Array.isArray(daten) ? daten : (daten && Array.isArray(daten.wochen) ? daten.wochen : null);
  if (!wochen) {
    console.error([
      "REFUS : le fichier ne porte aucune semaine reconnaissable.",
      "  Attendu : un tableau de semaines, ou un objet { wochen: [...] }.",
      `  Lu : ${daten && typeof daten === "object" ? `un objet aux clés ${Object.keys(daten).slice(0, 8).join(", ")}` : typeof daten}.`,
    ].join("\n"));
    process.exit(2);
  }
  if (!wochen.length) {
    console.error("REFUS : la sauvegarde porte zéro semaine. Une sauvegarde vide ne protège rien.");
    process.exit(2);
  }

  const betroffen = [];
  const signaturen = [];
  let kaesten = 0;
  for (const w of wochen) {
    const bs = blocksVon(w);
    kaesten += bs.length;
    //  LA SIGNATURE DE LA SEMAINE (voir l'en-tête) : un identifiant Mitarbeiter
    //  ne peut venir que de l'écran, jamais du parseur du classeur.
    const mitIds = [];
    for (const b of bs) {
      for (const p of (b && b.pers) || []) {
        for (const x of (p && p.perDay) || []) {
          if (txt(x && x.maId) || txt(x && x.abMaId)) { mitIds.push(titelVon(b)); break; }
        }
      }
    }
    signaturen.push({
      woche: txt(w && (w.montag || w.tag)),
      kaesten: bs.length,
      kaestenMitIdentifikator: [...new Set(mitIds)].length,
      beruehrt: mitIds.length > 0,
      sinn: mitIds.length
        ? "quelqu'un a travaillé dans l'écran sur cette semaine : une coche a PU y être posée à la main"
        : "aucun identifiant Mitarbeiter : personne n'a travaillé dans l'écran, donc aucune coche n'y a été posée à la main",
    });
    for (const b of bs) {
      const traces = vecuDesKastens(b);
      if (traces.length) betroffen.push({ woche: txt(w && (w.montag || w.tag)), kasten: titelVon(b), traces });
    }
  }
  if (!kaesten) {
    console.error("REFUS : les semaines sont là mais ne portent aucun Kasten. Lecture incomplète ou mauvaise clé ; rien n'est prononcé.");
    process.exit(2);
  }

  const bericht = {
    was: "Clause 377, pas 2 — le vécu nommé avant la suppression",
    wann: new Date().toISOString(),
    quelle: resolve(pfad),
    wochen: wochen.length, kaesten,
    mitVerlebtem: betroffen.length,
    betroffen,
    signaturen,
    nichtGelesen: NICHT_GELESEN,
    verdikt: betroffen.length ? "vécu trouvé, la suppression s'arrête" : "rien dans les cases",
  };
  const ziel = resolve(process.cwd(), `docs/AUTOPILOT/CLAUSE-377-GELEBTES-${bericht.wann.replace(/[:.]/g, "-")}.json`);
  mkdirSync(dirname(ziel), { recursive: true });
  writeFileSync(ziel, JSON.stringify(bericht, null, 2), "utf8");

  if (betroffen.length) {
    console.log([
      `VÉCU TROUVÉ : ${betroffen.length} Kasten sur ${kaesten}. La suppression s'arrête ici.`,
      ...betroffen.flatMap((x) => [
        `  · semaine ${x.woche} — ${x.kasten}`,
        ...x.traces.map((t) => `      ${t.wo} : ${t.sinn} = « ${t.wert} »`),
      ]),
      "",
      "LA SIGNATURE DE CHAQUE SEMAINE, qui dit si l'écran y est passé :",
      ...signaturen.map((s) => `  · ${s.woche} (${s.kaesten} Kästen) : ${s.sinn}`),
      "",
      "  Cette signature ne vaut que sur une sauvegarde de la BASE. Sur une",
      "  lecture du classeur elle est vraie d'avance — le parseur ne pose jamais",
      "  d'identifiant — et ne prouve donc rien.",
      "",
      "Ces Kästen remontent à le propriétaire NOMMÉS, un par un. La clause 375 dit que",
      "le vécu ne se copie pas ; il ne s'efface pas davantage par commodité.",
      `Rapport : ${ziel}`,
    ].join("\n"));
    process.exit(1);
  }

  console.log([
    `Rien dans les cases : ${kaesten} Kästen sur ${wochen.length} semaine(s), aucune trace de vécu.`,
    "",
    "CE N'EST PAS UN BLANC-SEING. Trois sources n'ont PAS été lues, parce",
    "qu'elles ne vivent pas dans la cellule :",
    ...NICHT_GELESEN.map((s) => `  · ${s}`),
    "",
    "Elles se vérifient à la main avant de supprimer quoi que ce soit.",
    `Rapport : ${ziel}`,
  ].join("\n"));
  process.exit(0);
}

main();
