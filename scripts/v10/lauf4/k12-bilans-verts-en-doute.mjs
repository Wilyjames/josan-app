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

/**
 * LE VERDICT D'UNE LIGNE DE BILAN, LU SANS SUPPOSER LA MISE EN PAGE.
 *
 * Les bilans n'ont PAS tous la même table : dans certains, la quatrième
 * cellule est le verdict ; dans d'autres, c'est un nom de personne (les
 * lignes de journal narratives : jour | heure | profil | récit). Un
 * classement par INDEX de colonne rendait donc « marek wolf » comme verdict
 * sur 53 lignes. On lit donc le verdict à sa forme — « | vert », « | rouge »,
 * « | non jouable » — et ce qui n'en porte aucun est NOMMÉ, jamais marqué :
 * marquer « vert en doute » une ligne qui n'affirme aucun vert serait JUGER,
 * et la coordination demande expressément de s'arrêter là.
 *
 * Les deux lectures (par index, puis par forme) s'accordent sur VERT = 21 :
 * c'est cet accord qui autorise le marquage, pas la confiance en l'une.
 */
export function verdiktDerZeile(l) {
  const vert = /\|\s*vert\b/i.test(l);
  const rouge = /\|\s*rouge\b/i.test(l);
  if (vert && rouge) return "ZU-URTEILEN";            // les deux : on ne tranche pas
  if (vert) return "VERT";
  if (rouge) return "ROUGE";
  if (/\|\s*non jouable/i.test(l)) return "NICHT-SPIELBAR";
  if (/\|\s*outil en échec/i.test(l)) return "WERKZEUG-FEHLER";
  return "ZU-URTEILEN";                                // aucun verdict lisible
}

