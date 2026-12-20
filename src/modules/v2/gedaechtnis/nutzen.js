// ============================================================
//  V2 · L6 GEDÄCHTNIS · nutzen.js (T-D, vague 2) — MESURER L'INTÉRÊT POUR JOSAN (concept §18.6), logique seulement.
//  Les dix indicateurs du tableau §18.6, chacun avec son calcul, sa lecture, et ce que la mémoire peut en dire AUJOURD'HUI.
//  Ce que la mémoire mesure : efficacité des rappels (dossiers T-A, ./beweis.js nachfassZaehlen), fiabilité des prévisions
//  (R-A v2/zeit fehlerMasse), qualité de l'Autopilot (trace autopilot_planung_spur : actes achevés seulement), qualité
//  économique (registre : part rapprochée, prévu / réalisé déclaré). Tout le reste : « nicht gemessen » avec la donnée qui
//  manque — jamais un faux 0. Sans période de référence documentée, aucune comparaison n'est faite.
//  PUR : importe seulement ./beweis.js, v2/zeit/zeitachse.js (pur) et ./profil.js.
// ============================================================
import { nachfassZaehlen } from "./beweis.js";
import { fehlerMasse } from "../zeit/zeitachse.js";
import { registerStufe } from "./profil.js";

const NICHT = "nicht gemessen";
export const INDIKATOREN = Object.freeze([
  { key: "falsch_bereit", titel: "Fälschlich „bereit“", rechnung: "Als bereit gemeldete Zusagen trotz schon bekanntem Hindernis ÷ prüfbare „bereit“-Zusagen", fehlt: "Zusagen mit Bereit-Status und datierten Hindernissen (v2/dossier, T-A)" },
  { key: "nicht_erbrachte_std", titel: "Nicht erbrachte Std.", rechnung: "Endgültig nicht erbrachte Leistung auf festen Aufträgen", fehlt: "Feste Aufträge mit endgültigem Ausfall, getrennt von offenen Fällen" },
  { key: "reaktionszeit", titel: "Reaktionszeit", rechnung: "Median und 90. Perzentil zwischen nutzbarer Erkennung und Übernahme", fehlt: "Zeitpunkt der nutzbaren Erkennung je Fall" },
  { key: "vorlauf", titel: "Vorlauf", rechnung: "Zeit zwischen erster nutzbarer Warnung und Frist der letzten Lösung", fehlt: "Erste Warnung und Frist der letzten Lösung je Fall" },
  { key: "planstabilitaet", titel: "Planstabilität", rechnung: "Nach Veröffentlichung geänderte bestätigte Einsätze ÷ alle bestätigten", fehlt: "Veröffentlichungszeitpunkt je Plan und Änderungsgrund" },
  { key: "erinnerungen", titel: "Wirksamkeit der Erinnerungen", rechnung: "Antworten in der Frist, Erinnerungen ohne Wirkung, Doppelte", quelle: "Dossiers (T-A) · beweis.nachfassZaehlen" },
  { key: "prognosen", titel: "Verlässlichkeit der Prognosen", rechnung: "Mittlerer absoluter Fehler, Verzerrung, Anteil vergleichbar", quelle: "R-A zeit.fehlerMasse" },
  { key: "autopilot", titel: "Qualität des Autopiloten", rechnung: "Abgeschlossene und gegengelesene Akte, Übernahmen, Widersprüche, Korrekturen, Doppelte", quelle: "autopilot_planung_spur" },
  { key: "wirtschaft", titel: "Wirtschaftliche Qualität", rechnung: "Anteil abgeglichener Kosten und Erlöse, Abweichung geplant/erreicht im abgedeckten Umfang", quelle: "Entscheidungsregister" },
  { key: "entscheidungsaufwand", titel: "Leichtigkeit der Entscheidung", rechnung: "Zeit und Schritte bis Ursache, Optionen und Verantwortliche gefunden sind", fehlt: "Dieselbe Übung von mehreren Profilen vor und nach dem Pilot" },
]);

/**
 * → { referenz, indikatoren: [{ key, titel, rechnung, stand: "gemessen"|"teilweise"|"nicht gemessen", wert, fehlt, text }] }
 * eingaben : { referenz: { von, bis, beschrieben }|null, dossiers, prognoseFaelle, spur (spurLesen), register (registerLesen) }
 */
