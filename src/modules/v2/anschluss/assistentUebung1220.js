// ============================================================
//  V2 · ANSCHLUSS · assistentUebung1220.js (compte 3, 20.12.2026) — CONCEPT 15.3 (l. 1170, 15-24) : « Le moteur métier produit les
//  chiffres. L'assistant […] prépare un exercice. » Clé concept:v2_assistent_typen_1220, AUS par défaut : `mitUebung` rend alors la
//  réponse reçue, MÊME OBJET (app identique à l'octet).
//  AN : pour les cinq types CALCULÉS du tableau 15.3 (baustelle_annehmen, bestaetigungen_sinken, entscheidungen_vor,
//  fahrer_faellt_aus, investition), la réponse porte un EXERCICE PRÉPARÉ : le calcul du type (FRAGETYPEN.rechnung, celui du moteur),
//  sur une copie, rien n'est enregistré ni exécuté (`uebung.ausgefuehrt: false`). Le type 6 (nach_entscheidung) relit le dossier :
//  il n'a pas d'exercice. Les chiffres restent ceux du moteur (aucun chiffre ajouté ici).
//  Le lien vers l'exercice suit la règle de l'einstellen (R2 R-5, assistent.js `einstellenV2`) : sous concept:v2_echte_daten_1217 AN,
//  pas de mot « Kopie », et le lien (vue Vergleich) n'est donné que si concept:v2_ecran_vergleich_1217 est AN ; sinon la ligne dit
//  que la vue n'est pas disponible ici. Une demande « üben » met l'exercice en but de la réponse quand le lien existe.
//  Aucun nom, aucun montant, aucune paie, aucune écriture, aucun réseau. PUR (les clés sont lues par des fonctions injectables).
//  Fiche : docs/schalter/concept-v2-assistent-typen-1220.md.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { v2EchteDatenAn } from "./schalter.js";
import { ZIEL_UEBUNG } from "../gedaechtnis/einstellen.js";

export const TYPEN_SCHALTER = "concept:v2_assistent_typen_1220";
export const VERGLEICH_SCHALTER = "concept:v2_ecran_vergleich_1217";
const an1 = (k) => { try { return schalterAn(k) === true; } catch { return false; } };
export const typenAn = () => an1(TYPEN_SCHALTER);
export const UEBUNG_TYPEN = Object.freeze(["baustelle_annehmen", "bestaetigungen_sinken", "entscheidungen_vor", "fahrer_faellt_aus", "investition"]);
export const NICHT_VERFUEGBAR = "Übungsansicht hier nicht verfügbar";

const sicher = (f) => { try { return f() === true; } catch { return false; } };

/** L'exercice préparé pour un type, ou null (type sans exercice). `echt`, `vergleich` : fonctions de clé (injectables). */
export function uebungFuer(typ, { echt = v2EchteDatenAn, vergleich = () => an1(VERGLEICH_SCHALTER) } = {}) {
  if (!typ || !UEBUNG_TYPEN.includes(typ.typ) || !typ.rechnung) return null;
  const ohneKopie = sicher(echt);
  const erreichbar = ohneKopie ? sicher(vergleich) : true;
  const text = `Übung vorbereitet ${ohneKopie ? "(angenommen, nichts gespeichert)" : "(Kopie)"}: ${typ.rechnung}${erreichbar ? "" : ` · ${NICHT_VERFUEGBAR}`}`;
  return Object.freeze({ typ: typ.typ, rechnung: typ.rechnung, text, ziel: erreichbar ? ZIEL_UEBUNG : null, ausgefuehrt: false });
}

/** La réponse du lecteur V2 avec l'exercice préparé ; clé AUS, type sans exercice ou réponse non mesurée → LA MÊME réponse (même objet). */
export function mitUebung(antwort, typ, absicht, an = typenAn, opt = {}) {
  if (!antwort || antwort.gemessen !== true || !typ) return antwort;
  if (!sicher(an)) return antwort;
  const u = uebungFuer(typ, opt);
  if (!u) return antwort;
  const zeile = u.ziel ? { text: u.text, ziel: u.ziel } : { text: u.text };
  const ziel = absicht === "uebung" && u.ziel ? u.ziel : antwort.ziel;
  return { ...antwort, zeilen: [...(Array.isArray(antwort.zeilen) ? antwort.zeilen : []), zeile], ziel, uebung: u };
}
