// ============================================================
//  VT2609 · LE CLASSEUR DE DISPO DE LA SEMAINE DU 30.11 AU 06.12.2026
//
//  Concept du LAUF 3, APP-STRUKTUR-LAUF-3.md §4 point 2 : « la semaine du
//  30.11 au 06.12 entre dans le Wochenplan par l'import Excel d'un classeur
//  TIRÉ DU MONDE, au format du classeur Dispo 2026 (3). L'import devient un
//  maillon de la chaîne T2 et prouve les règles 463 à 466 sur des données qui
//  partent ensuite dans le Lohn et le LN. »
//
//  CE QUE CE SCRIPT FAIT, ET CE QU'IL NE FAIT PAS. Il ÉCRIT UN FICHIER, rien
//  d'autre : aucune base n'est touchée, aucun import n'est appliqué. Le
//  classeur se dépose ensuite à l'écran, par l'Import-Vorschau puis par
//  l'import réel, sous le profil de l'Einsatzleitung, le jour que le Drehbuch
//  nomme. C'est l'ÉCRAN qui importe, jamais ce script.
//
//  LE CLASSEUR EST TIRÉ DU MONDE, PAS INVENTÉ. Chaque ligne de personnel vient
//  du sol (src/__tests__/vt2609/welt/datensatz.json) : la Baustelle, le jour,
//  l'heure, la fonction et le nom sont ceux que l'oracle chiffre. Un classeur
//  inventé aurait prouvé le LECTEUR et rien du reste ; celui-ci se relit
//  ensuite dans le Lohn et dans le Leistungsnachweis, et ses nombres doivent
//  fermer. C'est ce qui en fait un maillon de chaîne et pas une sonde.
//
//  LES QUATRE TÊTES DES RÈGLES 463 À 466 SONT ÉCRITES SUR DES LIGNES QUI
//  EXISTENT DÉJÀ, À LA PLACE DU CODE DE LA MAISON — et c'est pour cela
//  qu'aucun euro ne bouge. Le classeur de la Dispo n'écrit pas « 100 SI », il
//  écrit « Absperrposten » ; la règle dit que les deux sont la même fonction.
//  On choisit donc, dans la semaine, la première ligne de personnel qui porte
//  déjà ce code au sol, et on y écrit la tête de la Dispo :
//    « Absperrposten »  sur une ligne 100 SI         → SIPO, code 100   (463 ①)
//    « Helfer ATWS »    sur une ligne 200 ARB        → 200 ARB          (466)
//    « ATWS Helfer »    sur une autre ligne 200 ARB  → 200 ARB          (466)
//    « BED »            sur une ligne 400 ATWS BED   → 400 ATWS BED     (250 (4))
//  L'homme, le jour, la Baustelle, les heures et le code LU sont identiques à
//  ceux du sol : le Lohn, le Leistungsnachweis et l'oracle ne bougent pas d'un
//  centime, et la RÈGLE DE LECTURE se prouve quand même à l'écran. C'est la
//  seule manière de tenir ensemble « prouver 463 à 466 » et « aucune nouvelle
//  donnée n'entre » (clause 480).
//
//  POURQUOI PAS UN POSTE OUVERT. Mesuré au banc à blanc le 08.10 sur ce
//  classeur-ci : une tête seule sur sa ligne, sans nom, n'est reconnue comme
//  un POSTE OUVERT que si l'échelle du texte ne la lit pas autrement. Or
//  « Absperrposten » se lit « consigne de sécurité » et « Helfer ATWS »
//  « matériel » : les quatre têtes partaient en note (`z.hinweise[]`) et la
//  règle n'était pas prouvée du tout. Les lignes du Wortlaut 440 le disent
//  déjà : une tête de ce genre « reste un rôle QUAND UN NOM SUIT ».
//
//  DEUX FICHIERS, ET VOICI POURQUOI (08.10.2026, décision écrite ici).
//  La relecture à blanc par le lecteur de la maison lui-même rend, sur ce
//  classeur, 71 lignes de personnel sur les 73 du sol : « Absperrposten » et
//  « BED » se lisent bien 100 et 400, mais « Helfer ATWS » et « ATWS Helfer »
//  restaient en note. LA CAUSE était nommée et elle n'était pas dans ce
//  script : `personenName` (src/lib/dispoImport.js, « /[\d:@/]/ ») refuse tout
//  nom qui porte un chiffre, et les quinze noms de ce monde portaient leur
//  code (« M06 Andrei Popescu »). La voie du rôle (Wortlaut 440, 463 ② et 466)
//  ne pouvait donc JAMAIS reconnaître une personne de ce monde.
//
//  CE MANQUE EST LEVÉ DEPUIS LE 08.10.2026, PAR LE MONDE ET NON PAR LE
//  LECTEUR (décision 456 de la coordination). Le lecteur a raison de refuser
//  un nom qui porte un chiffre, et il n'a pas bougé d'une ligne. C'est le
//  monde de test qui est passé aux FORMES RÉELLES du classeur :
//    · les quinze hommes portent un nom sans chiffre (« Andrei Popescu ») ;
//      le code M06 reste dans l'id (`m06`), dans `nr` et dans le compte
//      `p-vt2609-m06`, là où il n'est pas lu comme un nom de personne ;
//    · les sept A-Nummern portent la forme que `ANR_FORMEN` reconnaît
//      (« A9001002 », A suivi de quatre chiffres au moins) et non plus
//      « A-VT2609-9002 », que le lecteur ne coupait pas.
//  Aucun euro n'a bougé en le faisant : le sol n'a changé que sur vingt-trois
//  lignes, quinze noms et sept A-Nummern, et `loesung.json` est resté
//  identique au bit près. Un nom et un numéro d'affaire sont des ÉTIQUETTES ;
//  le coût d'une Schicht tient à son homme, à son code, à ses heures et à son
//  taux, jamais à l'orthographe de son nom.
//
//  LES DEUX FICHIERS RESTENT, ET LEURS DEUX RÔLES AVEC EUX, mais ils portent
//  désormais LES MÊMES QUATRE TÊTES :
//    · le classeur de la SEMAINE, destiné à l'import RÉEL ; il se relit sans
//      perdre une seule ligne, les quatre têtes comprises ;
//    · le classeur des RÈGLES, destiné à l'IMPORT-VORSCHAU seule (lecture
//      seule, rien ne s'écrit) ; il est le PIÈCE À MONTRER de 463 à 466 à
//      l'écran, et c'est son nom que le Drehbuch cite au jour de l'aperçu.
//  La distinction « verlustfrei » n'a donc plus d'objet : plus aucune des
//  quatre têtes ne se perd, et la règle 466 se lit au VERT dans les deux.
//
//  LA GRILLE EST CELLE QUE src/lib/dispoImport.js MESURE, et elle est lue chez
//  son producteur, jamais devinée ([[lire-la-forme-chez-son-producteur]]) :
//  sept groupes de six colonnes en A, G, M, S, Y, AE, AK
//  (DISPO_TAG_SPALTEN, DISPO_SPALTEN_SCHRITT) ; ligne 1 = la date, l'abréviation
//  du jour, « Gemeldet als » et « Abgerechnet als » ; une ligne de titre porte
//  le triplet LN / LO / RE aux offsets 1, 2 et 3, le chantier en 0, l'horaire
//  en 4, le Kunde et l'A-Nummer en 5 ; une ligne de personnel porte la fonction
//  en 0, les croix en 1 à 3, le nom déclaré en 4 et le nom facturé en 5.
//
//    node scripts/dispo/lauf3-woche-klasseur.mjs
//    node scripts/dispo/lauf3-woche-klasseur.mjs --ziel <chemin.xlsx>
// ============================================================
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import * as XLSX from "xlsx";
import { DISPO_TAG_SPALTEN, DISPO_SPALTEN_SCHRITT, spalteName } from "../../src/lib/dispoImport.js";

