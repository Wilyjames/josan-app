// ============================================================
//  V2 · L6 GEDÄCHTNIS · assistent.js (T-D, vague 2) — JOSAN-ASSISTENT COMME ACCÈS AU MODÈLE (concept §15.3), LOGIQUE SEULE.
//  Aucun écran, aucun appel de modèle de langue, aucun geste : ce fichier dit
//   · quelle INTENTION porte une demande (frage · uebung · anwendung — trois intentions distinctes) ;
//   · quel des six TYPES de question du tableau §15.3 elle vise, et quel calcul ou quelle lecture il faut ;
//   · le CADRE d'une réponse : date, périmètre, source, calcul, données manquantes, action proposée — chaque champ
//     présent, sinon « nicht gelesen » / « nicht gemessen ». Les CHIFFRES viennent du moteur métier (quelle "motor") :
//     un chiffre sans source est retiré et listé, jamais inventé (ni disponibilité, ni qualification, ni prix) ;
//   · avant tout geste réel : le même circuit d'autorisation que l'écran métier (v2/autonomie gesteZulaessig) — et même
//     autorisé, l'assistant n'exécute rien (ausgefuehrt: false) ;
//   · une nouvelle question ne garde le contexte que pour les objets encore autorisés.
//  Type 6 « Que s'est-il passé après ma décision ? » : relit le dossier par niveaux de preuve (./beweis.js).
//  PUR : importe seulement ./beweis.js (→ v2/dossier, v2/kern) et v2/autonomie (pur).
// ============================================================
import { beweisLesen } from "./beweis.js";
import { gesteZulaessig } from "../autonomie/zulaessigkeit.js";

export const ABSICHTEN = Object.freeze(["frage", "uebung", "anwendung"]);
export const FRAGETYPEN = Object.freeze([
  { typ: "baustelle_annehmen", muster: /\b(annehmen|übernehmen|nehmen)\b.*\b(baustelle|auftrag|einsatz)\b|\b(baustelle|auftrag)\b.*\b(annehmen|übernehmen)\b/i, rechnung: "Bedarf und konkurrierende Zusagen abgleichen", antwort: "Gehaltene Zusagen, Bedingungen, bekannte Kosten und Gültigkeit der Option" },
  { typ: "bestaetigungen_sinken", muster: /^(?=.*bestätigung)(?=.*(sinken|sinkt|weniger|fallen|zurückgeh)).*/i, rechnung: "Gleiche Gruppe, Daten, Planänderungen und belegte Ursachen trennen", antwort: "Fakten, getrennte Annahmen, abrufbare Beispiele und unerklärter Rest" },
  { typ: "entscheidungen_vor", muster: /\bentscheidung\w*\b.*\b(vor|bis)\b\s*\d{1,2}/i, rechnung: "Nach ablaufenden Optionen und Grenznutzen ordnen", antwort: "Drei Entscheidungen, verantwortliches Profil, Frist, Wirkung des Wartens" },
  { typ: "fahrer_faellt_aus", muster: /^(?=.*fahrer)(?=.*(fällt|fehlt|ausfall|krank)).*/i, rechnung: "Fahrer entfernen, Wege und Plätze der betroffenen Teams neu rechnen", antwort: "Zulässige Lösungen und wer ohne Lösung bleibt, im Rahmen deiner Rechte" },
  { typ: "investition", muster: /\b(investier\w*|anschaff\w*|mehr\s+\w+\s+kaufen)\b/i, rechnung: "Eine zusätzliche Ressource auf vergleichbaren Zeiträumen simulieren", antwort: "Mögliche Nettogewinne, verfügbare Kosten, Grenzen und Gegenbeispiele" },
  { typ: "nach_entscheidung", muster: /\b(nach|seit)\b.*\b(meiner|der)\s+entscheidung\b|\bwas\s+ist\s+.*\bpassiert\b/i, rechnung: "Operationen und Ergebnisse des Dossiers neu lesen", antwort: "Ausführung, Ergebnis, Unsicherheit und offene Schritte" },
]);
const NICHT_GELESEN = "nicht gelesen";
const txt = (v) => (v == null ? "" : String(v)).trim();

/** L'intention : « üben »/« simulieren »/« was wäre wenn » → uebung ; « mach »/« führe aus »/« schick »/« trag ein » → anwendung ; sinon frage. */
export function absichtErkennen(text) {
  const t = txt(text).toLowerCase();
  if (/(^|[^a-zäöüß])(üben|übung|simulier\w*|was wäre wenn|probier\w* .*kopie|auf einer kopie)/.test(t)) return "uebung";   // pas de \b : il ignore ü
  if (/^(bitte\s+)?(mach|führ\w*|schick\w*|sende|trag\w*|buch\w*|lös\w*|setz\w*)\b|\b(jetzt ausführen|ausführen|eintragen|abschicken)\b/.test(t)) return "anwendung";
  return "frage";
}

