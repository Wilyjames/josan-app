// ============================================================
//  PLANSPIEL 1222 · VILLE-PROGNOSE — WAS GEBRAUCHT WIRD (maquette H4 : Fuhrpark, Material, Unterkunft, Mitarbeiter) : les conditions d'une
//  Schicht dont l'échéance tombe dans l'horizon choisi. Source : la file et les écrans déjà lus par motor/ (stoerungen : da, voraus). PUR.
//  Ici la DATE est un fait lu (un Nachweis qui expire) ; ce qui reste ouvert, c'est si quelqu'un agit avant. Aucune estimation ajoutée.
// ============================================================
import { linkAdresse } from "../../../../../lib/navigation/adresse.js";

const RAEUME = [["fahrzeug", "Fahrzeug und Fahrer", "hof", "fahrzeug"], ["fahrt", "Fahrt", "telefon", "fahrzeug"], ["material", "Material", "regal", "material"], ["kraftstoff", "Kraftstoff", "schalter", "beleg"], ["unterkunft", "Unterkunft", "betten", "bett"], ["person_regel", "Nachweise", "akten", "dokument"], ["einweisung", "Einweisung", "tafel", "dokument"]], JE_RAUM = 10;
const platzKey = (x) => (x && x.platz ? String(x.platz.key || String(x.platz.id || "").split(/[.:|]/).pop()) : "");
const tageBis = (von, bis) => Math.round((Date.parse(`${bis}T12:00:00Z`) - Date.parse(`${von}T12:00:00Z`)) / 86400000);
/** → { laedt, gelesen, je: [{ key, name, liste, spaeter }] } ; une chose déjà due compte dans chaque horizon, une chose sans date aussi (elle est là). */
export function bedarfAus(stoerungen, horizont, heute) {
  if (!stoerungen || !stoerungen.gelesen) return { gelesen: false, laedt: !!(stoerungen && stoerungen.laedt), je: [] };
  const bis = horizont.bisTag ? Math.max(0, tageBis(heute, horizont.bisTag)) : 0, alle = [...stoerungen.da, ...stoerungen.voraus];
  return { gelesen: true, laedt: !!stoerungen.laedt, je: RAEUME.map(([key, name]) => { const l = alle.filter((x) => platzKey(x) === key), hier = l.filter((x) => x.da || (x.tage != null && x.tage <= bis)), p = (stoerungen.plaetze || []).find((y) => platzKey({ platz: y }) === key);
    return { key, name, liste: hier, spaeter: l.length - hier.length, fehlt: (p && p.fehlt) || [] }; }) };
}
/** { zahl: 3, text: « Fahrzeug und Fahrer 2, Unterkunft 1 » } ; null : pas lu, ou rien. */
export const bedarfKurz = (b) => { const l = b.gelesen ? b.je.filter((x) => x.liste.length) : []; return l.length ? { zahl: l.reduce((a, x) => a + x.liste.length, 0), text: l.map((x) => `${x.name} ${x.liste.length}`).join(", ") } : null; };

export function bedarfModell(b, horizont) {
  let mehr = 0; const objekte = b.je.flatMap((r) => { const art = RAEUME.find((x) => x[0] === r.key)[3]; mehr += Math.max(0, r.liste.length - JE_RAUM);
    return r.liste.slice(0, JE_RAUM).map((x) => ({ id: `bedarf:${x.id}`, art, name: x.titel, schild: x.titel, titel: x.titel, stufe: r.key, zustand: "offen", grund: null, kurz: x.wann || "schon da", unter: x.fristText ? `Termin ${x.fristText}` : x.seitText || "", verantwortlich: (x.verantwortlich || []).join(", ") || null, frist: x.fristText || null, stunden: x.stunden, links: [], bedingungen: [], punkte: [], weg: null,
      fragen: [{ frage: "Was wird gebraucht?", antwort: [x.titel, ...(x.ursache ? [x.ursache] : [])] }, { frage: "Bis wann?", antwort: [x.fristText ? `${x.fristText}${x.wann ? `, ${x.wann}` : ""}.` : "Ohne Termin: Es ist schon da."] },
        { frage: "Wie sicher ist das?", antwort: [x.fristText ? "Der Termin ist gelesen, nicht geschätzt. Offen ist, ob bis dahin jemand handelt." : "Das ist schon gemeldet, keine Vorhersage."] },
        { frage: "Wie viele Stunden hängen daran?", antwort: [x.stunden == null ? "Nicht gelesen." : `${String(x.stunden).replace(".", ",")} Std.${x.geschaetzt ? ", geschätzt" : ""}`] }, { frage: "Woher kommt das?", antwort: [x.quelle] }, { frage: "Wer kümmert sich?", antwort: [(x.verantwortlich || []).join(", ") || "Niemand eingetragen."] }],
      gesten: x.schirm ? [{ id: "weg", name: `${x.schirm.name} öffnen`, ziel: linkAdresse(x.schirm.pfad), wer: null }] : [] })); });
  const n = b.je.reduce((a, r) => a + r.liste.length, 0), spaeter = b.je.reduce((a, r) => a + r.spaeter, 0);
  return { frage: "Was muss bis dahin da sein?", antwort: n ? `${n} ${n === 1 ? "Sache wird" : "Sachen werden"} gebraucht: ${horizont.name}` : `Nichts fällig: ${horizont.name}`, achse: { art: "raum", stufen: RAEUME.map(([id, name, moebel]) => ({ id, name, moebel, leer: b.je.find((r) => r.key === id).fehlt.length ? "nicht ganz gelesen" : "nichts fällig" })) }, objekte,
    nichtGelesen: [...new Set(b.je.flatMap((r) => r.fehlt))], hinweise: [...(mehr ? [`${mehr} weitere sind mitgezählt, aber nicht gezeichnet.`] : []), ...(spaeter ? [`${spaeter} mit späterem Termin: Wähle einen längeren Zeitraum.`] : [])], start: (b.je.find((r) => r.liste.length) || { key: null }).key };
}
