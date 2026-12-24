// ============================================================
//  PLANSPIEL 1222 · VILLE-PROGNOSE — LE BÂTIMENT « Vorausschau » pour un horizon choisi : une pièce par station de la chaîne, dans l'ordre de
//  l'heure ; dans la pièce, la prévision de la station et les Schichten qui y risquent de se perdre. Forme : modell1222/_vertrag.js. PUR.
//  Une prévision n'est jamais « blockiert » (ce serait un fait) : elle est « offen », et chaque texte dit « erwartet ».
// ============================================================
import { ziel } from "../../../lesen/innen/modell1222/domaenen/_w3.js";
import { LAGEN } from "./fakten.js";
import { minutenText, zeitText, STATIONEN } from "./modell.js";
import { guete, profilName, rund, spanne } from "./worte.js";

const MOEBEL = { 1: "tafel", 2: "tafel", 3: "telefon", 4: "gleis", 5: "akten", 6: "schalter", 7: "tresor" };
const TUT = { 1: "Hier steht, was der Vertrag verlangt.", 2: "Hier bekommt jeder Posten eine Person.", 3: "Hier sagt jede Person zu.", 4: "Hier wird die Schicht gearbeitet.", 5: "Hier kommt der Leistungsnachweis an und wird geprüft.", 6: "Hier wird die Zeit freigegeben, nur als Summe des Unternehmens.", 7: "Hier zählt die Stunde in der Bilanz." };
const WEGE = { 1: ["Projekte", "projekte"], 2: ["Wochenplan", "plan"], 3: ["Bestätigungen", "unbest"], 4: ["Durchführung", "durchfuehrung"], 5: ["Leistungsnachweise", "ln"] };
const MEHR = 12;
/** Le vrai écran ; un profil qui ne l'ouvre pas lit qui le fait. */
const geste = (s, wer, darf) => { const w = WEGE[s]; if (!w) return []; const offen = !darf || darf(w[1]); return [{ id: "weg", name: `${w[0]}${offen ? " öffnen" : ""}`, ziel: offen ? ziel(w[1]) : null, wer }]; };
const std = (m) => Math.round(m / 6) / 10;