/** Le type de question §15.3 ou null (alors : « Frage nicht zugeordnet », aucun calcul inventé). */
export function frageTyp(text) {
  const t = txt(text);
  const f = FRAGETYPEN.find((x) => x.muster.test(t));
  return f ? { typ: f.typ, rechnung: f.rechnung, antwort: f.antwort } : null;
}

/**
 * Le cadre d'une réponse. zahlen : [{ name, wert, einheit, quelle }] — seule quelle "motor" est gardée.
 * → { datum, umfang, quelle, rechnung, fehlendeDaten, aktion, zahlen, entfernt, vollstaendig, ausgefuehrt: false }
 */
export function antwortRahmen({ datum = null, umfang = "", quelle = "", rechnung = "", fehlendeDaten = [], aktion = null, zahlen = [] } = {}) {
  const gut = [], entfernt = [];
  for (const z of Array.isArray(zahlen) ? zahlen : []) (z && z.quelle === "motor" && (Number.isFinite(z.wert) || z.wert === "nicht gemessen") ? gut : entfernt).push(z);
  const fehlend = [...(Array.isArray(fehlendeDaten) ? fehlendeDaten.map(txt).filter(Boolean) : []), ...entfernt.map((z) => `${txt(z && z.name) || "Zahl"}: keine Quelle im Fachmodul`)];
  const r = {
    datum: Number.isInteger(datum) ? datum : NICHT_GELESEN, umfang: txt(umfang) || NICHT_GELESEN, quelle: txt(quelle) || NICHT_GELESEN,
    rechnung: txt(rechnung) || NICHT_GELESEN, fehlendeDaten: fehlend, aktion: aktion && txt(aktion.text) ? { text: txt(aktion.text), geste: txt(aktion.geste) || null } : null,
    zahlen: gut, entfernt: entfernt.length, ausgefuehrt: false,
  };
  r.vollstaendig = ![r.datum, r.umfang, r.quelle, r.rechnung].includes(NICHT_GELESEN);
  return r;
}

/**
 * Avant tout geste réel : même circuit que l'écran métier. Une question ou un exercice ne déclenchent jamais de geste.
 * → { absicht, erlaubt, ausgefuehrt: false, pruefung?, text }
 */
export function anwendungPruefen(absicht, geste, lage) {
  if (absicht !== "anwendung") return { absicht, erlaubt: false, ausgefuehrt: false, text: absicht === "uebung" ? "Übung auf einer Kopie — nichts wird wirklich geändert" : "Nur eine Frage — nichts wird ausgeführt" };
  const pruefung = gesteZulaessig(geste, lage);
  return { absicht, erlaubt: pruefung.koennte, ausgefuehrt: false, pruefung,
    text: pruefung.koennte ? "Freigabe wie im Fachbildschirm vorhanden — du startest den Schritt dort selbst" : `Nicht freigegeben · ${pruefung.text}` };
}

/** Une nouvelle question garde seulement les objets encore autorisés. kontext : { objekte: [{ id }] } ; erlaubt : Set|array d'ids. */
export function kontextBehalten(kontext = {}, erlaubt = []) {
  const ok = erlaubt instanceof Set ? erlaubt : new Set(Array.isArray(erlaubt) ? erlaubt : []);
  const objekte = (kontext && Array.isArray(kontext.objekte) ? kontext.objekte : []);
  const behalten = objekte.filter((o) => o && ok.has(o.id));
  return { objekte: behalten, entfernt: objekte.length - behalten.length };
}

/** Type 6 : « Was ist nach meiner Entscheidung passiert? » — lecture du dossier par niveaux de preuve, sans gain inventé. */
export function nachEntscheidungAntworten({ dossier, beobachtungen = [], ziel = [], effekt = null, wirtschaft = null, jetzt = null } = {}) {
  const b = beweisLesen({ dossier, beobachtungen, ziel, effekt, wirtschaft });
  const offen = (dossier && Array.isArray(dossier.operationen) ? dossier.operationen : []).filter((o) => o && ["geplant", "gesendet", "ohne_antwort", "ausgesetzt"].includes(o.status)).length;
  return {
    beweis: b,
    rahmen: antwortRahmen({ datum: jetzt, umfang: dossier && dossier.id ? `Dossier ${dossier.id}` : "", quelle: "Dossier-Operationen (v2/dossier)", rechnung: "Belegstufen 15.1",
      fehlendeDaten: b.gruende.map((g) => g.text), aktion: offen ? { text: (offen === 1 ? "1 offener Schritt ansehen" : `${offen} offene Schritte ansehen`) } : null }),
    text: `${b.text}${offen ? ` · ${offen} offen` : ""}`,
  };
}
