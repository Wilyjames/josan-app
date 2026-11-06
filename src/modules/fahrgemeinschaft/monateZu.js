// ============================================================
//  H3 · tour 3 de la relecture (06.11.2026) — LE DÉPART NE RÉÉCRIT PAS UN
//  MOIS PAYÉ. `mitarbeiterEntfernt` (les deux magasins FG) est appelé sans
//  personne devant par la cascade de l'Austritt (verwaltung/repository.js) et
//  réécrivait la clé entière, mois clos compris : le lien du conducteur d'un
//  trajet payé était coupé, la ligne marquée « Fahrer fehlt ». Les trajets
//  d'un mois CLOS — ou d'un mois PASSÉ dont le registre n'est pas sûrement lu
//  (écrivain de fond : « inconnu » vaut « fermé ») — restent tels quels : ce
//  sont de l'histoire. Le mois en cours et les suivants ne peuvent pas être
//  clos : voir TOUR 4 en fin de fichier (le mois en cours, lui, PEUT l'être).
//  Les mois suivants coupent toujours le lien. Fichier neuf :
//  fahrgemeinschaft/repository.js a une longueur épinglée.
// ============================================================
import { abschlussRepository, ABSCHLUSS_KEY } from "../abschluss/repository.js";
import { frischGelesen } from "../../lib/storage.js";
import { leseFehlerFuer } from "../../lib/leseFehler.js";

const sicherGelesen = () => frischGelesen(ABSCHLUSS_KEY) && !leseFehlerFuer(ABSCHLUSS_KEY);   // la même garde que monatGeschlossen (repository.js l.58)
import { heuteMonat } from "../../lib/dates.js";

/** L'ensemble des mois (AAAA-MM) des `daten` qu'un écrivain de fond ne doit pas toucher. */
export async function h3MonateZu(daten, jetztMonat = heuteMonat()) {
  const zu = new Set();
  const monate = new Set((daten || []).map((d) => String(d || "").slice(0, 7)).filter((m) => /^\d{4}-\d{2}$/.test(m) && m <= jetztMonat));   // tour 4 : le mois EN COURS aussi (fin du fichier)
  for (const m of monate) {
    let g; try { g = await abschlussRepository.istGeschlossen(m); } catch { g = true; }
    if (g || !sicherGelesen()) zu.add(m);
  }
  return zu;
}
export const monatVonFahrt = (f) => String((f && f.datum) || "").slice(0, 7);

// ============================================================
//  TOUR 4 (06.11.2026) — LE MOIS EN COURS, ET LA LISTE ELLE-MÊME.
//  (1) Au magasin, seul un mois FUTUR ne peut pas être clos
//  (abschluss/repository.js, `zukunftFehler`) : le mois EN COURS se referme
//  (client ancien, sauvegarde restaurée). Il demande donc au registre comme
//  les mois passés — la même règle que `monatSperrePruefen`, qui refuse déjà
//  ce mois clos à `fahrerAusgefallen`.
//  (2) La garde regardait le registre et pas la liste : une lecture tombée de
//  la liste FG réécrivait la clé ENTIÈRE depuis la copie de l'onglet, et les
//  trajets ajoutés ailleurs entre-temps disparaissaient. La lecture de la
//  liste doit être sûre ; sinon le magasin rend un refus nommé (`abgebrochen`)
//  sans rien écrire — sans lever, pour que la cascade serve l'autre magasin.
// ============================================================
export const FG_LISTE_UNLESBAR = "Fahrgemeinschaften konnten nicht sicher gelesen werden — es wurde nichts geändert. Bitte erneut versuchen";
export function h3ListeSicher(key) {
  if (frischGelesen(key) && !leseFehlerFuer(key)) return null;
  console.warn("[fahrgemeinschaft] Austritt-Kaskade übersprungen", key);
  return { fahrten: 0, alsFahrer: 0, alsMitfahrer: 0, abgebrochen: `${FG_LISTE_UNLESBAR} (${key}).` };
}
