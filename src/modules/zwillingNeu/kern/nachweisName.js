// LE NOM D'UN NACHWEIS PEUT ÊTRE UN TYPE DE VISITE MÉDICALE (C4-ABNAHME-3, 23.12.2026). Décision du 06.11. (verwaltung/medizinUrteil.js) : sans `dokumente.medizinisch.select`,
// ni le type de visite ni l'échéance. Le poste de la Verwaltung publiait « Personne + Bahnarzt-Untersuchung + fehlt » pour tous les profils. Ici, une fois pour toutes :
//   ce qui part au serveur (fuerAlle), et ce qu'un profil lit (nameFuer). L'identité, la cause et la fermeture du fait ne changent pas. PUR, feuille.
import { rechtOderStandard } from "../../../lib/rechteSpeicher.js";
import { MEDIZIN_RECHT, serverTyp } from "../../verwaltung/medizinUrteil.js";

const s = (x) => String(x ?? "").trim();
/** Les règles qui nomment une pièce du dossier personnel. */
export const NACHWEIS_REGELN = Object.freeze(["pflicht_vor_einsatz", "nachweis_laeuft_ab"]);
/** Ce qui remplace le nom dans le fait partagé. */
export const MARKE = "medizinisch";
/** Ein Papier, dessen Typ die Stammdaten nicht kennen (gelöscht, umbenannt) : kein Name, nur sein Datum (ABNAHME-3 und COORD4, 24.12). */
export const DOKUMENT = "Dokument";
const MED = /untersuch|arzt|ärzt|medizin|psych|tauglich|eignung|attest|krank|gesund|impf|befund|sehtest|hörtest|drogen|alkohol|blut|schwanger|behinder|reha\b|\bG\s?\d{2}\b|\bAU\b/i;
const HARMLOS = /schein|unterweisung|lehrgang|ausbildung|schulung|erste.?hilfe|befähig|qualifikation|führer|zertifikat|ausweis|einweisung|prüfung|nachweis|sakra|sipo|bahnerder|bediener|posten|ersthelfer|brandschutz|stapler|kran\b|aufenthalt|erlaubnis|reisepass|\bpass\b|visum|visa\b|führungszeugnis|steuer|sozialversicherung|geburts|heirat|meldebescheinigung|vertrag|quittung|\bpsa\b/i;
/** `streng` : un nom qu'on ne reconnaît pas comme anodin est caché aussi. */
export const geheim = (name, streng = true) => name !== DOKUMENT && (MED.test(name) || (streng && !HARMLOS.test(name)));
/** Qui tient le dossier du personnel, tant que la table des droits n'est pas lue : la liste de medizinVerdeckt et de GESUNDHEIT_REPLI (le banc compare). */
export const LESEN = Object.freeze(["master", "chefin", "verwaltung"]);
/** La seule lecture de ce droit dans zwillingNeu ; elle vaut aussi hors session (sans profil : non). */
export const darfMedizin = (profil) => !!profil && rechtOderStandard(MEDIZIN_RECHT, profil, LESEN) === true;
/** Le type du dossier est médical, ou sans catégorie : la règle du serveur (serverTyp, verwaltung/medizinUrteil.js ; le banc compare). */
export const medizinTyp = (typen, id, name) => { const l = Array.isArray(typen) ? typen : [], t = l.find((x) => x && s(x.id) && s(x.id) === s(id)) || l.find((x) => x && s(x.name) && s(x.name) === s(name)); return serverTyp(t); };

/** Pour une pièce qui voyage dans la file : médicale, ou d'un type connu et anodin (`typFrei`) ; type inconnu : `typUnbekannt`, le nom ne part pas. La catégorie gagne sur le mot (ABNAHME-3, 24.12). */
export const medizinFeld = (typen, id, name) => (medizinTyp(typen, id, name) ? { medizinisch: true } : L(typen).some((x) => x && ((s(x.id) && s(x.id) === s(id)) || (s(x.name) && s(x.name) === s(name)))) ? { typFrei: true } : { typUnbekannt: true });
/** Dieselbe Marke auf der nächsten Station. */
export const typMarke = (x) => (x && x.medizinisch ? { medizinisch: true } : x && x.typFrei ? { typFrei: true } : x && x.typUnbekannt ? { typUnbekannt: true } : null);
const L = (x) => (Array.isArray(x) ? x : []);

const namen = (f) => { const l = f && f.daten && f.daten.objekte; return Array.isArray(l) ? l : []; };
/** Un fait prêt à partir : le nom médical devient la marque ; un nom douteux ne part pas du tout. */
export function fuerAlle(f) {
  const { medizinisch, typUnbekannt, ...rest } = f || {}; if (!f || !NACHWEIS_REGELN.includes(f.regel) || !namen(f).length) return rest;
  const neu = [...new Set(namen(f).map((n) => (medizinisch || MED.test(n) ? MARKE : n === s(f.daten.person) ? n : typUnbekannt ? DOKUMENT : !geheim(n) ? n : null)).filter(Boolean))];
  return { ...rest, daten: { ...f.daten, objekte: neu } };
}
/** Un fait du serveur pour ce profil : avec le droit, le nom que CE poste a mesuré ; sans lui, aucun nom médical, même d'un fait publié avant ce changement. */
export function nameFuer(profil, f, eigene) {
  if (!f || !NACHWEIS_REGELN.includes(f.regel) || !f.daten) return f;
  if (!darfMedizin(profil)) { const l = namen(f).filter((n) => n === MARKE || n === s(f.daten.person) || !geheim(n)); return l.length === namen(f).length ? f : { ...f, daten: { ...f.daten, objekte: l } }; }
  const mein = eigene && eigene.get(s(f.id).replace(/^kompass:/, "").toLowerCase()); return mein && namen(mein).length ? { ...f, daten: { ...f.daten, objekte: namen(mein) } } : f;
}
