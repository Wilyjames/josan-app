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
// COHÉRENCE (18.12, B, relecture avec le compte 2) : plan.js (C2-PILOT) porte les MÊMES listes du concept 17.3/17.4. Une
// seule règle : ce fichier garde ses noms (API stable pour PILOT-BRANCHE), mais chaque liste est reliée à celle de plan.js
// par une table de correspondance (banc : mêmes éléments, même ordre), et la suspension et le passage suivent plan.js
// (5e motif « le pilote crée un acte » ; quatre validations par rôle). plan.js est pur, sans import.
import { uebergangPruefen } from "./plan.js";

export const V2_PILOT = "concept:v2_pilot_1218";
export const pilotAn = () => { try { return schalterAn(V2_PILOT) === true; } catch { return false; } };

/** Lot 25 (§17.4 « rejouer chaque correction avec le cas qui l'a révélée », 20.12) : clé fix: livrée AUS. AN → UNE règle de
 *  correction : le rejeu vert doit porter sur le cas qui a révélé la différence (`ausloeser`) ; un autre cas ne ferme pas la
 *  fiche. AUS ou `ausloeser` absent → la règle d'hier, à l'octet. */
export const V2_PILOT_ABWEICHUNG = "fix:v2_pilot_abweichung_1220";
export const abweichungAn = () => { try { return schalterAn(V2_PILOT_ABWEICHUNG) === true; } catch { return false; } };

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

/** Correspondances avec plan.js (compte 2) : mes clés → les siennes, élément par élément, dans le même ordre. */
export const PHASE_ZU_PLAN = Object.freeze({ referenz: "referenz", vergleich: "vergleich", lesepilot: "pilot", vorbereitung: "vorbereitung", ausweitung: "erweiterung" });
export const GRUND_ZU_MOTIV = Object.freeze({ umfang: "umfang", daten: "daten_fehlen", regel: "regel_falsch", konflikt: "echter_konflikt", loesung: "loesung_verpasst", erklaerung: "erklaerung_ungenuegend" });
export const AUSSETZ_ZU_ANHALTEN = Object.freeze({ geschuetztVerschoben: "geschuetzt_verschoben", doppelteWirkung: "doppelte_wirkung", vertraulichSichtbar: "vertraulich_ohne_recht", simulationSchreibt: "simulation_aendert_echt", pilotErzeugtAkt: "pilot_erzeugt_akt" });
const MOTIV_ZU_GRUND = Object.freeze(Object.fromEntries(Object.entries(GRUND_ZU_MOTIV).map(([g, m]) => [m, g])));
/** Les quatre validations par rôle du passage (plan.js UEBERGANG, celles qui ont un `wer`). */
export const ROLLEN_PASSAGE = Object.freeze(["disposition_geprueft", "ressourcen_bestaetigt", "fach_validiert", "direktion_entscheidet"]);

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
export function abweichungPruefen(eintrag = {}, { an = abweichungAn } = {}) {
  const e = istObjekt(eintrag) ? eintrag : {};
  const ent = istObjekt(e.entscheidung) ? e.entscheidung : {};
  const fehlt = [];
  if (!txt(e.vorschlagV1)) fehlt.push("Heutiger Vorschlag fehlt");
  if (!txt(e.varianteV2)) fehlt.push("V2-Variante fehlt");
  if (!istObjekt(e.versionen) || !Object.keys(e.versionen).length) fehlt.push("Gelesene Versionen fehlen");
  const roh = Object.prototype.hasOwnProperty.call(MOTIV_ZU_GRUND, ent.grund) ? MOTIV_ZU_GRUND[ent.grund] : ent.grund;   // clé de plan.js acceptée
  const grund = Object.prototype.hasOwnProperty.call(GRUENDE, roh) ? roh : null;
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
    if (nachgespielt === "gruen" && txt(e.ausloeser) && txt(e.ausloeser) !== txt(n.fall) && an() === true) {   // lot 25
      nachgespielt = "anderer fall";
      fehlt.push("Nachspiel nicht mit dem auslösenden Fall: ein anderer Fall wurde nachgespielt");
    }
  }
  return { id: txt(e.id), vollstaendig: fehlt.length === 0, fehlt, grund: grund ? GRUENDE[grund] : null, motiv: grund ? GRUND_ZU_MOTIV[grund] : null, korrektur, nachgespielt };
}

