// ============================================================
//  QUELLEN · 19.12.2026 — LES SOURCES D'UN INTÉRIEUR, lues À L'OUVERTURE de cet intérieur (clé planspiel:innen_quellen_1218, AUS).
//  Relevé PLANSPIEL-3 (docs/plan-1217/innen-abdeckung/ABDECKUNG.md, « Sources jamais reçues ») : l'hôte ne passait pas ces
//  sources aux lecteurs, qui disaient « nicht gelesen ». Ici, pour un domaine ouvert, et SEULEMENT si le profil a l'une des
//  vues du lecteur (`ANSICHTEN` du module, _innen.js#darfInnen), on appelle LA MÊME lecture que l'écran de l'app (même
//  dépôt, même fonction de lecture, mêmes gardes serveur) et on la passe sous le nom que le lecteur attend, avec l'heure
//  de lecture (`quellenAm[nom]`, ISO).
//  · Une lecture qui échoue ou rend une erreur → la source n'est pas posée → le lecteur dit « <source>: nicht gelesen. »
//    (jamais 0, jamais inventé).
//  · Par domaine, parce que deux lecteurs nomment `uebersicht` (Fuhrpark, Material), `fahrzeuge`, `antraege`, `unterkunft`
//    des formes différentes : la source d'un domaine ne traverse jamais vers un autre.
//  · Les sources dont la forme demandée n'est PAS la sortie brute d'une lecture existante (une liste dérivée, à plat,
//    construite pour Baustelle/Mitarbeiter, ou une lecture que l'app n'a pas) ne sont PAS lues ici : elles restent
//    « nicht gelesen » (liste NICHT_HIER, docs/schalter/planspiel-innen-quellen-1218.md).
//  · Aucune écriture, aucune minuterie, aucune paie (src/modules/lohn** jamais importé), aucun motif d'absence ni ville :
//    les lecteurs gardent leur liste blanche.
//  AUS : `innenQuellenJe` rend l'objet reçu tel quel (le même objet) et `innenStempel` le modèle tel quel.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { darfInnen } from "../lesen/innen/_innen.js";
import { finanzenLesenAn, JE_FINANZEN_1220 } from "./innenFinanzenLesen1220.js";
import { antraegeLesenAn, JE_ANTRAEGE_1220 } from "./innenAntraegeLesen1220.js";
import { kommunikationLesenAn } from "./schalter.js";   // PS-C3 1220 (fix:planspiel_innen_kommunikation_lesen_1220, AUS)
import { verwaltungLesenAn, JE_NEU_1220 } from "./verwaltungLesen1220.js";   // PS-C4 (fix:planspiel_innen_verwaltung_lesen_1220, AUS : rien de plus n'est lu)
export async function innenQuellenJe(domaene, basis, { mod = null, rechte = null, an = schalterAn, jetzt = () => new Date().toISOString(), je = JE_DOMAENE, kommunikation = JE_KOMMUNIKATION, jeNeu = JE_NEU_1220 } = {}) {
  let ein = false; try { ein = an(INNEN_QUELLEN_SCHALTER) === true; } catch { ein = false; }
  if (!ein) return basis;
  // PS-C4 : les lectures ajoutées (clé fix:planspiel_innen_verwaltung_lesen_1220) ; AUS, `zusatz` est null et le plan est celui d'avant
  const zusatz = verwaltungLesenAn(an) && istObj(jeNeu) && istObj(jeNeu[domaene]) ? jeNeu[domaene] : null;
  let plan0 = je[domaene];
  if (!istObj(plan0) && domaene === "finanzen" && je === JE_DOMAENE && finanzenLesenAn(an)) plan0 = JE_FINANZEN_1220;   // PS-C2 (fix:planspiel_innen_finanzen_lesen_1220, AUS : plan absent, comme hier)
  if (!istObj(plan0) && domaene === "antraege" && je === JE_DOMAENE && antraegeLesenAn(an)) plan0 = JE_ANTRAEGE_1220;   // PS-C1 (fix:planspiel_innen_antraege_lesen_1220, AUS : plan absent, comme hier)
  if (!istObj(plan0) && domaene === "kommunikation" && kommunikationLesenAn(an)) plan0 = kommunikation;   // PS-C3 1220 : clé AUS = rien d'ajouté
  if (!istObj(plan0) && !zusatz) return basis;
  const plan = zusatz ? { ...(istObj(plan0) ? plan0 : {}), ...Object.fromEntries(Object.entries(zusatz).map(([n, f]) => [n, () => f({ rechte })])) } : plan0;
  const ansichten = mod && Array.isArray(mod.ANSICHTEN) ? mod.ANSICHTEN : null;
  if (!ansichten || !darfInnen(rechte, ansichten)) return basis;
  const namen = Object.keys(plan);
  const werte = await Promise.all(namen.map((n) => sicher(plan[n])));
  const out = { ...(istObj(basis) ? basis : {}) };
  const am = { ...(istObj(out.quellenAm) ? out.quellenAm : {}) };
  namen.forEach((n, i) => { if (werte[i] != null) { out[n] = werte[i]; am[n] = jetzt(); } });
  out.quellenAm = am;
  return out;
}

/** Le tampon de lecture dans le modèle : stand.gelesenAm = { source: ISO } pour les sources lues ici. AUS → le modèle tel quel. */
export function innenStempel(modell, quellen) {
  if (!istObj(modell) || !istObj(quellen) || !istObj(quellen.quellenAm) || !istObj(modell.stand)) return modell;
  const am = Object.fromEntries(Object.entries(quellen.quellenAm).filter(([n]) => istObj(modell.stand.quellen) && n in modell.stand.quellen));
  return Object.keys(am).length ? { ...modell, stand: { ...modell.stand, gelesenAm: am } } : modell;
}
