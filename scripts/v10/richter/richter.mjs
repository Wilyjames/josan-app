// ============================================================
//  V10 · LE JUGE DES REGLES (concept 10.1) — version 1.
//
//  « Chaque decision transcrite au Wortlaut peut porter en annexe sa
//  prediction chiffree, son echeance, son instrument de mesure. A
//  l'echeance, le Greffier instruit le dossier de rejugement :
//  prediction, faits, ecart ; le verdict s'ecrit au registre des
//  jugements. LE SYSTEME NE MODIFIE JAMAIS UNE REGLE, meme ratee : un
//  rejugement defavorable produit un dossier et une question, jamais
//  un amendement. »
//
//  CE MODULE N'OUVRE LE WORTLAUT QU'EN LECTURE — il n'existe aucun
//  chemin d'ecriture vers la loi ici, et le banc le prouve sur la
//  source. Le role des jugements : la loi cesse d'etre un texte qui
//  vieillit, chaque article porte son casier de resultats.
//
//  L'ANNEXE DE PREDICTION, format attendu dans une entree du Wortlaut
//  (aucune n'existe encore — le docket nait vide, et c'est dit) :
//     PROGNOSE: <le chiffre promis> BIS: <AAAA-MM-JJ> MESSGERAET: <l'instrument>
// ============================================================

import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { schreibeEintrag, liesRegister } from "../greffier/register.mjs";
import { clauseVerbatim } from "../greffier/instruktion.mjs";
import { eintragMarken } from "../../wortlaut-registre.mjs";
import { istEinstieg } from "../moteur/einstieg.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");

/** Les predictions annexees au Wortlaut, par leur format nomme.
 *  Les marques viennent de l'AUTORITE du registre (n298 ⑭ : le motif
 *  ne se recopie jamais) ; les tranches se decoupent par leurs index. */
export function prognosen() {
  const s = readFileSync(join(repo, "docs", "ANFORDERUNGEN-WORTLAUT.md"), "utf8");
  const marken = eintragMarken(s);
  const aus = [];
  for (let i = 0; i < marken.length; i++) {
    const bloc = s.slice(marken[i].index, i + 1 < marken.length ? marken[i + 1].index : s.length);
    const p = bloc.match(/PROGNOSE:\s*([^\n]+?)\s+BIS:\s*(\d{4}-\d{2}-\d{2})\s+MESSGERAET:\s*([^\n]+)/);
    if (p) aus.push({ entscheidung: marken[i].nummer, prognose: p[1].trim(), bis: p[2], messgeraet: p[3].trim() });
  }
  return aus;
}

/** Le docket : les predictions ECHUES qui n'ont pas encore leur
 *  jugement au registre. Le Greffier instruira ; le magistrat jugera. */
export function docket(jetzt = new Date()) {
  const geurteilt = new Set(liesRegister("urteile").map((u) => `${u.entscheidung}|${u.bis}`));
  return prognosen().filter((p) =>
    new Date(p.bis) <= jetzt && !geurteilt.has(`${p.entscheidung}|${p.bis}`));
}

export const VERDIKTE = ["gehalten", "uebertroffen", "verfehlt"];

/** Ecrire un jugement : prediction, faits, ecart, verdict — au registre
 *  des jugements, sous l'entree concernee. JAMAIS d'amendement : un
 *  verdict defavorable rend `frage: true` — un dossier et une question,
 *  pas une correction. */
export function urteile({ entscheidung, bis, prognose, fakten, verdikt, messgeraet = "" }) {
  if (!VERDIKTE.includes(verdikt))
    throw new Error(`Verdict inconnu : ${verdikt} (connus : ${VERDIKTE.join(", ")})`);
  if (!clauseVerbatim(entscheidung))
    throw new Error(`L'entree ${entscheidung} n'existe pas au Wortlaut — on ne juge pas une regle fantome.`);
  return schreibeEintrag("urteile", {
    schluessel: `${entscheidung}|${bis}`,
    entscheidung, bis, prognose, fakten, verdikt, messgeraet,
    frage: verdikt === "verfehlt",   // la regle ratee devient une QUESTION, jamais un amendement
  });
}

// 03.09.2026 (Supervision, K-1799) : point d'entree par chemin resolu,
// jamais par suffixe de nom (une sonde nommee *richter.mjs
// declenchait ce runner au lieu de jouer sa mesure).
if (istEinstieg(import.meta.url, process.argv[1])) {
  const d = docket();
  const p = prognosen();
  console.log(`RICHTER: ${p.length} prediction(s) annexee(s) au Wortlaut, ${d.length} echue(s) sans jugement.`);
  for (const x of d) console.log(`  a juger : (${x.entscheidung}) « ${x.prognose} » echue le ${x.bis} — instrument : ${x.messgeraet}`);
}