function stationObjekt(s, h, tafel, darf) {
  const leise = s.wert == null || (s.wert < 1 && !s.sichtbar && !s.ungewiss), sp = spanne(s), vertrag = s.nr === 1;
  const wert = s.wert == null ? "Nicht geschätzt." : vertrag ? `${minutenText(s.wert)} stehen im Vertrag, aber noch nicht im Plan.` : s.wert < 1 ? (s.ungewiss ? "Soweit vergleichbar, kein Verlust." : "Kein Verlust erwartet.") : `${rund(s.wert).replace(/^r/, "R")}, ${s.verlust}.`;
  return { id: `prognose:${s.nr}`, art: "pruefung", name: `Vorhersage ${s.name}`, schild: vertrag ? "Aus dem Vertrag" : "Vorhersage", titel: `Vorhersage: ${s.name}`, stufe: `s${s.nr}`, zustand: s.wert == null ? "ohne" : leise ? "ok" : "offen", grund: null,
    kurz: !vertrag && s.sichtbar && !(s.wert >= 1) ? `${minutenText(s.sichtbar)} offen` : s.wert == null ? "nicht geschätzt" : vertrag ? minutenText(s.wert) : s.wert < 1 ? "kein Verlust erwartet" : rund(s.wert), unter: `${h.name}, ${h.text}`, verantwortlich: profilName(s.profil), frist: null, stunden: null, links: h.faelle.filter((f) => f.station === s.nr && zeigt(f)).slice(0, MEHR).map((f) => `schicht:${f.s.id}`), bedingungen: [], punkte: [], weg: null,
    fragen: [
      { frage: vertrag ? "Was fehlt im Plan?" : "Was wird erwartet?", antwort: [wert, ...(sp ? [`Spanne: ${sp}.`] : []), ...(vertrag && s.vertrag ? s.vertrag.zeilen.slice(0, 4).map((z) => `${z.name}: ${minutenText(z.minuten)}`) : [])] },
      ...(vertrag || (s.wert == null && !s.sichtbar && !s.ungewiss) ? [] : [{ frage: "Was ist heute schon offen?", antwort: [s.sichtbar ? `${minutenText(s.sichtbar)}. Das ist gemessen, nicht geschätzt.` : "Nichts.", ...(s.ungewiss ? [`Bei ${minutenText(s.ungewiss)} fehlt der Vergleich.`] : [])] }]),
      { frage: "Wie sicher ist das?", antwort: [guete(s), ...(s.vergleiche ? [s.vergleiche === 1 ? "Mindestens 1 vergleichbare Schicht je Schätzung." : `Mindestens ${s.vergleiche} vergleichbare Schichten je Schätzung.`] : [])] },
      { frage: "Worauf beruht es?", antwort: vertrag ? ["Der Vertrag verteilt sich gleichmäßig auf die Werktage seiner Laufzeit.", ...(s.vertrag && s.vertrag.ohnePlan ? ["Für einen Teil der Wochen ist noch kein Plan gelesen: Er zählt als nicht geplant."] : [])] : h.annahmen },
      { frage: "Wann gerechnet?", antwort: [tafel.standText] }, { frage: "Wer kümmert sich?", antwort: [profilName(s.profil)] },
    ], gesten: geste(s.nr, profilName(s.profil), darf) };
}
const zeigt = (f) => (LAGEN[f.lage] || {}).problem === true || (f.risiko != null && f.risiko >= 0.2);
const anteil = (r) => `${Math.round(r * 100)} von 100`;
function schichtObjekt(f, darf) {
  const l = LAGEN[f.lage], nacht = /^(2[0-3]|0[0-4]):/.test(zeitText(f.s.beginn).slice(12, 17));
  return { id: `schicht:${f.s.id}`, art: "schicht", name: `${f.s.baustelle}, ${zeitText(f.s.beginn)}`, schild: f.s.baustelle, titel: f.s.baustelle, stufe: `s${f.station}`, zustand: "offen", grund: null, kurz: l.text, unter: `${f.s.funktion ? `${f.s.funktion}, ` : ""}${zeitText(f.s.beginn)}`, bild: { leute: [f.lage === "leer" ? "leer" : f.lage === "ausfall" ? "weg" : f.lage === "zugesagt" ? "da" : "offen"], nacht },
    verantwortlich: null, frist: null, stunden: std(f.s.minuten), links: [`prognose:${f.station}`], bedingungen: [], punkte: [], weg: null,
    fragen: [{ frage: "Was ist heute bekannt?", antwort: [`${l.text}.`] }, { frage: "Was wird erwartet?", antwort: f.risiko == null ? ["Keine Schätzung: Der Vergleich fehlt."] : [`${anteil(f.risiko)} solchen Schichten gingen verloren.`, `Erwartet: ${rund(f.erwartet)} von ${minutenText(f.s.minuten)}.`] },
      { frage: "Wie sicher ist das?", antwort: [f.risiko == null ? "Nicht geprüft." : `${f.n} frühere Schichten waren in derselben Lage, gleich lange vor Beginn.`] }, { frage: "Bis wann entscheidet es sich?", antwort: [zeitText(f.faellig)] }],
    gesten: geste(f.station, profilName(STATIONEN[f.station - 1].profil), darf) };
}

/** Le bâtiment de l'horizon `key`. Au plus MEHR Schichten par pièce, les plus exposées d'abord ; le reste est compté. */
export function hausModell(tafel, key, { darf = null } = {}) {
  const h = tafel.horizonte.find((x) => x.key === key) || tafel.horizonte[2], je = new Map(), hinweise = []; let mehr = 0;
  for (const f of h.faelle.filter(zeigt)) { const l = je.get(f.station) || []; if (l.length < MEHR) l.push(f); else mehr += 1; je.set(f.station, l); }
  if (mehr) hinweise.push(`${mehr} weitere Schichten mit Risiko sind mitgerechnet, aber nicht gezeichnet.`);
  if (h.summe.ungewiss) hinweise.push("Stunden ohne Vergleich zählen nicht in der Schätzung mit.");
  return { frage: "Wo gehen als Nächstes Stunden verloren?", antwort: h.haupt ? `Am meisten bei „${h.stationen[h.haupt - 1].name}“` : null, achse: { art: "fluss", stufen: h.stationen.map((s) => ({ id: `s${s.nr}`, name: s.name, moebel: MOEBEL[s.nr], text: TUT[s.nr], leer: "nichts erwartet" })) },
    objekte: [...h.stationen.map((s) => stationObjekt(s, h, tafel, darf)), ...[...je.values()].flat().map((f) => schichtObjekt(f, darf))], nichtGelesen: tafel.nichtGelesen, hinweise, start: h.haupt ? `s${h.haupt}` : null,
    ort: { schluessel: `prognose:${h.key}`, titel: "Vorausschau", von: { titel: "Störungen", ziel: "rk.stoerung" }, nach: { titel: "Vorschläge", ziel: "org.vorschlag" } } };
}