/** 17.3 — les quatre motifs de suspension, dans l'ordre du concept, et celui du 17.4 (l. 1342 : le pilote ne crée aucun acte). */
export const AUSSETZ_GRUENDE = Object.freeze([
  Object.freeze({ key: "geschuetztVerschoben", text: "Eine Variante hat eine geschützte Zuteilung still verschoben" }),
  Object.freeze({ key: "doppelteWirkung", text: "Eine Anfrage hat zwei Wirkungen erzeugt" }),
  Object.freeze({ key: "vertraulichSichtbar", text: "Ein vertrauliches Dossier war ohne Recht sichtbar" }),
  Object.freeze({ key: "simulationSchreibt", text: "Eine Simulation hat echte Daten verändert" }),
  Object.freeze({ key: "pilotErzeugtAkt", text: "Der Pilot hat eine Zuteilung, Buchung oder Nachricht erzeugt" }),
]);

/**
 * P3 — faut-il suspendre l'extension ? befunde : { geschuetztVerschoben, doppelteWirkung, vertraulichSichtbar, simulationSchreibt }
 * (nombre ≥ 0 de cas constatés ; absent ou illisible = « nicht gemessen », JAMAIS 0).
 * → { aussetzen: bool, gruende: [text], nichtGemessen: [text], urteil: "aussetzen"|"weiter"|"unklar" }
 * « weiter » seulement si les cinq mesures sont lues et nulles ; une mesure absente laisse l'extension « unklar ».
 * Même verdict que plan.js `anhaltenPruefen` (anhalten / weiter / nicht gemessen) : banc de cohérence.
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
 * Et les quatre validations par rôle de plan.js (`rollen` : { disposition_geprueft, ressourcen_bestaetigt, fach_validiert,
 * direktion_entscheidet } → true | false | null) : la décision est CELLE de plan.js `uebergangPruefen` (une seule règle).
 * eingabe : { abweichungen: [eintrag P1 + { wichtig? }], recetteGruen: bool|null, stoppGetestet: bool|null, rollen: {} }
 * → { naechste: "vorbereitung"|"lesepilot", gruende: [text], offen: n, uebergang: { entscheidung, offen, punkte } }
 */
export function passageEntscheiden({ abweichungen = [], recetteGruen = null, stoppGetestet = null, rollen = {}, an = abweichungAn } = {}) {
  const gruende = [];
  const liste = Array.isArray(abweichungen) ? abweichungen : [];
  const offen = liste.filter((e) => istObjekt(e) && e.wichtig !== false && !abweichungPruefen(e, { an }).vollstaendig).length;
  if (offen) gruende.push(`${offen} wichtige Abweichung${offen === 1 ? "" : "en"} nicht erklärt`);
  if (recetteGruen !== true) gruende.push(recetteGruen === false ? "Tests des Umfangs nicht grün" : "Tests des Umfangs: nicht gemessen");
  if (stoppGetestet !== true) gruende.push(stoppGetestet === false ? "Stopp nicht getestet" : "Stopp-Test: nicht gemessen");
  const r = istObjekt(rollen) ? rollen : {};
  const stand = { kritische_erklaert: offen === 0, rezepte_ok: recetteGruen === true ? true : recetteGruen === false ? false : null,
    stopp_getestet: stoppGetestet === true ? true : stoppGetestet === false ? false : null };
  for (const k of ROLLEN_PASSAGE) stand[k] = r[k] === true ? true : r[k] === false ? false : null;
  const uebergang = uebergangPruefen(stand);
  for (const p of uebergang.punkte) if (ROLLEN_PASSAGE.includes(p.key) && p.wert !== true) gruende.push(p.wert === false ? `${p.text}: nein` : `${p.text}: nicht gemessen`);
  return { naechste: uebergang.entscheidung === "Vorbereitung" ? "vorbereitung" : "lesepilot", gruende, offen, uebergang };
}

/** La porte du lot : AUS → null (rien n'est calculé, rien n'est montré). AN → le bilan du pilote. */
export function pilotStand({ zeilen = [], abweichungen = [], befunde = {}, recetteGruen = null, stoppGetestet = null, rollen = {} } = {}, { an = pilotAn } = {}) {
  if (!an()) return null;
  return {
    vergleich: abweichungenFinden(zeilen),
    aussetzen: aussetzenPruefen(befunde),
    passage: passageEntscheiden({ abweichungen, recetteGruen, stoppGetestet, rollen }),
  };
}
