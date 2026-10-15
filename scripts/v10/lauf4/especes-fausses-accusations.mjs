// ---------------------------------------------------------------------------
//  15.10.2026 · D1 — LES ESPÈCES DE FAUSSE ACCUSATION, COMPTÉES SUR TOUT LE
//  RELEVÉ DE K12, POUR TOUS LES LOTS.
//
//  Chaque lot ne voit que sa colonne. Trois de ces espèces sont des causes
//  d'INSTRUMENT : elles frappent partout, et personne ne peut les voir depuis
//  une seule colonne. Cet instrument les compte sur les 466 cellules FAIL, et
//  il NOMME chaque cellule — un total n'est pas un inventaire.
//
//  CE QU'IL NE FAIT PAS : juger. Il reconnaît des FORMES, dans le texte du
//  motif et dans la mesure du contrôle. Une forme reconnue est une
//  PRÉSOMPTION à vérifier par un banc, porte par porte — c'est comme ça que
//  j'ai jugé mes trois blocs, et c'est comme ça que deux de mes propres
//  présomptions sont tombées.
//
//  LES ESPÈCES COMPTÉES ICI :
//   ⑥ LA PORTE QUI RETIRE — un contrôle NOTIFICATION qui exige une ÉMISSION
//      d'une porte dont l'acte même est de RETIRER une cloche
//      (`zurueckziehen` / `zuruecknehmen` / `zurueckgeben`). Aucune émission
//      ne peut le satisfaire : il accuse une porte d'avoir fait exactement ce
//      qu'on lui demande.
//   ⑦ LE LIBELLÉ COMPOSÉ — une entrée au journal déclarée ABSENTE parce que le
//      contrôle attend « <mandant> <Rôle> · <Nom> » là où la maison écrit le
//      nom dans `akteur` et le rôle dans `rolle`. La mesure du contrôle
//      IMPRIME l'entrée qu'elle déclare absente (« vus : <Nom> »).
//   ⑨ LA FICHE DIT « VOULU » — la fiche `FAKTEN` de la porte déclare
//      elle-même que le rejeu est VOULU, et le contrôle IDEMPOTENCE met quand
//      même la cellule en FAIL. Le contrôle ne lit pas le verdict de sa propre
//      fiche. C'est la réfutation la plus nette du relevé, et aucune lecture du
//      code ne peut la donner : elle est dans les mots de l'instrument.
//   ⑧ LA CELLULE QUI SE CONTREDIT — `mesure.abweichung: []` (rien n'a dévié)
//      sous un `grund` qui raconte un monde qui change. C'est la MESURE qui
//      fait foi. Quand le `grund` cite « N → N+1 avis », la cause est nommée :
//      un compte ABSOLU sur une boîte qui porte la GRAINE DE DÉMO.
//
//  Usage :  node scripts/v10/lauf4/especes-fausses-accusations.mjs
// ---------------------------------------------------------------------------
import fs from "node:fs";

const DIR = new URL("../../../docs/AUTOPILOT/VT2609/LAUF-4/", import.meta.url);
const RELEVE = new URL("FAIL-BANC-K12-POUR-M4.json", DIR);

const RETRAIT = /(zurueckziehen|zuruecknehmen|zurueckgeben|zurueckgezogen)$/i;
/** « et c'est voulu », « deux actes » : les mots par lesquels une fiche FAKTEN
 *  dit que le rejeu est une DÉCISION et non un défaut. */
const VOULU = /c'est voulu|deux actes|gewollt/i;
const FAKTEN_SRC = new URL("./kontrollen.mjs", import.meta.url);

const cache = new Map();
function preuve(ref) {
  const [f, ln] = String(ref || "").split(":");
  if (!f || !ln) return null;
  if (!cache.has(f)) cache.set(f, fs.readFileSync(new URL(f, DIR), "utf8").split("\n"));
  try { return JSON.parse(cache.get(f)[Number(ln) - 1]); } catch { return null; }
}

/** La fiche FAKTEN d'une porte, lue dans `kontrollen.mjs` — le fichier d'un
 *  AUTRE LOT : on le LIT, on ne le touche pas. Lecture par équilibrage des
 *  accolades, pour ne dépendre d'aucune mise en forme. */
