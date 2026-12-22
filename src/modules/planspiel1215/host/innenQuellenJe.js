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
import { qmLesenAn, JE_QM_1220 } from "./qmLesen1220.js";   // PS-C5 (fix:planspiel_innen_qm_lesen_1220, AUS : rien de plus n'est lu)
import { quellen1220An, JE_QUELLEN_1220, jeQuellen1220 } from "./innenQuellen1220.js";   import { jeBau1220 } from "./innenBauLesen1220.js";   import { jeMaLn1220 } from "./innenMaLn1220.js";   // P-INNEN-QUELLEN 1220 (fix:planspiel_innen_quellen_1220, AUS : ni lu ni consulté)   // P-INNEN-BAU-LESEN 1220 (fix:planspiel_innen_bau_tagesberichte_1220 / _bau_ln_1220, AUS : le même objet)
import { jeModellW2, JE_MODELL_W2 } from "./innenModellW2Lesen1222.js";   // C2-PS-INNEN-W2 (planspiel:innen_modell_1222, AUS : rien de plus n'est lu)

export const INNEN_QUELLEN_SCHALTER = "planspiel:innen_quellen_1218";

const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const istFehler = (v) => istObj(v) && (v.fehler != null || v.error != null);

/** Les lectures existantes, par domaine : nom attendu par le lecteur → () => la lecture de l'écran. */
export const JE_DOMAENE = Object.freeze({
  kraftstoff: {
    leitstand: async () => { const { kraftstoffRepository } = await import("../../kraftstoff/repository.js"); return kraftstoffRepository.leitstand(); },
    fahrzeuge: async () => { const { kraftstoffRepository } = await import("../../kraftstoff/repository.js"); return kraftstoffRepository.fahrzeuge(); },
  },
  fuhrpark: { uebersicht: async () => { const { fuhrparkRepository } = await import("../../fuhrpark/repository.js"); return fuhrparkRepository.uebersicht(); } },
  material: {
    uebersicht: async () => { const { materialRepository } = await import("../../material/repository.js"); return materialRepository.uebersicht(); },
  },
  unterkunft: { unterkuenfte: async () => { const { unterkunftRepository } = await import("../../unterkunft/repository.js"); return unterkunftRepository.liste(); } },
  fahrgemeinschaft: {
    fahrgemeinschaften: async () => { const { fahrgemeinschaftenRepository } = await import("../../fahrgemeinschaft/repository.js"); return fahrgemeinschaftenRepository.liste(); },
    vorschlaege: async () => { const { fgVorschlagRepository } = await import("../../fahrgemeinschaft/repository.js"); return fgVorschlagRepository.liste(); },
    probleme: async () => { const { fgProblemRepository } = await import("../../fahrgemeinschaft/repository.js"); return fgProblemRepository.liste(); },
  },
  projekte: {
    projekte: async () => { const { projekteRepository } = await import("../../projekte/repository.js"); return projekteRepository.liste(); },
    nachtraege: async () => { const { projekteRepository } = await import("../../projekte/repository.js"); return projekteRepository.nachtraege(); },
  },
  qm: {
    nichtkonformitaeten: async () => { const { nichtkonformitaetenRepository } = await import("../../../lib/audit/nichtkonformitaeten.js"); return nichtkonformitaetenRepository.liste(); },
  },
});

/** PS-C3 1220 : la lecture de Kommunikation (en-têtes seulement, fils de la personne connectée — host/kommunikationQuelle.js). N'existe
 *  pour innenQuellenJe que sous fix:planspiel_innen_kommunikation_lesen_1220 AN ; JE_DOMAENE (ci-dessus) reste inchangé. */
export const JE_KOMMUNIKATION = Object.freeze({
  nachrichten: async () => { const { quelleLesen } = await import("./kommunikationQuelle.js"); return quelleLesen("nachrichten"); },
  faeden: async () => { const { quelleLesen } = await import("./kommunikationQuelle.js"); return quelleLesen("faeden"); },
});

/** Les sources du relevé qui ne sont PAS lues ici (elles restent « nicht gelesen ») et pourquoi — la fiche les reprend. */
export const NICHT_HIER = Object.freeze({
  antraege: "sonstigeAntraegeRepository.uebersicht() fait d'abord un Schicht-Abgleich qui peut ÉCRIRE : pas une lecture pure",
  verwaltung: "verwaltungRepository.uebersicht() fusionne la Personalakte ; les lecteurs (Verwaltung, Material/PSA) attendent la source SANS elle",
  schulungen: "un champ de verwaltungRepository.uebersicht() (même raison : la Personalakte y est fusionnée)",
  signale: "la file des signaux de la Lage : aucune lecture de l'app ne rend cette forme pour un intérieur",
  meldungen: "notificationsRepository.list(who) : demande l'identité de l'appareil (who), hors de l'hôte",
  nachrichten: "forme dérivée (Mitarbeiter, Kommunikation) : aucune lecture brute ne la rend",
  faeden: "aucune lecture existante",
  fahrten: "calculé (fuhrpark/logic.js#fahrtenJeFahrzeug sur quatre sources) : pas une lecture",
  auditmappen: "aucune lecture existante (state:auditmappen sans dépôt)",
  einweisungen: "aucune lecture existante",
  unfaelle: "aucune lecture existante",
  rechnreg: "le Rechnungsausgang de FinanzenView : pas de dépôt de lecture",
  sperren: "aucune lecture existante (le grund n'est jamais lu)",
  tbStand: "forme dérivée (Berichte)",
  live: "le Zwilling en direct : pas une lecture de l'app",
  schirme: "forme dérivée (Profil)",
  "baustelle/mitarbeiter (material, lager, fahrzeuge, unterkunft, tagesberichte, ln, antraege, tankanfragen, fahrgemeinschaft)":
    "listes à plat dérivées pour ces deux lecteurs : aucune lecture existante ne les rend",
});

