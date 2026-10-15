// ============================================================
//  K12 → M4 : LES FAIL DU BANC, RANGÉS, AVEC LEUR LIGNE DE PREUVE
//  (15.10.2026, demande de la coordination)
//
//  POURQUOI CE PRODUCTEUR EXISTE. M4 est le goulot du chantier : D1, D2 et
//  D3 attendent sa file pour corriger, et elle TRIE À LA MAIN ce que le
//  registre du Gate Sweep sait déjà ranger. Chaque cellule FAIL de la
//  colonne BANC porte déjà, dans le registre, tout ce qu'un tri demande :
//  la porte, son contrôle, son module, son fichier et sa ligne de SOURCE,
//  et la ligne de PREUVE qui l'a fait rougir (le geste, le fichier
//  BEWEIS-BANC-<jour>, la ligne, le statut brut, le motif de la recette).
//  Les recopier à la main serait une seconde vérité sur la même mesure.
//
//  CE QU'IL NE FAIT PAS. Il n'écrit PAS `FILE-DES-DEFAUTS.md` : cette file
//  est à M4, et deux lots n'écrivent jamais le même fichier. Il ne JUGE
//  rien non plus — classer un FAIL en défaut d'app, en bruit d'instrument
//  ou en défaut du Drehbuch est le métier de M4, pas le mien. Il RANGE, et
//  il nomme ce qu'il ne sait pas.
//
//  RIEN À LA MAIN. La table naît ici, d'une course de l'instrument, avec
//  son bloc `herkunft` : l'empreinte du lecteur, la tête mesurée et la
//  fenêtre lue. Personne ne doit pouvoir lire cette table en croyant
//  qu'elle parle d'aujourd'hui si elle a été produite par une tête plus
//  vieille que la sienne.
//
//  Usage :  node scripts/v10/lauf4/k12-fail-banc-fuer-m4.mjs
// ============================================================
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { execSync } from "node:child_process";
import { balayen, KONTROLLEN } from "../gardes/gate-sweep.mjs";
import {
  beweiseLaden, spaltenFuerTore, herkunftVon, FAIL, LAUF4_DIR, RACINE,
} from "./register-spalten.mjs";

/**
 * LE PARTAGE DES DÉFAUTS D'APP, tel que le concept l'écrit (LANCEMENT-CLOUD-
 * LAUF-4.md §3, lignes D1, D2, D3) — RECOPIÉ D'UN DOCUMENT, DONC CITÉ ICI
 * POUR QU'ON PUISSE LE VÉRIFIER, et jamais deviné. Les clefs sont les mots
 * du §3 ; la valeur est le module du registre quand il porte le même nom.
 *   D1 : plan, Schicht, Kraftstoff, notifications
 *   D2 : Lohn, Finanzen, Büro, LN, i18n
 *   D3 : Koordination, Verwaltung, Material, Fuhrpark, Unterkunft
 * Un module que le §3 ne nomme PAS ne reçoit pas de lot : il reçoit un vide
 * et un motif. Inventer un propriétaire serait exactement la faute que ce
 * registre existe pour empêcher.
 */
export const PARTAGE_S3 = Object.freeze({
  // Les neuf modules que le §3 nomme lui-même.
  kraftstoff: "D1", notifications: "D1",
  lohn: "D2", ln: "D2",
  koordination: "D3", verwaltung: "D3", material: "D3", fuhrpark: "D3", unterkunft: "D3",

  // LES 21 MODULES QUE LE §3 NE NOMMAIT PAS — signé par COORD le 15.10.2026,
  // sur la recommandation de K12 : partage par VOLUME, aucun module coupé en
  // deux. Mesuré avant de recommander : D1 ne portait que 9 FAIL, D2 93 et
  // D3 141, pendant que 223 n'avaient aucun propriétaire. Le partage posé
  // rend 81 / 147 / 238.
  //
  // DEUX RÉSERVES DITES À LA SIGNATURE, et tranchées par COORD :
  //  · `lib` (50) est transversal et pourrait se découper par sous-chemin
  //    réel. NE PAS le découper maintenant : le partage d'abord, pour que
  //    trois fenêtres travaillent ; le découpage se fera si D1 bute dessus,
  //    et ce sera alors une mesure, pas une prévision.
  //  · ce partage équilibre le NOMBRE, pas la DIFFICULTÉ, que K12 ne sait pas
  //    mesurer d'où il est. Si elle se révèle disproportionnée, D1, D2 ou D3
  //    le dira par la mesure et COORD rééquilibrera à ce moment-là.
  // D1 — les transversaux et le socle (+81)
  lib: "D1", notation: "D1", data: "D1", dateien: "D1", verlauf: "D1",
  // D2 — ce qui compte, clôt et décompte, près de ses Finanzen (+147)
  zeitbefund: "D2", statistik: "D2", antraege: "D2", abschluss: "D2",
  // D3 — l'exploitation et ses annexes (+238)
  smart: "D3", datencenter: "D3", fahrgemeinschaft: "D3", projekte: "D3",
  dokumentation: "D3", durchfuehrung: "D3", einsatzsteuerung: "D3",
  anschlaege: "D3", bestaetigung: "D3", chat: "D3", demo: "D3", todo: "D3",
});

