// ============================================================
//  PLANSPIEL · « FRAGE AN JOSAN » DEPUIS UN POINT DE LA CARTE (clé planspiel:karte_josan_frage_1222) — les phrases, PUR.
//  Chaque phrase est une question que l'assistant existant reconnaît (le banc les lui pose toutes). Une Schicht : sa première
//  fonction libre, avec son jour, ses heures et son chantier. Aucun nom de personne. Lohn : aucune question.
// ============================================================
const GLIED = Object.freeze({
  1: ["Welche Projekte laufen gerade?", "Welche Baustellen sind aktiv?"], 2: ["Welche Schichten sind diese Woche unbesetzt?", "Warum ist Besetzt rot?"],
  3: ["Welche Schichten sind noch nicht bestätigt?", "Warum ist Bestätigt rot?"], 4: ["Welche Schichten sind noch nicht als durchgeführt bestätigt?", "Welche Ist-Zeiten sind offen?"],
  5: ["Wie viele Leistungsnachweise fehlen?", "Warum ist Nachgewiesen rot?"], 7: ["Welche Baustellen haben noch keine Rechnung?"] });
const BEDINGUNG = Object.freeze({
  person_regel: ["Welche Scheine sind abgelaufen?", "Welche Dokumente laufen bald ab?"], einweisung: ["Was ist im QM offen?"], fahrzeug: ["Wer fährt welches Fahrzeug?", "Welche Fahrer haben keinen gültigen Führerschein?"],
  fahrt: ["Wo ist der Treffpunkt der Fahrgemeinschaft morgen?"], unterkunft: ["Wer hat für den Plan noch keine Unterkunft?", "Wie viele Betten sind heute frei?"],
  material: ["Wie viel Material ist im Lager?", "Was muss nachbestellt werden?"], kraftstoff: ["Wie viele Kraftstoff-Anfragen sind offen?"], system: ["Wie aktuell ist der Zwilling?"] });
const ALLGEMEIN = Object.freeze(["Was ist der Engpass?", "Welche Bedingungen blockieren Stunden?", "Was droht?"]);
const datum = (iso) => (/^\d{4}-\d{2}-\d{2}$/.test(String(iso || "")) ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}` : "");

/** Les questions d'UNE Schicht (engagement1221) : qui peut prendre la fonction libre, qui travaille ce jour-là. */
export function josanSchicht(e) {
  const tag = e ? datum(e.iso) : ""; if (!tag) return [];
  const frei = (Array.isArray(e.posten) ? e.posten : []).find((p) => p && !p.besetzt), zeit = /^(\d{2}:\d{2})–(\d{2}:\d{2})$/.exec(String(e.plage || ""));
  const F = [];
  if (frei && zeit && frei.funktion && frei.funktion !== "Funktion") F.push(`Wer kann am ${tag} von ${zeit[1]} bis ${zeit[2]} Uhr in ${e.baustelle} die ${frei.funktion} machen?`);
  F.push(`Wer arbeitet am ${tag}?`);
  return F;
}
/** Les questions d'un lieu ; `schichten` : celles du lieu, les heures en jeu d'abord (karteFragen). Trois au plus. */
export function josanFragen(ort, schichten = []) {
  if (!ort || ort.lohn || ort.nr === 6 || /lohn/.test(String(ort.id || ""))) return [];
  if (ort.art === "baustelle") return schichten[0] ? [...josanSchicht(schichten[0]), "Welche Schichten haben ein Problem?"].slice(0, 3) : ["Welche Baustellen sind aktiv?"];
  if (ort.art === "bahnhof") return [...(GLIED[ort.nr] || [])];
  if (ort.art === "bedingung") return [...(BEDINGUNG[ort.key] || ["Welche Bedingungen blockieren Stunden?"])];
  const aus = [...(ort.bahnhoefe || []).filter((n) => n !== 6).map((n) => (GLIED[n] || [])[0]), ...(ort.bedingungen || []).map((b) => (BEDINGUNG[b.key] || [])[0])].filter(Boolean);
  return [...new Set([...aus, ...ALLGEMEIN])].slice(0, 3);
}
