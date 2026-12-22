// ============================================================
//  PLANSPIEL 1222 · MOTOR — le modèle entier du morceau, et ses marques sur la carte. PUR.
//  motorModell(quellen, { jetzt, profil, namen }) : chaque partie tombe seule ; ce qui n'est pas lu est nommé une fois.
//  motorPunkte(modell) : les points que la scène (bild/) pose sur la chaîne, les conditions et le Regelkreis.
// ============================================================
import { obj, mehrzahl } from "./_form.js";
import { laufModell } from "./lauf.js";
import { autonomieModell } from "./autonomie.js";
import { stoerungenModell } from "./stoerungen.js";
import { organeModell, assistentenModell } from "./organe.js";
import { anschluesseModell } from "./anschluesse.js";
import { alarmModell } from "./alarm.js";
import { autopilotModell } from "./autopilot.js";
import { motorenModell } from "./motoren.js";

export function motorModell(quellen = {}, { jetzt, profil = "", namen = false } = {}) {
  const q = obj(quellen) ? quellen : {};
  const alarm = alarmModell(q, { jetzt, profil });
  const lauf = laufModell(q, { jetzt });
  const autonomie = autonomieModell(q.autonomie);
  const stoerungen = stoerungenModell(q.stand, { jetzt, namen, profilNamen: q.profilNamen, innen: q.innen, laedt: q.schirmeLaden === true, schichten: q.schichten, ansichten: q.ansichten, dossiers: q.dossiers });
  const organe = organeModell({ elemente: q.elemente, karte: q.karte, stand: q.stand, lauf, autonomie, stoerungen });
  const assistenten = assistentenModell(q.stand, { profilNamen: q.profilNamen });
  const anschluesse = anschluesseModell({ elemente: q.elemente, karte: q.karte });
  const autopilot = autopilotModell(q, { jetzt, autonomie });
  const motoren = motorenModell({ karte: q.karte, stoerungen, autonomie, autopilot, folgen: q.folgen, ansichten: q.ansichten }, { profil });
  const ng = new Map([alarm, lauf, autonomie, stoerungen, organe, anschluesse, autopilot].flatMap((t) => t.nichtGelesen).map((x) => [x.id, x]));
  return { jetzt, alarm, lauf, autonomie, stoerungen, organe, assistenten, anschluesse, autopilot, motoren, nichtGelesen: [...ng.values()] };
}

const ZUSTAND = Object.freeze({ rot: "rot", orange: "achtung", voraus: "offen" });   // ruhig, still, teil, ungelesen : aucun point
/** Les points de la scène ({ punkte, linien } de ../register.js). Une place calme n'en reçoit pas ; non lu → zustand null. */
export function motorPunkte(m) {
  if (!m) return { punkte: [], linien: [] };
  const s = m.stoerungen, l = m.lauf, punkt = (an, titel, text, zustand, stunden = null) => ({ id: `motor:${an}`, an, titel, text, zustand, stunden, ziel: an });
  const zahl = (n, z) => (n == null ? null : n ? z : "gut");
  return { linien: [], punkte: [
    ...(m.alarm.zustand === "alarm" ? [{ ...punkt("stoerung", "Alarm", m.alarm.satz, "rot"), id: "motor:alarm", alarm: true }] : []),
    ...s.plaetze.filter((p) => ZUSTAND[p.zustand]).map((p) => punkt(p.id, p.name, `${[p.da ? mehrzahl(p.da, "Störung", "Störungen") : "", p.laeuft ? `${p.laeuft} in Bearbeitung` : "", p.voraus ? `${p.voraus} in Sicht` : ""].filter(Boolean).join(", ")}${p.geschaetzt ? " (Stunden geschätzt)" : ""}`, ZUSTAND[p.zustand], p.stunden)),
    punkt("stoerung", "Störungen", s.gelesen ? mehrzahl(s.da.length, "Störung da", "Störungen da") : "nicht gelesen", zahl(s.gelesen ? s.da.length : null, s.gelesen && s.da.some((x) => x.schwere === "rot") ? "rot" : "achtung")),
    punkt("voraus", "Vorausschau", s.gelesen ? `${s.voraus.length} in Sicht` : "nicht gelesen", zahl(s.gelesen ? s.voraus.length : null, "offen")),
    punkt("regler", "Motor", l.satz, l.letzter == null ? null : l.letzter.ueberfaellig ? "achtung" : "gut"),
    punkt("stell", "Hände", l.getan == null ? "nicht gelesen" : `${mehrzahl(l.getan.length, "Aktion", "Aktionen")} in 24 Stunden${l.einspruch && l.einspruch.length ? `, Einspruch möglich: ${l.einspruch.length}` : ""}`, l.getan == null ? null : l.einspruch && l.einspruch.length ? "offen" : "gut"),
  ] };
}