const REPO = process.cwd();
const DATENSATZ = JSON.parse(readFileSync(join(REPO, "src/__tests__/vt2609/welt/datensatz.json"), "utf8"));

/** La semaine que le concept nomme : le lundi 30.11 au dimanche 06.12.2026. */
const MONTAG = "2026-11-30";
const TAGE_KURZ = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];

const plusTage = (iso, n) => { const d = new Date(`${iso}T00:00:00`); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const dd = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(2, 4)}`;

const ma = (id) => DATENSATZ.mitarbeiter.find((m) => m.id === id);
const bs = (key) => DATENSATZ.baustellen.find((b) => b.key === key);

/** Les lignes de plan du sol pour cette semaine, par jour et par Kasten. */
function wocheAusDemBoden() {
  const tage = Array.from({ length: 7 }, (_, d) => plusTage(MONTAG, d));
  // { [d]: Map<"B01|06:00|18:00", { baustelle, von, bis, leute:[maId] }> }
  const jeTag = tage.map(() => new Map());
  for (const [maId, kal] of Object.entries(DATENSATZ.kalender.mitarbeiter)) {
    for (const s of kal.sonder) {
      const d = tage.indexOf(s.datum);
      if (d < 0) continue;
      const cle = `${s.baustelle}|${s.von}|${s.bis}`;
      if (!jeTag[d].has(cle)) jeTag[d].set(cle, { baustelle: s.baustelle, von: s.von, bis: s.bis, leute: [] });
      jeTag[d].get(cle).leute.push({ maId, funktion: s.funktion });
    }
  }
  return { tage, jeTag };
}

/**
 * Les quatre têtes de la Dispo, chacune écrite À LA PLACE du code de la maison
 * sur une ligne qui porte DÉJÀ ce code au sol. L'ordre de la liste est l'ordre
 * de consommation : la première ligne du code rencontrée prend la première
 * tête libre de ce code.
 */
const DISPO_KOEPFE = [
  { code: "100 SI", kopf: "Absperrposten", regel: "463 ① → SIPO (100)" },
  { code: "200 ARB", kopf: "Helfer ATWS", regel: "466 → 200 ARB" },
  { code: "200 ARB", kopf: "ATWS Helfer", regel: "466 → 200 ARB" },
  { code: "400 ATWS BED", kopf: "BED", regel: "250 (4) → 400 ATWS BED" },
];

/** Les deux fichiers portent les mêmes quatre têtes depuis la décision 456 :
 *  aucune ne se perd plus à la relecture. */
function klasseurBauen() {
  const { tage, jeTag } = wocheAusDemBoden();
  const zellen = {};
  const setz = (c, r, v) => { zellen[`${spalteName(c)}${r}`] = typeof v === "number" ? { t: "n", v } : { t: "s", v: String(v) }; };

  // La ligne 1 : l'en-tête de chaque groupe de six colonnes.
  DISPO_TAG_SPALTEN.forEach((b, d) => {
    setz(b, 1, dd(tage[d]));
    setz(b + 1, 1, TAGE_KURZ[d]);
    setz(b + 4, 1, "Gemeldet als");
    setz(b + 5, 1, "Abgerechnet als");
  });

  // Chaque jour empile ses Kästen de haut en bas, dans SA colonne : deux jours
  // ne s'arrêtent pas à la même ligne (c'est la règle que le lecteur a
  // apprise le 07.10, Wortlaut 374 et 377). On garde donc un compteur de
  // ligne par groupe, et on n'aligne rien de force.
  const zeile = DISPO_TAG_SPALTEN.map(() => 3);
  const posten = [];
  const koepfeFrei = DISPO_KOEPFE.map((x) => ({ ...x, benutzt: false }));

  DISPO_TAG_SPALTEN.forEach((b, d) => {
    const kaesten = [...jeTag[d].values()].sort((x, y) => x.baustelle.localeCompare(y.baustelle) || x.von.localeCompare(y.von));
    kaesten.forEach((k) => {
      const b0 = bs(k.baustelle);
      let r = zeile[d];
      // La ligne de TITRE, reconnue par sa structure : LN / LO / RE.
      setz(b, r, b0.name);
      setz(b + 1, r, "LN"); setz(b + 2, r, "LO"); setz(b + 3, r, "RE");
      setz(b + 4, r, `${k.von}-${k.bis}`);
      setz(b + 5, r, `${b0.kunde} ${b0.anr || ""}`.trim());
      r += 1;
      // L'étiquette du Treffpunkt, avec sa valeur dans la même cellule — la
      // forme que le classeur réel écrit deux cents fois dans l'année.
      setz(b, r, `Treffpunkt: ${k.von}`);
      r += 1;
      // Les lignes de PERSONNEL. Le nom facturé est laissé VIDE : vide vaut
      // « wie gemeldet » (clause 242), et c'est l'état du sol.
      for (const p of k.leute) {
        const m = ma(p.maId);
        const kopf = koepfeFrei.find((x) => !x.benutzt && x.code === p.funktion);
        if (kopf) {
          kopf.benutzt = true;
          setz(b, r, kopf.kopf);
          posten.push({ adresse: `${spalteName(b)}${r}`, tag: tage[d], baustelle: k.baustelle,
            kopf: kopf.kopf, code: p.funktion, mitarbeiter: m.name, regel: kopf.regel });
        } else {
          setz(b, r, p.funktion);
        }
        setz(b + 1, r, "X");
        setz(b + 4, r, m.name);
        r += 1;
      }
      // Une ligne vide sépare deux Kästen d'un même jour.
      zeile[d] = r + 1;
    });
  });

  const adressen = Object.keys(zellen);
  const maxC = Math.max(...DISPO_TAG_SPALTEN) + DISPO_SPALTEN_SCHRITT - 1;
  const maxR = Math.max(...zeile, 2);
  const ws = { ...zellen, "!ref": `A1:${spalteName(maxC)}${maxR}` };
  const wb = XLSX.utils.book_new();
  // Le nom de l'onglet suit DISPO_BLATT_MUSTER : « 30.11-06.12.26 ».
  const name = `${MONTAG.slice(8, 10)}.${MONTAG.slice(5, 7)}-${dd(plusTage(MONTAG, 6))}`;
  XLSX.utils.book_append_sheet(wb, ws, name);
  return { wb, name, zellen: adressen.length, posten };
}

const DOSSIER = join(REPO, "docs", "AUTOPILOT", "VT2609");
const ordner = (() => {
  const i = process.argv.indexOf("--ordner");
  return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : DOSSIER;
})();
mkdirSync(ordner, { recursive: true });

const dateien = [
  { datei: "DISPO-LAUF3-KW49.xlsx",
    wozu: "l'import RÉEL de la semaine : il se relit sans perdre une ligne, les quatre têtes comprises" },
  { datei: "DISPO-LAUF3-REGELN-463-466.xlsx",
    wozu: "l'IMPORT-VORSCHAU seule (lecture seule) : la pièce à montrer des règles 463 à 466" },
];

for (const f of dateien) {
  const { wb, name, zellen, posten } = klasseurBauen();
  const ziel = join(ordner, f.datei);
  writeFileSync(ziel, XLSX.write(wb, { type: "buffer", bookType: "xlsx" }));
  console.log("");
  console.log(`${f.datei} — ${f.wozu}`);
  console.log(`  ${ziel}`);
  console.log(`  onglet « ${name} », ${zellen} cellules, ${posten.length} tête(s) de Dispo`);
  for (const p of posten) console.log(`    ${p.adresse}  ${p.tag}  ${p.baustelle}  « ${p.kopf} » au lieu de « ${p.code} » (${p.mitarbeiter})  → ${p.regel}`);
}
console.log("");
console.log("RIEN N'EST APPLIQUÉ : l'import se joue à l'écran, par l'Import-Vorschau puis l'import réel.");
