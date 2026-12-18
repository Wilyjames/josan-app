// ============================================================
//  V2 · PILOT · pilot1218.js (plan 1217, B, AUDIT §17, 18.12.2026 — docs/plan-1217/audit/AUDIT-17.md)
//  Les écarts simples de l'audit du concept §17.3 (déploiement) et §17.4 (pilote), sous UNE clé :
//  concept:v2_pilot_1218, livrée AUS. Aucun écran ne monte ce fichier, aucun module ne l'importe : clé AUS = app identique.
//   · P1 (17.4 l. 1344) : la FICHE D'UNE DIFFÉRENCE — proposition actuelle (V1), variante V2, versions lues, décision
//     motivée du responsable, motif classé parmi les six du concept ; une correction se REJOUE avec le cas qui l'a révélée ;
//   · P2 (17.3 l. 1326-1334, 17.4 l. 1342) : les DIFFÉRENCES V1 / V2 trouvées Schicht par Schicht (lecture parallèle) ;
//   · P3 (17.3 l. 1336) : les QUATRE MOTIFS DE SUSPENSION de l'extension ; une mesure absente n'est jamais « 0 » ;
//   · P4 (17.4 l. 1346) : la DÉCISION DE PASSAGE pilote en lecture → préparation (cas critiques expliqués, recettes du
//     périmètre réussies, arrêt testé) ; sinon le pilote reste en lecture, avec la raison.
//  PUR : aucune lecture, aucune écriture, aucune horloge (l'instant vient de l'appelant). Textes en allemand.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const V2_PILOT = "concept:v2_pilot_1218";
export const pilotAn = () => { try { return schalterAn(V2_PILOT) === true; } catch { return false; } };

const txt = (v) => (v == null ? "" : String(v)).trim();
const istObjekt = (v) => !!v && typeof v === "object" && !Array.isArray(v);

/** 17.3 — les cinq phases du déploiement et leur critère de poursuite (texte du concept, en allemand). */
export const PHASEN = Object.freeze([
  Object.freeze({ key: "referenz", text: "Referenz", kriterium: "Erwartete Ergebnisse stehen fest, bevor gerechnet wird" }),
  Object.freeze({ key: "vergleich", text: "Vergleich", kriterium: "Alle wichtigen Abweichungen sind erklärt oder behoben" }),
  Object.freeze({ key: "lesepilot", text: "Pilot nur lesen", kriterium: "Die Teams verstehen das Ergebnis und die Unbekannten" }),
  Object.freeze({ key: "vorbereitung", text: "Vorbereitung", kriterium: "Jede Operation wird nachgelesen und mit der Entscheidung abgeglichen" }),
  Object.freeze({ key: "ausweitung", text: "Ausweitung", kriterium: "Überwachung, Stopp und Rückkehr zum alten Verhalten sind gezeigt" }),
]);

/** 17.4 — les six motifs d'une différence (ordre du concept). */
export const GRUENDE = Object.freeze({
  umfang: "Anderer Umfang",
  daten: "Daten fehlen",
  regel: "Regel falsch",
  konflikt: "Echter Konflikt",
  loesung: "Nützliche Lösung verpasst",
  erklaerung: "Erklärung reicht nicht",
});
/** Motifs qui appellent une CORRECTION (à rejouer avec le cas révélateur) ; « umfang » et « konflikt » s'expliquent sans correction. */
export const KORREKTUR_GRUENDE = Object.freeze(["daten", "regel", "loesung", "erklaerung"]);

// V1 « Diese Woche prüfen » (anschluss/gesamtEcht.js V1_TEXT) ↔ V2 (kern Verdikt) : la même échelle à trois crans.
const V1_STUFE = Object.freeze({ gedeckt: 0, zu_bestaetigen: 1, luecke: 2 });
const V2_STUFE = Object.freeze({ bereit: 0, zu_bestaetigen: 1, nicht_moeglich: 2 });

/**
 * P2 — les différences V1 / V2, ligne par ligne. zeilen : [{ id, v1, v2, wichtig? }].
 * « nicht_beurteilbar » (V1) ou un état inconnu ne se compare pas : compté À PART (`nichtVergleichbar`), jamais égal.
 * → { abweichungen: [{ id, v1, v2, richtung: "v2_strenger"|"v2_milder", wichtig }], gleich, nichtVergleichbar: [id] }
 */
export function abweichungenFinden(zeilen = []) {
  const abweichungen = [], nichtVergleichbar = [];
  let gleich = 0;
  for (const z of Array.isArray(zeilen) ? zeilen : []) {
    if (!istObjekt(z)) continue;
    const a = V1_STUFE[z.v1], b = V2_STUFE[z.v2];
    if (a == null || b == null) { nichtVergleichbar.push(txt(z.id)); continue; }
    if (a === b) { gleich += 1; continue; }
    abweichungen.push({ id: txt(z.id), v1: z.v1, v2: z.v2, richtung: b > a ? "v2_strenger" : "v2_milder", wichtig: z.wichtig === true || b === 2 || a === 2 });
  }
  return { abweichungen, gleich, nichtVergleichbar };
}

/**
 * P1 — la fiche d'une différence (17.4 « À chaque différence »). Ce qui manque est NOMMÉ, rien n'est complété en silence.
 * eintrag : { id, vorschlagV1, varianteV2, versionen: { quelle: version }, entscheidung: { grund, begruendung, wer },
 *             nachgespielt?: { fall, ergebnis: "gruen"|"rot" } }
 * → { id, vollstaendig, fehlt: [text], grund: text|null, korrektur: bool, nachgespielt: "gruen"|"rot"|"fehlt"|"nicht noetig" }
 */
