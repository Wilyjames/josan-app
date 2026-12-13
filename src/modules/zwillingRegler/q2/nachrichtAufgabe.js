// ============================================================
//  Z1 · Q2 (13.12.2026) — concept ch. 6, Planung « Dispoteam : un message devient une tâche liée à son objet »
//  (clé zwilling:q2_konzept_1213). Pur : la tâche est écrite par la porte du module (koordinationRepository.todoSpeichern,
//  todoFehler juge), comme pour l'Empfehlung d'hier.
//  Ce qui change, clé AN : « Als Aufgabe übernehmen » vaut pour tout message REÇU qui porte un texte (Nachricht, Frage,
//  Verweis, Empfehlung) — pas seulement l'Empfehlung. La tâche :
//   · revient au message (`refTabelle` team_nachrichten, `refId` = id du message : « im Chat zeigen » existe déjà) ;
//   · nomme son OBJET quand le message en porte un (le Verweis : Schicht, Baustelle, Mitarbeiter, Fahrzeug, Dokument ;
//     sinon le Bezug d'écran) — le libellé tel que l'app l'a écrit, rien d'inventé ;
//   · une seule tâche par message (`clientRequestId` = dm-msg-<id>) ; l'Empfehlung garde exactement la forme d'hier.
// ============================================================
import { empfehlungAlsAufgabe, absenderName, verweisNorm } from "../../dispoteam/logic.js";

const clean = (v) => (v == null ? "" : String(v)).replace(/\s+/g, " ").trim();
export const ALS_AUFGABE_ARTEN = Object.freeze(["nachricht", "frage", "verweis", "empfehlung"]);
const OBJEKT_WORT = Object.freeze({ schicht: "Schicht", baustelle: "Baustelle", mitarbeiter: "Mitarbeiter", fahrzeug: "Fahrzeug", dokument: "Dokument" });
const ART_WORT = Object.freeze({ nachricht: "Nachricht", frage: "Frage", verweis: "Verweis" });

/** L'objet du message : { art, label } ou null. */
export function nachrichtObjekt(m) {
  const v = verweisNorm(m && m.verweis);
  if (v) return { art: OBJEKT_WORT[v.typ] || v.typ, label: v.label, typ: v.typ, id: v.id };
  if (m && m.bezug && clean(m.bezug.titel)) return { art: "Bezug", label: clean(m.bezug.titel), typ: "bezug", id: clean(m.bezug.view) };
  return null;
}

/** Ce message peut-il devenir une tâche (reçu, lisible, pas déjà repris) ? */
export function alsAufgabeMoeglich(m, { mein = false } = {}) {
  return !!m && !mein && ALS_AUFGABE_ARTEN.includes(m.art || "nachricht") && !m.zurueckgezogen && !m.poll && !m.event
    && !(m.aufgabe && m.aufgabe.id) && !!(clean(m.text) || clean(m.titel));
}

/** La tâche du module pour ce message. Jette si le message ne peut pas devenir une tâche. */
export function nachrichtZurAufgabe(m, { drole, name = "", vonDrole = null } = {}) {
  if (!m) throw new Error("Keine Nachricht");
  if (!clean(drole)) throw new Error("Kein Profil");
  const objekt = nachrichtObjekt(m);
  if ((m.art || "nachricht") === "empfehlung") {
    const t = empfehlungAlsAufgabe(m, { drole, name, vonDrole });
    return { ...t, refTabelle: "team_nachrichten", refId: clean(m.id) };
  }
  if (!ALS_AUFGABE_ARTEN.includes(m.art || "nachricht")) throw new Error("Diese Nachricht wird keine Aufgabe");
  const text = clean(m.text) || clean(m.titel);
  if (!text) throw new Error("Nachricht ohne Text");
  const titel = (clean(m.titel) || (objekt ? `${objekt.label}: ${text}` : text)).slice(0, 80);
  return {
    titel,
    beschreibung: [text !== titel ? text : "", objekt ? `${objekt.art}: ${objekt.label}` : "", `${ART_WORT[m.art || "nachricht"] || "Nachricht"} von ${absenderName(m)}`].filter(Boolean).join("\n\n"),
    besitzerRolle: clean(drole), besitzerName: clean(name) || null,
    prioritaet: m.dringend ? "kritisch" : "wichtig", status: "offen", quelle: "zugewiesen",
    zugewiesenVon: clean(vonDrole) || null, gesetztVon: absenderName(m),
    refTabelle: "team_nachrichten", refId: clean(m.id),
    clientRequestId: "dm-msg-" + clean(m.id),
    dateien: m.dateiId ? [{ dateiId: m.dateiId, name: m.dateiName || "Datei" }] : [],
  };
}