export function nutzenMessen({ referenz = null, dossiers = null, prognoseFaelle = null, spur = null, register = null } = {}) {
  const ref = referenz && Number.isInteger(referenz.von) && Number.isInteger(referenz.bis) && String(referenz.beschrieben || "").trim() ? referenz : null;
  const out = INDIKATOREN.map((i) => ({ key: i.key, titel: i.titel, rechnung: i.rechnung, stand: NICHT, wert: NICHT, fehlt: i.fehlt ? [i.fehlt] : [], text: `${i.titel}: ${NICHT}` }));
  const setze = (key, stand, wert, fehlt, text) => Object.assign(out.find((x) => x.key === key), { stand, wert, fehlt, text });
  if (Array.isArray(dossiers) && dossiers.length) {   // aucun dossier lu = rien mesuré, jamais « teilweise » avec 0
    const n = nachfassZaehlen(dossiers);
    setze("erinnerungen", "teilweise", { versuche: n.versuche, belegt: n.belegt, mitAntwort: n.mitAntwort, faelle: n.dossiers }, ["Antwort innerhalb der Frist", "Fälle schon gelöst bei der Erinnerung"], n.text);
  } else out.find((x) => x.key === "erinnerungen").fehlt = [Array.isArray(dossiers) ? "Keine Dossiers im Zeitraum" : "Dossiers nicht gelesen"];
  if (Array.isArray(prognoseFaelle)) {
    const f = fehlerMasse(prognoseFaelle);
    setze("prognosen", f.auswertbar ? "gemessen" : NICHT, f.auswertbar ? { mae: f.mae, bias: f.bias, auswertbar: f.auswertbar, ausgegeben: f.ausgegeben } : NICHT, f.auswertbar ? [] : ["Keine reife Prognose mit Ist-Wert"], f.text);
  } else out.find((x) => x.key === "prognosen").fehlt = ["Gespeicherte Prognosen nicht gelesen"];
  if (spur && spur.gelesen) {
    const akte = spur.eintraege.filter((e) => e.art === "tausch_umgesetzt").length;
    const glocken = spur.eintraege.filter((e) => e.art === "planungsfall_erinnert").reduce((s, e) => s + e.anzahl, 0);
    setze("autopilot", "teilweise", { akte, glocken }, ["Gegengelesen", "Übernahmen", "Widersprüche", "Korrekturen", "Doppelte"],
      `${akte} Tausch-Einträge von allein · ${glocken} Glocken · gegengelesen, Widersprüche und Korrekturen ${NICHT} · mehr Aktionen belegen allein keinen Nutzen`);
  } else out.find((x) => x.key === "autopilot").fehlt = ["Autopilot-Spur nicht gelesen"];
  if (register && register.gelesen) {
    const e = register.entscheidungen;
    const mitPlan = e.filter((x) => x.geld && x.geld.geplant != null);
    const beide = mitPlan.filter((x) => registerStufe(x).ergebnis === "gemeldet");
    const geplant = beide.reduce((s, x) => s + x.geld.geplant, 0), erreicht = beide.reduce((s, x) => s + x.geld.erreicht, 0);
    setze("wirtschaft", beide.length ? "teilweise" : NICHT, { entscheidungen: e.length, mitPlan: mitPlan.length, abgeglichen: beide.length, abweichung: beide.length ? erreicht - geplant : NICHT },
      ["Ausführung belegt (Register = gemeldet)", ...(register.lohnNichtGelesen ? ["Lohnbereich nicht gelesen"] : [])],
      `${beide.length} von ${e.length} Entscheidungen mit geplant und gemeldet erreicht · Schätzung, Zusage und Ergebnis getrennt · gemeldet, nicht belegt`);
  } else out.find((x) => x.key === "wirtschaft").fehlt = ["Entscheidungsregister nicht gelesen"];
  return { referenz: ref || "ohne Referenzzeitraum", vergleich: ref ? "möglich" : "kein Vergleich ohne beschriebenen Referenzzeitraum", indikatoren: out };
}