let FAKTEN_TEXTE = null;
export function fakten(porte) {
  if (FAKTEN_TEXTE == null) {
    try { FAKTEN_TEXTE = fs.readFileSync(FAKTEN_SRC, "utf8"); } catch { FAKTEN_TEXTE = ""; }
  }
  const i = FAKTEN_TEXTE.indexOf(`"${porte}": {`);
  if (i < 0) return null;
  let d = 0;
  const a = FAKTEN_TEXTE.indexOf("{", i);
  let fin = a;
  for (let k = a; k < FAKTEN_TEXTE.length; k++) {
    if (FAKTEN_TEXTE[k] === "{") d += 1;
    else if (FAKTEN_TEXTE[k] === "}") { d -= 1; if (!d) { fin = k; break; } }
  }
  try { return JSON.parse(FAKTEN_TEXTE.slice(a, fin + 1)); } catch { return null; }
}

export function especes() {
  const j = JSON.parse(fs.readFileSync(RELEVE, "utf8"));
  const out = { six: [], sept: [], huit: [], neuf: [], huitAvisAbsolu: [], avisAbsolu: [] };
  for (const z of j.zeilen) {
    const porte = String(z.porte || "");
    const methode = porte.slice(porte.lastIndexOf(".") + 1);
    const grund = String(z.grund || "");

    // ⑥ — le nom de la méthode dit le retrait, et le contrôle exige un avis.
    if (z.kontrolle === "NOTIFICATION" && RETRAIT.test(methode)
      && /aucun avis n'est parti/.test(grund))
      out.six.push(z);

    // ⑦ — « aucune entrée au nom de « … » (vus : … ) » : la mesure imprime
    //     l'entrée. On exige les DEUX moitiés : le libellé attendu composé
    //     (avec son « · ») ET le nom vu.
    if (z.kontrolle === "AUDIT" && /aucune entrée au nom de .*·.*\(vus :/.test(grund))
      out.sept.push(z);

    // ⑧ — la mesure dit que rien n'a dévié.
    if (/DOUBLE CLICK|IDEMPOTENCE/.test(z.kontrolle)) {
      const citeAvis = /\d+ → \d+ avis/.test(grund);
      if (citeAvis) out.avisAbsolu.push(z);
      // ⑨ — la fiche de la porte dit elle-même que le rejeu est VOULU.
      const f = fakten(porte);
      const dit = f && f.idempotenz && String(f.idempotenz.verhalten || "");
      if (dit && VOULU.test(dit)) out.neuf.push(z);

      const o = preuve(z.beweis);
      const k = o && (o.kontrollen || []).find((x) => x.kontrolle === z.kontrolle);
      const abw = k && k.mesure && k.mesure.abweichung;
      if (Array.isArray(abw) && abw.length === 0) {
        out.huit.push(z);
        if (citeAvis) out.huitAvisAbsolu.push(z);
      }
    }
  }
  return out;
}

const e = especes();
const dire = (nom, liste) => {
  const portes = new Set(liste.map((z) => z.porte));
  console.log(`${nom} — ${liste.length} cellules · ${portes.size} portes`);
  for (const z of liste.sort((a, b) => a.porte.localeCompare(b.porte)))
    console.log(`   ${z.porte} · ${z.kontrolle} · lot ${z.lotEmpfohlen || "(vide)"}`);
};
dire("⑥ LA PORTE QUI RETIRE, sous un contrôle NOTIFICATION", e.six);
dire("⑦ LE LIBELLÉ COMPOSÉ contre un champ simple", e.sept);
dire("⑨ LA FICHE FAKTEN DIT « VOULU », le contrôle dit FAIL", e.neuf);
dire("⑧ LA CELLULE QUI SE CONTREDIT (abweichung vide)", e.huit);
console.log(`   dont le grund compte les avis en ABSOLU : ${e.huitAvisAbsolu.length}`);
console.log(`\nET LE COMPTE ABSOLU DES AVIS, partout : ${e.avisAbsolu.length} cellules`
  + ` DOUBLE CLICK / IDEMPOTENCE citent « N → N+1 avis ».`);
console.log("Un compte absolu n'est pas faux en soi — il l'est sur une boîte");
console.log("que le banc ne remet pas à zéro entre les deux jeux. Pour les");
console.log(`${e.huitAvisAbsolu.length} cellules ci-dessus il est la SEULE preuve, et la mesure le contredit.`);