/** Qui a signé quelle part : une ligne de la table doit pouvoir le dire. */
export const PARTAGE_QUELLE = Object.freeze({
  kraftstoff: "§3", notifications: "§3", lohn: "§3", ln: "§3", koordination: "§3",
  verwaltung: "§3", material: "§3", fuhrpark: "§3", unterkunft: "§3",
});
const SIGNATUR = "signé par COORD le 15.10, recommandation de K12, partage par volume";

const SANS_LOT = "module absent du partage du §3 — propriétaire à signer par la coordination";

export function failBancVon({ tore = null, beweise = null } = {}) {
  const T = tore || balayen();
  const B = beweise || beweiseLaden();
  const SP = spaltenFuerTore(T, B);
  const parPorte = new Map(T.map((t) => [t.porte, t]));
  const zeilen = [];
  for (const t of SP.tore) for (const k of KONTROLLEN) {
    const c = t.kontrollen[k].banc;
    if (!c || c.stand !== FAIL) continue;
    const p = parPorte.get(t.porte) || {};
    const b = c.beweis || {};
    zeilen.push({
      // CE QUE M4 RANGE : la porte et son fichier:ligne de source.
      porte: t.porte,
      kontrolle: k,
      modul: p.modul || "",
      schreibend: !!p.schreibend,
      quelle: p.datei && p.zeile ? `${p.datei}:${p.zeile}` : "",
      // LE PROPRIÉTAIRE PROPOSÉ, jamais décidé ici.
      lot: PARTAGE_S3[p.modul] || "",
      lotQuelle: PARTAGE_S3[p.modul] ? (PARTAGE_QUELLE[p.modul] || SIGNATUR) : "",
      lotGrund: PARTAGE_S3[p.modul] ? "" : SANS_LOT,
      // LA PREUVE QUI L'A FAIT ROUGIR, telle que la recette l'a écrite.
      geste: b.geste || "",
      beweis: b.datei && b.zeile ? `${b.datei}:${b.zeile}` : "",
      statut: b.statut || "",
      // Le motif est celui de la recette : je ne le réécris pas.
      grund: b.grund || "",
      // Combien de lignes de preuve ont visé cette cellule (une cellule
      // peut avoir été jouée plusieurs fois ; c'est la dernière qui colore).
      n: c.n || 1,
    });
  }
  // Un ordre STABLE, pour qu'un diff de cette table se lise : le module (c'est
  // par lui que D1-D3 prennent leur part), puis la porte, puis le contrôle
  // dans l'ordre du cahier.
  const rang = new Map(KONTROLLEN.map((k, i) => [k, i]));
  zeilen.sort((a, b) =>
    a.modul.localeCompare(b.modul) || a.porte.localeCompare(b.porte) || rang.get(a.kontrolle) - rang.get(b.kontrolle));
  return { zeilen, tore: T, spalten: SP, beweise: B };
}

/**
 * LE PIÈGE DE K2, CHERCHÉ DANS CETTE TABLE AU LIEU D'ÊTRE SUPPOSÉ.
 *
 * La coordination avertit (15.10) que neuf gestes de la famille du paramètre
 * unique sont des FAUX ROUGES CONTRE UNE GARDE SAINE : le registre attendait
 * un refus, l'app refusait correctement, et l'enveloppe du banc a désarmé la
 * garde. Un lecteur qui ouvre une entrée de file contre un de ceux-là accuse
 * du code juste.
 *
 * Les neuf ne sont pas publiés nommément, donc K12 ne les devine pas. Mais la
 * SIGNATURE se cherche : un contrôle de REFUS dont le motif dit que l'écriture
 * est passée. Cette fonction la cherche, et le résultat est une BORNE, pas une
 * liste des neuf.
 *
 * CE QUE LA RECHERCHE A RENDU, ET POURQUOI ELLE CORRIGE L'AVERTISSEMENT.
 * Une seule cellule des 466 porte la signature — et en la LISANT, le mécanisme
 * n'est pas celui annoncé. `bestaetigungRepository.zeileEntfernt` prend des
 * paramètres POSITIONNELS (`tag, bi, pi, grund = ""`), et la preuve dit
 * `aufruf.modus = "objet"` : l'enveloppe est partie dans `tag`, `bi` et `pi`
 * sont restés `undefined`, donc `r.geaendert.length` valait 0 et la porte a
 * rendu `{ verschoben: 0, entfernt: 0 }` SANS JAMAIS ATTEINDRE SA GARDE. Le
 * faux rouge est réel ; mais la garde n'a pas été désarmée après avoir
 * fonctionné — elle n'a pas été jouée du tout, car rien n'a été effacé. Le
 * verdict juste est NICHT_SPIELBAR, et le propriétaire est le banc.
 *
 * Les 153 autres FAIL de MISSING REASON disent « G0 affirmé, mais le geste
 * sans motif est refusé » : c'est l'AUTRE direction, déjà analysée par K2 dans
 * `banc/pruefer.mjs` (sur 154, seuls 32 ont un refus qui parle du motif). Ils
 * ne sont pas le piège, et je ne les range pas avec lui.
 */