const sicher = (f) => Promise.resolve().then(f).then((r) => (r == null || istFehler(r) ? null : r), () => null);

/**
 * Les sources de `domaene`, ajoutées à `basis` (l'objet de host/innen.js#innenQuellen). AUS, domaine sans lecture ici, ou
 * profil sans aucune vue du lecteur → `basis` tel quel (le même objet, rien n'est lu).
 * @param {string} domaene
 * @param {object} basis
 * @param {{ mod?: object, rechte?: string[], an?: Function, jetzt?: () => string, je?: object }} o
 */
export async function innenQuellenJe(domaene, basis, { mod = null, rechte = null, profil = null, an = schalterAn, jetzt = () => new Date().toISOString(), je = JE_DOMAENE, kommunikation = JE_KOMMUNIKATION, jeNeu = JE_NEU_1220, jeQm = JE_QM_1220, je1220 = JE_QUELLEN_1220, jeW2 = JE_MODELL_W2 } = {}) {
  let ein = false; try { ein = an(INNEN_QUELLEN_SCHALTER) === true; } catch { ein = false; }
  if (!ein) return basis;
  // PS-C4 / PS-C5 : les lectures ajoutées (clés fix:planspiel_innen_verwaltung_lesen_1220 et fix:planspiel_innen_qm_lesen_1220) ; AUS, `zusatz` est null et le plan est celui d'avant
  const zusatz = {};
  if (verwaltungLesenAn(an) && istObj(jeNeu) && istObj(jeNeu[domaene])) Object.assign(zusatz, jeNeu[domaene]);
  if (qmLesenAn(an) && istObj(jeQm) && istObj(jeQm[domaene])) Object.assign(zusatz, jeQm[domaene]);
  const j1220roh = je1220 === JE_QUELLEN_1220 && je !== JE_DOMAENE ? null : je1220;
  const j1220 = j1220roh === JE_QUELLEN_1220 ? jeMaLn1220(jeBau1220(jeQuellen1220(an), an), an) : j1220roh;   // P-INNEN-MA-LN 1220 (fix:planspiel_innen_ma_ln_1220, AUS : le même objet)   // P-INNEN-LIEN-MA : clé fix:planspiel_innen_lien_ma_1220 AUS → le même objet JE_QUELLEN_1220   // P-INNEN-QUELLEN 1220 : une table injectée (banc) sans je1220 → pas le point d'accroche réel
  if (quellen1220An(an) && istObj(j1220) && istObj(j1220[domaene])) Object.assign(zusatz, j1220[domaene]);   // P-INNEN-QUELLEN 1220 : remplace l'entrée du même nom
  Object.assign(zusatz, jeModellW2(domaene, an, jeW2 === JE_MODELL_W2 && je !== JE_DOMAENE ? null : jeW2));   // C2-PS-INNEN-W2 : clé AUS → null, rien d'ajouté ; une table de banc sans jeW2 : pas les lectures réelles
  const hatZusatz = Object.keys(zusatz).length > 0;
  let plan0 = je[domaene];
  if (!istObj(plan0) && domaene === "finanzen" && je === JE_DOMAENE && finanzenLesenAn(an)) plan0 = JE_FINANZEN_1220;   // PS-C2 (fix:planspiel_innen_finanzen_lesen_1220, AUS : plan absent, comme hier)
  if (!istObj(plan0) && domaene === "antraege" && je === JE_DOMAENE && antraegeLesenAn(an)) plan0 = JE_ANTRAEGE_1220;   // PS-C1 (fix:planspiel_innen_antraege_lesen_1220, AUS : plan absent, comme hier)
  if (!istObj(plan0) && domaene === "kommunikation" && kommunikationLesenAn(an)) plan0 = kommunikation;   // PS-C3 1220 : clé AUS = rien d'ajouté
  if (!istObj(plan0) && !hatZusatz) return basis;
  const plan = hatZusatz ? { ...(istObj(plan0) ? plan0 : {}), ...Object.fromEntries(Object.entries(zusatz).map(([n, f]) => [n, () => f({ rechte, basis, profil })])) } : plan0;
  const ansichten = mod && Array.isArray(mod.ANSICHTEN) ? mod.ANSICHTEN : null;
  // P-INNEN-QUELLEN 1220 : un lecteur SANS ANSICHTEN (Mitarbeiter, Baustelle) ne recevait jamais rien ici ; le point d'accroche seul y passe,
  // chaque entrée vérifiant elle-même son écran (rechte). Clé AUS : nur1220 est faux, la ligne d'avant décide.
  const nur1220 = !ansichten && !istObj(plan0) && hatZusatz && istObj(j1220) && istObj(j1220[domaene]) && Object.keys(zusatz).every((n) => zusatz[n] === j1220[domaene][n]);
  if (!nur1220 && (!ansichten || !darfInnen(rechte, ansichten))) return basis;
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
