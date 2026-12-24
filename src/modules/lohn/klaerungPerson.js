// ============================================================
//  MA-2 · 24.12.2026 — WESSEN KLÄRUNG IST DAS? Ein Fall trug nur den Namen : bei zwei Personen gleichen Namens hielt
//  der Fall der einen auch den Lohn der anderen zurück, und ihr eigener Fall ließ sich nicht anlegen (« schon da »).
//  Ab heute trägt ein neuer Fall die Nummer der Person (`maId`). Verglichen wird über sie nur, wenn der Lohn selbst je
//  Person rechnet (lohn:gruppe_maid_1122) UND beide Seiten eine echte Nummer nennen ; sonst — alte Fälle, unbekannte
//  Nummer, Zeile ohne Person — gilt weiter der Name : im Zweifel hält der Fall, es geht kein Geld raus.
// ============================================================
import { clean, gleicherName, namensSchluessel } from "../../lib/format.js";
import { austritte } from "../../lib/stammdaten.js";
import { berlinDatum } from "../../lib/dates.js";
import { lohnGruppeMaIdAn } from "./lohnGruppeMaId.js";

/** Eine Nummer, keine Notlösung : `lohnZeileFreigabeId` rend « ?name » oder den Namensschlüssel, wenn die Zeile keine Person hat. */
const echte = (id, name) => { const i = clean(id); return i && i[0] !== "?" && i !== namensSchluessel(name) ? i : ""; };

/** Betrifft der Fall `f` diese Person ? */
export function gleicheFallPerson(f, { maId = "", name = "" } = {}) {
  const a = echte(f && f.maId, f && f.name), b = echte(maId, name);
  return lohnGruppeMaIdAn() && a && b ? a === b : gleicherName(f && f.name, name);
}

/** Die Nummer, die ein neuer Fall trägt : nur die einer bekannten Person (aktiv oder ausgetreten), sonst "" — eine tote
 *  Nummer im Plan würde den Fall sonst niemandem zuordnen, und der Lohn ginge raus. */
export function fallMaId(sd, maId) {
  const id = clean(maId);
  return id && (((sd && sd.mitarbeiter) || []).some((m) => m && m.id === id) || austritte(sd)[id]) ? id : "";
}

/** Die Auswahl « Mitarbeiter » : der Wert ist der Name, solange er eindeutig ist, sonst « #Nummer » — zwei gleiche Namen, zwei Zeilen. */
export function fallAuswahl(sd) {
  const l = ((sd && sd.mitarbeiter) || []).filter((m) => m && m.name), je = new Map();
  for (const m of l) { const k = namensSchluessel(m.name); je.set(k, (je.get(k) || 0) + 1); }
  return l.map((m) => ({ maId: m.id, name: m.name, wert: m.id && je.get(namensSchluessel(m.name)) > 1 ? "#" + m.id : m.name, text: fallPersonText(sd, { maId: m.id, name: m.name }) }));
}

/** Der Name, wie ihn die Klärung zeigt : allein, solange er eindeutig ist ; sonst mit dem, was die beiden unterscheidet. */
export function fallPersonText(sd, { maId, name } = {}) {
  const id = fallMaId(sd, maId), alle = [...((sd && sd.mitarbeiter) || []), ...Object.entries(austritte(sd)).map(([i, e]) => ({ ...e, id: i }))];
  const gleiche = id ? alle.filter((m) => m && gleicherName(m.name, name)) : [];
  if (gleiche.length < 2) return name;
  const m = gleiche.find((x) => x.id === id); if (!m) return name;
  const zusatz = [m.datum ? `ausgetreten ${berlinDatum(m.datum)}` : m.eintritt ? `seit ${berlinDatum(m.eintritt)}` : "", clean(m.vertrag)].filter(Boolean).join(", ");
  return `${name} (${zusatz || `Nr. ${id}`})`;
}
