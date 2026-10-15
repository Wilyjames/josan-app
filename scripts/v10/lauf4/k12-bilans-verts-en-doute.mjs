// ============================================================
//  K12 → LA COORDINATION ET K13 : QUELLES LIGNES DE BILAN CITENT UN VERT
//  MIS EN DOUTE, ET COMBIEN RESTENT CITABLES
//  (15.10.2026, question ④ de la coordination)
//
//  POURQUOI. « Un bilan qui cite un vert faux contamine tout ce qu'on lira
//  après lui. » La coordination doit savoir, AVANT d'ouvrir une porte de
//  phase, combien de lignes restent citables en l'état et dans combien de
//  bilans. Ce producteur le mesure ; il ne corrige rien.
//
//  CE QU'IL N'ÉCRIT PAS, ET POURQUOI. Les `BILAN-*.md` sont les fichiers de
//  K13 (§3 : « le bilan, BEFUNDE, KAMPAGNE »). Deux lots n'écrivent jamais le
//  même fichier : ce producteur LIT les bilans et rend une table à part. Le
//  marquage des lignes, dans les bilans, est à K13 — avec le motif et la date
//  que cette table lui donne, pour qu'il n'ait rien à redécouvrir.
//
//  LA PORTÉE EST CELLE QUE K12 A VÉRIFIÉE, et ses limites sont dites : les
//  HUIT PORTES de la famille du paramètre unique sont confirmées deux fois
//  (le compte de la coordination dit 8, la dérivation en rend 8 ; et
//  l'empreinte de ces huit portes dans les bilans rend 15 bilans sur 30,
//  exactement son compte). Mais le compte de GESTES de la coordination
//  (36 gestes, 22 FAIL, 9 PASS, 5 absents) n'a pas pu être reproduit : quatre
//  dérivations en rendent 14, dont 7 FAIL et 6 PASS. Cette table compte donc
//  les lignes qui citent une PORTE de la famille, pas les lignes qui citent
//  un geste de sa liste — et elle le dit sur chaque ligne, au lieu de laisser
//  croire à une précision qu'elle n'a pas.
//
//  Usage :  node scripts/v10/lauf4/k12-bilans-verts-en-doute.mjs
// ============================================================
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { execSync } from "node:child_process";
import { VERTS_EN_DOUTE, LAUF4_DIR, RACINE } from "./register-spalten.mjs";

const ZIEL = join(LAUF4_DIR, "BILANS-VERTS-EN-DOUTE-K12.json");
const BILAN = /^BILAN-.*\.md$/;

/** Les portes que les dettes ouvertes bornent (celles dont la portée est une liste). */
export function toreInZweifel() {
  const raus = new Map();
  for (const d of VERTS_EN_DOUTE) {
    if (!d.offen || !d.tore) continue;
    for (const t of d.tore) raus.set(t, d.id);
  }
  return raus;
}

export function bilanzeilenVon({ dir = LAUF4_DIR } = {}) {
  const tore = toreInZweifel();
  const namen = [...tore.keys()];
  // Le nom LE PLUS LONG d'abord : sans cela `…zurueckziehen` capterait les
  // lignes de `…zurueckziehenAlle` et le compte serait faux par préfixe.
  namen.sort((a, b) => b.length - a.length);
  const dateien = readdirSync(dir).filter((n) => BILAN.test(n)).sort();
  const zeilen = [];
  for (const datei of dateien) {
    const text = readFileSync(join(dir, datei), "utf8").split("\n");
    text.forEach((l, i) => {
      const treffer = namen.filter((n) => l.includes(n));
      if (!treffer.length) return;
      // La porte citée est la plus longue qui apparaisse : un préfixe ne compte pas.
      const porte = treffer[0];
      zeilen.push({
        datei,
        zeile: i + 1,
        porte,
        dette: tore.get(porte),
        // Le texte est coupé : une table n'a pas à recopier un bilan.
        auszug: l.trim().slice(0, 160),
      });
    });
  }
  return { dateien, zeilen };
}

function kopfHash() {
  try { return execSync("git rev-parse --short HEAD", { cwd: RACINE }).toString().trim(); } catch { return ""; }
}

function alsJson(o) {
  const { zeilen, ...kopf } = o;
  const st = Object.entries(kopf).map(([k, v]) => ` ${JSON.stringify(k)}: ${JSON.stringify(v)}`);
  st.push(` "zeilen": [\n` + zeilen.map((x) => "  " + JSON.stringify(x)).join(",\n") + "\n ]");
  return "{\n" + st.join(",\n") + "\n}\n";
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { dateien, zeilen } = bilanzeilenVon();
  const betroffene = new Set(zeilen.map((z) => z.datei));
  const summe = {
    bilanzen: dateien.length,
    bilanzenBetroffen: betroffene.size,
    bilanzenSauber: dateien.length - betroffene.size,
    zeilenInZweifel: zeilen.length,
    jeBilanz: Object.fromEntries([...betroffene].sort().map((d) => [d, zeilen.filter((z) => z.datei === d).length])),
    jePorte: Object.fromEntries([...new Set(zeilen.map((z) => z.porte))].sort()
      .map((p) => [p, zeilen.filter((z) => z.porte === p).length])),
  };
  writeFileSync(ZIEL, alsJson({
    herkunft: { kopf: kopfHash(), erzeugtVon: "scripts/v10/lauf4/k12-bilans-verts-en-doute.mjs", am: new Date().toISOString().slice(0, 10) },
    regel: "Une ligne est comptée EN DOUTE si elle cite une porte d'une dette ouverte de VERTS_EN_DOUTE dont la portée est bornée par une liste de portes. Le marquage dans les BILAN-*.md est à K13 : cette table mesure, elle ne corrige pas. La portée est la PORTE, pas le geste : le compte de gestes de la coordination n'a pas pu être reproduit, et cette table ne feint pas une précision qu'elle n'a pas.",
    dettes: VERTS_EN_DOUTE.filter((d) => d.offen).map((d) => d.id),
    summe,
    zeilen,
  }), "utf8");
  console.log(`${ZIEL}`);
  console.log(`bilans ${summe.bilanzen} · touchés ${summe.bilanzenBetroffen} · SAINS ${summe.bilanzenSauber} · lignes en doute ${summe.zeilenInZweifel}`);
}
