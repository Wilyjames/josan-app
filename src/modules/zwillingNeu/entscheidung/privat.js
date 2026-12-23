// ============================================================
//  ZWILLING NACH PLANSPIEL 1223 · Z3 — LE NOM D'UN EXAMEN MÉDICAL NE SORT PAS. PUR.
//  Le cas « Pflicht vor dem Einsatz » vient d'un fait du serveur et nomme la pièce qui manque, à côté d'une personne et d'une Baustelle : « Bahnarzt-Untersuchung
//  fehlt » dit une donnée de santé. Sur cette page, seuls les profils du dossier du personnel lisent ce nom (ordre du Chef, 23.12. ; la liste de medizinSicht.js).
//  Les autres lisent « Pflichtnachweis » : la date, la Schicht et le geste restent. Le droit du serveur (gesundheit_lesen) n'est ni lu ni changé ici.
//  Le droit est celui de l'app, `dokumente.medizinisch.select`, la même règle que kern/liste.js. Il ne vaut que pour les pièces médicales : l'app montre déjà les autres
//  (Aufenthaltstitel, Ausweis, Vertrag, Schein …) à qui lit la Verwaltung sans ce droit (20261106120500, « dispo »). Elles restent donc nommées ici aussi.
//  Le Fall ne dit pas la catégorie de la pièce : un nom qu'on ne reconnaît pas est caché aussi, comme l'app cache un type sans catégorie.
// ============================================================
/** Qui tient le dossier du personnel : la même liste que GESUNDHEIT_REPLI (medizinSicht.js), recopiée pour ne pas charger la Verwaltung ici ; le banc compare. */
export const LESEN = Object.freeze(["master", "chefin", "verwaltung"]);

import { grundText } from "../../planspielFassung/direkt/entschieden.js";
import { rechtOderStandard } from "../../../lib/rechteSpeicher.js";

export const WORT = "Pflichtnachweis";
const MED = /untersuch|arzt|ärzt|medizin|psych|tauglich|eignung|attest|krank|gesund|impf|befund|sehtest|hörtest|drogen|alkohol|blut|schwanger|behinder|reha\b|\bG\s?\d{2}\b|\bAU\b/i;
const HARMLOS = /schein|unterweisung|lehrgang|ausbildung|schulung|erste.?hilfe|befähig|qualifikation|führer|zertifikat|ausweis|einweisung|prüfung|nachweis|sakra|sipo|bahnerder|bediener|posten|ersthelfer|brandschutz|stapler|kran\b|aufenthalt|erlaubnis|reisepass|\bpass\b|visum|visa\b|führungszeugnis|steuer|sozialversicherung|geburts|heirat|meldebescheinigung|vertrag|quittung|\bpsa\b/i;
/** Un nom d'examen, où qu'il soit écrit : « Psychologische Untersuchung », « Bahnarzt-Untersuchung », « Attest ». */
const IM_TEXT = /(?:[A-ZÄÖÜ][a-zäöüß]+(?:sche|sches|scher|che|ches)\s)?[\wäöüÄÖÜß-]*(?:[Uu]ntersuchung|[Aa]ttest|[Tt]auglichkeit)[\wäöüß-]*|Schwerbehindertenausweis/g;
export const siehtMedizin = (profil) => !!profil && rechtOderStandard("dokumente.medizinisch.select", profil, [...LESEN]) === true;
const geheim = (name) => MED.test(name) || !HARMLOS.test(name);
/** Le nom d'une pièce seule, pour une ligne (kern/nachweisZeile.js) : une pièce médicale devient « ein Nachweis » sans le droit. */
export const nachweisName = (name, profil) => (siehtMedizin(profil) || !geheim(name) ? name : "ein Nachweis");
/** Un texte libre d'un Ablauf (l'occasion, la raison) : la même règle, pour une phrase seule. */
export const textOhne = (t, profil) => (typeof t !== "string" || siehtMedizin(profil) ? t : tausche(t, []));

/** Les noms de pièces qu'un Fall nomme et que ce profil ne doit pas lire. */
function namen(f) {
  const titel = String(f.titel || ""), t = f.sorte === "Pflicht vor dem Einsatz" ? /: (.+?) (?:fehlt|ist abgelaufen)$/.exec(titel) : f.sorte === "Nachweis abgelaufen" ? /^(?:Abgelaufen|Ungültig): (.+)$/.exec(titel) : null;
  return [...(Array.isArray(f.personen) ? f.personen.map((p) => p && p.nachweis) : []), t && t[1]].filter((n) => typeof n === "string" && n.trim() && geheim(n));
}
const tausche = (x, l) => {
  if (typeof x === "string") return l.reduce((t, n) => t.split(n).join(WORT), x).replace(IM_TEXT, WORT).replace(/Krankmeldung(en)?/g, (_, n) => (n ? "Abwesenheiten" : "Abwesenheit"));
  if (Array.isArray(x)) return x.map((y) => tausche(y, l));
  return x && typeof x === "object" ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, tausche(v, l)])) : x;
};
/** Les dossiers écrits à la main : objet, options, raison, issue. Un texte qui parle de santé, de famille, de salaire ou d'un montant (grundText, la règle des décisions) : « geschützt ». */
export function dossiersOhne(r, profil) {
  if (!r || siehtMedizin(profil) || !r.teile || !Array.isArray(r.teile.dossiers)) return r;
  const t = (x) => { if (typeof x !== "string" || !x.trim()) return x; const g = grundText(x); return g && g.t === null ? `geschützt (${g.zu})` : x; }, felder = (o, l) => (o && typeof o === "object" ? { ...o, ...Object.fromEntries(l.filter((k) => k in o).map((k) => [k, t(o[k])])) } : o);
  const dossiers = r.teile.dossiers.map((d) => (d && typeof d === "object" ? { ...felder(d, ["objekt", "grund"]), optionen: Array.isArray(d.optionen) ? d.optionen.map((o) => felder(o, ["name", "text", "satz"])) : d.optionen } : d));
  return { ...r, teile: { ...r.teile, dossiers, messungen: Array.isArray(r.teile.messungen) ? r.teile.messungen.map((m) => felder(m, ["ergebnis"])) : r.teile.messungen } };
}
/** L'état de l'app réduit à ce que la première liste montre (schnell.js) : les semaines, les noms, les véhicules. Ni demandes, ni dossiers, ni salaire. */
export const schlank = (s) => {
  const nur = (l, felder) => (Array.isArray(l) ? l.map((x) => Object.fromEntries(felder.filter((k) => x && x[k] !== undefined).map((k) => [k, x[k]]))) : l), wagen = ["id", "kennzeichen", "name"];
  return { weeks: Array.isArray(s.weeks) ? s.weeks.map(() => 1) : s.weeks, sd: s.sd ? { mitarbeiter: nur(s.sd.mitarbeiter, ["id", "name", "n"]) } : s.sd, fuhrpark: s.fuhrpark ? { fahrzeuge: nur(s.fuhrpark.fahrzeuge, wagen) } : s.fuhrpark, fahrzeuge: nur(s.fahrzeuge, wagen) };
};
/** Ce que la page reçoit, sans le nom d'un examen (et « Krankmeldung » se dit « Abwesenheit »), sauf pour qui tient le dossier du personnel (alors : le même objet). */
export function ohneMedizin(x, profil) {
  if (!x || siehtMedizin(profil)) return x;
  const l = Array.isArray(x.faelle) ? [...new Set(x.faelle.flatMap(namen))].sort((a, b) => b.length - a.length) : [];
  return tausche(x, l);
}