const SIGNATUR_REFUS_SUPPRIME = /sans « grund », l'écriture passe|refus attendu.*(ok|accept)/i;

export function piegeKandidaten(zeilen) {
  const kandidaten = zeilen.filter((z) => SIGNATUR_REFUS_SUPPRIME.test(z.grund));
  return {
    gemeldet: "9 REFUS-SUPPRIME (K2 via COORD, 15.10) — identifiants non publiés",
    inDieserTafel: kandidaten.length,
    missingReason: zeilen.filter((z) => z.kontrolle === "MISSING REASON").length,
    warnung: kandidaten.length
      ? "NE PAS ouvrir d'entrée de file contre ces cellules sans les relire : le FAIL y est faux. Sur la seule cellule trouvée, la porte prend des paramètres POSITIONNELS et le banc l'a appelée en mode `objet` : elle n'a rien effacé et n'a donc jamais atteint sa garde. Verdict juste : NICHT_SPIELBAR ; propriétaire : le banc, pas l'app."
      : "aucune cellule de cette table ne porte la signature du piège",
    zellen: kandidaten.map((z) => ({ porte: z.porte, kontrolle: z.kontrolle, lot: z.lot, quelle: z.quelle, beweis: z.beweis })),
  };
}

/** Les comptes de l'en-tête : par lot proposé, par module, par contrôle. */
export function summeVon(zeilen) {
  const compte = (f) => zeilen.reduce((a, z) => { const c = f(z) || "(vide)"; a[c] = (a[c] || 0) + 1; return a; }, {});
  return {
    fail: zeilen.length,
    portes: new Set(zeilen.map((z) => z.porte)).size,
    mitBeweis: zeilen.filter((z) => z.geste && z.beweis).length,
    mitGrund: zeilen.filter((z) => z.grund).length,
    ohneLot: zeilen.filter((z) => !z.lot).length,
    jeLot: compte((z) => z.lot),
    jeModul: compte((z) => z.modul),
    jeKontrolle: compte((z) => z.kontrolle),
  };
}

/** Une ligne par défaut : la table pèse, et un diff doit rester lisible. */
function alsJson(o) {
  const { zeilen, ...kopf } = o;
  const stuecke = Object.entries(kopf).map(([k, v]) => ` ${JSON.stringify(k)}: ${JSON.stringify(v)}`);
  stuecke.push(` "zeilen": [\n` + zeilen.map((x) => "  " + JSON.stringify(x)).join(",\n") + "\n ]");
  return "{\n" + stuecke.join(",\n") + "\n}\n";
}

function kopfHash() {
  try { return execSync("git rev-parse --short HEAD", { cwd: RACINE }).toString().trim(); } catch { return ""; }
}

const ZIEL = join(LAUF4_DIR, "FAIL-BANC-K12-POUR-M4.json");

if (import.meta.url === `file://${process.argv[1]}`) {
  const { zeilen, beweise } = failBancVon();
  const summe = summeVon(zeilen);
  const piege = piegeKandidaten(zeilen);
  writeFileSync(ZIEL, alsJson({
    // D'OÙ VIENT CETTE TABLE : sans ce bloc, personne ne peut savoir si elle
    // parle de sa propre tête ou d'une plus vieille.
    herkunft: { ...herkunftVon(beweise), kopf: kopfHash(), erzeugtVon: "scripts/v10/lauf4/k12-fail-banc-fuer-m4.mjs" },
    regel: "Chaque ligne est UNE cellule FAIL de la colonne BANC du Gate Sweep. `lot` dit qui corrige, et `lotQuelle` dit QUI L'A DÉCIDÉ : « §3 » pour les neuf modules que le concept nomme, et la signature de COORD du 15.10 pour les 21 autres, posés sur la recommandation de K12 (partage par volume, aucun module coupé). Un module qu'aucun des deux ne nomme recevrait un vide et son motif. Le classement (défaut d'app, bruit d'instrument, défaut du Drehbuch) est à M4 : cette table RANGE, elle ne juge pas.",
    summe,
    // L'AVERTISSEMENT QUI ÉVITE D'ACCUSER DU CODE JUSTE. Il est CALCULÉ : si la
    // donnée change, le compte change avec elle, et personne ne lira une
    // phrase qui a cessé d'être vraie.
    piege,
    zeilen,
  }), "utf8");
  console.log(`${ZIEL}: ${summe.fail} FAIL, ${summe.portes} portes, ${summe.ohneLot} sans lot proposé`);
  console.log(`piège REFUS-SUPPRIME : ${piege.inDieserTafel} cellule(s) sur ${summe.fail}, MISSING REASON ${piege.missingReason}`);
}