export function abweichungPruefen(eintrag = {}) {
  const e = istObjekt(eintrag) ? eintrag : {};
  const ent = istObjekt(e.entscheidung) ? e.entscheidung : {};
  const fehlt = [];
  if (!txt(e.vorschlagV1)) fehlt.push("Heutiger Vorschlag fehlt");
  if (!txt(e.varianteV2)) fehlt.push("V2-Variante fehlt");
  if (!istObjekt(e.versionen) || !Object.keys(e.versionen).length) fehlt.push("Gelesene Versionen fehlen");
  const grund = Object.prototype.hasOwnProperty.call(GRUENDE, ent.grund) ? ent.grund : null;
  if (!grund) fehlt.push("Grund nicht eingeordnet");
  if (!txt(ent.begruendung)) fehlt.push("Begründung fehlt");
  if (!txt(ent.wer)) fehlt.push("Verantwortliche Person fehlt");
  const korrektur = !!grund && KORREKTUR_GRUENDE.includes(grund);
  const n = istObjekt(e.nachgespielt) ? e.nachgespielt : null;
  let nachgespielt = "nicht noetig";
  if (korrektur) {
    nachgespielt = n && txt(n.fall) && (n.ergebnis === "gruen" || n.ergebnis === "rot") ? n.ergebnis : "fehlt";
    if (nachgespielt === "fehlt") fehlt.push("Korrektur nicht mit dem auslösenden Fall nachgespielt");
    if (nachgespielt === "rot") fehlt.push("Nachspiel mit dem auslösenden Fall ist rot");
  }
  return { id: txt(e.id), vollstaendig: fehlt.length === 0, fehlt, grund: grund ? GRUENDE[grund] : null, korrektur, nachgespielt };
}

/** 17.3 — les quatre motifs de suspension, dans l'ordre du concept. */
export const AUSSETZ_GRUENDE = Object.freeze([
  Object.freeze({ key: "geschuetztVerschoben", text: "Eine Variante hat eine geschützte Zuteilung still verschoben" }),
  Object.freeze({ key: "doppelteWirkung", text: "Eine Anfrage hat zwei Wirkungen erzeugt" }),
  Object.freeze({ key: "vertraulichSichtbar", text: "Ein vertrauliches Dossier war ohne Recht sichtbar" }),
  Object.freeze({ key: "simulationSchreibt", text: "Eine Simulation hat echte Daten verändert" }),
]);

/**
 * P3 — faut-il suspendre l'extension ? befunde : { geschuetztVerschoben, doppelteWirkung, vertraulichSichtbar, simulationSchreibt }
 * (nombre ≥ 0 de cas constatés ; absent ou illisible = « nicht gemessen », JAMAIS 0).
 * → { aussetzen: bool, gruende: [text], nichtGemessen: [text], urteil: "aussetzen"|"weiter"|"unklar" }
 * « weiter » seulement si les quatre mesures sont lues et nulles ; une mesure absente laisse l'extension « unklar ».
 */
export function aussetzenPruefen(befunde = {}) {
  const b = istObjekt(befunde) ? befunde : {};
  const gruende = [], nichtGemessen = [];
  for (const g of AUSSETZ_GRUENDE) {
    const n = b[g.key];
    if (!Number.isInteger(n) || n < 0) nichtGemessen.push(`${g.text}: nicht gemessen`);
    else if (n > 0) gruende.push(`${g.text} (${n}×)`);
  }
  const aussetzen = gruende.length > 0;
  return { aussetzen, gruende, nichtGemessen, urteil: aussetzen ? "aussetzen" : nichtGemessen.length ? "unklar" : "weiter" };
}

/**
 * P4 — la décision de passage (17.4) : préparation seulement si les cas critiques sont expliqués (fiche complète),
 * les recettes du périmètre réussies et l'arrêt testé ; sinon « lesepilot » avec chaque raison.
 * eingabe : { abweichungen: [eintrag P1 + { wichtig? }], recetteGruen: bool|null, stoppGetestet: bool|null }
 * → { naechste: "vorbereitung"|"lesepilot", gruende: [text], offen: n }
 */
export function passageEntscheiden({ abweichungen = [], recetteGruen = null, stoppGetestet = null } = {}) {
  const gruende = [];
  const liste = Array.isArray(abweichungen) ? abweichungen : [];
  const offen = liste.filter((e) => istObjekt(e) && e.wichtig !== false && !abweichungPruefen(e).vollstaendig).length;
  if (offen) gruende.push(`${offen} wichtige Abweichung${offen === 1 ? "" : "en"} nicht erklärt`);
  if (recetteGruen !== true) gruende.push(recetteGruen === false ? "Tests des Umfangs nicht grün" : "Tests des Umfangs: nicht gemessen");
  if (stoppGetestet !== true) gruende.push(stoppGetestet === false ? "Stopp nicht getestet" : "Stopp-Test: nicht gemessen");
  return { naechste: gruende.length ? "lesepilot" : "vorbereitung", gruende, offen };
}

/** La porte du lot : AUS → null (rien n'est calculé, rien n'est montré). AN → le bilan du pilote. */
export function pilotStand({ zeilen = [], abweichungen = [], befunde = {}, recetteGruen = null, stoppGetestet = null } = {}, { an = pilotAn } = {}) {
  if (!an()) return null;
  return {
    vergleich: abweichungenFinden(zeilen),
    aussetzen: aussetzenPruefen(befunde),
    passage: passageEntscheiden({ abweichungen, recetteGruen, stoppGetestet }),
  };
}
