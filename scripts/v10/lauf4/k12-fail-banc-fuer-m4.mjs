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
  kraftstoff: "D1", notifications: "D1",
  lohn: "D2", ln: "D2",
  koordination: "D3", verwaltung: "D3", material: "D3", fuhrpark: "D3", unterkunft: "D3",
});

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
      lotEmpfohlen: PARTAGE_S3[p.modul] || "",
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

/** Les comptes de l'en-tête : par lot proposé, par module, par contrôle. */
export function summeVon(zeilen) {
  const compte = (f) => zeilen.reduce((a, z) => { const c = f(z) || "(vide)"; a[c] = (a[c] || 0) + 1; return a; }, {});
  return {
    fail: zeilen.length,
    portes: new Set(zeilen.map((z) => z.porte)).size,
    mitBeweis: zeilen.filter((z) => z.geste && z.beweis).length,
    mitGrund: zeilen.filter((z) => z.grund).length,
    ohneLot: zeilen.filter((z) => !z.lotEmpfohlen).length,
    jeLot: compte((z) => z.lotEmpfohlen),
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
  writeFileSync(ZIEL, alsJson({
    // D'OÙ VIENT CETTE TABLE : sans ce bloc, personne ne peut savoir si elle
    // parle de sa propre tête ou d'une plus vieille.
    herkunft: { ...herkunftVon(beweise), kopf: kopfHash(), erzeugtVon: "scripts/v10/lauf4/k12-fail-banc-fuer-m4.mjs" },
    regel: "Chaque ligne est UNE cellule FAIL de la colonne BANC du Gate Sweep. `lotEmpfohlen` est une RECOMMANDATION tirée du §3, jamais une décision ; un module que le §3 ne nomme pas reçoit un vide et son motif. Le classement (défaut d'app, bruit d'instrument, défaut du Drehbuch) est à M4 : cette table RANGE, elle ne juge pas.",
    summe,
    zeilen,
  }), "utf8");
  console.log(`${ZIEL}: ${summe.fail} FAIL, ${summe.portes} portes, ${summe.ohneLot} sans lot proposé`);
}
