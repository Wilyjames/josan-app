// ============================================================
//  V2 · DOSSIER · beziehungWortTor.js (C3, 20.12.2026) — la porte de la clé fix:v2_beziehung_wort_1220 (AUS).
//  Concept 5.3 (l. 338) : UN SEUL vocabulaire de la relation. La table est celle de modell/audit54.js (bindungEinheitlich, NACH_VERTRAEGE, tirées de BINDUNGEN et RELATION_ARTEN) ; les deux moteurs
//  (dossier/beziehung.js, zeit/vertraege.js) restent INTACTS (un banc épingle l'empreinte de vertraege.js) ; cette porte lit la
//  table et la clé :
//   · AUS (clé absente, carte illisible, toute autre valeur que « an ») : `…Pruefer()` rend la fonction d'origine ELLE-MÊME
//     (même objet, aucun champ ajouté) — l'app est identique à l'octet ;
//   · AN : la fonction comprend les mots des deux vocabulaires (les mots de zeit, rapportés un à un,
//     par la table d'audit54). Aucune valeur stockée ne change ; un mot inconnu reste une erreur.
//  Aucun hôte : moteur seul (aucun écran ne lit ce mot). `an` injectable (banc).
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { pruefeBeziehung, beziehung, BINDUNGEN } from "./beziehung.js";
import { pruefeRelation } from "../zeit/vertraege.js";
import { bindungEinheitlich, NACH_VERTRAEGE } from "../modell/audit54.js";   // la table existe déjà (fonctions pures ; la porte de la clé d'audit54 n'est pas utilisée)

export const V2_BEZIEHUNG_WORT = "fix:v2_beziehung_wort_1220";
export const beziehungWortAn = () => { try { return schalterAn("fix:v2_beziehung_wort_1220") === true; } catch { return false; } };

// Le mot que le moteur de dossier attend (BINDUNGEN) / que le moteur de zeit attend (RELATION_ARTEN) ; mot inconnu → inchangé
// (le moteur le refuse lui-même : jamais deviné).
const fuerDossier = (w) => (BINDUNGEN.includes(w) ? w : (bindungEinheitlich(w) || w));
const fuerZeit = (w) => { const e = typeof w === "string" ? bindungEinheitlich(w) : null; return e ? NACH_VERTRAEGE[e] : w; };
const mitBindung = (b) => (b && typeof b === "object" ? { ...b, bindung: fuerDossier(b.bindung) } : b);
const mitArt = (r) => (r && typeof r === "object" ? { ...r, art: fuerZeit(r.art) } : r);

/** AUS : pruefeBeziehung elle-même. AN : la même, qui comprend aussi les mots de zeit/vertraege.js. */
export function beziehungPruefer({ an = beziehungWortAn } = {}) {
  if (!an()) return pruefeBeziehung;
  return (b) => pruefeBeziehung(mitBindung(b));
}
/** AUS : pruefeRelation elle-même. AN : la même, qui comprend aussi les mots du dossier. */
export function relationPruefer({ an = beziehungWortAn } = {}) {
  if (!an()) return pruefeRelation;
  return (r) => pruefeRelation(mitArt(r));
}
/** AUS : beziehung elle-même. AN : construit la relation avec le mot unique (un mot de zeit y est rapporté). */
export function beziehungBauer({ an = beziehungWortAn } = {}) {
  if (!an()) return beziehung;
  return (o) => beziehung(mitBindung(o));
}