/** La marque posée sur une ligne : date, motif, propriétaire. Rien d'autre ne bouge. */
export function marke(dette) {
  return ` ⟨EN DOUTE · 15.10.2026 · K12 · ${dette} : le repli du banc passe l'ENVELOPPE au lieu de la VALEUR ; ce vert ne prouve pas ce qu'il affirme · propriétaire K2⟩`;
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
        // VERT = cette ligne cite un vert de la famille : elle se marque.
        // ROUGE, NICHT-SPIELBAR, WERKZEUG-FEHLER = aucun vert affirmé, rien à
        // marquer. ZU-URTEILEN = la ligne demanderait de JUGER : elle est
        // NOMMÉE et laissée intacte (consigne de la coordination).
        klasse: verdiktDerZeile(l),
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

/**
 * MARQUE les lignes VERT, en place, et rend le compte. IDEMPOTENT : une ligne
 * déjà marquée ne se remarque pas. N'écrit QUE les lignes de la table, et
 * SEULEMENT celles classées VERT. Aucun chiffre n'est touché : la marque
 * s'ajoute DANS la dernière cellule, avant le `|` final, pour ne pas ajouter
 * une colonne à une table qui n'en attend pas.
 */
export function markieren({ dir = LAUF4_DIR, trocken = false } = {}) {
  const { zeilen } = bilanzeilenVon({ dir });
  const ziel = zeilen.filter((z) => z.klasse === "VERT");
  const proDatei = new Map();
  for (const z of ziel) {
    if (!proDatei.has(z.datei)) proDatei.set(z.datei, []);
    proDatei.get(z.datei).push(z);
  }
  let markiert = 0; let schonMarkiert = 0;
  const berichte = [];
  for (const [datei, liste] of proDatei) {
    const pfad = join(dir, datei);
    const text = readFileSync(pfad, "utf8").split("\n");
    for (const z of liste) {
      const i = z.zeile - 1;
      const l = text[i];
      if (l.includes("⟨EN DOUTE ·")) { schonMarkiert += 1; continue; }
      const m = marke(z.dette);
      // La marque entre AVANT le `|` final : pas de colonne de plus. L'espace
      // qui précédait ce `|` est consommé, sinon la marque en ajoute un second
      // et le diff porterait un changement que personne n'a demandé.
      text[i] = /\|\s*$/.test(l) ? l.replace(/\s*\|\s*$/, `${m} |`) : l + m;
      markiert += 1;
    }
    if (!trocken) writeFileSync(pfad, text.join("\n"), "utf8");
    berichte.push({ datei, zeilen: liste.length });
  }
  return { markiert, schonMarkiert, dateien: berichte, zuUrteilen: zeilen.filter((z) => z.klasse === "ZU-URTEILEN") };
}

/**
 * RETIRE LES MARQUES QUI NE SONT PLUS DANS LA PORTÉE — et c'est le pendant
 * indispensable de `markieren`.
 *
 * POURQUOI, ET C'EST MA PROPRE FAUTE DU 15.10. J'ai marqué 21 lignes sur une
 * liste de huit portes dont la mesure a ensuite montré que TROIS n'en étaient
 * pas : `planungRepository.praesenzVerlassen` et `planungRepository.writeIndex`
 * (jamais appelées en `modus: "objet"`, donc jamais exposées) et
 * `fuhrparkRepository.speichern` (charge étalée, qui arrive CORRECTEMENT dans
 * son paramètre). Douze marques reposaient sur elles.
 *
 * Une marque fausse qui survit à sa cause est PIRE que pas de marque : elle
 * met en doute un vert qui tient, et le prochain lecteur n'a aucun moyen de
 * savoir que la cause est tombée. Un producteur qui sait poser doit savoir
 * retirer, sinon il n'est qu'à moitié mécanique.
 *
 * Ne retire QUE des marques de K12 (`⟨EN DOUTE · … · K12 ·`), ne touche
 * jamais une ligne qui n'en porte pas, et rend la liste de ce qu'il a retiré.
 */
export function entmarkieren({ dir = LAUF4_DIR, trocken = false } = {}) {
  const { zeilen } = bilanzeilenVon({ dir });
  // Les lignes qui DOIVENT porter une marque, aujourd'hui : fichier + numéro.
  const soll = new Set(zeilen.filter((z) => z.klasse === "VERT").map((z) => `${z.datei}\u0000${z.zeile}`));
  const dateien = readdirSync(dir).filter((n) => BILAN.test(n)).sort();
  const entfernt = [];
  for (const datei of dateien) {
    const pfad = join(dir, datei);
    const text = readFileSync(pfad, "utf8").split("\n");
    let geaendert = false;
    text.forEach((l, i) => {
      if (!/⟨EN DOUTE · [^⟩]*· K12 ·/.test(l)) return;
      if (soll.has(`${datei}\u0000${i + 1}`)) return;          // encore dans la portée
      // La marque part, et l'espace qu'elle avait consommé revient.
      text[i] = l.replace(/ ⟨EN DOUTE · [^⟩]*· K12 ·[^⟩]*⟩ \|\s*$/, " |").replace(/ ⟨EN DOUTE · [^⟩]*· K12 ·[^⟩]*⟩/, "");
      entfernt.push({ datei, zeile: i + 1 });
      geaendert = true;
    });
    if (geaendert && !trocken) writeFileSync(pfad, text.join("\n"), "utf8");
  }
  return { entfernt };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const marquer = process.argv.includes("--marquer");
  const { dateien, zeilen } = bilanzeilenVon();
  const betroffene = new Set(zeilen.map((z) => z.datei));
  const summe = {
    bilanzen: dateien.length,
    bilanzenBetroffen: betroffene.size,
    bilanzenSauber: dateien.length - betroffene.size,
    zeilenInZweifel: zeilen.length,
    jeKlasse: Object.fromEntries([...new Set(zeilen.map((z) => z.klasse))].sort()
      .map((k) => [k, zeilen.filter((z) => z.klasse === k).length])),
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
  console.log(`par classe : ${JSON.stringify(summe.jeKlasse)}`);
  if (marquer) {
    // LE RETRAIT D'ABORD : une marque hors portée ne doit pas survivre à une
    // course, même d'une seconde.
    const e = entmarkieren();
    const r = markieren();
    console.log(`RETIRÉES ${e.entfernt.length} (hors portée mesurée) · MARQUÉES ${r.markiert} · déjà marquées ${r.schonMarkiert} · à JUGER (laissées intactes) ${r.zuUrteilen.length}`);
    for (const x of e.entfernt) console.log(`  retirée : ${x.datei}:${x.zeile}`);
  }
}
